import fs from 'node:fs';
import path from 'node:path';
import { atomicWriteFile, parseSimpleYaml } from './markdown.mjs';

const PARSER_VERSION = 2;
const MAX_FILE_SIZE = 512 * 1024;

const IGNORED_DIRS = new Set([
  '.git',
  'node_modules',
  '.devmap',
  'dist',
  'build',
  'out',
  '.next',
  '.expo',
  '.astro',
  '.venv',
  'venv',
  '__pycache__',
  'target',
  'vendor',
  '.cache',
  'coverage',
  '.turbo',
  '.svelte-kit',
  '.nuxt',
  '.output',
  '.idea',
  '.vscode'
]);

const BINARY_EXTS = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.bmp', '.tiff', '.svg',
  '.woff', '.woff2', '.ttf', '.otf', '.eot',
  '.mp3', '.wav', '.ogg', '.mp4', '.webm', '.mov', '.avi',
  '.zip', '.tar', '.gz', '.bz2', '.xz', '.7z', '.rar',
  '.pdf', '.exe', '.dll', '.so', '.dylib', '.bin', '.wasm', '.pyc', '.class', '.jar',
  '.db', '.sqlite', '.sqlite3', '.lock'
]);

const GENERIC_CALL_NAMES = new Set([
  'if', 'for', 'while', 'switch', 'catch', 'return', 'typeof', 'await', 'async',
  'new', 'throw', 'import', 'require', 'super', 'this',
  'get', 'set', 'has', 'add', 'delete', 'clear', 'map', 'filter', 'reduce',
  'forEach', 'some', 'every', 'find', 'includes', 'indexOf', 'push', 'pop',
  'shift', 'unshift', 'slice', 'splice', 'join', 'split', 'trim', 'replace',
  'match', 'test', 'exec', 'toString', 'valueOf', 'keys', 'values', 'entries',
  'from', 'of', 'isArray', 'assign', 'stringify', 'parse', 'log', 'warn',
  'error', 'info', 'debug', 'then', 'catch', 'finally', 'resolve', 'reject',
  'all', 'race', 'next', 'done', 'len', 'str', 'int', 'float', 'bool', 'list',
  'dict', 'print', 'range', 'enumerate', 'append', 'extend', 'format'
]);

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function getLangByExt(ext) {
  switch (ext) {
    case '.ts':
    case '.mts':
    case '.cts':
      return 'ts';
    case '.tsx':
      return 'tsx';
    case '.js':
    case '.mjs':
    case '.cjs':
      return 'js';
    case '.jsx':
      return 'jsx';
    case '.astro':
      return 'astro';
    case '.sql':
      return 'sql';
    case '.py':
      return 'python';
    case '.go':
      return 'go';
    case '.rs':
      return 'rust';
    case '.cs':
      return 'csharp';
    case '.swift':
      return 'swift';
    case '.kt':
    case '.kts':
      return 'kotlin';
    case '.php':
      return 'php';
    case '.rb':
      return 'ruby';
    case '.java':
      return 'java';
    case '.c':
    case '.h':
    case '.cpp':
    case '.hpp':
      return 'c_cpp';
    case '.html':
    case '.htm':
      return 'html';
    case '.css':
    case '.scss':
      return 'css';
    case '.vue':
    case '.svelte':
      return 'sfc';
    case '.json':
    case '.yaml':
    case '.yml':
    case '.toml':
      return 'config';
    default:
      return null;
  }
}

