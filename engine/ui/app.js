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
      ideaActions: 'Idea Actions',
      planActions: 'Planning Actions',
      notePlaceholder: 'Optional note (design polish feedback or verification note)...',
      markDone: 'Approve (Done)',
      markApprove: 'Approve for work',
      markPlan: 'Plan',
      backToIdea: 'Back to Ideas',
      blockedApproveHint: 'Resolve open blocker collision first',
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
      stPlanned: 'Planned',
      stIdea: 'Ideas',
      readMode: 'Read',
      editMode: 'Edit',
      fullscreen: 'Fullscreen',
      copyPlainText: 'Copy text',
      copiedToast: 'Plain text copied',
      emptyDoc: 'No content yet. Double-click or switch to Edit to write.',
      docLabel: 'Document',
      copyPrompt: 'Prompt',
      promptCopiedToast: 'Agent prompt copied',
      designIdeaBtn: '✨ Design feature',
      designPromptCopiedToast: 'Feature design prompt copied',
      linkedNodesHead: 'Linked Nodes',
      linkExtends: 'Links to',
      linkExtendedBy: 'Extended by',
      verifyAtHead: 'Where to verify',
      verifyAtEmpty: 'No verification locations specified yet.',
      verifyAtField: 'Where to verify (1 location per line)',
      verifyCopiedToast: 'Verification step copied',
      deleteNode: 'Delete',
      deleteConfirm: 'Move this node to .devmap/.trash/?',
      deletedToast: 'Moved to .devmap/.trash/',
      cmdPlaceholder: 'Search nodes, collisions, or code symbols... (Enter to open)',
      copyRef: 'Copy ref',
      refCopiedToast: 'Code ref copied'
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
      ideaActions: 'Akce s nápadem',
      planActions: 'Plánování',
      notePlaceholder: 'Volitelná poznámka (např. co doladit v designu nebo co bylo ověřeno)...',
      markDone: 'Schválit (Done)',
      markApprove: 'Schválit k realizaci',
      markPlan: 'Naplánovat',
      backToIdea: 'Vrátit do nápadů',
      blockedApproveHint: 'Nejdřív vyřeš blokující kolizi',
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
      stPlanned: 'Naplánováno',
      stIdea: 'Nápady',
      readMode: 'Číst',
      editMode: 'Upravit',
      fullscreen: 'Celá obrazovka',
      copyPlainText: 'Kopírovat text',
      copiedToast: 'Čistý text zkopírován',
      emptyDoc: 'Zatím bez textu. Dvojklikem nebo přes Upravit můžeš psát.',
      docLabel: 'Dokument',
      copyPrompt: 'Prompt',
      promptCopiedToast: 'Prompt pro agenta zkopírován',
      designIdeaBtn: '✨ Rozpracovat funkci',
      designPromptCopiedToast: 'Prompt pro rozpracování funkce zkopírován',
      linkedNodesHead: 'Propojené uzly',
      linkExtends: 'Navazuje na',
      linkExtendedBy: 'Rozšířeno o',
      verifyAtHead: 'Kde ověřit',
      verifyAtEmpty: 'Zatím není uvedeno, kde změnu ověřit.',
      verifyAtField: 'Kde ověřit (1 místo na řádek)',
      verifyCopiedToast: 'Místo ověření zkopírováno',
      deleteNode: 'Smazat',
      deleteConfirm: 'Přesunout tento uzel do .devmap/.trash/?',
      deletedToast: 'Přesunuto do .devmap/.trash/',
      cmdPlaceholder: 'Hledat uzly, kolize nebo symboly kódu... (Enter otevře)',
      copyRef: 'Kopírovat ref',
      refCopiedToast: 'Odkaz na kód zkopírován'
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
    formDirty: false,
    actionDirty: false,
    docMode: 'read',
    fullscreenOpen: false,
    draftBody: '',
    draftMeta: null,
    draftReviewNote: '',
    draftCustomSolution: '',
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

    if (state.selectedId && !isDetailDirty()) {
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

  function bucketOf(node) {
    if (node.type === 'collision') {
      if (node.status === 'resolved' || node.status === 'dismissed') return 'done';
      if (node.status === 'custom_proposal') return 'in_progress';
      if (node.status === 'open' && node.severity === 'warning') return 'review';
      return 'blocked';
    }
    if (node.status === 'done') return 'done';
    if (node.status === 'rejected') return 'rejected';
    if (node.effectiveBlocked || node.status === 'blocked') return 'blocked';
    if (node.status === 'functional_ok') return 'functional_ok';
    if (node.status === 'review') return 'review';
    if (node.status === 'in_progress') return 'in_progress';
    if (node.status === 'approved') return 'approved';
    if (node.status === 'planned') return 'planned';
    return 'idea';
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
      planned: 0,
      idea: 0
    };
    for (const n of work) {
      const b = bucketOf(n);
      if (counts[b] !== undefined) counts[b]++;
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
      { key: 'planned', label: t('stPlanned'), count: c.planned, color: '#60a5fa' },
      { key: 'idea', label: t('stIdea'), count: c.idea, color: 'var(--muted)' }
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
        $('progressTrigger')?.setAttribute('aria-expanded', 'false');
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
      case 'planned': return '#60a5fa';
      case 'rejected': return '#64748b';
      default: return 'var(--border)';
    }
  }

  function matchesFilter(node) {
    if (!state.showArchived && node.archived && state.filterStatus !== 'done') return false;
    if (state.filterBranch !== 'all' && node.type !== state.filterBranch) return false;
    if (state.filterZone !== 'all' && node.zone !== state.filterZone) return false;
    if (state.filterStatus !== 'all') {
      if (node.type !== 'feature' && node.type !== 'fix') return false;
      if (bucketOf(node) !== state.filterStatus) return false;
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

  function updateKanbanSelection() {
    const board = $('kanbanBoard');
    if (!board) return;
    board.querySelectorAll('.kanban-card[data-node-id]').forEach((card) => {
      card.classList.toggle('active', card.dataset.nodeId === state.selectedId);
    });
  }

  function renderKanban() {
    const board = $('kanbanBoard');
    const prevBoardScrollLeft = board.scrollLeft;
    const prevBoardScrollTop = board.scrollTop;
    const prevColScrolls = new Map();
    board.querySelectorAll('.kanban-col[data-col-key]').forEach((colEl) => {
      const colBody = colEl.querySelector('.kanban-col-body');
      if (colBody) prevColScrolls.set(colEl.dataset.colKey, colBody.scrollTop);
    });

    board.innerHTML = '';
    const nodes = (state.appState?.graph?.nodes || [])
      .filter((n) => n.type === 'feature' || n.type === 'fix' || n.type === 'collision')
      .filter(matchesFilter);

    const cols = [
      { key: 'idea', title: t('stIdea'), dot: 'var(--muted)' },
      { key: 'planned', title: t('stPlanned'), dot: '#60a5fa' },
      { key: 'blocked', title: t('stBlocked'), dot: 'var(--danger)' },
      { key: 'approved', title: t('stApproved'), dot: '#38bdf8' },
      { key: 'in_progress', title: t('stActive'), dot: 'var(--warning)' },
      { key: 'review', title: t('stReview'), dot: 'var(--primary)' },
      { key: 'functional_ok', title: t('stPolish'), dot: 'var(--pink)' },
      { key: 'done', title: t('stDone'), dot: 'var(--success)' }
    ];

    for (const col of cols) {
      const items = nodes.filter((n) => bucketOf(n) === col.key);
      const colEl = document.createElement('div');
      colEl.className = 'kanban-col';
      colEl.dataset.colKey = col.key;
      colEl.innerHTML = `
        <div class="kanban-col-head">
          <span class="pop-left"><span class="pop-dot" style="background:${col.dot}"></span>${escapeHtml(col.title)}</span>
          <span class="pill">${items.length}</span>
        </div>
        <div class="kanban-col-body"></div>
      `;
      const body = colEl.querySelector('.kanban-col-body');
      for (const item of items) {
        const card = document.createElement('div');
        card.className = `kanban-card ${state.selectedId === item.id ? 'active' : ''}`;
        card.dataset.nodeId = item.id;
        card.style.borderLeftColor = statusColor(item);
        card.innerHTML = `
          <div class="list-item-top">
            <span>${escapeHtml(item.title)}</span>
            <span class="badge badge-zone">${escapeHtml(item.zone)}</span>
          </div>
          <div class="list-item-sub" style="white-space:normal">${formatPlainWithCode(item.polish_note || item.summary)}</div>
          <div class="detail-meta">
            <span class="pill">${escapeHtml(item.type)}</span>
            ${item.effectiveBlocked ? '<span class="badge badge-danger">BLOCKED</span>' : ''}
            ${item.status === 'review' && item.verify_at?.length ? `<span class="pill pill-info" title="${escapeHtml(t('verifyAtHead'))}">📍 ${item.verify_at.length}</span>` : ''}
          </div>
        `;
        card.onclick = (ev) => {
          ev.stopPropagation();
          selectNode(item.id);
        };
        body.appendChild(card);
      }
      board.appendChild(colEl);
      if (prevColScrolls.has(col.key)) {
        body.scrollTop = prevColScrolls.get(col.key);
      }
    }
    board.scrollLeft = prevBoardScrollLeft;
    board.scrollTop = prevBoardScrollTop;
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

  function isDetailDirty() {
    return Boolean(state.formDirty || state.actionDirty);
  }

  function syncDirtyFlags() {
    state.detailDirty = isDetailDirty();
    if (!state.detailDirty) {
      $('dirtyBanner')?.classList.add('hidden');
      $('fsDirtyBanner')?.classList.add('hidden');
    }
  }

  function syncDraftsFromNode(node) {
    state.draftBody = node?.body || '';
    state.draftMeta = {
      title: node?.title || '',
      summary: node?.summary || '',
      status: node?.status || '',
      zone: node?.zone || 'auth',
      links: (node?.links || []).join(', '),
      code_refs: (node?.code_refs || []).join(', '),
      verify_at: (node?.verify_at || []).join('\n')
    };
    state.draftReviewNote = '';
    state.draftCustomSolution = node?.custom_solution || '';
    state.formDirty = false;
    state.actionDirty = false;
    state.detailDirty = false;
  }

  function captureVisibleDrafts() {
    const useFs = state.fullscreenOpen;
    const prefix = useFs ? 'fs' : 'ed';
    if (!state.draftMeta) state.draftMeta = {};
    if ($(`${prefix}Title`)) state.draftMeta.title = $(`${prefix}Title`).value;
    if ($(`${prefix}Summary`)) state.draftMeta.summary = $(`${prefix}Summary`).value;
    if ($(`${prefix}Status`)) state.draftMeta.status = $(`${prefix}Status`).value;
    if ($(`${prefix}Zone`)) state.draftMeta.zone = $(`${prefix}Zone`).value;
    if ($(`${prefix}Links`)) state.draftMeta.links = $(`${prefix}Links`).value;
    if ($(`${prefix}Refs`)) state.draftMeta.code_refs = $(`${prefix}Refs`).value;
    if ($(`${prefix}VerifyAt`)) state.draftMeta.verify_at = $(`${prefix}VerifyAt`).value;
    const bodyEl = $(`${prefix}Body`);
    if (bodyEl) state.draftBody = bodyEl.value;
    const activeContainer = useFs ? $('docModal') : $('detailBody');
    const noteEl = activeContainer?.querySelector('#reviewNoteInput');
    if (noteEl) state.draftReviewNote = noteEl.value;
    const customEl = activeContainer?.querySelector('#customSolInput');
    if (customEl) state.draftCustomSolution = customEl.value;
  }

  function guardDirty() {
    if (!isDetailDirty()) return true;
    $('dirtyBanner').classList.remove('hidden');
    if (state.fullscreenOpen) $('fsDirtyBanner')?.classList.remove('hidden');
    return false;
  }

  function closeDetail(force = false) {
    if (!state.selectedId) return;
    if (!force && !guardDirty()) return;
    state.formDirty = false;
    state.actionDirty = false;
    state.detailDirty = false;
    state.fullscreenOpen = false;
    $('docModal').classList.add('hidden');
    state.selectedId = null;
    state.selectedDetail = null;
    state.draftBody = '';
    state.draftMeta = null;
    state.draftReviewNote = '';
    state.draftCustomSolution = '';
    $('dirtyBanner').classList.add('hidden');
    $('detailBody').classList.add('hidden');
    $('detailEmpty').classList.remove('hidden');
    applyThemeAndPanels();
    renderSidebar();
    if (state.view === 'kanban' && $('kanbanBoard').children.length > 0) {
      updateKanbanSelection();
    } else {
      renderCanvas();
    }
  }

  async function selectNode(id) {
    if (state.selectedId !== id && !guardDirty()) return;
    const wasClosed = !state.selectedId;
    state.formDirty = false;
    state.actionDirty = false;
    state.detailDirty = false;
    $('dirtyBanner').classList.add('hidden');
    state.selectedId = id;
    applyThemeAndPanels();
    renderSidebar();
    if (state.view === 'kanban' && $('kanbanBoard').children.length > 0) {
      updateKanbanSelection();
    } else {
      renderCanvas();
    }
    await loadNodeDetail(id);
    if (wasClosed && state.view !== 'kanban') {
      requestAnimationFrame(() => fitToView());
    }
  }

  async function loadNodeDetail(id) {
    try {
      const detail = await api(`/api/node/${encodeURIComponent(id)}`);
      state.selectedDetail = detail;
      syncDraftsFromNode(detail.node);
      renderDetailPanel(detail);
      if (state.fullscreenOpen) {
        renderFullscreenDoc();
      }
    } catch {
      // ignore if file node
    }
  }

  function renderDetailPanel(detail) {
    const { node, resolvedRefs } = detail;
    $('detailEmpty').classList.add('hidden');
    const box = $('detailBody');
    box.classList.remove('hidden');

    const meta = state.draftMeta || {
      title: node.title || '',
      summary: node.summary || '',
      status: node.status || '',
      zone: node.zone || 'auth',
      links: (node.links || []).join(', '),
      code_refs: (node.code_refs || []).join(', '),
      verify_at: (node.verify_at || []).join('\n')
    };
    const isCollision = node.type === 'collision';
    const isWork = node.type === 'feature' || node.type === 'fix';
    const statusChoices = isCollision
      ? ['open', 'custom_proposal', 'resolved', 'dismissed']
      : isWork
        ? ['idea', 'planned', 'blocked', 'approved', 'in_progress', 'review', 'functional_ok', 'done', 'rejected']
        : ['active', 'draft', 'done'];
    const curStatus = meta.status || node.status;
    if (curStatus && !statusChoices.includes(curStatus)) statusChoices.unshift(curStatus);

    const currentBody = state.draftBody !== undefined ? state.draftBody : (node.body || '');

    let html = `
      <div class="detail-header">
        <div class="detail-header-top">
          <div class="detail-meta">
            <span class="badge badge-info">${escapeHtml(node.type)}</span>
            <span class="badge badge-zone">${escapeHtml(node.zone)}</span>
            <span class="pill">.devmap/${escapeHtml(node.file)}</span>
          </div>
          <div class="btn-row">
            <button type="button" id="btnCopyPrompt" class="btn btn-sm" title="Copy prompt for agent">📋 ${t('copyPrompt')}</button>
            <button type="button" id="btnExpandDoc" class="btn btn-sm btn-ghost" title="${t('fullscreen')}">⛶</button>
            <button type="button" id="btnCloseDetail" class="btn btn-sm btn-ghost" title="Close (Esc)">✕</button>
          </div>
        </div>
        <strong style="font-size:15px">${escapeHtml(meta.title || node.title)}</strong>
        <span class="list-item-sub">${escapeHtml(node.id)}</span>
      </div>
    `;

    if (isCollision) {
      html += renderCollisionBoxHtml(node);
    }
    if (isWork) {
      html += renderReviewBoxHtml(node);
      if ((node.verify_at && node.verify_at.length > 0) || node.status === 'review' || node.status === 'functional_ok') {
        html += renderVerifyAtBoxHtml(node);
      }
    }
    if ((detail.linkedNodes && detail.linkedNodes.length > 0) || (detail.relatedCollisions && detail.relatedCollisions.length > 0)) {
      html += renderLinkedNodesBoxHtml(detail);
    }
    if (resolvedRefs && resolvedRefs.length > 0) {
      html += renderCodeRefsBoxHtml(resolvedRefs);
    }

    html += `
      <form id="editNodeForm" class="card-box">
        <label style="font-size:11px;color:var(--muted)">Title</label>
        <input id="edTitle" class="input" value="${escapeHtml(meta.title)}" />
        <label style="font-size:11px;color:var(--muted)">Summary (agent 1-liner)</label>
        <input id="edSummary" class="input" value="${escapeHtml(meta.summary)}" />
        <div class="form-row-2">
          <div>
            <label style="font-size:11px;color:var(--muted)">Status</label>
            <select id="edStatus" class="select">
              ${statusChoices.map((s) => `<option value="${s}" ${curStatus === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="font-size:11px;color:var(--muted)">Zone</label>
            <select id="edZone" class="select">
              ${['public', 'auth', 'internal'].map((z) => `<option value="${z}" ${meta.zone === z ? 'selected' : ''}>${z}</option>`).join('')}
            </select>
          </div>
        </div>
        <label style="font-size:11px;color:var(--muted)">Links (node IDs)</label>
        <input id="edLinks" class="input" value="${escapeHtml(meta.links)}" />
        <label style="font-size:11px;color:var(--muted)">Code refs (file#symbol)</label>
        <input id="edRefs" class="input" value="${escapeHtml(meta.code_refs)}" />
        ${isWork ? `
          <label style="font-size:11px;color:var(--muted)">${t('verifyAtField')}</label>
          <textarea id="edVerifyAt" class="textarea" rows="2" placeholder="/settings -> Profile -> Save button">${escapeHtml(meta.verify_at || '')}</textarea>
        ` : ''}

        <div class="doc-box-head">
          <div class="doc-toggle">
            <button type="button" id="btnDocRead" class="doc-toggle-btn ${state.docMode === 'read' ? 'active' : ''}">${t('readMode')}</button>
            <button type="button" id="btnDocEdit" class="doc-toggle-btn ${state.docMode === 'edit' ? 'active' : ''}">${t('editMode')}</button>
          </div>
          <div class="btn-row">
            <button type="button" id="btnCopyPlain" class="btn btn-sm btn-ghost">${t('copyPlainText')}</button>
            <button type="button" id="btnOpenFullscreen" class="btn btn-sm btn-ghost" title="${t('fullscreen')}">⛶</button>
          </div>
        </div>

        ${state.docMode === 'read'
          ? `<div id="mdPreview" class="md-preview ${currentBody.trim() ? '' : 'md-empty'}">${currentBody.trim() ? renderMarkdown(currentBody) : escapeHtml(t('emptyDoc'))}</div>`
          : `<textarea id="edBody" class="textarea" rows="10">${escapeHtml(currentBody)}</textarea>`
        }

        <div class="btn-row">
          <button type="submit" class="btn btn-primary" style="flex:1">${t('saveNode')}</button>
          ${node.id !== 'concept' ? `<button type="button" id="btnDeleteNode" class="btn btn-danger">${t('deleteNode')}</button>` : ''}
        </div>
      </form>
    `;

    box.innerHTML = html;

    $('btnCloseDetail').onclick = () => closeDetail();
    $('btnCopyPrompt').onclick = () => copyAgentPrompt(node);
    $('btnExpandDoc').onclick = () => openFullscreenDoc();
    $('btnOpenFullscreen').onclick = () => openFullscreenDoc();
    $('btnCopyPlain').onclick = () => copyPlainText($('edBody') ? $('edBody').value : state.draftBody);
    if ($('btnDeleteNode')) $('btnDeleteNode').onclick = () => deleteCurrentNode(node);

    $('btnDocRead').onclick = () => {
      captureVisibleDrafts();
      state.docMode = 'read';
      renderDetailPanel(state.selectedDetail);
    };
    $('btnDocEdit').onclick = () => {
      captureVisibleDrafts();
      state.docMode = 'edit';
      renderDetailPanel(state.selectedDetail);
      requestAnimationFrame(() => $('edBody')?.focus());
    };

    if ($('mdPreview')) {
      wireMarkdownCheckboxes($('mdPreview'), node);
      wireMarkdownNodeLinks($('mdPreview'));
      $('mdPreview').ondblclick = (ev) => {
        if (ev.target.closest('input, a, label, button')) return;
        captureVisibleDrafts();
        state.docMode = 'edit';
        renderDetailPanel(state.selectedDetail);
        requestAnimationFrame(() => $('edBody')?.focus());
      };
    }

    wireNodeActionHandlers(box, node);

    const editForm = $('editNodeForm');
    const onFormMutation = (ev) => {
      state.formDirty = true;
      syncDirtyFlags();
      captureVisibleDrafts();
      if (ev.target?.id === 'edBody') state.draftBody = ev.target.value;
    };
    editForm.addEventListener('input', onFormMutation);
    editForm.addEventListener('change', onFormMutation);
    editForm.onsubmit = async (ev) => {
      ev.preventDefault();
      await saveCurrentEditForm();
    };
  }

  function renderCollisionBoxHtml(node) {
    const customVal = state.draftCustomSolution !== undefined ? state.draftCustomSolution : (node.custom_solution || '');
    return `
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
        <textarea id="customSolInput" class="textarea" rows="3">${escapeHtml(customVal)}</textarea>
        <button id="btnSubmitCustom" class="btn btn-sm btn-warning">${t('submitCustom')}</button>
      </div>
    `;
  }

  function renderReviewBoxHtml(node) {
    const hasOpenBlockers = (node.blockingCollisions || []).length > 0;
    const approveDis = hasOpenBlockers ? `disabled title="${escapeHtml(t('blockedApproveHint'))}"` : '';
    const prevNote = node.polish_note || node.done_note || '';
    const phText = prevNote ? `${t('notePlaceholder')} (${prevNote})` : t('notePlaceholder');
    let heading = t('reviewActions');
    let buttons = '';

    if (node.status === 'idea') {
      heading = t('ideaActions');
      buttons = `
        <button type="button" class="btn btn-sm btn-design-idea-prompt">${t('designIdeaBtn')}</button>
        <button type="button" class="btn btn-sm btn-primary btn-work-status" data-next-status="planned">${t('markPlan')}</button>
        <button type="button" class="btn btn-sm btn-success btn-work-status" data-next-status="approved" ${approveDis}>${t('markApprove')}</button>
        <button type="button" class="btn btn-sm btn-danger btn-work-status" data-next-status="rejected">${t('markRejected')}</button>
      `;
    } else if (node.status === 'planned' || node.status === 'blocked') {
      heading = t('planActions');
      buttons = `
        <button type="button" class="btn btn-sm btn-success btn-work-status" data-next-status="approved" ${approveDis}>${t('markApprove')}</button>
        <button type="button" class="btn btn-sm btn-work-status" data-next-status="idea">${t('backToIdea')}</button>
        <button type="button" class="btn btn-sm btn-danger btn-work-status" data-next-status="rejected">${t('markRejected')}</button>
      `;
    } else {
      buttons = `
        <button type="button" class="btn btn-sm btn-success btn-work-status" data-next-status="done">${t('markDone')}</button>
        <button type="button" class="btn btn-sm btn-pink btn-work-status" data-next-status="functional_ok">${t('markFunctionalOk')}</button>
        <button type="button" class="btn btn-sm btn-work-status" data-next-status="in_progress">${t('returnProgress')}</button>
        <button type="button" id="btnActFix" class="btn btn-sm btn-warning">${t('createFix')}</button>
        <button type="button" class="btn btn-sm btn-danger btn-work-status" data-next-status="rejected">${t('markRejected')}</button>
      `;
    }

    return `
      <div class="card-box">
        <strong style="font-size:12px">${heading}</strong>
        <input id="reviewNoteInput" class="input" placeholder="${escapeHtml(phText)}" value="${escapeHtml(state.draftReviewNote || '')}" />
        <div class="btn-row">
          ${buttons}
        </div>
      </div>
    `;
  }

  function formatVerifyEntryHtml(text) {
    const raw = String(text || '');
    const urlRe = /https?:\/\/[^\s<>")]+/g;
    let out = '';
    let lastIdx = 0;
    let m;
    while ((m = urlRe.exec(raw)) !== null) {
      out += escapeHtml(raw.slice(lastIdx, m.index));
      const safe = sanitizeLinkUrl(m[0]);
      if (safe) {
        out += `<a href="${escapeHtml(safe)}" target="_blank" rel="noopener noreferrer">${escapeHtml(m[0])}</a>`;
      } else {
        out += escapeHtml(m[0]);
      }
      lastIdx = m.index + m[0].length;
    }
    out += escapeHtml(raw.slice(lastIdx));
    return out;
  }

  function renderVerifyAtBoxHtml(node) {
    const items = Array.isArray(node.verify_at) ? node.verify_at : [];
    return `
      <div class="card-box verify-box">
        <div class="section-head" style="color:var(--primary)">
          <span>📍 ${t('verifyAtHead')}</span>
          <span class="pill pill-info">${items.length}</span>
        </div>
        ${items.length === 0
          ? `<div class="list-item-sub" style="white-space:normal">${t('verifyAtEmpty')}</div>`
          : `<div class="verify-list">${items.map((item) => `
              <div class="verify-item">
                <span class="verify-text">${formatVerifyEntryHtml(item)}</span>
                <button type="button" class="btn btn-sm btn-ghost btn-copy-verify" data-verify="${escapeHtml(item)}" title="${t('verifyCopiedToast')}">📋</button>
              </div>
            `).join('')}</div>`
        }
      </div>
    `;
  }

  function renderLinkedNodesBoxHtml(detail) {
    const { node, linkedNodes = [], relatedCollisions = [] } = detail;
    const outSet = new Set([...(node.links || []), ...(node.affects || [])]);
    const itemsHtml = [];

    for (const ln of linkedNodes) {
      const isOut = outSet.has(ln.id);
      const isIn = (ln.links || []).includes(node.id) || (ln.affects || []).includes(node.id);
      const dir = isIn && !isOut ? '←' : isOut && isIn ? '↔' : '→';
      const dirLabel = isIn && !isOut ? t('linkExtendedBy') : t('linkExtends');
      itemsHtml.push(`
        <button type="button" class="chip chip-node" data-node-id="${escapeHtml(ln.id)}" title="${escapeHtml(`${dirLabel}: ${ln.title} (${ln.id} · ${ln.status})`)}">
          <span class="chip-node-dir">${dir}</span>
          <span class="chip-node-dot" style="background:${statusColor(ln)}"></span>
          <span class="chip-node-title">${escapeHtml(ln.title || ln.id)}</span>
          <span class="pill">${escapeHtml(ln.status)}</span>
        </button>
      `);
    }

    for (const c of relatedCollisions) {
      itemsHtml.push(`
        <button type="button" class="chip chip-node" data-node-id="${escapeHtml(c.id)}" title="${escapeHtml(`${c.title} (${c.severity}/${c.status})`)}">
          <span class="chip-node-dir">⚡</span>
          <span class="chip-node-dot" style="background:${statusColor(c)}"></span>
          <span class="chip-node-title">${escapeHtml(c.title || c.id)}</span>
          <span class="pill">${escapeHtml(c.status)}</span>
        </button>
      `);
    }

    return `
      <div class="card-box">
        <div class="section-head">
          <span>${t('linkedNodesHead')}</span>
          <span class="pill">${itemsHtml.length}</span>
        </div>
        <div class="chips">
          ${itemsHtml.join('')}
        </div>
      </div>
    `;
  }

  function renderCodeRefsBoxHtml(resolvedRefs) {
    return `
      <div class="card-box">
        <strong style="font-size:12px">Code Locations</strong>
        <div class="chips">
          ${resolvedRefs.map((r) => `<button type="button" class="chip chip-code" data-ref="${escapeHtml(r.ref || r.loc)}" title="${escapeHtml(r.signature || r.loc || '')}">${escapeHtml(r.loc || r.ref)}</button>`).join('')}
        </div>
      </div>
    `;
  }

  function wireNodeActionHandlers(container, node) {
    container.querySelectorAll('.chip-code').forEach((chip) => {
      chip.onclick = () => openCodeSlice(chip.dataset.ref);
    });
    container.querySelectorAll('.chip-node').forEach((chip) => {
      chip.onclick = () => selectNode(chip.dataset.nodeId);
    });
    container.querySelectorAll('.btn-copy-verify').forEach((btn) => {
      btn.onclick = () => copyTextToClipboard(btn.dataset.verify, t('verifyCopiedToast'));
    });

    const noteEl = container.querySelector('#reviewNoteInput');
    if (noteEl) {
      noteEl.addEventListener('input', (ev) => {
        state.draftReviewNote = ev.target.value;
        state.actionDirty = state.draftReviewNote.length > 0;
        syncDirtyFlags();
      });
    }

    const customEl = container.querySelector('#customSolInput');
    if (customEl) {
      customEl.addEventListener('input', (ev) => {
        state.draftCustomSolution = ev.target.value;
        state.actionDirty = state.draftCustomSolution !== (node.custom_solution || '');
        syncDirtyFlags();
      });
    }

    container.querySelectorAll('.btn-choose-opt').forEach((btn) => {
      btn.onclick = async () => {
        if (state.formDirty && !guardDirty()) return;
        try {
          await api(`/api/collision/${encodeURIComponent(node.id)}/decide`, {
            method: 'POST',
            body: JSON.stringify({ chosen_option: btn.dataset.opt })
          });
          state.formDirty = false;
          state.actionDirty = false;
          syncDirtyFlags();
          showToast(t('savedToast'));
          await refreshAll();
        } catch (err) {
          showToast(err.message);
        }
      };
    });

    const btnCustom = container.querySelector('#btnSubmitCustom');
    if (btnCustom) {
      btnCustom.onclick = async () => {
        if (state.formDirty && !guardDirty()) return;
        const custom_solution = container.querySelector('#customSolInput').value.trim();
        if (!custom_solution) return;
        try {
          await api(`/api/collision/${encodeURIComponent(node.id)}/decide`, {
            method: 'POST',
            body: JSON.stringify({ custom_solution })
          });
          state.formDirty = false;
          state.actionDirty = false;
          syncDirtyFlags();
          showToast(t('savedToast'));
          await refreshAll();
        } catch (err) {
          showToast(err.message);
        }
      };
    }

    const workBtns = container.querySelectorAll('.btn-work-status[data-next-status]');
    if (workBtns.length > 0) {
      const sendWorkStatus = async (status) => {
        if (state.formDirty && !guardDirty()) return;
        const note = container.querySelector('#reviewNoteInput')?.value.trim() || '';
        const payload = { status };
        if (note) payload.note = note;
        try {
          await api(`/api/node/${encodeURIComponent(node.id)}`, {
            method: 'PUT',
            body: JSON.stringify(payload)
          });
          state.formDirty = false;
          state.actionDirty = false;
          syncDirtyFlags();
          showToast(t('savedToast'));
          await refreshAll();
        } catch (err) {
          showToast(err.message);
        }
      };
      workBtns.forEach((btn) => {
        btn.onclick = () => {
          if (btn.disabled) return;
          sendWorkStatus(btn.dataset.nextStatus);
        };
      });
    }

    const btnDesignIdea = container.querySelector('.btn-design-idea-prompt');
    if (btnDesignIdea) {
      btnDesignIdea.onclick = () => copyTextToClipboard(buildFeatureDesignPrompt(node), t('designPromptCopiedToast'));
    }

    const btnActFix = container.querySelector('#btnActFix');
    if (btnActFix) {
      btnActFix.onclick = () => {
        openAddModal({
          type: 'fix',
          links: node.id,
          code_refs: (node.code_refs || []).join(', '),
          zone: node.zone,
          title: `Fix: ${node.title}`
        });
      };
    }
  }

  function openFullscreenDoc() {
    if (!state.selectedDetail) return;
    captureVisibleDrafts();
    state.fullscreenOpen = true;
    $('docModal').classList.remove('hidden');
    renderFullscreenDoc();
  }

  function closeFullscreenDoc(force = false) {
    if (!state.fullscreenOpen) return;
    if (!force && isDetailDirty()) {
      const b = $('fsDirtyBanner');
      if (b) b.classList.remove('hidden');
      return;
    }
    if (force && state.selectedDetail) {
      syncDraftsFromNode(state.selectedDetail.node);
    } else {
      captureVisibleDrafts();
    }
    state.fullscreenOpen = false;
    $('docModal').classList.add('hidden');
    if (state.selectedDetail) {
      renderDetailPanel(state.selectedDetail);
    }
  }

  function renderFullscreenDoc() {
    const detail = state.selectedDetail;
    if (!detail) return;
    const { node, resolvedRefs } = detail;
    const modal = $('docModal');
    const meta = state.draftMeta || {
      title: node.title || '',
      summary: node.summary || '',
      status: node.status || '',
      zone: node.zone || 'auth',
      links: (node.links || []).join(', '),
      code_refs: (node.code_refs || []).join(', '),
      verify_at: (node.verify_at || []).join('\n')
    };
    const isCollision = node.type === 'collision';
    const isWork = node.type === 'feature' || node.type === 'fix';
    const statusChoices = isCollision
      ? ['open', 'custom_proposal', 'resolved', 'dismissed']
      : isWork
        ? ['idea', 'planned', 'blocked', 'approved', 'in_progress', 'review', 'functional_ok', 'done', 'rejected']
        : ['active', 'draft', 'done'];
    const curStatus = meta.status || node.status;
    if (curStatus && !statusChoices.includes(curStatus)) statusChoices.unshift(curStatus);
    const currentBody = state.draftBody !== undefined ? state.draftBody : (node.body || '');

    modal.innerHTML = `
      <div class="doc-modal-card">
        <div class="doc-main">
          <div class="doc-main-head">
            <div class="doc-main-title">
              <span class="badge badge-info">${escapeHtml(node.type)}</span>
              <strong id="fsTitleText">${escapeHtml(meta.title || node.title)}</strong>
              <span class="pill">.devmap/${escapeHtml(node.file)}</span>
            </div>
            <div class="btn-row">
              <div class="doc-toggle">
                <button type="button" id="fsDocRead" class="doc-toggle-btn ${state.docMode === 'read' ? 'active' : ''}">${t('readMode')}</button>
                <button type="button" id="fsDocEdit" class="doc-toggle-btn ${state.docMode === 'edit' ? 'active' : ''}">${t('editMode')}</button>
              </div>
              <button type="button" id="fsCopyPrompt" class="btn btn-sm">📋 ${t('copyPrompt')}</button>
              <button type="button" id="fsCopyPlain" class="btn btn-sm">${t('copyPlainText')}</button>
              <button type="button" id="fsSaveBtn" class="btn btn-sm btn-primary">${t('saveShort')}</button>
              <button type="button" id="fsCloseBtn" class="btn btn-sm btn-ghost" title="Esc">✕</button>
            </div>
          </div>
          <div id="fsDirtyBanner" class="dirty-banner hidden" style="margin:10px 16px 0">
            <span>${t('unsavedMsg')}</span>
            <div class="btn-row">
              <button type="button" id="fsSaveDirty" class="btn btn-sm btn-primary">${t('saveShort')}</button>
              <button type="button" id="fsDiscardDirty" class="btn btn-sm btn-danger">${t('discardShort')}</button>
            </div>
          </div>
          <div class="doc-main-body">
            ${state.docMode === 'read'
              ? `<div id="fsMdPreview" class="md-preview ${currentBody.trim() ? '' : 'md-empty'}">${currentBody.trim() ? renderMarkdown(currentBody) : escapeHtml(t('emptyDoc'))}</div>`
              : `<textarea id="fsBody" class="textarea fs-textarea">${escapeHtml(currentBody)}</textarea>`
            }
          </div>
        </div>
        <aside class="doc-side">
          <form id="fsMetaForm" class="card-box">
            <div class="detail-meta">
              <span class="badge badge-zone">${escapeHtml(node.zone)}</span>
              <span class="list-item-sub">${escapeHtml(node.id)}</span>
            </div>
            <label style="font-size:11px;color:var(--muted)">Title</label>
            <input id="fsTitle" class="input" value="${escapeHtml(meta.title)}" />
            <label style="font-size:11px;color:var(--muted)">Summary</label>
            <input id="fsSummary" class="input" value="${escapeHtml(meta.summary)}" />
            <div class="form-row-2">
              <div>
                <label style="font-size:11px;color:var(--muted)">Status</label>
                <select id="fsStatus" class="select">
                  ${statusChoices.map((s) => `<option value="${s}" ${curStatus === s ? 'selected' : ''}>${s}</option>`).join('')}
                </select>
              </div>
              <div>
                <label style="font-size:11px;color:var(--muted)">Zone</label>
                <select id="fsZone" class="select">
                  ${['public', 'auth', 'internal'].map((z) => `<option value="${z}" ${meta.zone === z ? 'selected' : ''}>${z}</option>`).join('')}
                </select>
              </div>
            </div>
            <label style="font-size:11px;color:var(--muted)">Links</label>
            <input id="fsLinks" class="input" value="${escapeHtml(meta.links)}" />
            <label style="font-size:11px;color:var(--muted)">Code refs</label>
            <input id="fsRefs" class="input" value="${escapeHtml(meta.code_refs)}" />
            ${isWork ? `
              <label style="font-size:11px;color:var(--muted)">${t('verifyAtField')}</label>
              <textarea id="fsVerifyAt" class="textarea" rows="2" placeholder="/settings -> Profile -> Save button">${escapeHtml(meta.verify_at || '')}</textarea>
            ` : ''}
            ${node.id !== 'concept' ? `<button type="button" id="fsDeleteBtn" class="btn btn-sm btn-danger">${t('deleteNode')}</button>` : ''}
          </form>
          ${isCollision ? renderCollisionBoxHtml(node) : ''}
          ${isWork ? renderReviewBoxHtml(node) : ''}
          ${isWork && ((node.verify_at && node.verify_at.length > 0) || node.status === 'review' || node.status === 'functional_ok') ? renderVerifyAtBoxHtml(node) : ''}
          ${(detail.linkedNodes && detail.linkedNodes.length > 0) || (detail.relatedCollisions && detail.relatedCollisions.length > 0) ? renderLinkedNodesBoxHtml(detail) : ''}
          ${resolvedRefs && resolvedRefs.length > 0 ? renderCodeRefsBoxHtml(resolvedRefs) : ''}
        </aside>
      </div>
    `;

    const syncFsMetaToPanel = () => {
      captureVisibleDrafts();
      if ($('edTitle')) $('edTitle').value = $('fsTitle').value;
      if ($('edSummary')) $('edSummary').value = $('fsSummary').value;
      if ($('edStatus')) $('edStatus').value = $('fsStatus').value;
      if ($('edZone')) $('edZone').value = $('fsZone').value;
      if ($('edLinks')) $('edLinks').value = $('fsLinks').value;
      if ($('edRefs')) $('edRefs').value = $('fsRefs').value;
      if ($('edVerifyAt') && $('fsVerifyAt')) $('edVerifyAt').value = $('fsVerifyAt').value;
      if ($('fsTitleText')) $('fsTitleText').textContent = $('fsTitle').value;
    };

    const saveFromFullscreen = async () => {
      captureVisibleDrafts();
      const bodyPayload = {
        title: $('fsTitle').value,
        summary: $('fsSummary').value,
        zone: $('fsZone').value,
        links: $('fsLinks').value.split(',').map((s) => s.trim()).filter(Boolean),
        code_refs: $('fsRefs').value.split(',').map((s) => s.trim()).filter(Boolean),
        body: state.draftBody
      };
      if ($('fsVerifyAt')) {
        bodyPayload.verify_at = $('fsVerifyAt').value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      }
      if ($('fsStatus').value !== node.status) {
        bodyPayload.status = $('fsStatus').value;
      }
      try {
        await api(`/api/node/${encodeURIComponent(node.id)}`, {
          method: 'PUT',
          body: JSON.stringify(bodyPayload)
        });
        state.formDirty = false;
        state.actionDirty = false;
        syncDirtyFlags();
        showToast(t('savedToast'));
        await refreshAll();
      } catch (err) {
        showToast(err.message);
      }
    };

    $('fsCloseBtn').onclick = () => closeFullscreenDoc();
    $('fsSaveBtn').onclick = () => saveFromFullscreen();
    $('fsSaveDirty').onclick = () => saveFromFullscreen();
    $('fsDiscardDirty').onclick = () => closeFullscreenDoc(true);
    $('fsCopyPrompt').onclick = () => copyAgentPrompt(node);
    $('fsCopyPlain').onclick = () => copyPlainText($('fsBody') ? $('fsBody').value : state.draftBody);
    if ($('fsDeleteBtn')) $('fsDeleteBtn').onclick = () => deleteCurrentNode(node);

    $('fsDocRead').onclick = () => {
      captureVisibleDrafts();
      state.docMode = 'read';
      renderFullscreenDoc();
    };
    $('fsDocEdit').onclick = () => {
      captureVisibleDrafts();
      state.docMode = 'edit';
      renderFullscreenDoc();
      requestAnimationFrame(() => $('fsBody')?.focus());
    };

    if ($('fsMdPreview')) {
      wireMarkdownCheckboxes($('fsMdPreview'), node);
      wireMarkdownNodeLinks($('fsMdPreview'));
      $('fsMdPreview').ondblclick = (ev) => {
        if (ev.target.closest('input, a, label, button')) return;
        captureVisibleDrafts();
        state.docMode = 'edit';
        renderFullscreenDoc();
        requestAnimationFrame(() => $('fsBody')?.focus());
      };
    }

    if ($('fsBody')) {
      $('fsBody').addEventListener('input', (ev) => {
        state.draftBody = ev.target.value;
        state.formDirty = true;
        syncDirtyFlags();
      });
    }

    $('fsMetaForm').addEventListener('input', () => {
      state.formDirty = true;
      syncDirtyFlags();
      syncFsMetaToPanel();
    });
    $('fsMetaForm').addEventListener('change', () => {
      state.formDirty = true;
      syncDirtyFlags();
      syncFsMetaToPanel();
    });

    wireNodeActionHandlers(modal, node);
  }

  function buildFeatureDesignPrompt(node) {
    const cs = state.lang === 'cs';
    return cs
      ? `Rozpracuj nápad ${node.id} pomocí devmap-feature (devmap context ${node.id}, projdi rozhodnutí, okrajové stavy, případný rozpad u Big a navazující nápady).`
      : `Design idea ${node.id} using devmap-feature (devmap context ${node.id}, walk through decisions, edge states, Big split if needed, and follow-up ideas).`;
  }

  function buildAgentPrompt(node) {
    const cs = state.lang === 'cs';
    if (node.type === 'collision') {
      if (node.status === 'custom_proposal') {
        return cs
          ? `Přezkoumej moje vlastní řešení kolize ${node.id} (devmap context ${node.id}, devmap-plan).`
          : `Review my custom solution for collision ${node.id} (devmap context ${node.id}, devmap-plan).`;
      }
      return cs
        ? `Vyřeš kolizi ${node.id} (devmap context ${node.id}, devmap-plan).`
        : `Resolve collision ${node.id} (devmap context ${node.id}, devmap-plan).`;
    }
    if (node.type === 'fix') {
      return cs
        ? `Oprav ${node.id} podle mapy (devmap context ${node.id}, devmap-fix). Při začátku nastav in_progress a po dokončení a testech povinně nastav review (devmap set-status ${node.id} review --implemented "soubor#symbol" --verify "kde ve službě ověřit") + devmap sync && devmap check.`
        : `Fix ${node.id} using DevMap (devmap context ${node.id}, devmap-fix). Set status to in_progress when starting, and after implementing & testing set review (devmap set-status ${node.id} review --implemented "file#symbol" --verify "where to verify") + devmap sync && devmap check.`;
    }
    if (node.status === 'functional_ok') {
      return cs
        ? `Dolaď UI uzlu ${node.id} podle polish_note (devmap context ${node.id}, devmap-design).`
        : `Polish UI for ${node.id} per polish_note (devmap context ${node.id}, devmap-design).`;
    }
    if (node.status === 'approved' || node.status === 'in_progress') {
      return cs
        ? `Implementuj ${node.id} podle devmap (devmap context ${node.id}). Při začátku nastav in_progress a po dokončení a testech povinně přesuň do review (devmap set-status ${node.id} review --implemented "soubor#symbol" --verify "kde ve službě ověřit") + devmap sync && devmap check.`
        : `Implement ${node.id} using DevMap (devmap context ${node.id}). Set status to in_progress when starting, and after implementing & testing move to review (devmap set-status ${node.id} review --implemented "file#symbol" --verify "where to verify") + devmap sync && devmap check.`;
    }
    if (node.status === 'idea') {
      return buildFeatureDesignPrompt(node);
    }
    if (node.status === 'planned' || node.status === 'blocked') {
      return cs
        ? `Naplánuj ${node.id} a zkontroluj kolize (devmap context ${node.id}, devmap-plan).`
        : `Plan ${node.id} and check collisions (devmap context ${node.id}, devmap-plan).`;
    }
    return `devmap context ${node.id}`;
  }

  async function copyTextToClipboard(txt, toastMsg) {
    try {
      await navigator.clipboard.writeText(txt);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = txt;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    if (toastMsg) showToast(toastMsg);
  }

  function copyAgentPrompt(node) {
    return copyTextToClipboard(buildAgentPrompt(node), t('promptCopiedToast'));
  }

  async function deleteCurrentNode(node) {
    if (!node || node.id === 'concept') return;
    if (!window.confirm(t('deleteConfirm'))) return;
    try {
      await api(`/api/node/${encodeURIComponent(node.id)}`, { method: 'DELETE' });
      state.formDirty = false;
      state.actionDirty = false;
      state.detailDirty = false;
      closeDetail(true);
      showToast(t('deletedToast'));
      await refreshAll();
    } catch (err) {
      showToast(err.message);
    }
  }

  async function openCodeSlice(ref) {
    if (!ref) return;
    const modal = $('codeSliceModal');
    try {
      const slice = await api(`/api/code-slice?ref=${encodeURIComponent(ref)}`);
      const lines = String(slice.code || '').split('\n');
      const refLoc = `${slice.file}:L${slice.startLine}-L${slice.endLine}`;
      modal.innerHTML = `
        <div class="code-modal-card">
          <div class="code-modal-head">
            <div class="detail-meta">
              <span class="badge badge-info">${escapeHtml(slice.kind)}</span>
              <strong>${escapeHtml(refLoc)}</strong>
              ${slice.truncated ? '<span class="pill">truncated 150 lines</span>' : ''}
            </div>
            <div class="btn-row">
              <button type="button" id="btnCopyCodeRef" class="btn btn-sm">${t('copyRef')}</button>
              <button type="button" id="btnCloseCodeSlice" class="btn btn-sm btn-ghost">✕</button>
            </div>
          </div>
          <div class="code-lines">
            ${lines.map((ln, idx) => `<div class="code-line"><span class="code-line-num">${slice.startLine + idx}</span><span class="code-line-src">${escapeHtml(ln)}</span></div>`).join('')}
          </div>
        </div>
      `;
      modal.classList.remove('hidden');
      $('btnCloseCodeSlice').onclick = () => modal.classList.add('hidden');
      $('btnCopyCodeRef').onclick = () => copyTextToClipboard(refLoc, t('refCopiedToast'));
    } catch (err) {
      showToast(err.message);
    }
  }

  let cmdIndex = 0;
  let cmdItems = [];

  function openCmdPalette() {
    const modal = $('cmdModal');
    const inp = $('cmdInput');
    inp.placeholder = t('cmdPlaceholder');
    inp.value = '';
    cmdIndex = 0;
    modal.classList.remove('hidden');
    renderCmdResults('');
    requestAnimationFrame(() => inp.focus());
  }

  function closeCmdPalette() {
    $('cmdModal').classList.add('hidden');
  }

  function renderCmdResults(q) {
    const query = String(q || '').trim().toLowerCase();
    const semNodes = (state.appState?.graph?.nodes || [])
      .filter((n) => !query || `${n.id} ${n.title} ${n.summary}`.toLowerCase().includes(query))
      .slice(0, 12)
      .map((n) => ({ kind: 'node', id: n.id, title: n.title, sub: `${n.type} · ${n.status} · ${n.zone}`, badge: n.type }));

    const symHits = Object.values(state.codeGraph?.symbols || {})
      .filter((s) => !query || `${s.id} ${s.name}`.toLowerCase().includes(query))
      .slice(0, 8)
      .map((s) => ({ kind: 'code', id: s.id, title: s.name, sub: `${s.file}:L${s.startLine}-${s.endLine}`, badge: s.kind }));

    cmdItems = [...semNodes, ...symHits];
    if (cmdIndex >= cmdItems.length) cmdIndex = Math.max(0, cmdItems.length - 1);

    const box = $('cmdResults');
    box.innerHTML = cmdItems
      .map(
        (it, i) => `
      <button type="button" class="cmd-item ${i === cmdIndex ? 'active' : ''}" data-idx="${i}">
        <div class="cmd-item-main">
          <strong>${escapeHtml(it.title)}</strong>
          <span class="cmd-item-sub">${escapeHtml(it.sub)}</span>
        </div>
        <span class="pill">${escapeHtml(it.badge)}</span>
      </button>`
      )
      .join('') || `<div class="list-item-sub" style="padding:10px">${t('noItems')}</div>`;

    box.querySelectorAll('.cmd-item').forEach((btn) => {
      btn.onclick = () => executeCmdItem(cmdItems[Number(btn.dataset.idx)]);
    });
  }

  function executeCmdItem(item) {
    if (!item) return;
    closeCmdPalette();
    if (item.kind === 'node') {
      selectNode(item.id);
    } else {
      openCodeSlice(item.id);
    }
  }

  async function saveCurrentEditForm() {
    if (!state.selectedId || !$('editNodeForm')) return;
    captureVisibleDrafts();
    const baseStatus = state.selectedDetail?.node?.status;
    const payload = {
      title: $('edTitle').value,
      summary: $('edSummary').value,
      zone: $('edZone').value,
      links: $('edLinks').value.split(',').map((s) => s.trim()).filter(Boolean),
      code_refs: $('edRefs').value.split(',').map((s) => s.trim()).filter(Boolean),
      body: state.draftBody
    };
    if ($('edVerifyAt')) {
      payload.verify_at = $('edVerifyAt').value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    }
    if ($('edStatus').value !== baseStatus) {
      payload.status = $('edStatus').value;
    }
    try {
      await api(`/api/node/${encodeURIComponent(state.selectedId)}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      state.formDirty = false;
      state.actionDirty = false;
      syncDirtyFlags();
      showToast(t('savedToast'));
      await refreshAll();
    } catch (err) {
      showToast(err.message);
    }
  }

  function syncAddStatusVisibility() {
    const tVal = $('addType').value;
    const isWorkType = tVal === 'feature' || tVal === 'fix';
    $('addStatusWrap')?.classList.toggle('hidden', !isWorkType);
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
    syncAddStatusVisibility();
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

  function formatPlainWithCode(str) {
    return escapeHtml(str).replace(/`([^`\n]+)`/g, '<code class="inline-code">$1</code>');
  }

  function sanitizeLinkUrl(raw) {
    const u = String(raw || '').trim();
    if (/^(javascript|data|vbscript):/i.test(u)) return null;
    if (/^(https?:\/\/|\/|\.\/|\.\.\/|#)/i.test(u)) return u;
    return null;
  }

  function getKnownNodeMap() {
    const map = new Map();
    for (const n of state.appState?.graph?.nodes || []) {
      map.set(n.id, n);
    }
    return map;
  }

  function formatInlineMarkdown(escapedText) {
    const nodeMap = getKnownNodeMap();
    const codeTokens = [];
    let s = escapedText.replace(/`([^`\n]+)`/g, (_, code) => {
      const idx = codeTokens.length;
      const rawId = code.replace(/&amp;/g, '&').trim();
      const target = rawId !== state.selectedId ? nodeMap.get(rawId) : null;
      if (target) {
        codeTokens.push(
          `<button type="button" class="md-inline-node" data-node-id="${escapeHtml(target.id)}" title="${escapeHtml(`${target.title} (${target.status})`)}"><code>${code}</code></button>`
        );
      } else {
        codeTokens.push(`<code>${code}</code>`);
      }
      return `\u0000CODE${idx}\u0000`;
    });

    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, rawHref) => {
      const unescapedHref = rawHref.replace(/&amp;/g, '&').trim();
      if (unescapedHref.startsWith('devmap:') || unescapedHref.startsWith('#')) {
        const refId = unescapedHref.replace(/^(?:devmap:|#)/, '');
        const target = nodeMap.get(refId);
        if (target) {
          return `<a href="#" class="md-node-link" data-node-id="${escapeHtml(target.id)}" title="${escapeHtml(`${target.title} (${target.status})`)}">${label}</a>`;
        }
      }
      const safe = sanitizeLinkUrl(unescapedHref);
      if (!safe) return label;
      return `<a href="${escapeHtml(safe)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
    });
    s = s.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/__([^_\n]+)__/g, '<strong>$1</strong>');
    s = s.replace(/~~([^~\n]+)~~/g, '<del>$1</del>');
    s = s.replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,!?:;]|$)/g, '$1<em>$2</em>');
    s = s.replace(/\u0000CODE(\d+)\u0000/g, (_, i) => codeTokens[Number(i)]);
    return s;
  }

  function renderMarkdown(mdText) {
    const lines = String(mdText || '').replace(/\r\n/g, '\n').split('\n');
    const out = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      // Fenced code block
      const fenceMatch = line.match(/^\s*```([A-Za-z0-9_-]*)\s*$/);
      if (fenceMatch) {
        const codeLines = [];
        i++;
        while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) {
          codeLines.push(escapeHtml(lines[i]));
          i++;
        }
        i++;
        out.push(`<pre class="md-pre"><code>${codeLines.join('\n')}</code></pre>`);
        continue;
      }

      if (!line.trim()) {
        i++;
        continue;
      }

      // Horizontal rule
      if (/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
        out.push('<hr />');
        i++;
        continue;
      }

      // Heading
      const hMatch = line.match(/^\s*(#{1,4})\s+(.*)$/);
      if (hMatch) {
        const lvl = hMatch[1].length;
        out.push(`<h${lvl}>${formatInlineMarkdown(escapeHtml(hMatch[2]))}</h${lvl}>`);
        i++;
        continue;
      }

      // Markdown table
      if (line.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])) {
        const splitRow = (r) =>
          r.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => formatInlineMarkdown(escapeHtml(c.trim())));
        const headers = splitRow(line);
        i += 2;
        const bodyRows = [];
        while (i < lines.length && lines[i].includes('|') && lines[i].trim() !== '') {
          bodyRows.push(splitRow(lines[i]));
          i++;
        }
        out.push(
          `<div class="md-table-wrap"><table class="md-table"><thead><tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead>` +
            `<tbody>${bodyRows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
        );
        continue;
      }

      // Blockquote
      if (/^\s*>\s?/.test(line)) {
        const bq = [];
        while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
          bq.push(formatInlineMarkdown(escapeHtml(lines[i].replace(/^\s*>\s?/, ''))));
          i++;
        }
        out.push(`<blockquote>${bq.join('<br />')}</blockquote>`);
        continue;
      }

      // Unordered / task list
      if (/^\s*[-*]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
          const rawItem = lines[i].replace(/^\s*[-*]\s+/, '');
          const taskM = rawItem.match(/^\[( |x|X)\]\s+(.*)$/);
          if (taskM) {
            const checked = taskM[1].toLowerCase() === 'x';
            items.push(
              `<li class="md-task ${checked ? 'checked' : ''}"><label><input type="checkbox" class="md-check" data-line-index="${i}" ${checked ? 'checked' : ''} /><span>${formatInlineMarkdown(escapeHtml(taskM[2]))}</span></label></li>`
            );
          } else {
            items.push(`<li>${formatInlineMarkdown(escapeHtml(rawItem))}</li>`);
          }
          i++;
        }
        out.push(`<ul>${items.join('')}</ul>`);
        continue;
      }

      // Ordered list
      if (/^\s*\d+\.\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          const rawItem = lines[i].replace(/^\s*\d+\.\s+/, '');
          items.push(`<li>${formatInlineMarkdown(escapeHtml(rawItem))}</li>`);
          i++;
        }
        out.push(`<ol>${items.join('')}</ol>`);
        continue;
      }

      // Paragraph
      const pLines = [];
      while (
        i < lines.length &&
        lines[i].trim() !== '' &&
        !/^\s*(?:```|#{1,4}\s+|>\s?|[-*]\s+|\d+\.\s+|(?:-{3,}|\*{3,}|_{3,})\s*$)/.test(lines[i])
      ) {
        pLines.push(formatInlineMarkdown(escapeHtml(lines[i])));
        i++;
      }
      out.push(`<p>${pLines.join('<br />')}</p>`);
    }

    return out.join('\n');
  }

  function markdownToPlainText(mdText) {
    return String(mdText || '')
      .replace(/\r\n/g, '\n')
      .replace(/```[A-Za-z0-9_-]*\n?/g, '')
      .replace(/^\s{0,3}#{1,6}\s+/gm, '')
      .replace(/^\s*>\s?/gm, '')
      .replace(/^\s*[-*]\s+\[(x|X)\]\s+/gm, '[x] ')
      .replace(/^\s*[-*]\s+\[\s\]\s+/gm, '[ ] ')
      .replace(/^\s*[-*]\s+/gm, '• ')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/__([^_]+)__/g, '$1')
      .replace(/~~([^~]+)~~/g, '$1')
      .replace(/(^|\s)\*([^*\n]+)\*(?=\s|$|[.,!?;:])/g, '$1$2')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  async function copyPlainText(mdText) {
    const plain = markdownToPlainText(mdText);
    try {
      await navigator.clipboard.writeText(plain);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = plain;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    showToast(t('copiedToast'));
  }

  function wireMarkdownNodeLinks(container) {
    container.querySelectorAll('.md-node-link, .md-inline-node').forEach((el) => {
      el.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const targetId = el.dataset.nodeId;
        if (targetId) selectNode(targetId);
      });
    });
  }

  function wireMarkdownCheckboxes(container, node) {
    container.querySelectorAll('.md-check').forEach((chk) => {
      chk.addEventListener('change', async () => {
        const idx = Number(chk.dataset.lineIndex);
        const lines = String(state.draftBody || node.body || '').replace(/\r\n/g, '\n').split('\n');
        if (idx >= 0 && idx < lines.length) {
          lines[idx] = chk.checked
            ? lines[idx].replace(/^(\s*[-*]\s+)\[ \]/, '$1[x]')
            : lines[idx].replace(/^(\s*[-*]\s+)\[[xX]\]/, '$1[ ]');
          state.draftBody = lines.join('\n');
          try {
            await api(`/api/node/${encodeURIComponent(node.id)}`, {
              method: 'PUT',
              body: JSON.stringify({ body: state.draftBody })
            });
            showToast(t('savedToast'));
            await refreshAll();
          } catch (err) {
            showToast(err.message);
          }
        }
      });
    });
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

  $('docModal').addEventListener('click', (ev) => {
    if (ev.target === $('docModal')) {
      closeFullscreenDoc();
    }
  });
  $('cmdModal').addEventListener('click', (ev) => {
    if (ev.target === $('cmdModal')) closeCmdPalette();
  });
  $('codeSliceModal').addEventListener('click', (ev) => {
    if (ev.target === $('codeSliceModal')) $('codeSliceModal').classList.add('hidden');
  });

  $('btnCmdPalette').onclick = () => openCmdPalette();
  $('cmdInput').addEventListener('input', (ev) => {
    cmdIndex = 0;
    renderCmdResults(ev.target.value);
  });
  $('cmdInput').addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowDown') {
      ev.preventDefault();
      if (cmdItems.length) {
        cmdIndex = (cmdIndex + 1) % cmdItems.length;
        renderCmdResults($('cmdInput').value);
      }
    } else if (ev.key === 'ArrowUp') {
      ev.preventDefault();
      if (cmdItems.length) {
        cmdIndex = (cmdIndex - 1 + cmdItems.length) % cmdItems.length;
        renderCmdResults($('cmdInput').value);
      }
    } else if (ev.key === 'Enter') {
      ev.preventDefault();
      executeCmdItem(cmdItems[cmdIndex]);
    }
  });

  window.addEventListener('keydown', (ev) => {
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') {
      ev.preventDefault();
      if ($('cmdModal').classList.contains('hidden')) openCmdPalette();
      else closeCmdPalette();
      return;
    }

    if (ev.key === 'Escape') {
      if (!$('cmdModal').classList.contains('hidden')) closeCmdPalette();
      else if (!$('codeSliceModal').classList.contains('hidden')) $('codeSliceModal').classList.add('hidden');
      else if (!$('addModal').classList.contains('hidden')) $('addModal').classList.add('hidden');
      else if (state.fullscreenOpen) closeFullscreenDoc();
      else if (!$('progressPopover').classList.contains('hidden')) {
        $('progressPopover').classList.add('hidden');
        $('progressTrigger')?.setAttribute('aria-expanded', 'false');
      }
      else closeDetail();
      return;
    }

    const activeTag = document.activeElement?.tagName;
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') return;
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;

    const k = ev.key.toLowerCase();
    if (k === 'f') {
      fitToView();
    } else if (k === 'n') {
      openAddModal();
    } else if (k === 'e' && state.selectedDetail) {
      captureVisibleDrafts();
      state.docMode = state.docMode === 'read' ? 'edit' : 'read';
      if (state.fullscreenOpen) renderFullscreenDoc();
      else renderDetailPanel(state.selectedDetail);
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
    const isNowHidden = $('progressPopover').classList.toggle('hidden');
    $('progressTrigger').setAttribute('aria-expanded', String(!isNowHidden));
  };
  document.addEventListener('click', (ev) => {
    if (!ev.target.closest('.progress-anchor')) {
      $('progressPopover').classList.add('hidden');
      $('progressTrigger')?.setAttribute('aria-expanded', 'false');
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
    if (state.selectedDetail) captureVisibleDrafts();
    state.lang = state.lang === 'en' ? 'cs' : 'en';
    const langKey = `devmap.lang.${state.appState?.project?.name || 'default'}`;
    localStorage.setItem(langKey, state.lang);
    applyI18n();
    renderHeader();
    renderCanvas();
    if (state.selectedDetail) renderDetailPanel(state.selectedDetail);
    if (state.fullscreenOpen) renderFullscreenDoc();
  };
  $('btnTheme').onclick = () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('devmap.theme', state.theme);
    applyThemeAndPanels();
  };

  $('btnAddNode').onclick = () => openAddModal();
  $('addType').onchange = () => syncAddStatusVisibility();
  $('btnCloseModal').onclick = () => $('addModal').classList.add('hidden');
  $('btnCancelModal').onclick = () => $('addModal').classList.add('hidden');

  $('addNodeForm').onsubmit = async (ev) => {
    ev.preventDefault();
    const nodeType = $('addType').value;
    const payload = {
      type: nodeType,
      id: $('addId').value.trim() || undefined,
      title: $('addTitle').value.trim(),
      summary: $('addSummary').value.trim(),
      zone: $('addZone').value,
      links: $('addLinks').value.split(',').map((s) => s.trim()).filter(Boolean),
      code_refs: $('addRefs').value.split(',').map((s) => s.trim()).filter(Boolean),
      body: $('addBody').value
    };
    if (nodeType === 'feature' || nodeType === 'fix') {
      payload.status = $('addStatus').value;
    }
    try {
      const res = await api('/api/node', { method: 'POST', body: JSON.stringify(payload) });
      $('addModal').classList.add('hidden');
      showToast(t('savedToast'));
      await refreshAll();
      if (res.node?.id) await selectNode(res.node.id);
    } catch (err) {
      showToast(err.message);
    }
  };

  $('btnRescan').onclick = async () => {
    try {
      await api('/api/rescan', { method: 'POST', body: JSON.stringify({ full: false }) });
      showToast(t('rescannedToast'));
      await refreshAll();
    } catch (err) {
      showToast(err.message);
    }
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
