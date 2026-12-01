import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  createNodeFile,
  decideCollision,
  deleteNodeFile,
  loadCodeGraph,
  loadProject,
  runChecks,
  syncGraph,
  updateNodeFile
} from './graph.mjs';
import { validateNodeId } from './markdown.mjs';
import { queryContext } from './queries.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UI_DIR = path.join(__dirname, 'ui');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8'
};

function sendJson(res, status, data) {
  const payload = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(payload);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let bytes = 0;
    req.on('data', (chunk) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      bytes += buf.length;
      if (bytes > 1024 * 1024) {
        const err = new Error('Payload too large');
        err.statusCode = 413;
        reject(err);
        req.destroy();
        return;
      }
      chunks.push(buf);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        const err = new Error('Invalid JSON body');
        err.statusCode = 400;
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendCodeSlice(projectRoot, ref, res) {
  if (!ref || !String(ref).trim()) {
    const err = new Error('Missing ?ref= parameter');
    err.statusCode = 400;
    throw err;
  }
  const cleanRef = String(ref).trim().replace(/\\/g, '/');
  const { project, codeGraph } = loadProject(projectRoot);

  let filePart = cleanRef.split('#')[0];
  let startLine = 1;
  let endLine = 150;
  let kind = 'file';
  let signature = '';

  const directSym = codeGraph?.symbols?.[cleanRef];
  let sym = directSym;
  if (!sym && cleanRef.includes('#')) {
    const symName = cleanRef.slice(cleanRef.indexOf('#') + 1);
    const baseName = symName.replace(/@L\d+(?:-\d+)?$/, '');
    sym =
      (codeGraph?.files?.[filePart]?.symbols || []).find(
        (s) => s.name === symName || s.name === baseName
      ) || null;
  }
  if (sym) {
    filePart = sym.file || filePart;
    startLine = Math.max(1, Number(sym.startLine) || 1);
    endLine = Math.max(startLine, Number(sym.endLine) || startLine);
    kind = sym.kind || 'symbol';
    signature = sym.signature || '';
  }

  let repoBase = path.resolve(projectRoot);
  let relFile = filePart;
  if (filePart.startsWith('@')) {
    const slashIdx = filePart.indexOf('/');
    const alias = slashIdx === -1 ? filePart.slice(1) : filePart.slice(1, slashIdx);
    relFile = slashIdx === -1 ? '' : filePart.slice(slashIdx + 1);
    const ext = (project.external_repos || []).find((r) => r && r.alias === alias);
    if (!ext || !ext.path) {
      const err = new Error(`External repo "@${alias}" not found`);
      err.statusCode = 404;
      throw err;
    }
    repoBase = path.isAbsolute(ext.path) ? path.resolve(ext.path) : path.resolve(projectRoot, ext.path);
  }

  const absFile = path.resolve(repoBase, relFile);
  const relCheck = path.relative(repoBase, absFile);
  if (!relFile || relCheck.startsWith('..') || path.isAbsolute(relCheck)) {
    const err = new Error('Forbidden path');
    err.statusCode = 403;
    throw err;
  }

  const baseName = path.basename(absFile).toLowerCase();
  if (
    baseName === '.env' ||
    baseName.startsWith('.env.') ||
    baseName.endsWith('.pem') ||
    baseName.endsWith('.key') ||
    baseName.startsWith('id_rsa')
  ) {
    const err = new Error('Access to sensitive files is forbidden');
    err.statusCode = 403;
    throw err;
  }

  if (!fs.existsSync(absFile) || !fs.statSync(absFile).isFile()) {
    const err = new Error(`File "${filePart}" not found`);
    err.statusCode = 404;
    throw err;
  }

  const allLines = fs.readFileSync(absFile, 'utf8').replace(/\r\n/g, '\n').split('\n');
  const totalLines = allLines.length;
  const clampedStart = Math.min(Math.max(1, startLine), Math.max(1, totalLines));
  const maxEnd = Math.min(totalLines, clampedStart + 149);
  const clampedEnd = Math.min(maxEnd, Math.max(clampedStart, endLine));
  const truncated = endLine > clampedEnd || (!sym && totalLines > 150);
  const code = allLines.slice(clampedStart - 1, clampedEnd).join('\n');

  sendJson(res, 200, {
    ok: true,
    ref: cleanRef,
    file: filePart,
    startLine: clampedStart,
    endLine: clampedEnd,
    totalLines,
    kind,
    signature,
    code,
    truncated
  });
}

function buildStatePayload(projectRoot) {
  const graphPath = path.join(projectRoot, '.devmap', 'graph.json');
  let graph;
  if (fs.existsSync(graphPath)) {
    try {
      graph = JSON.parse(fs.readFileSync(graphPath, 'utf8'));
    } catch {
      graph = syncGraph(projectRoot, { scan: false });
    }
  } else {
    graph = syncGraph(projectRoot, { scan: false });
  }
  const checks = runChecks(projectRoot);
  return {
    project: graph.project,
    graph,
    checks,
    stats: graph.stats
  };
}

export async function startServer(projectRoot, options = {}) {
  const desiredPort = Number(options.port) || 4747;
  const sseClients = new Set();
  let suppressWatchUntil = 0;

  function broadcast(eventName, payload) {
    const line = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
    for (const res of sseClients) {
      try {
        res.write(line);
      } catch {
        sseClients.delete(res);
      }
    }
  }

  // Watch .devmap/*.md and subdirs for agent edits
  const watchers = [];
  let watchTimer = null;
  const devmapDir = path.join(projectRoot, '.devmap');
  const watchTargets = [
    devmapDir,
    path.join(devmapDir, 'modules'),
    path.join(devmapDir, 'features'),
    path.join(devmapDir, 'fixes'),
    path.join(devmapDir, 'collisions')
  ];

  function scheduleExternalSync() {
    if (Date.now() < suppressWatchUntil) return;
    clearTimeout(watchTimer);
    watchTimer = setTimeout(() => {
      if (Date.now() < suppressWatchUntil) return;
      try {
        suppressWatchUntil = Date.now() + 300;
        syncGraph(projectRoot, { scan: false });
        broadcast('update', { source: 'fs', at: new Date().toISOString() });
      } catch {
        // ignore transient partial write during watch
      }
    }, 250);
  }

  for (const dir of watchTargets) {
    if (!fs.existsSync(dir)) continue;
    try {
      const w = fs.watch(dir, (_eventType, filename) => {
        if (!filename) return;
        const name = String(filename);
        if (name.endsWith('.md') || name === 'project.yaml') {
          scheduleExternalSync();
        }
      });
      watchers.push(w);
    } catch {
      // ignore fs.watch errors on unsupported platforms
    }
  }

  const server = http.createServer(async (req, res) => {
    try {
      const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
      const pathname = reqUrl.pathname;

      if (req.method === 'GET' && pathname === '/api/events') {
        res.writeHead(200, {
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache, no-transform',
          Connection: 'keep-alive'
        });
        res.write(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`);
        sseClients.add(res);
        req.on('close', () => {
          sseClients.delete(res);
        });
        return;
      }

      if (req.method === 'GET' && pathname === '/api/state') {
        sendJson(res, 200, buildStatePayload(projectRoot));
        return;
      }

      if (req.method === 'GET' && pathname === '/api/code-graph') {
        const cg = loadCodeGraph(projectRoot) || {
          version: 1,
          files: {},
          symbols: {},
          edges: [],
          stats: { files: 0, symbols: 0, edges: 0 }
        };
        sendJson(res, 200, cg);
        return;
      }

      if (req.method === 'GET' && pathname === '/api/code-slice') {
        sendCodeSlice(projectRoot, reqUrl.searchParams.get('ref'), res);
        return;
      }

      if (req.method === 'GET' && pathname.startsWith('/api/node/')) {
        const id = decodeURIComponent(pathname.slice('/api/node/'.length));
        validateNodeId(id);
        const ctx = queryContext(projectRoot, id);
        sendJson(res, 200, {
          node: ctx.data.node,
          relatedCollisions: ctx.data.relatedCollisions,
          linkedNodes: ctx.data.linkedNodes,
          resolvedRefs: ctx.data.resolvedRefs
        });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/node') {
        const body = await readJsonBody(req);
        suppressWatchUntil = Date.now() + 400;
        const result = createNodeFile(projectRoot, body);
        broadcast('update', { source: 'ui', id: result.node?.id });
        sendJson(res, 201, { ok: true, node: result.node, graph: result.graph });
        return;
      }

      if (req.method === 'PUT' && pathname.startsWith('/api/node/')) {
        const id = decodeURIComponent(pathname.slice('/api/node/'.length));
        validateNodeId(id);
        const body = await readJsonBody(req);
        suppressWatchUntil = Date.now() + 400;
        const result = updateNodeFile(projectRoot, id, body);
        broadcast('update', { source: 'ui', id });
        sendJson(res, 200, { ok: true, node: result.node, graph: result.graph });
        return;
      }

      if (req.method === 'DELETE' && pathname.startsWith('/api/node/')) {
        const id = decodeURIComponent(pathname.slice('/api/node/'.length));
        validateNodeId(id);
        suppressWatchUntil = Date.now() + 400;
        const result = deleteNodeFile(projectRoot, id);
        broadcast('update', { source: 'ui', deleted: id });
        sendJson(res, 200, { ok: true, ...result });
        return;
      }

      if (
        req.method === 'POST' &&
        pathname.startsWith('/api/collision/') &&
        pathname.endsWith('/decide')
      ) {
        const rawId = pathname.slice('/api/collision/'.length, -'/decide'.length);
        const id = decodeURIComponent(rawId);
        validateNodeId(id);
        const body = await readJsonBody(req);
        suppressWatchUntil = Date.now() + 400;
        const result = decideCollision(projectRoot, id, body);
        broadcast('update', { source: 'ui', id });
        sendJson(res, 200, { ok: true, node: result.node, graph: result.graph });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/rescan') {
        const body = await readJsonBody(req);
        suppressWatchUntil = Date.now() + 400;
        const graph = syncGraph(projectRoot, { scan: true, full: Boolean(body.full) });
        const checks = runChecks(projectRoot);
        broadcast('update', { source: 'rescan' });
        sendJson(res, 200, { ok: true, graph, checks });
        return;
      }

      // Static UI files
      if (req.method === 'GET') {
        const relFile = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
        const safePath = path.resolve(UI_DIR, relFile);
        if (!safePath.startsWith(UI_DIR)) {
          sendJson(res, 403, { error: 'Forbidden' });
          return;
        }
        if (fs.existsSync(safePath) && fs.statSync(safePath).isFile()) {
          const ext = path.extname(safePath).toLowerCase();
          res.writeHead(200, {
            'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
            'Cache-Control': 'no-store'
          });
          fs.createReadStream(safePath).pipe(res);
          return;
        }
      }

      sendJson(res, 404, { error: 'Not found' });
    } catch (err) {
      const status = err.statusCode || 500;
      sendJson(res, status, { error: err.message || 'Internal server error' });
    }
  });

  await new Promise((resolve, reject) => {
    server.once('error', (err) => {
      if (err.code === 'EADDRINUSE' && desiredPort !== 0) {
        server.listen(0, '127.0.0.1', resolve);
      } else {
        reject(err);
      }
    });
    server.listen(desiredPort, '127.0.0.1', resolve);
  });

  const addr = server.address();
  const actualPort = typeof addr === 'object' && addr ? addr.port : desiredPort;
  const url = `http://127.0.0.1:${actualPort}`;

  return {
    server,
    port: actualPort,
    url,
    async close() {
      clearTimeout(watchTimer);
      for (const w of watchers) {
        try {
          w.close();
        } catch {
          // ignore
        }
      }
      for (const res of sseClients) {
        try {
          res.end();
        } catch {
          // ignore
        }
      }
      sseClients.clear();
      await new Promise((resolve) => server.close(resolve));
    }
  };
}
