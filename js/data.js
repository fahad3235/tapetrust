export const META = {
  auditDate: '2026-12-09',
  deepDiveDate: '2026-12-10',
  fetchedLabel: '2026-12-10 13:11 Dhaka (+06)',
  bscScanStatus: 'HTTP 403 on 2026-12-10; verified directly via BSC JSON-RPC and GoPlus.',
  officialSite: 'https://tapeout.net',
  foundationSite: 'https://foundation.tapeout.net',
  radarSite: 'https://radar.tapeout.net'
};

export const BEM_TOKEN = {
  address: '0x5ce033B2bFCa3Af30b3e8C8457DeaF776A8b695a',
  chain: 'BSC (BNB Smart Chain)',
  name: 'BEM',
  symbol: 'BEM',
  decimals: 8,
  totalSupply: '691461.21',
  totalSupplyBlock: 138488249,
  supplyDelta6h: '+1,220',
  maxSupply: '21000000',
  remainingSupply: '20308538.998',
  ownerExists: false,
  isProxy: false,
  capEnforced: false,
  minter: '0x7e2e0dc66a3bd9103e69b766afa62d9f7b697b46',
  priceCoinGecko: 6.74,
  price7dMedian: 6.80,
  price7dMin: 6.19,
  price7dMax: 7.93,
  priceDexScreener: 6.78,
  deepestPoolLiquidityUsd: 45000,
  holders: 16956
};

export const BEM_MINTER = {
  address: '0x7e2e0dc66a3bd9103e69b766afa62d9f7b697b46',
  implementation: '0xa3dbe873da37cd4e4a13c7cef23a7db6ca60f898',
  isProxy: true,
  owner: '0x0000000000000000000000000000000000000000',
  isSealed: true,
  tasksFrozen: true,
  paused: false,
  totalMined: '691461.21',
  currentRateRaw: '8333333',
  startTimeIso: '2026-08-03 06:06:12 +06',
  creator: '0x571d447f4f24688ec35ccf07f1d6993655f6af15',
  creatorPrivilegedCallsRevert: true,
  verdict:
    '"No owner" is TRUE. "Permanently sealed" as a supply guarantee is FALSE. The token has no owner and cannot be upgraded — but minting has no cap check, so the 21M figure is a display constant, not an enforced limit.'
};

export const BEM_FACTORY_NOTE = {
  title: 'Mining Factory / TapeHub 3/5 multisig admission',
  source: 'tapeout.net footer',
  multisig: '0x04B649076a11819EF7AdA36e02DD55e0923550Ee',
  threshold: '3 / 5',
  summary:
    'The tapeout.net footer states the Mining Factory / TapeHub contract is upgradeable under a 3/5 multisig. That factory contract is separate from the canonical BEM token (0x5ce033B2bFCa3Af30b3e8C8457DeaF776A8b695a), which has no owner and is not a proxy.'
};

export const GOPLUS_REAL = {
  is_open_source: '1',
  is_proxy: '0',
  is_mintable: '1',
  can_take_back_ownership: '0',
  hidden_owner: '0',
  selfdestruct: '0',
  transfer_pausable: '0',
  is_honeypot: '0',
  cannot_buy: '0',
  cannot_sell_all: '0',
  is_blacklisted: '0',
  is_whitelisted: '0',
  is_anti_whale: '0',
  transfer_tax: '0',
  buy_tax: '0',
  sell_tax: '0',
  honeypot_with_same_creator: '0',
  is_in_dex: '1',
  holder_count: '16956',
  lp_holder_count: '5',
  creator_address: '0x571d447f4f24688ec35ccf07f1d6993655f6af15',
  creator_balance: '4679.02600302',
  owner_address_present: false
};

