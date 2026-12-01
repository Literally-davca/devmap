import { buildEffectiveState, loadProject, runChecks } from './graph.mjs';
import { validateNodeId } from './markdown.mjs';

function formatNodeLine(n, extra = '') {
  const flags = [];
  if (n.zone) flags.push(n.zone);
  if (n.effectiveBlocked && n.status !== 'blocked') flags.push('blocked');
  const flagStr = flags.length ? ` [${flags.join(',')}]` : '';
  const tail = extra ? ` | ${extra}` : '';
  return `- ${n.id}${flagStr}: ${n.summary || n.title}${tail}`;
}

export function queryStatus(projectRoot) {
  const { project, nodes, codeGraph } = loadProject(projectRoot);
  const checks = runChecks(projectRoot);
  const { blockingByTarget } = buildEffectiveState(nodes);

  const collisions = nodes.filter((n) => n.type === 'collision');
  const rechecks = collisions.filter((c) => c.status === 'custom_proposal');
  const openBlockers = collisions.filter((c) => c.status === 'open' && c.severity === 'blocker');
  const openWarnings = collisions.filter((c) => c.status === 'open' && c.severity === 'warning');

  const work = nodes
    .filter((n) => n.type === 'feature' || n.type === 'fix')
    .map((n) => ({
      ...n,
      effectiveBlocked: n.status === 'blocked' || (blockingByTarget.get(n.id) || []).length > 0
    }));
  const blocked = work.filter((n) => n.status === 'blocked');
  const inProgress = work.filter((n) => n.status === 'in_progress');
  const approved = work.filter((n) => n.status === 'approved');
  const review = work.filter((n) => n.status === 'review');
  const functionalOk = work.filter((n) => n.status === 'functional_ok');
  const allOpenFixes = work.filter(
    (n) => n.type === 'fix' && n.status !== 'done' && n.status !== 'rejected'
  );
  const openFixes = allOpenFixes.filter((n) => n.status === 'idea' || n.status === 'planned');
  const planned = work.filter((n) => n.type !== 'fix' && n.status === 'planned');
  const ideas = work.filter((n) => n.type !== 'fix' && n.status === 'idea');
  const doneCount = work.filter((n) => n.status === 'done').length;

  const lines = [];
  lines.push(
    `PROJECT: ${project.name} | exposure=${project.exposure} | source=${project.source_visibility}(${project.license}) | lang=${project.devmap_lang} | langs=${project.languages.join(',')} | done=${doneCount}/${work.filter((w) => w.status !== 'rejected').length} | checks=${checks.errors}E/${checks.warnings}W`
  );
  if (codeGraph?.stats) {
    lines.push(
      `CODE_GRAPH: ${codeGraph.stats.files} files, ${codeGraph.stats.symbols} symbols, ${codeGraph.stats.edges} edges (scanned ${codeGraph.scannedAt})`
    );
  }

  if (rechecks.length > 0) {
    lines.push('\nNEEDS_AGENT_RECHECK:');
    for (const c of rechecks) {
      lines.push(formatNodeLine(c, `custom="${c.custom_solution || ''}"`));
    }
  }
  if (openBlockers.length > 0) {
    lines.push('\nOPEN_BLOCKERS (locked until user decides):');
    for (const c of openBlockers) {
      lines.push(formatNodeLine(c, `affects=${c.affects.join(',') || '-'}`));
    }
  }
  if (openWarnings.length > 0) {
    lines.push('\nOPEN_WARNINGS:');
    for (const c of openWarnings) {
      lines.push(formatNodeLine(c, `affects=${c.affects.join(',') || '-'}`));
    }
  }
  if (blocked.length > 0) {
    lines.push('\nBLOCKED:');
    for (const n of blocked) lines.push(formatNodeLine(n));
  }
  if (inProgress.length > 0) {
    lines.push('\nIN_PROGRESS:');
    for (const n of inProgress) lines.push(formatNodeLine(n));
  }
  if (approved.length > 0) {
    lines.push('\nAPPROVED_NEXT:');
    for (const n of approved) lines.push(formatNodeLine(n));
  }
  if (functionalOk.length > 0) {
    lines.push('\nFUNCTIONAL_OK (needs design polish):');
    for (const n of functionalOk) lines.push(formatNodeLine(n, n.polish_note ? `note="${n.polish_note}"` : ''));
  }
  if (review.length > 0) {
    lines.push('\nREVIEW (awaiting user confirmation):');
    for (const n of review) lines.push(formatNodeLine(n));
  }
  if (openFixes.length > 0) {
    lines.push('\nOPEN_FIXES:');
    for (const n of openFixes) lines.push(formatNodeLine(n, `status=${n.status}`));
  }
  if (planned.length > 0) {
    lines.push(`\nPLANNED (${planned.length}, top 12):`);
    for (const n of planned.slice(0, 12)) lines.push(formatNodeLine(n));
  }
  if (ideas.length > 0) {
    lines.push(`\nIDEAS (${ideas.length}, top 5):`);
    for (const n of ideas.slice(0, 5)) lines.push(formatNodeLine(n));
  }

  if (checks.errors > 0) {
    lines.push('\nCHECK_ERRORS:');
    for (const iss of checks.issues.filter((i) => i.level === 'error')) {
      lines.push(`- [${iss.code}] ${iss.message}`);
    }
  }

  if (approved.length > 0 || inProgress.length > 0) {
    lines.push(
      '\nLIFECYCLE: set-status <id> in_progress when starting -> set-status <id> review --implemented "<file#sym>" --verify "<where to check>" + sync && check before replying.'
    );
  }

  return {
    text: lines.join('\n'),
    data: {
      project,
      counts: {
        rechecks: rechecks.length,
        openBlockers: openBlockers.length,
        blocked: blocked.length,
        inProgress: inProgress.length,
        approved: approved.length,
        functionalOk: functionalOk.length,
        review: review.length,
        openFixes: allOpenFixes.length,
        planned: planned.length,
        ideas: ideas.length,
        done: doneCount
      },
      checks
    }
  };
}

