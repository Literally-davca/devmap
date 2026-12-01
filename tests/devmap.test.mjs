import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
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
} from '../engine/graph.mjs';
import { getGitHookStatus, installGitHooks, removeGitHooks } from '../engine/hooks.mjs';
import {
  parseFrontmatter,
  stringifyFrontmatter,
  validateNodeId
} from '../engine/markdown.mjs';
import { queryBlueprint, queryContext, queryFind, queryHistory, queryImpact, queryStatus } from '../engine/queries.mjs';
import { scanCodebase } from '../engine/scanner.mjs';
import { startServer } from '../engine/server.mjs';
import {
  compareSemver,
  fetchLatestRelease,
  installOrUpdate,
  normalizeRepoSpec
} from '../engine/updater.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const CLI_PATH = path.join(REPO_ROOT, 'engine', 'cli.mjs');
const MCP_PATH = path.join(REPO_ROOT, 'engine', 'mcp-server.mjs');

function makeTempDir(prefix = 'devmap-test-') {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

test('markdown frontmatter round-trip with Czech UTF-8 and collision options', () => {
  const input = {
    id: 'col-auth-boundary',
    type: 'collision',
    title: 'Kolize: veřejný endpoint volá interní účetnictví',
    summary: 'Příliš přímé napojení mezi public a internal vrstvou.',
    status: 'open',
    zone: 'public',
    severity: 'blocker',
    collision_type: 'security',
    affects: ['feat-checkout', 'mod-billing'],
    options: [
      {
        id: 'A',
        label: 'Přidat validační bránu s auth tokenem',
        summary: 'Oddělí public vstup přes guard: true middleware.',
        pros: ['Bezpečné', 'Jasná hranice'],
        cons: ['Nutná drobná úprava'],
        recommended: true
      },
      {
        id: 'B',
        label: 'Asynchronní fronta bez přímého volání',
        summary: 'Public endpoint jen zapíše událost.',
        pros: ['Odolné proti špičkám'],
        cons: ['Složitější stav'],
        recommended: false
      }
    ]
  };
  const body = '## Detaily\nČeská diakritika: Příliš žluťoučký kůň úpěl ďábelské ódy.\n';
  const serialized = stringifyFrontmatter(input, body);
  const parsed = parseFrontmatter(serialized);

  assert.equal(parsed.data.id, input.id);
  assert.equal(parsed.data.title, input.title);
  assert.equal(parsed.data.options.length, 2);
  assert.equal(parsed.data.options[0].recommended, true);
  assert.deepEqual(parsed.data.options[0].pros, ['Bezpečné', 'Jasná hranice']);
  assert.ok(parsed.body.includes('Příliš žluťoučký kůň'));

  assert.throws(() => validateNodeId('../secret'), /Invalid node id/);
  assert.throws(() => validateNodeId('bad id'), /Invalid node id/);
  assert.equal(validateNodeId('feat-ok_1'), 'feat-ok_1');
});

test('incremental code scanner parses TS, Astro, SQL, Python, Go and call graph', () => {
  const dir = makeTempDir();
  try {
    fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'db'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'py'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'go'), { recursive: true });

    fs.writeFileSync(
      path.join(dir, 'src', 'db.ts'),
      `export function fetchSecretUser(id: string) {\n  return { id };\n}\n`,
      'utf8'
    );
    fs.writeFileSync(
      path.join(dir, 'src', 'api.ts'),
      `import { fetchSecretUser } from './db';\n\nexport const handleLogin = async (req: any): Promise<any> => {\n  return fetchSecretUser(req.id);\n};\n\napp.post('/login', (req, res) => {\n  return handleLogin(req);\n});\n`,
      'utf8'
    );
    fs.writeFileSync(
      path.join(dir, 'src', 'Page.astro'),
      `---\nimport { handleLogin } from './api';\nconst title = 'Hi';\n---\n<h1>{title}</h1>\n<script>\nfunction initClient() {\n  console.log('ready');\n}\n</script>\n`,
      'utf8'
    );
    fs.writeFileSync(
      path.join(dir, 'db', 'schema.sql'),
      `CREATE TABLE users (\n  id uuid PRIMARY KEY\n);\n\nCREATE FUNCTION get_user(uid uuid) RETURNS void AS $$\nBEGIN\n  PERFORM * FROM users WHERE id = uid;\nEND;\n$$ LANGUAGE plpgsql;\n`,
      'utf8'
    );
    fs.writeFileSync(
      path.join(dir, 'py', 'worker.py'),
      `@app.get('/health')\ndef health_check():\n    return {'ok': True}\n\nclass JobRunner:\n    def run(self):\n        return True\n`,
      'utf8'
    );
    fs.writeFileSync(
      path.join(dir, 'go', 'main.go'),
      `package main\n\nfunc ServeTraffic() {\n\tprintln("ok")\n}\n`,
      'utf8'
    );

    fs.mkdirSync(path.join(dir, '.devmap'), { recursive: true });
    const cg1 = scanCodebase(dir);
    assert.ok(cg1.symbols['src/db.ts#fetchSecretUser']);
    assert.ok(cg1.symbols['src/api.ts#handleLogin']);
    assert.ok(cg1.symbols['src/api.ts#POST /login']);
    assert.equal(cg1.symbols['src/api.ts#POST /login'].kind, 'endpoint');
    assert.ok(cg1.symbols['src/api.ts#handleLogin'].calls.includes('src/db.ts#fetchSecretUser'));
    assert.ok(cg1.symbols['src/db.ts#fetchSecretUser'].calledBy.includes('src/api.ts#handleLogin'));
    assert.ok(cg1.symbols['src/Page.astro#initClient']);
    assert.equal(cg1.symbols['db/schema.sql#users'].kind, 'table');
    assert.equal(cg1.symbols['db/schema.sql#get_user'].kind, 'function');
    assert.equal(cg1.symbols['py/worker.py#GET /health'].kind, 'endpoint');
    assert.ok(cg1.symbols['go/main.go#ServeTraffic']);

    // Incremental second scan should hit cache for all 6 files
    const cg2 = scanCodebase(dir);
    assert.equal(cg2.stats.cacheHits, 6);
    assert.equal(cg2.stats.parsedCount, 0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('graph checks catch blocker locks, public->internal zone leaks, broken refs, and archive done fixes', () => {
  const dir = makeTempDir();
  try {
    fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
    fs.writeFileSync(
      path.join(dir, 'src', 'internal.ts'),
      `export function readSecrets() {\n  return 'secret';\n}\n`,
      'utf8'
    );
    fs.writeFileSync(
      path.join(dir, 'src', 'publicApi.ts'),
      `import { readSecrets } from './internal';\nexport function publicEndpoint() {\n  return readSecrets();\n}\n`,
      'utf8'
    );

    initProject(dir, { name: 'SecApp', profile: 'hybrid', languages: ['cs', 'en'] }, path.join(REPO_ROOT, 'engine'));

    // Public .gitignore auto-update check for hybrid default
    assert.ok(fs.readFileSync(path.join(dir, '.gitignore'), 'utf8').includes('.devmap/'));

    createNodeFile(dir, {
      type: 'module',
      id: 'mod-internal',
      title: 'Interní jádro',
      summary: 'Interní databázové operace.',
      zone: 'internal',
      code_refs: ['src/internal.ts#readSecrets']
    });

    createNodeFile(dir, {
      type: 'feature',
      id: 'feat-public-feed',
      title: 'Veřejný feed',
      summary: 'Zobrazuje data bez loginu.',
      status: 'in_progress',
      zone: 'public',
      links: ['mod-internal'],
      code_refs: ['src/publicApi.ts#publicEndpoint', 'src/missing.ts#nope']
    });

    createNodeFile(dir, {
      type: 'collision',
      id: 'col-feed-leak',
      title: 'Veřejný feed sahá do interního jádra',
      summary: 'Blokující bezpečnostní kolize.',
      severity: 'blocker',
      collision_type: 'security',
      affects: ['feat-public-feed'],
      options: [
        { id: 'A', label: 'Whitelist DTO', summary: 'Přidat guard', recommended: true }
      ]
    });

    createNodeFile(dir, {
      type: 'fix',
      id: 'fix-old-bug',
      title: 'Opravený starý bug',
      summary: 'Vyřešená oprava.',
      status: 'done',
      done_note: 'Ověřeno na produkci'
    });

    createNodeFile(dir, {
      type: 'feature',
      id: 'feat-ui-card',
      title: 'Karta přehledu',
      summary: 'Funguje, ale chce doladit layout.',
      status: 'functional_ok',
      polish_note: 'Zvětšit padding na mobilu'
    });

    const checks = runChecks(dir);
    assert.equal(checks.ok, false);
    const codes = checks.issues.map((i) => i.code);
    assert.ok(codes.includes('BLOCKER_LOCK'));
    assert.ok(codes.includes('ZONE_VIOLATION'));
    assert.ok(codes.includes('ZONE_CODE_VIOLATION'));
    assert.ok(codes.includes('BROKEN_CODE_REF'));
    assert.ok(codes.includes('I18N_UNCHECKED'));

    const graph = syncGraph(dir);
    const archivedFix = graph.nodes.find((n) => n.id === 'fix-old-bug');
    assert.equal(archivedFix.archived, true);

    const statusRes = queryStatus(dir);
    assert.ok(statusRes.text.length < 2500);
    assert.ok(!statusRes.text.includes('fix-old-bug')); // archived fix hidden from active status
    assert.ok(statusRes.text.includes('FUNCTIONAL_OK'));
    assert.ok(statusRes.text.includes('Zvětšit padding na mobilu'));

    const hist = queryHistory(dir, 'Ověřeno');
    assert.equal(hist.data.length, 1);

    const imp = queryImpact(dir, 'src/internal.ts#readSecrets');
    assert.ok(imp.data.touchedSymbols.includes('src/publicApi.ts#publicEndpoint'));
    assert.ok(imp.text.includes('ALERT: Crosses public <-> internal zone boundary!'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('CLI commands work end-to-end with compact output', () => {
  const dir = makeTempDir();
  try {
    fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
    fs.writeFileSync(
      path.join(dir, 'src', 'calc.ts'),
      `export function sumTotal(a: number, b: number) {\n  return a + b;\n}\n`,
      'utf8'
    );

    const initOut = execFileSync('node', [CLI_PATH, 'init', '--name', 'CliProj', '--profile', 'private', '--root', dir], {
      encoding: 'utf8'
    });
    assert.ok(initOut.includes('Initialized .devmap/'));

    execFileSync(
      'node',
      [
        CLI_PATH,
        'add',
        'feature',
        'feat-sum',
        '--title',
        'Součet košíku',
        '--summary',
        'Sečte položky v košíku',
        '--refs',
        'src/calc.ts#sumTotal',
        '--root',
        dir
      ],
      { encoding: 'utf8' }
    );

    execFileSync(
      'node',
      [CLI_PATH, 'set-status', 'feat-sum', 'done', '--note', 'Testy prošly', '--root', dir],
      { encoding: 'utf8' }
    );

    const ctxOut = execFileSync('node', [CLI_PATH, 'context', 'feat-sum', '--root', dir], {
      encoding: 'utf8'
    });
    assert.ok(ctxOut.includes('src/calc.ts:1-3'));
    assert.ok(ctxOut.includes('DONE_NOTE: Testy prošly'));

    const findOut = execFileSync('node', [CLI_PATH, 'find', 'sumTotal', '--root', dir], {
      encoding: 'utf8'
    });
    assert.ok(findOut.includes('src/calc.ts:1-3'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('HTTP server API reads, creates, edits, decides collisions, and rejects traversal', async () => {
  const dir = makeTempDir();
  let srv;
  try {
    initProject(dir, { name: 'SrvProj', profile: 'hybrid' }, path.join(REPO_ROOT, 'engine'));
    createNodeFile(dir, {
      type: 'collision',
      id: 'col-one',
      title: 'Test kolize',
      summary: 'Rozhodni variantu.',
      options: [{ id: 'A', label: 'Varianta A', summary: 'Doporučená', recommended: true }]
    });

    srv = await startServer(dir, { port: 0 });
    const stateRes = await fetch(`${srv.url}/api/state`);
    assert.equal(stateRes.status, 200);
    const stateJson = await stateRes.json();
    assert.equal(stateJson.project.name, 'SrvProj');

    // Create node via UI API
    const postRes = await fetch(`${srv.url}/api/node`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'feature',
        id: 'feat-ui-added',
        title: 'Ručně přidaný nápad',
        summary: 'Přidáno z prohlížeče'
      })
    });
    assert.equal(postRes.status, 201);
    assert.ok(fs.existsSync(path.join(dir, '.devmap', 'features', 'feat-ui-added.md')));

    // Submit custom solution to collision
    const decRes = await fetch(`${srv.url}/api/collision/col-one/decide`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ custom_solution: 'Použít Redis cache s TTL 60s' })
    });
    assert.equal(decRes.status, 200);
    const decJson = await decRes.json();
    assert.equal(decJson.node.status, 'custom_proposal');

    // Update node to functional_ok with note
    const putRes = await fetch(`${srv.url}/api/node/feat-ui-added`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'functional_ok', note: 'Zmenšit nadpis' })
    });
    assert.equal(putRes.status, 200);
    const putJson = await putRes.json();
    assert.equal(putJson.node.status, 'functional_ok');
    assert.equal(putJson.node.polish_note, 'Zmenšit nadpis');

    // Path traversal / invalid ID check
    const badRes = await fetch(`${srv.url}/api/node/..%2Fsecret`);
    assert.equal(badRes.status, 400);
  } finally {
    if (srv) await srv.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('MCP stdio server responds to initialize, tools/list, and tools/call', async () => {
  const dir = makeTempDir();
  try {
    initProject(dir, { name: 'McpProj', profile: 'private' }, path.join(REPO_ROOT, 'engine'));

    const child = spawn('node', [MCP_PATH], { stdio: ['pipe', 'pipe', 'pipe'] });
    const responses = [];
    let outBuf = '';

    child.stdout.on('data', (chunk) => {
      outBuf += chunk.toString('utf8');
      const lines = outBuf.split('\n');
      outBuf = lines.pop() || '';
      for (const l of lines) {
        if (l.trim()) responses.push(JSON.parse(l));
      }
    });

    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} }) + '\n');
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} }) + '\n');
    child.stdin.write(
      JSON.stringify({
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: { name: 'devmap_status', arguments: { root: dir } }
      }) + '\n'
    );

    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('MCP timeout')), 4000);
      const check = setInterval(() => {
        if (responses.length >= 3) {
          clearTimeout(timer);
          clearInterval(check);
          resolve();
        }
      }, 30);
    });

    child.kill();

    assert.equal(responses[0].result.serverInfo.name, 'devmap');
    assert.ok(responses[1].result.tools.some((t) => t.name === 'devmap_status'));
    assert.ok(responses[2].result.content[0].text.includes('PROJECT: McpProj'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('updater compareSemver and normalizeRepoSpec validate inputs', () => {
  assert.equal(compareSemver('0.1.0', '0.2.0'), -1);
  assert.equal(compareSemver('v1.2.3', '1.2.3'), 0);
  assert.equal(compareSemver('1.0.0', '1.0.0-beta.1'), 1);
  assert.equal(compareSemver('2.0.0', '1.9.9'), 1);

  assert.equal(normalizeRepoSpec('acme/devmap').slug, 'acme/devmap');
  assert.equal(normalizeRepoSpec('https://github.com/acme/devmap.git').httpsUrl, 'https://github.com/acme/devmap.git');
  assert.equal(normalizeRepoSpec('git@github.com:acme/devmap.git').slug, 'acme/devmap');
  assert.throws(() => normalizeRepoSpec('../evil/repo'), /Invalid GitHub repository/);
  assert.throws(() => normalizeRepoSpec('not-a-slug'), /Invalid GitHub repository/);
});

test('updater fetchLatestRelease supports release 200 and tag/branch 404 fallbacks', async () => {
  let mode = 'release';
  const srv = http.createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json');
    if (req.url.endsWith('/releases/latest')) {
      if (mode === 'release') {
        res.writeHead(200);
        res.end(JSON.stringify({ tag_name: 'v0.3.0', body: 'Added feature X', html_url: 'https://github.com/acme/devmap/releases/v0.3.0' }));
        return;
      }
      res.writeHead(404);
      res.end('{}');
      return;
    }
    if (req.url.includes('/tags')) {
      res.writeHead(200);
      if (mode === 'tag') {
        res.end(JSON.stringify([{ name: 'v0.2.5' }]));
        return;
      }
      res.end('[]');
      return;
    }
    if (req.url.endsWith('/contents/package.json')) {
      res.writeHead(200);
      const content = Buffer.from(JSON.stringify({ version: '0.4.0' }), 'utf8').toString('base64');
      res.end(JSON.stringify({ content }));
      return;
    }
    res.writeHead(404);
    res.end('{}');
  });

  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const apiBase = `http://127.0.0.1:${srv.address().port}`;
  try {
    const r1 = await fetchLatestRelease('acme/devmap', { apiBase });
    assert.equal(r1.source, 'release');
    assert.equal(r1.version, '0.3.0');

    mode = 'tag';
    const r2 = await fetchLatestRelease('acme/devmap', { apiBase });
    assert.equal(r2.source, 'tag');
    assert.equal(r2.version, '0.2.5');

    mode = 'branch';
    const r3 = await fetchLatestRelease('acme/devmap', { apiBase });
    assert.equal(r3.source, 'branch');
    assert.equal(r3.version, '0.4.0');
  } finally {
    await new Promise((r) => srv.close(r));
  }
});

