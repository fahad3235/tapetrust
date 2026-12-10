import {
  BEM_TOKEN,
  CLONES_BSC,
  CLONES_SOLANA,
  NON_CLONES,
  FOUNDATION_STATE,
  RADAR_DUPLICATES
} from './data.js';
import {
  fetchBscLive,
  fetchGoPlus,
  fetchDexScreener,
  fetchFoundationLive,
  fetchGitHubTarget,
  initNavMenu
} from './live.js';
import { initLangToggle, applyTranslations, getCurrentLang } from './i18n.js';
import { getIcon } from './icons.js';

function syncLang() {
  applyTranslations(getCurrentLang());
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getCloneAddress(record) {
  return record?.contract || record?.address || '';
}

function formatUsd(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return 'n/a';
  if (num >= 1000) {
    return `$${num.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
  }
  return `$${num.toFixed(2)}`;
}

function findLocalMatches(query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];

  const matches = [];

  if (
    BEM_TOKEN.address.toLowerCase() === q ||
    q === 'real bem' ||
    q === 'canonical bem'
  ) {
    matches.push({
      kind: 'Canonical Real BEM (BSC)',
      badgeClass: 'badge-verified',
      title: `${BEM_TOKEN.name} (${BEM_TOKEN.symbol})`,
      address: BEM_TOKEN.address,
      detail: `Supply ${BEM_TOKEN.totalSupply} BEM at block ${BEM_TOKEN.totalSupplyBlock}; DexScreener $${BEM_TOKEN.priceDexScreener}; ${BEM_TOKEN.holders.toLocaleString('en-US')} holders; ownerExists: ${BEM_TOKEN.ownerExists}; capEnforced: ${BEM_TOKEN.capEnforced}.`
    });
  }

  for (const clone of CLONES_BSC) {
    const addr = getCloneAddress(clone);
    if (
      addr.toLowerCase() === q ||
      clone.id.toLowerCase() === q ||
      clone.name.toLowerCase() === q
    ) {
      matches.push({
        kind: `BSC Copy ${clone.id}`,
        badgeClass: clone.highlight ? 'badge-warn' : 'badge-unverified',
        title: `${clone.id} ${clone.name} (${clone.venue})`,
        address: addr,
        detail: `Liquidity ${clone.liquidity}; holders ${clone.holders}; deployer ${clone.deployer}. ${clone.riskShape}`
      });
    }
  }

  if (CLONES_SOLANA.featuredPairAddress.toLowerCase() === q) {
    matches.push({
      kind: 'Solana pump.fun listing',
      badgeClass: 'badge-warn',
      title: 'Solana Tapeout / TAPEOUT listing',
      address: CLONES_SOLANA.featuredPairAddress,
      detail: `${CLONES_SOLANA.featuredPairNote} ${CLONES_SOLANA.mintVerificationNote}`
    });
  }

  if (CLONES_SOLANA.uniswapV4Pair.pairId.toLowerCase() === q) {
    matches.push({
      kind: 'Uniswap V4 pair',
      badgeClass: 'badge-unknown',
      title: CLONES_SOLANA.uniswapV4Pair.name,
      address: CLONES_SOLANA.uniswapV4Pair.pairId,
      detail: `Liquidity ${CLONES_SOLANA.uniswapV4Pair.liquidity}. ${CLONES_SOLANA.uniswapV4Pair.note}`
    });
  }

  for (const item of NON_CLONES) {
    if (item.name.toLowerCase().includes(q) || item.symbol.toLowerCase() === q) {
      matches.push({
        kind: 'Same ticker, not a clone',
        badgeClass: 'badge-verified',
        title: `${item.name} (${item.symbol})`,
        address: 'N/A',
        detail: `${item.status}: ${item.detail}`
      });
    }
  }

  return matches;
}

function renderLocalMatches(matches) {
  if (!matches.length) {
    return `
      <div class="result-item">
        <div>
          <strong>Local 2026-12-10 snapshot</strong>
          <div class="field-hint">No exact match in the 10 BSC copy records, canonical BEM, or non-clone list.</div>
        </div>
        <span class="badge badge-unknown">Not in local list</span>
      </div>
    `;
  }

  return matches
    .map(
      (m) => `
      <div class="result-item">
        <div>
          <strong>${escapeHtml(m.title)}</strong>
          <div class="addr">${escapeHtml(m.address)}</div>
          <p>${escapeHtml(m.detail)}</p>
        </div>
        <span class="badge ${escapeHtml(m.badgeClass)}">${escapeHtml(m.kind)}</span>
      </div>
    `
    )
    .join('');
}

function renderGoPlusResult(res, isEvmAddress) {
  if (!isEvmAddress) {
    return `
      <div class="result-item">
        <div>
          <strong>GoPlus Token Security (BSC chain 56)</strong>
          <div class="field-hint">Skipped: GoPlus EVM lookup applies to 42-character 0x contract addresses.</div>
        </div>
        <span class="badge badge-unknown">EVM only</span>
      </div>
    `;
  }

  if (!res.ok || !res.data) {
    return `
      <div class="result-item">
        <div>
          <strong>GoPlus Token Security (BSC chain 56)</strong>
          <div class="field-hint">Live query unavailable or returned no record: ${escapeHtml(res.error || 'No data')}. Fallback: rely on verified 2026-12-10 snapshot rows below.</div>
        </div>
        <span class="badge badge-warn">Fallback / No data</span>
      </div>
    `;
  }

  const d = res.data;
  const ownerField = res.ownerAddressPresent
    ? escapeHtml(d.owner_address)
    : 'Not returned (owner_address absent)';

  return `
    <div class="result-item">
      <div>
        <strong>GoPlus Token Security (live at ${escapeHtml(res.fetchedAt)})</strong>
        <div class="addr">${escapeHtml(res.address)}</div>
        <p>is_open_source: ${escapeHtml(d.is_open_source ?? 'n/a')}, is_proxy: ${escapeHtml(d.is_proxy ?? 'n/a')}, is_mintable: ${escapeHtml(d.is_mintable ?? 'n/a')}, is_honeypot: ${escapeHtml(d.is_honeypot ?? 'null')}, honeypot_with_same_creator: ${escapeHtml(d.honeypot_with_same_creator ?? '0')}, holder_count: ${escapeHtml(d.holder_count ?? 'n/a')}, buy_tax: ${escapeHtml(d.buy_tax ?? 'n/a')}, sell_tax: ${escapeHtml(d.sell_tax ?? 'n/a')}, owner_address: ${ownerField}.</p>
      </div>
      <span class="badge badge-verified">${getIcon('check')} GoPlus live</span>
    </div>
  `;
}

function renderDexScreenerResult(res) {
  if (!res.ok || !res.primaryPair) {
    return `
      <div class="result-item">
        <div>
          <strong>DexScreener live pairs</strong>
          <div class="field-hint">Live query unavailable or returned no pools: ${escapeHtml(res.error || 'No pairs')}. Fallback: use the verified 2026-12-10 liquidity figures in the table below.</div>
        </div>
        <span class="badge badge-warn">Fallback / No pairs</span>
      </div>
    `;
  }

  const p = res.primaryPair;
  const baseSymbol = p.baseToken?.symbol || 'Unknown';
  const quoteSymbol = p.quoteToken?.symbol || 'Unknown';
  const chainId = p.chainId || 'unknown';
  const dexId = p.dexId || 'unknown';
  const priceUsd = p.priceUsd ? `$${p.priceUsd}` : 'n/a';
  const liquidityUsd = formatUsd(p.liquidity?.usd);

  return `
    <div class="result-item">
      <div>
        <strong>DexScreener live (${escapeHtml(res.pairs.length)} pair(s), ${escapeHtml(res.fetchedAt)})</strong>
        <p>Top pair: ${escapeHtml(baseSymbol)} / ${escapeHtml(quoteSymbol)} on ${escapeHtml(dexId)} (${escapeHtml(chainId)}), price ${escapeHtml(priceUsd)}, liquidity ${escapeHtml(liquidityUsd)}.</p>
      </div>
      <span class="badge badge-verified">${getIcon('check')} DexScreener live</span>
    </div>
  `;
}

function initCloneTools() {
  const filterBar = document.querySelector('#clone-filter-bar');
  const tbody = document.querySelector('#clones-tbody');

  if (filterBar && tbody) {
    const buttons = Array.from(filterBar.querySelectorAll('[data-clone-filter]'));
    const rows = Array.from(tbody.querySelectorAll('tr'));

    const applyFilter = (filterKey) => {
      buttons.forEach((btn) => {
        const active = btn.dataset.cloneFilter === filterKey;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      rows.forEach((row) => {
        const name = row.dataset.cloneName || '';
        const highlighted = row.dataset.highlighted === 'true';
        const show =
          filterKey === 'all' ||
          (filterKey === 'highlighted' && highlighted) ||
          name === filterKey;
        row.classList.toggle('is-hidden', !show);
      });
    };

    filterBar.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-clone-filter]');
      if (!btn) return;
      applyFilter(btn.dataset.cloneFilter || 'all');
    });
  }

  const copyBtn = document.querySelector('#copy-alert-webhook');
  const templateEl = document.querySelector('#alert-webhook-template');
  const copyStatus = document.querySelector('#copy-alert-status');

  if (copyBtn && templateEl && copyStatus) {
    copyBtn.addEventListener('click', async () => {
      const text = templateEl.textContent || '';
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
          copyStatus.textContent = 'Webhook JSON template copied to clipboard.';
        } else {
          copyStatus.textContent = 'Clipboard API unavailable; select and copy the JSON block directly.';
        }
      } catch {
        copyStatus.textContent = 'Clipboard permission denied; select and copy the JSON block directly.';
      }
      syncLang();
    });
  }

  const form = document.querySelector('#clone-check-form');
  const input = document.querySelector('#clone-check-input');
  const resultBox = document.querySelector('#clone-check-result');
  if (!form || !input || !resultBox) return;

  const runCheck = async (rawQuery) => {
    const query = String(rawQuery || '').trim();
    if (!query) {
      resultBox.innerHTML =
        '<p class="field-hint">Enter a 0x BSC address, Solana address, or token symbol to query.</p>';
      syncLang();
      return;
    }

    const isEvm = /^0x[a-fA-F0-9]{40}$/.test(query);
    const localMatches = findLocalMatches(query);

    resultBox.innerHTML = `
      <div class="result-item">
        <div>
          <strong>Checking ${escapeHtml(query)}</strong>
          <div class="field-hint">Querying local records, GoPlus (BSC), and DexScreener...</div>
        </div>
        <span class="badge badge-demo">Querying</span>
      </div>
    `;
    syncLang();

    const [goPlusRes, dexRes] = await Promise.all([
      isEvm ? fetchGoPlus(query) : Promise.resolve({ ok: false }),
      fetchDexScreener(query)
    ]);

    resultBox.innerHTML = [
      renderLocalMatches(localMatches),
      renderGoPlusResult(goPlusRes, isEvm),
      renderDexScreenerResult(dexRes)
    ].join('');
    syncLang();
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    runCheck(input.value);
  });

  document.querySelectorAll('[data-quick-address]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const addr = btn.dataset.quickAddress || '';
      input.value = addr;
      runCheck(addr);
    });
  });

  const initialQuery = new URLSearchParams(window.location.search).get('q');
  if (initialQuery) {
    input.value = initialQuery;
    runCheck(initialQuery);
  }
}

function renderGrantsTableRows(grantsRes) {
  if (!grantsRes.ok) {
    return `
      <tr>
        <td colspan="5">Live fetch unavailable (${escapeHtml(grantsRes.error || 'network or CORS error')}) at ${escapeHtml(grantsRes.fetchedAt)}. Snapshot remains [] (0 grants published as of 2026-12-10).</td>
      </tr>
    `;
  }

  const grants = Array.isArray(grantsRes.grants) ? grantsRes.grants : [];
  if (grants.length === 0) {
    return `
      <tr>
        <td colspan="5">Live grants.json returned [] (0 grants published at ${escapeHtml(grantsRes.fetchedAt)} from ${escapeHtml(grantsRes.url || 'tapeout.foundation')}; listing due ${escapeHtml(FOUNDATION_STATE.grantsDue)}).</td>
      </tr>
    `;
  }

  return grants
    .map((item) => {
      const applicant = item.applicant || item.project || item.name || item.repo || 'Unknown';
      const track = item.track || item.category || 'Unspecified';
      const score = item.score ?? item.rating ?? 'n/a';
      const recusal = item.recusal ?? item.conflict ?? item.recused ?? 'None listed';
      const payment =
        item.payment ??
        item.amount ??
        (item.bem ? `${item.bem} BEM` : item.usd ? `$${item.usd}` : 'Pending');

      return `
        <tr>
          <td>${escapeHtml(applicant)}</td>
          <td>${escapeHtml(track)}</td>
          <td class="num">${escapeHtml(score)}</td>
          <td>${escapeHtml(recusal)}</td>
          <td class="num">${escapeHtml(payment)}</td>
        </tr>
      `;
    })
    .join('');
}

function initFoundationTools() {
  const usdInput = document.querySelector('#usd-calc-input');
  const impliedEl = document.querySelector('#calc-implied-bem');
  const medianEl = document.querySelector('#calc-median-bem');
  const liveEl = document.querySelector('#calc-live-bem');
  const gapRatioEl = document.querySelector('#calc-gap-ratio');
  const gapNoteEl = document.querySelector('#calc-gap-note');

  if (usdInput && impliedEl && medianEl && liveEl && gapRatioEl && gapNoteEl) {
    const updateCalc = () => {
      const parsed = Number.parseFloat(usdInput.value);
      const usd = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;

      const impliedBem = usd / FOUNDATION_STATE.impliedBemPriceUsd;
      const medianBem = usd / FOUNDATION_STATE.median7dBemPriceUsd;
      const liveBem = usd / FOUNDATION_STATE.liveBemPriceUsd;
      const gapRatio = FOUNDATION_STATE.impliedBemPriceUsd / FOUNDATION_STATE.liveBemPriceUsd;

      impliedEl.textContent = `${impliedBem.toFixed(2)} BEM`;
      medianEl.textContent = `${medianBem.toFixed(2)} BEM`;
      liveEl.textContent = `${liveBem.toFixed(2)} BEM`;
      gapRatioEl.textContent = `${gapRatio.toFixed(2)}x`;
      gapNoteEl.textContent =
        usd > 0
          ? `$${usd.toFixed(0)} equals ${medianBem.toFixed(1)} BEM at $6.80 median vs ${impliedBem.toFixed(1)} BEM at ~$24 implied`
          : 'Enter a positive USD amount to compare BEM payouts.';
      syncLang();
    };

    usdInput.addEventListener('input', updateCalc);
    document.querySelectorAll('[data-usd-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        usdInput.value = btn.dataset.usdPreset || '250';
        updateCalc();
      });
    });
    updateCalc();
  }

  const refreshBtn = document.querySelector('#foundation-refresh-btn');
  const statusBar = document.querySelector('#foundation-live-status');
  const statusBadge = document.querySelector('#foundation-live-badge');
  const multisigEl = document.querySelector('#multisig-balance-live');
  const pobCountEl = document.querySelector('#foundation-pob-count');
  const grantsTbody = document.querySelector('#live-grants-tbody');

  if (!refreshBtn || !statusBar || !statusBadge) return;

  refreshBtn.addEventListener('click', async () => {
    refreshBtn.disabled = true;
    statusBadge.textContent = 'Checking live...';
    syncLang();

    const [grantsRes, bscRes] = await Promise.all([
      fetchFoundationLive(),
      fetchBscLive()
    ]);

    if (grantsRes.ok) {
      const count = grantsRes.grantsCount ?? 0;
      const stateText = grantsRes.isEmptyArray
        ? '[] (empty array)'
        : `${count} grant record(s)`;
      statusBar.className = grantsRes.isEmptyArray
        ? 'alert-bar alert-bar-warn'
        : 'alert-bar alert-bar-ok';
      statusBar.querySelector('strong').textContent = `grants.json status: ${stateText}`;
      const subline = statusBar.querySelector('strong').nextElementSibling;
      if (subline) {
        subline.textContent = `Checked live at ${grantsRes.fetchedAt} from ${grantsRes.url || 'tapeout.foundation/data/grants.json'}; listing due ${FOUNDATION_STATE.grantsDue}.`;
      }
      statusBadge.className = grantsRes.isEmptyArray ? 'badge badge-warn' : 'badge badge-verified';
      statusBadge.textContent = grantsRes.isEmptyArray ? 'Live: []' : `Live: ${count} entries`;
    } else {
      statusBar.className = 'alert-bar alert-bar-warn';
      const subline = statusBar.querySelector('strong').nextElementSibling;
      if (subline) {
        subline.textContent = `Live fetch failed (${grantsRes.error || 'network or CORS error'}) at ${grantsRes.fetchedAt}. Snapshot value remains [] as of 2026-12-10.`;
      }
      statusBadge.className = 'badge badge-unknown';
      statusBadge.textContent = 'Fallback snapshot';
    }

    if (pobCountEl) {
      if (grantsRes.pobOk) {
        pobCountEl.textContent = `${grantsRes.pobCount} / 14 blocks (live at ${grantsRes.pobUrl})`;
      } else {
        pobCountEl.textContent = `0 / 14 blocks (snapshot; live PoB fallback: ${grantsRes.pobError || 'unreachable'})`;
      }
    }

    if (grantsTbody) {
      grantsTbody.innerHTML = renderGrantsTableRows(grantsRes);
    }

    if (multisigEl) {
      if (bscRes.ok) {
        multisigEl.textContent = `${bscRes.multisigBalanceFormatted} BEM (live BSC block ${bscRes.blockNumber.toLocaleString('en-US')} at ${bscRes.fetchedAt})`;
      } else {
        multisigEl.textContent = `3,660.92 BEM (snapshot 13:09 Dhaka 2026-12-10; live RPC fallback: ${bscRes.error})`;
      }
    }

    refreshBtn.disabled = false;
    syncLang();
  });
}

function initMethodTools() {
  const filterBar = document.querySelector('#questions-filter-bar');
  const tbody = document.querySelector('#open-questions-tbody');
  if (!filterBar || !tbody) return;

  const buttons = Array.from(filterBar.querySelectorAll('[data-question-filter]'));
  const rows = Array.from(tbody.querySelectorAll('tr'));

  filterBar.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-question-filter]');
    if (!btn) return;
    const key = btn.dataset.questionFilter || 'all';

    buttons.forEach((b) => {
      const active = b.dataset.questionFilter === key;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    rows.forEach((row) => {
      const status = row.dataset.questionStatus || 'open';
      const show = key === 'all' || status === key;
      row.classList.toggle('is-hidden', !show);
    });
  });
}

function initRadarDiffInspector() {
  const inspector = document.querySelector('#radar-diff-inspector');
  if (!inspector) return;

  const tabs = Array.from(inspector.querySelectorAll('[data-diff-pair]'));
  const titleEl = inspector.querySelector('#diff-pair-title');
  const forkBadgeEl = inspector.querySelector('#diff-fork-badge');
  const ratioFillEl = inspector.querySelector('#diff-ratio-fill');
  const metaEl = inspector.querySelector('#diff-fingerprint-meta');
  const repoAEl = inspector.querySelector('#diff-repo-a');
  const repoBEl = inspector.querySelector('#diff-repo-b');
  const createdAEl = inspector.querySelector('#diff-created-a');
  const createdBEl = inspector.querySelector('#diff-created-b');
  const hashAEl = inspector.querySelector('#diff-hash-a');
  const hashBEl = inspector.querySelector('#diff-hash-b');
  const forkAEl = inspector.querySelector('#diff-fork-a');
  const forkBEl = inspector.querySelector('#diff-fork-b');

  if (
    !titleEl ||
    !ratioFillEl ||
    !metaEl ||
    !repoAEl ||
    !repoBEl ||
    !createdAEl ||
    !createdBEl ||
    !hashAEl ||
    !hashBEl ||
    !forkAEl ||
    !forkBEl
  ) {
    return;
  }

  const pairSpecs = {
    tapout: {
      key: 'tapout',
      dup: RADAR_DUPLICATES[0],
      ratioLabel: '34 / 34 (100%)',
      ratioPct: 100,
      fingerprint: 'README SHA-256: 471bbff3...',
      cardMatch: 'SHA-256 471bbff3... (34/34 files)'
    },
    'remembrance-seal': {
      key: 'remembrance-seal',
      dup: RADAR_DUPLICATES[1],
      ratioLabel: '6 / 6 (100%)',
      ratioPct: 100,
      fingerprint: 'README SHA-256: f58ac13f...',
      cardMatch: 'SHA-256 f58ac13f... (6/6 files)'
    },
    tapelens: {
      key: 'tapelens',
      dup: RADAR_DUPLICATES[2],
      ratioLabel: '9 / 9 (100%)',
      ratioPct: 100,
      fingerprint: 'Shared file match: 9 / 9 files',
      cardMatch: '9 / 9 shared files'
    },
    breakwaterr: {
      key: 'breakwaterr',
      dup: RADAR_DUPLICATES[3],
      ratioLabel: '201 / 217 (92.6%)',
      ratioPct: 92.6,
      fingerprint: 'Shared file match: 201 / 217 files',
      cardMatch: '201 / 217 shared files'
    }
  };

  const ghCache = new Map();
  let activeKey = 'tapout';

  const getCachedCreated = async (repoSlug) => {
    if (ghCache.has(repoSlug)) return ghCache.get(repoSlug);
    const res = await fetchGitHubTarget(repoSlug, { timeoutMs: 4000 });
    const value =
      res.ok && res.data?.created_at
        ? `Created ${res.data.created_at} (GitHub API)`
        : '2026-12-07T08:30Z Radar snapshot';
    ghCache.set(repoSlug, value);
    return value;
  };

  const selectPair = (pairKey) => {
    const spec = pairSpecs[pairKey] || pairSpecs.tapout;
    activeKey = spec.key;

    tabs.forEach((tab) => {
      const selected = tab.dataset.diffPair === spec.key;
      tab.classList.toggle('is-active', selected);
      tab.setAttribute('aria-selected', selected ? 'true' : 'false');
    });

    titleEl.textContent = `${spec.key} duplicate fingerprint`;
    if (forkBadgeEl) {
      forkBadgeEl.textContent = `GitHub API: fork: ${String(spec.dup.forkFlag)}`;
    }
    ratioFillEl.style.width = `${spec.ratioPct}%`;
    metaEl.textContent = `${spec.fingerprint} | Shared files: ${spec.ratioLabel} | Radar fork filter missed because GitHub API reports fork: ${String(spec.dup.forkFlag)}.`;

    repoAEl.textContent = spec.dup.repoA;
    repoBEl.textContent = spec.dup.repoB;
    hashAEl.textContent = spec.cardMatch;
    hashBEl.textContent = spec.cardMatch;
    forkAEl.textContent = String(spec.dup.forkFlag);
    forkBEl.textContent = String(spec.dup.forkFlag);

    createdAEl.textContent = ghCache.get(spec.dup.repoA) || '2026-12-07T08:30Z Radar snapshot';
    createdBEl.textContent = ghCache.get(spec.dup.repoB) || '2026-12-07T08:30Z Radar snapshot';
    syncLang();

    Promise.all([
      getCachedCreated(spec.dup.repoA),
      getCachedCreated(spec.dup.repoB)
    ]).then(([createdA, createdB]) => {
      if (activeKey !== spec.key) return;
      createdAEl.textContent = createdA;
      createdBEl.textContent = createdB;
      syncLang();
    });
  };

  inspector.addEventListener('click', (event) => {
    const tab = event.target.closest('[data-diff-pair]');
    if (!tab) return;
    selectPair(tab.dataset.diffPair || 'tapout');
  });
}

function initTools() {
  initNavMenu('#nav-toggle', '.nav-list');
  initLangToggle('#lang-toggle');
  initCloneTools();
  initFoundationTools();
  initMethodTools();
  initRadarDiffInspector();
  window.addEventListener('tapetrust:langchange', () => {
    applyTranslations(getCurrentLang());
  });
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTools);
  } else {
    initTools();
  }
}