function resolveRefEntry(ref, codeGraph) {
  if (!codeGraph) return null;
  const norm = String(ref || '').replace(/\\/g, '/');
  if (codeGraph.symbols?.[norm]) {
    return { kind: 'symbol', symbol: codeGraph.symbols[norm] };
  }
  const hashIdx = norm.indexOf('#');
  if (hashIdx !== -1) {
    const filePart = norm.slice(0, hashIdx);
    const symName = norm.slice(hashIdx + 1);
    const baseName = symName.replace(/@L\d+(?:-\d+)?$/, '');
    const match = Object.values(codeGraph.symbols || {}).find(
      (s) => s.file === filePart && (s.name === symName || s.name === baseName)
    );
    if (match) return { kind: 'symbol', symbol: match };
  }
  if (codeGraph.files?.[norm]) {
    return { kind: 'file', fileKey: norm, file: codeGraph.files[norm] };
  }
  return null;
}

export function queryContext(projectRoot, id) {
  validateNodeId(id);
  const { nodes, codeGraph } = loadProject(projectRoot);
  const node = nodes.find((n) => n.id === id);
  if (!node) {
    const err = new Error(`Node "${id}" not found.`);
    err.statusCode = 404;
    throw err;
  }

  const relatedCollisions = nodes.filter(
    (n) =>
      n.type === 'collision' &&
      (n.affects.includes(id) || n.links.includes(id) || node.links.includes(n.id))
  );

  const linkedNodes = nodes.filter(
    (n) =>
      n.id !== id &&
      n.type !== 'collision' &&
      (node.links.includes(n.id) || n.links.includes(id) || node.affects.includes(n.id))
  );

  const refs = [...new Set([...node.code_refs, ...node.implemented_in, ...node.affects])];
  const resolvedRefs = [];
  for (const r of refs) {
    const hit = resolveRefEntry(r, codeGraph);
    if (!hit) {
      if (r.includes('/') || r.includes('.') || r.includes('#')) {
        resolvedRefs.push({ ref: r, missing: true });
      }
      continue;
    }
    if (hit.kind === 'symbol') {
      const s = hit.symbol;
      resolvedRefs.push({
        ref: s.id,
        loc: `${s.file}:${s.startLine}-${s.endLine}`,
        kind: s.kind,
        signature: s.signature,
        calls: (s.calls || []).slice(0, 8),
        calledBy: (s.calledBy || []).slice(0, 8)
      });
    } else {
      resolvedRefs.push({
        ref: hit.fileKey,
        loc: `${hit.fileKey}:1-${hit.file.lineCount}`,
        kind: 'file',
        symbols: (hit.file.symbols || []).slice(0, 12).map((s) => `${s.name} (L${s.startLine}-${s.endLine})`)
      });
    }
  }

  const lines = [];
  lines.push(`NODE: ${node.id} (${node.type}) | status=${node.status} | zone=${node.zone}`);
  lines.push(`TITLE: ${node.title}`);
  lines.push(`SUMMARY: ${node.summary}`);
  if (node.done_note) lines.push(`DONE_NOTE: ${node.done_note}`);
  if (node.polish_note) lines.push(`POLISH_NOTE: ${node.polish_note}`);
  if (node.rejected_reason) lines.push(`REJECTED_REASON: ${node.rejected_reason}`);
  if (node.verify_at && node.verify_at.length > 0) {
    lines.push('VERIFY_AT:');
    for (const loc of node.verify_at) lines.push(`- ${loc}`);
  }
  lines.push(`FILE: .devmap/${node.file}`);

  if (relatedCollisions.length > 0) {
    lines.push('\nCOLLISIONS:');
    for (const c of relatedCollisions) {
      lines.push(`- ${c.id} [${c.severity}/${c.status}/${c.collision_type}]: ${c.summary}`);
      if (c.chosen_option) lines.push(`  chosen_option: ${c.chosen_option}`);
      if (c.custom_solution) lines.push(`  custom_solution: ${c.custom_solution}`);
      for (const opt of c.options) {
        lines.push(`  * ${opt.id}${opt.recommended ? ' (recommended)' : ''}: ${opt.label} — ${opt.summary}`);
      }
    }
  }

  if (linkedNodes.length > 0) {
    lines.push('\nLINKED_NODES:');
    for (const ln of linkedNodes) {
      lines.push(`- ${ln.id} (${ln.type}/${ln.status}/${ln.zone}): ${ln.summary}`);
    }
  }

  if (resolvedRefs.length > 0) {
    lines.push('\nCODE_LOCATIONS (read only these line ranges):');
    for (const r of resolvedRefs) {
      if (r.missing) {
        lines.push(`- ${r.ref} [MISSING]`);
      } else if (r.kind === 'file') {
        lines.push(`- ${r.loc} [file] symbols: ${r.symbols.join(', ') || 'none'}`);
      } else {
        lines.push(`- ${r.loc} [${r.kind}] ${r.signature}`);
        if (r.calls.length) lines.push(`  calls: ${r.calls.join(', ')}`);
        if (r.calledBy.length) lines.push(`  calledBy: ${r.calledBy.join(', ')}`);
      }
    }
  }

  if (node.body.trim()) {
    lines.push('\nBODY:');
    lines.push(node.body.trim());
  }

  return {
    text: lines.join('\n'),
    data: { node, relatedCollisions, linkedNodes, resolvedRefs }
  };
}