test('updater installOrUpdate clones, detects dirty trees, and upgrades across Git release tags', async () => {
  const root = makeTempDir('devmap-upd-');
  const bareRepo = path.join(root, 'remote.git');
  const workRepo = path.join(root, 'work');
  const fakeHome = path.join(root, 'home');
  const installDir = path.join(fakeHome, '.devmap', 'src');
  let latestTag = 'v0.1.0';

  const srv = http.createServer((req, res) => {
    if (req.url.endsWith('/releases/latest')) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ tag_name: latestTag, body: `Release ${latestTag}` }));
      return;
    }
    res.writeHead(404);
    res.end('{}');
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const apiBase = `http://127.0.0.1:${srv.address().port}`;

  try {
    execFileSync('git', ['init', '--bare', bareRepo], { stdio: 'ignore' });
    execFileSync('git', ['clone', bareRepo, workRepo], { stdio: 'ignore' });
    execFileSync('git', ['-C', workRepo, 'config', 'user.email', 'test@example.com']);
    execFileSync('git', ['-C', workRepo, 'config', 'user.name', 'Tester']);

    fs.mkdirSync(path.join(workRepo, 'engine'), { recursive: true });
    fs.writeFileSync(path.join(workRepo, 'engine', 'cli.mjs'), '// v0.1.0\n', 'utf8');
    fs.writeFileSync(path.join(workRepo, 'package.json'), JSON.stringify({ name: 'devmap', version: '0.1.0' }), 'utf8');
    execFileSync('git', ['-C', workRepo, 'add', '.']);
    execFileSync('git', ['-C', workRepo, 'commit', '-m', 'v0.1.0'], { stdio: 'ignore' });
    execFileSync('git', ['-C', workRepo, 'tag', 'v0.1.0']);
    execFileSync('git', ['-C', workRepo, 'push', 'origin', 'HEAD', '--tags'], { stdio: 'ignore' });

    // 1. Fresh install
    const res1 = await installOrUpdate({
      repo: 'acme/devmap',
      installDir,
      homeDir: fakeHome,
      apiBase,
      gitUrlOverride: bareRepo,
      skipInstallScript: true
    });
    assert.equal(res1.action, 'installed');
    assert.equal(res1.version, '0.1.0');

    // 2. Up to date check
    const res2 = await installOrUpdate({
      repo: 'acme/devmap',
      installDir,
      homeDir: fakeHome,
      apiBase,
      skipInstallScript: true
    });
    assert.equal(res2.action, 'up_to_date');

    // Publish v0.2.0 to remote
    fs.writeFileSync(path.join(workRepo, 'package.json'), JSON.stringify({ name: 'devmap', version: '0.2.0' }), 'utf8');
    execFileSync('git', ['-C', workRepo, 'add', '.']);
    execFileSync('git', ['-C', workRepo, 'commit', '-m', 'v0.2.0'], { stdio: 'ignore' });
    execFileSync('git', ['-C', workRepo, 'tag', 'v0.2.0']);
    execFileSync('git', ['-C', workRepo, 'push', 'origin', 'HEAD', '--tags'], { stdio: 'ignore' });
    latestTag = 'v0.2.0';

    // 3. Check-only detects update
    const chk = await installOrUpdate({
      repo: 'acme/devmap',
      installDir,
      homeDir: fakeHome,
      apiBase,
      checkOnly: true
    });
    assert.equal(chk.action, 'check');
    assert.equal(chk.updateAvailable, true);
    assert.equal(chk.latestVersion, '0.2.0');

    // 4. Dirty tree protection
    fs.writeFileSync(path.join(installDir, 'local-edit.txt'), 'dirty', 'utf8');
    await assert.rejects(
      () =>
        installOrUpdate({
          repo: 'acme/devmap',
          installDir,
          homeDir: fakeHome,
          apiBase,
          skipInstallScript: true
        }),
      /Dirty working tree/
    );
    fs.unlinkSync(path.join(installDir, 'local-edit.txt'));

    // 5. Clean update to v0.2.0
    const upd = await installOrUpdate({
      repo: 'acme/devmap',
      installDir,
      homeDir: fakeHome,
      apiBase,
      skipInstallScript: true
    });
    assert.equal(upd.action, 'updated');
    assert.equal(upd.fromVersion, '0.1.0');
    assert.equal(upd.toVersion, '0.2.0');
  } finally {
    await new Promise((r) => srv.close(r));
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('exposure, source_visibility, license, devmap_lang defaults and OPEN_SOURCE_GITIGNORE check', () => {
  const dir = makeTempDir('devmap-exp-');
  try {
    const res = initProject(
      dir,
      {
        name: 'OssApp',
        exposure: 'public',
        sourceVisibility: 'open-source',
        license: 'Apache-2.0',
        languages: ['en']
      },
      path.join(REPO_ROOT, 'engine')
    );
    assert.equal(res.graph.project.exposure, 'public');
    assert.equal(res.graph.project.source_visibility, 'open-source');
    assert.equal(res.graph.project.license, 'Apache-2.0');
    assert.equal(res.graph.project.devmap_lang, 'en');

    const statusOut = queryStatus(dir).text;
    assert.ok(statusOut.includes('exposure=public'));
    assert.ok(statusOut.includes('source=open-source(Apache-2.0)'));
    assert.ok(statusOut.includes('lang=en'));

    // Remove .devmap/ from .gitignore to trigger OPEN_SOURCE_GITIGNORE warning
    fs.writeFileSync(path.join(dir, '.gitignore'), 'node_modules/\n', 'utf8');
    const chk = runChecks(dir);
    assert.ok(chk.issues.some((i) => i.code === 'OPEN_SOURCE_GITIGNORE'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('queryBlueprint, CLI blueprint, and MCP devmap_blueprint summarize buckets and external repos', async () => {
  const root = makeTempDir('devmap-bp-');
  const mainDir = path.join(root, 'main');
  const extDir = path.join(root, 'worker');
  try {
    fs.mkdirSync(path.join(mainDir, 'src', 'auth'), { recursive: true });
    fs.mkdirSync(path.join(extDir, 'src'), { recursive: true });
    fs.writeFileSync(
      path.join(mainDir, 'src', 'auth', 'login.ts'),
      `export function loginUser(u: string) {\n  return u;\n}\napp.post('/auth/login', () => loginUser('x'));\n`,
      'utf8'
    );
    fs.writeFileSync(
      path.join(extDir, 'src', 'jobs.ts'),
      `export function enqueueJob(name: string) {\n  return name;\n}\n`,
      'utf8'
    );

    initProject(mainDir, { name: 'BpApp', exposure: 'hybrid' }, path.join(REPO_ROOT, 'engine'));
    const yamlPath = path.join(mainDir, '.devmap', 'project.yaml');
    const rawYaml = fs.readFileSync(yamlPath, 'utf8');
    fs.writeFileSync(
      yamlPath,
      rawYaml.replace('external_repos: []', `external_repos:\n  - alias: worker\n    path: ../worker`),
      'utf8'
    );
    syncGraph(mainDir, { scan: true, full: true });

    const bpAll = queryBlueprint(mainDir);
    assert.ok(bpAll.text.includes('src/auth'));
    assert.ok(bpAll.text.includes('@worker/src'));
    assert.ok(bpAll.text.includes('POST /auth/login'));

    const cliBp = execFileSync('node', [CLI_PATH, 'blueprint', '--repo', 'worker', '--root', mainDir], {
      encoding: 'utf8'
    });
    assert.ok(cliBp.includes('@worker/src'));
    assert.ok(!cliBp.includes('POST /auth/login'));

    // MCP devmap_blueprint
    const child = spawn('node', [MCP_PATH], { stdio: ['pipe', 'pipe', 'pipe'] });
    const responses = [];
    let outBuf = '';
    child.stdout.on('data', (chunk) => {
      outBuf += chunk.toString('utf8');
      const lines = outBuf.split('\n');
      outBuf = lines.pop() || '';
      for (const l of lines) if (l.trim()) responses.push(JSON.parse(l));
    });
    child.stdin.write(
      JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: { name: 'devmap_blueprint', arguments: { root: mainDir } }
      }) + '\n'
    );
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('MCP blueprint timeout')), 4000);
      const check = setInterval(() => {
        if (responses.length >= 1) {
          clearTimeout(timer);
          clearInterval(check);
          resolve();
        }
      }, 25);
    });
    child.kill();
    assert.ok(responses[0].result.content[0].text.includes('BLUEPRINT: BpApp'));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('migrateProject losslessly upgrades v0.1 .devmap/, creates backup, preserves notes/body, and is idempotent', () => {
  const dir = makeTempDir('devmap-mig-');
  try {
    fs.mkdirSync(path.join(dir, '.devmap', 'features'), { recursive: true });
    fs.writeFileSync(
      path.join(dir, '.devmap', 'project.yaml'),
      `name: LegacyApp\nprofile: public\nlanguages:\n  - cs\n  - en\ncustom_flag: keep-me\n`,
      'utf8'
    );
    const oldFeatPath = path.join(dir, '.devmap', 'features', 'feat-legacy.md');
    fs.writeFileSync(
      oldFeatPath,
      `---\nid: feat-legacy\ntitle: "Stará funkce"\nstatus: done\ndone_note: "Ověřeno zákazníkem"\ncustom_owner: david\n---\n\n## Cíle\nZachovat celý český text beze ztráty.\n`,
      'utf8'
    );

    // 1. Dry run leaves disk untouched
    const dry = migrateProject(dir, { dryRun: true }, path.join(REPO_ROOT, 'engine'));
    assert.equal(dry.dryRun, true);
    assert.ok(dry.changedFiles.includes('project.yaml'));
    assert.ok(dry.changedFiles.includes('features/feat-legacy.md'));
    assert.equal(dry.backupDir, null);
    assert.ok(fs.readFileSync(path.join(dir, '.devmap', 'project.yaml'), 'utf8').includes('profile: public'));

    // 2. Real migration via CLI
    const cliMig = execFileSync('node', [CLI_PATH, 'migrate', '--root', dir], { encoding: 'utf8' });
    assert.ok(cliMig.includes('Migrated .devmap/ to schema v2'));

    const newYaml = fs.readFileSync(path.join(dir, '.devmap', 'project.yaml'), 'utf8');
    assert.ok(newYaml.includes('schema_version: 2'));
    assert.ok(newYaml.includes('exposure: public'));
    assert.ok(newYaml.includes('source_visibility: open-source'));
    assert.ok(newYaml.includes('devmap_lang: en'));
    assert.ok(newYaml.includes('custom_flag: keep-me'));
    assert.ok(!newYaml.includes('profile:'));

    const migratedFeat = parseFrontmatter(fs.readFileSync(oldFeatPath, 'utf8'));
    assert.equal(migratedFeat.data.done_note, 'Ověřeno zákazníkem');
    assert.equal(migratedFeat.data.custom_owner, 'david');
    assert.equal(migratedFeat.data.zone, 'public');
    assert.ok(migratedFeat.body.includes('Zachovat celý český text beze ztráty.'));

    // Backup exists + .gitignore inside .backups
    const backupsDir = path.join(dir, '.devmap', '.backups');
    assert.ok(fs.existsSync(path.join(backupsDir, '.gitignore')));
    const stampDirs = fs.readdirSync(backupsDir).filter((x) => x !== '.gitignore');
    assert.equal(stampDirs.length, 1);
    assert.ok(fs.existsSync(path.join(backupsDir, stampDirs[0], 'project.yaml')));
    assert.ok(fs.existsSync(path.join(backupsDir, stampDirs[0], 'features', 'feat-legacy.md')));

    // 3. Second migrate is a 0-change no-op
    const second = migrateProject(dir, {}, path.join(REPO_ROOT, 'engine'));
    assert.equal(second.changedFiles.length, 0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('UI assets default to English and expose 6 views, touchpad mode, collapsible rail, and closable detail', () => {
  const html = fs.readFileSync(path.join(REPO_ROOT, 'engine', 'ui', 'index.html'), 'utf8');
  const js = fs.readFileSync(path.join(REPO_ROOT, 'engine', 'ui', 'app.js'), 'utf8');

  assert.ok(html.includes('<html lang="en"'));
  for (const v of ['tree-h', 'tree-v', 'radial', 'zones', 'kanban', 'graphify']) {
    assert.ok(html.includes(`data-view="${v}"`), `Missing view button ${v}`);
  }
  assert.ok(html.includes('id="sidebarRail"'));
  assert.ok(html.includes('id="btnInputMode"'));
  assert.ok(html.includes('id="progressPopover"'));
  assert.ok(html.includes('detail-closed'));
  assert.ok(js.includes('function fitToView()'));
  assert.ok(js.includes("inputMode === 'mouse'"));
  assert.ok(html.includes('id="docModal"'));
  assert.ok(js.includes('function renderMarkdown('));
  assert.ok(js.includes('function markdownToPlainText('));
  assert.ok(js.includes('function openFullscreenDoc('));
  assert.ok(js.includes('(javascript|data|vbscript):'));
  assert.ok(html.includes('id="cmdModal"'));
  assert.ok(html.includes('id="codeSliceModal"'));
  assert.ok(js.includes('function buildAgentPrompt('));
  assert.ok(js.includes('function openCodeSlice('));
  assert.ok(js.includes('function openCmdPalette('));
  assert.ok(js.includes("method: 'DELETE'"));

  // Regression guard: unified bucketOf(), Kanban excludes concept/design/module, separates idea and planned into own columns
  const bucketSlice = js.slice(js.indexOf('function bucketOf('), js.indexOf('function renderHeader()'));
  assert.ok(bucketSlice.includes("return 'idea'"));
  assert.ok(bucketSlice.includes("return 'planned'"));
  assert.ok(bucketSlice.includes("return 'blocked'"));
  assert.ok(bucketSlice.includes("node.status === 'dismissed'"));

  const kanbanSlice = js.slice(js.indexOf('function renderKanban()'), js.indexOf('function renderGraphify()'));
  assert.ok(kanbanSlice.includes("n.type === 'feature' || n.type === 'fix' || n.type === 'collision'"));
  assert.ok(!kanbanSlice.includes("n.status === 'active'"));
  assert.ok(kanbanSlice.includes('bucketOf(n) === col.key'));
  assert.ok(kanbanSlice.includes('prevColScrolls'));
  assert.ok(kanbanSlice.includes('data-col-key') || kanbanSlice.includes('colKey'));
  assert.ok(js.includes('function updateKanbanSelection('));
  assert.ok(js.includes('prevBoardScrollLeft'));

  const queriesSrc = fs.readFileSync(path.join(REPO_ROOT, 'engine', 'queries.mjs'), 'utf8');
  assert.ok(queriesSrc.includes('PLANNED ('));
  assert.ok(queriesSrc.includes('IDEAS ('));
  assert.ok(queriesSrc.includes('BLOCKED:'));

  // Regression guard: stage-aware action buttons, open-blocker-only approve lock, separate formDirty/actionDirty, draftMeta, addStatusWrap, error toasts
  const reviewSlice = js.slice(js.indexOf('function renderReviewBoxHtml('), js.indexOf('function renderCodeRefsBoxHtml('));
  assert.ok(reviewSlice.includes('btn-design-idea-prompt'));
  assert.ok(reviewSlice.includes('data-next-status="planned"'));
  assert.ok(reviewSlice.includes('data-next-status="approved"'));
  assert.ok(reviewSlice.includes('blockingCollisions'));
  assert.ok(reviewSlice.includes('data-next-status="done"'));
  assert.ok(reviewSlice.includes('state.draftReviewNote'));

  const handlersSlice = js.slice(js.indexOf('function wireNodeActionHandlers('), js.indexOf('function openFullscreenDoc('));
  assert.ok(handlersSlice.includes('.btn-design-idea-prompt'));
  assert.ok(handlersSlice.includes('buildFeatureDesignPrompt'));
  assert.ok(handlersSlice.includes('state.formDirty && !guardDirty()'));
  assert.ok(handlersSlice.includes('state.actionDirty'));
  assert.ok(handlersSlice.includes('showToast(err.message)'));

  assert.ok(html.includes('id="addStatusWrap"'));
  assert.ok(js.includes('function captureVisibleDrafts('));
  assert.ok(js.includes('state.draftMeta'));
  assert.ok(js.includes('function renderLinkedNodesBoxHtml('));
  assert.ok(js.includes('function renderVerifyAtBoxHtml('));
  assert.ok(js.includes('chip-node'));
  assert.ok(js.includes('md-inline-node'));
  assert.ok(js.includes('md-table-wrap'));

  const css = fs.readFileSync(path.join(REPO_ROOT, 'engine', 'ui', 'styles.css'), 'utf8');
  assert.ok(css.includes('overflow-wrap: anywhere'));
  assert.ok(css.includes('min-width: 0'));
  assert.ok(css.includes('.md-table-wrap'));
  const topbarRule = css.slice(css.indexOf('.topbar {'), css.indexOf('.topbar-left'));
  assert.ok(!topbarRule.includes('overflow-y: hidden'));
  assert.ok(topbarRule.includes('overflow: visible'));
  const brandRule = css.slice(css.indexOf('.brand {'), css.indexOf('.brand strong'));
  assert.ok(!brandRule.includes('max-width: 220px'));
  const pillBadgeRule = css.slice(css.indexOf('.pill, .badge {'), css.indexOf('.pill {'));
  assert.ok(pillBadgeRule.includes('flex-shrink: 0'));
  assert.ok(js.includes('function formatPlainWithCode('));

  const promptSlice = js.slice(js.indexOf('function buildFeatureDesignPrompt('), js.indexOf('async function copyTextToClipboard('));
  assert.ok(promptSlice.includes('devmap-feature'));
  assert.ok(promptSlice.includes("node.status === 'idea'"));
  assert.ok(promptSlice.includes('buildFeatureDesignPrompt(node)'));
});

test('deleteNodeFile and DELETE /api/node/:id move nodes to .devmap/.trash and protect concept', async () => {
  const dir = makeTempDir('devmap-del-');
  let srv;
  try {
    initProject(dir, { name: 'DelApp', exposure: 'private' }, path.join(REPO_ROOT, 'engine'));
    createNodeFile(dir, { type: 'feature', id: 'feat-temp', title: 'Temp', summary: 'To delete' });

    assert.throws(() => deleteNodeFile(dir, 'concept'), /Cannot delete root concept/);

    srv = await startServer(dir, { port: 0 });
    const delRes = await fetch(`${srv.url}/api/node/feat-temp`, { method: 'DELETE' });
    assert.equal(delRes.status, 200);
    const delJson = await delRes.json();
    assert.equal(delJson.deleted, 'feat-temp');
    assert.ok(!fs.existsSync(path.join(dir, '.devmap', 'features', 'feat-temp.md')));
    assert.ok(fs.existsSync(path.join(dir, delJson.trashPath)));
    assert.ok(fs.existsSync(path.join(dir, '.devmap', '.trash', '.gitignore')));
  } finally {
    if (srv) await srv.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('runChecks detects OVERSIZED_NODE (>200 lines) and MISSING_SUMMARY', () => {
  const dir = makeTempDir('devmap-hyg-');
  try {
    initProject(dir, { name: 'HygApp', exposure: 'private' }, path.join(REPO_ROOT, 'engine'));
    const longBody = Array.from({ length: 215 }, (_, i) => `- Line ${i + 1}`).join('\n');
    createNodeFile(dir, {
      type: 'feature',
      id: 'feat-huge',
      title: 'Huge Feature',
      summary: 'Valid summary',
      body: longBody
    });
    const noSumPath = path.join(dir, '.devmap', 'features', 'feat-nosum.md');
    fs.writeFileSync(
      noSumPath,
      `---\nid: feat-nosum\ntype: feature\ntitle: No Summary\nsummary: ""\nstatus: idea\nzone: internal\n---\n\nBody\n`,
      'utf8'
    );

    const chk = runChecks(dir);
    const codes = chk.issues.map((i) => i.code);
    assert.ok(codes.includes('OVERSIZED_NODE'));
    assert.ok(codes.includes('MISSING_SUMMARY'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('GET /api/code-slice returns exact symbol lines and blocks traversal/.env with 403', async () => {
  const dir = makeTempDir('devmap-slice-');
  let srv;
  try {
    fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
    fs.writeFileSync(
      path.join(dir, 'src', 'math.ts'),
      `export function add(a: number, b: number) {\n  return a + b;\n}\n`,
      'utf8'
    );
    fs.writeFileSync(path.join(dir, '.env'), `SECRET=12345\n`, 'utf8');
    initProject(dir, { name: 'SliceApp', exposure: 'private' }, path.join(REPO_ROOT, 'engine'));

    srv = await startServer(dir, { port: 0 });
    const okRes = await fetch(`${srv.url}/api/code-slice?ref=${encodeURIComponent('src/math.ts#add')}`);
    assert.equal(okRes.status, 200);
    const okJson = await okRes.json();
    assert.equal(okJson.startLine, 1);
    assert.equal(okJson.endLine, 3);
    assert.ok(okJson.code.includes('return a + b;'));

    const envRes = await fetch(`${srv.url}/api/code-slice?ref=${encodeURIComponent('.env')}`);
    assert.equal(envRes.status, 403);

    const travRes = await fetch(`${srv.url}/api/code-slice?ref=${encodeURIComponent('../outside.txt')}`);
    assert.equal(travRes.status, 403);
  } finally {
    if (srv) await srv.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('installGitHooks, getGitHookStatus, and removeGitHooks preserve existing hooks idempotently', () => {
  const dir = makeTempDir('devmap-hook-');
  try {
    execFileSync('git', ['init'], { cwd: dir, stdio: 'ignore' });
    const hooksDir = path.join(dir, '.git', 'hooks');
    fs.mkdirSync(hooksDir, { recursive: true });
    const postCommitPath = path.join(hooksDir, 'post-commit');
    fs.writeFileSync(postCommitPath, '#!/usr/bin/env sh\necho "custom-user-hook"\n', 'utf8');

    const res1 = installGitHooks(dir, path.join(REPO_ROOT, 'engine'));
    assert.deepEqual(res1.installed, ['post-commit', 'post-merge']);
    installGitHooks(dir, path.join(REPO_ROOT, 'engine')); // idempotent second call

    const pcText = fs.readFileSync(postCommitPath, 'utf8');
    assert.ok(pcText.includes('echo "custom-user-hook"'));
    assert.equal(pcText.match(/>>> devmap-sync >>>/g).length, 1);

    const status = getGitHookStatus(dir);
    assert.equal(status.hasGit, true);
    assert.equal(status.postCommit, true);
    assert.equal(status.postMerge, true);

    removeGitHooks(dir);
    const pcAfter = fs.readFileSync(postCommitPath, 'utf8');
    assert.ok(pcAfter.includes('echo "custom-user-hook"'));
    assert.ok(!pcAfter.includes('devmap-sync'));
    assert.equal(fs.existsSync(path.join(hooksDir, 'post-merge')), false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('devmap-feature skill is lean, universal, profile-gated, and registered in installer', () => {
  const skillPath = path.join(REPO_ROOT, 'skills', 'devmap-feature', 'SKILL.md');
  const refsPath = path.join(REPO_ROOT, 'skills', 'devmap-feature', 'references', 'feature-questions.md');
  assert.ok(fs.existsSync(skillPath));
  assert.ok(fs.existsSync(refsPath));

  const skillText = fs.readFileSync(skillPath, 'utf8');
  const refsText = fs.readFileSync(refsPath, 'utf8');
  const lineCount = skillText.split(/\r?\n/).length;

  assert.ok(lineCount < 130, `devmap-feature/SKILL.md too long (${lineCount} lines)`);
  assert.ok(skillText.includes('name: devmap-feature'));
  assert.ok(skillText.includes('small') && skillText.includes('feature') && skillText.includes('big'));
  assert.ok(skillText.includes('status: idea'));
  assert.ok(skillText.includes('references/feature-questions.md'));
  assert.ok(skillText.includes('open-source') && skillText.includes('skip'));
  assert.ok(!/Empty Pockets|ep-feature-design|Wander Way|Swarm Swipe|Form Forge/i.test(skillText));

  assert.ok(refsText.includes('## Applicability Gate'));
  assert.ok(refsText.includes('## 1. User & Purpose'));
  assert.ok(refsText.includes('## 2. Edge States & UX'));
  assert.ok(refsText.includes('## 3. System, Architecture & Costs'));
  assert.ok(refsText.includes('## 4. Privacy, Abuse & External Rules'));
  assert.ok(refsText.includes('## Red Flags'));
  assert.ok(!/Empty Pockets|ep-feature-design|Wander Way|Swarm Swipe|Form Forge/i.test(refsText));

  const installSrc = fs.readFileSync(path.join(REPO_ROOT, 'install.mjs'), 'utf8');
  assert.ok(installSrc.includes("'devmap-feature'"));
  assert.ok(installSrc.includes('levels: small | feature | big'));
});

test('YAML round-trip preserves Windows backslashes, tabs, quotes, and commas inside inline arrays', () => {
  const input = {
    id: 'col-escape',
    type: 'collision',
    title: 'Cesta C:\\new\\tools\ta "uvozovky"',
    summary: 'Poznámka s \\n a C:\\temp\\run.cmd',
    status: 'open',
    zone: 'internal',
    options: [
      {
        id: 'A',
        label: 'Kompaktní varianta',
        summary: 'Zachová čárky i uvozovky',
        pros: ['fast, cheap', 'C:\\bin\\tool.exe, stable'],
        cons: ['none, really'],
        recommended: true
      }
    ]
  };
  const serialized = stringifyFrontmatter(input, 'Body with C:\\path\n');
  const parsed = parseFrontmatter(serialized);

  assert.equal(parsed.data.title, input.title);
  assert.equal(parsed.data.summary, input.summary);
  assert.deepEqual(parsed.data.options[0].pros, ['fast, cheap', 'C:\\bin\\tool.exe, stable']);
  assert.deepEqual(parsed.data.options[0].cons, ['none, really']);
});

test('scanner handles regex quotes, nested template literals, duplicate symbols, and TS .js ESM imports', () => {
  const dir = makeTempDir('devmap-scan-');
  try {
    fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'py'), { recursive: true });

    fs.writeFileSync(
      path.join(dir, 'src', 'helper.ts'),
      `export function cleanText(s: string) {\n  return s.trim();\n}\n`,
      'utf8'
    );
    fs.writeFileSync(
      path.join(dir, 'src', 'regex.ts'),
      [
        "import { cleanText } from './helper.js';",
        'export function a(s: string) {',
        "  const tpl = `head ${cleanText(`x\\`y`)} tail`;",
        "  return s.replace(/'/g, 'x') + tpl;",
        '}',
        'export function b() {',
        '  return 1;',
        '}',
        'export function c() {',
        '  return b();',
        '}'
      ].join('\n'),
      'utf8'
    );
    fs.writeFileSync(
      path.join(dir, 'py', 'multi.py'),
      [
        'class Alpha:',
        '    def run(self):',
        '        return 1',
        '',
        'class Beta:',
        '    def run(self):',
        '        return 2'
      ].join('\n'),
      'utf8'
    );

    fs.mkdirSync(path.join(dir, '.devmap'), { recursive: true });
    const cg = scanCodebase(dir);

    assert.ok(cg.symbols['src/regex.ts#a']);
    assert.ok(cg.symbols['src/regex.ts#b'], 'function b after regex quote must not be hidden');
    assert.ok(cg.symbols['src/regex.ts#c'], 'function c after regex quote must not be hidden');
    assert.equal(cg.symbols['src/regex.ts#a'].endLine, 5);
    assert.ok(cg.files['src/regex.ts'].resolvedImports.includes('src/helper.ts'));

    const runSyms = Object.values(cg.symbols).filter((s) => s.file === 'py/multi.py' && s.name === 'run');
    assert.equal(runSyms.length, 2, 'duplicate symbol names in same file must get distinct IDs');
    assert.notEqual(runSyms[0].id, runSyms[1].id);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('blocked workflow appears in status, fixes are deduplicated, and resolving collision auto-unblocks feature', () => {
  const dir = makeTempDir('devmap-blk-');
  try {
    initProject(dir, { name: 'BlkApp', exposure: 'private' }, path.join(REPO_ROOT, 'engine'));
    createNodeFile(dir, {
      type: 'feature',
      id: 'feat-blocked',
      title: 'Blocked Feat',
      summary: 'Waiting on collision',
      status: 'blocked'
    });
    createNodeFile(dir, {
      type: 'feature',
      id: 'feat-active-blk',
      title: 'Active Blocked',
      summary: 'In progress with blocker',
      status: 'in_progress'
    });
    createNodeFile(dir, {
      type: 'fix',
      id: 'fix-active',
      title: 'Active Fix',
      summary: 'Already in IN_PROGRESS',
      status: 'in_progress'
    });
    createNodeFile(dir, {
      type: 'collision',
      id: 'col-blk',
      title: 'Blocker',
      summary: 'Blocks both',
      severity: 'blocker',
      affects: ['feat-blocked', 'feat-active-blk'],
      options: [{ id: 'A', label: 'Fix it', summary: 'Recommended', recommended: true }]
    });

    const st = queryStatus(dir);
    assert.ok(st.text.includes('\nBLOCKED:\n'));
    assert.ok(st.text.includes('- feat-blocked [internal]: Waiting on collision'));
    assert.ok(st.text.includes('- feat-active-blk [internal,blocked]: In progress with blocker'));
    assert.equal(st.text.match(/fix-active/g).length, 1, 'in_progress fix should appear once in status');

    const decided = decideCollision(dir, 'col-blk', { chosen_option: 'A' });
    const unblocked = decided.graph.nodes.find((n) => n.id === 'feat-blocked');
    const stillActive = decided.graph.nodes.find((n) => n.id === 'feat-active-blk');
    assert.equal(unblocked.status, 'planned');
    assert.equal(stillActive.status, 'in_progress');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('migrateProject keeps custom option keys & commas, and repeated init keeps private git_policy', () => {
  const dir = makeTempDir('devmap-mig-opt-');
  try {
    initProject(dir, { name: 'PrivApp', exposure: 'private', sourceVisibility: 'closed' }, path.join(REPO_ROOT, 'engine'));
    createNodeFile(dir, {
      type: 'collision',
      id: 'col-custom',
      title: 'Collision with custom key',
      summary: 'Preserve custom fields',
      options: [
        { id: 'A', label: 'Opt A', summary: 'Summary', pros: ['fast, reliable'], cons: ['none'], recommended: true, effort: 'high' }
      ]
    });

    // Manually inject extra custom YAML key on option to verify parse + migrate round-trip
    const colPath = path.join(dir, '.devmap', 'collisions', 'col-custom.md');
    const parsedBefore = parseFrontmatter(fs.readFileSync(colPath, 'utf8'));
    assert.equal(parsedBefore.data.options[0].effort, 'high');

    const mig = migrateProject(dir, {}, path.join(REPO_ROOT, 'engine'));
    assert.ok(mig);
    const parsedAfter = parseFrontmatter(fs.readFileSync(colPath, 'utf8'));
    assert.equal(parsedAfter.data.options[0].effort, 'high');
    assert.deepEqual(parsedAfter.data.options[0].pros, ['fast, reliable']);

    // Repeated init without flags must NOT write .devmap/ into .gitignore for private/closed project
    initProject(dir, {}, path.join(REPO_ROOT, 'engine'));
    assert.equal(fs.existsSync(path.join(dir, '.gitignore')), false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('git hooks work in monorepo subdirectory, git worktree, and before exit 0', () => {
  const dir = makeTempDir('devmap-wt-');
  const wtDir = path.join(dir, 'wt-branch');
  const mainRepo = path.join(dir, 'main-repo');
  try {
    fs.mkdirSync(mainRepo, { recursive: true });
    execFileSync('git', ['init'], { cwd: mainRepo, stdio: 'ignore' });
    execFileSync('git', ['-C', mainRepo, 'config', 'user.email', 'test@example.com']);
    execFileSync('git', ['-C', mainRepo, 'config', 'user.name', 'Tester']);
    fs.mkdirSync(path.join(mainRepo, 'packages', 'app'), { recursive: true });
    fs.writeFileSync(path.join(mainRepo, 'README.md'), '# Mono\n', 'utf8');
    execFileSync('git', ['-C', mainRepo, 'add', '.']);
    execFileSync('git', ['-C', mainRepo, 'commit', '-m', 'init'], { stdio: 'ignore' });

    // Monorepo sub-package hook install + trailing exit 0 placement
    const commonHooksDir = path.join(mainRepo, '.git', 'hooks');
    fs.mkdirSync(commonHooksDir, { recursive: true });
    fs.writeFileSync(path.join(commonHooksDir, 'post-commit'), '#!/usr/bin/env sh\necho "pre"\nexit 0\n', 'utf8');

    const pkgRoot = path.join(mainRepo, 'packages', 'app');
    installGitHooks(pkgRoot, path.join(REPO_ROOT, 'engine'));
    const pcBody = fs.readFileSync(path.join(commonHooksDir, 'post-commit'), 'utf8');
    assert.ok(pcBody.indexOf('>>> devmap-sync >>>') < pcBody.lastIndexOf('exit 0'));
    assert.equal(getGitHookStatus(pkgRoot).postCommit, true);

    // Git worktree installs into shared common hooks dir
    execFileSync('git', ['-C', mainRepo, 'worktree', 'add', wtDir, '-b', 'wt'], { stdio: 'ignore' });
    removeGitHooks(pkgRoot);
    const wtInstall = installGitHooks(wtDir, path.join(REPO_ROOT, 'engine'));
    assert.ok(!wtInstall.hooksDir.includes('/worktrees/'));
    assert.equal(getGitHookStatus(wtDir).postCommit, true);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('HTTP server decodes split multi-byte UTF-8 JSON body chunks intact', async () => {
  const dir = makeTempDir('devmap-utf8-');
  let srv;
  try {
    initProject(dir, { name: 'Utf8App', exposure: 'private' }, path.join(REPO_ROOT, 'engine'));
    createNodeFile(dir, { type: 'feature', id: 'feat-cz', title: 'CZ', summary: 'init' });
    srv = await startServer(dir, { port: 0 });
    const port = Number(new URL(srv.url).port);

    const payloadBuf = Buffer.from(JSON.stringify({ summary: 'Příliš žluťoučký kůň' }), 'utf8');
    const splitAt = payloadBuf.indexOf(Buffer.from('žluťoučký', 'utf8')) + 1; // split inside 2-byte 'ž'
    const part1 = payloadBuf.slice(0, splitAt);
    const part2 = payloadBuf.slice(splitAt);
    const header = Buffer.from(
      `PUT /api/node/feat-cz HTTP/1.1\r\nHost: 127.0.0.1:${port}\r\nContent-Type: application/json\r\nContent-Length: ${payloadBuf.length}\r\nConnection: close\r\n\r\n`,
      'utf8'
    );

    const rawResp = await new Promise((resolve, reject) => {
      let data = '';
      const sock = net.createConnection({ host: '127.0.0.1', port }, () => {
        sock.write(Buffer.concat([header, part1]));
        setTimeout(() => sock.write(part2), 20);
      });
      sock.on('data', (chunk) => {
        data += chunk.toString('utf8');
      });
      sock.on('end', () => resolve(data));
      sock.on('error', reject);
    });

    assert.ok(rawResp.includes('200 OK'));
    const saved = parseFrontmatter(fs.readFileSync(path.join(dir, '.devmap', 'features', 'feat-cz.md'), 'utf8'));
    assert.equal(saved.data.summary, 'Příliš žluťoučký kůň');
  } finally {
    if (srv) await srv.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('runChecks detects BROKEN_NODE_LINK and new-file STALE_CODE_GRAPH, and queryImpact is order-independent', () => {
  const dir = makeTempDir('devmap-chk-');
  try {
    fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'src', 'a.ts'), `import { b } from './b';\nexport function a() { return b(); }\n`, 'utf8');
    fs.writeFileSync(path.join(dir, 'src', 'b.ts'), `import { c } from './c';\nexport function b() { return c(); }\n`, 'utf8');
    fs.writeFileSync(path.join(dir, 'src', 'c.ts'), `export function c() { return 1; }\n`, 'utf8');

    initProject(dir, { name: 'ChkApp', exposure: 'private' }, path.join(REPO_ROOT, 'engine'));
    createNodeFile(dir, { type: 'feature', id: 'feat-b', title: 'B', summary: 'B' });
    createNodeFile(dir, { type: 'feature', id: 'feat-c', title: 'C', summary: 'C', links: ['feat-b'] });
    deleteNodeFile(dir, 'feat-b');

    // Add an untracked code file without syncing
    fs.writeFileSync(path.join(dir, 'src', 'newfile.ts'), `export const x = 1;\n`, 'utf8');

    const chk = runChecks(dir);
    const codes = chk.issues.map((i) => i.code);
    assert.ok(codes.includes('BROKEN_NODE_LINK'));
    assert.ok(codes.includes('STALE_CODE_GRAPH'));

    // Impact on src/c.ts should only pull 1-hop importer src/b.ts, not 2-hop src/a.ts
    const imp = queryImpact(dir, 'src/c.ts');
    assert.ok(imp.data.touchedFiles.includes('src/b.ts'));
    assert.ok(!imp.data.touchedFiles.includes('src/a.ts'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('CLI boolean flags before command, --options-json, and MCP devmap_delete/set_status/options work', async () => {
  const dir = makeTempDir('devmap-cli-mcp-');
  try {
    initProject(dir, { name: 'CliMcpApp', exposure: 'private' }, path.join(REPO_ROOT, 'engine'));

    const statusJsonOut = execFileSync('node', [CLI_PATH, '--json', 'status', '--root', dir], { encoding: 'utf8' });
    const parsedStatus = JSON.parse(statusJsonOut);
    assert.equal(parsedStatus.project.name, 'CliMcpApp');

    const optsJson = JSON.stringify([{ id: 'A', label: 'Use cache', summary: 'Fast, clean', pros: ['low latency, simple'], recommended: true }]);
    execFileSync(
      'node',
      [CLI_PATH, 'add', 'collision', 'col-cli', '--title', 'CLI Col', '--summary', 'Via CLI', '--options-json', optsJson, '--root', dir],
      { encoding: 'utf8' }
    );
    const colFm = parseFrontmatter(fs.readFileSync(path.join(dir, '.devmap', 'collisions', 'col-cli.md'), 'utf8'));
    assert.equal(colFm.data.options[0].label, 'Use cache');
    assert.deepEqual(colFm.data.options[0].pros, ['low latency, simple']);

    // Test MCP devmap_add (with options), devmap_set_status (code_refs + i18n_checked), and devmap_delete
    const child = spawn('node', [MCP_PATH], { stdio: ['pipe', 'pipe', 'pipe'] });
    const responses = [];
    let outBuf = '';
    child.stdout.on('data', (chunk) => {
      outBuf += chunk.toString('utf8');
      const lines = outBuf.split('\n');
      outBuf = lines.pop() || '';
      for (const l of lines) if (l.trim()) responses.push(JSON.parse(l));
    });

    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} }) + '\n');
    child.stdin.write(JSON.stringify({
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/call',
      params: { name: 'devmap_add', arguments: { root: dir, type: 'feature', id: 'feat-mcp', title: 'MCP Feat', summary: 'Added via MCP' } }
    }) + '\n');
    child.stdin.write(JSON.stringify({
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: { name: 'devmap_set_status', arguments: { root: dir, id: 'feat-mcp', status: 'review', code_refs: ['a.ts#fn'], i18n_checked: true } }
    }) + '\n');
    child.stdin.write(JSON.stringify({
      jsonrpc: '2.0',
      id: 4,
      method: 'tools/call',
      params: { name: 'devmap_delete', arguments: { root: dir, id: 'feat-mcp' } }
    }) + '\n');

    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('MCP timeout')), 4000);
      const check = setInterval(() => {
        if (responses.length >= 4) {
          clearTimeout(timer);
          clearInterval(check);
          resolve();
        }
      }, 30);
    });
    child.kill();

    assert.equal(responses[0].result.serverInfo.version, '0.5.1');
    assert.ok(responses[1].result.content[0].text.includes('Created feature "feat-mcp"'));
    assert.ok(responses[2].result.content[0].text.includes('-> review'));
    assert.ok(responses[3].result.content[0].text.includes('Deleted "feat-mcp"'));
    assert.equal(fs.existsSync(path.join(dir, '.devmap', 'features', 'feat-mcp.md')), false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('lifecycle enforcement: queryStatus LIFECYCLE reminder, STATUS_LAG check, rules, skills, and UI prompt', () => {
  const dir = makeTempDir('devmap-life-');
  try {
    fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'src', 'work.ts'), `export function doWork() {\n  return 1;\n}\n`, 'utf8');
    initProject(dir, { name: 'LifeApp', exposure: 'private' }, path.join(REPO_ROOT, 'engine'));

    // Without approved or in_progress nodes, LIFECYCLE line is omitted
    const stEmpty = queryStatus(dir);
    assert.ok(!stEmpty.text.includes('LIFECYCLE:'));

    // Approved node shows LIFECYCLE reminder; having implemented_in triggers STATUS_LAG
    createNodeFile(dir, {
      type: 'feature',
      id: 'feat-life',
      title: 'Lifecycle Feat',
      summary: 'Test approved -> review',
      status: 'approved',
      implemented_in: ['src/work.ts#doWork']
    });
    const stApp = queryStatus(dir);
    assert.ok(stApp.text.includes('LIFECYCLE: set-status <id> in_progress'));

    const chkLag = runChecks(dir);
    assert.ok(chkLag.issues.some((i) => i.code === 'STATUS_LAG' && i.nodeId === 'feat-life'));

    // Moving to review clears STATUS_LAG and removes LIFECYCLE line
    updateNodeFile(dir, 'feat-life', { status: 'review' });
    const chkOk = runChecks(dir);
    assert.ok(!chkOk.issues.some((i) => i.code === 'STATUS_LAG'));
    const stRev = queryStatus(dir);
    assert.ok(!stRev.text.includes('LIFECYCLE:'));

    const agentsRule = fs.readFileSync(path.join(REPO_ROOT, 'rules', 'AGENTS.md'), 'utf8');
    assert.ok(agentsRule.includes('in_progress') && agentsRule.includes('review --implemented'));

    const mapSkill = fs.readFileSync(path.join(REPO_ROOT, 'skills', 'devmap-map', 'SKILL.md'), 'utf8');
    assert.ok(mapSkill.includes('ROADMAP.md'));

    const appJs = fs.readFileSync(path.join(REPO_ROOT, 'engine', 'ui', 'app.js'), 'utf8');
    const promptFn = appJs.slice(appJs.indexOf('function buildAgentPrompt('), appJs.indexOf('async function copyTextToClipboard('));
    assert.ok(promptFn.includes('set-status ${node.id} review --implemented'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('multi-location verify_at works across CLI, MCP, graph, context, and MISSING_VERIFY_AT check', async () => {
  const dir = makeTempDir('devmap-verify-');
  try {
    fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'src', 'ui.ts'), `export function settingsPage() { return true; }\n`, 'utf8');
    initProject(dir, { name: 'VerifyApp', exposure: 'private' }, path.join(REPO_ROOT, 'engine'));

    createNodeFile(dir, {
      type: 'feature',
      id: 'feat-settings',
      title: 'User Settings',
      summary: 'Profile settings & billing',
      status: 'review',
      implemented_in: ['src/ui.ts#settingsPage']
    });

    // Missing verify_at emits info check (still ok=true for strict)
    const chkMissing = runChecks(dir);
    assert.equal(chkMissing.ok, true);
    assert.ok(chkMissing.issues.some((i) => i.code === 'MISSING_VERIFY_AT' && i.nodeId === 'feat-settings'));

    // Repeatable --verify preserves commas and splits ||
    execFileSync(
      'node',
      [
        CLI_PATH,
        'set-status',
        'feat-settings',
        'review',
        '--verify',
        'http://localhost:3000/settings -> Profile, click Save',
        '--verify',
        '/account/billing -> Plan card || CLI: devmap status',
        '--root',
        dir
      ],
      { encoding: 'utf8' }
    );

    const ctx = queryContext(dir, 'feat-settings');
    assert.deepEqual(ctx.data.node.verify_at, [
      'http://localhost:3000/settings -> Profile, click Save',
      '/account/billing -> Plan card',
      'CLI: devmap status'
    ]);
    assert.ok(ctx.text.includes('VERIFY_AT:'));
    assert.ok(ctx.text.includes('http://localhost:3000/settings -> Profile, click Save'));

    const chkCleared = runChecks(dir);
    assert.ok(!chkCleared.issues.some((i) => i.code === 'MISSING_VERIFY_AT'));

    // MCP devmap_set_status supports verify_at
    const child = spawn('node', [MCP_PATH], { stdio: ['pipe', 'pipe', 'pipe'] });
    const responses = [];
    let outBuf = '';
    child.stdout.on('data', (chunk) => {
      outBuf += chunk.toString('utf8');
      const lines = outBuf.split('\n');
      outBuf = lines.pop() || '';
      for (const l of lines) if (l.trim()) responses.push(JSON.parse(l));
    });
    child.stdin.write(JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: {
        name: 'devmap_set_status',
        arguments: {
          root: dir,
          id: 'feat-settings',
          status: 'review',
          verify_at: ['MCP route /a', 'MCP route /b']
        }
      }
    }) + '\n');
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('MCP timeout')), 4000);
      const check = setInterval(() => {
        if (responses.length >= 1) {
          clearTimeout(timer);
          clearInterval(check);
          resolve();
        }
      }, 30);
    });
    child.kill();

    const ctxAfterMcp = queryContext(dir, 'feat-settings');
    assert.deepEqual(ctxAfterMcp.data.node.verify_at, ['MCP route /a', 'MCP route /b']);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
