#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = __dirname;
const HOME = os.homedir();

const SKILLS = ['devmap', 'devmap-concept', 'devmap-map', 'devmap-feature', 'devmap-plan', 'devmap-fix', 'devmap-design', 'devmap-install'];
const SKILL_CATALOG = [
  {
    name: 'devmap',
    summary: 'Core token-saving workflow (status, context, find, impact, sync, check, open)',
    levels: null
  },
  {
    name: 'devmap-concept',
    summary: 'Project init & concept',
    levels: 'exposure: public | hybrid | private; source: open-source | source-available | closed'
  },
  {
    name: 'devmap-map',
    summary: 'Codebase map & remap via zero-LLM blueprint',
    levels: 'levels: quick | standard | external'
  },
  {
    name: 'devmap-feature',
    summary: 'Collaborative feature design partner & profile-gated idea shaper',
    levels: 'levels: small | feature | big'
  },
  {
    name: 'devmap-plan',
    summary: 'Technical collision planning, options & blocker locks',
    levels: 'severity: blocker | warning; types: technical | security | architecture | product'
  },
  {
    name: 'devmap-fix',
    summary: 'Dedicated fixes/ branch with cross-links & auto-archive',
    levels: null
  },
  {
    name: 'devmap-design',
    summary: 'design.md tokens & polishing functional_ok nodes',
    levels: null
  },
  {
    name: 'devmap-install',
    summary: 'GitHub install, release update & lossless .devmap/ migration',
    levels: 'modes: install | update | migrate'
  }
];
const MARKER_FILE = '.devmap-managed.json';

function readRepoVersion() {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'));
    return String(pkg.version || '0.0.0');
  } catch {
    return '0.0.0';
  }
}

function parseArgs(argv) {
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith('--')) {
      const eq = arg.indexOf('=');
      if (eq !== -1) {
        flags[arg.slice(2, eq)] = arg.slice(eq + 1);
      } else {
        const k = arg.slice(2);
        const next = argv[i + 1];
        if (next && !next.startsWith('--')) {
          flags[k] = next;
          i++;
        } else {
          flags[k] = true;
        }
      }
    }
  }
  return flags;
}

function syncManagedDir(srcDir, dstDir, onlyEntries = null) {
  fs.mkdirSync(path.dirname(dstDir), { recursive: true });
  let existingStat = null;
  try {
    existingStat = fs.lstatSync(dstDir);
  } catch {
    existingStat = null;
  }

  if (existingStat) {
    if (existingStat.isSymbolicLink()) {
      fs.rmSync(dstDir, { recursive: true, force: true });
    } else if (existingStat.isDirectory()) {
      const markerPath = path.join(dstDir, MARKER_FILE);
      if (!fs.existsSync(markerPath)) {
        return {
          status: 'conflict',
          dstDir,
          reason: `Existing unmanaged directory at ${dstDir}; skipped to avoid overwriting.`
        };
      }
      fs.rmSync(dstDir, { recursive: true, force: true });
    } else {
      return {
        status: 'conflict',
        dstDir,
        reason: `Existing file at ${dstDir}; skipped to avoid overwriting.`
      };
    }
  }

  fs.mkdirSync(dstDir, { recursive: true });
  const entries = onlyEntries || fs.readdirSync(srcDir);
  for (const entry of entries) {
    const s = path.join(srcDir, entry);
    if (!fs.existsSync(s)) continue;
    const d = path.join(dstDir, entry);
    fs.cpSync(s, d, { recursive: true });
  }

  fs.writeFileSync(
    path.join(dstDir, MARKER_FILE),
    JSON.stringify(
      { source: REPO_ROOT, version: readRepoVersion(), installedAt: new Date().toISOString() },
      null,
      2
    ),
    'utf8'
  );

  return { status: 'installed', srcDir, dstDir };
}

