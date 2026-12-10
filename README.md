# TapeTrust

Independent community verification portal for TapeOut tokens, Proof-of-Build slots, Radar repositories, and Foundation grants.

TapeTrust is not an official TapeOut product. All facts displayed in the static snapshot are sourced from on-chain RPC reads, public token security APIs, DexScreener pool feeds, GitHub repository checks, and TapeOut public JSON endpoints verified on 2026-12-09 and 2026-12-10.

## English

### Purpose

TapeTrust helps developers, grant applicants, and community members answer three practical questions in under 30 seconds:

1. Is a BEM or TapeOut contract the canonical BSC token (`0x5ce033B2bFCa3Af30b3e8C8457DeaF776A8b695a`) or one of the 10 BSC clones and 7+ Solana pump.fun listings?
2. What does the BEM contract and UUPS minter actually enforce on-chain versus what marketing summaries claim?
3. What is the live state of the Foundation's 14 Proof-of-Build slots (`0 / 14` filled as of 2026-12-10), `grants.json` (`[]`), 3/5 multisig balance (`3,660.92 BEM`), and Radar repository duplicate/dead-link checks?

### Honesty Rules

- Every number, address, block height, and timestamp traces to a dated snapshot (`2026-12-07T08:30Z` for Radar, `2026-12-09` and `2026-12-10 13:11 Dhaka (+06)` for on-chain and API checks) or a live browser fetch.
- Live RPC or API failures fail transparently with the reason shown; cached snapshot data is never disguised as a live read.
- No clone record uses a "scam" label. Every BSC clone record explicitly states `No evidence of scam found` and reports objective flags and risk shapes only.
- The 3 seeded Registry examples (`TapeKit`, `Xaverus`, `awesome-tapeout`) are permanently badged `DEMO` while live Foundation PoB slots remain `0 / 14`.
- The 30-repository Radar quality check (`26` original, `1` copied, `2` thin-scaffold, `1` unreachable) is always presented as a 30-repo sample, never as an audit of all 405 projects.

### Local Setup

Requirements: Node.js 20 or newer (zero npm dependencies).

```bash
npm start
```

The server binds to `http://127.0.0.1:4173` (or `PORT` if set in your environment). See `.env.example` for optional `PORT` and `BSC_RPC_URL` defaults.

Clean routes served locally:

- `/` — Quick search, live counters, and latest verified alerts
- `/registry` — 0/14 PoB slot board, 3 DEMO entries, and 5-step browser PoB validator
- `/contract` — Canonical BEM token, UUPS Minter proxy, Factory note, and verbatim GoPlus flags
- `/clones` — 10 BSC clones, Solana pump.fun squat cluster, non-clone ticker table, and live contract checker
- `/radar` — 405-project Radar snapshot, 4 proven duplicate pairs, dead-link watch, and 30-repo sample
- `/foundation` — Live `grants.json` status, 3/5 multisig balance, missing documents, and USD-to-BEM staleness calculator
- `/why` — Five core problems with verified/contradicted status badges
- `/method` — Proof types, verification roles, evidence rules, ecosystem comparisons, and 10 open questions
- `/api/registry` — Static/refreshed JSON feed for PoB slot status (`0 / 14`), Foundation multisig, `grants.json`, and `DEMO` entries/profiles
- `/api/clones` — Static/refreshed JSON feed for canonical BEM, 10 BSC clones, Solana cluster, non-clones, and TinyTapeout ASIC disambiguation
- `/api/contract` — Static/refreshed JSON feed for BEM token, UUPS minter, Mining Factory note, and verbatim GoPlus flags
- `/api/reviewers` — Public reviewer roster (`fahad3235` maintainer, recused on own submissions; recruiting independent reviewers)

### Language Switcher (EN / 中文)

All pages render complete English HTML by default so content works without JavaScript. An interactive `#lang-toggle` button (`js/i18n.js`) switches shared navigation, page titles, subtitles, and footer text between English and Simplified Chinese (`zh`), persisted in `localStorage` under `tapetrust_lang`.

### Automated JSON Snapshot Refresh and Alerts

