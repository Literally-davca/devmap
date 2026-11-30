import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENGINE_PARENT_ROOT = path.resolve(__dirname, '..');

function cleanVersionString(v) {
  return String(v || '').trim().replace(/^[vV]/, '').split('+')[0];
}

export function compareSemver(a, b) {
  const pa = cleanVersionString(a);
  const pb = cleanVersionString(b);
  if (!pa && !pb) return 0;
  if (!pa) return -1;
  if (!pb) return 1;

  const [coreA, preA = ''] = pa.split('-', 2);
  const [coreB, preB = ''] = pb.split('-', 2);
  const numsA = coreA.split('.').map((x) => Number.parseInt(x, 10) || 0);
  const numsB = coreB.split('.').map((x) => Number.parseInt(x, 10) || 0);
  const len = Math.max(numsA.length, numsB.length, 3);

  for (let i = 0; i < len; i++) {
    const na = numsA[i] || 0;
    const nb = numsB[i] || 0;
    if (na < nb) return -1;
    if (na > nb) return 1;
  }

  if (!preA && !preB) return 0;
  if (!preA && preB) return 1;
  if (preA && !preB) return -1;

  const idsA = preA.split('.');
  const idsB = preB.split('.');
  const pLen = Math.max(idsA.length, idsB.length);
  for (let i = 0; i < pLen; i++) {
    const ia = idsA[i];
    const ib = idsB[i];
    if (ia === undefined) return -1;
    if (ib === undefined) return 1;
    const numA = /^\d+$/.test(ia) ? Number(ia) : null;
    const numB = /^\d+$/.test(ib) ? Number(ib) : null;
    if (numA !== null && numB !== null) {
      if (numA < numB) return -1;
      if (numA > numB) return 1;
    } else if (numA !== null && numB === null) {
      return -1;
    } else if (numA === null && numB !== null) {
      return 1;
    } else if (ia < ib) {
      return -1;
    } else if (ia > ib) {
      return 1;
    }
  }
  return 0;
}

export function normalizeRepoSpec(input) {
  let raw = input;
  if (raw && typeof raw === 'object' && raw.url) {
    raw = raw.url;
  }
  if (typeof raw !== 'string' || !raw.trim()) {
    throw new Error('GitHub repository is not specified. Pass --repo owner/repo.');
  }
  let s = raw.trim().replace(/^git\+/, '');

  const sshMatch = s.match(/^git@github\.com:([^/]+\/[^/]+?)(?:\.git)?\/?$/i);
  if (sshMatch) {
    s = sshMatch[1];
  } else {
    const httpsMatch = s.match(/^https?:\/\/github\.com\/([^/]+\/[^/]+?)(?:\.git)?\/?$/i);
    if (httpsMatch) {
      s = httpsMatch[1];
    }
  }

  s = s.replace(/\.git$/i, '').replace(/^\/+|\/+$/g, '');
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(s) || s.includes('..')) {
    throw new Error(`Invalid GitHub repository "${raw}". Expected "owner/repo" or a GitHub URL.`);
  }

  return {
    slug: s,
    httpsUrl: `https://github.com/${s}.git`
  };
}

export function getDevmapHome(overrideHome = null, homeDir = os.homedir()) {
  if (overrideHome) return path.resolve(String(overrideHome));
  const homeFile = path.join(homeDir, '.devmap', 'home.txt');
  if (fs.existsSync(homeFile)) {
    const p = fs.readFileSync(homeFile, 'utf8').trim();
    if (p && fs.existsSync(path.join(p, 'engine', 'cli.mjs'))) {
      return p;
    }
  }
  return ENGINE_PARENT_ROOT;
}