function installCliBin() {
  const devmapHome = path.join(HOME, '.devmap');
  const binDir = path.join(devmapHome, 'bin');
  fs.mkdirSync(binDir, { recursive: true });
  fs.writeFileSync(path.join(devmapHome, 'home.txt'), REPO_ROOT, 'utf8');

  const cliMjs = path.join(REPO_ROOT, 'engine', 'cli.mjs');
  const cmdScript = `@echo off\r\n@chcp 65001 >nul\r\nnode "${cliMjs}" %*\r\n`;
  fs.writeFileSync(path.join(binDir, 'devmap.cmd'), cmdScript, 'utf8');

  const posixCli = cliMjs.replace(/\\/g, '/');
  const shScript = `#!/usr/bin/env bash\nexec node "${posixCli}" "$@"\n`;
  const shPath = path.join(binDir, 'devmap');
  fs.writeFileSync(shPath, shScript, 'utf8');
  try {
    fs.chmodSync(shPath, 0o755);
  } catch {
    // ignore on Windows
  }

  return { devmapHome, binDir };
}

function resolveTargets(flags) {
  if (flags.targets && typeof flags.targets === 'string') {
    return new Set(
      flags.targets
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)
    );
  }
  const detected = new Set(['agents']);
  if (fs.existsSync(path.join(HOME, '.gemini'))) detected.add('antigravity');
  if (fs.existsSync(path.join(HOME, '.claude'))) detected.add('claude');
  if (fs.existsSync(path.join(HOME, '.codex'))) detected.add('codex');
  if (fs.existsSync(path.join(HOME, '.cursor'))) detected.add('cursor');
  return detected;
}

function main() {
  const flags = parseArgs(process.argv.slice(2));
  const { devmapHome, binDir } = installCliBin();
  if (flags.repo && typeof flags.repo === 'string') {
    fs.writeFileSync(path.join(devmapHome, 'repo.txt'), flags.repo.trim(), 'utf8');
  }
  const targets = resolveTargets(flags);
  const results = [];

  if (targets.has('antigravity')) {
    const agyPluginDir = path.join(HOME, '.gemini', 'config', 'plugins', 'devmap');
    results.push({
      label: 'antigravity-plugin',
      ...syncManagedDir(REPO_ROOT, agyPluginDir, ['plugin.json', 'assets', 'rules', 'skills'])
    });
  }

  const skillRoots = [
    { key: 'claude', dir: path.join(HOME, '.claude', 'skills') },
    { key: 'agents', dir: path.join(HOME, '.agents', 'skills') },
    { key: 'codex', dir: path.join(HOME, '.codex', 'skills') },
    { key: 'cursor', dir: path.join(HOME, '.cursor', 'skills') }
  ];

  for (const root of skillRoots) {
    if (!targets.has(root.key)) continue;
    for (const skill of SKILLS) {
      const src = path.join(REPO_ROOT, 'skills', skill);
      const dst = path.join(root.dir, skill);
      results.push({
        label: `${root.key}:${skill}`,
        ...syncManagedDir(src, dst)
      });
    }
  }

  const version = readRepoVersion();
  console.log(`DevMap v${version} installed from: ${REPO_ROOT}`);
  console.log(`CLI launcher dir: ${binDir} (add to PATH to invoke "devmap" globally)`);
  console.log('\nTargets:');
  for (const r of results) {
    if (r.status === 'installed') {
      console.log(`  [OK] ${r.label} -> ${r.dstDir}`);
    } else {
      console.log(`  [CONFLICT] ${r.label}: ${r.reason}`);
    }
  }

  console.log('\nAvailable skills:');
  for (const s of SKILL_CATALOG) {
    console.log(`  - ${s.name}: ${s.summary}${s.levels ? ` [${s.levels}]` : ''}`);
  }

  if (flags.mcp) {
    const mcpPath = path.join(REPO_ROOT, 'engine', 'mcp-server.mjs').replace(/\\/g, '/');
    console.log('\nOptional MCP client config (Claude Desktop / ChatGPT / MCP clients):');
    console.log(
      JSON.stringify(
        {
          mcpServers: {
            devmap: {
              command: 'node',
              args: [mcpPath]
            }
          }
        },
        null,
        2
      )
    );
  }
}

main();
