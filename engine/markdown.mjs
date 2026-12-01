import fs from 'node:fs';
import path from 'node:path';

const ID_REGEX = /^[a-z0-9][a-z0-9-_]{0,80}$/;

export function validateNodeId(id) {
  if (typeof id !== 'string' || !ID_REGEX.test(id)) {
    const err = new Error(
      `Invalid node id "${String(id)}". Must match ${ID_REGEX.toString()} (lowercase alphanumeric, '-', '_').`
    );
    err.statusCode = 400;
    throw err;
  }
  return id;
}

export function slugifyId(text, fallback = 'node') {
  const cleaned = String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned || fallback;
}

export function findProjectRoot(startDir = process.cwd()) {
  let current = path.resolve(startDir);
  while (true) {
    const candidate = path.join(current, '.devmap', 'project.yaml');
    if (fs.existsSync(candidate)) {
      return current;
    }
    const parent = path.dirname(current);
    if (parent === current) {
      return null;
    }
    current = parent;
  }
}

export function atomicWriteFile(filePath, content) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = path.join(dir, `.tmp-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  fs.writeFileSync(tmpPath, content, 'utf8');
  try {
    fs.renameSync(tmpPath, filePath);
  } catch (err) {
    // Fallback for transient Windows file locks
    try {
      fs.writeFileSync(filePath, content, 'utf8');
    } finally {
      try {
        if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
      } catch {
        // ignore cleanup error
      }
    }
  }
}

function splitInlineArray(inner) {
  const items = [];
  let cur = '';
  let quote = null;
  let escaped = false;
  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (escaped) {
      cur += ch;
      escaped = false;
      continue;
    }
    if (ch === '\\' && quote === '"') {
      cur += ch;
      escaped = true;
      continue;
    }
    if (quote) {
      cur += ch;
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
      continue;
    }
    if (ch === ',') {
      if (cur.trim() !== '') items.push(parseScalar(cur.trim()));
      cur = '';
      continue;
    }
    cur += ch;
  }
  if (cur.trim() !== '') items.push(parseScalar(cur.trim()));
  return items;
}

function parseScalar(raw) {
  const s = raw.trim();
  if (s === '' || s === 'null' || s === '~') return null;
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (s === '[]') return [];
  if (s === '{}') return {};
  if (s.startsWith('[') && s.endsWith(']')) {
    const inner = s.slice(1, -1).trim();
    return inner === '' ? [] : splitInlineArray(inner);
  }
  if (s.startsWith('"') && s.endsWith('"') && s.length >= 2) {
    return s
      .slice(1, -1)
      .replace(/\\(.)/g, (_, c) => ({ n: '\n', r: '\r', t: '\t', '"': '"', '\\': '\\' }[c] ?? c));
  }
  if (s.startsWith("'") && s.endsWith("'") && s.length >= 2) {
    return s.slice(1, -1).replace(/''/g, "'");
  }
  if (/^-?\d+(\.\d+)?$/.test(s)) {
    return Number(s);
  }
  return s;
}

function stripInlineComment(line) {
  let quote = null;
  let escaped = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\' && quote === '"') {
      escaped = true;
      continue;
    }
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '#' && (i === 0 || /\s/.test(line[i - 1]))) {
      return line.slice(0, i);
    }
  }
  return line;
}

function splitKeyValue(text) {
  let quote = null;
  let escaped = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\' && quote === '"') {
      escaped = true;
      continue;
    }
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === ':' && (i + 1 === text.length || /\s/.test(text[i + 1]))) {
      return [text.slice(0, i).trim(), text.slice(i + 1).trim()];
    }
  }
  return null;
}

export function parseSimpleYaml(raw) {
  const normalized = String(raw || '').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  const result = {};
  let i = 0;

  while (i < lines.length) {
    const clean = stripInlineComment(lines[i]);
    if (clean.trim() === '') {
      i++;
      continue;
    }
    const indent = clean.search(/\S/);
    const trimmed = clean.trim();
    const kv = splitKeyValue(trimmed);
    if (!kv) {
      i++;
      continue;
    }
    const [key, valRaw] = kv;
    if (valRaw !== '') {
      result[key] = parseScalar(valRaw);
      i++;
      continue;
    }

    // Collect nested block (array or object)
    i++;
    const items = [];
    const objBlock = {};
    let mode = null; // 'array' | 'object'

    while (i < lines.length) {
      const subClean = stripInlineComment(lines[i]);
      if (subClean.trim() === '') {
        i++;
        continue;
      }
      const subIndent = subClean.search(/\S/);
      if (subIndent <= indent) {
        break;
      }
      const subTrim = subClean.trim();

      if (subTrim.startsWith('- ') || subTrim === '-') {
        mode = 'array';
        const afterDash = subTrim.slice(1).trim();
        const itemKv = afterDash ? splitKeyValue(afterDash) : null;

        if (!itemKv) {
          items.push(afterDash === '' ? null : parseScalar(afterDash));
          i++;
          continue;
        }

        // Object inside array
        const objItem = {};
        objItem[itemKv[0]] = itemKv[1] === '' ? [] : parseScalar(itemKv[1]);
        let activeSubArrayKey = itemKv[1] === '' ? itemKv[0] : null;
        i++;

        while (i < lines.length) {
          const propClean = stripInlineComment(lines[i]);
          if (propClean.trim() === '') {
            i++;
            continue;
          }
          const propIndent = propClean.search(/\S/);
          if (propIndent <= subIndent) {
            break;
          }
          const propTrim = propClean.trim();
          if (propTrim.startsWith('- ') && activeSubArrayKey) {
            if (!Array.isArray(objItem[activeSubArrayKey])) {
              objItem[activeSubArrayKey] = [];
            }
            objItem[activeSubArrayKey].push(parseScalar(propTrim.slice(2).trim()));
            i++;
            continue;
          }
          const pKv = splitKeyValue(propTrim);
          if (pKv) {
            if (pKv[1] === '') {
              objItem[pKv[0]] = [];
              activeSubArrayKey = pKv[0];
            } else {
              objItem[pKv[0]] = parseScalar(pKv[1]);
              activeSubArrayKey = null;
            }
          }
          i++;
        }
        items.push(objItem);
      } else {
        mode = 'object';
        const subKv = splitKeyValue(subTrim);
        if (subKv) {
          objBlock[subKv[0]] = subKv[1] === '' ? null : parseScalar(subKv[1]);
        }
        i++;
      }
    }

    if (mode === 'array') result[key] = items;
    else if (mode === 'object') result[key] = objBlock;
    else result[key] = [];
  }

  return result;
}

function formatScalar(val) {
  if (val === null || val === undefined) return 'null';
  if (typeof val === 'boolean' || typeof val === 'number') return String(val);
  const str = String(val);
  if (
    str === '' ||
    str === 'true' ||
    str === 'false' ||
    str === 'null' ||
    str === '~' ||
    /^-?\d+(\.\d+)?$/.test(str) ||
    /[,:#\[\]{}&*!|>'"%@`\n\r\t\\]/.test(str) ||
    /^\s|\s$/.test(str) ||
    str.startsWith('-')
  ) {
    return (
      '"' +
      str
        .replace(/\\/g, '\\\\')
        .replace(/"/g, '\\"')
        .replace(/\n/g, '\\n')
        .replace(/\r/g, '\\r')
        .replace(/\t/g, '\\t') +
      '"'
    );
  }
  return str;
}

