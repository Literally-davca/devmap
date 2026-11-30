(() => {
  const I18N = {
    en: {
      viewTreeH: 'Tree ↔',
      viewTreeV: 'Tree ↕',
      viewRadial: 'Radial',
      viewZones: 'Zones',
      viewKanban: 'Kanban',
      viewGraphify: 'Graphify',
      panelOverview: 'Overview',
      addBtn: '+ Add',
      rescanBtn: 'Rescan',
      allBranches: 'All branches',
      branchConcept: 'Concept',
      branchDesign: 'Design',
      branchModules: 'Modules',
      branchFeatures: 'Features',
      branchFixes: 'Fixes',
      branchCollisions: 'Collisions',
      allZones: 'All zones',
      showArchived: 'Show archived done fixes',
      expandCode: 'Expand code symbols in map',
      collisionsQueue: 'Collisions to Decide',
      reviewQueue: 'Review & Design Polish',
      checksHead: 'Project Checks',
      fitView: 'Center',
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
      fieldBody: 'Markdown detail',
      cancel: 'Cancel',
      create: 'Create',
      hintTouchpad: '2-finger = pan · Pinch / Ctrl+wheel = zoom to cursor',
      hintMouse: 'Wheel = zoom to cursor · Drag = pan',
      hintGraphify: 'Click node to highlight 1–2 hop impact radius',
      hintKanban: 'Click card to edit · Click background to close detail',
      approveSolution: 'Approve Option',
      recommended: 'Recommended',
      customProposalTitle: 'Custom solution (agent will re-check for collisions)',
      submitCustom: 'Submit Custom Solution',
      reviewActions: 'Review Decision',
      notePlaceholder: 'Optional note (design polish feedback or verification note)...',
      markDone: 'Approve (Done)',
      markFunctionalOk: 'Functional OK — Polish Design',
      returnProgress: 'Return to In Progress',
      createFix: 'Create Fix',
      markRejected: 'Reject',
      saveNode: 'Save changes to .md',
      savedToast: 'Saved to .devmap/',
      rescannedToast: 'Code rescanned',
      noItems: 'Nothing waiting here.',
      unsavedMsg: 'Unsaved changes',
      saveShort: 'Save',
      discardShort: 'Discard',
      stDone: 'Done',
      stPolish: 'Functional OK (Design)',
      stReview: 'Review',
      stActive: 'In Progress',
      stApproved: 'Approved',
      stBlocked: 'Blocked',
      stPlanned: 'Planned / Ideas'
    },
    cs: {
      viewTreeH: 'Strom ↔',
      viewTreeV: 'Strom ↕',
      viewRadial: 'Radiální',
      viewZones: 'Zóny',
      viewKanban: 'Kanban',
      viewGraphify: 'Graphify',
      panelOverview: 'Přehled',
      addBtn: '+ Přidat',
      rescanBtn: 'Rescan',
      allBranches: 'Všechny větve',
      branchConcept: 'Koncept',
      branchDesign: 'Design',
      branchModules: 'Moduly',
      branchFeatures: 'Features',
      branchFixes: 'Opravy',
      branchCollisions: 'Kolize',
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
      hintTouchpad: '2 prsty = posun · Pinch / Ctrl+kolečko = zoom ke kurzoru',
      hintMouse: 'Kolečko = zoom ke kurzoru · Tažení = posun',
      hintGraphify: 'Klik na uzel zvýrazní 1–2 hopy dopadu změny (Impact Radius)',
      hintKanban: 'Klik na kartu otevře detail · Klik mimo zavře pravý panel',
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
      noItems: 'Nic tu teď nečeká.',
      unsavedMsg: 'Máš neuložené změny',
      saveShort: 'Uložit',
      discardShort: 'Zahodit',
      stDone: 'Hotovo',
      stPolish: 'Funkčně OK (Design)',
      stReview: 'Ke kontrole',
      stActive: 'Rozpracováno',
      stApproved: 'Schváleno',
      stBlocked: 'Blokováno',
      stPlanned: 'Nápady / Plán'
    }
  };

  const VALID_VIEWS = ['tree-h', 'tree-v', 'radial', 'zones', 'kanban', 'graphify'];

  const state = {
    lang: 'en',
    theme: localStorage.getItem('devmap.theme') || 'dark',
    view: VALID_VIEWS.includes(localStorage.getItem('devmap.view')) ? localStorage.getItem('devmap.view') : 'tree-h',
    inputMode: localStorage.getItem('devmap.inputMode') === 'mouse' ? 'mouse' : 'touchpad',
    sidebarCollapsed: localStorage.getItem('devmap.sidebarCollapsed') === 'true',
    appState: null,
    codeGraph: null,
    selectedId: null,
    selectedDetail: null,
    detailDirty: false,
    expandedCodeNodes: new Set(),
    showArchived: false,
    expandAllCode: false,
    search: '',
    filterBranch: 'all',
    filterZone: 'all',
    filterStatus: 'all',
    transform: { x: 60, y: 40, k: 1 },
    needsInitialFit: true
  };

  const $ = (id) => document.getElementById(id);

  function t(key) {
    return I18N[state.lang]?.[key] || I18N.en[key] || key;
  }

  function applyThemeAndPanels() {
    document.documentElement.setAttribute('data-theme', state.theme);
    const ws = $('workspace');
    ws.classList.toggle('sidebar-collapsed', state.sidebarCollapsed);
    ws.classList.toggle('detail-closed', !state.selectedId);
  }

  function applyI18n() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    $('btnLang').textContent = state.lang.toUpperCase();
    $('btnInputMode').textContent = state.inputMode === 'touchpad' ? 'Touchpad' : (state.lang === 'cs' ? 'Myš' : 'Mouse');
    $('searchInput').placeholder =
      state.lang === 'cs' ? 'Hledat uzel, funkci, soubor...' : 'Search node, function, file...';

    if (state.view === 'kanban') $('canvasHint').textContent = t('hintKanban');
    else if (state.view === 'graphify') $('canvasHint').textContent = t('hintGraphify');
    else $('canvasHint').textContent = state.inputMode === 'touchpad' ? t('hintTouchpad') : t('hintMouse');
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
    const isFirstLoad = !state.appState;
    state.appState = appState;
    state.codeGraph = codeGraph;

    if (isFirstLoad) {
      const langKey = `devmap.lang.${appState.project?.name || 'default'}`;
      const savedLang = localStorage.getItem(langKey);
      if (savedLang === 'cs' || savedLang === 'en') {
        state.lang = savedLang;
      } else {
        state.lang = String(appState.project?.devmap_lang || 'en').toLowerCase().startsWith('cs') ? 'cs' : 'en';
      }
      applyI18n();
    }

    renderHeader();
    renderSidebar();
    renderViewTabs();
    renderCanvas();

    if (state.needsInitialFit) {
      state.needsInitialFit = false;
      requestAnimationFrame(() => fitToView());
    }

    if (state.selectedId && !state.detailDirty) {
      await loadNodeDetail(state.selectedId);
    }
  }

  function renderViewTabs() {
    document.querySelectorAll('#viewSwitch .tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === state.view);
    });
    const isKanban = state.view === 'kanban';
    $('graphSvg').classList.toggle('hidden', isKanban);
    $('kanbanBoard').classList.toggle('hidden', !isKanban);
    $('btnZoomIn').classList.toggle('hidden', isKanban);
    $('btnZoomOut').classList.toggle('hidden', isKanban);
    $('btnFit').classList.toggle('hidden', isKanban);
    $('btnInputMode').classList.toggle('hidden', isKanban);
    applyI18n();
  }

  function computeWorkCounts() {
    const nodes = state.appState?.graph?.nodes || [];
    const work = nodes.filter((n) => (n.type === 'feature' || n.type === 'fix') && n.status !== 'rejected');
    const counts = {
      total: work.length,
      done: 0,
      functional_ok: 0,
      review: 0,
      in_progress: 0,
      approved: 0,
      blocked: 0,
      planned: 0
    };
    for (const n of work) {
      if (n.status === 'done') counts.done++;
      else if (n.status === 'functional_ok') counts.functional_ok++;
      else if (n.status === 'review') counts.review++;
      else if (n.effectiveBlocked || n.status === 'blocked') counts.blocked++;
      else if (n.status === 'in_progress') counts.in_progress++;
      else if (n.status === 'approved') counts.approved++;
      else counts.planned++;
    }
    return counts;
  }

  function renderHeader() {
    const { project } = state.appState;
    $('projectName').textContent = project.name;

    const exp = String(project.exposure || project.profile || 'hybrid').toUpperCase();
    const eb = $('exposureBadge');
    eb.textContent = exp;
    eb.className = 'badge ' + (exp === 'PUBLIC' ? 'badge-danger' : exp === 'PRIVATE' ? 'badge-success' : 'badge-info');

    const srcVis = String(project.source_visibility || 'closed').toUpperCase();
    const lic = project.license || 'Proprietary';
    const sb = $('sourceBadge');
    sb.textContent = `${srcVis} · ${lic}`;
    sb.className = 'badge ' + (srcVis === 'OPEN-SOURCE' ? 'badge-purple' : 'badge-zone');

    const c = computeWorkCounts();
    const denom = Math.max(1, c.total);
    $('progDone').style.width = `${Math.round((c.done / denom) * 100)}%`;
    $('progPolish').style.width = `${Math.round((c.functional_ok / denom) * 100)}%`;
    $('progReview').style.width = `${Math.round((c.review / denom) * 100)}%`;
    $('progActive').style.width = `${Math.round(((c.in_progress + c.approved) / denom) * 100)}%`;
    $('progBlocked').style.width = `${Math.round((c.blocked / denom) * 100)}%`;
    $('progressText').textContent = `${t('stDone')} ${c.done}/${c.total}`;

    const rows = [
      { key: 'done', label: t('stDone'), count: c.done, color: 'var(--success)' },
      { key: 'functional_ok', label: t('stPolish'), count: c.functional_ok, color: 'var(--pink)' },
      { key: 'review', label: t('stReview'), count: c.review, color: 'var(--primary)' },
      { key: 'in_progress', label: t('stActive'), count: c.in_progress, color: 'var(--warning)' },
      { key: 'approved', label: t('stApproved'), count: c.approved, color: '#38bdf8' },
      { key: 'blocked', label: t('stBlocked'), count: c.blocked, color: 'var(--danger)' },
      { key: 'planned', label: t('stPlanned'), count: c.planned, color: 'var(--muted)' }
    ];
    const pop = $('progressPopover');
    pop.innerHTML = rows
      .map(
        (r) => `
      <button type="button" class="pop-row ${state.filterStatus === r.key ? 'active' : ''}" data-status="${r.key}">
        <span class="pop-left"><span class="pop-dot" style="background:${r.color}"></span>${escapeHtml(r.label)}</span>
        <strong>${r.count}</strong>
      </button>`
      )
      .join('');
    pop.querySelectorAll('.pop-row').forEach((btn) => {
      btn.onclick = (ev) => {
        ev.stopPropagation();
        const st = btn.dataset.status;
        state.filterStatus = state.filterStatus === st ? 'all' : st;
        if (state.filterStatus === 'done') state.showArchived = true;
        $('chkShowArchived').checked = state.showArchived;
        pop.classList.add('hidden');
        renderStatusChip();
        renderHeader();
        renderCanvas();
      };
    });
    renderStatusChip();
  }

  function renderStatusChip() {
    const chip = $('activeStatusChip');
    if (state.filterStatus === 'all') {
      chip.classList.add('hidden');
    } else {
      chip.classList.remove('hidden');
      $('activeStatusLabel').textContent = `Status: ${state.filterStatus}`;
    }
  }

  function renderSidebar() {
    const { graph, checks } = state.appState;
    const nodes = graph.nodes || [];

    const openCollisions = nodes.filter(
      (n) => n.type === 'collision' && (n.status === 'open' || n.status === 'custom_proposal')
    );
    $('collisionCount').textContent = String(openCollisions.length);
    $('railCollisionCount').textContent = String(openCollisions.length);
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
    $('railReviewCount').textContent = String(revNodes.length);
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
    $('railChecksCount').textContent = checks.errors > 0 ? `${checks.errors}E` : 'OK';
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
    if (!state.showArchived && node.archived && state.filterStatus !== 'done') return false;
    if (state.filterBranch !== 'all' && node.type !== state.filterBranch) return false;
    if (state.filterZone !== 'all' && node.zone !== state.filterZone) return false;
    if (state.filterStatus !== 'all') {
      if (state.filterStatus === 'blocked') {
        if (!(node.effectiveBlocked || node.status === 'blocked')) return false;
      } else if (state.filterStatus === 'planned') {
        if (node.status !== 'planned' && node.status !== 'idea') return false;
      } else if (node.status !== state.filterStatus) {
        return false;
      }
    }
    if (state.search) {
      const q = state.search.toLowerCase();
      const hay = `${node.id} ${node.title} ${node.summary} ${(node.code_refs || []).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  function getBranchesMeta(filtered) {
    const defs = [
      { key: 'concept', label: t('branchConcept'), types: ['concept'] },
      { key: 'design', label: t('branchDesign'), types: ['design'] },
      { key: 'module', label: t('branchModules'), types: ['module'] },
      { key: 'feature', label: t('branchFeatures'), types: ['feature'] },
      { key: 'fix', label: t('branchFixes'), types: ['fix'] },
      { key: 'collision', label: t('branchCollisions'), types: ['collision'] }
    ];
    return defs
      .map((d) => ({ ...d, items: filtered.filter((n) => d.types.includes(n.type)) }))
      .filter((d) => !(d.key === 'design' && d.items.length === 0));
  }

  function renderCanvas() {
    if (!state.appState) return;
    if (state.view === 'kanban') {
      renderKanban();
      return;
    }
    if (state.view === 'tree-h') renderHorizontalTree();
    else if (state.view === 'tree-v') renderVerticalTree();
    else if (state.view === 'radial') renderRadialMindMap();
    else if (state.view === 'zones') renderZonesSwimlanes();
    else if (state.view === 'graphify') renderGraphify();
  }

  function applyViewportTransform() {
    const { x, y, k } = state.transform;
    $('viewport').setAttribute('transform', `translate(${x},${y}) scale(${k})`);
  }

  function fitToView() {
    if (state.view === 'kanban') return;
    const svg = $('graphSvg');
    const vp = $('viewport');
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    let bbox;
    try {
      bbox = vp.getBBox();
    } catch {
      return;
    }
    if (!bbox || !bbox.width || !bbox.height) return;

    const pad = 48;
    const sx = (rect.width - pad * 2) / bbox.width;
    const sy = (rect.height - pad * 2) / bbox.height;
    const k = Math.max(0.28, Math.min(1.25, Math.min(sx, sy)));
    const cx = bbox.x + bbox.width / 2;
    const cy = bbox.y + bbox.height / 2;
    state.transform = {
      k,
      x: rect.width / 2 - cx * k,
      y: rect.height / 2 - cy * k
    };
    applyViewportTransform();
  }

  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    return el;
  }

  function renderCrossEdges(edgesLayer, posMap, graph) {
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
      edgesLayer.appendChild(
        svgEl('path', {
          d: `M ${x1} ${y1} Q ${(x1 + x2) / 2 + 35} ${(y1 + y2) / 2 - 25} ${x2} ${y2}`,
          fill: 'none',
          stroke: color,
          'stroke-width': isDanger ? 2 : 1.3,
          'stroke-dasharray': '5 4',
          opacity: 0.7,
          class: 'edge-path',
          'marker-end': isDanger ? 'url(#arrowDanger)' : 'url(#arrowLink)'
        })
      );
    }
  }

  function renderHorizontalTree() {
    const edgesLayer = $('edgesLayer');
    const nodesLayer = $('nodesLayer');
    edgesLayer.innerHTML = '';
    nodesLayer.innerHTML = '';

    const { project, graph } = state.appState;
    const filtered = (graph.nodes || []).filter(matchesFilter);
    const branches = getBranchesMeta(filtered);

    const posMap = new Map();
    const cardW = 224;
    const cardH = 54;
    const rootX = 40;
    const branchX = 310;
    const leafX = 570;
    const codeX = 860;

    let cursorY = 40;
    const branchCenters = [];
    const codeCards = [];

    for (const br of branches) {
      const brStartY = cursorY;
      if (br.items.length === 0) {
        cursorY += 70;
      } else {
        for (const item of br.items) {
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
            cursorY = Math.max(cursorY + 70, cy + 8);
          } else {
            cursorY += 70;
          }
        }
      }
      const brEndY = cursorY - 16;
      branchCenters.push({ ...br, x: branchX, y: (brStartY + brEndY) / 2 - 21, w: 175, h: 42 });
    }

    const totalH = Math.max(240, cursorY);
    const rootPos = { x: rootX, y: totalH / 2 - 28, w: 190, h: 56 };

    for (const br of branchCenters) {
      drawBezier(edgesLayer, rootPos.x + rootPos.w, rootPos.y + rootPos.h / 2, br.x, br.y + br.h / 2, 'var(--edge-tree)', 2);
      for (const item of br.items) {
        const p = posMap.get(item.id);
        drawBezier(edgesLayer, br.x + br.w, br.y + br.h / 2, p.x, p.y + p.h / 2, 'var(--edge-tree)', 1.8);
      }
    }
    for (const cc of codeCards) {
      const parentPos = posMap.get(cc.parentId);
      if (parentPos) drawBezier(edgesLayer, parentPos.x + parentPos.w, parentPos.y + parentPos.h / 2, cc.x, cc.y + cc.h / 2, 'var(--edge-link)', 1.4, '4 3');
    }

    renderCrossEdges(edgesLayer, posMap, graph);

    const c = computeWorkCounts();
    drawSimpleBox(nodesLayer, rootPos.x, rootPos.y, rootPos.w, rootPos.h, project.name, `${project.exposure.toUpperCase()} · ${c.done}/${c.total}`, 'var(--primary)');
    for (const br of branchCenters) {
      const sub = br.key === 'fix' && (graph.stats.archivedFixes || 0) > 0 && !state.showArchived
        ? `${br.items.length} (+${graph.stats.archivedFixes} archived)`
        : `${br.items.length}`;
      drawSimpleBox(nodesLayer, br.x, br.y, br.w, br.h, br.label, sub, 'var(--border)');
    }
    for (const item of filtered) {
      const p = posMap.get(item.id);
      if (p) drawSemanticNodeCard(nodesLayer, item, p.x, p.y, p.w, p.h);
    }
    for (const cc of codeCards) {
      const sym = state.codeGraph?.symbols?.[cc.ref];
      drawSimpleBox(nodesLayer, cc.x, cc.y, cc.w, cc.h, cc.ref.split('#').pop() || cc.ref, sym ? `${sym.file}:L${sym.startLine}-${sym.endLine}` : cc.ref, 'var(--edge-link)');
    }

    applyViewportTransform();
  }

  function renderVerticalTree() {
    const edgesLayer = $('edgesLayer');
    const nodesLayer = $('nodesLayer');
    edgesLayer.innerHTML = '';
    nodesLayer.innerHTML = '';

    const { project, graph } = state.appState;
    const filtered = (graph.nodes || []).filter(matchesFilter);
    const branches = getBranchesMeta(filtered);

    const cardW = 216;
    const cardH = 54;
    const colGap = 34;
    const totalW = Math.max(1, branches.length) * (cardW + colGap) - colGap;
    const rootPos = { x: totalW / 2 - 100, y: 30, w: 200, h: 56 };
    const branchY = 140;
    const leafStartY = 230;
    const posMap = new Map();

    branches.forEach((br, idx) => {
      const bx = idx * (cardW + colGap);
      drawBezierV(edgesLayer, rootPos.x + rootPos.w / 2, rootPos.y + rootPos.h, bx + cardW / 2, branchY, 'var(--edge-tree)', 2);
      drawSimpleBox(nodesLayer, bx, branchY, cardW, 42, br.label, `${br.items.length}`, 'var(--border)');

      let ly = leafStartY;
      for (const item of br.items) {
        posMap.set(item.id, { x: bx, y: ly, w: cardW, h: cardH });
        drawBezierV(edgesLayer, bx + cardW / 2, branchY + 42, bx + cardW / 2, ly, 'var(--edge-tree)', 1.5);
        ly += cardH + 16;
      }
    });

    renderCrossEdges(edgesLayer, posMap, graph);
    const c = computeWorkCounts();
    drawSimpleBox(nodesLayer, rootPos.x, rootPos.y, rootPos.w, rootPos.h, project.name, `${project.exposure.toUpperCase()} · ${c.done}/${c.total}`, 'var(--primary)');
    for (const item of filtered) {
      const p = posMap.get(item.id);
      if (p) drawSemanticNodeCard(nodesLayer, item, p.x, p.y, p.w, p.h);
    }

    applyViewportTransform();
  }

  function renderRadialMindMap() {
    const edgesLayer = $('edgesLayer');
    const nodesLayer = $('nodesLayer');
    edgesLayer.innerHTML = '';
    nodesLayer.innerHTML = '';

    const { project, graph } = state.appState;
    const filtered = (graph.nodes || []).filter(matchesFilter);
    const branches = getBranchesMeta(filtered);

    const cx = 600;
    const cy = 440;
    const rootPos = { x: cx - 95, y: cy - 28, w: 190, h: 56 };
    const posMap = new Map();
    const cardW = 205;
    const cardH = 52;

    const totalLeaves = Math.max(branches.length, branches.reduce((s, b) => s + Math.max(1, b.items.length), 0));
    const branchRadius = 210;
    const leafRadius = Math.max(430, totalLeaves * 32);

    let angleCursor = -Math.PI / 2;
    const fullCircle = Math.PI * 2;

    for (const br of branches) {
      const weight = Math.max(1, br.items.length);
      const span = (weight / totalLeaves) * fullCircle;
      const midAngle = angleCursor + span / 2;

      const bx = cx + Math.cos(midAngle) * branchRadius - 85;
      const by = cy + Math.sin(midAngle) * branchRadius - 21;
      drawBezier(edgesLayer, cx, cy, bx + 85, by + 21, 'var(--edge-tree)', 2);
      drawSimpleBox(nodesLayer, bx, by, 170, 42, br.label, `${br.items.length}`, 'var(--border)');

      const nItems = br.items.length;
      br.items.forEach((item, idx) => {
        const subAngle = nItems === 1 ? midAngle : angleCursor + ((idx + 0.5) / nItems) * span;
        const r = leafRadius + (idx % 2 === 1 && nItems > 4 ? 75 : 0);
        const lx = cx + Math.cos(subAngle) * r - cardW / 2;
        const ly = cy + Math.sin(subAngle) * r - cardH / 2;
        posMap.set(item.id, { x: lx, y: ly, w: cardW, h: cardH });
        drawBezier(edgesLayer, bx + 85, by + 21, lx + cardW / 2, ly + cardH / 2, 'var(--edge-tree)', 1.5);
      });

      angleCursor += span;
    }

    renderCrossEdges(edgesLayer, posMap, graph);
    const c = computeWorkCounts();
    drawSimpleBox(nodesLayer, rootPos.x, rootPos.y, rootPos.w, rootPos.h, project.name, `${project.exposure.toUpperCase()} · ${c.done}/${c.total}`, 'var(--primary)');
    for (const item of filtered) {
      const p = posMap.get(item.id);
      if (p) drawSemanticNodeCard(nodesLayer, item, p.x, p.y, p.w, p.h);
    }

    applyViewportTransform();
  }

  function renderZonesSwimlanes() {
    const edgesLayer = $('edgesLayer');
    const nodesLayer = $('nodesLayer');
    edgesLayer.innerHTML = '';
    nodesLayer.innerHTML = '';

    const { graph } = state.appState;
    const filtered = (graph.nodes || []).filter(matchesFilter);
    const lanes = [
      { zone: 'public', label: 'PUBLIC ZONE', color: 'var(--danger)', tint: 'rgba(239, 68, 68, 0.06)' },
      { zone: 'auth', label: 'AUTH ZONE', color: 'var(--primary)', tint: 'rgba(56, 189, 248, 0.06)' },
      { zone: 'internal', label: 'INTERNAL ZONE', color: 'var(--success)', tint: 'rgba(34, 197, 94, 0.06)' }
    ];

    const laneW = 280;
    const laneGap = 40;
    const cardW = 240;
    const cardH = 54;
    const posMap = new Map();

    const maxItems = Math.max(3, ...lanes.map((l) => filtered.filter((n) => n.zone === l.zone).length));
    const laneH = 90 + maxItems * 72;

    lanes.forEach((lane, idx) => {
      const lx = 30 + idx * (laneW + laneGap);
      const ly = 30;
      nodesLayer.appendChild(
        svgEl('rect', {
          x: lx,
          y: ly,
          width: laneW,
          height: laneH,
          rx: 14,
          fill: lane.tint,
          stroke: lane.color,
          'stroke-width': 1.5,
          'stroke-dasharray': '6 4'
        })
      );
      const headerTxt = svgEl('text', { x: lx + 16, y: ly + 26, fill: lane.color, 'font-size': 12, 'font-weight': 800 });
      const items = filtered.filter((n) => n.zone === lane.zone);
      headerTxt.textContent = `${lane.label} (${items.length})`;
      nodesLayer.appendChild(headerTxt);

      items.forEach((item, i) => {
        const nx = lx + 20;
        const ny = ly + 48 + i * 70;
        posMap.set(item.id, { x: nx, y: ny, w: cardW, h: cardH });
      });
    });

    renderCrossEdges(edgesLayer, posMap, graph);
    for (const item of filtered) {
      const p = posMap.get(item.id);
      if (p) drawSemanticNodeCard(nodesLayer, item, p.x, p.y, p.w, p.h);
    }

    applyViewportTransform();
  }

  function renderKanban() {
    const board = $('kanbanBoard');
    board.innerHTML = '';
    const nodes = (state.appState?.graph?.nodes || []).filter(matchesFilter);

    const cols = [
      { key: 'planned', title: t('stPlanned'), match: (n) => n.status === 'idea' || n.status === 'planned' || n.status === 'active' },
      { key: 'blocked', title: t('stBlocked'), match: (n) => n.effectiveBlocked || n.status === 'blocked' || (n.type === 'collision' && n.status === 'open') },
      { key: 'approved', title: t('stApproved'), match: (n) => !n.effectiveBlocked && n.status === 'approved' },
      { key: 'in_progress', title: t('stActive'), match: (n) => !n.effectiveBlocked && (n.status === 'in_progress' || n.status === 'custom_proposal') },
      { key: 'review', title: t('stReview'), match: (n) => n.status === 'review' },
      { key: 'functional_ok', title: t('stPolish'), match: (n) => n.status === 'functional_ok' },
      { key: 'done', title: t('stDone'), match: (n) => n.status === 'done' || n.status === 'resolved' }
    ];

    for (const col of cols) {
      const items = nodes.filter(col.match);
      const colEl = document.createElement('div');
      colEl.className = 'kanban-col';
      colEl.innerHTML = `
        <div class="kanban-col-head">
          <span>${escapeHtml(col.title)}</span>
          <span class="pill">${items.length}</span>
        </div>
        <div class="kanban-col-body"></div>
      `;
      const body = colEl.querySelector('.kanban-col-body');
      for (const item of items) {
        const card = document.createElement('div');
        card.className = `kanban-card ${state.selectedId === item.id ? 'active' : ''}`;
        card.style.borderLeftColor = statusColor(item);
        card.innerHTML = `
          <div class="list-item-top">
            <span>${escapeHtml(item.title)}</span>
            <span class="badge badge-zone">${escapeHtml(item.zone)}</span>
          </div>
          <div class="list-item-sub" style="white-space:normal">${escapeHtml(item.polish_note || item.summary)}</div>
          <div class="detail-meta">
            <span class="pill">${escapeHtml(item.type)}</span>
            ${item.effectiveBlocked ? '<span class="badge badge-danger">BLOCKED</span>' : ''}
          </div>
        `;
        card.onclick = (ev) => {
          ev.stopPropagation();
          selectNode(item.id);
        };
        body.appendChild(card);
      }
      board.appendChild(colEl);
    }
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

    const pos = new Map();
    const cx = 520;
    const cy = 340;
    const radius = Math.max(180, N * 9);
    allGraphNodes.forEach((n, idx) => {
      const angle = (2 * Math.PI * idx) / N;
      pos.set(n.id, { x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius, vx: 0, vy: 0 });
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
          x1: a.x, y1: a.y, x2: b.x, y2: b.y,
          stroke: e.type === 'collision_affects' ? 'var(--danger)' : 'var(--edge-link)',
          'stroke-width': e.type === 'collision_affects' ? 2 : 1.2,
          class: `edge-path ${dimmed ? 'dimmed' : ''}`
        })
      );
    }

    for (const n of allGraphNodes) {
      const p = pos.get(n.id);
      const dimmed = impactSet.size > 0 && !impactSet.has(n.id);
      const g = svgEl('g', { class: `node-group ${dimmed ? 'dimmed' : ''}`, transform: `translate(${p.x},${p.y})` });
      const r = n.sem ? 14 : 9;
      g.appendChild(svgEl('circle', {
        r,
        fill: n.sem ? statusColor(n.sem) : 'var(--surface-2)',
        stroke: state.selectedId === n.id ? 'var(--primary)' : 'var(--text)',
        'stroke-width': state.selectedId === n.id ? 3 : 1.2
      }));
      const txt = svgEl('text', { x: r + 5, y: 4, fill: 'var(--text)', 'font-size': 11, 'font-weight': n.sem ? 700 : 400 });
      txt.textContent = truncate(n.label, 22);
      g.appendChild(txt);
      g.addEventListener('click', (ev) => {
        ev.stopPropagation();
        if (n.sem) {
          selectNode(n.id);
        } else {
          if (!guardDirty()) return;
          state.selectedId = n.id;
          applyThemeAndPanels();
          renderGraphify();
          showCodeFileDetail(n.fileKey);
        }
      });
      nodesLayer.appendChild(g);
    }

    applyViewportTransform();
  }

  function drawBezier(parent, x1, y1, x2, y2, stroke, width = 1.5, dash = '') {
    const mx = (x1 + x2) / 2;
    const attrs = { d: `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`, fill: 'none', stroke, 'stroke-width': width, class: 'edge-path' };
    if (dash) attrs['stroke-dasharray'] = dash;
    parent.appendChild(svgEl('path', attrs));
  }

  function drawBezierV(parent, x1, y1, x2, y2, stroke, width = 1.5) {
    const my = (y1 + y2) / 2;
    parent.appendChild(svgEl('path', { d: `M ${x1} ${y1} C ${x1} ${my}, ${x2} ${my}, ${x2} ${y2}`, fill: 'none', stroke, 'stroke-width': width, class: 'edge-path' }));
  }

  function drawSimpleBox(parent, x, y, w, h, title, sub, strokeColor) {
    const g = svgEl('g', { transform: `translate(${x},${y})` });
    g.appendChild(svgEl('rect', { width: w, height: h, rx: 10, fill: 'var(--surface)', stroke: strokeColor, 'stroke-width': 2 }));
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
    const g = svgEl('g', { class: 'node-group', 'data-id': item.id, transform: `translate(${x},${y})` });
    const stroke = selected ? 'var(--primary)' : statusColor(item);
    g.appendChild(svgEl('rect', { width: w, height: h, rx: 9, fill: 'var(--surface)', stroke, 'stroke-width': selected ? 3 : 2, class: 'node-card' }));

    const t1 = svgEl('text', { x: 11, y: 20, fill: 'var(--text)', 'font-size': 12, 'font-weight': 700 });
    t1.textContent = truncate(item.title, 22);
    g.appendChild(t1);

    const meta = `${item.status} · ${item.zone}${item.effectiveBlocked ? ' · BLOCKED' : ''}`;
    const t2 = svgEl('text', { x: 11, y: 38, fill: 'var(--muted)', 'font-size': 10 });
    t2.textContent = truncate(meta, 27);
    g.appendChild(t2);

    const refCount = (item.code_refs?.length || 0) + (item.implemented_in?.length || 0);
    if (refCount > 0 && state.view === 'tree-h') {
      const btnG = svgEl('g', { transform: `translate(${w - 26}, 15)` });
      btnG.appendChild(svgEl('rect', { width: 18, height: 18, rx: 5, fill: 'var(--surface-2)', stroke: 'var(--border)' }));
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

    g.addEventListener('click', (ev) => {
      ev.stopPropagation();
      selectNode(item.id);
    });
    parent.appendChild(g);
  }

  function showCodeFileDetail(fileKey) {
    const f = state.codeGraph?.files?.[fileKey];
    if (!f) return;
    $('detailEmpty').classList.add('hidden');
    const body = $('detailBody');
    body.classList.remove('hidden');
    body.innerHTML = `
      <div class="detail-header">
        <div class="detail-header-top">
          <strong>${escapeHtml(fileKey)}</strong>
          <button type="button" id="btnCloseDetail" class="btn btn-sm btn-ghost">✕</button>
        </div>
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
    $('btnCloseDetail').onclick = () => closeDetail();
  }

  function guardDirty() {
    if (!state.detailDirty) return true;
    $('dirtyBanner').classList.remove('hidden');
    return false;
  }

  function closeDetail(force = false) {
    if (!state.selectedId) return;
    if (!force && !guardDirty()) return;
    state.detailDirty = false;
    state.selectedId = null;
    state.selectedDetail = null;
    $('dirtyBanner').classList.add('hidden');
    $('detailBody').classList.add('hidden');
    $('detailEmpty').classList.remove('hidden');
    applyThemeAndPanels();
    renderSidebar();
    renderCanvas();
  }

  async function selectNode(id) {
    if (state.selectedId !== id && !guardDirty()) return;
    const wasClosed = !state.selectedId;
    state.detailDirty = false;
    $('dirtyBanner').classList.add('hidden');
    state.selectedId = id;
    applyThemeAndPanels();
    renderSidebar();
    renderCanvas();
    await loadNodeDetail(id);
    if (wasClosed) {
      requestAnimationFrame(() => fitToView());
    }
  }

  async function loadNodeDetail(id) {
    try {
      const detail = await api(`/api/node/${encodeURIComponent(id)}`);
      state.selectedDetail = detail;
      renderDetailPanel(detail);
    } catch {
      // ignore if file node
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
        <div class="detail-header-top">
          <div class="detail-meta">
            <span class="badge badge-info">${escapeHtml(node.type)}</span>
            <span class="badge badge-zone">${escapeHtml(node.zone)}</span>
            <span class="pill">.devmap/${escapeHtml(node.file)}</span>
          </div>
          <button type="button" id="btnCloseDetail" class="btn btn-sm btn-ghost" title="Close (Esc)">✕</button>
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

    $('btnCloseDetail').onclick = () => closeDetail();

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
        state.detailDirty = false;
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
          title: `Fix: ${node.title}`
        });
      };
    }

    const editForm = $('editNodeForm');
    editForm.addEventListener('input', () => { state.detailDirty = true; });
    editForm.addEventListener('change', () => { state.detailDirty = true; });
    editForm.onsubmit = async (ev) => {
      ev.preventDefault();
      await saveCurrentEditForm();
    };
  }

  async function saveCurrentEditForm() {
    if (!state.selectedId || !$('editNodeForm')) return;
    await api(`/api/node/${encodeURIComponent(state.selectedId)}`, {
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
    state.detailDirty = false;
    $('dirtyBanner').classList.add('hidden');
    showToast(t('savedToast'));
    await refreshAll();
  }

  function openAddModal(prefill = {}) {
    $('addType').value = prefill.type || 'feature';
    $('addId').value = prefill.id || '';
    $('addTitle').value = prefill.title || '';
    $('addSummary').value = prefill.summary || '';
    const exp = state.appState?.project?.exposure;
    $('addZone').value = prefill.zone || (exp === 'public' ? 'public' : exp === 'private' ? 'internal' : 'auth');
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

  function zoomAroundPoint(clientX, clientY, factor) {
    const svg = $('graphSvg');
    const rect = svg.getBoundingClientRect();
    const mx = clientX - rect.left;
    const my = clientY - rect.top;
    const oldK = state.transform.k;
    const newK = Math.max(0.22, Math.min(2.6, oldK * factor));
    const ratio = newK / oldK;
    state.transform.x = mx - (mx - state.transform.x) * ratio;
    state.transform.y = my - (my - state.transform.y) * ratio;
    state.transform.k = newK;
    applyViewportTransform();
  }

  // Pan, zoom, touchpad & click-empty-to-close on SVG
  const svg = $('graphSvg');
  let dragging = false;
  let movedDist = 0;
  let downPos = { x: 0, y: 0 };
  let dragStart = { x: 0, y: 0 };

  svg.addEventListener('mousedown', (ev) => {
    if (ev.target.closest('.node-group')) return;
    dragging = true;
    movedDist = 0;
    downPos = { x: ev.clientX, y: ev.clientY };
    svg.classList.add('dragging');
    dragStart = { x: ev.clientX - state.transform.x, y: ev.clientY - state.transform.y };
  });
  window.addEventListener('mousemove', (ev) => {
    if (!dragging) return;
    movedDist = Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y);
    state.transform.x = ev.clientX - dragStart.x;
    state.transform.y = ev.clientY - dragStart.y;
    applyViewportTransform();
  });
  window.addEventListener('mouseup', (ev) => {
    if (!dragging) return;
    dragging = false;
    svg.classList.remove('dragging');
    if (movedDist < 5 && ev.target.closest('#graphSvg') && !ev.target.closest('.node-group')) {
      closeDetail();
    }
  });

  svg.addEventListener('wheel', (ev) => {
    ev.preventDefault();
    if (ev.ctrlKey || ev.metaKey || state.inputMode === 'mouse') {
      const step = ev.ctrlKey ? 1 - ev.deltaY * 0.01 : (ev.deltaY < 0 ? 1.1 : 0.9);
      const clampedFactor = Math.max(0.75, Math.min(1.3, step));
      zoomAroundPoint(ev.clientX, ev.clientY, clampedFactor);
    } else {
      state.transform.x -= ev.deltaX;
      state.transform.y -= ev.deltaY;
      applyViewportTransform();
    }
  }, { passive: false });

  $('kanbanBoard').addEventListener('click', (ev) => {
    if (!ev.target.closest('.kanban-card')) {
      closeDetail();
    }
  });

  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      if (!$('addModal').classList.contains('hidden')) $('addModal').classList.add('hidden');
      else if (!$('progressPopover').classList.contains('hidden')) $('progressPopover').classList.add('hidden');
      else closeDetail();
    }
  });

  $('btnZoomIn').onclick = () => {
    const r = svg.getBoundingClientRect();
    zoomAroundPoint(r.left + r.width / 2, r.top + r.height / 2, 1.18);
  };
  $('btnZoomOut').onclick = () => {
    const r = svg.getBoundingClientRect();
    zoomAroundPoint(r.left + r.width / 2, r.top + r.height / 2, 0.85);
  };
  $('btnFit').onclick = () => fitToView();

  $('btnInputMode').onclick = () => {
    state.inputMode = state.inputMode === 'touchpad' ? 'mouse' : 'touchpad';
    localStorage.setItem('devmap.inputMode', state.inputMode);
    applyI18n();
  };

  document.querySelectorAll('#viewSwitch .tab-btn').forEach((btn) => {
    btn.onclick = () => {
      state.view = btn.dataset.view;
      localStorage.setItem('devmap.view', state.view);
      renderViewTabs();
      renderCanvas();
      requestAnimationFrame(() => fitToView());
    };
  });

  // Left sidebar collapse & rail
  function setSidebarCollapsed(collapsed, focusId = null) {
    state.sidebarCollapsed = collapsed;
    localStorage.setItem('devmap.sidebarCollapsed', String(collapsed));
    applyThemeAndPanels();
    requestAnimationFrame(() => fitToView());
    if (!collapsed && focusId) {
      const target = $(focusId);
      if (target?.focus) target.focus();
      else target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
  $('btnCollapseSidebar').onclick = () => setSidebarCollapsed(true);
  $('railExpand').onclick = () => setSidebarCollapsed(false);
  $('railCollisions').onclick = () => setSidebarCollapsed(false, 'secCollisions');
  $('railReview').onclick = () => setSidebarCollapsed(false, 'secReview');
  $('railChecks').onclick = () => setSidebarCollapsed(false, 'secChecks');
  $('railSearch').onclick = () => setSidebarCollapsed(false, 'searchInput');

  // Progress popover
  $('progressTrigger').onclick = (ev) => {
    ev.stopPropagation();
    $('progressPopover').classList.toggle('hidden');
  };
  document.addEventListener('click', (ev) => {
    if (!ev.target.closest('.progress-anchor')) {
      $('progressPopover').classList.add('hidden');
    }
  });
  $('btnClearStatusFilter').onclick = () => {
    state.filterStatus = 'all';
    renderStatusChip();
    renderHeader();
    renderCanvas();
  };

  $('btnSaveDirty').onclick = () => saveCurrentEditForm();
  $('btnDiscardDirty').onclick = () => closeDetail(true);

  $('btnLang').onclick = () => {
    state.lang = state.lang === 'en' ? 'cs' : 'en';
    const langKey = `devmap.lang.${state.appState?.project?.name || 'default'}`;
    localStorage.setItem(langKey, state.lang);
    applyI18n();
    renderHeader();
    renderCanvas();
    if (state.selectedDetail) renderDetailPanel(state.selectedDetail);
  };
  $('btnTheme').onclick = () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('devmap.theme', state.theme);
    applyThemeAndPanels();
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

  window.addEventListener('resize', () => fitToView());

  function connectEvents() {
    const es = new EventSource('/api/events');
    es.addEventListener('connected', () => $('liveBadge').classList.remove('offline'));
    es.addEventListener('update', () => refreshAll().catch(() => {}));
    es.onerror = () => $('liveBadge').classList.add('offline');
  }

  applyThemeAndPanels();
  applyI18n();
  refreshAll().then(connectEvents);
})();
