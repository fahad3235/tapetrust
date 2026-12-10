# Proof-of-Build Reviewer Governance

TapeTrust maintains an open, auditable reviewer roster for Proof-of-Build verification. Independent human review sits alongside automated CI checks (`scripts/verify-pob-submission.mjs --online`) and Sigstore build provenance (`gh attestation verify`).

## Current Roster Status

- **Initial maintainer:** `fahad3235` (recused on any own or affiliated submissions)
- **Independent reviewers:** Recruiting independent reviewers (0 external reviewers appointed yet; see `api/reviewers.json`)

No synthetic or placeholder reviewer names are ever listed.

## Conflict-of-Interest and Recusal Policy

1. A reviewer must never review, approve, or sign off on a repository they own, maintain, funded, or contributed commits to.
2. Any maintainer or reviewer submitting a build must recuse themselves and wait for an uninvolved independent reviewer.
3. All reviewer handles and recusal notes are published in `api/reviewers.json`.

## Independent Reproduction Check

Before approving a Proof-of-Build entry in `api/registry.json`, an independent reviewer must verify all five requirements:

1. **Public source and non-fork check:** Repository is public on GitHub, has `fork: false`, uses an SPDX open-source license, and pins an immutable 40-character commit SHA.
2. **Artifact hash check:** Built artifact (`.tape`, `.gds`, binary, or release bundle) matches the submitted 64-character SHA-256 digest.
3. **CI and Sigstore provenance:** GitHub Actions SLSA / `actions/attest` workflow ran cleanly and passes `gh attestation verify <artifact-path> --repo <owner/repo>`.
4. **Functional verification:** Claimed features run or pass tests without hardcoded secrets or unverified mainnet/revenue claims.
5. **12-month validity:** Verified badges expire after 12 months and are subject to random re-verification.

## Public Rejection and Revocation Log

Rejected or revoked submissions are logged publicly with the exact reason (for example missing artifact hash, `fork: true`, failed attestation, or unreachable repository) rather than silently dropped.

## How to Apply as an Independent Reviewer

Open a pull request modifying `api/reviewers.json` (and optionally `REVIEWERS.md`) with:

- Your public GitHub handle and profile URL
- Areas of competence (for example Solidity/EVM, RTL/GDS/NAND netlists, reproducible CI builds, or Rust/TypeScript)
- Confirmation that you agree to the conflict-of-interest recusal rule and public rejection logging
