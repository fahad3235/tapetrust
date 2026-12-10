import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_REGISTRY_PATH = path.join(ROOT_DIR, 'api', 'registry.json');
const HEX_40_RE = /^[a-fA-F0-9]{40}$/;
const HEX_64_RE = /^[a-fA-F0-9]{64}$/;
const DISALLOWED_LICENSES = new Set(['', 'none', 'unlicensed', 'proprietary', 'unknown']);

function parseGitHubRepoUrl(rawUrl, fallbackRepo = '') {
  const candidate = String(rawUrl || '').trim() || (fallbackRepo ? `https://github.com/${fallbackRepo}` : '');
  try {
    const parsed = new URL(candidate);
    if (!/^(www\.)?github\.com$/i.test(parsed.hostname) || parsed.protocol !== 'https:') {
      return null;
    }
    const parts = parsed.pathname.split('/').filter(Boolean);
    if (parts.length < 2) return null;
    const owner = parts[0];
    const repo = parts[1].replace(/\.git$/i, '');
    if (!owner || !repo) return null;
    return { owner, repo, slug: `${owner}/${repo}`, url: `https://github.com/${owner}/${repo}` };
  } catch {
    return null;
  }
}

function extractBuilderHandle(entry) {
  const raw = String(entry?.builderHandle || entry?.builder || '').trim();
  if (!raw) return '';
  return raw.split(/[\s(]/)[0].replace(/^@/, '');
}

async function fetchGitHubApi(apiPath, token) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'TapeTrust-PoB-Verifier'
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const response = await fetch(`https://api.github.com${apiPath}`, { headers });
  let body = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }
  return { status: response.status, ok: response.ok, body };
}

export async function validateSubmission(entry, { online = false, githubToken = process.env.GITHUB_TOKEN } = {}) {
  const errors = [];
  const label = entry?.id || entry?.name || entry?.repo || 'unnamed-submission';

  if (!entry || typeof entry !== 'object') {
    return { ok: false, label, demo: false, errors: ['Entry must be a JSON object'] };
  }

  const parsedRepo = parseGitHubRepoUrl(entry.url, entry.repo);
  if (!parsedRepo) {
    errors.push('Invalid public https://github.com/owner/repo URL');
  }

  if (entry.demo === true) {
    if (entry.status !== 'DEMO') {
      errors.push('Demo entries must have status === "DEMO"');
    }
    return {
      ok: errors.length === 0,
      label,
      demo: true,
      repo: parsedRepo?.slug || null,
      errors
    };
  }

  const commit = String(entry.commit || '').trim();
  if (!HEX_40_RE.test(commit)) {
    errors.push('commit must be a 40-character hex SHA');
  }

  const artifactSha256 = String(entry.artifactSha256 || '').trim();
  if (!HEX_64_RE.test(artifactSha256)) {
    errors.push('artifactSha256 must be a 64-character hex SHA-256 digest');
  }

  const artifactPath = String(entry.artifactPath || entry.artifact || '').trim();
  if (!artifactPath) {
    errors.push('artifactPath must be non-empty');
  }

  const license = String(entry.license || '').trim();
  if (DISALLOWED_LICENSES.has(license.toLowerCase())) {
    errors.push('license must specify a valid open-source SPDX license');
  }

  const reviewer = String(entry.reviewer || '').trim().replace(/^@/, '');
  const builderHandle = extractBuilderHandle(entry);
  if (!reviewer) {
    errors.push('reviewer must be specified');
  } else if (builderHandle && reviewer.toLowerCase() === builderHandle.toLowerCase()) {
    errors.push(`reviewer (${reviewer}) must be independent from builder (${builderHandle})`);
  }

  if (online && parsedRepo) {
    try {
      const repoRes = await fetchGitHubApi(
        `/repos/${encodeURIComponent(parsedRepo.owner)}/${encodeURIComponent(parsedRepo.repo)}`,
        githubToken
      );
      if (!repoRes.ok) {
        errors.push(`GitHub repo check failed with HTTP ${repoRes.status}`);
      } else {
        if (repoRes.body?.fork !== false) {
          errors.push('GitHub repository has fork !== false');
        }
        if (repoRes.body?.private === true) {
          errors.push('GitHub repository must be public');
        }
      }

      if (HEX_40_RE.test(commit)) {
        const commitRes = await fetchGitHubApi(
          `/repos/${encodeURIComponent(parsedRepo.owner)}/${encodeURIComponent(parsedRepo.repo)}/commits/${encodeURIComponent(commit)}`,
          githubToken
        );
        if (!commitRes.ok) {
          errors.push(`GitHub commit ${commit} check failed with HTTP ${commitRes.status}`);
        }
      }
    } catch (err) {
      errors.push(`Online GitHub verification failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  return {
    ok: errors.length === 0,
    label,
    demo: false,
    repo: parsedRepo?.slug || null,
    errors
  };
}

function collectEntries(payload) {
  if (Array.isArray(payload)) {
    return payload;
  }
  if (payload && typeof payload === 'object') {
    const hasRegistryShape =
      Object.prototype.hasOwnProperty.call(payload, 'livePobSlots') ||
      Object.prototype.hasOwnProperty.call(payload, 'demoEntries');
    if (hasRegistryShape) {
      const demoEntries = Array.isArray(payload.demoEntries) ? payload.demoEntries : [];
      const liveBlocks = Array.isArray(payload.livePobSlots?.blocks) ? payload.livePobSlots.blocks : [];
      const realEntries = Array.isArray(payload.entries) ? payload.entries : [];
      return [...demoEntries, ...liveBlocks, ...realEntries];
    }
    if (Array.isArray(payload.submissions)) {
      return payload.submissions;
    }
    return [payload];
  }
  return [];
}

async function main() {
  const args = process.argv.slice(2);
  const online = args.includes('--online');
  const fileArg = args.find((arg) => !arg.startsWith('--'));
  const targetPath = fileArg ? path.resolve(process.cwd(), fileArg) : DEFAULT_REGISTRY_PATH;

  const raw = await fs.readFile(targetPath, 'utf8');
  const payload = JSON.parse(raw);
  const entries = collectEntries(payload);

  const results = [];
  for (const entry of entries) {
    results.push(await validateSubmission(entry, { online }));
  }

  const failed = results.filter((r) => !r.ok);
  const summary = {
    file: path.relative(ROOT_DIR, targetPath) || targetPath,
    online,
    checked: results.length,
    demoAccepted: results.filter((r) => r.ok && r.demo).length,
    realAccepted: results.filter((r) => r.ok && !r.demo).length,
    failedCount: failed.length,
    failures: failed
  };

  console.log(JSON.stringify(summary, null, 2));
  if (failed.length > 0) {
    process.exitCode = 1;
  }
}

function isMainModule() {
  if (!process.argv[1]) return false;
  const entry = path.resolve(process.argv[1]);
  const self = path.resolve(fileURLToPath(import.meta.url));
  return process.platform === 'win32'
    ? entry.toLowerCase() === self.toLowerCase()
    : entry === self;
}

if (isMainModule()) {
  main().catch((err) => {
    console.error(`verify-pob-submission error: ${err instanceof Error ? err.message : String(err)}`);
    process.exitCode = 1;
  });
}