export function queryFind(projectRoot, query, options = {}) {
  const { nodes, codeGraph } = loadProject(projectRoot);
  const q = String(query || '').trim().toLowerCase();
  const limit = Number(options.limit) > 0 ? Number(options.limit) : 15;
  const kindFilter = options.kind ? String(options.kind).toLowerCase() : null;

  const nodeHits = nodes
    .filter(
      (n) =>
        !q ||
        n.id.toLowerCase().includes(q) ||
        n.title.toLowerCase().includes(q) ||
        n.summary.toLowerCase().includes(q)
    )
    .slice(0, limit);

  const symHits = [];
  if (codeGraph?.symbols) {
    for (const sym of Object.values(codeGraph.symbols)) {
      if (kindFilter && sym.kind.toLowerCase() !== kindFilter) continue;
      if (
        !q ||
        sym.id.toLowerCase().includes(q) ||
        sym.name.toLowerCase().includes(q) ||
        sym.signature.toLowerCase().includes(q)
      ) {
        symHits.push(sym);
        if (symHits.length >= limit) break;
      }
    }
  }

  const lines = [];
  if (nodeHits.length > 0) {
    lines.push('NODES:');
    for (const n of nodeHits) {
      lines.push(`- ${n.id} (${n.type}/${n.status}/${n.zone}): ${n.summary}`);
    }
  }
  if (symHits.length > 0) {
    lines.push('CODE_SYMBOLS:');
    for (const s of symHits) {
      lines.push(
        `- ${s.file}:${s.startLine}-${s.endLine} [${s.kind}] ${s.id} (calledBy:${(s.calledBy || []).length} calls:${(s.calls || []).length})`
      );
    }
  }
  if (lines.length === 0) lines.push(`No matches for "${query}".`);

  return {
    text: lines.join('\n'),
    data: { nodes: nodeHits, symbols: symHits }
  };
}

