(() => {
  const I18N = {
    cs: {
      viewMindmap: 'Mind Mapa',
      viewGraphify: 'Síť kódu (Graphify)',
      addBtn: '+ Přidat',
      rescanBtn: 'Rescan kódu',
      allBranches: 'Všechny větve',
      allZones: 'Všechny zóny',
      showArchived: 'Zobrazit archiv opravených (done)',
      expandCode: 'Rozbalit kódové funkce v mapě',
      collisionsQueue: 'Kolize k rozhodnutí',
      reviewQueue: 'Ke kontrole & Ladění designu',
      checksHead: 'Kontroly projektu',
      fitView: 'Vycentrovat',
      selectPrompt: 'Klikni na libovolný uzel v mapě nebo v levém panelu.',
      newNodeTitle: 'Nový uzel v .devmap/',
      fieldType: 'Typ',
      fieldId: 'ID (kebab-case, volitelné)',
      fieldTitle: 'Název',
      fieldSummary: '1-řádkové shrnutí (pro agenta)',
      fieldZone: 'Bezpečnostní zóna',
      fieldStatus: 'Stav',
      fieldLinks: 'Propojené uzly (ID oddělená čárkou)',
      fieldRefs: 'Odkazy na kód (soubor#funkce, čárkou)',
      fieldBody: 'Markdown detail',
      cancel: 'Zrušit',
      create: 'Vytvořit',
      hintMindmap: 'Kolečko = zoom · Tažení = posun · Klik na + = rozbalit funkce kódu',
      hintGraphify: 'Klik na uzel zvýrazní 1–2 hopy dopadu změny (Impact Radius)',
      approveSolution: 'Potvrdit řešení',
      recommended: 'Doporučeno',
      customProposalTitle: 'Vlastní řešení (agent ho přezkoumá proti kolizím)',
      submitCustom: 'Odeslat vlastní řešení',
      reviewActions: 'Rozhodnutí po kontrole',
      notePlaceholder: 'Volitelná poznámka (např. co doladit v designu nebo co bylo ověřeno)...',
      markDone: 'Schválit (Done)',
      markFunctionalOk: 'Funkčně OK — ladit design',
      returnProgress: 'Vrátit do práce',
      createFix: 'Založit opravu',
      markRejected: 'Zamítnout',
      saveNode: 'Uložit změny do .md',
      savedToast: 'Uloženo do .devmap/',
      rescannedToast: 'Kód znovu naskenován',
      noItems: 'Nic tu teď nečeká.'
    },
    en: {
      viewMindmap: 'Mind Map',
      viewGraphify: 'Code Network (Graphify)',
      addBtn: '+ Add',
      rescanBtn: 'Rescan Code',
      allBranches: 'All branches',
      allZones: 'All zones',
      showArchived: 'Show archived done fixes',
      expandCode: 'Expand code symbols in map',
      collisionsQueue: 'Collisions to Decide',
      reviewQueue: 'Review & Design Polish',
      checksHead: 'Project Checks',
      fitView: 'Center View',
      selectPrompt: 'Click any node on the map or in the left sidebar.',
      newNodeTitle: 'New Node in .devmap/',
      fieldType: 'Type',
      fieldId: 'ID (kebab-case, optional)',
      fieldTitle: 'Title',
      fieldSummary: '1-line summary (for agent)',
      fieldZone: 'Security zone',
      fieldStatus: 'Status',
      fieldLinks: 'Linked nodes (comma-separated IDs)',
      fieldRefs: 'Code refs (file#symbol, comma-separated)',
      fieldBody: 'Markdown body',
      cancel: 'Cancel',
      create: 'Create',
      hintMindmap: 'Wheel = zoom · Drag = pan · Click + = expand code symbols',
      hintGraphify: 'Click a node to highlight its 1–2 hop impact radius',
      approveSolution: 'Approve Option',
      recommended: 'Recommended',
      customProposalTitle: 'Custom solution (agent will re-check for collisions)',
      submitCustom: 'Submit Custom Solution',
      reviewActions: 'Review Decision',
      notePlaceholder: 'Optional note (e.g. design polish feedback or verification note)...',
      markDone: 'Approve (Done)',
      markFunctionalOk: 'Functional OK — Polish Design',
      returnProgress: 'Return to In Progress',
      createFix: 'Create Fix',
      markRejected: 'Reject',
      saveNode: 'Save changes to .md',
      savedToast: 'Saved to .devmap/',
      rescannedToast: 'Code rescanned',
      noItems: 'Nothing waiting here.'
    }
  };

  const state = {
    lang: 'cs',
    theme: 'dark',
    view: 'mindmap', // mindmap | graphify
    appState: null,
    codeGraph: null,
    selectedId: null,
    selectedDetail: null,
    expandedCodeNodes: new Set(),
    showArchived: false,
    expandAllCode: false,
    search: '',
    filterBranch: 'all',
    filterZone: 'all',
    transform: { x: 60, y: 40, k: 1 },
    graphifyPositions: new Map()
  };

  const $ = (id) => document.getElementById(id);

  function t(key) {
    return I18N[state.lang][key] || I18N.en[key] || key;
  }

  function applyI18n() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    $('btnLang').textContent = state.lang.toUpperCase();
    $('canvasHint').textContent = state.view === 'mindmap' ? t('hintMindmap') : t('hintGraphify');
  }

  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  async function api(url, opts = {}) {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...opts
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  async function refreshAll() {
    const [appState, codeGraph] = await Promise.all([
      api('/api/state'),
      api('/api/code-graph')
    ]);
    state.appState = appState;
    state.codeGraph = codeGraph;
    renderHeader();
    renderSidebar();
    renderCanvas();
    if (state.selectedId) {
      await loadNodeDetail(state.selectedId, false);
    }
  }

  function renderHeader() {
    const { project, stats } = state.appState;
    $('projectName').textContent = project.name;
    const pb = $('profileBadge');
    pb.textContent = String(project.profile || 'hybrid').toUpperCase();
    pb.className = 'badge ' + (project.profile === 'public' ? 'badge-danger' : project.profile === 'private' ? 'badge-success' : 'badge-info');

    const totalWork = Math.max(1, (stats.features || 0) + (stats.fixes || 0));
    const pctDone = Math.round(((stats.done || 0) / totalWork) * 100);
    const pctPolish = Math.round(((stats.functional_ok || 0) / totalWork) * 100);
    const pctRev = Math.round(((stats.review || 0) / totalWork) * 100);
    const pctAct = Math.round(((stats.in_progress || 0) / totalWork) * 100);

    $('progDone').style.width = `${pctDone}%`;
    $('progPolish').style.width = `${pctPolish}%`;
    $('progReview').style.width = `${pctRev}%`;
    $('progActive').style.width = `${pctAct}%`;
    $('progressText').textContent = `${stats.progressPct || 0}% (${stats.done || 0}/${totalWork})`;
  }

  function renderSidebar() {
    const { graph, checks } = state.appState;
    const nodes = graph.nodes || [];

    const openCollisions = nodes.filter(
      (n) => n.type === 'collision' && (n.status === 'open' || n.status === 'custom_proposal')
    );
    $('collisionCount').textContent = String(openCollisions.length);
    const colBox = $('collisionList');
    colBox.innerHTML = '';
    if (openCollisions.length === 0) {
      colBox.innerHTML = `<div class="list-item-sub">${t('noItems')}</div>`;
    } else {
      for (const c of openCollisions) {
        const div = document.createElement('div');
        div.className = `list-item ${state.selectedId === c.id ? 'active' : ''}`;
        const badgeCls =
          c.status === 'custom_proposal'
            ? 'badge-purple'
            : c.severity === 'blocker'
              ? 'badge-danger'
              : 'badge-warning';
        div.innerHTML = `
          <div class="list-item-top">
            <span>${escapeHtml(c.title)}</span>
            <span class="badge ${badgeCls}">${escapeHtml(c.status === 'custom_proposal' ? 'recheck' : c.severity)}</span>
          </div>
          <div class="list-item-sub">${escapeHtml(c.summary)}</div>
        `;
        div.onclick = () => selectNode(c.id);
        colBox.appendChild(div);
      }
    }

    const revNodes = nodes.filter(
      (n) => (n.type === 'feature' || n.type === 'fix') && (n.status === 'review' || n.status === 'functional_ok')
    );
    $('reviewCount').textContent = String(revNodes.length);
    const revBox = $('reviewList');
    revBox.innerHTML = '';
    if (revNodes.length === 0) {
      revBox.innerHTML = `<div class="list-item-sub">${t('noItems')}</div>`;
    } else {
      for (const n of revNodes) {
        const div = document.createElement('div');
        div.className = `list-item ${state.selectedId === n.id ? 'active' : ''}`;
        const bCls = n.status === 'functional_ok' ? 'badge-pink' : 'badge-info';
        div.innerHTML = `
          <div class="list-item-top">
            <span>${escapeHtml(n.title)}</span>
            <span class="badge ${bCls}">${escapeHtml(n.status)}</span>
          </div>
          <div class="list-item-sub">${escapeHtml(n.polish_note || n.summary)}</div>
        `;
        div.onclick = () => selectNode(n.id);
        revBox.appendChild(div);
      }
    }

    const issues = checks.issues || [];
    $('checksCount').textContent = `${checks.errors}E/${checks.warnings}W`;
    $('checksCount').className = `pill ${checks.errors > 0 ? 'pill-danger' : checks.warnings > 0 ? 'pill-warning' : ''}`;
    const chkBox = $('checksList');
    chkBox.innerHTML = '';
    if (issues.length === 0) {
      chkBox.innerHTML = `<div class="list-item-sub">OK</div>`;
    } else {
      for (const iss of issues.slice(0, 12)) {
        const div = document.createElement('div');
        div.className = 'list-item';
        div.innerHTML = `
          <div class="list-item-top">
            <span>${escapeHtml(iss.code)}</span>
            <span class="badge ${iss.level === 'error' ? 'badge-danger' : 'badge-warning'}">${escapeHtml(iss.level)}</span>
          </div>
          <div class="list-item-sub" title="${escapeHtml(iss.message)}">${escapeHtml(iss.message)}</div>
        `;
        if (iss.nodeId) div.onclick = () => selectNode(iss.nodeId);
        chkBox.appendChild(div);
      }
    }
  }

  function statusColor(node) {
    if (node.effectiveBlocked || node.status === 'blocked') return 'var(--danger)';
    if (node.type === 'collision') {
      if (node.status === 'custom_proposal') return 'var(--purple)';
      if (node.status === 'resolved' || node.status === 'dismissed') return 'var(--success)';
      return node.severity === 'blocker' ? 'var(--danger)' : 'var(--warning)';
    }
    switch (node.status) {
      case 'done': return 'var(--success)';
      case 'functional_ok': return 'var(--pink)';
      case 'review': return 'var(--primary)';
      case 'in_progress': return 'var(--warning)';
      case 'approved': return '#38bdf8';
      case 'rejected': return '#64748b';
      default: return 'var(--border)';
    }
  }

  function matchesFilter(node) {
    if (!state.showArchived && node.archived) return false;
    if (state.filterBranch !== 'all' && node.type !== state.filterBranch) return false;
    if (state.filterZone !== 'all' && node.zone !== state.filterZone) return false;
    if (state.search) {
      const q = state.search.toLowerCase();
      const hay = `${node.id} ${node.title} ${node.summary} ${(node.code_refs || []).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  function renderCanvas() {
    if (!state.appState) return;
    if (state.view === 'mindmap') renderMindMap();
    else renderGraphify();
  }

  function applyViewportTransform() {
    const { x, y, k } = state.transform;
    $('viewport').setAttribute('transform', `translate(${x},${y}) scale(${k})`);
  }

  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    return el;
  }

  function renderMindMap() {
    const edgesLayer = $('edgesLayer');
    const nodesLayer = $('nodesLayer');
    edgesLayer.innerHTML = '';
    nodesLayer.innerHTML = '';

    const { project, graph } = state.appState;
    const allNodes = graph.nodes || [];
    const filtered = allNodes.filter(matchesFilter);

    const branches = [
      { key: 'concept', label: state.lang === 'cs' ? 'Koncept' : 'Concept', types: ['concept'] },
      { key: 'design', label: 'Design', types: ['design'] },
      { key: 'module', label: state.lang === 'cs' ? 'Moduly & Kód' : 'Modules & Code', types: ['module'] },
      { key: 'feature', label: 'Features', types: ['feature'] },
      { key: 'fix', label: state.lang === 'cs' ? 'Opravy' : 'Fixes', types: ['fix'] },
      { key: 'collision', label: state.lang === 'cs' ? 'Kolize' : 'Collisions', types: ['collision'] }
    ];

    const posMap = new Map();
    const cardW = 224;
    const cardH = 54;
    const rootX = 40;
    const branchX = 320;
    const leafX = 590;
    const codeX = 880;

    let cursorY = 40;
    const branchCenters = [];
    const codeCards = [];

    for (const br of branches) {
      const items = filtered.filter((n) => br.types.includes(n.type));
      if (items.length === 0 && br.key === 'design') continue;

      const brStartY = cursorY;
      if (items.length === 0) {
        cursorY += 74;
      } else {
        for (const item of items) {
          const itemY = cursorY;
          posMap.set(item.id, { x: leafX, y: itemY, w: cardW, h: cardH });

          const showCode = state.expandAllCode || state.expandedCodeNodes.has(item.id);
          const refs = [...new Set([...(item.code_refs || []), ...(item.implemented_in || [])])];
          if (showCode && refs.length > 0) {
            let cy = itemY;
            for (const r of refs.slice(0, 6)) {
              codeCards.push({ parentId: item.id, ref: r, x: codeX, y: cy, w: 230, h: 36 });
              cy += 44;
            }
            cursorY = Math.max(cursorY + 72, cy + 8);
          } else {
            cursorY += 72;
          }
        }
      }
      const brEndY = cursorY - 18;
      const brMidY = (brStartY + brEndY) / 2;
      branchCenters.push({ ...br, x: branchX, y: brMidY - 20, w: 175, h: 42, items });
    }

    const totalH = Math.max(260, cursorY);
    const rootPos = { x: rootX, y: totalH / 2 - 28, w: 190, h: 56 };

    // Draw tree edges: root -> branches -> nodes -> expanded code
    for (const br of branchCenters) {
      drawBezier(edgesLayer, rootPos.x + rootPos.w, rootPos.y + rootPos.h / 2, br.x, br.y + br.h / 2, 'var(--edge-tree)', 2);
      for (const item of br.items) {
        const p = posMap.get(item.id);
        drawBezier(edgesLayer, br.x + br.w, br.y + br.h / 2, p.x, p.y + p.h / 2, 'var(--edge-tree)', 1.8);
      }
    }

    for (const cc of codeCards) {
      const parentPos = posMap.get(cc.parentId);
      if (parentPos) {
        drawBezier(edgesLayer, parentPos.x + parentPos.w, parentPos.y + parentPos.h / 2, cc.x, cc.y + cc.h / 2, 'var(--edge-link)', 1.4, '4 3');
      }
    }

    // Draw cross-links (collisions & fix links)
    for (const e of graph.edges || []) {
      const a = posMap.get(e.from);
      const b = posMap.get(e.to);
      if (!a || !b) continue;
      const isDanger = e.type === 'collision_affects';
      const color = isDanger ? 'var(--danger)' : 'var(--primary)';
      const x1 = a.x + a.w / 2;
      const y1 = a.y + a.h / 2;
      const x2 = b.x + b.w / 2;
      const y2 = b.y + b.h / 2;
      const path = svgEl('path', {
        d: `M ${x1} ${y1} Q ${(x1 + x2) / 2 + 40} ${(y1 + y2) / 2} ${x2} ${y2}`,
        fill: 'none',
        stroke: color,
        'stroke-width': isDanger ? 2 : 1.3,
        'stroke-dasharray': '5 4',
        opacity: 0.72,
        class: 'edge-path',
        'marker-end': isDanger ? 'url(#arrowDanger)' : 'url(#arrowLink)'
      });
      edgesLayer.appendChild(path);
    }

    // Draw root node
    drawSimpleBox(nodesLayer, rootPos.x, rootPos.y, rootPos.w, rootPos.h, project.name, `${project.profile.toUpperCase()} · ${graph.stats.done}/${graph.stats.features + graph.stats.fixes}`, 'var(--primary)');

    // Draw branch hubs
    for (const br of branchCenters) {
      const sub =
        br.key === 'fix' && (graph.stats.archivedFixes || 0) > 0 && !state.showArchived
          ? `${br.items.length} (+${graph.stats.archivedFixes} archiv)`
          : `${br.items.length}`;
      drawSimpleBox(nodesLayer, br.x, br.y, br.w, br.h, br.label, sub, 'var(--border)');
    }

    // Draw semantic nodes
    for (const item of filtered) {
      const p = posMap.get(item.id);
      if (!p) continue;
      drawSemanticNodeCard(nodesLayer, item, p.x, p.y, p.w, p.h);
    }

    // Draw expanded code cards
    for (const cc of codeCards) {
      const sym = state.codeGraph?.symbols?.[cc.ref];
      const label = cc.ref.split('#').pop() || cc.ref;
      const sub = sym ? `${sym.file}:L${sym.startLine}-${sym.endLine}` : cc.ref;
      drawSimpleBox(nodesLayer, cc.x, cc.y, cc.w, cc.h, label, sub, 'var(--edge-link)');
    }

    applyViewportTransform();
  }

  function drawBezier(parent, x1, y1, x2, y2, stroke, width = 1.5, dash = '') {
    const mx = (x1 + x2) / 2;
    const attrs = {
      d: `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`,
      fill: 'none',
      stroke,
      'stroke-width': width,
      class: 'edge-path'
    };
    if (dash) attrs['stroke-dasharray'] = dash;
    parent.appendChild(svgEl('path', attrs));
  }

  function drawSimpleBox(parent, x, y, w, h, title, sub, strokeColor) {
    const g = svgEl('g', { transform: `translate(${x},${y})` });
    g.appendChild(
      svgEl('rect', {
        width: w,
        height: h,
        rx: 10,
        fill: 'var(--surface)',
        stroke: strokeColor,
        'stroke-width': 2
      })
    );
    const t1 = svgEl('text', { x: 12, y: h > 44 ? 23 : 16, fill: 'var(--text)', 'font-size': 12, 'font-weight': 700 });
    t1.textContent = truncate(title, 24);
    g.appendChild(t1);
    if (sub) {
      const t2 = svgEl('text', { x: 12, y: h > 44 ? 41 : 30, fill: 'var(--muted)', 'font-size': 10 });
      t2.textContent = truncate(sub, 28);
      g.appendChild(t2);
    }
    parent.appendChild(g);
  }

  function drawSemanticNodeCard(parent, item, x, y, w, h) {
    const selected = state.selectedId === item.id;
    const g = svgEl('g', {
      class: 'node-group',
      'data-id': item.id,
      transform: `translate(${x},${y})`
    });
    const stroke = selected ? 'var(--primary)' : statusColor(item);
    g.appendChild(
      svgEl('rect', {
        width: w,
        height: h,
        rx: 9,
        fill: 'var(--surface)',
        stroke,
        'stroke-width': selected ? 3 : 2,
        class: 'node-card'
      })
    );

    const t1 = svgEl('text', { x: 11, y: 20, fill: 'var(--text)', 'font-size': 12, 'font-weight': 700 });
    t1.textContent = truncate(item.title, 23);
    g.appendChild(t1);

    const meta = `${item.status} · ${item.zone}${item.effectiveBlocked ? ' · BLOCKED' : ''}`;
    const t2 = svgEl('text', { x: 11, y: 38, fill: 'var(--muted)', 'font-size': 10 });
    t2.textContent = truncate(meta, 28);
    g.appendChild(t2);

    const refCount = (item.code_refs?.length || 0) + (item.implemented_in?.length || 0);
    if (refCount > 0) {
      const btnG = svgEl('g', { transform: `translate(${w - 26}, 15)` });
      btnG.appendChild(
        svgEl('rect', { width: 18, height: 18, rx: 5, fill: 'var(--surface-2)', stroke: 'var(--border)' })
      );
      const plus = svgEl('text', { x: 5.5, y: 13, fill: 'var(--primary)', 'font-size': 12, 'font-weight': 700 });
      plus.textContent = state.expandedCodeNodes.has(item.id) ? '−' : '+';
      btnG.appendChild(plus);
      btnG.addEventListener('click', (ev) => {
        ev.stopPropagation();
        if (state.expandedCodeNodes.has(item.id)) state.expandedCodeNodes.delete(item.id);
        else state.expandedCodeNodes.add(item.id);
        renderCanvas();
      });
      g.appendChild(btnG);
    }

    g.addEventListener('click', () => selectNode(item.id));
    parent.appendChild(g);
  }

  function renderGraphify() {
    const edgesLayer = $('edgesLayer');
    const nodesLayer = $('nodesLayer');
    edgesLayer.innerHTML = '';
    nodesLayer.innerHTML = '';

    const semNodes = (state.appState?.graph?.nodes || []).filter(matchesFilter);
    const cg = state.codeGraph || { files: {}, edges: [] };
    const codeFileKeys = Object.keys(cg.files || {}).slice(0, 60);

    const allGraphNodes = [
      ...semNodes.map((n) => ({ id: n.id, label: n.title, kind: n.type, sem: n })),
      ...codeFileKeys.map((fk) => ({ id: fk, label: fk.split('/').pop(), kind: 'code', fileKey: fk }))
    ];

    const N = allGraphNodes.length;
    if (N === 0) return;

    // Seed positions deterministically in a circle then run 80 force iterations
    const pos = new Map();
    const cx = 520;
    const cy = 340;
    const radius = Math.max(180, N * 9);
    allGraphNodes.forEach((n, idx) => {
      const angle = (2 * Math.PI * idx) / N;
      pos.set(n.id, {
        x: cx + Math.cos(angle) * radius,
        y: cy + Math.sin(angle) * radius,
        vx: 0,
        vy: 0
      });
    });

    const netEdges = [];
    const idSet = new Set(allGraphNodes.map((n) => n.id));
    for (const e of state.appState?.graph?.edges || []) {
      const toFile = e.to.split('#')[0];
      const target = idSet.has(e.to) ? e.to : idSet.has(toFile) ? toFile : null;
      if (idSet.has(e.from) && target) netEdges.push({ from: e.from, to: target, type: e.type });
    }
    for (const e of cg.edges || []) {
      if (e.type === 'imports' && idSet.has(e.from) && idSet.has(e.to)) {
        netEdges.push({ from: e.from, to: e.to, type: 'imports' });
      }
    }

    for (let iter = 0; iter < 65; iter++) {
      for (let i = 0; i < N; i++) {
        const a = pos.get(allGraphNodes[i].id);
        for (let j = i + 1; j < N; j++) {
          const b = pos.get(allGraphNodes[j].id);
          const dx = b.x - a.x || 0.1;
          const dy = b.y - a.y || 0.1;
          const d2 = Math.max(100, dx * dx + dy * dy);
          const force = 3800 / d2;
          const dist = Math.sqrt(d2);
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          a.vx -= fx; a.vy -= fy;
          b.vx += fx; b.vy += fy;
        }
      }
      for (const e of netEdges) {
        const a = pos.get(e.from);
        const b = pos.get(e.to);
        if (!a || !b) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        a.vx += dx * 0.03; a.vy += dy * 0.03;
        b.vx -= dx * 0.03; b.vy -= dy * 0.03;
      }
      for (const n of allGraphNodes) {
        const p = pos.get(n.id);
        p.vx = (p.vx + (cx - p.x) * 0.008) * 0.82;
        p.vy = (p.vy + (cy - p.y) * 0.008) * 0.82;
        p.x += p.vx;
        p.y += p.vy;
      }
    }

    // 1-2 hop impact set from selectedId
    const impactSet = new Set();
    if (state.selectedId && idSet.has(state.selectedId)) {
      impactSet.add(state.selectedId);
      for (let hop = 0; hop < 2; hop++) {
        const cur = [...impactSet];
        for (const e of netEdges) {
          if (cur.includes(e.from)) impactSet.add(e.to);
          if (cur.includes(e.to)) impactSet.add(e.from);
        }
      }
    }

    for (const e of netEdges) {
      const a = pos.get(e.from);
      const b = pos.get(e.to);
      if (!a || !b) continue;
      const dimmed = impactSet.size > 0 && !(impactSet.has(e.from) && impactSet.has(e.to));
      edgesLayer.appendChild(
        svgEl('line', {
          x1: a.x,
          y1: a.y,
          x2: b.x,
          y2: b.y,
          stroke: e.type === 'collision_affects' ? 'var(--danger)' : 'var(--edge-link)',
          'stroke-width': e.type === 'collision_affects' ? 2 : 1.2,
          class: `edge-path ${dimmed ? 'dimmed' : ''}`
        })
      );
    }

    for (const n of allGraphNodes) {
      const p = pos.get(n.id);
      const dimmed = impactSet.size > 0 && !impactSet.has(n.id);
      const g = svgEl('g', {
        class: `node-group ${dimmed ? 'dimmed' : ''}`,
        transform: `translate(${p.x},${p.y})`
      });
      const r = n.sem ? 14 : 9;
      const fill = n.sem ? statusColor(n.sem) : 'var(--surface-2)';
      g.appendChild(
        svgEl('circle', {
          r,
          fill,
          stroke: state.selectedId === n.id ? 'var(--primary)' : 'var(--text)',
          'stroke-width': state.selectedId === n.id ? 3 : 1.2
        })
      );
      const txt = svgEl('text', { x: r + 5, y: 4, fill: 'var(--text)', 'font-size': 11, 'font-weight': n.sem ? 700 : 400 });
      txt.textContent = truncate(n.label, 22);
      g.appendChild(txt);
      g.addEventListener('click', () => {
        if (n.sem) {
          selectNode(n.id);
        } else {
          state.selectedId = n.id;
          renderGraphify();
          showCodeFileDetail(n.fileKey);
        }
      });
      nodesLayer.appendChild(g);
    }

    applyViewportTransform();
  }

  function showCodeFileDetail(fileKey) {
    const f = state.codeGraph?.files?.[fileKey];
    if (!f) return;
    $('detailEmpty').classList.add('hidden');
    const body = $('detailBody');
    body.classList.remove('hidden');
    body.innerHTML = `
      <div class="detail-header">
        <strong>${escapeHtml(fileKey)}</strong>
        <div class="detail-meta">
          <span class="badge badge-zone">${escapeHtml(f.lang)}</span>
          <span class="pill">${f.lineCount} lines</span>
        </div>
      </div>
      <div class="card-box">
        <strong>Symbols</strong>
        <div class="chips">
          ${(f.symbols || []).map((s) => `<span class="chip chip-static">${escapeHtml(s.name)} L${s.startLine}-${s.endLine} [${escapeHtml(s.kind)}]</span>`).join('') || '<span class="list-item-sub">none</span>'}
        </div>
      </div>
      <div class="card-box">
        <strong>Resolved Imports</strong>
        <div class="chips">
          ${(f.resolvedImports || []).map((imp) => `<span class="chip chip-static">${escapeHtml(imp)}</span>`).join('') || '<span class="list-item-sub">none</span>'}
        </div>
      </div>
    `;
  }

  async function selectNode(id) {
    state.selectedId = id;
    renderSidebar();
    renderCanvas();
    await loadNodeDetail(id, true);
  }

  async function loadNodeDetail(id, _scroll) {
    try {
      const detail = await api(`/api/node/${encodeURIComponent(id)}`);
      state.selectedDetail = detail;
      renderDetailPanel(detail);
    } catch {
      // node might be a code file in Graphify view
    }
  }

  function renderDetailPanel(detail) {
    const { node, resolvedRefs } = detail;
    $('detailEmpty').classList.add('hidden');
    const box = $('detailBody');
    box.classList.remove('hidden');

    const isCollision = node.type === 'collision';
    const isWork = node.type === 'feature' || node.type === 'fix';
    const statusChoices = isCollision
      ? ['open', 'custom_proposal', 'resolved', 'dismissed']
      : isWork
        ? ['idea', 'planned', 'blocked', 'approved', 'in_progress', 'review', 'functional_ok', 'done', 'rejected']
        : ['active', 'draft', 'done'];

    let html = `
      <div class="detail-header">
        <div class="detail-meta">
          <span class="badge badge-info">${escapeHtml(node.type)}</span>
          <span class="badge badge-zone">${escapeHtml(node.zone)}</span>
          <span class="pill">.devmap/${escapeHtml(node.file)}</span>
        </div>
        <strong style="font-size:15px">${escapeHtml(node.title)}</strong>
        <span class="list-item-sub">${escapeHtml(node.id)}</span>
      </div>
    `;

    if (isCollision) {
      html += `
        <div class="card-box">
          <div class="detail-meta">
            <span class="badge ${node.severity === 'blocker' ? 'badge-danger' : 'badge-warning'}">${escapeHtml(node.severity)}</span>
            <span class="pill">${escapeHtml(node.collision_type)}</span>
            <span class="badge badge-purple">${escapeHtml(node.status)}</span>
          </div>
          ${(node.options || []).map((opt) => `
            <div class="option-card ${node.chosen_option === opt.id ? 'chosen' : ''}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
                <strong>${escapeHtml(opt.id)}: ${escapeHtml(opt.label)}</strong>
                ${opt.recommended ? `<span class="badge badge-success">${t('recommended')}</span>` : ''}
              </div>
              <div class="list-item-sub" style="white-space:normal">${escapeHtml(opt.summary)}</div>
              ${opt.pros?.length ? `<div style="font-size:11px;color:var(--success)">+ ${escapeHtml(opt.pros.join('; '))}</div>` : ''}
              ${opt.cons?.length ? `<div style="font-size:11px;color:var(--warning)">− ${escapeHtml(opt.cons.join('; '))}</div>` : ''}
              <button class="btn btn-sm btn-primary btn-choose-opt" data-opt="${escapeHtml(opt.id)}">${t('approveSolution')}</button>
            </div>
          `).join('')}
          <label style="font-size:11px;color:var(--muted);font-weight:600">${t('customProposalTitle')}</label>
          <textarea id="customSolInput" class="textarea" rows="3">${escapeHtml(node.custom_solution || '')}</textarea>
          <button id="btnSubmitCustom" class="btn btn-sm btn-warning">${t('submitCustom')}</button>
        </div>
      `;
    }

    if (isWork) {
      html += `
        <div class="card-box">
          <strong style="font-size:12px">${t('reviewActions')}</strong>
          <input id="reviewNoteInput" class="input" placeholder="${t('notePlaceholder')}" value="${escapeHtml(node.polish_note || node.done_note || '')}" />
          <div class="btn-row">
            <button id="btnActDone" class="btn btn-sm btn-success">${t('markDone')}</button>
            <button id="btnActPolish" class="btn btn-sm btn-pink">${t('markFunctionalOk')}</button>
            <button id="btnActBack" class="btn btn-sm">${t('returnProgress')}</button>
            <button id="btnActFix" class="btn btn-sm btn-warning">${t('createFix')}</button>
            <button id="btnActReject" class="btn btn-sm btn-danger">${t('markRejected')}</button>
          </div>
        </div>
      `;
    }

    if (resolvedRefs && resolvedRefs.length > 0) {
      html += `
        <div class="card-box">
          <strong style="font-size:12px">Code Locations</strong>
          <div class="chips">
            ${resolvedRefs.map((r) => `<span class="chip chip-static" title="${escapeHtml(r.signature || '')}">${escapeHtml(r.loc || r.ref)}</span>`).join('')}
          </div>
        </div>
      `;
    }

    html += `
      <form id="editNodeForm" class="card-box">
        <label style="font-size:11px;color:var(--muted)">Title</label>
        <input id="edTitle" class="input" value="${escapeHtml(node.title)}" />
        <label style="font-size:11px;color:var(--muted)">Summary (agent 1-liner)</label>
        <input id="edSummary" class="input" value="${escapeHtml(node.summary)}" />
        <div class="form-row-2">
          <div>
            <label style="font-size:11px;color:var(--muted)">Status</label>
            <select id="edStatus" class="select">
              ${statusChoices.map((s) => `<option value="${s}" ${node.status === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="font-size:11px;color:var(--muted)">Zone</label>
            <select id="edZone" class="select">
              ${['public', 'auth', 'internal'].map((z) => `<option value="${z}" ${node.zone === z ? 'selected' : ''}>${z}</option>`).join('')}
            </select>
          </div>
        </div>
        <label style="font-size:11px;color:var(--muted)">Links (node IDs)</label>
        <input id="edLinks" class="input" value="${escapeHtml((node.links || []).join(', '))}" />
        <label style="font-size:11px;color:var(--muted)">Code refs (file#symbol)</label>
        <input id="edRefs" class="input" value="${escapeHtml((node.code_refs || []).join(', '))}" />
        <label style="font-size:11px;color:var(--muted)">Markdown</label>
        <textarea id="edBody" class="textarea" rows="8">${escapeHtml(node.body || '')}</textarea>
        <button type="submit" class="btn btn-primary">${t('saveNode')}</button>
      </form>
    `;

    box.innerHTML = html;

    box.querySelectorAll('.btn-choose-opt').forEach((btn) => {
      btn.onclick = async () => {
        await api(`/api/collision/${encodeURIComponent(node.id)}/decide`, {
          method: 'POST',
          body: JSON.stringify({ chosen_option: btn.dataset.opt })
        });
        showToast(t('savedToast'));
        await refreshAll();
      };
    });

    if ($('btnSubmitCustom')) {
      $('btnSubmitCustom').onclick = async () => {
        const custom_solution = $('customSolInput').value.trim();
        if (!custom_solution) return;
        await api(`/api/collision/${encodeURIComponent(node.id)}/decide`, {
          method: 'POST',
          body: JSON.stringify({ custom_solution })
        });
        showToast(t('savedToast'));
        await refreshAll();
      };
    }

    if ($('btnActDone')) {
      const sendWorkStatus = async (status) => {
        const note = $('reviewNoteInput').value.trim();
        await api(`/api/node/${encodeURIComponent(node.id)}`, {
          method: 'PUT',
          body: JSON.stringify({ status, note })
        });
        showToast(t('savedToast'));
        await refreshAll();
      };
      $('btnActDone').onclick = () => sendWorkStatus('done');
      $('btnActPolish').onclick = () => sendWorkStatus('functional_ok');
      $('btnActBack').onclick = () => sendWorkStatus('in_progress');
      $('btnActReject').onclick = () => sendWorkStatus('rejected');
      $('btnActFix').onclick = () => {
        openAddModal({
          type: 'fix',
          links: node.id,
          code_refs: (node.code_refs || []).join(', '),
          zone: node.zone,
          title: `Oprava: ${node.title}`
        });
      };
    }

    $('editNodeForm').onsubmit = async (ev) => {
      ev.preventDefault();
      await api(`/api/node/${encodeURIComponent(node.id)}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: $('edTitle').value,
          summary: $('edSummary').value,
          status: $('edStatus').value,
          zone: $('edZone').value,
          links: $('edLinks').value.split(',').map((s) => s.trim()).filter(Boolean),
          code_refs: $('edRefs').value.split(',').map((s) => s.trim()).filter(Boolean),
          body: $('edBody').value
        })
      });
      showToast(t('savedToast'));
      await refreshAll();
    };
  }

  function openAddModal(prefill = {}) {
    $('addType').value = prefill.type || 'feature';
    $('addId').value = prefill.id || '';
    $('addTitle').value = prefill.title || '';
    $('addSummary').value = prefill.summary || '';
    $('addZone').value = prefill.zone || (state.appState?.project?.profile === 'public' ? 'public' : 'auth');
    $('addStatus').value = prefill.status || 'idea';
    $('addLinks').value = prefill.links || '';
    $('addRefs').value = prefill.code_refs || '';
    $('addBody').value = prefill.body || '';
    $('addModal').classList.remove('hidden');
  }

  function truncate(str, max) {
    const s = String(str || '');
    return s.length > max ? s.slice(0, max - 1) + '…' : s;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Pan & zoom interactions on SVG
  const svg = $('graphSvg');
  let dragging = false;
  let dragStart = { x: 0, y: 0 };

  svg.addEventListener('mousedown', (ev) => {
    if (ev.target.closest('.node-group')) return;
    dragging = true;
    svg.classList.add('dragging');
    dragStart = { x: ev.clientX - state.transform.x, y: ev.clientY - state.transform.y };
  });
  window.addEventListener('mousemove', (ev) => {
    if (!dragging) return;
    state.transform.x = ev.clientX - dragStart.x;
    state.transform.y = ev.clientY - dragStart.y;
    applyViewportTransform();
  });
  window.addEventListener('mouseup', () => {
    dragging = false;
    svg.classList.remove('dragging');
  });
  svg.addEventListener('wheel', (ev) => {
    ev.preventDefault();
    const factor = ev.deltaY < 0 ? 1.1 : 0.9;
    state.transform.k = Math.max(0.25, Math.min(2.5, state.transform.k * factor));
    applyViewportTransform();
  });

  $('btnZoomIn').onclick = () => {
    state.transform.k = Math.min(2.5, state.transform.k * 1.15);
    applyViewportTransform();
  };
  $('btnZoomOut').onclick = () => {
    state.transform.k = Math.max(0.25, state.transform.k * 0.85);
    applyViewportTransform();
  };
  $('btnFit').onclick = () => {
    state.transform = { x: 40, y: 30, k: 0.95 };
    applyViewportTransform();
  };

  $('btnViewMindmap').onclick = () => {
    state.view = 'mindmap';
    $('btnViewMindmap').classList.add('active');
    $('btnViewGraphify').classList.remove('active');
    applyI18n();
    renderCanvas();
  };
  $('btnViewGraphify').onclick = () => {
    state.view = 'graphify';
    $('btnViewGraphify').classList.add('active');
    $('btnViewMindmap').classList.remove('active');
    applyI18n();
    renderCanvas();
  };

  $('btnLang').onclick = () => {
    state.lang = state.lang === 'cs' ? 'en' : 'cs';
    applyI18n();
    renderCanvas();
    if (state.selectedDetail) renderDetailPanel(state.selectedDetail);
  };
  $('btnTheme').onclick = () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', state.theme);
  };

  $('btnAddNode').onclick = () => openAddModal();
  $('btnCloseModal').onclick = () => $('addModal').classList.add('hidden');
  $('btnCancelModal').onclick = () => $('addModal').classList.add('hidden');

  $('addNodeForm').onsubmit = async (ev) => {
    ev.preventDefault();
    const payload = {
      type: $('addType').value,
      id: $('addId').value.trim() || undefined,
      title: $('addTitle').value.trim(),
      summary: $('addSummary').value.trim(),
      zone: $('addZone').value,
      status: $('addStatus').value,
      links: $('addLinks').value.split(',').map((s) => s.trim()).filter(Boolean),
      code_refs: $('addRefs').value.split(',').map((s) => s.trim()).filter(Boolean),
      body: $('addBody').value
    };
    const res = await api('/api/node', { method: 'POST', body: JSON.stringify(payload) });
    $('addModal').classList.add('hidden');
    showToast(t('savedToast'));
    await refreshAll();
    if (res.node?.id) await selectNode(res.node.id);
  };

  $('btnRescan').onclick = async () => {
    await api('/api/rescan', { method: 'POST', body: JSON.stringify({ full: false }) });
    showToast(t('rescannedToast'));
    await refreshAll();
  };

  $('searchInput').oninput = (ev) => { state.search = ev.target.value; renderCanvas(); };
  $('filterBranch').onchange = (ev) => { state.filterBranch = ev.target.value; renderCanvas(); };
  $('filterZone').onchange = (ev) => { state.filterZone = ev.target.value; renderCanvas(); };
  $('chkShowArchived').onchange = (ev) => { state.showArchived = ev.target.checked; renderCanvas(); };
  $('chkExpandCode').onchange = (ev) => { state.expandAllCode = ev.target.checked; renderCanvas(); };

  // Live SSE updates
  function connectEvents() {
    const es = new EventSource('/api/events');
    es.addEventListener('connected', () => $('liveBadge').classList.remove('offline'));
    es.addEventListener('update', () => refreshAll().catch(() => {}));
    es.onerror = () => $('liveBadge').classList.add('offline');
  }

  applyI18n();
  refreshAll().then(connectEvents);
})();
