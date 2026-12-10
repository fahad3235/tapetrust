const DEFAULT_BSC_RPCS = [
  'https://bsc-dataseed.binance.org',
  'https://bsc-dataseed1.defibit.io',
  'https://bsc.publicnode.com'
];

const BEM_ADDRESS = '0x5ce033B2bFCa3Af30b3e8C8457DeaF776A8b695a';
const MULTISIG_ADDRESS = '0x04B649076a11819EF7AdA36e02DD55e0923550Ee';
const FOUNDATION_GRANTS_URLS = [
  'https://tapeout.foundation/data/grants.json',
  'https://foundation.tapeout.net/data/grants.json'
];
const FOUNDATION_POB_URLS = [
  'https://tapeout.foundation/data/pob/index.json',
  'https://foundation.tapeout.net/data/pob/index.json'
];
const TINYTAPEOUT_NOTE =
  'Tiny Tapeout at https://tinytapeout.com/ is an open-source ASIC silicon chip shuttle project with 436 public repos as of 2026-12-10, unrelated to the TapeOut crypto protocol or BEM';

function padAddress(address) {
  return address.toLowerCase().replace(/^0x/, '').padStart(64, '0');
}

function formatTokenUnits(rawHex, decimals = 8, fractionDigits = 2) {
  const value = BigInt(rawHex);
  const scale = 10n ** BigInt(decimals);
  const whole = value / scale;
  const frac = value % scale;
  const fracStr = frac.toString().padStart(decimals, '0');
  const trimmed = fractionDigits >= 0 ? fracStr.slice(0, fractionDigits) : fracStr;
  const numeric = Number(`${whole}.${fracStr}`);
  const formatted = Number.isFinite(numeric)
    ? numeric.toLocaleString('en-US', {
        minimumFractionDigits: fractionDigits,
        maximumFractionDigits: fractionDigits
      })
    : `${whole}.${trimmed}`;
  return {
    raw: value.toString(),
    decimal: `${whole}.${fracStr}`,
    formatted
  };
}

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

async function rpcCall(rpcUrl, method, params, timeoutMs) {
  const payload = await fetchJsonWithTimeout(
    rpcUrl,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params })
    },
    timeoutMs
  );
  if (payload.error) {
    throw new Error(payload.error.message || 'RPC error');
  }
  return payload.result;
}

