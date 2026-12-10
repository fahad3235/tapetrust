import {
  META,
  BEM_TOKEN,
  BEM_MINTER,
  CLONES_BSC,
  CLONES_SOLANA,
  NON_CLONES,
  RADAR_DUPLICATES,
  RADAR_DEAD_LINKS,
  FOUNDATION_STATE,
  POB_DEMO_ENTRIES,
  BUILDER_PROFILES,
  UNRELATED_ORGS
} from './data.js';
import {
  fetchBscLive,
  fetchGoPlus,
  fetchDexScreener,
  fetchFoundationLive,
  fetchGitHubTarget,
  initNavMenu
} from './live.js';
import { applyTranslations, getCurrentLang, initLangToggle } from './i18n.js';

function syncTranslations() {
  if (typeof document !== 'undefined') {
    applyTranslations(getCurrentLang());
  }
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getBasePrefix() {
  if (typeof window === 'undefined') return './';
  return /\/(registry|contract|clones|radar|foundation|why|method)(\/|$)/.test(window.location.pathname)
    ? '../'
    : './';
}

function buildSearchIndex() {
  const base = getBasePrefix();
  const items = [
    {
      kind: 'Canonical Token',
      badgeClass: 'badge-warn',
      badgeText: 'Real BEM',
      title: `BEM Token (${BEM_TOKEN.address})`,
      detail: `Supply ${BEM_TOKEN.totalSupply} BEM at block ${BEM_TOKEN.totalSupplyBlock.toLocaleString('en-US')}. No owner(), not a proxy, mint cap not enforced.`,
      href: `${base}contract/`,
      keywords: [BEM_TOKEN.address, 'bem', 'real bem', 'canonical', 'token', 'tapeout']
    },
    {
      kind: 'Minter Proxy',
      badgeClass: 'badge-verified',
      badgeText: 'Sealed 0x0',
      title: `Minter UUPS Proxy (${BEM_MINTER.address})`,
      detail: `Implementation ${BEM_MINTER.implementation}. Owner 0x000...000, isSealed=true, tasksFrozen=true, paused=false.`,
      href: `${base}contract/`,
      keywords: [BEM_MINTER.address, BEM_MINTER.implementation, 'minter', 'uups', 'proxy', 'sealed']
    },
    {
      kind: 'Foundation Multisig',
      badgeClass: 'badge-unverified',
      badgeText: '3/5 Multisig',
      title: `Foundation & Factory Multisig (${FOUNDATION_STATE.multisigAddress})`,
      detail: `Holds ${FOUNDATION_STATE.multisigBalanceBem.toLocaleString('en-US')} BEM on BSC. Signers unnamed; X Layer address unpublished.`,
      href: `${base}foundation/`,
      keywords: [FOUNDATION_STATE.multisigAddress, 'multisig', 'foundation', 'factory', 'tapehub']
    }
  ];

  for (const clone of CLONES_BSC) {
    items.push({
      kind: `BSC Clone ${clone.id}`,
      badgeClass: 'badge-warn',
      badgeText: clone.highlight ? 'Flagged Clone' : 'Clone Watch',
      title: `${clone.id}: ${clone.name} (${clone.contract})`,
      detail: `${clone.venue} (${clone.pair}), liquidity ${clone.liquidity}, holders ${clone.holders}. ${clone.riskShape}.`,
      href: `${base}clones/#${clone.id}`,
      keywords: [clone.id, clone.name, clone.contract, clone.deployer, clone.venue, clone.pair, clone.flags]
    });
  }

  items.push({
    kind: 'Solana Squat',
    badgeClass: 'badge-warn',
    badgeText: 'Solana',
    title: `Solana pump.fun cluster (${CLONES_SOLANA.featuredPairAddress})`,
    detail: `${CLONES_SOLANA.countLabel}, ${CLONES_SOLANA.marketCapRange}. ${CLONES_SOLANA.featuredPairNote}`,
    href: `${base}clones/#solana`,
    keywords: [
      CLONES_SOLANA.featuredPairAddress,
      CLONES_SOLANA.uniswapV4Pair.pairId,
      'solana',
      'pump.fun',
      'tapeout.world'
    ]
  });

  for (const entry of NON_CLONES) {
    items.push({
      kind: 'Non-Clone',
      badgeClass: 'badge-unknown',
      badgeText: 'Not a clone',
      title: `${entry.name} (${entry.symbol})`,
      detail: `${entry.status}. ${entry.detail}`,
      href: `${base}clones/#non-clones`,
      keywords: [entry.name, entry.symbol, entry.detail]
    });
  }

  for (const org of UNRELATED_ORGS) {
    items.push({
      kind: 'Unrelated Hardware',
      badgeClass: 'badge-unknown',
      badgeText: 'Unrelated hardware project',
      title: `${org.name} (${org.org})`,
      detail: `${org.note} (${org.publicRepos} public repos checked ${org.checkedDate}; ${org.website}).`,
      href: `${base}radar/`,
      keywords: [org.org, org.name, org.githubUrl, org.website, 'asic', 'silicon', 'tinytapeout']
    });
  }

  for (const dup of RADAR_DUPLICATES) {
    items.push({
      kind: 'Radar Duplicate',
      badgeClass: 'badge-warn',
      badgeText: 'fork: false',
      title: dup.pair,
      detail: `${dup.matchEvidence}. Both repositories report fork: false on GitHub API.`,
      href: `${base}radar/`,
      keywords: [dup.pair, dup.repoA, dup.repoB, dup.matchEvidence, 'duplicate', 'radar']
    });
  }

  for (const dead of RADAR_DEAD_LINKS) {
    items.push({
      kind: 'Radar Dead Link',
      badgeClass: 'badge-revoked',
      badgeText: 'HTTP 404',
      title: dead.repo,
      detail: `${dead.status} (${dead.commits} commits listed, ${dead.stars} stars).`,
      href: `${base}radar/`,
      keywords: [dead.repo, '404', 'dead', 'opengate', 'radar']
    });
  }

  for (const demo of POB_DEMO_ENTRIES) {
    items.push({
      kind: 'PoB Seeded Example',
      badgeClass: 'badge-demo',
      badgeText: 'DEMO',
      title: `${demo.name} (${demo.repo})`,
      detail: `${demo.note}`,
      href: `${base}registry/`,
      keywords: [demo.name, demo.repo, demo.url, demo.builder, 'pob', 'demo']
    });
  }

  return items;
}

function detectGitHubQuery(rawQuery) {
  const trimmed = String(rawQuery || '').trim();
  if (!trimmed) return null;
  if (/^https?:\/\/(www\.)?github\.com\//i.test(trimmed)) return trimmed;
  if (/^(www\.)?github\.com\//i.test(trimmed)) return trimmed;
  if (/^tinytapeout$/i.test(trimmed) || /^tiny\s+tapeout$/i.test(trimmed)) return 'TinyTapeout';
  if (/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(trimmed)) return trimmed;
  return null;
}

function renderGitHubLiveCard(res) {
  if (!res) return '';
  const base = getBasePrefix();

  const statusText = res.status ? `HTTP ${res.status}` : 'Network error';
  const badgeClass = res.isUnrelatedHardware
    ? 'badge-unknown'
    : res.ok
      ? 'badge-verified'
      : 'badge-revoked';
  const badgeText = res.isUnrelatedHardware
    ? 'Unrelated hardware project'
    : `GitHub ${statusText}`;

  const cards = [];

  if (res.isUnrelatedHardware) {
    const tiny = UNRELATED_ORGS[0];
    cards.push(`
      <article class="result-item">
        <div>
          <div class="btn-row">
            <span class="badge badge-unknown">Unrelated hardware project</span>
            <strong>Tiny Tapeout (https://tinytapeout.com/)</strong>
          </div>
          <p>${escapeHtml(res.note || tiny.note)} Excluded by Radar's ASIC filter.</p>
        </div>
        <a class="btn-secondary btn-sm" href="${base}radar/">Radar exclusion</a>
      </article>
    `);
  }

  if (res.ok && res.data && res.kind === 'repo') {
    const d = res.data;
    const licenseName = d.license?.spdx_id || d.license?.name || 'No license';
    const stars = Number.isFinite(d.stargazers_count) ? d.stargazers_count.toLocaleString('en-US') : '0';
    cards.push(`
      <article class="result-item">
        <div>
          <div class="btn-row">
            <span class="badge ${badgeClass}">${escapeHtml(badgeText)}</span>
            <strong class="mono">${escapeHtml(d.full_name || res.target)}</strong>
          </div>
          <p>GitHub status ${escapeHtml(statusText)}, fork: ${d.fork ? 'true' : 'false'}, license: ${escapeHtml(licenseName)}, stars: ${escapeHtml(stars)}.</p>
        </div>
        <a class="btn-secondary btn-sm" href="${escapeHtml(d.html_url || `https://github.com/${res.target}`)}" target="_blank" rel="noopener noreferrer">Open GitHub</a>
      </article>
    `);
  } else if (res.ok && res.data) {
    const d = res.data;
    const reposCount = Number.isFinite(d.public_repos) ? d.public_repos.toLocaleString('en-US') : 'unknown';
    cards.push(`
      <article class="result-item">
        <div>
          <div class="btn-row">
            <span class="badge ${badgeClass}">${escapeHtml(badgeText)}</span>
            <strong class="mono">${escapeHtml(d.login || res.target)}</strong>
          </div>
          <p>GitHub status ${escapeHtml(statusText)}, account type ${escapeHtml(res.kind || 'org')}, public repos: ${escapeHtml(reposCount)}.</p>
        </div>
        <a class="btn-secondary btn-sm" href="${escapeHtml(d.html_url || `https://github.com/${res.target}`)}" target="_blank" rel="noopener noreferrer">Open GitHub</a>
      </article>
    `);
  } else {
    cards.push(`
      <article class="result-item">
        <div>
          <div class="btn-row">
            <span class="badge ${badgeClass}">${escapeHtml(badgeText)}</span>
            <strong class="mono">${escapeHtml(res.target)}</strong>
          </div>
          <p>GitHub live check returned ${escapeHtml(statusText)}: ${escapeHtml(res.error || 'Repository or org not found.')}</p>
        </div>
        <a class="btn-secondary btn-sm" href="${base}radar/">Check Radar audit</a>
      </article>
    `);
  }

  return cards.join('');
}

function renderHeroSearchResults(container, matches, query, { githubLiveHtml = '', githubPending = false } = {}) {
  const trimmed = query.trim();
  if (!trimmed) {
    container.hidden = true;
    container.innerHTML = '';
    return;
  }

  const base = getBasePrefix();
  container.hidden = false;
  const parts = [];

  if (githubPending) {
    parts.push(`
      <article class="result-item">
        <div>
          <strong>Checking GitHub API for "${escapeHtml(trimmed)}"...</strong>
          <p>Fetching live repository or org metadata (status, fork flag, license, stars).</p>
        </div>
      </article>
    `);
  } else if (githubLiveHtml) {
    parts.push(githubLiveHtml);
  }

  if (matches.length === 0 && !githubLiveHtml && !githubPending) {
    const looksLikeAddress = /^0x[a-fA-F0-9]{40}$/.test(trimmed) || /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(trimmed);
    const liveHint = looksLikeAddress
      ? `<a class="btn-secondary btn-sm" href="${base}clones/?q=${encodeURIComponent(trimmed)}">Run live GoPlus and DEX check</a>`
      : `<a class="btn-secondary btn-sm" href="${base}clones/">Inspect Clone Watch</a>`;
    parts.push(`
      <div class="result-item">
        <div>
          <strong>No local match for "${escapeHtml(trimmed)}"</strong>
          <p>Not found in canonical BEM, 10 BSC clones, 4 Radar duplicate pairs, or 3 DEMO PoB entries.</p>
        </div>
        ${liveHint}
      </div>
    `);
  } else if (matches.length > 0) {
    const shown = matches.slice(0, 6);
    parts.push(
      shown
        .map(
          (item) => `
        <article class="result-item">
          <div>
            <div class="btn-row">
              <span class="badge ${escapeHtml(item.badgeClass)}">${escapeHtml(item.badgeText)}</span>
              <strong>${escapeHtml(item.title)}</strong>
            </div>
            <p>${escapeHtml(item.detail)}</p>
          </div>
          <a class="btn-secondary btn-sm" href="${escapeHtml(item.href)}">Open</a>
        </article>`
        )
        .join('')
    );
    if (matches.length > 6) {
      parts.push(`<p class="field-hint">Showing 6 of ${matches.length} local matches.</p>`);
    }
  }

  container.innerHTML = parts.join('');
  syncTranslations();
}

function initHeroSearch() {
  const form = document.querySelector('#hero-search-form');
  const input = document.querySelector('#hero-search-input');
  const results = document.querySelector('#hero-search-results');
  if (!form || !input || !results) return;

  const index = buildSearchIndex();
  let debounceTimer = null;
  let activeLookupId = 0;

  const findLocalMatches = (raw) => {
    const q = raw.trim().toLowerCase();
    if (!q) return [];
    return index.filter((item) => {
      const haystack = `${item.kind} ${item.title} ${item.detail} ${item.keywords.join(' ')}`.toLowerCase();
      return haystack.includes(q);
    });
  };

  const runLiveGitHub = async (raw, target) => {
    const lookupId = ++activeLookupId;
    const matches = findLocalMatches(raw);
    renderHeroSearchResults(results, matches, raw, { githubPending: true });
    const ghRes = await fetchGitHubTarget(target);
    if (lookupId !== activeLookupId) return;
    if (input.value.trim() !== raw.trim()) return;
    renderHeroSearchResults(results, matches, raw, {
      githubLiveHtml: renderGitHubLiveCard(ghRes)
    });
  };

  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    activeLookupId++;
    const raw = input.value;
    const matches = findLocalMatches(raw);
    const ghTarget = detectGitHubQuery(raw);
    renderHeroSearchResults(results, matches, raw, { githubPending: Boolean(ghTarget) });
    if (ghTarget) {
      debounceTimer = setTimeout(() => {
        runLiveGitHub(raw, ghTarget);
      }, 350);
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearTimeout(debounceTimer);
    const raw = input.value;
    const matches = findLocalMatches(raw);
    const ghTarget = detectGitHubQuery(raw);
    if (ghTarget) {
      runLiveGitHub(raw, ghTarget);
      return;
    }
    renderHeroSearchResults(results, matches, raw);
  });

  document.querySelectorAll('.quick-chip[data-query]').forEach((chip) => {
    chip.addEventListener('click', () => {
      clearTimeout(debounceTimer);
      const q = chip.dataset.query || '';
      input.value = q;
      const matches = findLocalMatches(q);
      const ghTarget = detectGitHubQuery(q);
      if (ghTarget) {
        runLiveGitHub(q, ghTarget);
      } else {
        renderHeroSearchResults(results, matches, q);
      }
      input.focus();
    });
  });
}

function initDieMap() {
  const svg = document.querySelector('#die-map-svg');
  const detail = document.querySelector('#die-pad-detail');
  if (!svg || !detail) return;

  const pads = Array.from(svg.querySelectorAll('.die-pad[data-pad]'));

  const selectPad = (padEl) => {
    const slotNum = Number.parseInt(padEl.dataset.pad || '1', 10);
    const padded = String(slotNum).padStart(2, '0');
    for (const p of pads) {
      p.classList.toggle('is-selected', p === padEl);
    }
    detail.innerHTML = `
      <div class="panel-head">
        <h3>Slot ${padded}: EMPTY</h3>
        <span class="badge badge-unverified">0 / 14 lit</span>
      </div>
      <p>Live Proof-of-Build index on tapeout.foundation shows EMPTY SLOTS as of 2026-12-10 13:07 Dhaka. Five gates are required to light Slot ${padded}:</p>
      <ol>
        <li>Public GitHub repository plus pinned 40-char commit SHA.</li>
        <li>Built artifact plus 64-char SHA-256 hash.</li>
        <li>GitHub Actions SLSA and actions/attest workflow.</li>
        <li>Sigstore signed attestation in Rekor log.</li>
        <li>Independent human reviewer reproduction check.</li>
      </ol>
      <div><a class="btn-secondary btn-sm" href="${getBasePrefix()}registry/">Open PoB registry</a></div>
    `;
    syncTranslations();
  };

  for (const padEl of pads) {
    padEl.addEventListener('click', () => selectPad(padEl));
    padEl.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        selectPad(padEl);
      }
    });
  }
}

function evaluateNand(a, b) {
  return a === 1 && b === 1 ? 0 : 1;
}

const NETLIST_VARIANTS = [
  {
    netlist: 'Netlist v1: nand u14(n3, n7, out_q);',
    sha256: 'c28b125a9737a9acbfad6e82b8c00466bf839ddf2a2472cf371ee9ba5e31200c'
  },
  {
    netlist: 'Netlist v2: nand u14(n3, n8, out_q); (1 gate wire flipped)',
    sha256: '2004cfac0e4be9471deaff779f0bd3dd8bca68c03ff0380ae363dce1c5ec5e27'
  }
];

function initNandLab() {
  const section = document.querySelector('#nand-lab');
  const btnA = document.querySelector('#nand-input-a');
  const btnB = document.querySelector('#nand-input-b');
  const modeSelect = document.querySelector('#nand-mode');
  const statusText = document.querySelector('#nand-status-text');
  const wireA = document.querySelector('#nand-wire-a');
  const wireB = document.querySelector('#nand-wire-b');
  const wireQ = document.querySelector('#nand-wire-q');
  const labelA = document.querySelector('#nand-label-a');
  const labelB = document.querySelector('#nand-label-b');
  const labelQ = document.querySelector('#nand-label-q');
  const truthRows = Array.from(document.querySelectorAll('.nand-truth-row'));
  const hashBtn = document.querySelector('#nand-hash-demo');
  const hashNetlist = document.querySelector('#nand-hash-netlist');
  const hashDigest = document.querySelector('#nand-hash-digest');

  if (!section || !btnA || !btnB) return;

  let inputA = 0;
  let inputB = 0;
  let variantIdx = 0;

  const setWireState = (el, high) => {
    if (!el) return;
    el.setAttribute('class', high ? 'nand-wire-high' : 'nand-wire-low');
  };

  const renderNand = () => {
    const q = evaluateNand(inputA, inputB);
    const mode = modeSelect?.value || 'pob';

    btnA.classList.toggle('is-high', inputA === 1);
    btnA.setAttribute('aria-pressed', inputA === 1 ? 'true' : 'false');
    btnA.textContent = `Input A: CI rebuild (${inputA})`;

    btnB.classList.toggle('is-high', inputB === 1);
    btnB.setAttribute('aria-pressed', inputB === 1 ? 'true' : 'false');
    btnB.textContent = `Input B: Human check (${inputB})`;

    setWireState(wireA, inputA === 1);
    setWireState(wireB, inputB === 1);
    setWireState(wireQ, q === 1);

    if (labelA) labelA.textContent = `A=${inputA}`;
    if (labelB) labelB.textContent = `B=${inputB}`;
    if (labelQ) {
      labelQ.textContent = `Q=${q}`;
      labelQ.setAttribute('fill', q === 1 ? 'var(--ok)' : 'var(--text-muted)');
    }

    for (const row of truthRows) {
      const ra = Number.parseInt(row.dataset.a || '0', 10);
      const rb = Number.parseInt(row.dataset.b || '0', 10);
      row.classList.toggle('is-current', ra === inputA && rb === inputB);
    }

    if (statusText) {
      if (mode === 'universal') {
        const notA = evaluateNand(inputA, inputA);
        const andAB = evaluateNand(q, q);
        statusText.textContent = `Universal Gate Demo: NAND(${inputA}, ${inputB}) = ${q}; NOT(A) = NAND(A, A) = ${notA}; AND(A, B) = NAND(Q, Q) = ${andAB}.`;
      } else if (q === 0) {
        statusText.textContent = 'Output Q = 0: both CI rebuild and independent human check passed, clearing the gate to light a PoB die pad.';
      } else {
        statusText.textContent = 'Output Q = 1: at least one proof gate is missing, so TapeTrust keeps the PoB slot unlit.';
      }
    }
    syncTranslations();
  };

  btnA.addEventListener('click', () => {
    inputA = inputA === 1 ? 0 : 1;
    renderNand();
  });

  btnB.addEventListener('click', () => {
    inputB = inputB === 1 ? 0 : 1;
    renderNand();
  });

  if (modeSelect) {
    modeSelect.addEventListener('change', renderNand);
  }

  if (hashBtn && hashNetlist && hashDigest) {
    hashBtn.addEventListener('click', () => {
      variantIdx = variantIdx === 0 ? 1 : 0;
      const v = NETLIST_VARIANTS[variantIdx];
      hashNetlist.textContent = v.netlist;
      hashDigest.textContent = `SHA-256: ${v.sha256}`;
      syncTranslations();
    });
  }

  renderNand();
}

let currentBaseSupply = Number.parseFloat(BEM_TOKEN.totalSupply) || 691461.21;

function simulateMint(caller, amount, baseSupply = currentBaseSupply) {
  const maxSupply = Number.parseFloat(BEM_TOKEN.maxSupply) || 21000000;
  const safeAmount = Number.isFinite(amount) && amount >= 0 ? amount : 0;

  if (caller !== 'minter') {
    return {
      ok: false,
      verdict: 'Reverts NotMinter()',
      startingSupply: baseSupply,
      simulatedSupply: baseSupply,
      maxSupply,
      exceedsCap: baseSupply > maxSupply,
      overage: Math.max(0, baseSupply - maxSupply)
    };
  }

  const simulatedSupply = baseSupply + safeAmount;
  return {
    ok: true,
    verdict: 'Simulates SUCCESS — mint() checks only msg.sender == minter, no cap guard',
    startingSupply: baseSupply,
    simulatedSupply,
    maxSupply,
    exceedsCap: simulatedSupply > maxSupply,
    overage: Math.max(0, simulatedSupply - maxSupply)
  };
}

function renderMintSim() {
  const callerEl = document.querySelector('#sim-caller');
  const amountEl = document.querySelector('#sim-amount');
  const barFill = document.querySelector('#sim-bar-fill');
  const resultEl = document.querySelector('#mint-sim-result');
  if (!callerEl || !amountEl || !resultEl) return;

  const caller = callerEl.value === 'eoa' ? 'eoa' : 'minter';
  const amount = Number.parseFloat(amountEl.value);
  const sim = simulateMint(caller, Number.isFinite(amount) ? amount : 0, currentBaseSupply);

  if (barFill) {
    const pct = Math.min(100, Math.max(2, (sim.simulatedSupply / sim.maxSupply) * 100));
    barFill.style.width = `${pct.toFixed(2)}%`;
    barFill.classList.toggle('sim-bar-overflow', sim.exceedsCap && sim.ok);
  }

  const fmt = (n) =>
    n.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

  let badgeClass = 'badge-verified';
  let badgeLabel = 'Under 21M constant';
  if (!sim.ok) {
    badgeClass = 'badge-revoked';
    badgeLabel = 'Reverted';
  } else if (sim.exceedsCap) {
    badgeClass = 'badge-revoked';
    badgeLabel = 'Exceeds 21M constant';
  }

  const overNote = sim.exceedsCap && sim.ok
    ? ` (+${fmt(sim.overage)} BEM over)`
    : '';

  resultEl.innerHTML = `
    <div class="panel-head">
      <strong>${escapeHtml(sim.verdict)}</strong>
      <span class="badge ${badgeClass}">${escapeHtml(badgeLabel)}</span>
    </div>
    <p class="num">Starting supply: ${fmt(sim.startingSupply)} BEM | Simulated totalSupply: ${fmt(sim.simulatedSupply)} BEM vs ${fmt(sim.maxSupply)} MAX_SUPPLY constant${overNote}.</p>
  `;
  syncTranslations();
}

function initMintSimulator() {
  const panel = document.querySelector('#mint-sim-panel');
  const callerEl = document.querySelector('#sim-caller');
  const amountEl = document.querySelector('#sim-amount');
  if (!panel || !callerEl || !amountEl) return;

  callerEl.addEventListener('change', renderMintSim);
  amountEl.addEventListener('input', renderMintSim);

  panel.querySelectorAll('.sim-preset[data-amount]').forEach((btn) => {
    btn.addEventListener('click', () => {
      amountEl.value = btn.dataset.amount || '0';
      renderMintSim();
    });
  });

  renderMintSim();
}

function formatUtcMinute(isoString) {
  const dt = new Date(isoString);
  if (Number.isNaN(dt.getTime())) return isoString;
  return dt.toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
}

async function refreshBscSummary({ onContractPage = false } = {}) {
  const heroSupply = document.querySelector('#live-bem-supply');
  const heroMeta = document.querySelector('#live-bem-meta');
  const rpcBlock = document.querySelector('#rpc-block');
  const rpcSupply = document.querySelector('#rpc-supply');
  const rpcMultisig = document.querySelector('#rpc-multisig');
  const rpcFetched = document.querySelector('#rpc-fetched');
  const rpcSource = document.querySelector('#rpc-source');
  const rpcStatusNote = document.querySelector('#rpc-status-note');

  if (!heroSupply && !rpcBlock) return;

  if (onContractPage && rpcStatusNote) {
    rpcStatusNote.textContent = 'Querying BSC JSON-RPC...';
    syncTranslations();
  }

  const res = await fetchBscLive();
  if (!res.ok) {
    if (onContractPage && rpcStatusNote) {
      rpcStatusNote.textContent = `Live RPC unavailable (${res.error}); showing ${META.fetchedLabel} snapshot.`;
      syncTranslations();
    }
    return;
  }

  const blockFormatted = res.blockNumber.toLocaleString('en-US');
  const timeFormatted = formatUtcMinute(res.fetchedAt);

  const parsedSupply = Number.parseFloat(res.totalSupply);
  if (Number.isFinite(parsedSupply) && parsedSupply > 0) {
    currentBaseSupply = parsedSupply;
    renderMintSim();
  }

  if (heroSupply) {
    heroSupply.textContent = `${res.totalSupplyFormatted} BEM`;
  }
  if (heroMeta) {
    heroMeta.textContent = `Block ${blockFormatted}, ${timeFormatted} (live RPC)`;
  }
  if (rpcBlock) {
    rpcBlock.textContent = blockFormatted;
  }
  if (rpcSupply) {
    rpcSupply.textContent = `${res.totalSupplyFormatted} BEM`;
  }
  if (rpcMultisig) {
    rpcMultisig.textContent = `${res.multisigBalanceFormatted} BEM`;
  }
  if (rpcFetched) {
    rpcFetched.textContent = timeFormatted;
  }
  if (rpcSource) {
    rpcSource.textContent = `Live via ${new URL(res.source).hostname}`;
  }
  if (rpcStatusNote) {
    rpcStatusNote.textContent = 'Live BSC RPC verified; BscScan returned HTTP 403 on 2026-12-10.';
  }
  syncTranslations();
}

function initContractPage() {
  const btn = document.querySelector('#reverify-bsc');
  if (!btn) return;
  btn.addEventListener('click', () => {
    refreshBscSummary({ onContractPage: true });
  });
}

function initRegistryFilter() {
  const searchInput = document.querySelector('#registry-search');
  const table = document.querySelector('#registry-table');
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn[data-filter]'));
  const builderButtons = Array.from(document.querySelectorAll('.builder-filter-btn[data-builder]'));
  if (!searchInput || !table) return;

  const rows = Array.from(table.querySelectorAll('tbody tr'));
  let activeCategory = 'all';

  const applyFilter = () => {
    const query = searchInput.value.trim().toLowerCase();
    for (const row of rows) {
      const cat = row.dataset.category || '';
      const haystack = `${row.dataset.search || ''} ${row.dataset.builder || ''} ${row.textContent || ''}`.toLowerCase();
      const matchesCat = activeCategory === 'all' || cat === activeCategory;
      const matchesQuery = !query || haystack.includes(query);
      row.hidden = !(matchesCat && matchesQuery);
    }
  };

  searchInput.addEventListener('input', applyFilter);
  for (const btn of filterButtons) {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.filter || 'all';
      for (const other of filterButtons) {
        const isCurrent = other === btn;
        other.classList.toggle('is-active', isCurrent);
        other.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
      }
      applyFilter();
    });
  }

  for (const btn of builderButtons) {
    btn.addEventListener('click', () => {
      const handle = btn.dataset.builder || '';
      activeCategory = 'all';
      for (const other of filterButtons) {
        const isAll = other.dataset.filter === 'all';
        other.classList.toggle('is-active', isAll);
        other.setAttribute('aria-pressed', isAll ? 'true' : 'false');
      }
      searchInput.value = handle;
      applyFilter();
      table.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }
}

function computeExpiryQueue(entries = POB_DEMO_ENTRIES, referenceDateStr = META.deepDiveDate) {
  const refMs = Date.parse(`${referenceDateStr}T00:00:00Z`);
  const dayMs = 86400000;
  return entries
    .map((entry) => {
      const expMs = Date.parse(`${entry.expiryDate}T00:00:00Z`);
      const daysRemaining = Number.isFinite(expMs) && Number.isFinite(refMs)
        ? Math.round((expMs - refMs) / dayMs)
        : null;
      return { ...entry, daysRemaining };
    })
    .filter((entry) => entry.daysRemaining !== null && entry.daysRemaining <= 30);
}

function initExpiryCountdownQueue() {
  const tbody = document.querySelector('#expiry-queue-body');
  if (!tbody) return;

  const expiring = computeExpiryQueue();
  if (expiring.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6">No DEMO entries expire within 30 days.</td></tr>';
    return;
  }

  tbody.innerHTML = expiring
    .map((entry) => {
      const pillClass = entry.daysRemaining <= 30 ? 'countdown-pill countdown-soon' : 'countdown-pill';
      return `
        <tr>
          <td><strong>${escapeHtml(entry.name)}</strong> (<span class="mono">${escapeHtml(entry.repo)}</span>)</td>
          <td><span class="badge badge-demo">DEMO</span></td>
          <td class="num">${escapeHtml(entry.verifiedDate)}</td>
          <td class="num">${escapeHtml(entry.expiryDate)}</td>
          <td><span class="${pillClass}">${entry.daysRemaining} days remaining</span></td>
          <td><a href="#pob-flow-heading">Run renewal checklist</a></td>
        </tr>
      `;
    })
    .join('');
  syncTranslations();
}

function initPobLiveRefresh() {
  const btn = document.querySelector('#refresh-pob-status');
  const note = document.querySelector('#pob-live-note');
  if (!btn || !note) return;

  btn.addEventListener('click', async () => {
    note.textContent = 'Checking tapeout.foundation...';
    syncTranslations();
    const res = await fetchFoundationLive();
    if (res.ok || res.pobOk) {
      const grantsPart = res.ok ? `grants.json: ${res.grantsCount}` : 'grants.json unavailable';
      const pobPart = res.pobOk ? `PoB blocks: ${res.pobCount} / 14` : 'PoB index unavailable';
      note.textContent = `${pobPart}, ${grantsPart} (${formatUtcMinute(res.fetchedAt)})`;
    } else {
      note.textContent = `Snapshot 2026-12-10 13:07 Dhaka (live browser check unavailable: ${res.error})`;
    }
    syncTranslations();
  });
}

function initSlsaCopy() {
  const btn = document.querySelector('#copy-slsa-yaml');
  const block = document.querySelector('#slsa-yaml');
  if (!btn || !block || !navigator.clipboard) return;

  const label = btn.querySelector('span');
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(block.textContent || '');
      if (label) {
        label.textContent = 'Copied';
        syncTranslations();
        setTimeout(() => {
          label.textContent = 'Copy YAML';
          syncTranslations();
        }, 1800);
      }
    } catch {
      if (label) {
        label.textContent = 'Select manually';
        syncTranslations();
      }
    }
  });
}

function setStepBadge(id, passed) {
  const el = document.querySelector(id);
  if (!el) return;
  el.className = `badge ${passed ? 'badge-verified' : 'badge-revoked'}`;
  el.textContent = passed ? 'Pass' : 'Needs fix';
}

function buildSubmissionPayload({ repoUrl, commit, artifactPath, artifactSha256, attestation }) {
  const cleanUrl = String(repoUrl || '').trim().replace(/\/+$/, '');
  const parts = cleanUrl.replace(/^https?:\/\/(www\.)?github\.com\//i, '').split('/').filter(Boolean);
  const owner = parts[0] || 'owner';
  const repoName = (parts[1] || 'project').replace(/\.git$/i, '');
  const slug = `${owner}/${repoName}`;
  const id = `${owner}-${repoName}`.toLowerCase().replace(/[^a-z0-9-]+/g, '-');

  return {
    id,
    name: repoName,
    repo: slug,
    url: `https://github.com/${slug}`,
    builder: owner,
    commit: String(commit || '').trim().toLowerCase(),
    artifactPath: String(artifactPath || '').trim(),
    artifactSha256: String(artifactSha256 || '').trim().toLowerCase(),
    license: 'MIT',
    attestation: String(attestation || '').trim(),
    reviewer: 'pending-independent-reviewer',
    verifiedDate: 'pending-review',
    expiryDate: 'pending-review',
    demo: false,
    status: 'PENDING_REVIEW'
  };
}

function initPobValidator() {
  const form = document.querySelector('#pob-validator-form');
  const sampleBtn = document.querySelector('#load-pob-sample');
  const output = document.querySelector('#pob-validation-output');
  if (!form || !output) return;

  const repoInput = document.querySelector('#pob-repo');
  const commitInput = document.querySelector('#pob-commit');
  const artifactInput = document.querySelector('#pob-artifact');
  const sha256Input = document.querySelector('#pob-sha256');
  const workflowConfirm = document.querySelector('#pob-workflow-confirm');
  const attestationInput = document.querySelector('#pob-attestation');
  const reviewerChecks = Array.from(document.querySelectorAll('.reviewer-check'));

  if (sampleBtn) {
    sampleBtn.addEventListener('click', () => {
      if (repoInput) repoInput.value = 'https://github.com/TapeOutProtocol/TapeKit';
      if (commitInput) commitInput.value = 'a1b2c3d4e5f60718293a4b5c6d7e8f9012345678';
      if (artifactInput) artifactInput.value = 'build/tapekit-demo.tape';
      if (sha256Input) sha256Input.value = '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08';
      if (workflowConfirm) workflowConfirm.checked = true;
      if (attestationInput) attestationInput.value = 'https://search.sigstore.dev/?logIndex=123456789';
      for (const box of reviewerChecks) box.checked = true;
    });
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const repoVal = (repoInput?.value || '').trim();
    const commitVal = (commitInput?.value || '').trim();
    const artifactVal = (artifactInput?.value || '').trim();
    const sha256Val = (sha256Input?.value || '').trim();
    const workflowOk = Boolean(workflowConfirm?.checked);
    const attestationVal = (attestationInput?.value || '').trim();
    const reviewerOk = reviewerChecks.length > 0 && reviewerChecks.every((box) => box.checked);

    const step1Ok = /^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/?$/.test(repoVal) &&
      /^[0-9a-f]{40}$/i.test(commitVal);
    const step2Ok = artifactVal.length >= 3 && /^[0-9a-f]{64}$/i.test(sha256Val);
    const step3Ok = workflowOk;
    const step4Ok = /^https:\/\/search\.sigstore\.dev\/\?logIndex=\d+$/.test(attestationVal) ||
      /^[0-9a-f]{64}$/i.test(attestationVal) ||
      /^urn:sigstore:[A-Za-z0-9:._-]+$/i.test(attestationVal);
    const step5Ok = reviewerOk;

    setStepBadge('#step-1-badge', step1Ok);
    setStepBadge('#step-2-badge', step2Ok);
    setStepBadge('#step-4-badge', step4Ok);
    setStepBadge('#step-5-badge', step5Ok);

    const allPass = step1Ok && step2Ok && step3Ok && step4Ok && step5Ok;
    let submissionHtml = '';

    if (allPass) {
      const payload = buildSubmissionPayload({
        repoUrl: repoVal,
        commit: commitVal,
        artifactPath: artifactVal,
        artifactSha256: sha256Val,
        attestation: attestationVal
      });
      const jsonText = JSON.stringify(payload, null, 2);
      const issueTitle = `[PoB Submission] ${payload.repo} @ ${payload.commit.slice(0, 7)}`;
      const issueBody = [
        `Repository: ${payload.url}`,
        `Commit SHA: ${payload.commit}`,
        `Artifact path: ${payload.artifactPath}`,
        `Artifact SHA-256: ${payload.artifactSha256}`,
        `Sigstore attestation: ${payload.attestation}`,
        '',
        'Submission JSON (api/registry.json schema):',
        '```json',
        jsonText,
        '```'
      ].join('\n');
      const issueUrl = `https://github.com/fahad3235/tapetrust/issues/new?template=pob_submission.md&title=${encodeURIComponent(issueTitle)}&body=${encodeURIComponent(issueBody)}`;

      submissionHtml = `
        <div class="nand-hash-box">
          <div class="panel-head">
            <h3>Generated Registry PR Submission JSON</h3>
            <div class="btn-row">
              <button type="button" id="copy-pob-json" class="btn-secondary btn-sm">Copy submission JSON</button>
              <a class="btn-primary btn-sm" href="${escapeHtml(issueUrl)}" target="_blank" rel="noopener noreferrer">Open GitHub submission issue</a>
            </div>
          </div>
          <pre id="pob-json-output" class="code-block mono">${escapeHtml(jsonText)}</pre>
          <p class="field-hint">Copy this JSON into a pull request against api/registry.json (validated by scripts/verify-pob-submission.mjs) or open the pre-filled GitHub issue for independent review.</p>
        </div>
      `;
    }

    output.hidden = false;
    output.innerHTML = `
      <div class="panel-head">
        <h3>Browser Dry-Run Result</h3>
        <span class="badge ${allPass ? 'badge-demo' : 'badge-revoked'}">${allPass ? 'DEMO dry-run passed' : 'Validation incomplete'}</span>
      </div>
      <p>${allPass
        ? 'All five client-side Proof-of-Build gates passed for this test payload. This is a local browser check only; live Foundation PoB slots remain 0 / 14.'
        : 'One or more required verification gates did not pass. Fix the flagged items below.'}</p>
      <ul>
        <li>Step 1 (GitHub repo + 40-char commit SHA): ${step1Ok ? 'Pass' : 'Enter an https://github.com/owner/repo URL and 40 hex commit SHA.'}</li>
        <li>Step 2 (Artifact + 64-char SHA-256): ${step2Ok ? 'Pass' : 'Enter an artifact filename and 64 hex SHA-256 digest.'}</li>
        <li>Step 3 (SLSA / actions/attest workflow): ${step3Ok ? 'Pass' : 'Confirm the deterministic workflow checkbox.'}</li>
        <li>Step 4 (Sigstore attestation check): ${step4Ok ? 'Pass' : 'Provide a search.sigstore.dev logIndex URL or 64-char bundle digest.'}</li>
        <li>Step 5 (Independent human reviewer checklist): ${step5Ok ? 'Pass' : 'Complete all four independent reviewer checks.'}</li>
      </ul>
      ${submissionHtml}
    `;

    const copyJsonBtn = document.querySelector('#copy-pob-json');
    const jsonBlock = document.querySelector('#pob-json-output');
    if (copyJsonBtn && jsonBlock) {
      copyJsonBtn.addEventListener('click', async () => {
        try {
          if (navigator.clipboard) {
            await navigator.clipboard.writeText(jsonBlock.textContent || '');
          }
          copyJsonBtn.textContent = 'Copied JSON';
          syncTranslations();
          setTimeout(() => {
            copyJsonBtn.textContent = 'Copy submission JSON';
            syncTranslations();
          }, 1800);
        } catch {
          copyJsonBtn.textContent = 'Select JSON manually';
          syncTranslations();
        }
      });
    }
    syncTranslations();
  });
}

if (typeof document !== 'undefined') {
  initNavMenu();
  initLangToggle();
  initHeroSearch();
  initDieMap();
  initNandLab();
  initMintSimulator();
  refreshBscSummary({ onContractPage: Boolean(document.querySelector('#reverify-bsc')) });
  initContractPage();
  initRegistryFilter();
  initExpiryCountdownQueue();
  initPobLiveRefresh();
  initSlsaCopy();
  initPobValidator();
  window.addEventListener('tapetrust:langchange', () => {
    syncTranslations();
  });
}

export {
  buildSearchIndex,
  buildSubmissionPayload,
  computeExpiryQueue,
  detectGitHubQuery,
  evaluateNand,
  fetchDexScreener,
  fetchGitHubTarget,
  fetchGoPlus,
  getBasePrefix,
  simulateMint,
  BUILDER_PROFILES
};
