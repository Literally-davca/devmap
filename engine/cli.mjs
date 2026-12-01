#!/usr/bin/env node
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  createNodeFile,
  decideCollision,
  deleteNodeFile,
  initProject,
  migrateProject,
  runChecks,
  syncGraph,
  updateNodeFile
} from './graph.mjs';
import { getGitHookStatus, installGitHooks, removeGitHooks } from './hooks.mjs';
import { findProjectRoot } from './markdown.mjs';
import {
  queryBlueprint,
  queryContext,
  queryFind,
  queryHistory,
  queryImpact,
  queryStatus
} from './queries.mjs';
import { startServer } from './server.mjs';
import { getInstalledInfo, installOrUpdate } from './updater.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const BOOLEAN_FLAGS = new Set([
  'json',
  'full',
  'strict',
  'force',
  'check',
  'mcp',
  'guard',
  'dry-run',
  'no-browser',
  'migrate'
]);

const REPEATABLE_FLAGS = new Set(['verify']);

function setParsedFlag(flags, key, value) {
  if (REPEATABLE_FLAGS.has(key)) {
    if (!Array.isArray(flags[key])) flags[key] = [];
    if (value !== true) flags[key].push(value);
  } else {
    flags[key] = value;
  }
}

function parseArgs(argv) {
  const positionals = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith('--')) {
      const eqIdx = arg.indexOf('=');
      if (eqIdx !== -1) {
        setParsedFlag(flags, arg.slice(2, eqIdx), arg.slice(eqIdx + 1));
      } else {
        const key = arg.slice(2);
        const next = argv[i + 1];
        if (!BOOLEAN_FLAGS.has(key) && next !== undefined && !next.startsWith('--')) {
          setParsedFlag(flags, key, next);
          i++;
        } else {
          setParsedFlag(flags, key, true);
        }
      }
    } else {
      positionals.push(arg);
    }
  }
  return { positionals, flags };
}

