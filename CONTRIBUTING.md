# Contributing to TapeTrust

Thank you for helping keep TapeTrust accurate, verifiable, and safe for the community.

## Evidence Rules

Every fact added or updated in TapeTrust must follow these rules:

1. **Primary sources and dated numbers only.** Record the exact block height, timestamp, API endpoint, or repository commit alongside every figure. Do not extrapolate sample checks to full datasets (for example, the 30-repo Radar sample is never presented as all 405 projects).
2. **Zero unverified scam labels.** Never label a token, pool, or deployer a "scam" or "rug pull" without adjudicated proof. Report objective GoPlus, Dexonomics, or RPC flags and risk shapes, and explicitly include `No evidence of scam found` where applicable.
3. **Preserve DEMO separation.** Until Foundation Proof-of-Build slots are filled above `0 / 14`, example entries and builder profiles must carry explicit `demo: true` and `DEMO` badges.
4. **Honest live fallbacks.** Browser fetches (`js/live.js`) and snapshot refreshes (`scripts/refresh-snapshots.mjs`) must show clear status or errors when an upstream RPC or API is unreachable rather than masking stale data as live.
5. **Subpath-safe relative links.** HTML pages and client modules must use relative links (`./...` on `/`, `../...` on subpages) so the site works identically on `http://127.0.0.1:4173/` and under GitHub Pages subpaths such as `/tapetrust/`.

## Running Tests Locally

Requirements: Node.js 20 or newer (CI uses Node 24; zero third-party npm packages).

```bash
npm test
node --check scripts/refresh-snapshots.mjs
```

`npm test` runs `node --test test/verify.test.mjs`, checking repository structure, CSS tokens and Hallmark floor compliance, HTML hygiene (zero emojis, zero exclamation marks), canonical addresses, verbatim contract verdict text, JSON feeds, subpath-safe links, and `server.mjs` HTTP responses.