- Script: `node scripts/refresh-snapshots.mjs` queries BSC JSON-RPC, GoPlus Token Security, DexScreener (`BEM`, `TapeOut`, `CUBE`, `Behemoth` candidate scan labeled `Unverified new deployment; no evidence of scam found`), and Foundation `grants.json` / `pob/index.json` using native `fetch`, updating `api/registry.json`, `api/clones.json`, and `api/contract.json` with a UTC timestamp while exiting `0` cleanly if any upstream API is unreachable.
- Alert Secrets (optional): configure `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, and/or `DISCORD_WEBHOOK_URL` in GitHub repository secrets (or local `.env` per `.env.example`) for plain-text change alerts. When unset, alerts skip cleanly.
- GitHub Action: `.github/workflows/refresh-snapshots.yml` runs daily at `06:00 UTC` (plus `workflow_dispatch`), passes optional Telegram/Discord secrets, executes the refresh script and `npm test`, and commits updated `api/*.json` files when changed.

### Proof-of-Build PR Verification and Reviewer Roster

- CLI validator: `node scripts/verify-pob-submission.mjs` validates `api/registry.json` (or a passed submission JSON file) for valid `https://github.com/owner/repo` URL, 40-char commit SHA, 64-char artifact SHA-256, non-empty artifact path, SPDX license, and independent reviewer (`reviewer !== builder`), while accepting `demo: true` entries marked `DEMO`. Pass `--online` to verify GitHub repo status (`200`, `fork === false`) and commit SHA live.
- PR Workflow: `.github/workflows/verify-pob-pr.yml` triggers on pull requests touching `api/registry.json` or `submissions/**`, runs `node scripts/verify-pob-submission.mjs --online`, documents `gh attestation verify` for Sigstore bundles, and runs `npm test`.
- Reviewer Roster: Governance rules live in `REVIEWERS.md` and `/api/reviewers` (`api/reviewers.json`). `fahad3235` serves as initial maintainer (recused on own submissions) while recruiting independent reviewers via PR.

### Pre-Launch Name Check and Disambiguation (2026-12-10)

- **TapeTrust name check (2026-12-10):** `0` matching GitHub repositories found and GitHub account/org name `TapeTrust` returned 404 (available); X handle and domain require manual verification before public launch. `TapeVerify` is taken and excluded.
- **TinyTapeout disambiguation:** `TinyTapeout` (`https://tinytapeout.com/`, `https://github.com/orgs/TinyTapeout/repositories`, `436` public repos on `2026-12-10`) is an unrelated open-source ASIC silicon chip shuttle project explicitly excluded by TapeOut Radar's ASIC filter.

### Live Data Sources

- **BNB Smart Chain JSON-RPC** (`https://bsc-dataseed.binance.org`, fallback `https://bsc-dataseed1.defibit.io`): `eth_blockNumber`, `eth_call` `totalSupply()` on BEM (`0x5ce033B2bFCa3Af30b3e8C8457DeaF776A8b695a`), and `balanceOf()` on the Foundation multisig (`0x04B649076a11819EF7AdA36e02DD55e0923550Ee`).
- **GoPlus Token Security API** (`https://api.gopluslabs.io/api/v1/token_security/56?contract_addresses=...`): Verbatim contract security flags and holder counts.
- **DexScreener API** (`https://api.dexscreener.com/latest/dex/tokens/...` and `/latest/dex/search?q=...`): Live pair price, liquidity, and DEX pool lookup.
- **TapeOut Foundation JSON** (`https://foundation.tapeout.net/data/grants.json`): Live grant feed check (currently `[]`, listing due `2026-12-11`).

### Repository Structure

```text
tapetrust/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   └── pob_submission.md
│   └── workflows/
│       ├── ci.yml
│       ├── deploy-pages.yml
│       ├── refresh-snapshots.yml
│       └── verify-pob-pr.yml
├── api/
│   ├── clones.json
│   ├── contract.json
│   ├── registry.json
│   └── reviewers.json
├── clones/index.html
├── contract/index.html
├── css/
│   ├── base.css
│   └── tokens.css
├── foundation/index.html
├── js/
│   ├── data.js
│   ├── i18n.js
│   ├── icons.js
│   ├── live.js
│   ├── search.js
│   └── tools.js
├── method/index.html
├── radar/index.html
├── registry/index.html
├── scripts/
│   ├── refresh-snapshots.mjs
│   └── verify-pob-submission.mjs
├── test/verify.test.mjs
├── why/index.html
├── .env.example
├── .gitignore
├── .nojekyll
├── CONTRIBUTING.md
├── LICENSE
├── netlify.toml
├── package.json
├── README.md
├── REVIEWERS.md
└── server.mjs
```

### CI and Static Hosting (GitHub Pages and Netlify)

- **Continuous Integration (`.github/workflows/ci.yml`):** Runs on pushes and pull requests to `main` on Node.js 24, running `node --check scripts/refresh-snapshots.mjs` and `npm test`.
- **GitHub Pages (`.github/workflows/deploy-pages.yml`):** Deploys the repository root (`.` with `.nojekyll`) on pushes to `main` or manual `workflow_dispatch`. All HTML pages and client modules use relative links (`./...` on `/` and `../...` on subpages), so routes and JSON feeds (`./api/*.json` / `../api/*.json`) resolve at root or under a repository subpath such as `/tapetrust/`.
- **Netlify (`netlify.toml`):** Publishes `.` with 200 redirects for `/api/registry`, `/api/clones`, and `/api/contract` to `api/*.json`, plus security headers matching `server.mjs`.
- **Community Docs:** See `CONTRIBUTING.md` for evidence and zero-scam-label rules, `SECURITY.md` for read-only security posture, and `.github/ISSUE_TEMPLATE/` for bug reports and 5-step Proof-of-Build submissions.

### Tests

```bash
npm test
```

Runs `node --test test/verify.test.mjs` against the local HTTP server, clean routes, security headers, static data integrity, and CSS/HTML rules.

---

## 中文说明

### 项目定位

TapeTrust 是一个独立的社区验证门户，不是 TapeOut 官方产品。页面中的静态数据均来自 2026-12-07 至 2026-12-10 期间可复核的链上 RPC 读取、公开安全接口、DexScreener 池子行情、GitHub 仓库核验及 TapeOut 公开 JSON 数据，并支持在浏览器中实时复核。

它帮助开发者、资助申请者与社区成员在 30 秒内完成三项核验：

1. 区分规范链上 BEM 合约（`0x5ce033B2bFCa3Af30b3e8C8457DeaF776A8b695a`）与 10 个 BSC 同名/克隆合约及 7 个以上 Solana pump.fun 盘口。
2. 对照 BEM 代币与 UUPS 铸造代理的真实链上逻辑与对外宣传口径。
3. 查看 Foundation 14 个 Proof-of-Build 名额的实时占用状态（截至 2026-12-10 为 `0 / 14`）、`grants.json`（`[]`）、3/5 多签余额（`3,660.92 BEM`）及 Radar 仓库查重与死链状态。

### 诚实披露原则

- 所有地址、数值、区块高度与时间戳均标注核验日期（Radar 快照为 `2026-12-07T08:30Z`，链上与接口核验为 `2026-12-09` 及 `2026-12-10 13:11 Dhaka (+06)`）。
- 实时 RPC 或外部接口失败时直接展示失败状态与降级说明，不伪造实时状态。
- 所有克隆合约记录均不使用任何定性指控字样，每条 BSC 记录明确标注 `No evidence of scam found`，仅客观列示合约标记与风险形态。
- 注册表中的 3 条示例条目（`TapeKit`、`Xaverus`、`awesome-tapeout`）明确标记为 `DEMO`，不冒充真实已占用名额。
- Radar 的 30 仓库质量抽样（26 原创、1 复制、2 极简脚手架、1 无法访问）仅作为抽样结果展示，不代表全部 405 个项目。

### 本地运行与测试

运行环境要求：Node.js 20 及以上版本（零第三方 npm 依赖）。

```bash
npm start
npm test
node scripts/refresh-snapshots.mjs
```

默认监听 `http://127.0.0.1:4173`（可通过 `.env` 中的 `PORT` 修改），可选配置见 `.env.example`。

### JSON 数据接口、语言切换与部署说明

- **公开 JSON 接口与治理：** 提供 `/api/registry`、`/api/clones`、`/api/contract` 与 `/api/reviewers` 四个接口；PR 审核由 `.github/workflows/verify-pob-pr.yml` 与 `scripts/verify-pob-submission.mjs` 自动校验；独立审稿人规则见 `REVIEWERS.md`。
- **每日快照刷新与告警：** `.github/workflows/refresh-snapshots.yml` 每日 `06:00 UTC` 自动执行 `scripts/refresh-snapshots.mjs` 刷新链上与 DexScreener 候选监控，并支持可选 `TELEGRAM_BOT_TOKEN`、`TELEGRAM_CHAT_ID` 与 `DISCORD_WEBHOOK_URL` 密钥告警。
- **中英文切换：** 页面默认输出完整英文 HTML（无 JS 也可阅读），页眉提供 `#lang-toggle` 切换简体中文与英文（状态保存于 `localStorage` 的 `tapetrust_lang`）。
- **上线前重名与硬件项目区分（2026-12-10）：** `TapeTrust` 在 GitHub 核查为 0 个同名仓库且账号/组织名可用（`TapeVerify` 已被占用，不使用）；`TinyTapeout`（436 个公开仓库）为开源 ASIC 芯片流片项目，与 TapeOut 协议及 BEM 代币无关。
- **CI 与静态托管：** `.github/workflows/ci.yml` 在 Node 24 上执行语法检查与 `npm test`；`.github/workflows/deploy-pages.yml` 与根目录 `.nojekyll` 支持 GitHub Pages 根路径或子路径部署；`netlify.toml` 配置了 `/api/*` 重定向与安全响应头；贡献规范与安全说明见 `CONTRIBUTING.md` 与 `SECURITY.md`。