function splitListFlag(val) {
  if (!val || val === true) return [];
  return String(val)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function splitVerifyFlag(val) {
  if (!val || val === true) return [];
  const rawList = Array.isArray(val) ? val : [val];
  const out = [];
  for (const entry of rawList) {
    if (!entry || entry === true) continue;
    for (const part of String(entry).split('||')) {
      const trimmed = part.trim();
      if (trimmed) out.push(trimmed);
    }
  }
  return out;
}

function resolveRoot(flags) {
  if (flags.root && typeof flags.root === 'string') {
    return path.resolve(flags.root);
  }
  const found = findProjectRoot(process.cwd());
  if (!found) {
    throw new Error('No .devmap/project.yaml found in current or parent directories. Run "devmap init".');
  }
  return found;
}

function openBrowser(url) {
  try {
    if (process.platform === 'win32') {
      spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' }).unref();
    } else if (process.platform === 'darwin') {
      spawn('open', [url], { detached: true, stdio: 'ignore' }).unref();
    } else {
      spawn('xdg-open', [url], { detached: true, stdio: 'ignore' }).unref();
    }
  } catch {
    // ignore browser spawn errors
  }
}

function printHelp() {
  console.log(`devmap - Token-saving architecture mind map, collision resolver & code graph

Commands:
  devmap init [--name N] [--exposure public|hybrid|private] [--source open-source|source-available|closed] [--license MIT] [--devmap-lang en|cs] [--langs en,cs] [--git commit|ignore]
  devmap status
  devmap blueprint [--repo alias]
  devmap context <id>
  devmap find <query> [--kind function|class|endpoint|table] [--limit 15]
  devmap impact <symbol-or-file-or-node>
  devmap history [query]
  devmap sync [--full]
  devmap check [--strict]
  devmap add <concept|design|module|feature|fix|collision> <id> --title "..." --summary "..." [--zone public|auth|internal] [--links a,b] [--refs f#s] [--verify "where"] [--affects a,b] [--severity blocker|warning] [--collision-type technical|security|architecture|product] [--options-json '[...]']
  devmap set-status <id> <status> [--note "..."] [--option A] [--custom "..."] [--refs f#s] [--implemented f#s] [--verify "where"]
  devmap delete <id>
  devmap hook <install|remove|status>
  devmap open [--port 4747] [--no-browser]
  devmap version
  devmap update [--check] [--migrate] [--repo owner/repo] [--install-dir dir] [--force] [--targets ...] [--mcp]
  devmap migrate [--dry-run]
Flags: --root <dir>  --json`);
}

async function main() {
  const { positionals, flags } = parseArgs(process.argv.slice(2));
  const cmd = positionals[0] || 'help';

  if (cmd === 'help' || cmd === '--help' || cmd === '-h') {
    printHelp();
    return;
  }

  if (cmd === 'version' || cmd === '--version' || cmd === '-v') {
    const info = getInstalledInfo();
    if (flags.json) {
      console.log(JSON.stringify(info, null, 2));
    } else {
      console.log(
        `devmap v${info.version} | home=${info.home} | repo=${info.repo || '(unset)'}${info.hasGit ? ` | branch=${info.gitBranch || '-'}${info.gitDirty ? ' (dirty)' : ''}` : ''}`
      );
    }
    return;
  }

  if (cmd === 'update') {
    const res = await installOrUpdate({
      repo: typeof flags.repo === 'string' ? flags.repo : undefined,
      installDir: typeof flags['install-dir'] === 'string' ? flags['install-dir'] : undefined,
      checkOnly: Boolean(flags.check),
      force: Boolean(flags.force),
      targets: typeof flags.targets === 'string' ? flags.targets : undefined,
      mcp: Boolean(flags.mcp)
    });

    let migration = null;
    const maybeProjectRoot = flags.root ? path.resolve(String(flags.root)) : findProjectRoot(process.cwd());
    if (flags.migrate && !flags.check && maybeProjectRoot) {
      const targetCli = path.join(res.installDir || path.resolve(__dirname, '..'), 'engine', 'cli.mjs');
      if (fs.existsSync(targetCli)) {
        const rawMig = execFileSync(
          process.execPath,
          [targetCli, 'migrate', '--root', maybeProjectRoot, '--json'],
          { encoding: 'utf8' }
        );
        migration = JSON.parse(rawMig);
      } else {
        migration = migrateProject(maybeProjectRoot, { dryRun: false }, __dirname);
      }
    }

    if (flags.json) {
      console.log(JSON.stringify({ ...res, migration }, null, 2));
      return;
    }
    if (res.action === 'check') {
      const stateStr = res.updateAvailable ? 'UPDATE AVAILABLE' : 'UP TO DATE';
      console.log(
        `${stateStr}: installed=${res.currentVersion || 'none'} latest=${res.latestVersion} (${res.repo})`
      );
      if (res.release?.notes) console.log(`Notes:\n${res.release.notes}`);
    } else if (res.action === 'up_to_date') {
      console.log(`DevMap is up to date (v${res.currentVersion}, ${res.repo}).`);
    } else if (res.action === 'installed') {
      console.log(`Installed DevMap v${res.version} from ${res.repo} -> ${res.installDir}`);
      if (res.installOut) console.log(`\n${res.installOut}`);
    } else if (res.action === 'updated') {
      console.log(`Updated DevMap v${res.fromVersion} -> v${res.toVersion} (${res.repo})`);
      if (res.release?.notes) console.log(`Notes:\n${res.release.notes}`);
      if (res.installOut) console.log(`\n${res.installOut}`);
      if (maybeProjectRoot && !migration) {
        console.log('Hint: Run "devmap migrate" to upgrade .devmap/ files in this project.');
      }
    }
    if (migration) {
      console.log(
        `Migrated .devmap/ (schema v${migration.schemaVersion}): ${migration.changedFiles.length} updated, ${migration.unchangedCount} unchanged${migration.backupDir ? `, backup=${migration.backupDir}` : ''}`
      );
    }
    return;
  }

  if (cmd === 'migrate') {
    const root = resolveRoot(flags);
    const res = migrateProject(root, { dryRun: Boolean(flags['dry-run']) }, __dirname);
    if (flags.json) {
      console.log(JSON.stringify(res, null, 2));
    } else {
      const prefix = res.dryRun ? 'DRY RUN (no files changed)' : `Migrated .devmap/ to schema v${res.schemaVersion}`;
      console.log(`${prefix}: ${res.changedFiles.length} changed, ${res.unchangedCount} unchanged`);
      for (const f of res.changedFiles) console.log(`- ${f}`);
      if (res.backupDir) console.log(`Backup saved in: ${res.backupDir}`);
    }
    return;
  }

  if (cmd === 'init') {
    const root = flags.root ? path.resolve(String(flags.root)) : process.cwd();
    const res = initProject(
      root,
      {
        name: flags.name,
        exposure: flags.exposure,
        profile: flags.profile,
        sourceVisibility: flags.source,
        license: flags.license,
        devmapLang: flags['devmap-lang'],
        languages: splitListFlag(flags.langs),
        gitPolicy: flags.git,
        force: Boolean(flags.force),
        full: Boolean(flags.full)
      },
      __dirname
    );
    if (flags.json) {
      console.log(JSON.stringify({ ok: true, root: res.projectRoot, stats: res.graph.stats }, null, 2));
    } else {
      console.log(
        `Initialized .devmap/ in ${res.projectRoot} (exposure=${res.graph.project.exposure}, source=${res.graph.project.source_visibility}/${res.graph.project.license}, lang=${res.graph.project.devmap_lang}, git=${res.graph.project.git_policy}, files=${res.graph.codeStats?.files ?? 0}, symbols=${res.graph.codeStats?.symbols ?? 0})`
      );
    }
    return;
  }

  const root = resolveRoot(flags);

  if (cmd === 'status') {
    const res = queryStatus(root);
    console.log(flags.json ? JSON.stringify(res.data, null, 2) : res.text);
    return;
  }

  if (cmd === 'blueprint') {
    const res = queryBlueprint(root, { repo: typeof flags.repo === 'string' ? flags.repo : undefined });
    console.log(flags.json ? JSON.stringify(res.data, null, 2) : res.text);
    return;
  }

  if (cmd === 'context') {
    const id = positionals[1];
    if (!id) throw new Error('Usage: devmap context <id>');
    const res = queryContext(root, id);
    console.log(flags.json ? JSON.stringify(res.data, null, 2) : res.text);
    return;
  }

  if (cmd === 'find') {
    const q = positionals.slice(1).join(' ');
    const res = queryFind(root, q, { kind: flags.kind, limit: flags.limit });
    console.log(flags.json ? JSON.stringify(res.data, null, 2) : res.text);
    return;
  }

  if (cmd === 'impact') {
    const target = positionals[1];
    if (!target) throw new Error('Usage: devmap impact <target>');
    const res = queryImpact(root, target);
    console.log(flags.json ? JSON.stringify(res.data, null, 2) : res.text);
    return;
  }

  if (cmd === 'history') {
    const q = positionals.slice(1).join(' ');
    const res = queryHistory(root, q);
    console.log(flags.json ? JSON.stringify(res.data, null, 2) : res.text);
    return;
  }

  if (cmd === 'sync') {
    const graph = syncGraph(root, { scan: true, full: Boolean(flags.full) });
    if (flags.json) {
      console.log(JSON.stringify({ ok: true, stats: graph.stats, codeStats: graph.codeStats }, null, 2));
    } else {
      console.log(
        `Synced .devmap/: ${graph.stats.totalNodes} nodes | code: ${graph.codeStats?.files ?? 0} files, ${graph.codeStats?.symbols ?? 0} symbols (cacheHits=${graph.codeStats?.cacheHits ?? 0})`
      );
    }
    return;
  }

  if (cmd === 'check') {
    const res = runChecks(root);
    if (flags.json) {
      console.log(JSON.stringify(res, null, 2));
    } else {
      console.log(`CHECK: ${res.errors} errors, ${res.warnings} warnings, ${res.infos} info`);
      for (const iss of res.issues) {
        console.log(`- [${iss.level.toUpperCase()} ${iss.code}] ${iss.message}`);
      }
    }
    if (flags.strict && !res.ok) process.exitCode = 1;
    return;
  }

  if (cmd === 'add') {
    const type = positionals[1];
    const id = positionals[2];
    if (!type || !id) throw new Error('Usage: devmap add <type> <id> --title "..." --summary "..."');
    let options;
    if (flags['options-json'] !== undefined && flags['options-json'] !== true) {
      let parsedOpts;
      try {
        parsedOpts = JSON.parse(String(flags['options-json']));
      } catch {
        throw new Error('Invalid JSON passed to --options-json');
      }
      if (!Array.isArray(parsedOpts)) {
        throw new Error('--options-json must be a JSON array of option objects');
      }
      options = parsedOpts;
    }
    const created = createNodeFile(root, {
      type,
      id,
      title: flags.title || id,
      summary: flags.summary || flags.title || id,
      status: flags.status,
      zone: flags.zone,
      links: splitListFlag(flags.links),
      code_refs: splitListFlag(flags.refs),
      implemented_in: splitListFlag(flags.implemented),
      verify_at: splitVerifyFlag(flags.verify),
      affects: splitListFlag(flags.affects),
      severity: flags.severity,
      collision_type: flags['collision-type'],
      options,
      guard: Boolean(flags.guard)
    });
    if (flags.json) {
      console.log(JSON.stringify(created.node, null, 2));
    } else {
      console.log(`Created ${created.node.type} "${created.node.id}" -> .devmap/${created.node.file}`);
    }
    return;
  }

  if (cmd === 'set-status') {
    const id = positionals[1];
    const status = positionals[2];
    if (!id) throw new Error('Usage: devmap set-status <id> <status> [--note "..."]');

    if (flags.option || flags.custom) {
      const updated = decideCollision(root, id, {
        chosen_option: flags.option,
        custom_solution: flags.custom
      });
      console.log(
        flags.json
          ? JSON.stringify(updated.node, null, 2)
          : `Updated collision "${id}" -> status=${updated.node.status}`
      );
      return;
    }

    if (!status) throw new Error('Usage: devmap set-status <id> <status>');
    const patch = { status };
    if (flags.note !== undefined) patch.note = String(flags.note);
    if (flags.refs !== undefined) patch.code_refs = splitListFlag(flags.refs);
    if (flags.implemented !== undefined) patch.implemented_in = splitListFlag(flags.implemented);
    if (flags.verify !== undefined) patch.verify_at = splitVerifyFlag(flags.verify);
    if (flags.i18n !== undefined) patch.i18n_checked = flags.i18n !== 'false';

    const updated = updateNodeFile(root, id, patch);
    if (flags.json) {
      console.log(JSON.stringify(updated.node, null, 2));
    } else {
      console.log(`Updated "${id}" -> status=${updated.node.status}`);
    }
    return;
  }

  if (cmd === 'delete') {
    const id = positionals[1];
    if (!id) throw new Error('Usage: devmap delete <id>');
    const res = deleteNodeFile(root, id);
    if (flags.json) {
      console.log(JSON.stringify({ ok: true, deleted: res.deleted, trashPath: res.trashPath }, null, 2));
    } else {
      console.log(`Deleted "${res.deleted}" -> moved to ${res.trashPath}`);
    }
    return;
  }

  if (cmd === 'hook') {
    const action = positionals[1] || 'status';
    if (action === 'install') {
      const res = installGitHooks(root, __dirname);
      console.log(
        flags.json
          ? JSON.stringify({ ok: true, ...res }, null, 2)
          : `Installed Git hooks (${res.installed.join(', ')}) in ${res.hooksDir}`
      );
    } else if (action === 'remove') {
      const res = removeGitHooks(root);
      console.log(
        flags.json
          ? JSON.stringify({ ok: true, ...res }, null, 2)
          : `Removed DevMap Git hooks (${res.removed.join(', ') || 'none'})`
      );
    } else if (action === 'status') {
      const res = getGitHookStatus(root);
      console.log(
        flags.json
          ? JSON.stringify(res, null, 2)
          : `HOOKS: hasGit=${res.hasGit} post-commit=${res.postCommit} post-merge=${res.postMerge}`
      );
    } else {
      throw new Error('Usage: devmap hook <install|remove|status>');
    }
    return;
  }

  if (cmd === 'open') {
    const port = flags.port ? Number(flags.port) : 4747;
    const srv = await startServer(root, { port });
    console.log(`DevMap UI running at ${srv.url} (project: ${root})`);
    if (!flags['no-browser']) {
      openBrowser(srv.url);
    }
    return;
  }

  throw new Error(`Unknown command "${cmd}". Run "devmap help".`);
}

main().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
