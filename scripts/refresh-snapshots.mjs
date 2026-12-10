import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  fetchBscLive,
  fetchDexScreener,
  fetchFoundationLive,
  fetchGoPlus
} from '../js/live.js';
import { BEM_MINTER, BEM_TOKEN, FOUNDATION_STATE } from '../js/data.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const API_DIR = path.join(ROOT_DIR, 'api');
const WATCH_QUERIES = ['BEM', 'TapeOut', 'CUBE', 'Behemoth'];
const CANDIDATE_LABEL = 'Unverified new deployment; no evidence of scam found';

async function readJson(filePath) {
  const raw = await fs.readFile(filePath, 'utf8');
  return JSON.parse(raw);
}

async function writeJson(filePath, data) {
  await fs.writeFile(filePath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

function buildKnownAddressSet(clones) {
  const set = new Set([
    BEM_TOKEN.address.toLowerCase(),
    BEM_MINTER.address.toLowerCase(),
    BEM_MINTER.implementation.toLowerCase(),
    FOUNDATION_STATE.multisigAddress.toLowerCase()
  ]);

  for (const row of clones?.bscClones || []) {
    if (row?.contract) set.add(String(row.contract).toLowerCase());
  }
  if (clones?.solanaCluster?.featuredPairAddress) {
    set.add(String(clones.solanaCluster.featuredPairAddress).toLowerCase());
  }
  if (clones?.solanaCluster?.uniswapV4Pair?.pairId) {
    set.add(String(clones.solanaCluster.uniswapV4Pair.pairId).toLowerCase());
  }
  return set;
}

async function scanDexCandidates(knownAddresses, refreshedAtUtc) {
  const errors = [];
  const discovered = new Map();

  const results = await Promise.all(
    WATCH_QUERIES.map((query) =>
      fetchDexScreener(query, { timeoutMs: 9000 }).catch((err) => ({
        ok: false,
        query,
        pairs: [],
        error: String(err)
      }))
    )
  );

  for (const res of results) {
    if (!res.ok) {
      if (res.error) errors.push(`${res.query}: ${res.error}`);
      continue;
    }

    for (const pair of res.pairs || []) {
      const baseAddr = String(pair?.baseToken?.address || '').trim();
      const pairAddr = String(pair?.pairAddress || '').trim();
      const symbol = String(pair?.baseToken?.symbol || '').trim();
      const name = String(pair?.baseToken?.name || '').trim();
      if (!baseAddr) continue;

      if (!/\b(bem|tapeout|cube|behemoth)\b/i.test(`${symbol} ${name}`)) {
        continue;
      }

      if (
        knownAddresses.has(baseAddr.toLowerCase()) ||
        (pairAddr && knownAddresses.has(pairAddr.toLowerCase()))
      ) {
        continue;
      }

      const key = `${pair.chainId || 'unknown'}:${baseAddr.toLowerCase()}`;
      if (!discovered.has(key)) {
        discovered.set(key, {
          chainId: pair.chainId || 'unknown',
          dexId: pair.dexId || 'unknown',
          pairAddress: pairAddr || null,
          baseAddress: baseAddr,
          baseSymbol: symbol || 'unknown',
          baseName: name || 'unknown',
          liquidityUsd: Number.isFinite(Number(pair?.liquidity?.usd))
            ? Math.round(Number(pair.liquidity.usd))
            : null,
          priceUsd: pair.priceUsd ? String(pair.priceUsd) : null,
          url: pair.url || null,
          label: CANDIDATE_LABEL,
          discoveredAtUtc: refreshedAtUtc
        });
      }
    }
  }

  return {
    ok: errors.length < WATCH_QUERIES.length,
    candidates: [...discovered.values()].slice(0, 50),
    errors
  };
}

export async function sendAlerts(alerts, env = process.env) {
  const lines = Array.isArray(alerts) ? alerts.filter(Boolean) : [];
  if (lines.length === 0) {
    return { sent: [], skipped: 'no-alerts', errors: [] };
  }

  const text = ['TapeTrust Snapshot Alert', ...lines].join('\n');
  const sent = [];
  const errors = [];

  const tgToken = String(env.TELEGRAM_BOT_TOKEN || '').trim();
  const tgChatId = String(env.TELEGRAM_CHAT_ID || '').trim();
  if (tgToken && tgChatId) {
    try {
      const res = await fetch(`https://api.telegram.org/bot${encodeURIComponent(tgToken)}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: tgChatId, text })
      });
      if (res.ok) {
        sent.push('telegram');
      } else {
        errors.push(`telegram: HTTP ${res.status}`);
      }
    } catch (err) {
      errors.push(`telegram: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  const discordUrl = String(env.DISCORD_WEBHOOK_URL || '').trim();
  if (discordUrl) {
    try {
      const res = await fetch(discordUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: text })
      });
      if (res.ok) {
        sent.push('discord');
      } else {
        errors.push(`discord: HTTP ${res.status}`);
      }
    } catch (err) {
      errors.push(`discord: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  return {
    sent,
    skipped: !tgToken && !discordUrl ? 'no-webhook-configured' : null,
    errors
  };
}

async function main() {
  const refreshedAtUtc = new Date().toISOString();
  const [registry, clones, contract] = await Promise.all([
    readJson(path.join(API_DIR, 'registry.json')),
    readJson(path.join(API_DIR, 'clones.json')),
    readJson(path.join(API_DIR, 'contract.json'))
  ]);

  const previousSupply = contract?.bemToken?.totalSupply;
  const previousGrantsCount = registry?.grants?.count ?? 0;
  const previousPobFilled = registry?.livePobSlots?.filled ?? 0;
  const previousCandidateAddresses = new Set(
    (clones?.newCandidates || []).map((c) => String(c.baseAddress || '').toLowerCase())
  );

  const knownAddresses = buildKnownAddressSet(clones);

  const [bscRes, goPlusRes, dexRes, foundationRes, scanRes] = await Promise.all([
    fetchBscLive({ timeoutMs: 9000 }).catch((err) => ({ ok: false, error: String(err) })),
    fetchGoPlus(BEM_TOKEN.address, { timeoutMs: 9000 }).catch((err) => ({ ok: false, error: String(err) })),
    fetchDexScreener(BEM_TOKEN.address, { timeoutMs: 9000 }).catch((err) => ({ ok: false, error: String(err) })),
    fetchFoundationLive({ timeoutMs: 9000 }).catch((err) => ({ ok: false, error: String(err) })),
    scanDexCandidates(knownAddresses, refreshedAtUtc).catch((err) => ({
      ok: false,
      candidates: [],
      errors: [String(err)]
    }))
  ]);

  if (bscRes.ok) {
    if (bscRes.totalSupply) {
      contract.bemToken.totalSupply = Number(bscRes.totalSupply).toFixed(2);
    }
    if (Number.isInteger(bscRes.blockNumber)) {
      contract.bemToken.totalSupplyBlock = bscRes.blockNumber;
    }
    if (bscRes.multisigBalanceBem) {
      registry.multisig.balanceBem = Number(Number(bscRes.multisigBalanceBem).toFixed(2));
      registry.multisig.checked = refreshedAtUtc;
    }
  }

  if (goPlusRes.ok && goPlusRes.data) {
    const g = goPlusRes.data;
    for (const key of Object.keys(contract.goPlus)) {
      if (key === 'owner_address_present') {
        contract.goPlus.owner_address_present = Boolean(goPlusRes.ownerAddressPresent);
      } else if (g[key] !== undefined) {
        contract.goPlus[key] = String(g[key]);
      }
    }
    if (g.holder_count) {
      const holders = Number.parseInt(g.holder_count, 10);
      if (Number.isFinite(holders)) {
        contract.bemToken.holders = holders;
        clones.canonicalBem.holders = holders;
      }
    }
  }

  if (dexRes.ok && dexRes.primaryPair) {
    const pair = dexRes.primaryPair;
    const priceUsd = Number.parseFloat(pair.priceUsd);
    const liqUsd = Number(pair?.liquidity?.usd);
    if (Number.isFinite(priceUsd)) {
      contract.bemToken.priceDexScreener = Number(priceUsd.toFixed(4));
      clones.canonicalBem.priceDexScreenerUsd = Number(priceUsd.toFixed(4));
    }
    if (Number.isFinite(liqUsd)) {
      contract.bemToken.deepestPoolLiquidityUsd = Math.round(liqUsd);
      clones.canonicalBem.deepestPoolLiquidityUsd = Math.round(liqUsd);
    }
  }

  if (foundationRes.ok) {
    registry.grants.count = foundationRes.grantsCount ?? 0;
    registry.grants.items = Array.isArray(foundationRes.grants) ? foundationRes.grants : [];
  }

  if (foundationRes.pobOk) {
    registry.livePobSlots.blocks = Array.isArray(foundationRes.pobBlocks) ? foundationRes.pobBlocks : [];
    registry.livePobSlots.filled = registry.livePobSlots.blocks.length;
    registry.livePobSlots.snapshotTime = refreshedAtUtc;
  }

  if (scanRes.ok) {
    clones.newCandidates = scanRes.candidates;
  } else if (!Array.isArray(clones.newCandidates)) {
    clones.newCandidates = [];
  }

  const alerts = [];
  if (bscRes.ok && previousSupply && contract.bemToken.totalSupply !== previousSupply) {
    alerts.push(
      `BEM supply updated: ${previousSupply} -> ${contract.bemToken.totalSupply} BEM (block ${contract.bemToken.totalSupplyBlock})`
    );
  }
  if (foundationRes.ok && registry.grants.count > 0 && previousGrantsCount === 0) {
    alerts.push(`Foundation grants.json populated: ${registry.grants.count} grant entries`);
  }
  if (foundationRes.pobOk && registry.livePobSlots.filled > previousPobFilled) {
    alerts.push(`Foundation PoB slots changed: ${previousPobFilled} -> ${registry.livePobSlots.filled} / 14`);
  }
  const newlySeenCandidates = (clones.newCandidates || []).filter(
    (c) => !previousCandidateAddresses.has(String(c.baseAddress || '').toLowerCase())
  );
  if (newlySeenCandidates.length > 0) {
    alerts.push(
      `DexScreener scan found ${newlySeenCandidates.length} unverified new deployment(s); no evidence of scam found: ${newlySeenCandidates
        .slice(0, 5)
        .map((c) => `${c.baseSymbol} (${c.chainId}:${c.baseAddress})`)
        .join(', ')}`
    );
  }

  const alertStatus = await sendAlerts(alerts);

  const refreshStatus = {
    refreshedAtUtc,
    bscRpc: { ok: Boolean(bscRes.ok), source: bscRes.source || null, error: bscRes.error || null },
    goPlus: { ok: Boolean(goPlusRes.ok), error: goPlusRes.error || null },
    dexScreener: { ok: Boolean(dexRes.ok), error: dexRes.error || null },
    dexWatchScan: {
      ok: Boolean(scanRes.ok),
      queries: WATCH_QUERIES,
      candidateCount: Array.isArray(clones.newCandidates) ? clones.newCandidates.length : 0,
      errors: scanRes.errors || []
    },
    foundationGrants: { ok: Boolean(foundationRes.ok), url: foundationRes.url || null, error: foundationRes.error || null },
    foundationPob: { ok: Boolean(foundationRes.pobOk), url: foundationRes.pobUrl || null, error: foundationRes.pobError || null },
    alerts: alertStatus
  };

  registry.refreshedAtUtc = refreshedAtUtc;
  registry.refreshStatus = refreshStatus;
  clones.refreshedAtUtc = refreshedAtUtc;
  clones.refreshStatus = refreshStatus;
  contract.refreshedAtUtc = refreshedAtUtc;
  contract.refreshStatus = refreshStatus;

  await Promise.all([
    writeJson(path.join(API_DIR, 'registry.json'), registry),
    writeJson(path.join(API_DIR, 'clones.json'), clones),
    writeJson(path.join(API_DIR, 'contract.json'), contract)
  ]);

  console.log(
    JSON.stringify({
      refreshedAtUtc,
      bscRpc: refreshStatus.bscRpc.ok,
      goPlus: refreshStatus.goPlus.ok,
      dexScreener: refreshStatus.dexScreener.ok,
      dexWatchCandidates: refreshStatus.dexWatchScan.candidateCount,
      foundationGrants: refreshStatus.foundationGrants.ok,
      foundationPob: refreshStatus.foundationPob.ok,
      alertsSent: alertStatus.sent
    })
  );
}

function isMainModule() {
  if (!process.argv[1]) return false;
  const entry = path.resolve(process.argv[1]);
  const self = path.resolve(fileURLToPath(import.meta.url));
  return process.platform === 'win32'
    ? entry.toLowerCase() === self.toLowerCase()
    : entry === self;
}

if (isMainModule()) {
  main().catch((err) => {
    console.error('Snapshot refresh encountered an unexpected error:', err);
    process.exitCode = 0;
  });
}