export function stringifySimpleYaml(obj, keyOrder = null) {
  const keys = Object.keys(obj || {});
  if (Array.isArray(keyOrder) && keyOrder.length > 0) {
    keys.sort((a, b) => {
      const ia = keyOrder.indexOf(a);
      const ib = keyOrder.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });
  }

  const out = [];
  for (const key of keys) {
    const val = obj[key];
    if (val === undefined) continue;
    if (Array.isArray(val)) {
      if (val.length === 0) {
        out.push(`${key}: []`);
      } else if (val.every((v) => v === null || typeof v !== 'object')) {
        out.push(`${key}:`);
        for (const item of val) {
          out.push(`  - ${formatScalar(item)}`);
        }
      } else {
        out.push(`${key}:`);
        for (const item of val) {
          if (item && typeof item === 'object' && !Array.isArray(item)) {
            const entries = Object.entries(item).filter(([, v]) => v !== undefined);
            if (entries.length === 0) {
              out.push('  - {}');
              continue;
            }
            entries.forEach(([k, v], idx) => {
              const prefix = idx === 0 ? '  - ' : '    ';
              if (Array.isArray(v)) {
                if (v.length === 0) {
                  out.push(`${prefix}${k}: []`);
                } else if (v.every((x) => x === null || typeof x !== 'object')) {
                  out.push(`${prefix}${k}: [${v.map(formatScalar).join(', ')}]`);
                } else {
                  out.push(`${prefix}${k}: ${formatScalar(JSON.stringify(v))}`);
                }
              } else {
                out.push(`${prefix}${k}: ${formatScalar(v)}`);
              }
            });
          } else {
            out.push(`  - ${formatScalar(item)}`);
          }
        }
      }
    } else if (val && typeof val === 'object') {
      out.push(`${key}:`);
      for (const [subK, subV] of Object.entries(val)) {
        if (subV === undefined) continue;
        out.push(`  ${subK}: ${formatScalar(subV)}`);
      }
    } else {
      out.push(`${key}: ${formatScalar(val)}`);
    }
  }
  return out.join('\n') + '\n';
}

export function parseFrontmatter(raw) {
  const normalized = String(raw || '').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n') && normalized !== '---') {
    return { data: {}, body: normalized };
  }
  const endMarkerIdx = normalized.indexOf('\n---', 3);
  if (endMarkerIdx === -1) {
    return { data: {}, body: normalized };
  }
  const yamlText = normalized.slice(4, endMarkerIdx);
  let rest = normalized.slice(endMarkerIdx + 4);
  if (rest.startsWith('\n')) rest = rest.slice(1);
  return {
    data: parseSimpleYaml(yamlText),
    body: rest
  };
}

const DEFAULT_FRONTMATTER_ORDER = [
  'id',
  'type',
  'title',
  'summary',
  'status',
  'zone',
  'severity',
  'collision_type',
  'guard',
  'i18n_checked',
  'links',
  'affects',
  'code_refs',
  'implemented_in',
  'verify_at',
  'options',
  'chosen_option',
  'custom_solution',
  'done_note',
  'polish_note',
  'rejected_reason',
  'updated_at'
];

export function stringifyFrontmatter(data, body = '', keyOrder = DEFAULT_FRONTMATTER_ORDER) {
  const yaml = stringifySimpleYaml(data, keyOrder).trimEnd();
  const cleanBody = String(body || '').replace(/\r\n/g, '\n').replace(/^\n+/, '');
  return `---\n${yaml}\n---\n\n${cleanBody.endsWith('\n') || cleanBody === '' ? cleanBody : cleanBody + '\n'}`;
}
