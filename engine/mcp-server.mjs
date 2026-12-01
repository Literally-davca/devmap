#!/usr/bin/env node
import path from 'node:path';
import {
  createNodeFile,
  decideCollision,
  deleteNodeFile,
  migrateProject,
  runChecks,
  syncGraph,
  updateNodeFile
} from './graph.mjs';
import { findProjectRoot } from './markdown.mjs';
import {
  queryBlueprint,
  queryContext,
  queryFind,
  queryHistory,
  queryImpact,
  queryStatus
} from './queries.mjs';

const TOOLS = [
  {
    name: 'devmap_status',
    description: 'Compact 1-screen project briefing: blockers, active work, review queue, functional_ok, open fixes.',
    inputSchema: {
      type: 'object',
      properties: { root: { type: 'string', description: 'Optional project root directory' } }
    }
  },
  {
    name: 'devmap_blueprint',
    description: 'Zero-LLM codebase skeleton (folder buckets, mapped/unmapped status, endpoints, SQL objects, top hubs, dependencies).',
    inputSchema: {
      type: 'object',
      properties: {
        repo: { type: 'string', description: 'Optional repo alias or "local"' },
        root: { type: 'string' }
      }
    }
  },
  {
    name: 'devmap_context',
    description: 'Get full context for one node id: markdown, collisions, linked summaries, and exact file:startLine-endLine locations.',
    inputSchema: {
      type: 'object',
      required: ['id'],
      properties: {
        id: { type: 'string' },
        root: { type: 'string' }
      }
    }
  },
  {
    name: 'devmap_find',
    description: 'Search semantic nodes and code symbols (functions, classes, endpoints, tables) with line ranges.',
    inputSchema: {
      type: 'object',
      required: ['query'],
      properties: {
        query: { type: 'string' },
        kind: { type: 'string' },
        limit: { type: 'number' },
        root: { type: 'string' }
      }
    }
  },
  {
    name: 'devmap_impact',
    description: 'Calculate 1-2 hop impact radius, callers/importers, affected nodes, and zone boundary alerts for a symbol or file.',
    inputSchema: {
      type: 'object',
      required: ['target'],
      properties: {
        target: { type: 'string' },
        root: { type: 'string' }
      }
    }
  },
  {
    name: 'devmap_check',
    description: 'Run zero-LLM deterministic checks (blocker locks, public->internal zone leaks, broken refs, stale code graph).',
    inputSchema: {
      type: 'object',
      properties: { root: { type: 'string' } }
    }
  },
  {
    name: 'devmap_sync',
    description: 'Incrementally scan changed code files and rebuild .devmap/graph.json.',
    inputSchema: {
      type: 'object',
      properties: {
        full: { type: 'boolean' },
        root: { type: 'string' }
      }
    }
  },
  {
    name: 'devmap_migrate',
    description: 'Losslessly upgrade existing project .devmap/ files to the latest schema/formatting with automatic backup.',
    inputSchema: {
      type: 'object',
      properties: {
        dryRun: { type: 'boolean' },
        root: { type: 'string' }
      }
    }
  },
  {
    name: 'devmap_history',
    description: 'Search done features, archived done fixes, and rejected ideas.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        root: { type: 'string' }
      }
    }
  },
  {
    name: 'devmap_add',
    description: 'Create a new atomic node (module, feature, fix, collision, design).',
    inputSchema: {
      type: 'object',
      required: ['type', 'id', 'title', 'summary'],
      properties: {
        type: { type: 'string', enum: ['module', 'feature', 'fix', 'collision', 'design', 'concept'] },
        id: { type: 'string' },
        title: { type: 'string' },
        summary: { type: 'string' },
        status: { type: 'string' },
        zone: { type: 'string', enum: ['public', 'auth', 'internal'] },
        severity: { type: 'string', enum: ['blocker', 'warning'] },
        collision_type: { type: 'string', enum: ['technical', 'security', 'architecture', 'product'] },
        links: { type: 'array', items: { type: 'string' } },
        affects: { type: 'array', items: { type: 'string' } },
        code_refs: { type: 'array', items: { type: 'string' } },
        verify_at: { type: 'array', items: { type: 'string' }, description: 'Where in the app/service the user can verify this change' },
        options: { type: 'array', items: { type: 'object' } },
        body: { type: 'string' },
        root: { type: 'string' }
      }
    }
  },
  {
    name: 'devmap_set_status',
    description: 'Update status/notes or decide a collision for an existing node.',
    inputSchema: {
      type: 'object',
      required: ['id'],
      properties: {
        id: { type: 'string' },
        status: { type: 'string' },
        note: { type: 'string' },
        chosen_option: { type: 'string' },
        custom_solution: { type: 'string' },
        code_refs: { type: 'array', items: { type: 'string' } },
        implemented_in: { type: 'array', items: { type: 'string' } },
        verify_at: { type: 'array', items: { type: 'string' }, description: 'Where in the app/service the user can verify this change' },
        i18n_checked: { type: 'boolean' },
        root: { type: 'string' }
      }
    }
  },
  {
    name: 'devmap_delete',
    description: 'Safely delete a non-concept node by moving it to .devmap/.trash/.',
    inputSchema: {
      type: 'object',
      required: ['id'],
      properties: {
        id: { type: 'string' },
        root: { type: 'string' }
      }
    }
  }
];