export function collectFiles(rootDir, aliasPrefix = '') {
  const results = [];
  if (!fs.existsSync(rootDir)) return results;

  function walk(dir) {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (IGNORED_DIRS.has(entry.name)) continue;
        walk(path.join(dir, entry.name));
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (BINARY_EXTS.has(ext)) continue;
        const lang = getLangByExt(ext);
        if (!lang) continue;
        const absPath = path.join(dir, entry.name);
        let stat;
        try {
          stat = fs.statSync(absPath);
        } catch {
          continue;
        }
        if (stat.size > MAX_FILE_SIZE) continue;
        const rel = toPosix(path.relative(rootDir, absPath));
        const key = aliasPrefix ? `${aliasPrefix}/${rel}` : rel;
        results.push({
          key,
          rel,
          absPath,
          ext,
          lang,
          mtimeMs: stat.mtimeMs,
          size: stat.size,
          repoRoot: rootDir,
          aliasPrefix
        });
      }
    }
  }

  walk(rootDir);
  return results;
}

/**
 * Strips comments and string literals in JS/TS-like source while preserving
 * line numbers and character positions (replaced with spaces) for brace matching.
 */
const REGEX_PRECEDING_KEYWORDS = new Set([
  'return', 'case', 'throw', 'in', 'of', 'typeof', 'void', 'delete',
  'await', 'yield', 'new', 'else', 'do'
]);

function maskJsCommentsAndStrings(code) {
  const chars = code.split('');
  const n = chars.length;
  let i = 0;
  let state = 'code'; // code | line_comment | block_comment | single | double | template
  const templateExprDepths = [];
  let lastSigChar = '';
  let lastWord = '';
  let curWord = '';

  while (i < n) {
    const ch = chars[i];
    const next = i + 1 < n ? chars[i + 1] : '';

    if (state === 'code') {
      if (ch === '/' && next === '/') {
        chars[i] = ' ';
        chars[i + 1] = ' ';
        i += 2;
        state = 'line_comment';
        curWord = '';
        continue;
      }
      if (ch === '/' && next === '*') {
        chars[i] = ' ';
        chars[i + 1] = ' ';
        i += 2;
        state = 'block_comment';
        curWord = '';
        continue;
      }
      if (ch === '/') {
        const canBeRegex =
          lastSigChar === '' ||
          '(=,:;[!&|?{}~+-*%^<>'.includes(lastSigChar) ||
          REGEX_PRECEDING_KEYWORDS.has(lastWord);
        if (canBeRegex) {
          let j = i + 1;
          let inClass = false;
          let closedAt = -1;
          while (j < n) {
            const rc = chars[j];
            if (rc === '\n' || rc === '\r') break;
            if (rc === '\\') {
              j += 2;
              continue;
            }
            if (rc === '[') {
              inClass = true;
            } else if (rc === ']' && inClass) {
              inClass = false;
            } else if (rc === '/' && !inClass) {
              closedAt = j;
              break;
            }
            j++;
          }
          if (closedAt !== -1) {
            for (let k = i; k <= closedAt; k++) {
              if (chars[k] !== '\n' && chars[k] !== '\r') chars[k] = ' ';
            }
            i = closedAt + 1;
            curWord = '';
            lastWord = '';
            lastSigChar = ')';
            continue;
          }
        }
      }
      if (ch === "'") {
        chars[i] = ' ';
        i++;
        state = 'single';
        curWord = '';
        lastWord = '';
        lastSigChar = "'";
        continue;
      }
      if (ch === '"') {
        chars[i] = ' ';
        i++;
        state = 'double';
        curWord = '';
        lastWord = '';
        lastSigChar = '"';
        continue;
      }
      if (ch === '`') {
        chars[i] = ' ';
        i++;
        state = 'template';
        curWord = '';
        lastWord = '';
        lastSigChar = '`';
        continue;
      }
      if (ch === '{' && templateExprDepths.length > 0) {
        templateExprDepths[templateExprDepths.length - 1]++;
      } else if (ch === '}' && templateExprDepths.length > 0) {
        templateExprDepths[templateExprDepths.length - 1]--;
        if (templateExprDepths[templateExprDepths.length - 1] === 0) {
          templateExprDepths.pop();
          chars[i] = ' ';
          i++;
          state = 'template';
          curWord = '';
          lastWord = '';
          lastSigChar = '}';
          continue;
        }
      }
      if (/[A-Za-z0-9_$]/.test(ch)) {
        curWord += ch;
        lastWord = curWord;
        lastSigChar = ch;
      } else if (/\s/.test(ch)) {
        curWord = '';
      } else {
        curWord = '';
        lastWord = '';
        lastSigChar = ch;
      }
      i++;
    } else if (state === 'line_comment') {
      if (ch === '\n') {
        state = 'code';
      } else {
        chars[i] = ' ';
      }
      i++;
    } else if (state === 'block_comment') {
      if (ch === '*' && next === '/') {
        chars[i] = ' ';
        chars[i + 1] = ' ';
        i += 2;
        state = 'code';
        continue;
      }
      if (ch !== '\n') chars[i] = ' ';
      i++;
    } else if (state === 'single' || state === 'double') {
      const quote = state === 'single' ? "'" : '"';
      if (ch === '\n') {
        state = 'code';
        curWord = '';
        lastWord = '';
        lastSigChar = ';';
        i++;
        continue;
      }
      if (ch === '\\') {
        chars[i] = ' ';
        if (i + 1 < n && chars[i + 1] !== '\n') chars[i + 1] = ' ';
        i += 2;
        continue;
      }
      if (ch === quote) {
        chars[i] = ' ';
        i++;
        state = 'code';
        curWord = '';
        lastWord = '';
        lastSigChar = quote;
        continue;
      }
      chars[i] = ' ';
      i++;
    } else if (state === 'template') {
      if (ch === '\\') {
        chars[i] = ' ';
        if (i + 1 < n && chars[i + 1] !== '\n') chars[i + 1] = ' ';
        i += 2;
        continue;
      }
      if (ch === '$' && next === '{') {
        chars[i] = ' ';
        chars[i + 1] = ' ';
        templateExprDepths.push(1);
        i += 2;
        state = 'code';
        curWord = '';
        lastWord = '';
        lastSigChar = '{';
        continue;
      }
      if (ch === '`') {
        chars[i] = ' ';
        i++;
        state = 'code';
        curWord = '';
        lastWord = '';
        lastSigChar = '`';
        continue;
      }
      if (ch !== '\n') chars[i] = ' ';
      i++;
    }
  }
  return chars.join('');
}