function readPackageJson(dir) {
  const pkgPath = path.join(dir, 'package.json');
  if (!fs.existsSync(pkgPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  } catch {
    return null;
  }
}

export function getConfiguredRepo(devmapHome, homeDir = os.homedir()) {
  const repoFile = path.join(homeDir, '.devmap', 'repo.txt');
  if (fs.existsSync(repoFile)) {
    const saved = fs.readFileSync(repoFile, 'utf8').trim();
    if (saved) return normalizeRepoSpec(saved);
  }
  const pkg = readPackageJson(devmapHome);
  if (pkg?.repository) {
    return normalizeRepoSpec(pkg.repository);
  }
  if (fs.existsSync(path.join(devmapHome, '.git'))) {
    try {
      const remoteUrl = execFileSync('git', ['-C', devmapHome, 'remote', 'get-url', 'origin'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore']
      }).trim();
      if (remoteUrl) return normalizeRepoSpec(remoteUrl);
    } catch {
      // ignore missing origin
    }
  }
  return null;
}

export function getInstalledInfo(devmapHome = null, homeDir = os.homedir()) {
  const home = getDevmapHome(devmapHome, homeDir);
  const pkg = readPackageJson(home);
  const version = cleanVersionString(pkg?.version || '0.0.0');
  let repo = null;
  try {
    repo = getConfiguredRepo(home, homeDir)?.slug || null;
  } catch {
    repo = null;
  }

  let gitBranch = null;
  let gitDirty = false;
  if (fs.existsSync(path.join(home, '.git'))) {
    try {
      gitBranch = execFileSync('git', ['-C', home, 'rev-parse', '--abbrev-ref', 'HEAD'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore']
      }).trim();
      const statusOut = execFileSync('git', ['-C', home, 'status', '--porcelain'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore']
      }).trim();
      gitDirty = statusOut.length > 0;
    } catch {
      // ignore git inspection error
    }
  }

  return {
    home,
    version,
    repo,
    hasGit: fs.existsSync(path.join(home, '.git')),
    gitBranch,
    gitDirty
  };
}

function buildGithubHeaders() {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'devmap-updater'
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

export async function fetchLatestRelease(repoSlug, options = {}) {
  const { slug } = normalizeRepoSpec(repoSlug);
  const apiBase = (options.apiBase || 'https://api.github.com').replace(/\/+$/, '');
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const headers = buildGithubHeaders();

  const relRes = await fetchImpl(`${apiBase}/repos/${slug}/releases/latest`, { headers });
  if (relRes.ok) {
    const data = await relRes.json();
    const tag = String(data.tag_name || '').trim();
    return {
      source: 'release',
      tag,
      version: cleanVersionString(tag || data.name || '0.0.0'),
      url: data.html_url || `https://github.com/${slug}/releases`,
      publishedAt: data.published_at || null,
      notes: String(data.body || '').slice(0, 600),
      tarballUrl: data.tarball_url || null
    };
  }

  if (relRes.status !== 404) {
    throw new Error(`GitHub API error (${relRes.status}) checking ${slug} releases.`);
  }

  const tagsRes = await fetchImpl(`${apiBase}/repos/${slug}/tags?per_page=1`, { headers });
  if (tagsRes.ok) {
    const tags = await tagsRes.json();
    if (Array.isArray(tags) && tags.length > 0 && tags[0].name) {
      const tag = String(tags[0].name).trim();
      return {
        source: 'tag',
        tag,
        version: cleanVersionString(tag),
        url: `https://github.com/${slug}/releases/tag/${encodeURIComponent(tag)}`,
        publishedAt: null,
        notes: '',
        tarballUrl: tags[0].tarball_url || null
      };
    }
  }

  const pkgRes = await fetchImpl(`${apiBase}/repos/${slug}/contents/package.json`, { headers });
  if (pkgRes.ok) {
    const pkgMeta = await pkgRes.json();
    if (pkgMeta.content) {
      const decoded = Buffer.from(String(pkgMeta.content).replace(/\s+/g, ''), 'base64').toString('utf8');
      const pkg = JSON.parse(decoded);
      return {
        source: 'branch',
        tag: null,
        version: cleanVersionString(pkg.version || '0.0.0'),
        url: `https://github.com/${slug}`,
        publishedAt: null,
        notes: '',
        tarballUrl: null
      };
    }
  }

  throw new Error(`No release, tag, or package.json found for GitHub repo "${slug}".`);
}

function runGit(args, cwd = undefined) {
  return execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe']
  }).trim();
}

function runInstallScript(installDir, { targets, mcp, repoSlug }) {
  const args = [path.join(installDir, 'install.mjs')];
  if (targets) args.push('--targets', String(targets));
  if (mcp) args.push('--mcp');
  if (repoSlug) args.push('--repo', repoSlug);
  return execFileSync('node', args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe']
  }).trim();
}

function saveConfiguredRepo(slug, homeDir = os.homedir()) {
  const dir = path.join(homeDir, '.devmap');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'repo.txt'), slug, 'utf8');
}

