import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const START_MARKER = '# >>> devmap-sync >>>';
const END_MARKER = '# <<< devmap-sync <<<';
const HOOK_NAMES = ['post-commit', 'post-merge'];

function toPosix(p) {
  return String(p || '').split(path.sep).join('/');
}

export function resolveGitDir(projectRoot) {
  const dotGit = path.join(projectRoot, '.git');
  if (!fs.existsSync(dotGit)) return null;
  const stat = fs.statSync(dotGit);
  if (stat.isDirectory()) return dotGit;
  if (stat.isFile()) {
    const raw = fs.readFileSync(dotGit, 'utf8');
    const m = raw.match(/^\s*gitdir:\s*(.+)\s*$/im);
    if (m) {
      const target = m[1].trim();
      return path.isAbsolute(target) ? target : path.resolve(projectRoot, target);
    }
  }
  return null;
}

export function resolveHooksDir(projectRoot) {
  try {
    const out = execFileSync('git', ['-C', projectRoot, 'rev-parse', '--git-path', 'hooks'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    }).trim();
    if (out) {
      return path.isAbsolute(out) ? out : path.resolve(projectRoot, out);
    }
  } catch {
    // fallback if git CLI is not available or not a repo
  }
  const gitDir = resolveGitDir(projectRoot);
  return gitDir ? path.join(gitDir, 'hooks') : null;
}

function buildHookBlock(projectRoot, engineDir) {
  const resolvedEngine = engineDir || __dirname;
  const cliPosix = toPosix(path.join(resolvedEngine, 'cli.mjs'));
  const rootPosix = toPosix(path.resolve(projectRoot));
  return [
    START_MARKER,
    `node "${cliPosix}" sync --root "${rootPosix}" >/dev/null 2>&1 || true`,
    END_MARKER
  ].join('\n');
}

function stripFencedBlock(raw) {
  const normalized = String(raw || '').replace(/\r\n/g, '\n');
  const startIdx = normalized.indexOf(START_MARKER);
  const endIdx = normalized.indexOf(END_MARKER);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    return { hadBlock: false, text: normalized };
  }
  const before = normalized.slice(0, startIdx).replace(/\n+$/, '');
  const after = normalized.slice(endIdx + END_MARKER.length).replace(/^\n+/, '');
  const joined = [before, after].filter(Boolean).join('\n');
  return { hadBlock: true, text: joined ? `${joined}\n` : '' };
}

export function installGitHooks(projectRoot, engineDir = __dirname) {
  const hooksDir = resolveHooksDir(projectRoot);
  if (!hooksDir) {
    throw new Error(`No git repository found in ${projectRoot}. Initialize git first.`);
  }
  fs.mkdirSync(hooksDir, { recursive: true });
  const block = buildHookBlock(projectRoot, engineDir);
  const updated = [];

  for (const hookName of HOOK_NAMES) {
    const hookPath = path.join(hooksDir, hookName);
    const existing = fs.existsSync(hookPath) ? fs.readFileSync(hookPath, 'utf8') : '';
    const stripped = stripFencedBlock(existing);
    const base = stripped.text.trim()
      ? stripped.text.trimEnd()
      : '#!/usr/bin/env sh';
    const baseLines = base.split('\n');
    let nextContent;
    if (/^\s*exit\s+0\s*$/.test(baseLines[baseLines.length - 1])) {
      const exitLine = baseLines.pop();
      const head = baseLines.join('\n').trimEnd();
      nextContent = head ? `${head}\n\n${block}\n\n${exitLine}\n` : `${block}\n\n${exitLine}\n`;
    } else {
      nextContent = `${base}\n\n${block}\n`;
    }
    fs.writeFileSync(hookPath, nextContent, 'utf8');
    try {
      fs.chmodSync(hookPath, 0o755);
    } catch {
      // chmod is a no-op on Windows
    }
    updated.push(hookName);
  }

  return {
    hooksDir: toPosix(hooksDir),
    installed: updated
  };
}

export function removeGitHooks(projectRoot) {
  const hooksDir = resolveHooksDir(projectRoot);
  if (!hooksDir) {
    return { hooksDir: null, removed: [] };
  }
  const removed = [];

  for (const hookName of HOOK_NAMES) {
    const hookPath = path.join(hooksDir, hookName);
    if (!fs.existsSync(hookPath)) continue;
    const raw = fs.readFileSync(hookPath, 'utf8');
    const stripped = stripFencedBlock(raw);
    if (!stripped.hadBlock) continue;

    const remainingLines = stripped.text
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#!'));

    if (remainingLines.length === 0) {
      fs.unlinkSync(hookPath);
    } else {
      fs.writeFileSync(hookPath, stripped.text, 'utf8');
    }
    removed.push(hookName);
  }

  return {
    hooksDir: toPosix(hooksDir),
    removed
  };
}

export function getGitHookStatus(projectRoot) {
  const hooksDir = resolveHooksDir(projectRoot);
  if (!hooksDir) {
    return { hasGit: false, hooksDir: null, postCommit: false, postMerge: false };
  }
  const hasBlock = (hookName) => {
    const p = path.join(hooksDir, hookName);
    if (!fs.existsSync(p)) return false;
    return fs.readFileSync(p, 'utf8').includes(START_MARKER);
  };
  return {
    hasGit: true,
    hooksDir: toPosix(hooksDir),
    postCommit: hasBlock('post-commit'),
    postMerge: hasBlock('post-merge')
  };
}
