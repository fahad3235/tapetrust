import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createAppServer } from '../server.mjs';

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(TEST_DIR, '..');

const HTML_PAGES = [
  'index.html',
  'registry/index.html',
  'contract/index.html',
  'clones/index.html',
  'radar/index.html',
  'foundation/index.html',
  'why/index.html',
  'method/index.html'
];

const CANONICAL_ADDRESSES = {
  bem: '0x5ce033B2bFCa3Af30b3e8C8457DeaF776A8b695a',
  minter: '0x7e2e0dc66a3bd9103e69b766afa62d9f7b697b46',
  multisig: '0x04B649076a11819EF7AdA36e02DD55e0923550Ee'
};

const EXPECTED_VERDICT =
  '"No owner" is TRUE. "Permanently sealed" as a supply guarantee is FALSE. The token has no owner and cannot be upgraded — but minting has no cap check, so the 21M figure is a display constant, not an enforced limit.';

const EXPECTED_CLONES_BSC = {
  B1: '0x7a63a9ee97b98094b9c45071cbfb2dbac2e6ffff',
  B2: '0x46fca5e03a602acb5d8e9201c2d0060feee26d53',
  B3: '0x0c35c99a23b76056499708cfb24f31ce86f9ffff',
  T1: '0xb6b7f6d0589e6bb209f9c6b043beadf54cd74444',
  T2: '0x02aa009647b72c275bd90e1e48245d8b1514ffff',
  T3: '0x3142892d1ae4b98eaf9e0471445f5474be0e7777',
  H1: '0x4E8fc9E5a6D2b9C6e7ca8b923661CA4E78087777',
  H2: '0x732B1b123217F418a5be18580100A2209FD0234f',
  H3: '0x68E4AB10D8D5570b47eD261C15fc8457Da2d7777',
  H4: '0x1ebB4f5B00864F39050A1158D0E15aF9D1d7fFFF'
};

const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{23E9}-\u{23FA}\u{2B50}\u{2B55}\u{FE0F}]/u;

async function readRootFile(relPath) {
  return fs.readFile(path.join(ROOT_DIR, relPath), 'utf8');
}

