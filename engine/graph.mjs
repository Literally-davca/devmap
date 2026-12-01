import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  atomicWriteFile,
  parseFrontmatter,
  parseSimpleYaml,
  slugifyId,
  stringifyFrontmatter,
  stringifySimpleYaml,
  validateNodeId
} from './markdown.mjs';
import { collectFiles, scanCodebase } from './scanner.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const SCHEMA_VERSION = 2;

export const TYPE_TO_DIR = {
  module: 'modules',
  feature: 'features',
  fix: 'fixes',
  collision: 'collisions'
};

export const VALID_TYPES = new Set(['concept', 'design', 'module', 'feature', 'fix', 'collision']);
export const VALID_ZONES = new Set(['public', 'auth', 'internal']);
export const VALID_WORK_STATUSES = new Set([
  'idea',
  'planned',
  'blocked',
  'approved',
  'in_progress',
  'review',
  'functional_ok',
  'done',
  'rejected'
]);
export const VALID_COLLISION_STATUSES = new Set([
  'open',
  'custom_proposal',
  'resolved',
  'dismissed'
]);

export function defaultZoneForProfile(profile) {
  if (profile === 'public') return 'public';
  if (profile === 'private') return 'internal';
  return 'auth';
}

function asStringArray(val) {
  if (!Array.isArray(val)) return [];
  return val.map((x) => String(x).trim()).filter(Boolean);
}

function normalizeOptions(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((o) => o && typeof o === 'object')
    .map((o, idx) => ({
      ...o,
      id: String(o.id || String.fromCharCode(65 + idx)),
      label: String(o.label || `Option ${idx + 1}`),
      summary: String(o.summary || ''),
      pros: asStringArray(o.pros),
      cons: asStringArray(o.cons),
      recommended: Boolean(o.recommended)
    }));
}

export function getNodeFilePath(projectRoot, type, id) {
  const devmapDir = path.join(projectRoot, '.devmap');
  if (type === 'concept') return path.join(devmapDir, 'concept.md');
  if (type === 'design') return path.join(devmapDir, 'design.md');
  const subdir = TYPE_TO_DIR[type];
  if (!subdir) {
    const err = new Error(`Unsupported node type: ${type}`);
    err.statusCode = 400;
    throw err;
  }
  validateNodeId(id);
  return path.join(devmapDir, subdir, `${id}.md`);
}

function readMarkdownNode(absPath, projectRoot, fallbackType, fallbackId, defaultZone) {
  const raw = fs.readFileSync(absPath, 'utf8');
  const stat = fs.statSync(absPath);
  const { data, body } = parseFrontmatter(raw);
  const type = VALID_TYPES.has(data.type) ? data.type : fallbackType;
  const id = String(data.id || fallbackId);

  let status = data.status ? String(data.status) : '';
  if (type === 'collision') {
    if (!VALID_COLLISION_STATUSES.has(status)) status = 'open';
  } else if (type === 'feature' || type === 'fix') {
    if (!VALID_WORK_STATUSES.has(status)) status = 'idea';
  } else {
    if (!status) status = 'active';
  }

  const zone = VALID_ZONES.has(data.zone) ? data.zone : defaultZone;
  const relFile = path.relative(path.join(projectRoot, '.devmap'), absPath).split(path.sep).join('/');

  return {
    id,
    type,
    title: String(data.title || id),
    summary: String(data.summary || ''),
    status,
    zone,
    file: relFile,
    absPath,
    links: asStringArray(data.links),
    affects: asStringArray(data.affects),
    code_refs: asStringArray(data.code_refs),
    implemented_in: asStringArray(data.implemented_in),
    verify_at: asStringArray(data.verify_at),
    severity: data.severity === 'warning' ? 'warning' : 'blocker',
    collision_type: data.collision_type ? String(data.collision_type) : 'technical',
    options: type === 'collision' ? normalizeOptions(data.options) : [],
    chosen_option: data.chosen_option ? String(data.chosen_option) : null,
    custom_solution: data.custom_solution ? String(data.custom_solution) : null,
    done_note: data.done_note ? String(data.done_note) : null,
    polish_note: data.polish_note ? String(data.polish_note) : null,
    rejected_reason: data.rejected_reason ? String(data.rejected_reason) : null,
    guard: Boolean(data.guard),
    i18n_checked: Boolean(data.i18n_checked),
    archived: Boolean(type === 'fix' && status === 'done'),
    updatedAt: data.updated_at ? String(data.updated_at) : stat.mtime.toISOString(),
    frontmatter: data,
    body
  };
}

export function loadCodeGraph(projectRoot) {
  const cgPath = path.join(projectRoot, '.devmap', 'code-graph.json');
  if (!fs.existsSync(cgPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(cgPath, 'utf8'));
  } catch {
    return null;
  }
}

export function loadProject(projectRoot) {
  const devmapDir = path.join(projectRoot, '.devmap');
  const projectYamlPath = path.join(devmapDir, 'project.yaml');
  if (!fs.existsSync(projectYamlPath)) {
    const err = new Error(`No .devmap/project.yaml found in ${projectRoot}. Run "devmap init" first.`);
    err.statusCode = 404;
    throw err;
  }

  const rawYaml = fs.readFileSync(projectYamlPath, 'utf8');
  const projectMeta = parseSimpleYaml(rawYaml);
  const rawExposure = projectMeta.exposure || projectMeta.profile;
  const exposure = ['public', 'private', 'hybrid'].includes(rawExposure)
    ? rawExposure
    : 'hybrid';
  const rawSource = projectMeta.source_visibility;
  const source_visibility = ['open-source', 'source-available', 'closed'].includes(rawSource)
    ? rawSource
    : !projectMeta.exposure && projectMeta.profile === 'public'
      ? 'open-source'
      : 'closed';
  const defaultLicense =
    source_visibility === 'open-source'
      ? 'MIT'
      : source_visibility === 'source-available'
        ? 'Custom'
        : 'Proprietary';
  const license = projectMeta.license ? String(projectMeta.license) : defaultLicense;
  const devmap_lang = projectMeta.devmap_lang ? String(projectMeta.devmap_lang) : 'en';
  const defaultZone = defaultZoneForProfile(exposure);
  const languages = asStringArray(projectMeta.languages);
  const defaultGit =
    source_visibility === 'open-source' || source_visibility === 'source-available' || exposure !== 'private'
      ? 'ignore'
      : 'commit';
  const project = {
    name: String(projectMeta.name || path.basename(projectRoot)),
    exposure,
    profile: exposure,
    source_visibility,
    license,
    devmap_lang,
    languages: languages.length > 0 ? languages : ['en'],
    git_policy: projectMeta.git_policy ? String(projectMeta.git_policy) : defaultGit,
    external_repos: Array.isArray(projectMeta.external_repos) ? projectMeta.external_repos : []
  };

  const nodes = [];
  const conceptPath = path.join(devmapDir, 'concept.md');
  if (fs.existsSync(conceptPath)) {
    nodes.push(readMarkdownNode(conceptPath, projectRoot, 'concept', 'concept', defaultZone));
  }
  const designPath = path.join(devmapDir, 'design.md');
  if (fs.existsSync(designPath)) {
    nodes.push(readMarkdownNode(designPath, projectRoot, 'design', 'design', defaultZone));
  }

  for (const [type, subdir] of Object.entries(TYPE_TO_DIR)) {
    const dirPath = path.join(devmapDir, subdir);
    if (!fs.existsSync(dirPath)) continue;
    const files = fs.readdirSync(dirPath).filter((f) => f.endsWith('.md')).sort();
    for (const file of files) {
      const absPath = path.join(dirPath, file);
      const fallbackId = file.replace(/\.md$/, '');
      nodes.push(readMarkdownNode(absPath, projectRoot, type, fallbackId, defaultZone));
    }
  }

  const codeGraph = loadCodeGraph(projectRoot);
  return { project, nodes, codeGraph };
}