export const CLONES_BSC = [
  {
    id: 'B1',
    name: 'BEM',
    contract: '0x7a63a9ee97b98094b9c45071cbfb2dbac2e6ffff',
    venue: 'Four.meme',
    pair: 'BEM/BNB',
    pairedAgainst: 'BNB',
    liquidity: '$3.6K',
    price: '$0.000004462',
    pairCreated: '2026-10-07',
    holders: '2 (top 10 hold 100%)',
    deployer: 'unknown / four.meme',
    flags:
      'Dexonomics: Negligible liquidity, high rug risk, Grade F 40/100; GoPlus: is_honeypot: 0, is_mintable: 0, is_open_source: 1, owner 0x000...000, launchpad four.meme, 99.9999% held by one contract wallet',
    riskShape: 'Name/symbol copy, concentrated holder, no evidence of scam found',
    highlight: false
  },
  {
    id: 'B2',
    name: 'BEM',
    contract: '0x46fca5e03a602acb5d8e9201c2d0060feee26d53',
    venue: 'PancakeSwap V2',
    pair: 'BEM/WBNB',
    pairedAgainst: 'WBNB',
    liquidity: '$14.5K',
    price: '$6.26e-7',
    pairCreated: '2026-09-14',
    holders: '3',
    deployer: '0x1cf63a87e5a9f5b460e4a0d2869ed90721804329',
    flags:
      'Dexonomics Grade C 62/100; GoPlus: is_mintable: 1, is_open_source: 0, honeypot_with_same_creator: 1607, is_honeypot: absent (null), 24h: 3 buys, 0 sells',
    riskShape: 'Mintable, unverified source, creator linked to 1,607 honeypots, no evidence of scam found',
    highlight: true
  },
  {
    id: 'B3',
    name: 'BEM',
    contract: '0x0c35c99a23b76056499708cfb24f31ce86f9ffff',
    venue: 'PancakeSwap V2',
    pair: 'BEM/ASTER',
    pairedAgainst: 'ASTER',
    liquidity: '$691',
    price: '$0.000001247',
    pairCreated: '2026-10-13',
    holders: '76-79 (top 10 hold 80.1%)',
    deployer: 'unknown',
    flags:
      'Dexonomics Grade F 37/100, Negligible liquidity + Volume far exceeds liquidity (24h vol $17.4K ~25x pool, 318 buys / 565 sells); GoPlus: is_honeypot: 0, is_mintable: 0, buy tax 0.01, sell tax 0.0098',
    riskShape: 'High volume-to-liquidity ratio, no evidence of scam found',
    highlight: false
  },
  {
    id: 'T1',
    name: 'TapeOut',
    contract: '0xb6b7f6d0589e6bb209f9c6b043beadf54cd74444',
    venue: 'Four.meme',
    pair: 'TapeOut/BNB',
    pairedAgainst: 'BNB',
    liquidity: '$3.2K',
    price: '$0.000004036',
    pairCreated: '2026-08-23',
    holders: '2 (top 10 hold 100%)',
    deployer: 'unknown / four.meme',
    flags:
      'Dexonomics Grade F 40/100; GoPlus: is_honeypot: 0, is_mintable: 0, owner 0x000...000, launchpad four.meme',
    riskShape: 'No official TapeOut fungible token exists; no evidence of scam found',
    highlight: false
  },
  {
    id: 'T2',
    name: 'TapeOut',
    contract: '0x02aa009647b72c275bd90e1e48245d8b1514ffff',
    venue: 'Four.meme',
    pair: 'TapeOut/BNB',
    pairedAgainst: 'BNB',
    liquidity: '$3.4K',
    price: '$0.000004212',
    pairCreated: '2026-09-13',
    holders: '2 (top 10 hold 100%)',
    deployer: 'unknown / four.meme',
    flags:
      'Dexonomics Grade F 40/100; GoPlus: is_honeypot: 0, is_mintable: 0, owner 0x000...000',
    riskShape: 'Name copy, no evidence of scam found',
    highlight: false
  },
  {
    id: 'T3',
    name: 'TapeOut',
    contract: '0x3142892d1ae4b98eaf9e0471445f5474be0e7777',
    venue: 'Flap DEX',
    pair: 'TapeOut / real BEM (main pool) + 2 tiny TapeOut/BNB pools',
    pairedAgainst: 'Real BEM (main pool)',
    liquidity: '$4,985.45 (main pool)',
    price: '$0.00000473',
    pairCreated: '2026-09-09',
    holders: '308',
    deployer: '0x8dbef7eee8c691dc802f8e563112eb3adcbb5b23',
    flags:
      'GoPlus: is_honeypot: 0, is_mintable: 0, buy tax 0, sell tax 0.0099, launchpad Flap; TokenGems 27/100; 24h vol $1.06',
    riskShape:
      'Largest TapeOut-named clone, paired against real BEM, same deployer as H1 (link, not accusation), no evidence of scam found',
    highlight: true
  },
  {
    id: 'H1',
    name: 'Behemoth',
    contract: '0x4E8fc9E5a6D2b9C6e7ca8b923661CA4E78087777',
    venue: 'PancakeSwap V2',
    pair: 'Behemoth/WBNB',
    pairedAgainst: 'WBNB',
    liquidity: '$14,320.44',
    price: 'not specified',
    pairCreated: 'unknown',
    holders: '4,093',
    deployer: '0x8dbef7eee8c691dc802f8e563112eb3adcbb5b23',
    flags: 'GoPlus: is_honeypot: 0, is_mintable: 0; same deployer as T3',
    riskShape:
      'Biggest clone-adjacent token by liquidity and holders; official Behemoth processor is 0x1F5C...f12C per bembsc.net; no evidence of scam found',
    highlight: true
  },
  {
    id: 'H2',
    name: 'Behemoth',
    contract: '0x732B1b123217F418a5be18580100A2209FD0234f',
    venue: 'PancakeSwap V3',
    pair: 'Behemoth/WBNB',
    pairedAgainst: 'WBNB',
    liquidity: '$6,216.21 TVL',
    price: 'Unresolved conflict ($0.059 vs $0.000009018)',
    pairCreated: 'unknown',
    holders: 'not returned',
    deployer: 'unknown',
    flags: 'GoPlus: no data returned; price conflict across aggregators',
    riskShape: 'Unverified GoPlus data, no evidence of scam found',
    highlight: false
  },
  {
    id: 'H3',
    name: 'Behemoth',
    contract: '0x68E4AB10D8D5570b47eD261C15fc8457Da2d7777',
    venue: 'PancakeSwap',
    pair: 'Behemoth / real BEM',
    pairedAgainst: 'Real BEM',
    liquidity: '$2,039 TVL',
    price: 'not specified',
    pairCreated: 'unknown',
    holders: 'not returned',
    deployer: 'unknown',
    flags: 'GoPlus: no data returned',
    riskShape: 'Paired against real BEM, GoPlus no data, no evidence of scam found',
    highlight: false
  },
  {
    id: 'H4',
    name: 'Behemoth',
    contract: '0x1ebB4f5B00864F39050A1158D0E15aF9D1d7fFFF',
    venue: 'PancakeSwap',
    pair: 'Behemoth/ASTER',
    pairedAgainst: 'ASTER',
    liquidity: '$126.89',
    price: 'not specified',
    pairCreated: 'unknown',
    holders: 'not returned',
    deployer: 'unknown',
    flags: 'GoPlus: no data returned',
    riskShape: 'Tiny pool, GoPlus no data, no evidence of scam found',
    highlight: false
  }
];