export async function fetchBscLive({ rpcUrls = DEFAULT_BSC_RPCS, timeoutMs = 8000 } = {}) {
  const fetchedAt = new Date().toISOString();
  const errors = [];

  for (const rpcUrl of rpcUrls) {
    try {
      const balanceData = `0x70a08231${padAddress(MULTISIG_ADDRESS)}`;
      const [blockHex, supplyHex, multisigHex] = await Promise.all([
        rpcCall(rpcUrl, 'eth_blockNumber', [], timeoutMs),
        rpcCall(rpcUrl, 'eth_call', [{ to: BEM_ADDRESS, data: '0x18160ddd' }, 'latest'], timeoutMs),
        rpcCall(rpcUrl, 'eth_call', [{ to: BEM_ADDRESS, data: balanceData }, 'latest'], timeoutMs)
      ]);

      const blockNumber = Number.parseInt(blockHex, 16);
      const supply = formatTokenUnits(supplyHex, 8, 2);
      const multisig = formatTokenUnits(multisigHex, 8, 2);

      return {
        ok: true,
        source: rpcUrl,
        fetchedAt,
        blockNumber,
        totalSupply: supply.decimal,
        totalSupplyFormatted: supply.formatted,
        multisigBalanceBem: multisig.decimal,
        multisigBalanceFormatted: multisig.formatted,
        error: null
      };
    } catch (err) {
      errors.push(`${rpcUrl}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  return {
    ok: false,
    source: null,
    fetchedAt,
    blockNumber: null,
    totalSupply: null,
    totalSupplyFormatted: null,
    multisigBalanceBem: null,
    multisigBalanceFormatted: null,
    error: errors.join('; ') || 'All BSC RPC endpoints failed'
  };
}

export async function fetchGoPlus(address, { chainId = '56', timeoutMs = 8000 } = {}) {
  const fetchedAt = new Date().toISOString();
  const trimmed = String(address || '').trim();
  if (!/^0x[a-fA-F0-9]{40}$/.test(trimmed)) {
    return {
      ok: false,
      fetchedAt,
      address: trimmed,
      data: null,
      ownerAddressPresent: false,
      error: 'Enter a valid 42-character 0x EVM address.'
    };
  }

  const lower = trimmed.toLowerCase();
  const url = `https://api.gopluslabs.io/api/v1/token_security/${encodeURIComponent(chainId)}?contract_addresses=${encodeURIComponent(lower)}`;

  try {
    const payload = await fetchJsonWithTimeout(url, {}, timeoutMs);
    const data = payload?.result?.[lower] || null;
    if (!data) {
      return {
        ok: false,
        fetchedAt,
        address: trimmed,
        data: null,
        ownerAddressPresent: false,
        error: 'GoPlus returned no security record for this address.'
      };
    }
    return {
      ok: true,
      fetchedAt,
      address: trimmed,
      data,
      ownerAddressPresent: Object.prototype.hasOwnProperty.call(data, 'owner_address') && Boolean(data.owner_address),
      error: null
    };
  } catch (err) {
    return {
      ok: false,
      fetchedAt,
      address: trimmed,
      data: null,
      ownerAddressPresent: false,
      error: err instanceof Error ? err.message : String(err)
    };
  }
}

export async function fetchDexScreener(query, { timeoutMs = 8000 } = {}) {
  const fetchedAt = new Date().toISOString();
  const trimmed = String(query || '').trim();
  if (!trimmed) {
    return {
      ok: false,
      fetchedAt,
      query: trimmed,
      pairs: [],
      primaryPair: null,
      error: 'Enter a token address or ticker query.'
    };
  }

  const looksLikeAddress = /^0x[a-fA-F0-9]{40}$/.test(trimmed) || /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(trimmed);
  const endpoints = looksLikeAddress
    ? [
        `https://api.dexscreener.com/latest/dex/tokens/${encodeURIComponent(trimmed)}`,
        `https://api.dexscreener.com/latest/dex/search?q=${encodeURIComponent(trimmed)}`
      ]
    : [`https://api.dexscreener.com/latest/dex/search?q=${encodeURIComponent(trimmed)}`];

  let lastError = 'No DEX pairs returned.';
  for (const url of endpoints) {
    try {
      const payload = await fetchJsonWithTimeout(url, {}, timeoutMs);
      const rawPairs = Array.isArray(payload?.pairs) ? payload.pairs : [];
      if (rawPairs.length > 0) {
        const pairs = [...rawPairs].sort(
          (a, b) => (Number(b?.liquidity?.usd) || 0) - (Number(a?.liquidity?.usd) || 0)
        );
        return {
          ok: true,
          fetchedAt,
          query: trimmed,
          pairs,
          primaryPair: pairs[0],
          error: null
        };
      }
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
    }
  }

  return {
    ok: false,
    fetchedAt,
    query: trimmed,
    pairs: [],
    primaryPair: null,
    error: lastError
  };
}

export async function fetchFoundationLive({
  grantsUrls = FOUNDATION_GRANTS_URLS,
  pobUrls = FOUNDATION_POB_URLS,
  timeoutMs = 8000
} = {}) {
  const fetchedAt = new Date().toISOString();
  const grantErrors = [];
  let grantsResult = {
    ok: false,
    url: grantsUrls[0],
    raw: null,
    grants: [],
    grantsCount: null,
    isEmptyArray: false,
    error: null
  };

  for (const url of grantsUrls) {
    try {
      const data = await fetchJsonWithTimeout(url, { cache: 'no-store' }, timeoutMs);
      const grants = Array.isArray(data) ? data : Array.isArray(data?.grants) ? data.grants : [];
      grantsResult = {
        ok: true,
        url,
        raw: data,
        grants,
        grantsCount: grants.length,
        isEmptyArray: Array.isArray(data) && data.length === 0,
        error: null
      };
      break;
    } catch (err) {
      grantErrors.push(`${url}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
  if (!grantsResult.ok) {
    grantsResult.error = grantErrors.join('; ');
  }

  const pobErrors = [];
  let pobResult = {
    pobOk: false,
    pobUrl: pobUrls[0],
    pobBlocks: [],
    pobCount: null,
    pobError: null
  };

  for (const url of pobUrls) {
    try {
      const pobData = await fetchJsonWithTimeout(url, { cache: 'no-store' }, timeoutMs);
      const pobBlocks = Array.isArray(pobData?.blocks)
        ? pobData.blocks
        : Array.isArray(pobData)
          ? pobData
          : [];
      pobResult = {
        pobOk: true,
        pobUrl: url,
        pobBlocks,
        pobCount: pobBlocks.length,
        pobError: null
      };
      break;
    } catch (err) {
      pobErrors.push(`${url}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
  if (!pobResult.pobOk) {
    pobResult.pobError = pobErrors.join('; ');
  }

  return {
    ...grantsResult,
    ...pobResult,
    fetchedAt
  };
}

function parseGitHubInput(rawInput) {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) return null;

  const clean = trimmed.replace(/^@/, '').replace(/\.git$/i, '');
  let pathname = clean;

  if (/^https?:\/\//i.test(clean)) {
    try {
      const parsed = new URL(clean);
      if (!/^(www\.)?github\.com$/i.test(parsed.hostname)) {
        return null;
      }
      pathname = parsed.pathname;
    } catch {
      return null;
    }
  } else if (/^(www\.)?github\.com\//i.test(clean)) {
    pathname = clean.replace(/^(www\.)?github\.com/i, '');
  }

  const parts = pathname.split('/').filter(Boolean);
  if (parts.length === 0) return null;

  if (parts[0].toLowerCase() === 'orgs' && parts[1]) {
    return { kind: 'org', owner: parts[1], repo: null, target: parts[1] };
  }
  if (parts.length >= 2) {
    return { kind: 'repo', owner: parts[0], repo: parts[1], target: `${parts[0]}/${parts[1]}` };
  }
  if (/^[a-zA-Z0-9-]+$/.test(parts[0])) {
    return { kind: 'org', owner: parts[0], repo: null, target: parts[0] };
  }
  return null;
}

async function fetchGitHubJson(url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: controller.signal
    });
    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }
    return { status: response.status, ok: response.ok, data };
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchGitHubTarget(rawInput, { timeoutMs = 8000 } = {}) {
  const fetchedAt = new Date().toISOString();
  const parsed = parseGitHubInput(rawInput);

  if (!parsed) {
    return {
      ok: false,
      kind: null,
      target: String(rawInput || '').trim(),
      status: null,
      isUnrelatedHardware: false,
      note: null,
      data: null,
      fetchedAt,
      error: 'Enter a GitHub repository URL, org URL, or owner/repo string.'
    };
  }

  const isTinyTapeout = parsed.owner.toLowerCase() === 'tinytapeout';
  const note = isTinyTapeout ? TINYTAPEOUT_NOTE : null;

  try {
    if (parsed.kind === 'repo') {
      const res = await fetchGitHubJson(
        `https://api.github.com/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}`,
        timeoutMs
      );
      return {
        ok: res.ok,
        kind: 'repo',
        target: parsed.target,
        status: res.status,
        isUnrelatedHardware: isTinyTapeout,
        note,
        data: res.data,
        fetchedAt,
        error: res.ok ? null : res.data?.message || `GitHub API returned HTTP ${res.status}`
      };
    }

    const orgRes = await fetchGitHubJson(
      `https://api.github.com/orgs/${encodeURIComponent(parsed.owner)}`,
      timeoutMs
    );
    if (orgRes.ok || orgRes.status !== 404) {
      return {
        ok: orgRes.ok,
        kind: 'org',
        target: parsed.target,
        status: orgRes.status,
        isUnrelatedHardware: isTinyTapeout,
        note,
        data: orgRes.data,
        fetchedAt,
        error: orgRes.ok ? null : orgRes.data?.message || `GitHub API returned HTTP ${orgRes.status}`
      };
    }

    const userRes = await fetchGitHubJson(
      `https://api.github.com/users/${encodeURIComponent(parsed.owner)}`,
      timeoutMs
    );
    return {
      ok: userRes.ok,
      kind: 'user',
      target: parsed.target,
      status: userRes.status,
      isUnrelatedHardware: isTinyTapeout,
      note,
      data: userRes.data,
      fetchedAt,
      error: userRes.ok ? null : userRes.data?.message || `GitHub API returned HTTP ${userRes.status}`
    };
  } catch (err) {
    return {
      ok: false,
      kind: parsed.kind,
      target: parsed.target,
      status: null,
      isUnrelatedHardware: isTinyTapeout,
      note,
      data: null,
      fetchedAt,
      error: err instanceof Error ? err.message : String(err)
    };
  }
}

export function initNavMenu(toggleSelector = '#nav-toggle', listSelector = '.nav-list') {
  if (typeof document === 'undefined') return;
  const toggle = document.querySelector(toggleSelector);
  const navList = document.querySelector(listSelector);
  if (!toggle || !navList) return;

  const setOpen = (open) => {
    navList.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  };

  toggle.addEventListener('click', () => {
    const isOpen = navList.classList.contains('is-open');
    setOpen(!isOpen);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navList.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });

  navList.querySelectorAll('a').forEach((linkEl) => {
    linkEl.addEventListener('click', () => {
      setOpen(false);
    });
  });
}