function resolveRoot(argRoot) {
  if (argRoot) return path.resolve(String(argRoot));
  const found = findProjectRoot(process.cwd());
  if (!found) throw new Error('No .devmap/project.yaml found in workspace.');
  return found;
}

function runTool(name, args = {}) {
  const root = resolveRoot(args.root);
  switch (name) {
    case 'devmap_status':
      return queryStatus(root).text;
    case 'devmap_blueprint':
      return queryBlueprint(root, { repo: args.repo }).text;
    case 'devmap_context':
      return queryContext(root, args.id).text;
    case 'devmap_find':
      return queryFind(root, args.query, { kind: args.kind, limit: args.limit }).text;
    case 'devmap_impact':
      return queryImpact(root, args.target).text;
    case 'devmap_check': {
      const res = runChecks(root);
      const lines = [`CHECK: ${res.errors} errors, ${res.warnings} warnings, ${res.infos} info`];
      for (const iss of res.issues) lines.push(`- [${iss.level.toUpperCase()} ${iss.code}] ${iss.message}`);
      return lines.join('\n');
    }
    case 'devmap_sync': {
      const g = syncGraph(root, { scan: true, full: Boolean(args.full) });
      return `Synced: ${g.stats.totalNodes} nodes | code: ${g.codeStats?.files ?? 0} files, ${g.codeStats?.symbols ?? 0} symbols`;
    }
    case 'devmap_migrate': {
      const m = migrateProject(root, { dryRun: Boolean(args.dryRun) });
      return `${m.dryRun ? 'DRY RUN' : 'Migrated'} (schema v${m.schemaVersion}): ${m.changedFiles.length} changed (${m.changedFiles.join(', ') || 'none'}), ${m.unchangedCount} unchanged${m.backupDir ? `, backup=${m.backupDir}` : ''}`;
    }
    case 'devmap_history':
      return queryHistory(root, args.query || '').text;
    case 'devmap_add': {
      const created = createNodeFile(root, args);
      return `Created ${created.node.type} "${created.node.id}" -> .devmap/${created.node.file}`;
    }
    case 'devmap_set_status': {
      if (args.chosen_option || args.custom_solution) {
        const res = decideCollision(root, args.id, {
          chosen_option: args.chosen_option,
          custom_solution: args.custom_solution
        });
        return `Updated collision "${args.id}" -> ${res.node.status}`;
      }
      const patch = {};
      if (args.status !== undefined) patch.status = args.status;
      if (args.note !== undefined) patch.note = args.note;
      if (args.code_refs !== undefined) patch.code_refs = args.code_refs;
      if (args.implemented_in !== undefined) patch.implemented_in = args.implemented_in;
      if (args.verify_at !== undefined) patch.verify_at = args.verify_at;
      if (args.i18n_checked !== undefined) patch.i18n_checked = args.i18n_checked;
      const res = updateNodeFile(root, args.id, patch);
      return `Updated "${args.id}" -> ${res.node.status}`;
    }
    case 'devmap_delete': {
      const res = deleteNodeFile(root, args.id);
      return `Deleted "${res.deleted}" -> moved to ${res.trashPath}`;
    }
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

let framingMode = 'ndjson'; // 'lsp' (Content-Length) or 'ndjson'

function writeMessage(msg) {
  const json = JSON.stringify(msg);
  if (framingMode === 'lsp') {
    const byteLen = Buffer.byteLength(json, 'utf8');
    process.stdout.write(`Content-Length: ${byteLen}\r\n\r\n${json}`);
  } else {
    process.stdout.write(`${json}\n`);
  }
}

function handleMessage(msg) {
  if (!msg || typeof msg !== 'object') return;
  const { id, method, params } = msg;

  if (method === 'notifications/initialized' || method === 'initialized') {
    return;
  }

  if (id === undefined) return; // other notification

  if (method === 'initialize') {
    writeMessage({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: params?.protocolVersion || '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: { name: 'devmap', version: '0.5.1' }
      }
    });
    return;
  }

  if (method === 'ping') {
    writeMessage({ jsonrpc: '2.0', id, result: {} });
    return;
  }

  if (method === 'tools/list') {
    writeMessage({
      jsonrpc: '2.0',
      id,
      result: { tools: TOOLS }
    });
    return;
  }

  if (method === 'tools/call') {
    try {
      const text = runTool(params?.name, params?.arguments || {});
      writeMessage({
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text }]
        }
      });
    } catch (err) {
      writeMessage({
        jsonrpc: '2.0',
        id,
        result: {
          isError: true,
          content: [{ type: 'text', text: `Error: ${err.message}` }]
        }
      });
    }
    return;
  }

  writeMessage({
    jsonrpc: '2.0',
    id,
    error: { code: -32601, message: `Method not found: ${method}` }
  });
}