export const CLONES_SOLANA = {
  countLabel: '7+ pump.fun listings',
  marketCapRange: '~$2,000-$2,337',
  txnsEstimate: '~0 txns',
  mintVerificationNote:
    'Mint addresses not verifiable via DexScreener pairs API (returned null). No evidence of scam found.',
  featuredPairAddress: '9voBGU4SyB3fXkikMwsCuqMDbTg4eFEbtDb3YNeaAzBr',
  featuredPairNote:
    'Listing 9voBGU4SyB3fXkikMwsCuqMDbTg4eFEbtDb3YNeaAzBr links tapeout.world (NOT official tapeout.net) and an X account.',
  uniswapV4Pair: {
    name: 'TapeOutWorld / USDT',
    venue: 'Uniswap V4',
    pairId: '0x32dd49012e1593396639797a2c67ac462bc27c32097a3276cf2c8c8caa483353',
    liquidity: '$1',
    note: 'Token contract unretrievable; no evidence of scam found.'
  },
  officialProcessors: [
    { name: 'Behemoth processor', address: '0x1F5C...f12C', source: 'bembsc.net' },
    { name: 'TapeOut processor', address: '0xb102...a14C', source: 'bembsc.net' }
  ]
};

export const NON_CLONES = [
  {
    name: 'Bemil',
    symbol: 'BEM',
    status: 'Same ticker, not a clone',
    detail: 'Play-to-Earn game token, 15,337 holders, predates TapeOut.'
  },
  {
    name: 'Bitcoin Empire',
    symbol: 'BEM',
    status: 'Same ticker, not a clone',
    detail: 'Pools from Feb 2022, predates TapeOut by 4+ years.'
  },
  {
    name: 'Baby Elon M / BEM V2',
    symbol: 'BEM',
    status: 'Same ticker, not a clone',
    detail: 'Old dead meme pairs unrelated to TapeOut.'
  },
  {
    name: 'TapeOut Atlas',
    symbol: 'ATLAS',
    status: 'Different symbol, not a clone',
    detail: 'Different symbol, paired against real BEM, not a clone.'
  }
];