export async function installOrUpdate(options = {}) {
  const homeDir = options.homeDir || os.homedir();
  const explicitDir = options.installDir ? path.resolve(String(options.installDir)) : null;
  const homeFile = path.join(homeDir, '.devmap', 'home.txt');
  const savedHome = fs.existsSync(homeFile) ? fs.readFileSync(homeFile, 'utf8').trim() : '';

  const installDir =
    explicitDir ||
    (savedHome && fs.existsSync(path.join(savedHome, 'engine', 'cli.mjs'))
      ? savedHome
      : path.join(homeDir, '.devmap', 'src'));

  const isInstalled = fs.existsSync(path.join(installDir, 'engine', 'cli.mjs'));

  let repoSpec = null;
  if (options.repo) {
    repoSpec = normalizeRepoSpec(options.repo);
  } else {
    repoSpec = getConfiguredRepo(isInstalled ? installDir : ENGINE_PARENT_ROOT, homeDir);
  }

  if (!repoSpec) {
    throw new Error('No GitHub repository configured. Pass --repo owner/repo.');
  }

  const latest = await fetchLatestRelease(repoSpec.slug, {
    apiBase: options.apiBase,
    fetchImpl: options.fetchImpl
  });

  if (!options.checkOnly) {
    saveConfiguredRepo(repoSpec.slug, homeDir);
  }

  const cloneSource = options.gitUrlOverride || repoSpec.httpsUrl;

  if (!isInstalled) {
    if (options.checkOnly) {
      return {
        action: 'check',
        installed: false,
        repo: repoSpec.slug,
        currentVersion: null,
        latestVersion: latest.version,
        updateAvailable: true,
        installDir,
        release: latest
      };
    }

    fs.mkdirSync(path.dirname(installDir), { recursive: true });
    runGit(['clone', cloneSource, installDir]);
    if (latest.tag) {
      runGit(['-C', installDir, 'checkout', latest.tag]);
    }

    const installOut = options.skipInstallScript
      ? ''
      : runInstallScript(installDir, {
          targets: options.targets,
          mcp: options.mcp,
          repoSlug: repoSpec.slug
        });

    const pkg = readPackageJson(installDir);
    return {
      action: 'installed',
      repo: repoSpec.slug,
      version: cleanVersionString(pkg?.version || latest.version),
      installDir,
      release: latest,
      installOut
    };
  }

  const currentPkg = readPackageJson(installDir);
  const currentVersion = cleanVersionString(currentPkg?.version || '0.0.0');
  const cmp = compareSemver(currentVersion, latest.version);

  if (options.checkOnly) {
    return {
      action: 'check',
      installed: true,
      repo: repoSpec.slug,
      currentVersion,
      latestVersion: latest.version,
      updateAvailable: cmp < 0,
      installDir,
      release: latest
    };
  }

  if (cmp >= 0 && !options.force) {
    return {
      action: 'up_to_date',
      repo: repoSpec.slug,
      currentVersion,
      latestVersion: latest.version,
      installDir,
      release: latest
    };
  }

  if (fs.existsSync(path.join(installDir, '.git'))) {
    const dirty = runGit(['-C', installDir, 'status', '--porcelain']);
    if (dirty && !options.force) {
      throw new Error(
        `Dirty working tree in ${installDir}; commit/stash local changes or pass --force.`
      );
    }
    runGit(['-C', installDir, 'fetch', '--tags', 'origin']);
    if (latest.tag) {
      const checkoutArgs = options.force
        ? ['-C', installDir, 'checkout', '--force', latest.tag]
        : ['-C', installDir, 'checkout', latest.tag];
      runGit(checkoutArgs);
    } else {
      runGit(['-C', installDir, 'pull', '--ff-only']);
    }
  } else {
    throw new Error(
      `Install directory "${installDir}" is not a git repository; pass --install-dir to clone a fresh copy.`
    );
  }

  const installOut = options.skipInstallScript
    ? ''
    : runInstallScript(installDir, {
        targets: options.targets,
        mcp: options.mcp,
        repoSlug: repoSpec.slug
      });

  const nextPkg = readPackageJson(installDir);
  return {
    action: 'updated',
    repo: repoSpec.slug,
    fromVersion: currentVersion,
    toVersion: cleanVersionString(nextPkg?.version || latest.version),
    installDir,
    release: latest,
    installOut
  };
}