function buildLineStarts(text) {
  const starts = [0];
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '\n') starts.push(i + 1);
  }
  return starts;
}

function offsetToLine(lineStarts, offset) {
  let lo = 0;
  let hi = lineStarts.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (lineStarts[mid] <= offset) {
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return hi + 1;
}

function findBlockEndLine(maskedCode, lineStarts, searchFromOffset, startLine) {
  const len = maskedCode.length;
  let i = searchFromOffset;
  let depth = 0;
  let opened = false;
  let parenDepth = 0;

  while (i < len) {
    const ch = maskedCode[i];
    if (ch === '(') parenDepth++;
    else if (ch === ')' && parenDepth > 0) parenDepth--;
    else if (ch === '{') {
      depth++;
      opened = true;
    } else if (ch === '}') {
      if (opened) {
        depth--;
        if (depth <= 0) {
          return offsetToLine(lineStarts, i);
        }
      }
    } else if (!opened && parenDepth === 0 && ch === ';') {
      return offsetToLine(lineStarts, i);
    } else if (!opened && parenDepth === 0 && ch === '\n') {
      // Check if expression continues with => { on next lines; look ahead briefly
      const rest = maskedCode.slice(i + 1, i + 80).trimStart();
      if (!rest.startsWith('{') && !rest.startsWith('=>') && !rest.startsWith('(')) {
        // Single-line statement without braces
        const currentLine = offsetToLine(lineStarts, i);
        if (currentLine > startLine + 2) return startLine;
      }
    }
    i++;
  }
  return startLine;
}

function parseJsTsBlock(code, lineOffset = 0) {
  const masked = maskJsCommentsAndStrings(code);
  const lineStarts = buildLineStarts(code);
  const lines = code.split('\n');
  const symbols = [];
  const imports = [];

  // Extract imports
  const importRe = /^\s*import\s+(?:[\s\S]*?\s+from\s+)?['"]([^'"]+)['"]/gm;
  let m;
  while ((m = importRe.exec(code)) !== null) {
    imports.push(m[1]);
  }
  const dynImportRe = /\b(?:import|require)\(\s*['"]([^'"]+)['"]\s*\)/g;
  while ((m = dynImportRe.exec(code)) !== null) {
    imports.push(m[1]);
  }

  const seenStart = new Set();

  function addSym(name, kind, exported, startOffset, searchOffset, signature) {
    const startLine = offsetToLine(lineStarts, startOffset);
    const key = `${startLine}:${name}`;
    if (seenStart.has(key)) return;
    seenStart.add(key);
    const endLine = Math.max(
      startLine,
      findBlockEndLine(masked, lineStarts, searchOffset, startLine)
    );
    symbols.push({
      name,
      kind,
      exported,
      startLine: startLine + lineOffset,
      endLine: endLine + lineOffset,
      signature: signature.trim().slice(0, 120)
    });
  }

  // Match declarations in masked code (keeps offsets exact without matching inside comments/strings!)
  // We read the signature from original `code` at the matched offset.
  const fnRe = /(^[ \t]*(export\s+(?:default\s+)?)?(?:async\s+)?function\s*\*?\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*\([^)]*\))/gm;
  while ((m = fnRe.exec(masked)) !== null) {
    const startOff = m.index;
    const origLine = lines[offsetToLine(lineStarts, startOff) - 1] || '';
    addSym(m[3], 'function', Boolean(m[2]), startOff, startOff + m[0].length, origLine);
  }

  const classRe = /(^[ \t]*(export\s+(?:default\s+)?)?(?:abstract\s+)?class\s+([A-Za-z_$][A-Za-z0-9_$]*))/gm;
  while ((m = classRe.exec(masked)) !== null) {
    const startOff = m.index;
    const origLine = lines[offsetToLine(lineStarts, startOff) - 1] || '';
    addSym(m[3], 'class', Boolean(m[2]), startOff, startOff + m[0].length, origLine);
  }

  const varFnRe = /(^[ \t]*(export\s+)?(?:const|let|var)\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*(?::[^=\n]+)?=\s*(?:async\s*)?(?:\([^)]*\)(?:\s*:\s*[^={\n]+)?|[A-Za-z_$][A-Za-z0-9_$]*)\s*=>|^[ \t]*(export\s+)?(?:const|let|var)\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*=\s*(?:async\s*)?function\b)/gm;
  while ((m = varFnRe.exec(masked)) !== null) {
    const startOff = m.index;
    const name = m[3] || m[5];
    const exported = Boolean(m[2] || m[4]);
    const origLine = lines[offsetToLine(lineStarts, startOff) - 1] || '';
    addSym(name, 'function', exported, startOff, startOff + m[0].length, origLine);
  }

  const tsTypeRe = /(^[ \t]*(export\s+)?(interface|type|enum)\s+([A-Za-z_$][A-Za-z0-9_$]*))/gm;
  while ((m = tsTypeRe.exec(masked)) !== null) {
    const startOff = m.index;
    const origLine = lines[offsetToLine(lineStarts, startOff) - 1] || '';
    addSym(m[4], m[3], Boolean(m[2]), startOff, startOff + m[0].length, origLine);
  }

  // HTTP route endpoints (Express, Fastify, Hono, Koa)
  const routeRe = /\b(?:app|router|fastify|server|hono)\.(get|post|put|patch|delete|all)\s*\(\s*(['"`][^'"`]+['"`])/gi;
  while ((m = routeRe.exec(code)) !== null) {
    const startOff = m.index;
    const method = m[1].toUpperCase();
    const routePath = m[2].slice(1, -1);
    const name = `${method} ${routePath}`;
    const origLine = lines[offsetToLine(lineStarts, startOff) - 1] || '';
    addSym(name, 'endpoint', true, startOff, startOff + m[0].length, origLine);
  }

  return { symbols, imports: [...new Set(imports)] };
}

function parseAstro(code) {
  const symbols = [];
  const imports = [];
  const lines = code.split('\n');

  if (lines[0]?.trim() === '---') {
    let endIdx = -1;
    for (let i = 1; i < lines.length; i++) {
      if (lines[i].trim() === '---') {
        endIdx = i;
        break;
      }
    }
    if (endIdx > 0) {
      const fmCode = lines.slice(1, endIdx).join('\n');
      const parsed = parseJsTsBlock(fmCode, 1);
      symbols.push(...parsed.symbols);
      imports.push(...parsed.imports);
    }
  }

  const scriptRe = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = scriptRe.exec(code)) !== null) {
    const before = code.slice(0, m.index);
    const offset = before.split('\n').length - 1;
    const parsed = parseJsTsBlock(m[1], offset);
    symbols.push(...parsed.symbols);
    imports.push(...parsed.imports);
  }

  return { symbols, imports: [...new Set(imports)] };
}

function parseSql(code) {
  const symbols = [];
  const sqlRefs = new Set();
  const lines = code.split('\n');
  const createRe =
    /^\s*CREATE\s+(?:OR\s+REPLACE\s+)?(?:TEMP(?:ORARY)?\s+)?(TABLE|VIEW|MATERIALIZED\s+VIEW|FUNCTION|PROCEDURE|TRIGGER|POLICY)\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:["`]?([A-Za-z_][A-Za-z0-9_$.]*)["`]?)/gim;

  let m;
  const lineStarts = buildLineStarts(code);
  while ((m = createRe.exec(code)) !== null) {
    const rawKind = m[1].toUpperCase().replace(/\s+/g, '_');
    const name = m[2].replace(/["`]/g, '');
    const startLine = offsetToLine(lineStarts, m.index);
    let endLine = startLine;
    let dollarTag = null;

    for (let i = startLine - 1; i < lines.length; i++) {
      const line = lines[i];
      const dMatches = line.match(/\$[A-Za-z0-9_]*\$/g);
      if (dMatches) {
        for (const tag of dMatches) {
          if (dollarTag === null) dollarTag = tag;
          else if (dollarTag === tag) dollarTag = null;
        }
      }
      if (dollarTag === null && line.includes(';')) {
        endLine = i + 1;
        break;
      }
      endLine = i + 1;
    }

    let kind = 'sql';
    if (rawKind === 'TABLE') kind = 'table';
    else if (rawKind === 'FUNCTION' || rawKind === 'PROCEDURE') kind = 'function';
    else if (rawKind === 'POLICY') kind = 'policy';
    else if (rawKind === 'TRIGGER') kind = 'trigger';
    else if (rawKind.includes('VIEW')) kind = 'view';

    symbols.push({
      name,
      kind,
      exported: true,
      startLine,
      endLine,
      signature: (lines[startLine - 1] || '').trim().slice(0, 120)
    });
  }

  const refRe = /\b(?:REFERENCES|FROM|JOIN|ON)\s+(?:ONLY\s+)?["`]?([A-Za-z_][A-Za-z0-9_.]*)["`]?/gi;
  while ((m = refRe.exec(code)) !== null) {
    sqlRefs.add(m[1]);
  }

  return { symbols, imports: [], sqlRefs: [...sqlRefs] };
}

function parsePython(code) {
  const symbols = [];
  const imports = [];
  const lines = code.split('\n');

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const impM = line.match(/^\s*import\s+([A-Za-z0-9_.,\s]+)/);
    if (impM) {
      for (const part of impM[1].split(',')) {
        const mod = part.trim().split(/\s+/)[0];
        if (mod) imports.push(mod);
      }
    }
    const fromM = line.match(/^\s*from\s+(\.+[A-Za-z0-9_.]*|[A-Za-z0-9_.]+)\s+import\b/);
    if (fromM) imports.push(fromM[1]);

    const defM = line.match(/^(\s*)(?:async\s+)?(def|class)\s+([A-Za-z_][A-Za-z0-9_]*)\s*[\(:]/);
    if (defM) {
      const baseIndent = defM[1].length;
      const startLine = i + 1;
      let endLine = startLine;
      for (let j = i + 1; j < lines.length; j++) {
        const sub = lines[j];
        if (sub.trim() === '' || sub.trim().startsWith('#')) continue;
        const subIndent = sub.search(/\S/);
        if (subIndent <= baseIndent) break;
        endLine = j + 1;
      }

      let kind = defM[2] === 'class' ? 'class' : 'function';
      let name = defM[3];
      if (i > 0) {
        const prev = lines[i - 1].trim();
        const routeM = prev.match(/^@(?:app|router|bp)\.(get|post|put|patch|delete|route)\(\s*['"]([^'"]+)['"]/i);
        if (routeM) {
          kind = 'endpoint';
          name = `${routeM[1].toUpperCase()} ${routeM[2]}`;
        }
      }

      symbols.push({
        name,
        kind,
        exported: !name.startsWith('_'),
        startLine,
        endLine,
        signature: line.trim().slice(0, 120)
      });
    }
  }

  return { symbols, imports: [...new Set(imports)] };
}

function parseGeneric(code) {
  const symbols = [];
  const masked = maskJsCommentsAndStrings(code);
  const lineStarts = buildLineStarts(code);
  const lines = code.split('\n');
  const genericRe =
    /^[ \t]*(?:pub\s+(?:async\s+)?)?(?:public\s+|private\s+|protected\s+|internal\s+|static\s+|async\s+|override\s+)*(func|fn|function|def|class|struct|interface|enum|trait|protocol)\s+([A-Za-z_][A-Za-z0-9_]*)/gm;

  let m;
  while ((m = genericRe.exec(masked)) !== null) {
    const startLine = offsetToLine(lineStarts, m.index);
    const kindWord = m[1];
    const kind =
      kindWord === 'func' || kindWord === 'fn' || kindWord === 'function' || kindWord === 'def'
        ? 'function'
        : kindWord === 'class' || kindWord === 'struct'
          ? 'class'
          : kindWord;
    const endLine = Math.max(
      startLine,
      findBlockEndLine(masked, lineStarts, m.index + m[0].length, startLine)
    );
    symbols.push({
      name: m[2],
      kind,
      exported: true,
      startLine,
      endLine,
      signature: (lines[startLine - 1] || '').trim().slice(0, 120)
    });
  }
  return { symbols, imports: [] };
}

function parseFileEntry(entry) {
  const raw = fs.readFileSync(entry.absPath, 'utf8');
  let parsed;
  if (entry.lang === 'ts' || entry.lang === 'tsx' || entry.lang === 'js' || entry.lang === 'jsx') {
    parsed = parseJsTsBlock(raw, 0);
  } else if (entry.lang === 'astro') {
    parsed = parseAstro(raw);
  } else if (entry.lang === 'sql') {
    parsed = parseSql(raw);
  } else if (entry.lang === 'python') {
    parsed = parsePython(raw);
  } else {
    parsed = parseGeneric(raw);
  }

  return {
    key: entry.key,
    lang: entry.lang,
    mtimeMs: entry.mtimeMs,
    size: entry.size,
    parserVersion: PARSER_VERSION,
    lineCount: raw.split('\n').length,
    imports: parsed.imports || [],
    sqlRefs: parsed.sqlRefs || [],
    symbols: parsed.symbols || []
  };
}

function resolveImportPath(fromFileKey, importSpec, fileKeySet) {
  if (!importSpec.startsWith('.')) return null;
  const slashIdx = fromFileKey.lastIndexOf('/');
  const fromDir = slashIdx === -1 ? '' : fromFileKey.slice(0, slashIdx);
  const joined = toPosix(path.posix.normalize(fromDir ? `${fromDir}/${importSpec}` : importSpec));
  const candidates = [
    joined,
    `${joined}.ts`,
    `${joined}.tsx`,
    `${joined}.js`,
    `${joined}.jsx`,
    `${joined}.mjs`,
    `${joined}.cjs`,
    `${joined}.astro`,
    `${joined}/index.ts`,
    `${joined}/index.tsx`,
    `${joined}/index.js`,
    `${joined}/index.mjs`
  ];
  if (/\.(js|mjs|cjs)$/i.test(joined)) {
    const noExt = joined.replace(/\.(js|mjs|cjs)$/i, '');
    candidates.push(`${noExt}.ts`, `${noExt}.tsx`, `${noExt}.mts`, `${noExt}.cts`, `${noExt}.jsx`);
  }
  for (const c of candidates) {
    if (fileKeySet.has(c)) return c;
  }
  return null;
}

export function scanCodebase(projectRoot, options = {}) {
  const devmapDir = path.join(projectRoot, '.devmap');
  const codeGraphPath = path.join(devmapDir, 'code-graph.json');
  const projectYamlPath = path.join(devmapDir, 'project.yaml');

  let projectMeta = {};
  if (fs.existsSync(projectYamlPath)) {
    projectMeta = parseSimpleYaml(fs.readFileSync(projectYamlPath, 'utf8'));
  }

  let existingCache = null;
  if (!options.full && fs.existsSync(codeGraphPath)) {
    try {
      existingCache = JSON.parse(fs.readFileSync(codeGraphPath, 'utf8'));
    } catch {
      existingCache = null;
    }
  }

  const collected = collectFiles(projectRoot, '');
  if (Array.isArray(projectMeta.external_repos)) {
    for (const extRepo of projectMeta.external_repos) {
      if (!extRepo || !extRepo.alias || !extRepo.path) continue;
      const extRoot = path.isAbsolute(extRepo.path)
        ? extRepo.path
        : path.resolve(projectRoot, extRepo.path);
      collected.push(...collectFiles(extRoot, `@${extRepo.alias}`));
    }
  }

  const files = {};
  let cacheHits = 0;
  let parsedCount = 0;

  for (const entry of collected) {
    const cached = existingCache?.files?.[entry.key];
    if (
      cached &&
      cached.parserVersion === PARSER_VERSION &&
      cached.mtimeMs === entry.mtimeMs &&
      cached.size === entry.size
    ) {
      files[entry.key] = {
        ...cached,
        symbols: (cached.symbols || []).map((s) => ({ ...s }))
      };
      cacheHits++;
    } else {
      try {
        files[entry.key] = parseFileEntry(entry);
        parsedCount++;
      } catch {
        // skip unreadable file
      }
    }
  }

  const fileKeys = Object.keys(files).sort();
  const fileKeySet = new Set(fileKeys);
  const symbols = {};
  const nameToIds = new Map();
  const fileSymbolsMap = new Map();
  const sqlTableMap = new Map();

  for (const fk of fileKeys) {
    const f = files[fk];
    const resolvedImports = [];
    for (const imp of f.imports || []) {
      const target = resolveImportPath(fk, imp, fileKeySet);
      if (target) resolvedImports.push(target);
    }
    f.resolvedImports = [...new Set(resolvedImports)];
    const fileSyms = [];
    fileSymbolsMap.set(fk, fileSyms);

    for (let sIdx = 0; sIdx < (f.symbols || []).length; sIdx++) {
      const sym = f.symbols[sIdx];
      let id = `${fk}#${sym.name}`;
      if (symbols[id]) {
        id = `${fk}#${sym.name}@L${sym.startLine}`;
        if (symbols[id]) id = `${fk}#${sym.name}@L${sym.startLine}-${sIdx}`;
      }
      const symEntry = {
        id,
        file: fk,
        lang: f.lang,
        name: sym.name,
        kind: sym.kind,
        exported: Boolean(sym.exported),
        startLine: sym.startLine,
        endLine: sym.endLine,
        signature: sym.signature || '',
        calls: [],
        calledBy: []
      };
      symbols[id] = symEntry;
      fileSyms.push(symEntry);
      if ((sym.kind === 'table' || sym.kind === 'view') && !sqlTableMap.has(sym.name)) {
        sqlTableMap.set(sym.name, symEntry);
      }

      if (!GENERIC_CALL_NAMES.has(sym.name) && sym.name.length > 2) {
        if (!nameToIds.has(sym.name)) nameToIds.set(sym.name, []);
        nameToIds.get(sym.name).push(id);
      }
    }
  }

  // Build call graph by scanning symbol line slices in source files
  const entryByKey = new Map(collected.map((c) => [c.key, c]));
  const callRe = /\b([A-Za-z_$][A-Za-z0-9_$]*)\s*\(/g;

  for (const fk of fileKeys) {
    const f = files[fk];
    const fileSymbols = fileSymbolsMap.get(fk) || [];
    if (fileSymbols.length === 0) continue;

    const entry = entryByKey.get(fk);
    if (!entry) continue;
    let lines;
    try {
      lines = fs.readFileSync(entry.absPath, 'utf8').split('\n');
    } catch {
      continue;
    }

    const importedSet = new Set(f.resolvedImports || []);
    for (const sym of fileSymbols) {
      const slice = lines.slice(Math.max(0, sym.startLine - 1), sym.endLine).join('\n');
      const callsSet = new Set();
      callRe.lastIndex = 0;
      let m;
      while ((m = callRe.exec(slice)) !== null) {
        const calleeName = m[1];
        if (calleeName === sym.name || GENERIC_CALL_NAMES.has(calleeName)) continue;
        const candidates = nameToIds.get(calleeName);
        if (!candidates || candidates.length === 0) continue;

        let chosen = candidates.find((cid) => importedSet.has(symbols[cid].file));
        if (!chosen) chosen = candidates.find((cid) => symbols[cid].file === fk);
        if (!chosen && candidates.length === 1) chosen = candidates[0];

        if (chosen && chosen !== sym.id) {
          callsSet.add(chosen);
          if (callsSet.size >= 25) break;
        }
      }
      sym.calls = [...callsSet];
    }
  }

  for (const sym of Object.values(symbols)) {
    for (const targetId of sym.calls) {
      if (symbols[targetId]) {
        symbols[targetId].calledBy.push(sym.id);
      }
    }
  }

  // Build compact edges list
  const edges = [];
  for (const fk of fileKeys) {
    for (const target of files[fk].resolvedImports || []) {
      edges.push({ from: fk, to: target, type: 'imports' });
    }
    for (const sqlTarget of files[fk].sqlRefs || []) {
      const match = sqlTableMap.get(sqlTarget);
      if (match) {
        edges.push({ from: fk, to: match.id, type: 'sql_ref' });
      }
    }
  }
  for (const sym of Object.values(symbols)) {
    for (const targetId of sym.calls) {
      edges.push({ from: sym.id, to: targetId, type: 'calls' });
    }
  }

  const graph = {
    version: PARSER_VERSION,
    scannedAt: new Date().toISOString(),
    root: toPosix(projectRoot),
    stats: {
      files: fileKeys.length,
      symbols: Object.keys(symbols).length,
      edges: edges.length,
      cacheHits,
      parsedCount
    },
    files,
    symbols,
    edges
  };

  if (fs.existsSync(devmapDir)) {
    atomicWriteFile(codeGraphPath, JSON.stringify(graph, null, 2));
  }
  return graph;
}