export function queryImpact(projectRoot, target) {
  const { nodes, codeGraph } = loadProject(projectRoot);
  const t = String(target || '').trim();
  const touchedFiles = new Set();
  const touchedSymbols = new Set();

  if (codeGraph) {
    // Match symbol ID, file key, or substring
    if (codeGraph.symbols?.[t]) {
      const sym = codeGraph.symbols[t];
      touchedSymbols.add(sym.id);
      touchedFiles.add(sym.file);
      for (const c of sym.calledBy || []) {
        touchedSymbols.add(c);
        if (codeGraph.symbols[c]) touchedFiles.add(codeGraph.symbols[c].file);
      }
      for (const c of sym.calls || []) {
        touchedSymbols.add(c);
        if (codeGraph.symbols[c]) touchedFiles.add(codeGraph.symbols[c].file);
      }
    } else if (codeGraph.files?.[t]) {
      touchedFiles.add(t);
    } else {
      const q = t.toLowerCase();
      for (const sym of Object.values(codeGraph.symbols || {})) {
        if (sym.id.toLowerCase().includes(q) || sym.name.toLowerCase() === q) {
          touchedSymbols.add(sym.id);
          touchedFiles.add(sym.file);
          for (const c of sym.calledBy || []) touchedSymbols.add(c);
        }
      }
      for (const fk of Object.keys(codeGraph.files || {})) {
        if (fk.toLowerCase().includes(q)) touchedFiles.add(fk);
      }
    }

    // 1-hop file importers
    const seedFiles = new Set(touchedFiles);
    for (const [fk, fObj] of Object.entries(codeGraph.files || {})) {
      if ((fObj.resolvedImports || []).some((imp) => seedFiles.has(imp))) {
        touchedFiles.add(fk);
      }
    }
  }

  // Semantic nodes touching any of these or matching target id
  const affectedNodes = nodes.filter((n) => {
    if (n.id === t || n.links.includes(t) || n.affects.includes(t)) return true;
    const refs = [...n.code_refs, ...n.implemented_in, ...n.affects];
    return refs.some((r) => touchedSymbols.has(r) || touchedFiles.has(r.split('#')[0]));
  });

  const zones = [...new Set(affectedNodes.map((n) => n.zone))];
  const lines = [`IMPACT FOR: ${t}`];
  lines.push(`TOUCHED_ZONES: ${zones.join(', ') || 'none'}`);
  if (zones.includes('public') && zones.includes('internal')) {
    lines.push('ALERT: Crosses public <-> internal zone boundary!');
  }

  lines.push('\nAFFECTED_NODES:');
  if (affectedNodes.length === 0) lines.push('- (none)');
  for (const n of affectedNodes) {
    lines.push(`- ${n.id} (${n.type}/${n.status}/${n.zone}): ${n.summary}`);
  }

  lines.push('\nTOUCHED_SYMBOLS (top 20):');
  const symList = [...touchedSymbols].slice(0, 20);
  if (symList.length === 0) lines.push('- (none)');
  for (const sid of symList) {
    const s = codeGraph?.symbols?.[sid];
    if (s) lines.push(`- ${s.file}:${s.startLine}-${s.endLine} [${s.kind}] ${s.id}`);
    else lines.push(`- ${sid}`);
  }

  lines.push('\nTOUCHED_FILES (top 20):');
  const fileList = [...touchedFiles].slice(0, 20);
  if (fileList.length === 0) lines.push('- (none)');
  for (const fk of fileList) lines.push(`- ${fk}`);

  return {
    text: lines.join('\n'),
    data: {
      target: t,
      zones,
      affectedNodes,
      touchedSymbols: symList,
      touchedFiles: fileList
    }
  };
}

