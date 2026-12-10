---
name: Proof-of-Build submission
about: Submit a project for the 5-step Proof-of-Build verification checklist
title: "[pob] "
labels: pob-submission
---

## Notice

TapeTrust tracks public Proof-of-Build verification criteria independently and is not the official TapeOut Foundation grant intake. Submissions must use public repositories with verifiable commits and artifacts.

## Step 1: Public GitHub repository and pinned commit SHA

- Project name:
- Public GitHub repository URL:
- Pinned commit SHA (40 hex characters):
- Open-source license (SPDX identifier):

## Step 2: Built artifact and SHA-256 hash

- Artifact filename / release asset URL (for example `.tape`, `.gds`, or build bundle):
- Artifact SHA-256 hash:

## Step 3: Reproducible GitHub Actions SLSA / actions/attest workflow

- Workflow file URL in repo (`.github/workflows/...`):
- Successful workflow run URL:

## Step 4: Sigstore signed attestation check

- Attestation bundle or `gh attestation verify` output summary:

## Step 5: Independent human reviewer checklist

- [ ] Repository is public and `fork: false` (or independent original diff verified against any upstream)
- [ ] Commit SHA matches the attested build input
- [ ] Build artifact SHA-256 matches the local or CI rebuild
- [ ] Functional demo or test suite runs against claimed features
- [ ] No private keys, hardcoded secrets, or unverified mainnet/revenue claims