export const RADAR_SUMMARY = {
  generatedAt: '2026-12-07T08:30Z',
  projects: 405,
  owners: 349,
  activeDevs30d: 312,
  activeRepos30d: 296,
  commits30d: 12608,
  totalCommits: 19999,
  noLicence: 228,
  zeroStars: 379,
  totalStars: 78,
  mainnetClaims: 246,
  bemClaims: 42,
  revenueVerified: 0,
  sharedNames: 15,
  sharedNameRepos: 39,
  sample30: {
    original: 26,
    copied: 1,
    thinScaffold: 2,
    unreachable: 1
  },
  sampleNote: 'Explicitly a 30-repo sample, not an audit of all 405 listed projects.'
};

export const RADAR_DUPLICATES = [
  {
    pair: 'ValentineCodes/tapout vs tapehost/tapout',
    repoA: 'ValentineCodes/tapout',
    repoB: 'tapehost/tapout',
    matchEvidence: 'SHA256 471bbff3, 34/34 files',
    forkFlag: false
  },
  {
    pair: 'a18604585304-hub/remembrance-seal vs agent-evidence-lab/remembrance-seal',
    repoA: 'a18604585304-hub/remembrance-seal',
    repoB: 'agent-evidence-lab/remembrance-seal',
    matchEvidence: 'SHA256 f58ac13f, 6/6 files',
    forkFlag: false
  },
  {
    pair: 'sangyeol-park9735/tapelens vs sultanov-dev26/tapelens',
    repoA: 'sangyeol-park9735/tapelens',
    repoB: 'sultanov-dev26/tapelens',
    matchEvidence: '9/9 files shared',
    forkFlag: false
  },
  {
    pair: 'isthatananya/breakwaterr vs harshshukla9/breakwaterr',
    repoA: 'isthatananya/breakwaterr',
    repoB: 'harshshukla9/breakwaterr',
    matchEvidence: '201 shared files',
    forkFlag: false
  }
];

export const RADAR_DEAD_LINKS = [
  {
    repo: 'KAMEVETRICS/opengate',
    commits: 20,
    stars: 0,
    status: 'GitHub API 404 on 2026-12-10, still listed'
  }
];

export const FOUNDATION_STATE = {
  pobFilled: 0,
  pobTotal: 14,
  pobStatusLabel: 'EMPTY SLOTS, WAITING FOR THE FIRST VERIFIED WORK',
  pobSnapshotTime: '2026-12-10 13:07 Dhaka',
  grantsJson: [],
  grantsDue: '2026-12-11',
  acceleratePoolBem: 326.01,
  multisigAddress: '0x04B649076a11819EF7AdA36e02DD55e0923550Ee',
  multisigThreshold: '3 / 5 (BSC and X Layer claimed; X Layer address unpublished)',
  multisigBalanceBem: 3660.92,
  multisigChecked: '2026-12-10 13:09 Dhaka',
  charterPublished: false,
  grantsPolicyPublished: false,
  treasuryLedgerStatus: 'HTTP 404',
  signersNamed: false,
  signersOverdueDays: 33,
  signersPromiseDate: '2026-11-07',
  impliedBemPriceUsd: 24,
  liveBemPriceUsd: 6.74,
  median7dBemPriceUsd: 6.80,
  stalenessMultiplier: 3.56,
  tracks: [
    {
      name: 'Micro',
      usdRange: '$120-$250',
      minUsd: 120,
      maxUsd: 250,
      siteBemRange: '5-10 BEM',
      medianBemRange: '17.6-36.8 BEM'
    },
    {
      name: 'Builder',
      usdRange: '$500-$1,200',
      minUsd: 500,
      maxUsd: 1200,
      siteBemRange: '21-51 BEM',
      medianBemRange: '73.5-176.5 BEM'
    },
    {
      name: 'Retro',
      usdRange: '$370-$730',
      minUsd: 370,
      maxUsd: 730,
      siteBemRange: '15-30 BEM',
      medianBemRange: '54.4-107.4 BEM'
    },
    {
      name: 'Audit',
      usdRange: 'max $610',
      minUsd: 0,
      maxUsd: 610,
      siteBemRange: '25 BEM',
      medianBemRange: '89.7 BEM'
    }
  ]
};