export function queryHistory(projectRoot, query = '') {
  const { nodes } = loadProject(projectRoot);
  const q = String(query || '').trim().toLowerCase();

  const matches = nodes.filter((n) => {
    const isHistorical = n.status === 'done' || n.status === 'rejected' || n.status === 'resolved';
    if (!isHistorical) return false;
    if (!q) return true;
    return (
      n.id.toLowerCase().includes(q) ||
      n.title.toLowerCase().includes(q) ||
      n.summary.toLowerCase().includes(q) ||
      (n.done_note || '').toLowerCase().includes(q) ||
      (n.rejected_reason || '').toLowerCase().includes(q) ||
      n.code_refs.some((r) => r.toLowerCase().includes(q)) ||
      n.implemented_in.some((r) => r.toLowerCase().includes(q))
    );
  });

  const lines = [`HISTORY (${matches.length}):`];
  for (const n of matches) {
    const note = n.done_note
      ? `done_note="${n.done_note}"`
      : n.rejected_reason
        ? `rejected="${n.rejected_reason}"`
        : n.chosen_option
          ? `chosen=${n.chosen_option}`
          : '';
    lines.push(`- ${n.id} (${n.type}/${n.status}): ${n.summary}${note ? ' | ' + note : ''}`);
  }
  return { text: lines.join('\n'), data: matches };
}

function getBucketForFile(fileKey) {
  const parts = fileKey.split('/');
  if (parts[0].startsWith('@')) {
    if (parts.length <= 2) return `${parts[0]}/(root)`;
    const second = ['src', 'app', 'packages', 'lib', 'server', 'client'].includes(parts[1]) && parts.length > 3
      ? `${parts[1]}/${parts[2]}`
      : parts[1];
    return `${parts[0]}/${second}`;
  }
  if (parts.length === 1) return '(root)';
  if (['src', 'app', 'packages', 'lib', 'server', 'client', 'apps', 'services'].includes(parts[0]) && parts.length > 2) {
    return `${parts[0]}/${parts[1]}`;
  }
  return parts[0];
}