function decodeHtmlText(html) {
  return html
    .replace(/&quot;/g, '"')
    .replace(/&#34;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&mdash;/g, '—')
    .replace(/&#8212;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&amp;/g, '&')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

test('required package and repository files exist', async () => {
  const required = [
    'package.json',
    'server.mjs',
    'LICENSE',
    '.env.example',
    'README.md',
    'js/i18n.js',
    'js/i18n-zh.js',
    'scripts/refresh-snapshots.mjs',
    '.github/workflows/refresh-snapshots.yml',
    'api/registry.json',
    'api/clones.json',
    'api/contract.json',
    '.gitignore',
    '.nojekyll',
    'CONTRIBUTING.md',
    'SECURITY.md',
    'netlify.toml',
    '.github/workflows/ci.yml',
    '.github/workflows/deploy-pages.yml',
    '.github/ISSUE_TEMPLATE/bug_report.md',
    '.github/ISSUE_TEMPLATE/pob_submission.md',
    'scripts/verify-pob-submission.mjs',
    '.github/workflows/verify-pob-pr.yml',
    'REVIEWERS.md',
    'api/reviewers.json'
  ];
  for (const rel of required) {
    const stat = await fs.stat(path.join(ROOT_DIR, rel));
    assert.ok(stat.isFile(), `${rel} must exist as a file`);
  }

  for (const apiFile of ['api/registry.json', 'api/clones.json', 'api/contract.json', 'api/reviewers.json']) {
    const raw = await readRootFile(apiFile);
    const parsed = JSON.parse(raw);
    assert.ok(parsed && typeof parsed === 'object', `${apiFile} must parse as a JSON object`);
  }

  const readme = await readRootFile('README.md');
  assert.match(readme, /[A-Za-z]{4,}/, 'README.md must contain English text');
  assert.match(readme, /[\u4e00-\u9fff]{4,}/, 'README.md must contain Chinese text');
});

test('CSS rules in tokens.css and base.css satisfy Hallmark floor', async () => {
  const tokens = await readRootFile('css/tokens.css');
  const firstLine = tokens.split(/\r?\n/, 1)[0] || '';
  assert.ok(
    firstLine.startsWith('/* hallmark: v2.0.0'),
    `css/tokens.css line 1 must start with "/* hallmark: v2.0.0", got: ${firstLine}`
  );
  assert.match(tokens, /--bg\s*:\s*#ffffff\b/i, 'css/tokens.css must define --bg: #ffffff');
  assert.match(tokens, /--text\s*:\s*#101418\b/i, 'css/tokens.css must define --text: #101418');

  const baseCssRaw = await readRootFile('css/base.css');
  const baseCss = stripCssComments(baseCssRaw);

  assert.match(baseCss, /overflow-x\s*:\s*clip/i, 'css/base.css must declare overflow-x: clip');
  assert.doesNotMatch(baseCss, /transition\s*:\s*all\b/i, 'css/base.css must not use transition: all');
  assert.doesNotMatch(
    baseCss,
    /text-transform\s*:\s*uppercase/i,
    'css/base.css must not use text-transform: uppercase'
  );

  const cssDir = path.join(ROOT_DIR, 'css');
  const cssEntries = await fs.readdir(cssDir, { withFileTypes: true });
  for (const entry of cssEntries) {
    if (!entry.isFile() || !entry.name.endsWith('.css') || entry.name === 'tokens.css') {
      continue;
    }
    const content = stripCssComments(await readRootFile(path.join('css', entry.name)));
    const hexMatch = content.match(/#[0-9a-fA-F]{3,8}\b/g);
    assert.equal(
      hexMatch,
      null,
      `css/${entry.name} must not contain literal hex colors outside tokens.css (found: ${hexMatch?.join(', ')})`
    );
  }
});

test('all 8 HTML pages exist with zero emojis and zero exclamation marks', async () => {
  for (const page of HTML_PAGES) {
    const stat = await fs.stat(path.join(ROOT_DIR, page));
    assert.ok(stat.isFile(), `${page} must exist`);

    const html = await readRootFile(page);
    assert.equal(
      EMOJI_RE.test(html),
      false,
      `${page} must contain zero emojis`
    );

    const withoutDoctypeAndComments = html
      .replace(/<!DOCTYPE\b[^>]*>/gi, '')
      .replace(/<!--[\s\S]*?-->/g, '');
    assert.equal(
      withoutDoctypeAndComments.includes('!'),
      false,
      `${page} must contain zero exclamation marks`
    );

    assert.match(
      html,
      /\bid=["']lang-toggle["']/,
      `${page} must include #lang-toggle language switcher button`
    );

    const idCounts = new Map();
    for (const match of html.matchAll(/\bid=["']([^"']+)["']/g)) {
      idCounts.set(match[1], (idCounts.get(match[1]) || 0) + 1);
    }
    const dupIds = [...idCounts.entries()].filter(([, count]) => count > 1).map(([id]) => id);
    assert.deepEqual(dupIds, [], `${page} must not have duplicate id attributes`);

    const rootAbsoluteRef = html.match(
      /\b(?:href|src)=["']\/(?:|(?:registry|contract|clones|radar|foundation|why|method|api|css|js)(?:\/[^"']*)?)["']/gi
    );
    assert.equal(
      rootAbsoluteRef,
      null,
      `${page} must not contain root-absolute internal links (found: ${rootAbsoluteRef?.join(', ')})`
    );

    assert.equal(
      /foundation\.tapeout\.net/i.test(html),
      false,
      `${page} must not contain stale foundation.tapeout.net URL`
    );
  }
});

test('js/i18n-zh.js exports translateTextToZh', async () => {
  const zhMod = await import('../js/i18n-zh.js');
  assert.equal(
    typeof zhMod.translateTextToZh,
    'function',
    'js/i18n-zh.js must export translateTextToZh function'
  );
});

test('canonical addresses and verbatim BEM verdict are present', async () => {
  const contractHtml = await readRootFile('contract/index.html');
  const foundationHtml = await readRootFile('foundation/index.html');
  const clonesHtml = await readRootFile('clones/index.html');

  assert.ok(
    contractHtml.toLowerCase().includes(CANONICAL_ADDRESSES.bem.toLowerCase()),
    'contract/index.html must include canonical BEM address'
  );
  assert.ok(
    clonesHtml.toLowerCase().includes(CANONICAL_ADDRESSES.bem.toLowerCase()),
    'clones/index.html must include canonical BEM address'
  );
  assert.ok(
    contractHtml.toLowerCase().includes(CANONICAL_ADDRESSES.minter.toLowerCase()),
    'contract/index.html must include canonical Minter address'
  );
  assert.ok(
    foundationHtml.toLowerCase().includes(CANONICAL_ADDRESSES.multisig.toLowerCase()),
    'foundation/index.html must include canonical Multisig address'
  );

  const contractText = decodeHtmlText(contractHtml);
  assert.ok(
    contractText.includes(EXPECTED_VERDICT),
    'contract/index.html must contain the exact verbatim BEM verdict'
  );
});

test('registry page marks seeded examples, builder profiles, and 30-day expiry queue as DEMO with 0 / 14 live slots', async () => {
  const registryHtml = await readRootFile('registry/index.html');
  const registryText = decodeHtmlText(registryHtml);

  assert.match(registryText, /\b0\s*\/\s*14\b/, 'registry/index.html must show 0 / 14 live slots');
  assert.match(registryText, /\bDEMO\b/, 'registry/index.html must mark seeded examples as DEMO');
  assert.match(registryText, /TapeOutProtocol/, 'registry/index.html must include DEMO builder profile TapeOutProtocol');
  assert.match(registryText, /wadezigh96/, 'registry/index.html must include DEMO builder profile wadezigh96');
  assert.match(registryText, /spongemochi/, 'registry/index.html must include DEMO builder profile spongemochi');
  assert.match(registryText, /awesome-tapeout/i, 'registry/index.html must include awesome-tapeout in 30-day expiry queue');
  assert.match(registryText, /30\s*-?\s*day|expir/i, 'registry/index.html must include 30-day expiry countdown queue');
  assert.match(
    registryHtml,
    /\bid=["']reviewer-roster["']/,
    'registry/index.html must include #reviewer-roster'
  );
});

test('TinyTapeout disambiguation appears in js/data.js and radar/index.html', async () => {
  const dataMod = await import('../js/data.js');
  assert.ok(Array.isArray(dataMod.UNRELATED_ORGS), 'js/data.js must export UNRELATED_ORGS');
  const tiny = dataMod.UNRELATED_ORGS.find((item) => /tinytapeout/i.test(item.org || item.name || ''));
  assert.ok(tiny, 'UNRELATED_ORGS must include TinyTapeout');
  assert.equal(tiny.publicRepos, 436, 'TinyTapeout publicRepos must be 436');

  const radarHtml = await readRootFile('radar/index.html');
  const radarText = decodeHtmlText(radarHtml);
  assert.match(radarText, /TinyTapeout/i, 'radar/index.html must document TinyTapeout disambiguation');
  assert.match(radarText, /tinytapeout\.com/i, 'radar/index.html must link tinytapeout.com');
  assert.match(radarText, /\b436\b/, 'radar/index.html must show 436 public repos');
});

test('foundation and method pages include v1.1 live grants table and pre-launch name check', async () => {
  const foundationHtml = await readRootFile('foundation/index.html');
  assert.match(
    foundationHtml,
    /\bid=["']live-grants-table-wrap["']/,
    'foundation/index.html must include #live-grants-table-wrap'
  );

  const methodHtml = await readRootFile('method/index.html');
  const methodText = decodeHtmlText(methodHtml);
  assert.match(methodText, /TapeTrust/, 'method/index.html must include TapeTrust in Pre-Launch Name Check');
  assert.match(methodText, /TapeVerify/, 'method/index.html must include forbidden name TapeVerify');
  assert.match(methodText, /\b404\b/, 'method/index.html must report GitHub user/org 404 check');
});

test('clones page lists all 10 BSC clone addresses without labeling any clone a scam', async () => {
  const dataMod = await import('../js/data.js');
  assert.ok(Array.isArray(dataMod.CLONES_BSC), 'js/data.js must export CLONES_BSC array');
  assert.equal(dataMod.CLONES_BSC.length, 10, 'CLONES_BSC must contain all 10 BSC clones');

  const clonesHtml = await readRootFile('clones/index.html');
  const clonesLower = clonesHtml.toLowerCase();

  for (const [id, expectedAddr] of Object.entries(EXPECTED_CLONES_BSC)) {
    const record = dataMod.CLONES_BSC.find((item) => item.id === id);
    assert.ok(record, `CLONES_BSC must include clone ${id}`);
    const actualAddr = record.contract ?? record.address;
    assert.ok(actualAddr, `CLONES_BSC ${id} must define contract address`);
    assert.equal(
      actualAddr.toLowerCase(),
      expectedAddr.toLowerCase(),
      `CLONES_BSC ${id} address must match ${expectedAddr}`
    );
    assert.ok(
      clonesLower.includes(expectedAddr.toLowerCase()),
      `clones/index.html must list clone ${id} address ${expectedAddr}`
    );
  }

  const clonesText = decodeHtmlText(clonesHtml);
  assert.ok(
    clonesText.includes('No evidence of scam found'),
    'clones/index.html must explicitly state "No evidence of scam found"'
  );

  // Ensure "scam" only appears in explicit non-accusatory phrasing (e.g. "No evidence of scam found")
  const scrubbed = clonesText.replace(/no evidence of scam found/gi, '');
  assert.doesNotMatch(
    scrubbed,
    /\bscam(?:s|mer|ming)?\b/i,
    'clones/index.html must not label any clone a scam'
  );

  assert.match(
    clonesHtml,
    /\bid=["']copy-alert-webhook["']/,
    'clones/index.html must include #copy-alert-webhook button for Clone Watch alert template'
  );
  assert.ok(
    clonesHtml.includes('/api/clones'),
    'clones/index.html must link to /api/clones JSON feed'
  );
  assert.match(
    clonesHtml,
    /\bid=["']clone-liquidity-chart["']/,
    'clones/index.html must include #clone-liquidity-chart'
  );
  assert.match(
    clonesHtml,
    /\bid=["']deployer-cluster-svg["']/,
    'clones/index.html must include #deployer-cluster-svg'
  );
});

test('v1.2 interactive visualizers exist on index, contract, and radar pages', async () => {
  const indexHtml = await readRootFile('index.html');
  assert.match(
    indexHtml,
    /\bclass=["'][^"']*\bquick-chip\b/,
    'index.html must include .quick-chip buttons'
  );
  assert.match(
    indexHtml,
    /\bid=["']die-map-svg["']/,
    'index.html must include #die-map-svg'
  );

  const contractHtml = await readRootFile('contract/index.html');
  assert.match(
    contractHtml,
    /\bid=["']mint-sim-panel["']/,
    'contract/index.html must include #mint-sim-panel'
  );

  const radarHtml = await readRootFile('radar/index.html');
  assert.match(
    radarHtml,
    /\bid=["']radar-diff-inspector["']/,
    'radar/index.html must include #radar-diff-inspector'
  );
});

test('white-background NAND Gate Lab exists on index.html and method/index.html', async () => {
  const indexHtml = await readRootFile('index.html');
  for (const id of ['nand-lab', 'nand-svg', 'nand-input-a', 'nand-input-b', 'nand-hash-demo']) {
    assert.match(
      indexHtml,
      new RegExp(`\\bid=["']${id}["']`),
      `index.html must include #${id}`
    );
  }

  const methodHtml = await readRootFile('method/index.html');
  assert.match(
    methodHtml,
    /\bid=["']method-nand-section["']/,
    'method/index.html must include #method-nand-section'
  );
});

test('server.mjs serves all 8 HTML routes and core static assets on ephemeral port 0', async () => {
  const server = createAppServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

  try {
    const address = server.address();
    assert.ok(address && typeof address === 'object', 'server must bind to an ephemeral port');
    const baseUrl = `http://127.0.0.1:${address.port}`;

    const htmlRoutes = [
      '/',
      '/registry',
      '/registry/',
      '/contract',
      '/contract/',
      '/clones',
      '/clones/',
      '/radar',
      '/radar/',
      '/foundation',
      '/foundation/',
      '/why',
      '/why/',
      '/method',
      '/method/'
    ];

    for (const route of htmlRoutes) {
      const res = await fetch(`${baseUrl}${route}`);
      assert.equal(res.status, 200, `GET ${route} must return HTTP 200`);
      const contentType = res.headers.get('content-type') || '';
      assert.match(contentType, /text\/html/i, `GET ${route} must return text/html`);
      const body = await res.text();
      assert.ok(body.length > 200, `GET ${route} must return non-empty HTML body`);
    }

    for (const [assetRoute, expectedType] of [
      ['/css/base.css', /text\/css/i],
      ['/js/data.js', /javascript/i],
      ['/js/i18n.js', /javascript/i]
    ]) {
      const res = await fetch(`${baseUrl}${assetRoute}`);
      assert.equal(res.status, 200, `GET ${assetRoute} must return HTTP 200`);
      const contentType = res.headers.get('content-type') || '';
      assert.match(contentType, expectedType, `GET ${assetRoute} must return ${expectedType}`);
    }

    for (const apiRoute of [
      '/api/registry',
      '/api/clones',
      '/api/contract',
      '/api/reviewers',
      '/api/registry.json',
      '/api/clones.json',
      '/api/contract.json',
      '/api/reviewers.json'
    ]) {
      const res = await fetch(`${baseUrl}${apiRoute}`);
      assert.equal(res.status, 200, `GET ${apiRoute} must return HTTP 200`);
      const contentType = res.headers.get('content-type') || '';
      assert.match(contentType, /application\/json/i, `GET ${apiRoute} must return application/json`);
      const json = await res.json();
      assert.ok(json && typeof json === 'object', `GET ${apiRoute} must return a valid JSON object`);
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
