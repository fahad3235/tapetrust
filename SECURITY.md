# Security Policy

## Architecture

TapeTrust is a read-only static verification portal with zero backend database, zero authentication state, and zero wallet signing or private-key handling.

- Static HTML, CSS, ES modules, and snapshot JSON feeds (`api/*.json`) can be served from any static host (GitHub Pages, Netlify) or via `node server.mjs`.
- Client-side live verification calls only public read-only endpoints (BSC JSON-RPC `eth_blockNumber` / `eth_call`, GoPlus Token Security API, DexScreener API, GitHub REST API, and Foundation public JSON).
- Never commit `.env` files, API tokens, private keys, or wallet secrets to this repository.

## HTTP Security Headers

Both `server.mjs` and `netlify.toml` enforce:

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `Cross-Origin-Opener-Policy: same-origin`
- Strict `Content-Security-Policy` (`default-src 'self'; script-src 'self'; object/frame-ancestors 'none'`)

## Reporting a Vulnerability

If you discover a security issue in `server.mjs`, client DOM rendering (such as XSS in live API rendering), or CI workflows:

1. Do not publish exploit details or sensitive tokens in a public issue.
2. Open a private GitHub Security Advisory on the repository or contact the repository maintainers directly with reproduction steps, affected file paths, and observed output.
3. For factual data corrections (stale block numbers, updated Foundation JSON, or contract flag updates), open a standard issue or pull request with primary-source links.