let buffer = Buffer.alloc(0);

function processBuffer() {
  while (buffer.length > 0) {
    const strPreview = buffer.slice(0, Math.min(buffer.length, 32)).toString('utf8');
    if (strPreview.startsWith('Content-Length:')) {
      framingMode = 'lsp';
      const sepIdx = buffer.indexOf('\r\n\r\n');
      const altSepIdx = sepIdx === -1 ? buffer.indexOf('\n\n') : -1;
      const headerEnd = sepIdx !== -1 ? sepIdx : altSepIdx;
      const sepLen = sepIdx !== -1 ? 4 : 2;
      if (headerEnd === -1) return;

      const headerStr = buffer.slice(0, headerEnd).toString('utf8');
      const m = headerStr.match(/Content-Length:\s*(\d+)/i);
      if (!m) {
        buffer = buffer.slice(headerEnd + sepLen);
        continue;
      }
      const contentLen = Number(m[1]);
      const totalLen = headerEnd + sepLen + contentLen;
      if (buffer.length < totalLen) return;

      const bodyStr = buffer.slice(headerEnd + sepLen, totalLen).toString('utf8');
      buffer = buffer.slice(totalLen);
      try {
        handleMessage(JSON.parse(bodyStr));
      } catch {
        // ignore malformed json
      }
    } else {
      const nlIdx = buffer.indexOf('\n');
      if (nlIdx === -1) return;
      const line = buffer.slice(0, nlIdx).toString('utf8').trim();
      buffer = buffer.slice(nlIdx + 1);
      if (!line) continue;
      framingMode = 'ndjson';
      try {
        handleMessage(JSON.parse(line));
      } catch {
        // ignore malformed json
      }
    }
  }
}

process.stdin.on('data', (chunk) => {
  buffer = Buffer.concat([buffer, chunk]);
  processBuffer();
});

process.stdin.resume();