export const POB_DEMO_ENTRIES = [
  {
    id: 'demo-tapekit',
    name: 'TapeKit',
    repo: 'TapeOutProtocol/TapeKit',
    url: 'https://github.com/TapeOutProtocol/TapeKit',
    builder: 'TapeOutProtocol (25 commits; TheCYPER 2, jeffwang996 1)',
    commit: 'demo-example',
    verifiedDate: '2026-11-23',
    expiryDate: '2027-11-23',
    demo: true,
    status: 'DEMO',
    note: '28 commits 2026-09-13 to 2026-11-23; official browser kernel; PoB slot DEMO only (live PoB is 0/14)'
  },
  {
    id: 'demo-xaverus',
    name: 'Xaverus',
    repo: 'wadezigh96/Xaverus',
    url: 'https://github.com/wadezigh96/Xaverus',
    builder: 'wadezigh96 (90 commits first API page)',
    commit: 'demo-example',
    verifiedDate: '2026-12-07',
    expiryDate: '2027-12-07',
    demo: true,
    status: 'DEMO',
    note: '2026-09-20 to 2026-12-07; Safe Agent Passport; PoB slot DEMO only (live PoB is 0/14)'
  },
  {
    id: 'demo-awesome-tapeout',
    name: 'awesome-tapeout',
    repo: 'spongemochi/awesome-tapeout',
    url: 'https://github.com/spongemochi/awesome-tapeout',
    builder: 'spongemochi (16 commits)',
    commit: 'demo-example',
    verifiedDate: '2026-01-02',
    expiryDate: '2027-01-02',
    demo: true,
    status: 'DEMO',
    note: '2026-12-03 to 2026-12-09 (API created 2026-12-05T07:07Z); 23 days from 2026-12-10 in demo expiry queue; PoB slot DEMO only (live PoB is 0/14)'
  }
];

export const BUILDER_PROFILES = [
  {
    handle: 'TapeOutProtocol',
    githubUrl: 'https://github.com/TapeOutProtocol',
    primaryRepo: 'TapeOutProtocol/TapeKit',
    primaryRepoUrl: 'https://github.com/TapeOutProtocol/TapeKit',
    commitsLabel: '25 commits by org (28 total; TheCYPER 2, jeffwang996 1)',
    demo: true,
    status: 'DEMO',
    note: 'Demo profile derived from TapeKit example; live PoB slots remain 0/14.'
  },
  {
    handle: 'wadezigh96',
    githubUrl: 'https://github.com/wadezigh96',
    primaryRepo: 'wadezigh96/Xaverus',
    primaryRepoUrl: 'https://github.com/wadezigh96/Xaverus',
    commitsLabel: '90 commits (first API page)',
    demo: true,
    status: 'DEMO',
    note: 'Demo profile derived from Xaverus example; live PoB slots remain 0/14.'
  },
  {
    handle: 'spongemochi',
    githubUrl: 'https://github.com/spongemochi',
    primaryRepo: 'spongemochi/awesome-tapeout',
    primaryRepoUrl: 'https://github.com/spongemochi/awesome-tapeout',
    commitsLabel: '16 commits',
    demo: true,
    status: 'DEMO',
    note: 'Demo profile derived from awesome-tapeout example; live PoB slots remain 0/14.'
  }
];

export const UNRELATED_ORGS = [
  {
    org: 'TinyTapeout',
    name: 'Tiny Tapeout',
    githubUrl: 'https://github.com/orgs/TinyTapeout/repositories',
    website: 'https://tinytapeout.com/',
    publicRepos: 436,
    checkedDate: '2026-12-10',
    note: "Open-source ASIC silicon chip shuttle project. Unrelated to the TapeOut crypto protocol or BEM token, and explicitly excluded by TapeOut Radar's ASIC filter."
  }
];