export function queryBlueprint(projectRoot, options = {}) {
  const { project, nodes, codeGraph } = loadProject(projectRoot);
  if (!codeGraph) {
    return {
      text: 'CODE_GRAPH missing. Run "devmap sync" first.',
      data: { project, buckets: [], endpoints: [], tables: [], hubs: [], crossDeps: [] }
    };
  }

  const repoFilter = options.repo ? String(options.repo).trim() : '';
  const filterPrefix = repoFilter
    ? repoFilter === 'local'
      ? null
      : (repoFilter.startsWith('@') ? repoFilter : `@${repoFilter}`) + '/'
    : null;

  const modules = nodes.filter((n) => n.type === 'module');
  const bucketsMap = new Map();
  const fileToBucket = new Map();

  for (const [fk, fObj] of Object.entries(codeGraph.files || {})) {
    if (repoFilter === 'local' && fk.startsWith('@')) continue;
    if (filterPrefix && !fk.startsWith(filterPrefix)) continue;

    const bucket = getBucketForFile(fk);
    fileToBucket.set(fk, bucket);
    if (!bucketsMap.has(bucket)) {
      bucketsMap.set(bucket, {
        bucket,
        files: 0,
        symbols: 0,
        langs: new Set(),
        topSymbols: [],
        mappedModules: new Set()
      });
    }
    const b = bucketsMap.get(bucket);
    b.files++;
    b.langs.add(fObj.lang);

    for (const m of modules) {
      const refs = [...m.code_refs, ...m.affects];
      if (refs.some((r) => r.split('#')[0] === fk || r.startsWith(bucket))) {
        b.mappedModules.add(`${m.id}[${m.zone}]`);
      }
    }
  }

  const endpoints = [];
  const tables = [];
  const hubs = [];

  for (const sym of Object.values(codeGraph.symbols || {})) {
    if (!fileToBucket.has(sym.file)) continue;
    const bucket = fileToBucket.get(sym.file);
    const b = bucketsMap.get(bucket);
    b.symbols++;
    b.topSymbols.push(sym);

    if (sym.kind === 'endpoint') {
      endpoints.push({ id: sym.id, loc: `${sym.file}:${sym.startLine}-${sym.endLine}`, name: sym.name });
    } else if (sym.kind === 'table' || sym.kind === 'view' || sym.kind === 'policy') {
      tables.push({ id: sym.id, kind: sym.kind, loc: `${sym.file}:${sym.startLine}-${sym.endLine}`, name: sym.name });
    }
    if ((sym.calledBy || []).length > 0) {
      hubs.push({
        id: sym.id,
        loc: `${sym.file}:${sym.startLine}-${sym.endLine}`,
        calledBy: sym.calledBy.length,
        calls: (sym.calls || []).length
      });
    }
  }

  hubs.sort((a, b) => b.calledBy - a.calledBy);

  const crossCounts = new Map();
  for (const e of codeGraph.edges || []) {
    if (e.type !== 'imports') continue;
    const bFrom = fileToBucket.get(e.from);
    const bTo = fileToBucket.get(e.to);
    if (!bFrom || !bTo || bFrom === bTo) continue;
    const k = `${bFrom} -> ${bTo}`;
    crossCounts.set(k, (crossCounts.get(k) || 0) + 1);
  }
  const crossDeps = [...crossCounts.entries()]
    .map(([edge, count]) => ({ edge, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);

  const buckets = [...bucketsMap.values()]
    .sort((a, b) => b.files - a.files || a.bucket.localeCompare(b.bucket))
    .map((b) => {
      const top = b.topSymbols
        .sort((x, y) => (y.calledBy?.length || 0) - (x.calledBy?.length || 0) || Number(y.exported) - Number(x.exported))
        .slice(0, 3)
        .map((s) => `${s.name}(L${s.startLine})`);
      return {
        bucket: b.bucket,
        files: b.files,
        symbols: b.symbols,
        langs: [...b.langs],
        mappedModules: [...b.mappedModules],
        topSymbols: top
      };
    });

  const lines = [];
  lines.push(
    `BLUEPRINT: ${project.name} | exposure=${project.exposure} | source=${project.source_visibility}(${project.license}) | lang=${project.devmap_lang}`
  );
  lines.push(`BUCKETS (${buckets.length}):`);
  for (const b of buckets.slice(0, 25)) {
    const modTag = b.mappedModules.length ? ` | mapped=${b.mappedModules.join(',')}` : ' | mapped=UNMAPPED';
    const topTag = b.topSymbols.length ? ` | top=${b.topSymbols.join(',')}` : '';
    lines.push(`- ${b.bucket}: ${b.files} files, ${b.symbols} syms [${b.langs.join(',')}]${modTag}${topTag}`);
  }
  if (endpoints.length > 0) {
    lines.push(`\nENDPOINTS (${endpoints.length}, top 15):`);
    for (const ep of endpoints.slice(0, 15)) {
      lines.push(`- ${ep.loc} ${ep.name}`);
    }
  }
  if (tables.length > 0) {
    lines.push(`\nSQL_OBJECTS (${tables.length}, top 15):`);
    for (const tb of tables.slice(0, 15)) {
      lines.push(`- ${tb.loc} [${tb.kind}] ${tb.name}`);
    }
  }
  if (hubs.length > 0) {
    lines.push(`\nTOP_HUBS (top 10):`);
    for (const h of hubs.slice(0, 10)) {
      lines.push(`- ${h.loc} ${h.id} (calledBy:${h.calledBy}, calls:${h.calls})`);
    }
  }
  if (crossDeps.length > 0) {
    lines.push(`\nBUCKET_DEPS (top 15):`);
    for (const d of crossDeps.slice(0, 15)) {
      lines.push(`- ${d.edge} (${d.count})`);
    }
  }

  return {
    text: lines.join('\n'),
    data: { project, buckets, endpoints, tables, hubs: hubs.slice(0, 15), crossDeps }
  };
}
