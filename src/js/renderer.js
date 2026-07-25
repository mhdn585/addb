(() => {
  'use strict';

  /* ==========================================================================
     Gestor DB — renderer.js
     Controlador del proceso de renderizado: vistas, sidebar de tablas,
     visor de registros, seleccion de fila, menu de opciones, glow lateral
     y constructor de tablas con flujo secuencial guiado por teclado.
     ========================================================================== */

  /* ================= ESTADO ================= */

  const STATE = {
    currentDb: null,
    currentTable: null,
    columns: [],
    rows: [],
    tables: [],
    selectedRowId: null
  };

  const TYPES_UI = {
    INTEGER: 'Entero',
    REAL: 'Flotante',
    TEXT: 'Cadena',
    BOOLEAN: 'Booleano',
    LIBRE: 'Libre'
  };

  const TYPE_KEYS = Object.keys(TYPES_UI);

  /* Expresion regular comun para identificadores de tabla y columna. */
  const IDENT_RE = /^[a-zA-Z_][a-zA-Z0-9_]*$/;

  /* Check que sustituye al numero en los puntos del riel de progreso
     cuando un paso del asistente queda completado. */
  const STEP_CHECK_SVG =
    '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">' +
    '<path d="M2 6.5L4.8 9L10 3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';

  /* Estado del constructor de tablas.
     step  : paso activo del asistente ('name' | 'count' | 'cols')
     rows  : referencias vivas a los nodos de cada fila de columna
     openRow : fila cuyo dropdown de tipos esta abierto (o null) */
  const builder = {
    step: 'name',
    rows: [],
    totalCols: 0,
    openRow: null
  };

  const BUILDER_STEPS = ['name', 'count', 'cols'];

  const BUILDER_STEP_LABELS = {
    name: 'Nombre de la tabla',
    count: 'Cantidad de columnas',
    cols: 'Esquema de columnas'
  };

  const $ = (id) => document.getElementById(id);
  const views = ['viewHome', 'viewDb'];
  const panes = ['dbPaneTable', 'dbPaneEmpty', 'dbPaneBuilder'];

  /* ================= UTILIDADES ================= */

  function showView(name) {
    views.forEach(v => $(v).classList.toggle('hidden', v !== name));
  }

  function showPane(name) {
    panes.forEach(p => $(p).classList.toggle('hidden', p !== name));
  }

  function fmtBytes(n) {
    if (n < 1024) return n + ' B';
    if (n < 1048576) return (n / 1024).toFixed(1) + ' KB';
    return (n / 1048576).toFixed(1) + ' MB';
  }

  function fmtDate(d) {
    try { return new Date(d).toLocaleString(); } catch (e) { return ''; }
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  let toastTimer = null;
  function toast(msg, type = 'info') {
    const t = $('toast');
    t.textContent = msg;
    t.classList.remove('hidden', 'error', 'success', 'info');
    t.classList.add(type);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.add('hidden'), 3200);
  }

  function setBreadcrumb(parts) {
    $('breadcrumb').innerHTML = parts.map((p, i) => {
      const sep = i > 0 ? '<span class="sep">/</span>' : '';
      return sep + '<span>' + escapeHtml(p) + '</span>';
    }).join('');
  }

  function openModal(title, bodyHtml, actions) {
    $('modalTitle').textContent = title;
    $('modalBody').innerHTML = bodyHtml;
    const ac = $('modalActions');
    ac.innerHTML = '';
    actions.forEach(a => {
      const b = document.createElement('button');
      b.className = 'btn ' + (a.class || '');
      b.textContent = a.label;
      b.addEventListener('click', () => { if (a.onClick) a.onClick(b); });
      ac.appendChild(b);
    });
    $('modal').classList.remove('hidden');
  }

  function closeModal() {
    $('modal').classList.add('hidden');
    $('modalBody').innerHTML = '';
    $('modalActions').innerHTML = '';
  }

  async function handleErr(err, prefix) {
    const msg = (err && err.message) ? err.message : String(err);
    toast((prefix ? prefix + ': ' : '') + msg, 'error');
    console.error(msg);
  }

  function clientValidate(value, type) {
    if (type === 'LIBRE') return { ok: true };
    if (value === '' || value === null || value === undefined) return { ok: true };
    if (type === 'INTEGER') {
      if (!/^-?\d+$/.test(value.trim())) return { ok: false, error: 'Debe ser un entero.' };
    } else if (type === 'REAL') {
      if (!/^-?\d+(\.\d+)?$/.test(value.trim())) return { ok: false, error: 'Debe ser un flotante.' };
    } else if (type === 'BOOLEAN') {
      const v = value.trim().toLowerCase();
      if (!['true', 'false', '1', '0', 'verdadero', 'falso'].includes(v)) {
        return { ok: false, error: 'Debe ser true o false.' };
      }
    }
    return { ok: true };
  }

  /* ================= BARRA DE ESTADO ================= */

  function updateStatusDb(name) {
    const el = $('statusDb');
    if (name) {
      el.textContent = name;
      el.classList.add('has-db');
    } else {
      el.textContent = 'Sin base de datos abierta';
      el.classList.remove('has-db');
    }
  }

  function updateStatusTable(tableName, rowCount) {
    $('statusTable').textContent = tableName ? tableName : '';
    if (!tableName) {
      $('statusRows').textContent = '';
      return;
    }
    updateStatusSelection(rowCount);
  }

  /* Refleja la seleccion de fila en la barra de estado. */
  function updateStatusSelection(rowCount) {
    const total = (rowCount != null) ? rowCount : STATE.rows.length;
    let txt = total + ' filas';
    if (STATE.selectedRowId != null) txt += ' · registro #' + STATE.selectedRowId;
    $('statusRows').textContent = txt;
  }

  /* ================= HOME ================= */

  async function renderHome() {
    STATE.currentDb = null;
    STATE.currentTable = null;
    STATE.tables = [];
    STATE.selectedRowId = null;
    setBreadcrumb(['Inicio']);
    showView('viewHome');
    $('btnNewTableTop').classList.add('hidden');
    updateStatusDb(null);
    updateStatusTable(null, 0);

    const list = $('dbList');
    list.innerHTML = '<p class="muted">Cargando...</p>';
    try {
      const dbs = await window.api.db.list();
      if (dbs.length === 0) {
        list.innerHTML = '<div class="empty-state">No hay bases de datos. Crea una con el boton superior.</div>';
        return;
      }
      list.innerHTML = '';
      dbs.forEach(db => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML =
          '<div class="card-title">' + escapeHtml(db.name) + '</div>' +
          '<div class="card-meta">' + fmtBytes(db.size) + ' - ' + fmtDate(db.mtime) + '</div>' +
          '<div class="card-actions">' +
          '<button class="btn primary btn-open">Abrir</button>' +
          '<button class="btn danger btn-delete">Eliminar</button>' +
          '</div>';
        card.querySelector('.btn-open').addEventListener('click', () => openDb(db.name));
        card.querySelector('.btn-delete').addEventListener('click', (e) => {
          e.stopPropagation();
          confirmDeleteDb(db.name);
        });
        list.appendChild(card);
      });
    } catch (err) {
      handleErr(err, 'Error al listar bases de datos');
      list.innerHTML = '';
    }
  }

  function confirmDeleteDb(name) {
    openModal('Eliminar base de datos',
      '<p>Seguro que deseas eliminar <b>' + escapeHtml(name) + '</b>? Esta accion no se puede deshacer.</p>',
      [
        { label: 'Cancelar', class: 'ghost', onClick: closeModal },
        {
          label: 'Eliminar', class: 'danger', onClick: async () => {
            try {
              await window.api.db.remove(name);
              closeModal();
              toast('Base de datos eliminada.', 'success');
              renderHome();
            } catch (err) { handleErr(err, 'No se pudo eliminar'); }
          }
        }
      ]);
  }

  function promptNewDb() {
    openModal('Nueva base de datos',
      '<div class="form-field"><label>Nombre</label><input type="text" id="newDbName" placeholder="mi_negocio" /></div>',
      [
        { label: 'Cancelar', class: 'ghost', onClick: closeModal },
        {
          label: 'Crear', class: 'primary', onClick: async (btn) => {
            const name = $('newDbName').value.trim();
            if (!name) return;
            btn.disabled = true;
            try {
              await window.api.db.create(name);
              closeModal();
              toast('Base de datos creada.', 'success');
              renderHome();
            } catch (err) {
              btn.disabled = false;
              handleErr(err, 'No se pudo crear');
            }
          }
        }
      ]);
    setTimeout(() => $('newDbName').focus(), 50);
  }

  /* ================= VISTA DB (SIDEBAR + MAIN) ================= */

  async function openDb(name) {
    STATE.currentDb = name;
    STATE.currentTable = null;
    STATE.selectedRowId = null;
    setBreadcrumb(['Inicio', name]);
    showView('viewDb');
    $('sidebarDbName').textContent = name;
    $('btnNewTableTop').classList.remove('hidden');
    updateStatusDb(name);

    // Estado de carga inmediato en el area principal
    showPane('dbPaneTable');
    $('tableTitle').textContent = '';
    $('tableMeta').textContent = 'cargando...';
    $('dataTableHead').innerHTML = '';
    $('dataTableBody').innerHTML = '<tr><td class="muted">Cargando...</td></tr>';

    await refreshTables();
  }

  async function refreshTables(preferredTable) {
    const list = $('tableListSidebar');
    list.innerHTML = '<p class="muted sidebar-loading">Cargando...</p>';
    try {
      const tables = await window.api.table.list(STATE.currentDb);
      STATE.tables = tables;
      renderSidebar(tables);

      let target = null;
      if (preferredTable && tables.some(t => t.name === preferredTable)) {
        target = preferredTable;
      } else if (STATE.currentTable && tables.some(t => t.name === STATE.currentTable)) {
        target = STATE.currentTable;
      } else if (tables.length > 0) {
        target = tables[0].name;
      }

      if (target) {
        await openTable(target);
      } else {
        showEmptyPane();
      }
    } catch (err) {
      handleErr(err, 'Error al abrir la base de datos');
      list.innerHTML = '';
      showEmptyPane();
    }
  }

  async function refreshSidebar() {
    try {
      const tables = await window.api.table.list(STATE.currentDb);
      STATE.tables = tables;
      renderSidebar(tables);
    } catch (err) { /* el sidebar se refrescara en la proxima apertura */ }
  }

  function renderSidebar(tables) {
    const list = $('tableListSidebar');
    $('tableCount').textContent = String(tables.length);
    list.innerHTML = '';
    if (tables.length === 0) {
      list.innerHTML = '<p class="muted sidebar-loading">Sin tablas</p>';
      positionGlow();
      return;
    }
    tables.forEach(t => {
      const item = document.createElement('div');
      item.className = 'table-nav-item';
      item.dataset.table = t.name;
      if (t.name === STATE.currentTable) item.classList.add('active');

      const nameEl = document.createElement('div');
      nameEl.className = 'table-nav-name';
      nameEl.textContent = t.name;

      const metaEl = document.createElement('div');
      metaEl.className = 'table-nav-meta';
      metaEl.textContent = t.columns.length + ' cols · ' + t.rowCount + ' regs';

      const delBtn = document.createElement('button');
      delBtn.className = 'table-nav-del';
      delBtn.textContent = '\u00D7';
      delBtn.title = 'Eliminar tabla';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        confirmDropTable(t.name);
      });

      item.appendChild(nameEl);
      item.appendChild(metaEl);
      item.appendChild(delBtn);
      item.addEventListener('click', () => openTable(t.name));
      list.appendChild(item);
    });
    positionGlow();
  }

  function markActiveSidebar(tableName) {
    document.querySelectorAll('.table-nav-item').forEach(el => {
      el.classList.toggle('active', el.dataset.table === tableName);
    });
    const active = document.querySelector('.table-nav-item.active');
    if (active) active.scrollIntoView({ block: 'nearest' });
    positionGlow();
  }

  function showEmptyPane() {
    STATE.currentTable = null;
    STATE.columns = [];
    STATE.rows = [];
    STATE.selectedRowId = null;
    setBreadcrumb(['Inicio', STATE.currentDb]);
    showPane('dbPaneEmpty');
    markActiveSidebar(null);
    updateStatusTable(null, 0);
    syncTableMenu();
  }

  function confirmDropTable(tableName) {
    openModal('Eliminar tabla',
      '<p>Seguro que deseas eliminar la tabla <b>' + escapeHtml(tableName) + '</b> y todos sus registros?</p>',
      [
        { label: 'Cancelar', class: 'ghost', onClick: closeModal },
        {
          label: 'Eliminar', class: 'danger', onClick: async () => {
            try {
              await window.api.table.drop(STATE.currentDb, tableName);
              closeModal();
              toast('Tabla eliminada.', 'success');
              await refreshTables();
            } catch (err) { handleErr(err, 'No se pudo eliminar'); }
          }
        }
      ]);
  }

  /* ================= GLOW DEL SIDEBAR =================
     El indicador de la tabla activa (.sidebar-glow) es un elemento absoluto
     montado sobre la divisoria con el visor: no ocupa espacio en el layout y
     su sombra se proyecta por encima del contenido del visor. Aqui se fija su
     posicion y altura segun el item activo, recortandolo al area visible del
     listado para que nunca invada la cabecera del sidebar ni quede colgando
     cuando el item sale del viewport con el scroll. */

  function positionGlow() {
    const glow = $('sidebarGlow');
    const sidebar = $('sidebar');
    if (!glow || !sidebar) return;
    const section = sidebar.querySelector('.sidebar-section');
    const active = sidebar.querySelector('.table-nav-item.active');
    if (!active || !section) {
      glow.classList.remove('visible');
      return;
    }
    const itemRect = active.getBoundingClientRect();
    const sectionRect = section.getBoundingClientRect();
    const sidebarRect = sidebar.getBoundingClientRect();
    const top = Math.max(itemRect.top, sectionRect.top);
    const bottom = Math.min(itemRect.bottom, sectionRect.bottom);
    if (bottom - top < 2) {
      glow.classList.remove('visible');
      return;
    }
    glow.style.top = (top - sidebarRect.top) + 'px';
    glow.style.height = (bottom - top) + 'px';
    glow.classList.add('visible');
  }

  /* ==========================================================================
     CONSTRUCTOR DE TABLA — FLUJO SECUENCIAL GUIADO POR TECLADO
     Pasos: 1 nombre de tabla > 2 cantidad de columnas > 3 esquema.
     Cada Enter avanza al siguiente campo; el tipo de cada columna se elige
     en un dropdown desplegable navegable con flechas, Enter o mouse.
     Al completar la ultima columna el foco pasa al boton "Crear tabla".
     ========================================================================== */

  function showBuilder() {
    setBreadcrumb(['Inicio', STATE.currentDb, 'Nueva tabla']);
    showPane('dbPaneBuilder');
    updateStatusTable(null, 0);

    // Reset completo del asistente
    builder.rows = [];
    builder.totalCols = 0;
    builder.openRow = null;
    $('tableName').value = '';
    $('colCount').value = '3';
    $('colsContainer').innerHTML = '';
    $('colProgress').textContent = '0 / 0';
    $('colProgress').classList.remove('complete');

    setBuilderStep('name');
    setTimeout(() => $('tableName').focus(), 60);
  }

  function cancelBuilder() {
    closeAllDropdowns();
    if (STATE.currentTable) {
      openTable(STATE.currentTable);
    } else {
      showEmptyPane();
    }
  }

  /* ---------- Maquina de estados de pasos ---------- */

  function setBuilderStep(step) {
    builder.step = step;
    const idx = BUILDER_STEPS.indexOf(step);

    // Riel de progreso: activo / completado (el numero se vuelve check)
    document.querySelectorAll('#builderSteps .builder-step').forEach(el => {
      const s = BUILDER_STEPS.indexOf(el.dataset.step);
      el.classList.toggle('is-active', s === idx);
      el.classList.toggle('is-done', s < idx);
      el.querySelector('.builder-step-dot').innerHTML = (s < idx) ? STEP_CHECK_SVG : String(s + 1);
    });

    // Tarjetas de paso: la activa se enciende, las futuras se bloquean,
    // las anteriores quedan en solo lectura (clic para reeditar)
    document.querySelectorAll('#dbPaneBuilder .builder-field').forEach(el => {
      const s = BUILDER_STEPS.indexOf(el.dataset.step);
      el.classList.toggle('is-active', s === idx);
      el.classList.toggle('is-locked', s > idx);
      el.classList.toggle('is-done', s < idx);
    });

    $('tableName').disabled = false;
    $('tableName').readOnly = idx > 0;
    $('colCount').disabled = idx < 1;
    $('colCount').readOnly = idx > 1;

    closeAllDropdowns();
    syncColInputs();

    const label = BUILDER_STEP_LABELS[step];
    $('builderMeta').textContent = 'Paso ' + (idx + 1) + ' de 3 · ' + label;
    $('builderLive').textContent = 'Paso ' + (idx + 1) + ' de 3: ' + label;
  }

  /* Reediciones: al hacer foco en un campo de un paso ya superado,
     el asistente retrocede a ese paso. */
  function onTableNameFocus() {
    if ($('dbPaneBuilder').classList.contains('hidden')) return;
    if (builder.step !== 'name') setBuilderStep('name');
  }

  function onColCountFocus() {
    if ($('dbPaneBuilder').classList.contains('hidden')) return;
    if (builder.step !== 'count') setBuilderStep('count');
  }

  function onTableNameKeydown(e) {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const name = $('tableName').value.trim();
    if (!name || !IDENT_RE.test(name)) {
      toast('Nombre de tabla invalido. Debe iniciar con letra o _ y contener solo letras, numeros o guion bajo.', 'error');
      $('tableName').select();
      return;
    }
    $('tableName').value = name;
    setBuilderStep('count');
    $('colCount').focus();
    $('colCount').select();
  }

  function onColCountKeydown(e) {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const n = parseInt($('colCount').value, 10);
    if (isNaN(n) || n < 1) {
      toast('Cantidad invalida. Debe ser al menos 1 columna.', 'error');
      $('colCount').select();
      return;
    }
    if (n > 100) {
      toast('Maximo 100 columnas.', 'error');
      $('colCount').select();
      return;
    }
    $('colCount').value = String(n);
    setBuilderStep('cols');
    generateCols(n);
  }

  /* ---------- Generacion de filas de columna ---------- */

  function generateCols(count) {
    closeAllDropdowns();
    builder.openRow = null;
    const container = $('colsContainer');

    if (builder.rows.length === count) {
      // Misma cantidad: se conserva el avance y se retoma por la primera incompleta
      builder.totalCols = count;
      updateColProgress();
      resumeColsFlow();
      return;
    }

    container.innerHTML = '';
    builder.rows = [];
    builder.totalCols = count;
    for (let i = 0; i < count; i++) {
      container.appendChild(buildColRow(i));
    }
    updateColProgress();
    resumeColsFlow();
  }

  /* Retoma el flujo por la primera columna sin completar; si el esquema
     ya esta completo, el foco pasa directamente al boton de crear. */
  function resumeColsFlow() {
    const idx = builder.rows.findIndex(r => r.root.dataset.state !== 'done');
    if (idx >= 0) {
      focusColName(idx);
    } else {
      syncColInputs();
      $('builderLive').textContent = 'Esquema completo. Presiona Enter para crear la tabla.';
      $('btnCreateTable').focus();
    }
  }

  /* Clona la plantilla #tplColRow, llena el listbox de tipos desde TYPES_UI
     y cablea el teclado y el mouse de la fila. */
  function buildColRow(index) {
    const root = $('tplColRow').content.firstElementChild.cloneNode(true);
    root.dataset.state = 'pending';
    root.dataset.index = String(index);
    root.style.animationDelay = (index * 35) + 'ms';

    root.querySelector('.col-index').textContent = '#' + (index + 1);

    const nameInput = root.querySelector('.col-name');
    nameInput.setAttribute('aria-label', 'Nombre de la columna ' + (index + 1));
    nameInput.disabled = true;

    const dropdown = root.querySelector('.type-dropdown');
    const trigger = root.querySelector('.type-dropdown-trigger');
    const list = root.querySelector('.type-dropdown-list');
    trigger.setAttribute('aria-label', 'Tipo de dato de la columna ' + (index + 1));
    trigger.disabled = true;

    TYPE_KEYS.forEach((key, ti) => {
      const li = document.createElement('li');
      li.className = 'type-dropdown-item';
      li.setAttribute('role', 'option');
      li.id = 'colType-' + index + '-' + ti;
      li.dataset.type = key;
      li.setAttribute('aria-selected', key === dropdown.dataset.type ? 'true' : 'false');
      li.innerHTML =
        '<span class="type-opt-key">' + key + '</span>' +
        '<span class="type-opt-label">' + escapeHtml(TYPES_UI[key]) + '</span>';
      li.addEventListener('mouseenter', () => setDropdownActive(row, ti));
      li.addEventListener('click', () => chooseType(row, key));
      list.appendChild(li);
    });

    const row = {
      root,
      nameInput,
      dropdown,
      trigger,
      valueEl: root.querySelector('.type-dropdown-value'),
      list,
      activeIndex: 0,
      wasDone: false
    };
    builder.rows.push(row);

    nameInput.addEventListener('keydown', (e) => onColNameKeydown(e, row));
    nameInput.addEventListener('focus', () => onColNameFocus(row));
    trigger.addEventListener('click', () => toggleDropdown(row));
    trigger.addEventListener('keydown', (e) => onTriggerKeydown(e, row));

    setDropdownValue(row, dropdown.dataset.type);
    return root;
  }

  function rowIndex(row) {
    return builder.rows.indexOf(row);
  }

  /* Habilita / deshabilita los controles de cada fila segun el paso del
     asistente y el estado de la propia fila:
     - pending : nombre habilitado, dropdown bloqueado
     - naming  : nombre habilitado, dropdown bloqueado
     - choosing: ambos habilitados (foco en el dropdown)
     - done    : nombre en solo lectura (clic para reeditar), dropdown habilitado */
  function syncColInputs() {
    const inColsStep = builder.step === 'cols';
    builder.rows.forEach(row => {
      const st = row.root.dataset.state;
      if (!inColsStep) {
        row.nameInput.disabled = true;
        row.nameInput.readOnly = false;
        row.trigger.disabled = true;
        return;
      }
      if (st === 'done') {
        row.nameInput.disabled = false;
        row.nameInput.readOnly = true;
        row.trigger.disabled = false;
      } else if (st === 'choosing') {
        row.nameInput.disabled = false;
        row.nameInput.readOnly = false;
        row.trigger.disabled = false;
      } else {
        row.nameInput.disabled = false;
        row.nameInput.readOnly = false;
        row.trigger.disabled = true;
      }
    });
  }

  function focusColName(idx) {
    const row = builder.rows[idx];
    if (!row) return;
    if (row.root.dataset.state === 'pending') row.root.dataset.state = 'naming';
    syncColInputs();
    row.root.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    row.nameInput.focus();
    row.nameInput.select();
  }

  function onColNameFocus(row) {
    const st = row.root.dataset.state;
    if (st === 'done' || st === 'pending') {
      row.root.dataset.state = 'naming';
      syncColInputs();
    }
  }

  /* Enter sobre el nombre: valida y despliega la lista de tipos.
     ArrowDown con nombre valido tambien la despliega. */
  function onColNameKeydown(e, row) {
    if (e.key === 'ArrowDown' && row.nameInput.value.trim()) {
      e.preventDefault();
      if (validateColName(row)) openDropdown(row);
      return;
    }
    if (e.key !== 'Enter') return;
    e.preventDefault();
    if (!validateColName(row)) return;
    openDropdown(row);
  }

  function validateColName(row) {
    const name = row.nameInput.value.trim();
    const n = rowIndex(row) + 1;
    if (!name || !IDENT_RE.test(name)) {
      toast('Nombre de columna invalido en #' + n + '. Debe iniciar con letra o _ y contener solo letras, numeros o guion bajo.', 'error');
      row.nameInput.focus();
      row.nameInput.select();
      return false;
    }
    const dup = builder.rows.some(r => r !== row && r.nameInput.value.trim().toLowerCase() === name.toLowerCase());
    if (dup) {
      toast('Columna duplicada: "' + name + '".', 'error');
      row.nameInput.focus();
      row.nameInput.select();
      return false;
    }
    row.nameInput.value = name;
    return true;
  }

  /* ---------- Dropdown de tipos de dato ---------- */

  function openDropdown(row) {
    closeAllDropdowns();
    row.wasDone = row.root.dataset.state === 'done';
    row.root.dataset.state = 'choosing';
    syncColInputs();

    row.dropdown.classList.add('open');
    row.trigger.setAttribute('aria-expanded', 'true');

    // Si la fila queda cerca del borde inferior del lienzo, la lista
    // se despliega hacia arriba para no quedar recortada
    const scroller = document.querySelector('.builder-scroll');
    const rect = row.dropdown.getBoundingClientRect();
    const scrollerRect = scroller.getBoundingClientRect();
    row.dropdown.classList.toggle('open-up', (scrollerRect.bottom - rect.bottom) < 230);

    const current = TYPE_KEYS.indexOf(row.dropdown.dataset.type);
    setDropdownActive(row, current >= 0 ? current : 0);
    row.trigger.focus();
    builder.openRow = row;

    $('builderLive').textContent =
      'Elije el tipo de dato para la columna ' + row.nameInput.value.trim() +
      '. Usa las flechas y Enter, o el mouse.';
  }

  function closeDropdown(row) {
    row.dropdown.classList.remove('open', 'open-up');
    row.trigger.setAttribute('aria-expanded', 'false');
    row.trigger.removeAttribute('aria-activedescendant');
    if (builder.openRow === row) builder.openRow = null;
  }

  function closeAllDropdowns() {
    builder.rows.forEach(r => {
      if (r.dropdown.classList.contains('open')) closeDropdown(r);
    });
  }

  /* Cierra la lista y devuelve el foco segun corresponda: al trigger si la
     columna ya estaba completa, al nombre si estaba en edicion. */
  function dismissDropdown(row, refocus) {
    closeDropdown(row);
    if (row.wasDone) {
      row.root.dataset.state = 'done';
      syncColInputs();
      if (refocus) row.trigger.focus();
    } else {
      row.root.dataset.state = 'naming';
      syncColInputs();
      if (refocus) row.nameInput.focus();
    }
  }

  function toggleDropdown(row) {
    if (row.dropdown.classList.contains('open')) {
      dismissDropdown(row, true);
      return;
    }
    if (!validateColName(row)) return;
    openDropdown(row);
  }

  function setDropdownActive(row, idx) {
    const items = row.list.querySelectorAll('.type-dropdown-item');
    if (items.length === 0) return;
    if (idx < 0) idx = items.length - 1;
    if (idx >= items.length) idx = 0;
    row.activeIndex = idx;
    items.forEach((li, i) => li.classList.toggle('active', i === idx));
    row.trigger.setAttribute('aria-activedescendant', items[idx].id);
    items[idx].scrollIntoView({ block: 'nearest' });
  }

  function setDropdownValue(row, type) {
    row.valueEl.innerHTML =
      '<span class="type-key">' + type + '</span>' +
      '<span class="type-sep">·</span>' +
      '<span class="type-label">' + escapeHtml(TYPES_UI[type] || type) + '</span>';
  }

  function chooseType(row, type) {
    row.dropdown.dataset.type = type;
    setDropdownValue(row, type);
    row.list.querySelectorAll('.type-dropdown-item').forEach(li => {
      li.setAttribute('aria-selected', li.dataset.type === type ? 'true' : 'false');
    });
    closeDropdown(row);
    markColDone(row);
    advanceToNextCol();
  }

  function markColDone(row) {
    row.root.dataset.state = 'done';
    syncColInputs();
    updateColProgress();
    const type = row.dropdown.dataset.type;
    $('builderLive').textContent =
      'Columna ' + row.nameInput.value.trim() + ' definida como ' + type +
      ' (' + (TYPES_UI[type] || type) + ').';
  }

  /* Pasa a la primera columna sin completar; al terminar el esquema,
     el foco llega al boton "Crear tabla" (Enter lo activa). */
  function advanceToNextCol() {
    const next = builder.rows.find(r => r.root.dataset.state !== 'done');
    if (next) {
      focusColName(rowIndex(next));
    } else {
      $('builderLive').textContent = 'Esquema completo. Presiona Enter para crear la tabla.';
      $('btnCreateTable').focus();
    }
  }

  function updateColProgress() {
    const done = builder.rows.filter(r => r.root.dataset.state === 'done').length;
    const el = $('colProgress');
    el.textContent = done + ' / ' + builder.totalCols;
    el.classList.toggle('complete', builder.totalCols > 0 && done === builder.totalCols);
  }

  /* Teclado sobre el trigger del dropdown:
     Enter/espacio abre o confirma, flechas navegan, Escape cierra,
     Home/End saltan a los extremos, Tab cierra sin confirmar. */
  function onTriggerKeydown(e, row) {
    const open = row.dropdown.classList.contains('open');
    switch (e.key) {
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (!open) {
          openDropdown(row);
        } else {
          const items = row.list.querySelectorAll('.type-dropdown-item');
          chooseType(row, items[row.activeIndex].dataset.type);
        }
        break;
      case 'ArrowDown':
        e.preventDefault();
        if (!open) openDropdown(row);
        else setDropdownActive(row, row.activeIndex + 1);
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (!open) openDropdown(row);
        else setDropdownActive(row, row.activeIndex - 1);
        break;
      case 'Home':
        if (open) { e.preventDefault(); setDropdownActive(row, 0); }
        break;
      case 'End':
        if (open) { e.preventDefault(); setDropdownActive(row, TYPE_KEYS.length - 1); }
        break;
      case 'Escape':
        if (open) {
          e.preventDefault();
          e.stopPropagation();
          dismissDropdown(row, true);
        }
        break;
      case 'Tab':
        if (open) dismissDropdown(row, false);
        break;
    }
  }

  /* ---------- Creacion de la tabla ---------- */

  async function createTable() {
    const tableName = $('tableName').value.trim();
    if (!tableName || !IDENT_RE.test(tableName)) {
      toast('Nombre de tabla invalido. Debe iniciar con letra o _ y contener solo letras, numeros o guion bajo.', 'error');
      setBuilderStep('name');
      $('tableName').focus();
      $('tableName').select();
      return;
    }
    if (builder.rows.length === 0) {
      toast('Debe definir al menos una columna.', 'error');
      return;
    }

    const columns = [];
    const seen = new Set();
    for (let i = 0; i < builder.rows.length; i++) {
      const row = builder.rows[i];
      const name = row.nameInput.value.trim();
      const type = row.dropdown.dataset.type;
      if (!name || !IDENT_RE.test(name)) {
        toast('Nombre de columna invalido en la fila #' + (i + 1) + '.', 'error');
        setBuilderStep('cols');
        focusColName(i);
        return;
      }
      if (seen.has(name)) {
        toast('Columna duplicada: "' + name + '".', 'error');
        setBuilderStep('cols');
        focusColName(i);
        return;
      }
      seen.add(name);
      columns.push({ name, type });
    }

    try {
      await window.api.table.create(STATE.currentDb, tableName, columns);
      toast('Tabla creada.', 'success');
      await refreshTables(tableName);
    } catch (err) { handleErr(err, 'No se pudo crear la tabla'); }
  }

  /* ================= VISOR DE TABLA ================= */

  async function openTable(tableName) {
    STATE.currentTable = tableName;
    STATE.selectedRowId = null;
    setBreadcrumb(['Inicio', STATE.currentDb, tableName]);
    showPane('dbPaneTable');
    markActiveSidebar(tableName);
    $('tableTitle').textContent = tableName;
    await renderTable();
  }

  async function renderTable() {
    const head = $('dataTableHead');
    const body = $('dataTableBody');
    head.innerHTML = '';
    body.innerHTML = '<tr><td class="muted">Cargando...</td></tr>';
    try {
      const data = await window.api.record.select(STATE.currentDb, STATE.currentTable);
      STATE.columns = data.columns;
      STATE.rows = data.rows;

      // Cabecera: columna id + columnas del esquema (sin columna de acciones)
      const trHead = document.createElement('tr');
      trHead.innerHTML = '<th class="row-id">id</th>';
      data.columns.forEach(c => {
        const th = document.createElement('th');
        th.innerHTML = escapeHtml(c.name) + '<span class="col-type">' + escapeHtml(TYPES_UI[c.type] || c.type) + '</span>';
        trHead.appendChild(th);
      });
      head.appendChild(trHead);

      body.innerHTML = '';
      if (data.rows.length === 0) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = data.columns.length + 1;
        td.className = 'muted';
        td.style.textAlign = 'center';
        td.textContent = 'Tabla vacia. Presiona "+ Agregar registro".';
        tr.appendChild(td);
        body.appendChild(tr);
      } else {
        data.rows.forEach(r => body.appendChild(buildRow(r, data.columns)));
      }

      // Si el registro seleccionado desaparecio, se limpia la seleccion
      if (STATE.selectedRowId != null && !data.rows.some(r => r.id === STATE.selectedRowId)) {
        STATE.selectedRowId = null;
      }

      $('tableMeta').textContent = data.rows.length + ' registros · ' + data.columns.length + ' columnas';
      updateStatusTable(STATE.currentTable, data.rows.length);
      syncTableMenu();
    } catch (err) {
      body.innerHTML = '';
      handleErr(err, 'No se pudo cargar la tabla');
    }
  }

  function buildRow(row, columns) {
    const tr = document.createElement('tr');
    tr.dataset.id = row.id;
    if (row.id === STATE.selectedRowId) tr.classList.add('selected');

    const idTd = document.createElement('td');
    idTd.className = 'row-id';
    idTd.textContent = row.id;
    tr.appendChild(idTd);

    columns.forEach(c => {
      const td = document.createElement('td');
      td.className = 'editable';
      td.dataset.col = c.name;
      td.dataset.type = c.type;
      const val = row[c.name];
      if (val === null || val === undefined || val === '') {
        td.classList.add('cell-empty');
        td.textContent = '(vacio)';
      } else {
        td.textContent = formatValue(val, c.type);
      }
      td.addEventListener('dblclick', () => startEditCell(td, tr, c));
      tr.appendChild(td);
    });

    // La fila se selecciona con un clic; las acciones viven en el menu del header
    tr.addEventListener('click', () => selectRow(row.id));
    return tr;
  }

  function formatValue(val, type) {
    if (type === 'BOOLEAN') {
      if (val === 1 || val === true) return 'true';
      if (val === 0 || val === false) return 'false';
    }
    return String(val);
  }

  function readCellText(td) {
    if (td.classList.contains('cell-empty') || td.textContent === '(vacio)') return '';
    return td.textContent;
  }

  function parseByType(val, type) {
    if (val === '') return null;
    if (type === 'INTEGER') return parseInt(val, 10);
    if (type === 'REAL') return parseFloat(val);
    if (type === 'BOOLEAN') {
      const v = val.trim().toLowerCase();
      return (v === 'true' || v === '1' || v === 'verdadero') ? 1 : 0;
    }
    return val;
  }

  /* ================= SELECCION DE FILA =================
     El menu del header opera sobre la fila seleccionada. La seleccion se
     marca visualmente, se refleja en la barra de estado y habilita los items
     correspondientes del menu de opciones. */

  function selectRow(id) {
    if (STATE.selectedRowId === id) return;
    STATE.selectedRowId = id;
    document.querySelectorAll('#dataTableBody tr.selected').forEach(tr => tr.classList.remove('selected'));
    const tr = document.querySelector('#dataTableBody tr[data-id="' + id + '"]');
    if (tr) tr.classList.add('selected');
    syncTableMenu();
    updateStatusSelection();
  }

  /* ================= MENU DE OPCIONES DEL VISOR =================
     Dropdown del header del pane. Los items de fila se habilitan solo con
     una fila seleccionada; nuevas funcionalidades se agregan como items
     dentro de #tableMenu sin tocar el resto del layout. */

  function isMenuOpen() {
    return $('tableMenuWrap').classList.contains('open');
  }

  function openTableMenu() {
    $('tableMenuWrap').classList.add('open');
    $('btnTableMenu').setAttribute('aria-expanded', 'true');
  }

  function closeTableMenu() {
    $('tableMenuWrap').classList.remove('open');
    $('btnTableMenu').setAttribute('aria-expanded', 'false');
  }

  function toggleTableMenu() {
    if (isMenuOpen()) closeTableMenu();
    else openTableMenu();
  }

  function syncTableMenu() {
    const hasSelection = STATE.selectedRowId != null;
    $('menuEditRow').disabled = !hasSelection;
    $('menuDeleteRow').disabled = !hasSelection;
  }

  /* ================= EDICION INLINE DE CELDA ================= */

  function startEditCell(td, tr, col) {
    if (td.querySelector('input')) return;
    const originalText = td.textContent;
    const original = originalText === '(vacio)' ? '' : originalText;
    td.classList.remove('cell-empty', 'cell-error');

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'cell-edit';
    input.value = original;
    td.textContent = '';
    td.appendChild(input);
    input.focus();
    input.select();

    let settled = false;
    const commit = async (save) => {
      if (settled) return;
      const val = input.value;
      if (!save) {
        settled = true;
        input.removeEventListener('blur', onBlur);
        td.textContent = original === '' ? '(vacio)' : original;
        if (original === '') td.classList.add('cell-empty');
        return;
      }
      const v = clientValidate(val, col.type);
      if (!v.ok) {
        td.classList.add('cell-error');
        toast('Columna "' + col.name + '": ' + v.error, 'error');
        input.focus();
        input.select();
        return;
      }
      settled = true;
      input.removeEventListener('blur', onBlur);
      try {
        const fullRow = {};
        tr.querySelectorAll('td.editable').forEach(c => {
          fullRow[c.dataset.col] = (c.dataset.col === col.name) ? val : readCellText(c);
        });
        await window.api.record.update(STATE.currentDb, STATE.currentTable, parseInt(tr.dataset.id, 10), fullRow);
        td.textContent = val === '' ? '(vacio)' : formatValue(parseByType(val, col.type), col.type);
        if (val === '') td.classList.add('cell-empty');
        td.classList.remove('cell-error');
        toast('Guardado.', 'success');
      } catch (err) {
        td.textContent = original === '' ? '(vacio)' : original;
        if (original === '') td.classList.add('cell-empty');
        td.classList.add('cell-error');
        handleErr(err, 'No se pudo guardar');
      }
    };

    const onKeyDown = (e) => {
      if (e.key === 'Enter') { e.preventDefault(); commit(true); }
      else if (e.key === 'Escape') { e.preventDefault(); commit(false); }
    };
    const onBlur = () => commit(true);
    input.addEventListener('keydown', onKeyDown);
    input.addEventListener('blur', onBlur);
  }

  /* ================= EDICION DE FILA (MODAL) ================= */

  async function editRow(id) {
    const columns = STATE.columns;
    if (!columns || columns.length === 0) {
      toast('La tabla no tiene columnas definidas.', 'error');
      return;
    }
    const row = STATE.rows.find(r => r.id === id);
    if (!row) {
      toast('Registro no encontrado. Refrescando tabla...', 'error');
      await renderTable();
      return;
    }

    let fieldsHtml = '';
    columns.forEach(c => {
      const raw = row[c.name];
      const display = (raw === null || raw === undefined || raw === '') ? '' : formatValue(raw, c.type);
      fieldsHtml +=
        '<div class="form-field">' +
        '<label>' + escapeHtml(c.name) + ' <span class="muted">(' + TYPES_UI[c.type] + ')</span></label>' +
        '<input type="text" data-col="' + escapeHtml(c.name) + '" data-type="' + c.type +
        '" value="' + escapeHtml(display) + '" placeholder="(dejar vacio = NULL)" />' +
        '</div>';
    });

    openModal('Modificar registro #' + id, fieldsHtml, [
      { label: 'Cancelar', class: 'ghost', onClick: closeModal },
      {
        label: 'Guardar', class: 'primary', onClick: async (btn) => {
          const inputs = $('modalBody').querySelectorAll('input');
          const rowData = {};
          let firstInvalid = null;
          for (const inp of inputs) {
            const v = clientValidate(inp.value, inp.dataset.type);
            if (!v.ok) {
              toast('Columna "' + inp.dataset.col + '": ' + v.error, 'error');
              inp.style.borderColor = 'var(--danger)';
              if (!firstInvalid) firstInvalid = inp;
            } else {
              inp.style.borderColor = '';
              rowData[inp.dataset.col] = inp.value;
            }
          }
          if (firstInvalid) {
            firstInvalid.focus();
            firstInvalid.select();
            return;
          }
          btn.disabled = true;
          try {
            await window.api.record.update(STATE.currentDb, STATE.currentTable, id, rowData);
            closeModal();
            toast('Registro actualizado.', 'success');
            await renderTable();
          } catch (err) {
            btn.disabled = false;
            handleErr(err, 'No se pudo actualizar');
          }
        }
      }
    ]);

    const firstInput = $('modalBody').querySelector('input');
    if (firstInput) setTimeout(() => { firstInput.focus(); firstInput.select(); }, 50);
  }

  /* ================= AGREGAR / ELIMINAR FILA ================= */

  function addRow() {
    const columns = STATE.columns;
    if (!columns || columns.length === 0) {
      toast('La tabla no tiene columnas definidas.', 'error');
      return;
    }

    let fieldsHtml = '';
    columns.forEach(c => {
      fieldsHtml +=
        '<div class="form-field">' +
        '<label>' + escapeHtml(c.name) + ' <span class="muted">(' + TYPES_UI[c.type] + ')</span></label>' +
        '<input type="text" data-col="' + escapeHtml(c.name) + '" data-type="' + c.type +
        '" placeholder="(dejar vacio = NULL)" />' +
        '</div>';
    });

    openModal('Nuevo registro', fieldsHtml, [
      { label: 'Cancelar', class: 'ghost', onClick: closeModal },
      {
        label: 'Agregar', class: 'primary', onClick: async (btn) => {
          const inputs = $('modalBody').querySelectorAll('input');
          const rowData = {};
          for (const inp of inputs) {
            const v = clientValidate(inp.value, inp.dataset.type);
            if (!v.ok) {
              toast('Columna "' + inp.dataset.col + '": ' + v.error, 'error');
              inp.style.borderColor = 'var(--danger)';
              return;
            }
            rowData[inp.dataset.col] = inp.value;
          }
          btn.disabled = true;
          try {
            await window.api.record.insert(STATE.currentDb, STATE.currentTable, rowData);
            closeModal();
            toast('Registro agregado.', 'success');
            await renderTable();
            await refreshSidebar();
          } catch (err) {
            btn.disabled = false;
            handleErr(err, 'No se pudo agregar');
          }
        }
      }
    ]);
  }

  function deleteRow(id) {
    openModal('Eliminar registro', '<p>Eliminar el registro <b>#' + id + '</b>?</p>', [
      { label: 'Cancelar', class: 'ghost', onClick: closeModal },
      {
        label: 'Eliminar', class: 'danger', onClick: async () => {
          try {
            await window.api.record.remove(STATE.currentDb, STATE.currentTable, id);
            if (STATE.selectedRowId === id) STATE.selectedRowId = null;
            closeModal();
            toast('Registro eliminado.', 'success');
            await renderTable();
            await refreshSidebar();
          } catch (err) { handleErr(err, 'No se pudo eliminar'); }
        }
      }
    ]);
  }

  /* ================= RESIZE DEL SIDEBAR ================= */

  function clampWidth(w) {
    return Math.max(180, Math.min(420, w));
  }

  function initResize() {
    const handle = $('resizeHandle');
    const sidebar = $('sidebar');
    const saved = parseInt(localStorage.getItem('gestorDbSidebarWidth'), 10);
    if (!isNaN(saved)) sidebar.style.width = clampWidth(saved) + 'px';

    let dragging = false;
    let startX = 0;
    let startW = 0;

    handle.addEventListener('mousedown', (e) => {
      dragging = true;
      startX = e.clientX;
      startW = sidebar.getBoundingClientRect().width;
      document.body.classList.add('resizing');
      e.preventDefault();
    });

    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      sidebar.style.width = clampWidth(startW + (e.clientX - startX)) + 'px';
    });

    window.addEventListener('mouseup', () => {
      if (!dragging) return;
      dragging = false;
      document.body.classList.remove('resizing');
      localStorage.setItem('gestorDbSidebarWidth', parseInt(sidebar.getBoundingClientRect().width, 10));
      positionGlow();
    });
  }

  /* ================= EVENTOS ================= */

  function onGlobalKeydown(e) {
    if (e.key === 'Escape') {
      if (isMenuOpen()) { closeTableMenu(); return; }
      if (builder.openRow) { dismissDropdown(builder.openRow, true); return; }
      if (!$('modal').classList.contains('hidden')) { closeModal(); return; }
      return;
    }

    // Atajos de fila (F2 modificar, Supr eliminar). Se ignoran mientras se
    // escribe en un campo, con un modal abierto o fuera del visor de tabla.
    if (e.target.closest && e.target.closest('input, textarea, select')) return;
    if (!$('modal').classList.contains('hidden')) return;
    if (!STATE.currentTable || $('dbPaneTable').classList.contains('hidden')) return;
    if (STATE.selectedRowId == null) return;

    if (e.key === 'F2') {
      e.preventDefault();
      editRow(STATE.selectedRowId);
    } else if (e.key === 'Delete') {
      e.preventDefault();
      deleteRow(STATE.selectedRowId);
    }
  }

  function bindEvents() {
    $('btnHome').addEventListener('click', renderHome);
    $('btnNewDb').addEventListener('click', promptNewDb);
    $('btnNewTableTop').addEventListener('click', showBuilder);
    $('btnNewTableSide').addEventListener('click', showBuilder);
    $('btnCreateFirstTable').addEventListener('click', showBuilder);

    // Constructor de tabla: flujo secuencial Enter a Enter
    $('tableName').addEventListener('keydown', onTableNameKeydown);
    $('tableName').addEventListener('focus', onTableNameFocus);
    $('colCount').addEventListener('keydown', onColCountKeydown);
    $('colCount').addEventListener('focus', onColCountFocus);
    $('btnCreateTable').addEventListener('click', createTable);
    $('btnCancelBuilder').addEventListener('click', cancelBuilder);

    // Clic fuera de un dropdown de tipos abierto: cerrar sin confirmar
    document.addEventListener('click', (e) => {
      if (builder.openRow && !builder.openRow.dropdown.contains(e.target)) {
        dismissDropdown(builder.openRow, false);
      }
    });

    $('btnAddRow').addEventListener('click', addRow);

    // Menu de opciones del visor
    $('btnTableMenu').addEventListener('click', toggleTableMenu);
    $('menuEditRow').addEventListener('click', () => {
      closeTableMenu();
      if (STATE.selectedRowId != null) editRow(STATE.selectedRowId);
    });
    $('menuDeleteRow').addEventListener('click', () => {
      closeTableMenu();
      if (STATE.selectedRowId != null) deleteRow(STATE.selectedRowId);
    });
    $('menuDropTable').addEventListener('click', () => {
      closeTableMenu();
      if (STATE.currentTable) confirmDropTable(STATE.currentTable);
    });
    document.addEventListener('click', (e) => {
      if (isMenuOpen() && !$('tableMenuWrap').contains(e.target)) closeTableMenu();
    });

    // Glow del sidebar: seguir el scroll del listado y el resize de la ventana
    const section = $('sidebar').querySelector('.sidebar-section');
    if (section) section.addEventListener('scroll', positionGlow, { passive: true });
    window.addEventListener('resize', positionGlow);

    $('modal').addEventListener('click', (e) => {
      if (e.target.id === 'modal') closeModal();
    });

    document.addEventListener('keydown', onGlobalKeydown);
    initResize();
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    renderHome();
  });
})();