export const NAME_CHECK = {
  checkedDate: '2026-12-10',
  proposedName: 'TapeTrust',
  githubReposMatching: 0,
  githubAccountAvailable: true,
  xAndDomainStatus: 'Manual check required before public launch',
  forbiddenName: 'TapeVerify (taken; do not use)'
};

export const WHY_PROBLEMS = [
  {
    id: 'problem-1',
    title: 'Nobody can prove who built what',
    status: 'VERIFIED',
    checkedDate: '2026-12-10 ~13:07 Dhaka',
    sources: 'tapeout.foundation PoB index, data/pob/index.json, /pob, /proof-of-build',
    summary:
      'tapeout.foundation PoB index reads 0 / 14 ("EMPTY SLOTS, WAITING FOR THE FIRST VERIFIED WORK"), data/pob/index.json returns {"blocks": []}, /pob and /proof-of-build return 404, and no registration flow exists.'
  },
  {
    id: 'problem-2',
    title: 'The 21M supply "cap" is not a cap',
    status: 'CONTRADICTED',
    secondaryStatus: 'VERIFIED',
    checkedDate: '2026-12-10 13:11 Dhaka',
    sources: 'BSC RPC block 138,488,249, BEM token & minter bytecode/calls',
    summary:
      '"No owner" is VERIFIED true (no owner() function, not a proxy, no pause/blacklist/upgrade). "Permanently sealed" as a supply guarantee is CONTRADICTED: mint() has no cap check, a 21,000,000 BEM mint from minter simulates successfully, MAX_SUPPLY is a display constant, and totalSupply was 691,461.21 BEM at block 138,488,249 (+1,220 in ~6h).'
  },
  {
    id: 'problem-3',
    title: 'Clone tokens already exist and nobody watches them',
    status: 'VERIFIED',
    checkedDate: '2026-12-10',
    sources: 'DexScreener, GoPlus Token Security, Dexonomics, bembsc.net',
    summary:
      '10 BSC clones found (3 BEM, 3 TapeOut, 4 Behemoth) plus 7+ Solana pump.fun squats (one linking tapeout.world vs official tapeout.net). Risky shapes include B2 (mintable, unverified source, creator linked to 1,607 honeypots) and T3 (paired vs real BEM, 308 holders), plus H1 (4,093 holders, $14,320.44 liquidity). No evidence of scam found, and no official watcher exists.'
  },
  {
    id: 'problem-4',
    title: 'Radar cannot tell a copy from an original',
    status: 'VERIFIED',
    checkedDate: '2026-12-10 ~13:08-13:20 Dhaka',
    sources: 'radar.tapeout.net snapshot (2026-12-07T08:30Z), GitHub REST API',
    summary:
      '4 proven duplicate pairs with byte-identical or near-identical READMEs (tapout, remembrance-seal, tapelens, breakwaterr) all report fork: false on GitHub API. 15 shared names across 39 repos; KAMEVETRICS/opengate returns GitHub 404 yet remains listed. Builder verification is zero.'
  },
  {
    id: 'problem-5',
    title: 'Foundation transparency is missing and approx. BEM figures contradict the stated method',
    status: 'CONTRADICTED',
    checkedDate: '2026-12-10 13:09 Dhaka',
    sources: 'foundation.tapeout.net, grant-application.txt, BSC RPC, CoinGecko',
    summary:
      'Charter, grants policy, and treasury ledger return 404 despite grant-application.txt requiring applicants to attest reading the Charter and grants policy (citing sections 7-8). Signers unnamed 33 days past 11-07. grants.json is [] (due 11 Dec). Multisig 0x04B649076a11819EF7AdA36e02DD55e0923550Ee holds 3,660.92 BEM (X Layer address unpublished). Accelerate pool 326.01 BEM has no rules or winners. Printed approx. BEM figures imply ~$24/BEM vs $6.74 live and $6.80 7-day median (3.56x stale: Micro $120-$250 = 17.6-36.8 BEM, not 5-10 BEM).'
  }
];