export function buildEffectiveState(nodes) {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const blockingByTarget = new Map();

  for (const n of nodes) {
    if (n.type !== 'collision') continue;
    if (n.status !== 'open' && n.status !== 'custom_proposal') continue;
    if (n.severity !== 'blocker') continue;

    const targets = new Set([...n.affects, ...n.links]);
    for (const other of nodes) {
      if (other.id !== n.id && other.links.includes(n.id)) {
        targets.add(other.id);
      }
    }
    for (const tid of targets) {
      if (!nodeMap.has(tid)) continue;
      if (!blockingByTarget.has(tid)) blockingByTarget.set(tid, []);
      blockingByTarget.get(tid).push(n.id);
    }
  }

  return { nodeMap, blockingByTarget };
}

export function syncGraph(projectRoot, options = {}) {
  const devmapDir = path.join(projectRoot, '.devmap');
  const codeGraphPath = path.join(devmapDir, 'code-graph.json');
  let codeGraph = null;
  if (options.scan || !fs.existsSync(codeGraphPath)) {
    codeGraph = scanCodebase(projectRoot, { full: Boolean(options.full) });
  }

  const loaded = loadProject(projectRoot);
  if (!codeGraph) codeGraph = loaded.codeGraph;
  const { nodes } = loaded;
  const { blockingByTarget } = buildEffectiveState(nodes);

  const compactNodes = nodes.map((n) => {
    const blockingCollisions = blockingByTarget.get(n.id) || [];
    return {
      id: n.id,
      type: n.type,
      title: n.title,
      summary: n.summary,
      status: n.status,
      effectiveBlocked: n.status === 'blocked' || blockingCollisions.length > 0,
      blockingCollisions,
      zone: n.zone,
      file: n.file,
      links: n.links,
      affects: n.affects,
      code_refs: n.code_refs,
      implemented_in: n.implemented_in,
      verify_at: n.verify_at.length > 0 ? n.verify_at : undefined,
      severity: n.type === 'collision' ? n.severity : undefined,
      collision_type: n.type === 'collision' ? n.collision_type : undefined,
      chosen_option: n.type === 'collision' ? n.chosen_option : undefined,
      custom_solution: n.type === 'collision' ? n.custom_solution : undefined,
      guard: n.guard || undefined,
      i18n_checked: n.i18n_checked || undefined,
      archived: n.archived || undefined,
      done_note: n.done_note || undefined,
      polish_note: n.polish_note || undefined,
      rejected_reason: n.rejected_reason || undefined,
      updatedAt: n.updatedAt
    };
  });

  const edges = [];
  const edgeKeys = new Set();
  function addEdge(from, to, type) {
    if (!from || !to || from === to) return;
    const k = `${from}->${to}:${type}`;
    if (edgeKeys.has(k)) return;
    edgeKeys.add(k);
    edges.push({ from, to, type });
  }

  const nodeIds = new Set(compactNodes.map((n) => n.id));
  for (const n of compactNodes) {
    for (const target of n.links) {
      if (nodeIds.has(target)) addEdge(n.id, target, 'link');
    }
    for (const target of n.affects) {
      if (nodeIds.has(target)) {
        addEdge(n.id, target, n.type === 'collision' ? 'collision_affects' : 'affects');
      } else if (/[/.#]/.test(target)) {
        addEdge(n.id, target, 'code_ref');
      }
    }
    for (const ref of n.code_refs) {
      addEdge(n.id, ref, 'code_ref');
    }
    for (const ref of n.implemented_in) {
      addEdge(n.id, ref, 'implemented_in');
    }
  }

  const workNodes = compactNodes.filter((n) => n.type === 'feature' || n.type === 'fix');
  const activeWork = workNodes.filter((n) => n.status !== 'rejected');
  const doneCount = activeWork.filter((n) => n.status === 'done').length;
  const functionalOkCount = activeWork.filter((n) => n.status === 'functional_ok').length;
  const openCollisions = compactNodes.filter(
    (n) => n.type === 'collision' && (n.status === 'open' || n.status === 'custom_proposal')
  );

  const stats = {
    totalNodes: compactNodes.length,
    features: compactNodes.filter((n) => n.type === 'feature').length,
    fixes: compactNodes.filter((n) => n.type === 'fix').length,
    archivedFixes: compactNodes.filter((n) => n.type === 'fix' && n.archived).length,
    modules: compactNodes.filter((n) => n.type === 'module').length,
    openCollisions: openCollisions.length,
    openBlockers: openCollisions.filter((c) => c.severity === 'blocker').length,
    customProposals: openCollisions.filter((c) => c.status === 'custom_proposal').length,
    done: doneCount,
    functional_ok: functionalOkCount,
    review: activeWork.filter((n) => n.status === 'review').length,
    in_progress: activeWork.filter((n) => n.status === 'in_progress').length,
    approved: activeWork.filter((n) => n.status === 'approved').length,
    progressPct: activeWork.length > 0 ? Math.round((doneCount / activeWork.length) * 100) : 0
  };

  const graph = {
    version: 1,
    syncedAt: new Date().toISOString(),
    project: loaded.project,
    stats,
    nodes: compactNodes,
    edges,
    codeStats: codeGraph?.stats || null
  };

  atomicWriteFile(path.join(devmapDir, 'graph.json'), JSON.stringify(graph, null, 2));
  return graph;
}

function checkCodeRefExists(ref, codeGraph) {
  if (!codeGraph) return true; // skip if code-graph hasn't been scanned yet
  const norm = String(ref || '').replace(/\\/g, '/');
  const hashIdx = norm.indexOf('#');
  if (hashIdx === -1) {
    return Boolean(codeGraph.files?.[norm] || codeGraph.symbols?.[norm]);
  }
  const filePart = norm.slice(0, hashIdx);
  if (codeGraph.symbols?.[norm]) return true;
  // Also allow file#symbol (or file#symbol@L10) matching file + symbol name
  if (codeGraph.files?.[filePart]) {
    const symName = norm.slice(hashIdx + 1);
    const baseName = symName.replace(/@L\d+(?:-\d+)?$/, '');
    return (codeGraph.files[filePart].symbols || []).some(
      (s) => s.name === symName || s.name === baseName
    );
  }
  return false;
}

export function runChecks(projectRoot) {
  const { project, nodes, codeGraph } = loadProject(projectRoot);
  const { nodeMap, blockingByTarget } = buildEffectiveState(nodes);
  const issues = [];

  // 1. Blocker lock violations
  for (const n of nodes) {
    if (n.type !== 'feature' && n.type !== 'fix') continue;
    if (n.status === 'approved' || n.status === 'in_progress') {
      const blockers = blockingByTarget.get(n.id) || [];
      if (blockers.length > 0) {
        issues.push({
          level: 'error',
          code: 'BLOCKER_LOCK',
          nodeId: n.id,
          message: `${n.id} is "${n.status}" while blocked by open blocker collision(s): ${blockers.join(', ')}`
        });
      }
    }
  }

  // 2. Custom proposals awaiting agent re-check
  for (const n of nodes) {
    if (n.type === 'collision' && n.status === 'custom_proposal') {
      issues.push({
        level: 'warning',
        code: 'CUSTOM_PROPOSAL_PENDING',
        nodeId: n.id,
        message: `Collision ${n.id} has a user custom_solution awaiting agent review.`
      });
    }
  }

  // 3. Security zone boundary checks (public/hybrid exposure)
  if (project.exposure === 'public' || project.exposure === 'hybrid') {
    const resolvedSecurityLinks = new Set();
    for (const n of nodes) {
      if (n.type === 'collision' && n.collision_type === 'security' && n.status === 'resolved') {
        for (const a of [...n.affects, ...n.links]) resolvedSecurityLinks.add(a);
      }
    }

    // Map code files/symbols to semantic node zones
    const codeOwnerZones = new Map();
    for (const n of nodes) {
      if (n.type === 'collision') continue;
      for (const ref of [...n.code_refs, ...n.implemented_in]) {
        codeOwnerZones.set(ref, n);
        const fileOnly = ref.split('#')[0];
        if (!codeOwnerZones.has(fileOnly)) codeOwnerZones.set(fileOnly, n);
      }
    }

    for (const n of nodes) {
      if (n.zone !== 'public' || n.type === 'collision' || n.guard) continue;
      for (const targetId of n.links) {
        const target = nodeMap.get(targetId);
        if (!target || target.type === 'collision') continue;
        if (target.zone === 'internal' && !target.guard) {
          const excused = resolvedSecurityLinks.has(n.id) && resolvedSecurityLinks.has(target.id);
          if (!excused) {
            issues.push({
              level: 'error',
              code: 'ZONE_VIOLATION',
              nodeId: n.id,
              message: `Public node "${n.id}" links directly to internal node "${target.id}" without guard:true or resolved security collision.`
            });
          }
        }
      }

      if (codeGraph) {
        for (const ref of [...n.code_refs, ...n.implemented_in]) {
          const sym = codeGraph.symbols?.[ref];
          if (!sym) continue;
          for (const calleeId of sym.calls || []) {
            const owner = codeOwnerZones.get(calleeId) || codeOwnerZones.get(calleeId.split('#')[0]);
            if (owner && owner.zone === 'internal' && !owner.guard) {
              const excused = resolvedSecurityLinks.has(n.id) && resolvedSecurityLinks.has(owner.id);
              if (!excused) {
                issues.push({
                  level: 'error',
                  code: 'ZONE_CODE_VIOLATION',
                  nodeId: n.id,
                  message: `Public node "${n.id}" (${ref}) calls "${calleeId}" owned by internal node "${owner.id}" without guard:true.`
                });
              }
            }
          }
        }
      }
    }
  }

  // 4. Broken node links & code_refs / implemented_in
  for (const n of nodes) {
    for (const targetId of n.links) {
      if (!nodeMap.has(targetId)) {
        issues.push({
          level: 'warning',
          code: 'BROKEN_NODE_LINK',
          nodeId: n.id,
          message: `Node "${n.id}" links to missing node "${targetId}".`
        });
      }
    }
    for (const target of n.affects) {
      if (nodeMap.has(target)) continue;
      if (/[/.#]/.test(target)) {
        if (codeGraph && !checkCodeRefExists(target, codeGraph)) {
          issues.push({
            level: 'warning',
            code: 'BROKEN_CODE_REF',
            nodeId: n.id,
            message: `Node "${n.id}" references missing code symbol/file "${target}". Run sync or update refs.`
          });
        }
      } else {
        issues.push({
          level: 'warning',
          code: 'BROKEN_NODE_LINK',
          nodeId: n.id,
          message: `Node "${n.id}" affects missing node "${target}".`
        });
      }
    }
  }

  if (codeGraph) {
    for (const n of nodes) {
      for (const ref of [...n.code_refs, ...n.implemented_in]) {
        if (!checkCodeRefExists(ref, codeGraph)) {
          issues.push({
            level: 'warning',
            code: 'BROKEN_CODE_REF',
            nodeId: n.id,
            message: `Node "${n.id}" references missing code symbol/file "${ref}". Run sync or update refs.`
          });
        }
      }
    }

    // 5. Stale code-graph check (new, modified, or deleted local files)
    const scannedMs = Date.parse(codeGraph.scannedAt || 0);
    if (Number.isFinite(scannedMs) && scannedMs > 0) {
      let staleCount = 0;
      const currentFiles = collectFiles(projectRoot, '');
      const currentKeySet = new Set();
      for (const entry of currentFiles) {
        currentKeySet.add(entry.key);
        const cached = codeGraph.files?.[entry.key];
        if (!cached || entry.mtimeMs > scannedMs + 1000) {
          staleCount++;
          if (staleCount >= 5) break;
        }
      }
      if (staleCount < 5) {
        for (const fk of Object.keys(codeGraph.files || {})) {
          if (fk.startsWith('@')) continue;
          if (!currentKeySet.has(fk)) {
            staleCount++;
            if (staleCount >= 5) break;
          }
        }
      }
      if (staleCount > 0) {
        issues.push({
          level: 'warning',
          code: 'STALE_CODE_GRAPH',
          nodeId: null,
          message: `Code files changed since last scan (${staleCount}+ files). Run "devmap sync".`
        });
      }
    }
  }

  // 6. Optional i18n check
  if (project.languages.length > 1) {
    for (const n of nodes) {
      if (n.type === 'feature' && (n.status === 'review' || n.status === 'in_progress') && !n.i18n_checked) {
        issues.push({
          level: 'info',
          code: 'I18N_UNCHECKED',
          nodeId: n.id,
          message: `Feature "${n.id}" is "${n.status}" in multi-language project (${project.languages.join(',')}) without i18n_checked: true.`
        });
      }
    }
  }

  // 7. Open-source / source-available .gitignore protection
  if (project.source_visibility === 'open-source' || project.source_visibility === 'source-available') {
    const gitignorePath = path.join(projectRoot, '.gitignore');
    let hasIgnore = false;
    if (fs.existsSync(gitignorePath)) {
      const giLines = fs.readFileSync(gitignorePath, 'utf8').split(/\r?\n/).map((l) => l.trim());
      hasIgnore = giLines.includes('.devmap/') || giLines.includes('.devmap');
    }
    if (!hasIgnore) {
      issues.push({
        level: 'warning',
        code: 'OPEN_SOURCE_GITIGNORE',
        nodeId: null,
        message: `Project is ${project.source_visibility} (${project.license}) without .devmap/ in .gitignore.`
      });
    }
  }

  // 8. Token-budget hygiene: oversized .md files (>200 lines) & missing 1-line summary
  for (const n of nodes) {
    if (!n.summary || !n.summary.trim()) {
      issues.push({
        level: 'warning',
        code: 'MISSING_SUMMARY',
        nodeId: n.id,
        message: `Node "${n.id}" is missing a 1-line summary for low-token status output.`
      });
    }
    try {
      const lineCount = fs.readFileSync(n.absPath, 'utf8').split('\n').length;
      if (lineCount > 200) {
        issues.push({
          level: 'warning',
          code: 'OVERSIZED_NODE',
          nodeId: n.id,
          message: `Node "${n.id}" has ${lineCount} lines (>200). Split into smaller atomic nodes to save tokens.`
        });
      }
    } catch {
      // ignore read errors
    }
  }

  // 9. Lifecycle lag: implemented_in recorded while status is still idea/planned/approved
  for (const n of nodes) {
    if ((n.type === 'feature' || n.type === 'fix') && (n.status === 'idea' || n.status === 'planned' || n.status === 'approved')) {
      if (n.implemented_in.length > 0) {
        issues.push({
          level: 'warning',
          code: 'STATUS_LAG',
          nodeId: n.id,
          message: `Node "${n.id}" has implemented_in refs (${n.implemented_in.join(', ')}) while status is still "${n.status}". Move to "review" or "done".`
        });
      }
    }
    if ((n.type === 'feature' || n.type === 'fix') && n.status === 'review' && n.verify_at.length === 0) {
      issues.push({
        level: 'info',
        code: 'MISSING_VERIFY_AT',
        nodeId: n.id,
        message: `Node "${n.id}" is in "review" without verify_at locations. Add --verify "<where to check in app/service>".`
      });
    }
  }

  return {
    ok: issues.every((i) => i.level !== 'error'),
    errors: issues.filter((i) => i.level === 'error').length,
    warnings: issues.filter((i) => i.level === 'warning').length,
    infos: issues.filter((i) => i.level === 'info').length,
    issues
  };
}

function defaultBodyForType(type, title) {
  if (type === 'feature') {
    return `## Goal\n${title}\n\n## Edge States\n- Empty:\n- Loading:\n- Offline:\n- Error:\n- Delete / Undo:\n\n## Out of Scope\n-\n`;
  }
  if (type === 'fix') {
    return `## Problem\n${title}\n\n## Root Cause\n\n## Verification\n-\n`;
  }
  if (type === 'collision') {
    return `## Collision Details\n${title}\n\n## Impact\n-\n`;
  }
  if (type === 'module') {
    return `## Responsibility\n${title}\n\n## Boundaries\n-\n`;
  }
  if (type === 'design') {
    return `## Design Tokens & Direction\n- Primary / Accent:\n- Typography:\n- Light & Dark:\n- Accessibility:\n`;
  }
  return `## Purpose\n${title}\n`;
}

export function createNodeFile(projectRoot, payload) {
  const loaded = loadProject(projectRoot);
  const type = String(payload.type || 'feature');
  if (!VALID_TYPES.has(type)) {
    const err = new Error(`Invalid node type "${type}".`);
    err.statusCode = 400;
    throw err;
  }

  const rawId =
    type === 'concept' || type === 'design'
      ? type
      : payload.id
        ? String(payload.id)
        : slugifyId(payload.title || type, type);

  validateNodeId(rawId);

  if (loaded.nodes.some((n) => n.id === rawId)) {
    const err = new Error(`Node with id "${rawId}" already exists.`);
    err.statusCode = 409;
    throw err;
  }

  const absPath = getNodeFilePath(projectRoot, type, rawId);
  const defaultZone = defaultZoneForProfile(loaded.project.profile);
  const zone = VALID_ZONES.has(payload.zone) ? payload.zone : defaultZone;

  let status = payload.status ? String(payload.status) : '';
  if (type === 'collision') {
    if (!VALID_COLLISION_STATUSES.has(status)) status = 'open';
  } else if (type === 'feature' || type === 'fix') {
    if (!VALID_WORK_STATUSES.has(status)) status = 'idea';
  } else {
    status = status || 'active';
  }

  const title = String(payload.title || rawId);
  const fm = {
    id: rawId,
    type,
    title,
    summary: String(payload.summary || title),
    status,
    zone,
    links: asStringArray(payload.links),
    code_refs: asStringArray(payload.code_refs),
    updated_at: new Date().toISOString()
  };

  if (type === 'feature' || type === 'fix') {
    fm.implemented_in = asStringArray(payload.implemented_in);
    const verifyList = asStringArray(payload.verify_at);
    if (verifyList.length > 0) fm.verify_at = verifyList;
  }
  if (type === 'collision') {
    fm.severity = payload.severity === 'warning' ? 'warning' : 'blocker';
    fm.collision_type = String(payload.collision_type || 'technical');
    fm.affects = asStringArray(payload.affects);
    fm.options = normalizeOptions(payload.options);
  } else if (Array.isArray(payload.affects) && payload.affects.length > 0) {
    fm.affects = asStringArray(payload.affects);
  }

  if (payload.guard) fm.guard = true;
  if (payload.i18n_checked) fm.i18n_checked = true;
  if (payload.done_note) fm.done_note = String(payload.done_note);
  if (payload.polish_note) fm.polish_note = String(payload.polish_note);
  if (payload.rejected_reason) fm.rejected_reason = String(payload.rejected_reason);

  const body = payload.body !== undefined ? String(payload.body) : defaultBodyForType(type, title);
  atomicWriteFile(absPath, stringifyFrontmatter(fm, body));

  const graph = syncGraph(projectRoot, { scan: false });
  return {
    node: graph.nodes.find((n) => n.id === rawId),
    graph
  };
}

export function updateNodeFile(projectRoot, id, patch) {
  validateNodeId(id);
  const loaded = loadProject(projectRoot);
  const existing = loaded.nodes.find((n) => n.id === id);
  if (!existing) {
    const err = new Error(`Node "${id}" not found.`);
    err.statusCode = 404;
    throw err;
  }

  const fm = { ...existing.frontmatter };
  fm.id = existing.id;
  fm.type = existing.type;

  if (patch.title !== undefined) fm.title = String(patch.title);
  if (patch.summary !== undefined) fm.summary = String(patch.summary);
  if (patch.zone !== undefined && VALID_ZONES.has(patch.zone)) fm.zone = patch.zone;

  if (patch.status !== undefined) {
    const nextStatus = String(patch.status);
    if (existing.type === 'collision') {
      if (!VALID_COLLISION_STATUSES.has(nextStatus)) {
        const err = new Error(`Invalid collision status "${nextStatus}".`);
        err.statusCode = 400;
        throw err;
      }
    } else if (existing.type === 'feature' || existing.type === 'fix') {
      if (!VALID_WORK_STATUSES.has(nextStatus)) {
        const err = new Error(`Invalid status "${nextStatus}".`);
        err.statusCode = 400;
        throw err;
      }
    }
    fm.status = nextStatus;
  }

  if (patch.links !== undefined) fm.links = asStringArray(patch.links);
  if (patch.affects !== undefined) fm.affects = asStringArray(patch.affects);
  if (patch.code_refs !== undefined) fm.code_refs = asStringArray(patch.code_refs);
  if (patch.implemented_in !== undefined) fm.implemented_in = asStringArray(patch.implemented_in);
  if (patch.verify_at !== undefined) {
    const verifyList = asStringArray(patch.verify_at);
    fm.verify_at = verifyList.length > 0 ? verifyList : undefined;
  }
  if (patch.severity !== undefined) fm.severity = patch.severity === 'warning' ? 'warning' : 'blocker';
  if (patch.collision_type !== undefined) fm.collision_type = String(patch.collision_type);
  if (patch.options !== undefined) fm.options = normalizeOptions(patch.options);
  if (patch.chosen_option !== undefined) fm.chosen_option = patch.chosen_option || undefined;
  if (patch.custom_solution !== undefined) fm.custom_solution = patch.custom_solution || undefined;
  if (patch.done_note !== undefined) fm.done_note = patch.done_note || undefined;
  if (patch.polish_note !== undefined) fm.polish_note = patch.polish_note || undefined;
  if (patch.rejected_reason !== undefined) fm.rejected_reason = patch.rejected_reason || undefined;
  if (patch.guard !== undefined) fm.guard = Boolean(patch.guard);
  if (patch.i18n_checked !== undefined) fm.i18n_checked = Boolean(patch.i18n_checked);

  if (patch.note !== undefined && patch.note !== null) {
    const noteText = String(patch.note).trim();
    const targetStatus = fm.status || existing.status;
    if (noteText) {
      if (targetStatus === 'done') fm.done_note = noteText;
      else if (targetStatus === 'functional_ok') fm.polish_note = noteText;
      else if (targetStatus === 'rejected') fm.rejected_reason = noteText;
      else fm.polish_note = noteText;
    }
  }

  fm.updated_at = new Date().toISOString();
  const nextBody = patch.body !== undefined ? String(patch.body) : existing.body;
  atomicWriteFile(existing.absPath, stringifyFrontmatter(fm, nextBody));

  const graph = syncGraph(projectRoot, { scan: false });
  return {
    node: graph.nodes.find((n) => n.id === id),
    graph
  };
}

function autoUnblockClearedTargets(projectRoot, collisionNode) {
  const afterLoad = loadProject(projectRoot);
  const { blockingByTarget } = buildEffectiveState(afterLoad.nodes);
  const candidates = new Set([
    ...collisionNode.affects,
    ...collisionNode.links,
    ...afterLoad.nodes.filter((n) => n.links.includes(collisionNode.id)).map((n) => n.id)
  ]);

  let finalGraph = null;
  for (const tid of candidates) {
    const target = afterLoad.nodes.find((n) => n.id === tid);
    if (!target) continue;
    if ((target.type === 'feature' || target.type === 'fix') && target.status === 'blocked') {
      if ((blockingByTarget.get(tid) || []).length === 0) {
        const u = updateNodeFile(projectRoot, tid, { status: 'planned' });
        finalGraph = u.graph;
      }
    }
  }
  return finalGraph;
}

export function decideCollision(projectRoot, id, decision) {
  validateNodeId(id);
  const loaded = loadProject(projectRoot);
  const existing = loaded.nodes.find((n) => n.id === id && n.type === 'collision');
  if (!existing) {
    const err = new Error(`Collision "${id}" not found.`);
    err.statusCode = 404;
    throw err;
  }

  if (decision.dismiss) {
    const res = updateNodeFile(projectRoot, id, {
      status: 'dismissed',
      done_note: decision.note || undefined
    });
    const unblockedGraph = autoUnblockClearedTargets(projectRoot, existing);
    const graph = unblockedGraph || res.graph;
    return { node: graph.nodes.find((n) => n.id === id) || res.node, graph };
  }

  if (decision.custom_solution && String(decision.custom_solution).trim() !== '') {
    return updateNodeFile(projectRoot, id, {
      status: 'custom_proposal',
      custom_solution: String(decision.custom_solution).trim(),
      chosen_option: null
    });
  }

  if (decision.chosen_option) {
    const optKey = String(decision.chosen_option).trim();
    const matched = existing.options.find(
      (o) => o.id.toLowerCase() === optKey.toLowerCase() || o.label.toLowerCase() === optKey.toLowerCase()
    );
    const finalOption = matched ? matched.id : optKey;
    const res = updateNodeFile(projectRoot, id, {
      status: 'resolved',
      chosen_option: finalOption,
      custom_solution: null
    });
    const unblockedGraph = autoUnblockClearedTargets(projectRoot, existing);
    const graph = unblockedGraph || res.graph;
    return { node: graph.nodes.find((n) => n.id === id) || res.node, graph };
  }

  const err = new Error('Must provide chosen_option, custom_solution, or dismiss: true.');
  err.statusCode = 400;
  throw err;
}

export function deleteNodeFile(projectRoot, id) {
  validateNodeId(id);
  if (id === 'concept') {
    const err = new Error('Cannot delete root concept node.');
    err.statusCode = 400;
    throw err;
  }

  const loaded = loadProject(projectRoot);
  const existing = loaded.nodes.find((n) => n.id === id);
  if (!existing) {
    const err = new Error(`Node "${id}" not found.`);
    err.statusCode = 404;
    throw err;
  }

  const devmapDir = path.join(projectRoot, '.devmap');
  const trashDir = path.join(devmapDir, '.trash');
  fs.mkdirSync(trashDir, { recursive: true });
  atomicWriteFile(path.join(trashDir, '.gitignore'), '*\n');

  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const trashName = `${stamp}-${existing.type}-${existing.id}.md`;
  const trashAbs = path.join(trashDir, trashName);

  try {
    fs.renameSync(existing.absPath, trashAbs);
  } catch {
    fs.copyFileSync(existing.absPath, trashAbs);
    fs.unlinkSync(existing.absPath);
  }

  const graph = syncGraph(projectRoot, { scan: false });
  return {
    deleted: id,
    trashPath: path.relative(projectRoot, trashAbs).split(path.sep).join('/'),
    graph
  };
}

function buildLauncherScripts(engineDir) {
  const resolvedEngineDir = engineDir || __dirname;
  const escapedEngineCli = path.join(resolvedEngineDir, 'cli.mjs');
  const cmdContent = `@echo off
@chcp 65001 >nul
setlocal
set "DEVMAP_HOME="
if exist "%USERPROFILE%\\.devmap\\home.txt" (
  set /p DEVMAP_HOME=<"%USERPROFILE%\\.devmap\\home.txt"
)
if defined DEVMAP_HOME if exist "%DEVMAP_HOME%\\engine\\cli.mjs" (
  node "%DEVMAP_HOME%\\engine\\cli.mjs" open --root "%~dp0.." %*
  exit /b %errorlevel%
)
if exist "${escapedEngineCli}" (
  node "${escapedEngineCli}" open --root "%~dp0.." %*
  exit /b %errorlevel%
)
echo DevMap engine not found. Run install.mjs in the devmap repo.
pause
exit /b 1
`;

  const posixCli = escapedEngineCli.replace(/\\/g, '/');
  const shContent = `#!/usr/bin/env bash
set -e
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
if [ -f "$HOME/.devmap/home.txt" ]; then
  DEVMAP_HOME="$(cat "$HOME/.devmap/home.txt")"
  if [ -f "$DEVMAP_HOME/engine/cli.mjs" ]; then
    exec node "$DEVMAP_HOME/engine/cli.mjs" open --root "$PROJECT_ROOT" "$@"
  fi
fi
exec node "${posixCli}" open --root "$PROJECT_ROOT" "$@"
`;
  return {
    cmdContent: cmdContent.replace(/\r?\n/g, '\r\n'),
    shContent
  };
}

function writeLaunchers(devmapDir, engineDir) {
  const { cmdContent, shContent } = buildLauncherScripts(engineDir);
  atomicWriteFile(path.join(devmapDir, 'open.cmd'), cmdContent);
  const cmdShPath = path.join(devmapDir, 'open.command');
  atomicWriteFile(cmdShPath, shContent);
  try {
    fs.chmodSync(cmdShPath, 0o755);
  } catch {
    // chmod is a no-op on Windows
  }
}

export function initProject(projectRoot, options = {}, engineDir = '') {
  const devmapDir = path.join(projectRoot, '.devmap');
  fs.mkdirSync(devmapDir, { recursive: true });
  for (const dir of Object.values(TYPE_TO_DIR)) {
    fs.mkdirSync(path.join(devmapDir, dir), { recursive: true });
  }

  const rawExp = options.exposure || options.profile;
  const exposure = ['public', 'private', 'hybrid'].includes(rawExp) ? rawExp : 'hybrid';
  const sourceVisibility = ['open-source', 'source-available', 'closed'].includes(options.sourceVisibility)
    ? options.sourceVisibility
    : !options.exposure && options.profile === 'public'
      ? 'open-source'
      : 'closed';
  const defaultLicense =
    sourceVisibility === 'open-source'
      ? 'MIT'
      : sourceVisibility === 'source-available'
        ? 'Custom'
        : 'Proprietary';
  const license = options.license ? String(options.license) : defaultLicense;
  const devmapLang = options.devmapLang ? String(options.devmapLang) : 'en';
  const name = String(options.name || path.basename(projectRoot));
  const languages = Array.isArray(options.languages) && options.languages.length > 0
    ? options.languages
    : ['en'];
  const gitPolicy =
    options.gitPolicy === 'commit' || options.gitPolicy === 'ignore'
      ? options.gitPolicy
      : sourceVisibility === 'open-source' || sourceVisibility === 'source-available' || exposure !== 'private'
        ? 'ignore'
        : 'commit';

  let effectiveExposure = exposure;
  let effectiveDevmapLang = devmapLang;
  let effectiveGitPolicy = gitPolicy;

  const projectYamlPath = path.join(devmapDir, 'project.yaml');
  if (!fs.existsSync(projectYamlPath) || options.force) {
    const yamlContent = stringifySimpleYaml({
      schema_version: SCHEMA_VERSION,
      name,
      exposure,
      source_visibility: sourceVisibility,
      license,
      devmap_lang: devmapLang,
      languages,
      git_policy: gitPolicy,
      external_repos: []
    });
    atomicWriteFile(projectYamlPath, yamlContent);
  } else {
    const existingMeta = parseSimpleYaml(fs.readFileSync(projectYamlPath, 'utf8'));
    const exRaw = existingMeta.exposure || existingMeta.profile;
    effectiveExposure = ['public', 'private', 'hybrid'].includes(exRaw) ? exRaw : 'hybrid';
    const exSource = ['open-source', 'source-available', 'closed'].includes(existingMeta.source_visibility)
      ? existingMeta.source_visibility
      : !existingMeta.exposure && existingMeta.profile === 'public'
        ? 'open-source'
        : 'closed';
    effectiveDevmapLang = existingMeta.devmap_lang ? String(existingMeta.devmap_lang) : devmapLang;
    effectiveGitPolicy = existingMeta.git_policy
      ? String(existingMeta.git_policy)
      : exSource === 'open-source' || exSource === 'source-available' || effectiveExposure !== 'private'
        ? 'ignore'
        : 'commit';
  }

  const conceptPath = path.join(devmapDir, 'concept.md');
  if (!fs.existsSync(conceptPath)) {
    const isCs = effectiveDevmapLang.toLowerCase().startsWith('cs');
    const fm = {
      id: 'concept',
      type: 'concept',
      title: isCs ? `${name} — Koncept` : `${name} — Concept`,
      summary: isCs
        ? 'Hlavní smyčka, rozsah MVP, režim architektury a limity externích API.'
        : 'Core loop, MVP scope, architecture mode, and external API constraints.',
      status: 'active',
      zone: defaultZoneForProfile(effectiveExposure),
      links: [],
      code_refs: [],
      updated_at: new Date().toISOString()
    };
    const body = isCs
      ? `## Účel & Cílová skupina\n-\n\n## Core Loop\n-\n\n## MVP vs. Další fáze\n### MVP\n-\n\n### Později\n-\n\n## Režim architektury\n- Sync: offline-first / online-only\n- Spolupráce: solo / group\n\n## Externí API, Limity & Náklady\n-\n`
      : `## Purpose & Audience\n-\n\n## Core Loop\n-\n\n## MVP vs. Next Phases\n### MVP\n-\n\n### Later\n-\n\n## Architecture Mode\n- Sync: offline-first / online-only\n- Collaboration: solo / group\n\n## External APIs, Limits & Costs\n-\n`;
    atomicWriteFile(conceptPath, stringifyFrontmatter(fm, body));
  }

  writeLaunchers(devmapDir, engineDir);

  if (effectiveGitPolicy === 'ignore') {
    const gitignorePath = path.join(projectRoot, '.gitignore');
    let existingGi = '';
    if (fs.existsSync(gitignorePath)) {
      existingGi = fs.readFileSync(gitignorePath, 'utf8');
    }
    const lines = existingGi.split(/\r?\n/).map((l) => l.trim());
    if (!lines.includes('.devmap/') && !lines.includes('.devmap')) {
      const prefix = existingGi && !existingGi.endsWith('\n') ? '\n' : '';
      atomicWriteFile(gitignorePath, `${existingGi}${prefix}.devmap/\n`);
    }
  }

  const graph = syncGraph(projectRoot, { scan: true, full: Boolean(options.full) });
  return { projectRoot, graph };
}

function normalizeEol(s) {
  return String(s || '').replace(/\r\n/g, '\n');
}

export function migrateProject(projectRoot, options = {}, engineDir = '') {
  const devmapDir = path.join(projectRoot, '.devmap');
  const projectYamlPath = path.join(devmapDir, 'project.yaml');
  if (!fs.existsSync(projectYamlPath)) {
    const err = new Error(`No .devmap/project.yaml found in ${projectRoot}. Run "devmap init" first.`);
    err.statusCode = 404;
    throw err;
  }

  const dryRun = Boolean(options.dryRun);
  const pendingWrites = [];
  let unchangedCount = 0;

  // 1. project.yaml upgrade (preserve custom keys, migrate profile -> exposure)
  const rawYaml = fs.readFileSync(projectYamlPath, 'utf8');
  const rawMeta = parseSimpleYaml(rawYaml);
  const rawExposure = rawMeta.exposure || rawMeta.profile;
  const exposure = ['public', 'private', 'hybrid'].includes(rawExposure) ? rawExposure : 'hybrid';
  const sourceVisibility = ['open-source', 'source-available', 'closed'].includes(rawMeta.source_visibility)
    ? rawMeta.source_visibility
    : !rawMeta.exposure && rawMeta.profile === 'public'
      ? 'open-source'
      : 'closed';
  const defaultLicense =
    sourceVisibility === 'open-source'
      ? 'MIT'
      : sourceVisibility === 'source-available'
        ? 'Custom'
        : 'Proprietary';
  const license = rawMeta.license ? String(rawMeta.license) : defaultLicense;
  const devmapLang = rawMeta.devmap_lang ? String(rawMeta.devmap_lang) : 'en';
  const languages = asStringArray(rawMeta.languages);
  const gitPolicy = rawMeta.git_policy
    ? String(rawMeta.git_policy)
    : sourceVisibility === 'open-source' || sourceVisibility === 'source-available' || exposure !== 'private'
      ? 'ignore'
      : 'commit';

  const upgradedMeta = {
    ...rawMeta,
    schema_version: SCHEMA_VERSION,
    name: String(rawMeta.name || path.basename(projectRoot)),
    exposure,
    source_visibility: sourceVisibility,
    license,
    devmap_lang: devmapLang,
    languages: languages.length > 0 ? languages : ['en'],
    git_policy: gitPolicy,
    external_repos: Array.isArray(rawMeta.external_repos) ? rawMeta.external_repos : []
  };
  delete upgradedMeta.profile;

  const yamlKeyOrder = [
    'schema_version',
    'name',
    'exposure',
    'source_visibility',
    'license',
    'devmap_lang',
    'languages',
    'git_policy',
    'external_repos'
  ];
  const nextYaml = stringifySimpleYaml(upgradedMeta, yamlKeyOrder);
  if (normalizeEol(nextYaml) !== normalizeEol(rawYaml)) {
    pendingWrites.push({ rel: 'project.yaml', absPath: projectYamlPath, content: nextYaml, existed: true });
  } else {
    unchangedCount++;
  }

  // 2. Existing .md files normalization (lossless: keeps body + all custom frontmatter)
  const defaultZone = defaultZoneForProfile(exposure);
  const mdEntries = [];
  const conceptPath = path.join(devmapDir, 'concept.md');
  if (fs.existsSync(conceptPath)) {
    mdEntries.push({ rel: 'concept.md', absPath: conceptPath, type: 'concept', id: 'concept' });
  }
  const designPath = path.join(devmapDir, 'design.md');
  if (fs.existsSync(designPath)) {
    mdEntries.push({ rel: 'design.md', absPath: designPath, type: 'design', id: 'design' });
  }
  for (const [type, subdir] of Object.entries(TYPE_TO_DIR)) {
    const dirPath = path.join(devmapDir, subdir);
    if (!fs.existsSync(dirPath)) continue;
    for (const file of fs.readdirSync(dirPath).filter((f) => f.endsWith('.md')).sort()) {
      mdEntries.push({
        rel: `${subdir}/${file}`,
        absPath: path.join(dirPath, file),
        type,
        id: file.replace(/\.md$/, '')
      });
    }
  }

  for (const entry of mdEntries) {
    const existingRaw = fs.readFileSync(entry.absPath, 'utf8');
    const { data, body } = parseFrontmatter(existingRaw);
    const nodeType = VALID_TYPES.has(data.type) ? data.type : entry.type;
    const nodeId = String(data.id || entry.id);

    let status = data.status ? String(data.status) : '';
    if (nodeType === 'collision') {
      if (!VALID_COLLISION_STATUSES.has(status)) status = 'open';
    } else if (nodeType === 'feature' || nodeType === 'fix') {
      if (!VALID_WORK_STATUSES.has(status)) status = 'idea';
    } else if (!status) {
      status = 'active';
    }

    const nextFm = {
      ...data,
      id: nodeId,
      type: nodeType,
      title: String(data.title || nodeId),
      summary: String(data.summary || data.title || nodeId),
      status,
      zone: VALID_ZONES.has(data.zone) ? data.zone : defaultZone,
      links: asStringArray(data.links),
      code_refs: asStringArray(data.code_refs)
    };
    if (nodeType === 'feature' || nodeType === 'fix') {
      nextFm.implemented_in = asStringArray(data.implemented_in);
      if (data.verify_at !== undefined) {
        const verifyList = asStringArray(data.verify_at);
        if (verifyList.length > 0) nextFm.verify_at = verifyList;
      }
    }
    if (nodeType === 'collision') {
      nextFm.severity = data.severity === 'warning' ? 'warning' : 'blocker';
      nextFm.collision_type = data.collision_type ? String(data.collision_type) : 'technical';
      nextFm.affects = asStringArray(data.affects);
      nextFm.options = normalizeOptions(data.options);
    }

    const nextMd = stringifyFrontmatter(nextFm, body);
    if (normalizeEol(nextMd) !== normalizeEol(existingRaw)) {
      pendingWrites.push({ rel: entry.rel, absPath: entry.absPath, content: nextMd, existed: true });
    } else {
      unchangedCount++;
    }
  }

  // 3. Launchers refresh
  const { cmdContent, shContent } = buildLauncherScripts(engineDir || __dirname);
  const openCmdPath = path.join(devmapDir, 'open.cmd');
  const openShPath = path.join(devmapDir, 'open.command');
  const existingCmd = fs.existsSync(openCmdPath) ? fs.readFileSync(openCmdPath, 'utf8') : null;
  const existingSh = fs.existsSync(openShPath) ? fs.readFileSync(openShPath, 'utf8') : null;

  if (existingCmd === null || normalizeEol(existingCmd) !== normalizeEol(cmdContent)) {
    pendingWrites.push({ rel: 'open.cmd', absPath: openCmdPath, content: cmdContent, existed: existingCmd !== null });
  } else {
    unchangedCount++;
  }
  if (existingSh === null || normalizeEol(existingSh) !== normalizeEol(shContent)) {
    pendingWrites.push({
      rel: 'open.command',
      absPath: openShPath,
      content: shContent,
      existed: existingSh !== null,
      chmod: 0o755
    });
  } else {
    unchangedCount++;
  }

  const changedFiles = pendingWrites.map((w) => w.rel);
  if (dryRun) {
    return {
      schemaVersion: SCHEMA_VERSION,
      dryRun: true,
      backupDir: null,
      changedFiles,
      unchangedCount
    };
  }

  for (const dir of Object.values(TYPE_TO_DIR)) {
    fs.mkdirSync(path.join(devmapDir, dir), { recursive: true });
  }

  let backupDir = null;
  if (pendingWrites.length > 0) {
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupsRoot = path.join(devmapDir, '.backups');
    fs.mkdirSync(backupsRoot, { recursive: true });
    atomicWriteFile(path.join(backupsRoot, '.gitignore'), '*\n');
    backupDir = path.join(backupsRoot, stamp);

    for (const w of pendingWrites) {
      if (w.existed && fs.existsSync(w.absPath)) {
        const bTarget = path.join(backupDir, w.rel);
        fs.mkdirSync(path.dirname(bTarget), { recursive: true });
        fs.copyFileSync(w.absPath, bTarget);
      }
      atomicWriteFile(w.absPath, w.content);
      if (w.chmod) {
        try {
          fs.chmodSync(w.absPath, w.chmod);
        } catch {
          // chmod is a no-op on Windows
        }
      }
    }
  }

  const graph = syncGraph(projectRoot, { scan: true });
  return {
    schemaVersion: SCHEMA_VERSION,
    dryRun: false,
    backupDir: backupDir ? path.relative(projectRoot, backupDir).split(path.sep).join('/') : null,
    changedFiles,
    unchangedCount,
    graph
  };
}