export const PROOF_TYPES = [
  {
    type: 'GitHub commit hash (pinned SHA)',
    proves: 'Code existed at time by GitHub identity',
    doesNotProve: 'Code works, originality, or mapping to circuit',
    fakeDifficulty: 'Authorship easy to fake; hash history hard once published'
  },
  {
    type: 'Circuit / GDS file hash (SHA-256)',
    proves: 'Exact artifact existed',
    doesNotProve: 'Correctness, honest test vectors, or authorship',
    fakeDifficulty: 'Trivial to copy or tweak one gate'
  },
  {
    type: 'TAP container hash (.tape)',
    proves: 'Deployable artifact binds to manifest',
    doesNotProve: 'Safety, functionality, or originality',
    fakeDifficulty: 'Copy/paste is free; needs build step'
  },
  {
    type: 'Reproducible build (CI rebuild matches hash)',
    proves: 'Artifact came from claimed source',
    doesNotProve: 'Source originality',
    fakeDifficulty: 'Hard if build is deterministic and rebuilder is independent (SLSA model)'
  },
  {
    type: 'Signed attestation (EIP-191 / EAS / Sigstore)',
    proves: 'Key/identity endorsed artifact at time; revocable',
    doesNotProve: 'Claims are true',
    fakeDifficulty: "Hard to fake someone else's signature; easy to sign a lie"
  }
];

export const ECOSYSTEM_COMPARISONS = [
  {
    name: 'Gitcoin Passport / Grants',
    mechanism: 'Verifies people plus OSS activity thresholds before human review and a 5-day challenge window.',
    sources: [
      'https://onchainatlas.org/gitcoin-passport/history/',
      'https://gov.gitcoin.co/t/gitcoin-grants-22-gg22-oss-eligibility-criteria/19363',
      'https://github.com/gitcoinco/gitcoin_co_30/issues/42'
    ]
  },
  {
    name: 'Filecoin PoRep / PoSt',
    mechanism: 'Verifies continuous storage via random challenge-response proofs.',
    sources: [
      'https://filecoin.io/blog/filecoin-features-verifiable-storage',
      'https://spark.money/glossary/proof-of-storage'
    ]
  },
  {
    name: 'ETHGlobal hackathons',
    mechanism: 'Verifies via repo commit history, 2-4 minute live demo, and repo-reading judges.',
    sources: [
      'https://wf-origin.0g.ai/blog/ethglobal-lisbon-2026-recap',
      'https://github.com/grmkris/froggy-ethonline2026/blob/HEAD/docs/research/dim-hackathon_meta_FABLE51.md'
    ]
  },
  {
    name: 'Sigstore / SLSA / OpenSSF Scorecard',
    mechanism: 'Keyless OIDC signing, Rekor transparency log, build provenance, and ~20 automated repo checks; free via GitHub Artifact Attestations.',
    sources: [
      'https://cybersnowden.com/ai-software-supply-chain-security-tools/',
      'https://softwaresecurity.com/domains/supply-chain/dependencies/project-health-and-intake/',
      'https://attested-delivery.github.io/docs/specifications/github-native-attested-quality-gates/'
    ]
  }
];

export const OPEN_QUESTIONS = [
  {
    id: 1,
    question: 'When was minter seal() called, and who was the original owner before 0x0?'
  },
  {
    id: 2,
    question: "What do the minter implementation's ~90 mining functions allow beyond the assumed issuance pace?"
  },
  {
    id: 3,
    question: 'What is the X Layer multisig address? Only BSC is published despite the "BSC & X Layer" claim.'
  },
  {
    id: 4,
    question: 'What does tapeout.foundation "FIG. 01 DIE MAP verified" mean, and what evidence backs it?'
  },
  {
    id: 5,
    question: 'Who are the 3/5 multisig signers? Promised by 11-07, 33 days overdue as of 2026-12-10.'
  },
  {
    id: 6,
    question: 'Where is the grants policy / Community Charter that grant applicants must attest to reading?'
  },
  {
    id: 7,
    question: 'Is there a community-vote phase for Accelerate, and where is it published?'
  },
  {
    id: 8,
    question: 'What is the date of the LBank BEMUSDT perpetual contract delist notice?'
  },
  {
    id: 9,
    question: 'Is $TAPEFOUR ecosystem-related or an unrelated meme using the name?'
  },
  {
    id: 10,
    question: 'Will grants.json populate on the promised 2026-12-11 listing date?'
  }
];
