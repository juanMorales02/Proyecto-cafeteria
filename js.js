/* ============================================================
   MONITOR CAFETERÍA SENA — Lógica principal
   ============================================================ */


/* ============================================================
   CONSTANTES Y ESTADO
   ============================================================ */

const KEY  = 'sena_cafeteria_reports';
const PAGE = 10;

const DIMS = [
  { k: 'cal',  label: 'Relación calidad-precio', short: 'Comida' },
  { k: 'temp', label: 'Calidad y sabor',          short: 'Atención' },
  { k: 'serv', label: 'Higiene del lugar',        short: 'Limpieza' },
  { k: 'lim',  label: 'Variedad de opciones',     short: 'Precio' },
  { k: 'pres', label: 'Alimentación saludable',   short: 'Variedad de Menú' },
];

let page = 1;
let sKey = 'fecha';
let sDir = 'desc';
let fTxt = '';
let cLine, cRadar, cBar;


/* ============================================================
   STORAGE
   ============================================================ */

function getRep() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; }
  catch { return []; }
}

function saveRep(data) {
  localStorage.setItem(KEY, JSON.stringify(data));
}


/* ============================================================
   INICIALIZACIÓN
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  const today = new Date().toISOString().split('T')[0];

  document.getElementById('f-fecha').value     = today;
  document.getElementById('hDate').textContent  = today;
  document.getElementById('rptDate').textContent = today;

  buildSliders();
});


/* ============================================================
   SLIDERS DE CALIFICACIÓN
   ============================================================ */

function buildSliders() {
  document.getElementById('sliders').innerHTML = DIMS.map((dim, i) => `
    <div class="sl-wrap">
      <div class="sl-top">
        <span class="sl-name">${dim.label}</span>
        <span class="sl-emo" id="se-${i}">😐</span>
      </div>
      <input type="range" min="1" max="5" value="3" id="s-${i}" oninput="upSlider(${i})">
      <div class="sl-foot">
        <span class="sl-end-label">Deficiente</span>
        <span class="sl-val" id="sv-${i}">3 / 5</span>
        <span class="sl-end-label">Excelente</span>
      </div>
    </div>`
  ).join('');

  DIMS.forEach((_, i) => upSlider(i));
}

function upSlider(i) {
  const v   = +document.getElementById('s-' + i).value;
  const pct = ((v - 1) / 4) * 100;
  const col = v <= 2 ? '#E53935' : v === 3 ? '#F59E0B' : '#1A7A4D';
  const emo = v <= 1 ? '😞' : v <= 2 ? '😟' : v === 3 ? '😐' : v === 4 ? '🙂' : '😊';

  document.getElementById('sv-' + i).textContent = v + ' / 5';
  document.getElementById('se-' + i).textContent = emo;
  document.getElementById('s-' + i).style.background =
    `linear-gradient(to right, ${col} ${pct}%, #E0E8E3 ${pct}%)`;
}


/* ============================================================
   NAVEGACIÓN ENTRE VISTAS
   ============================================================ */

const SUBS = {
  reportar:  'Centro Agroturístico – SENA',
  dashboard: 'Dashboard de Calidad SENA',
  registros: 'Historial de Reportes',
};

function go(name) {
  ['reportar', 'dashboard', 'registros'].forEach(v => {
    document.getElementById('v-' + v).classList.toggle('active', v === name);
    document.getElementById('tab-' + v).classList.toggle('active', v === name);
  });

  document.getElementById('hSub').textContent = SUBS[name];

  if (name === 'dashboard') renderDash();
  if (name === 'registros') renderReg();

  document.getElementById('main').scrollTop = 0;
}


/* ============================================================
   VALIDACIÓN DE CAMPOS
   ============================================================ */

function setErr(id, msg) {
  const el = document.getElementById(id);
  el.classList.add('err');
  el.addEventListener('input', () => clearErr(id), { once: true });

  let errEl = el.parentElement.querySelector('.field-err');

  if (!errEl) {
    errEl = document.createElement('div');
    errEl.className = 'field-err';
    errEl.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <line x1="12" y1="8" x2="12" y2="12"/>
        <line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
      <span></span>`;
    el.parentElement.appendChild(errEl);
  }

  errEl.querySelector('span').textContent = msg;
  errEl.classList.add('show');
}

function clearErr(id) {
  const el    = document.getElementById(id);
  const errEl = el.parentElement.querySelector('.field-err');
  el.classList.remove('err');
  if (errEl) errEl.classList.remove('show');
}

function clearAllErrs() {
  ['f-prod', 'f-precio'].forEach(id => clearErr(id));
}


/* ============================================================
   ENVÍO DEL FORMULARIO
   ============================================================ */

function submitReport() {
  clearAllErrs();

  const prod  = document.getElementById('f-prod').value.trim();
  const price = document.getElementById('f-precio').value.trim();
  let hasErr  = false;

  if (!prod) {
    setErr('f-prod', 'Este campo es obligatorio');
    hasErr = true;
  }

  if (!price || isNaN(+price) || +price <= 0) {
    setErr('f-precio', !price ? 'Este campo es obligatorio' : 'Ingresa un precio válido');
    hasErr = true;
  }

  if (hasErr) {
    const firstErr = document.querySelector('.field input.err');
    if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  const rep = {
    id:          Date.now() + '',
    fecha:       document.getElementById('f-fecha').value,
    producto:    prod,
    precio:      +price,
    cal:         +document.getElementById('s-0').value,
    temp:        +document.getElementById('s-1').value,
    serv:        +document.getElementById('s-2').value,
    lim:         +document.getElementById('s-3').value,
    pres:        +document.getElementById('s-4').value,
    comentarios: document.getElementById('f-com').value.trim(),
  };

  const all = getRep();
  all.unshift(rep);
  saveRep(all);

  // Limpiar formulario
  document.getElementById('f-prod').value    = '';
  document.getElementById('f-precio').value  = '';
  document.getElementById('f-com').value     = '';
  DIMS.forEach((_, i) => { document.getElementById('s-' + i).value = 3; upSlider(i); });

  document.getElementById('successModal').classList.add('show');
  document.getElementById('main').scrollTop = 0;
}

function closeModal(e) {
  if (e && e.target !== document.getElementById('successModal')) return;
  document.getElementById('successModal').classList.remove('show');
}


/* ============================================================
   TOAST
   ============================================================ */

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}


/* ============================================================
   DASHBOARD
   ============================================================ */

function renderDash() {
  const reps     = getRep();
  const empty    = document.getElementById('d-empty');
  const sections = document.querySelectorAll('#v-dashboard .kpi-grid, #v-dashboard .dash-mid, #v-dashboard .dash-bot');

  if (!reps.length) {
    sections.forEach(s => s.style.display = 'none');
    empty.style.display = 'flex';
    return;
  }

  sections.forEach(s => s.style.display = '');
  empty.style.display = 'none';

  const n    = reps.length;
  const avgs = DIMS.map(d => +(reps.reduce((s, r) => s + (r[d.k] || 0), 0) / n).toFixed(2));
  const glob = +(avgs.reduce((a, b) => a + b, 0) / 5).toFixed(1);

  // KPIs
  document.getElementById('d-tot').textContent  = n;
  document.getElementById('d-avg').textContent  = glob;
  document.getElementById('d-trnd').textContent = '+' + Math.min(99, Math.round(n * 1.5)) + '%';
  document.getElementById('d-stars').textContent =
    '★'.repeat(Math.round(glob)) + '☆'.repeat(5 - Math.round(glob));

  const mx = avgs.indexOf(Math.max(...avgs));
  const mn = avgs.indexOf(Math.min(...avgs));

  document.getElementById('d-top').textContent    = DIMS[mx].short;
  document.getElementById('d-tops').innerHTML     = `<span class="pill pill-g">${avgs[mx]}</span>`;
  document.getElementById('d-crit').textContent   = DIMS[mn].short;
  document.getElementById('d-crits').innerHTML    = `<span class="pill pill-r">${avgs[mn]}</span>`;

  // Barras de dimensiones
  document.getElementById('d-bars').innerHTML = DIMS.map((d, i) => {
    const v   = avgs[i];
    const cls = v < 2.5 ? 'r' : v <= 3.5 ? 'y' : 'g';
    const pct = (v / 5) * 100;
    return `
      <div class="dim-item">
        <div class="dim-row">
          <span class="dim-name">${d.short}</span>
          <span class="dim-badge db-${cls}">${v}</span>
        </div>
        <div class="dim-track">
          <div class="dim-fill df-${cls}" style="width: ${pct}%"></div>
        </div>
      </div>`;
  }).join('');

  renderCharts(reps, avgs);
}


/* ============================================================
   GRÁFICAS (Chart.js)
   ============================================================ */

function renderCharts(reps, avgs) {
  Chart.defaults.font.family = "'Inter', sans-serif";
  Chart.defaults.color       = '#8BADA0';

  const G  = '#1A7A4D';
  const GP = 'rgba(26,122,77,.12)';

  // -- Gráfica de línea: evolución calidad-precio --
  const byDate = {};
  reps.forEach(r => {
    if (!byDate[r.fecha]) byDate[r.fecha] = [];
    byDate[r.fecha].push(r.temp);
  });

  const dates  = Object.keys(byDate).sort().slice(-8);
  const lVals  = dates.map(d => +(byDate[d].reduce((a, b) => a + b, 0) / byDate[d].length).toFixed(2));
  const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const labels  = dates.map(d => dayNames[new Date(d + 'T12:00:00').getDay()]);

  if (cLine) cLine.destroy();
  cLine = new Chart(document.getElementById('cLine'), {
    type: 'line',
    data: {
      labels,
      datasets: [{
        data:                lVals,
        borderColor:         G,
        backgroundColor:     GP,
        borderWidth:         2.5,
        pointBackgroundColor: '#fff',
        pointBorderColor:    G,
        pointBorderWidth:    2.5,
        pointRadius:         5,
        tension:             .4,
        fill:                true,
      }],
    },
    options: {
      responsive:          true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: { min: 0, max: 5, ticks: { stepSize: .5 }, grid: { color: '#EBF2ED' }, border: { display: false } },
        x: { grid: { display: false }, border: { display: false } },
      },
    },
  });

  // -- Gráfica radar: perfil de la cafetería --
  if (cRadar) cRadar.destroy();
  cRadar = new Chart(document.getElementById('cRadar'), {
    type: 'radar',
    data: {
      labels: ['Comida', 'Atención', 'Limpieza', 'Precio', 'Variedad'],
      datasets: [{
        data:            avgs,
        borderColor:     G,
        backgroundColor: 'rgba(26,122,77,.15)',
        borderWidth:     2,
        pointBackgroundColor: G,
        pointRadius:     4,
        pointBorderColor: G,
      }],
    },
    options: {
      responsive:          true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        r: {
          min: 0, max: 5,
          ticks:       { stepSize: 1, font: { size: 10 }, backdropColor: 'transparent' },
          grid:        { color: '#EBF2ED' },
          pointLabels: { font: { size: 11, weight: '600' }, color: '#52736A' },
        },
      },
    },
  });

  // -- Gráfica de barras: distribución de precios --
  const bands = [0, 0, 0, 0, 0];
  reps.forEach(r => {
    const p = r.precio;
    if      (p < 3000)  bands[0]++;
    else if (p < 5000)  bands[1]++;
    else if (p < 8000)  bands[2]++;
    else if (p < 12000) bands[3]++;
    else                bands[4]++;
  });

  if (cBar) cBar.destroy();
  cBar = new Chart(document.getElementById('cBar'), {
    type: 'bar',
    data: {
      labels: ['<$3k', '$3k-5k', '$5k-8k', '$8k-12k', '>$12k'],
      datasets: [{
        data:            bands,
        backgroundColor: ['#A8D5BC', '#5CB58A', G, '#005C38', '#003D26'],
        borderRadius:    6,
        borderSkipped:   false,
      }],
    },
    options: {
      responsive:          true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: { ticks: { stepSize: 10 }, grid: { color: '#EBF2ED' }, border: { display: false } },
        x: { grid: { display: false }, border: { display: false } },
      },
    },
  });
}


/* ============================================================
   REGISTROS — Filtro y ordenamiento
   ============================================================ */

function filterR() {
  fTxt = document.getElementById('r-search').value.toLowerCase();
  page = 1;
  renderReg();
}

function srt(k) {
  if (sKey === k) sDir = sDir === 'asc' ? 'desc' : 'asc';
  else { sKey = k; sDir = 'desc'; }
  renderReg();
}

function chipC(v) {
  return v <= 2 ? 'ch-r' : v <= 3 ? 'ch-y' : 'ch-g';
}

function renderReg() {
  let reps = getRep();

  // Filtrar
  if (fTxt) {
    reps = reps.filter(r =>
      (r.producto || '').toLowerCase().includes(fTxt) ||
      (r.comentarios || '').toLowerCase().includes(fTxt)
    );
  }

  // Ordenar
  reps.sort((a, b) => {
    const va = sKey === 'cal' ? a.cal : (a[sKey] || '');
    const vb = sKey === 'cal' ? b.cal : (b[sKey] || '');
    const c  = String(va).localeCompare(String(vb), undefined, { numeric: true });
    return sDir === 'asc' ? c : -c;
  });

  // Paginación
  const tot   = reps.length;
  const pages = Math.max(1, Math.ceil(tot / PAGE));
  page        = Math.min(page, pages);
  const st    = (page - 1) * PAGE;
  const sl    = reps.slice(st, st + PAGE);

  // Indicadores de orden en cabeceras
  document.querySelectorAll('thead th').forEach(th => {
    th.classList.remove('sa', 'sd');
    const k = th.getAttribute('onclick')?.match(/'(\w+)'/)?.[1];
    if (k === sKey) th.classList.add(sDir === 'asc' ? 'sa' : 'sd');
  });

  // Filas de la tabla
  const body = document.getElementById('r-body');

  if (!sl.length) {
    body.innerHTML = `
      <tr>
        <td colspan="10" style="text-align: center; padding: 40px; color: var(--text3)">
          No hay registros que coincidan.
        </td>
      </tr>`;
  } else {
    body.innerHTML = sl.map(r => `
      <tr>
        <td class="td-date">${r.fecha}</td>
        <td class="td-prod">${esc(r.producto || '–')}</td>
        <td class="td-price">$${(r.precio || 0).toLocaleString('es-CO')}</td>
        <td><span class="chip ${chipC(r.cal)}">${r.cal}</span></td>
        <td><span class="chip ${chipC(r.temp)}">${r.temp}</span></td>
        <td><span class="chip ${chipC(r.serv)}">${r.serv}</span></td>
        <td><span class="chip ${chipC(r.lim)}">${r.lim}</span></td>
        <td><span class="chip ${chipC(r.pres)}">${r.pres}</span></td>
        <td class="td-cmt" title="${esc(r.comentarios || '')}">${esc(r.comentarios || '–')}</td>
        <td>
          <button class="btn-del" onclick="delRep('${r.id}')">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
            </svg>
          </button>
        </td>
      </tr>`
    ).join('');
  }

  // Info de paginación
  const fr = tot ? st + 1 : 0;
  const to = Math.min(st + PAGE, tot);
  document.getElementById('p-info').innerHTML = tot
    ? `Mostrando <strong>${fr} a ${to}</strong> de <strong>${tot}</strong> registros`
    : 'Sin registros';

  // Botones de página
  let btns = `<button class="pg" onclick="gp(${page - 1})" ${page === 1 ? 'disabled' : ''}>Anterior</button>`;
  let prev = false;

  for (let p = 1; p <= pages; p++) {
    if (pages <= 7 || Math.abs(p - page) <= 1 || p === 1 || p === pages) {
      btns += `<button class="pg ${p === page ? 'active' : ''}" onclick="gp(${p})">${p}</button>`;
      prev = false;
    } else if (!prev) {
      btns += `<button class="pg" disabled>…</button>`;
      prev = true;
    }
  }

  btns += `<button class="pg" onclick="gp(${page + 1})" ${page === pages ? 'disabled' : ''}>Siguiente</button>`;
  document.getElementById('p-btns').innerHTML = btns;
}

function gp(p) {
  page = p;
  renderReg();
}

function delRep(id) {
  if (!confirm('¿Eliminar este registro?')) return;
  saveRep(getRep().filter(r => r.id !== id));
  renderReg();
  toast('🗑️ Registro eliminado');
}


/* ============================================================
   EXPORTAR EXCEL (ExcelJS)
   ============================================================ */

async function exportXLSX() {
  const reps = getRep();
  if (!reps.length) { toast('No hay datos para exportar'); return; }
  toast('⏳ Generando Excel...');

  // Helpers de color por puntuación
  const scoreLabel = v => v === 1 ? 'Muy malo' : v === 2 ? 'Malo' : v === 3 ? 'Regular' : v === 4 ? 'Bueno' : 'Muy bueno';
  const scoreFont  = v => v <= 2 ? 'E53935' : v <= 3 ? 'D4860A' : '1A7A4D';
  const scoreFill  = v => v <= 2 ? 'FEF0F0' : v <= 3 ? 'FFF8EC' : 'EAF4EE';

  // Paleta morada
  const PURPLE   = '3B1F6E';
  const LAVENDER = 'F3EEFF';
  const BORDER   = 'D9CCEF';
  const WHITE    = 'FFFFFF';
  const DARK     = '1C2820';
  const MED      = '52736A';

  const wb = new ExcelJS.Workbook();
  wb.creator = 'Monitor Cafetería SENA';
  wb.created = new Date();

  const mkBorder = () => ({
    top:    { style: 'thin', color: { argb: 'FF' + BORDER } },
    bottom: { style: 'thin', color: { argb: 'FF' + BORDER } },
    left:   { style: 'thin', color: { argb: 'FF' + BORDER } },
    right:  { style: 'thin', color: { argb: 'FF' + BORDER } },
  });


  // ── Hoja 1: Registros ──────────────────────────────────────

  const ws = wb.addWorksheet('Registros', {
    views:     [{ state: 'frozen', xSplit: 0, ySplit: 1 }],
    pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1 },
  });

  ws.columns = [
    { key: 'ts',     width: 20 }, { key: 'fecha',  width: 12 },
    { key: 'prod',   width: 26 }, { key: 'price',  width: 13 },
    { key: 'cal',    width: 9  }, { key: 'cal_l',  width: 14 },
    { key: 'temp',   width: 9  }, { key: 'temp_l', width: 14 },
    { key: 'serv',   width: 9  }, { key: 'serv_l', width: 14 },
    { key: 'lim',    width: 9  }, { key: 'lim_l',  width: 14 },
    { key: 'pres',   width: 9  }, { key: 'pres_l', width: 14 },
    { key: 'avg',    width: 10 }, { key: 'com',    width: 32 },
  ];

  // Fila de encabezado
  const headers = [
    'Marca temporal', 'Fecha', 'Producto evaluado', 'Precio (COP)',
    'Cal. y sabor\n(1-5)', 'Cal. y sabor',
    'Rel. cal-precio\n(1-5)', 'Rel. calidad-precio',
    'Higiene\n(1-5)', 'Higiene del lugar',
    'Variedad\n(1-5)', 'Variedad de opciones',
    'Alimentación\n(1-5)', 'Alimentación saludable',
    'Promedio', 'Comentarios',
  ];

  const hRow = ws.addRow(headers);
  hRow.height = 34;
  hRow.eachCell(cell => {
    cell.fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF' + PURPLE } };
    cell.font      = { bold: true, color: { argb: 'FF' + WHITE }, name: 'Arial', size: 9 };
    cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    cell.border    = mkBorder();
  });

  // Filas de datos
  reps.forEach((r, idx) => {
    const ts  = new Date(+r.id);
    const marca = isNaN(ts) ? r.fecha : ts.toLocaleString('es-CO');
    const avg = +((r.cal + r.temp + r.serv + r.lim + r.pres) / 5).toFixed(2);
    const bg  = idx % 2 === 0 ? WHITE : LAVENDER;

    const row = ws.addRow([
      marca, r.fecha, r.producto || '', r.precio || 0,
      r.cal,  scoreLabel(r.cal),
      r.temp, scoreLabel(r.temp),
      r.serv, scoreLabel(r.serv),
      r.lim,  scoreLabel(r.lim),
      r.pres, scoreLabel(r.pres),
      avg, r.comentarios || '',
    ]);

    row.height = 18;

    row.eachCell((cell, colNum) => {
      cell.border    = mkBorder();
      cell.alignment = {
        vertical:   'middle',
        horizontal: [4, 5, 7, 9, 11, 13, 15].includes(colNum) ? 'center' : 'left',
      };
      cell.font = { name: 'Arial', size: 9, color: { argb: 'FF' + DARK } };

      // Celdas de puntuación numérica
      if ([5, 7, 9, 11, 13].includes(colNum)) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF' + scoreFill(cell.value) } };
        cell.font = { name: 'Arial', size: 9, bold: true, color: { argb: 'FF' + scoreFont(cell.value) } };
      }
      // Celdas de etiqueta textual
      else if ([6, 8, 10, 12, 14].includes(colNum)) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF' + bg } };
        cell.font = { name: 'Arial', size: 9, color: { argb: 'FF' + MED } };
      }
      // Columna de promedio
      else if (colNum === 15) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF' + bg } };
        cell.font = { name: 'Arial', size: 9, bold: true, color: { argb: 'FF' + scoreFont(cell.value) } };
      }
      // Resto de columnas
      else {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF' + bg } };
      }
    });
  });


  // ── Hoja 2: Resumen ────────────────────────────────────────

  const ws2 = wb.addWorksheet('Resumen');
  ws2.columns = [{ width: 30 }, { width: 16 }];

  const n        = reps.length;
  const dimKeys  = ['cal', 'temp', 'serv', 'lim', 'pres'];
  const dimNames = ['Calidad y sabor', 'Relación calidad-precio', 'Higiene del lugar', 'Variedad de opciones', 'Alimentación saludable'];
  const dimAvgs  = dimKeys.map(k => +(reps.reduce((s, r) => s + (r[k] || 0), 0) / n).toFixed(2));
  const glob2    = +(dimAvgs.reduce((a, b) => a + b, 0) / 5).toFixed(2);

  // Título
  const titleRow = ws2.addRow(['RESUMEN – Monitor Cafetería SENA']);
  titleRow.height = 28;
  titleRow.getCell(1).font = { bold: true, name: 'Arial', size: 14, color: { argb: 'FF' + PURPLE } };
  titleRow.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF3EEFF' } };
  ws2.addRow([]);

  // KPIs
  [['Total de reportes', n], ['Promedio global', glob2]].forEach(([label, value]) => {
    const r = ws2.addRow([label, value]);
    r.height = 20;
    r.getCell(1).font = { bold: true, name: 'Arial', size: 10, color: { argb: 'FF' + MED } };
    r.getCell(2).font = { bold: true, name: 'Arial', size: 12, color: { argb: 'FF' + PURPLE } };
    r.getCell(2).alignment = { horizontal: 'center' };
  });

  ws2.addRow([]);

  // Encabezado de tabla
  const sh = ws2.addRow(['Dimensión de Calidad', 'Promedio (1-5)']);
  sh.height = 22;
  sh.eachCell(cell => {
    cell.fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF' + PURPLE } };
    cell.font      = { bold: true, name: 'Arial', size: 10, color: { argb: 'FF' + WHITE } };
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
    cell.border    = mkBorder();
  });

  // Filas de dimensiones
  dimNames.forEach((name, i) => {
    const r  = ws2.addRow([name, dimAvgs[i]]);
    const bg = i % 2 === 0 ? WHITE : LAVENDER;
    r.height = 20;

    r.getCell(1).fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF' + bg } };
    r.getCell(1).font      = { name: 'Arial', size: 10 };
    r.getCell(1).border    = mkBorder();

    r.getCell(2).fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF' + scoreFill(dimAvgs[i]) } };
    r.getCell(2).font      = { bold: true, name: 'Arial', size: 10, color: { argb: 'FF' + scoreFont(dimAvgs[i]) } };
    r.getCell(2).alignment = { horizontal: 'center', vertical: 'middle' };
    r.getCell(2).border    = mkBorder();
  });


  // ── Descarga ───────────────────────────────────────────────

  const buf  = await wb.xlsx.writeBuffer();
  const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  saveAs(blob, `Monitor-Cafeteria-SENA-${new Date().toISOString().split('T')[0]}.xlsx`);
  toast('📊 Excel exportado correctamente');
}


/* ============================================================
   EXPORTAR PDF (ventana de impresión)
   ============================================================ */

function exportPDF() {
  const reps = getRep();
  if (!reps.length) { toast('No hay datos para exportar'); return; }

  const today = new Date().toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' });
  const n     = reps.length;
  const keys  = ['cal', 'temp', 'serv', 'lim', 'pres'];
  const avgs  = keys.map(k => +(reps.reduce((s, r) => s + (r[k] || 0), 0) / n).toFixed(2));
  const glob  = +(avgs.reduce((a, b) => a + b, 0) / 5).toFixed(1);

  const dimNames = ['Calidad y sabor', 'Relación calidad-precio', 'Higiene del lugar', 'Variedad de opciones', 'Alimentación saludable'];
  const dimShort = ['Comida', 'Atención', 'Limpieza', 'Precio', 'Variedad de Menú'];

  // Paleta morada
  const PURPLE   = '#3B1F6E';
  const PURPLE2  = '#6D28D9';
  const LAVENDER = '#F3EEFF';
  const BORDER   = '#D9CCEF';

  const scoreColor = v => v < 2.5 ? '#E53935' : v <= 3.5 ? '#D4860A' : '#1A7A4D';
  const scoreBg    = v => v < 2.5 ? '#FEF0F0' : v <= 3.5 ? '#FFF8EC' : '#EAF4EE';

  // Estilos de celdas de encabezado reutilizables
  const TH  = `padding: 9px 10px; text-align: left;   font-size: 9.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .5px; color: #fff; border-right: 1px solid rgba(255,255,255,.15)`;
  const THC = `padding: 9px 10px; text-align: center; font-size: 9.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .5px; color: #fff; border-right: 1px solid rgba(255,255,255,.15)`;

  // Chip de puntuación
  const chip = v => `
    <span style="
      display: inline-flex; align-items: center; justify-content: center;
      width: 24px; height: 24px; border-radius: 50%;
      font-size: 11px; font-weight: 700;
      background: ${scoreBg(v)}; color: ${scoreColor(v)}
    ">${v}</span>`;

  // Filas de resumen de dimensiones
  const dimRows = avgs.map((v, i) => `
    <tr style="background: ${i % 2 === 0 ? '#fff' : LAVENDER}">
      <td style="padding: 9px 14px; font-size: 12.5px; color: #1C2820; font-weight: 500; border-right: 1px solid ${BORDER}">${dimNames[i]}</td>
      <td style="padding: 9px 14px; text-align: center; border-right: 1px solid ${BORDER}">
        <span style="display: inline-block; padding: 3px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; background: ${scoreBg(v)}; color: ${scoreColor(v)}">${v}</span>
      </td>
      <td style="padding: 9px 14px">
        <div style="height: 8px; background: #EDE9FE; border-radius: 4px; overflow: hidden">
          <div style="height: 100%; width: ${(v / 5) * 100}%; background: ${v < 2.5 ? '#E53935' : v <= 3.5 ? '#F59E0B' : PURPLE2}; border-radius: 4px"></div>
        </div>
      </td>
    </tr>`
  ).join('');

  // Filas de la tabla de datos
  const tableRows = reps.map((r, idx) => {
    const avg = ((r.cal + r.temp + r.serv + r.lim + r.pres) / 5).toFixed(1);
    const bg  = idx % 2 === 0 ? '#fff' : LAVENDER;
    const TD  = `padding: 8px 10px; font-size: 11px; color: #1C2820; border-right: 1px solid ${BORDER}; border-bottom: 1px solid ${BORDER}`;
    const TDG = `padding: 8px 10px; font-size: 11px; color: #52736A; border-right: 1px solid ${BORDER}; border-bottom: 1px solid ${BORDER}`;
    const TDC = `padding: 8px 10px; text-align: center;              border-right: 1px solid ${BORDER}; border-bottom: 1px solid ${BORDER}`;

    return `
      <tr style="background: ${bg}">
        <td style="${TDG}; white-space: nowrap">${r.fecha}</td>
        <td style="${TD}; font-weight: 600">${(r.producto || '–').substring(0, 26)}</td>
        <td style="${TDG}; text-align: right">$${(r.precio || 0).toLocaleString('es-CO')}</td>
        <td style="${TDC}">${chip(r.cal)}</td>
        <td style="${TDC}">${chip(r.temp)}</td>
        <td style="${TDC}">${chip(r.serv)}</td>
        <td style="${TDC}">${chip(r.lim)}</td>
        <td style="${TDC}">${chip(r.pres)}</td>
        <td style="${TDC}; font-size: 12px; font-weight: 700; color: ${scoreColor(+avg)}">${avg}</td>
        <td style="${TDG}; max-width: 140px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis">${(r.comentarios || '–').substring(0, 32)}</td>
      </tr>`;
  }).join('');

  const html = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <title>Informe Cafetería SENA – ${today}</title>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Segoe UI', Arial, sans-serif; background: #fff; color: #1C2820; }
        @page { size: A4 landscape; margin: 14mm 12mm; }
        @media print {
          .no-print { display: none !important; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      </style>
    </head>
    <body>

      <!-- Botones de acción -->
      <div class="no-print" style="position: fixed; top: 14px; right: 16px; z-index: 99; display: flex; gap: 8px">
        <button onclick="window.print()"
          style="background: ${PURPLE}; color: #fff; border: none; padding: 9px 20px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; font-family: inherit">
          🖨️ Imprimir / Guardar PDF
        </button>
        <button onclick="window.close()"
          style="background: #f4f1ff; color: ${PURPLE}; border: 1px solid ${BORDER}; padding: 9px 14px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; font-family: inherit">
          ✕ Cerrar
        </button>
      </div>

      <!-- Encabezado -->
      <div style="background: ${PURPLE}; padding: 22px 32px; display: flex; align-items: center; justify-content: space-between">
        <div style="display: flex; align-items: center; gap: 13px">
          <div style="width: 42px; height: 42px; background: rgba(255,255,255,.18); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 800; font-size: 19px">S</div>
          <div>
            <div style="color: #fff; font-size: 18px; font-weight: 800; line-height: 1.1">Monitor Cafetería SENA</div>
            <div style="color: rgba(255,255,255,.72); font-size: 11px; font-weight: 500; margin-top: 3px; text-transform: uppercase; letter-spacing: .5px">Centro Agroturístico – Informe de Calidad</div>
          </div>
        </div>
        <div style="text-align: right">
          <div style="color: rgba(255,255,255,.65); font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: .5px">Generado</div>
          <div style="color: #fff; font-size: 13px; font-weight: 600; margin-top: 2px">${today}</div>
        </div>
      </div>

      <!-- KPIs -->
      <div style="display: grid; grid-template-columns: repeat(4,1fr); border-bottom: 2px solid ${BORDER}">
        <div style="padding: 18px 22px; border-right: 1px solid ${BORDER}">
          <div style="font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: .8px; color: #9CA3AF; margin-bottom: 5px">Total Reportes</div>
          <div style="font-size: 32px; font-weight: 800; color: #1C2820; line-height: 1">${n}</div>
          <div style="font-size: 11px; color: #52736A; margin-top: 4px">registros analizados</div>
        </div>
        <div style="padding: 18px 22px; border-right: 1px solid ${BORDER}">
          <div style="font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: .8px; color: #9CA3AF; margin-bottom: 5px">Promedio Global</div>
          <div style="font-size: 32px; font-weight: 800; color: ${scoreColor(glob)}; line-height: 1">${glob}</div>
          <div style="font-size: 14px; color: #F59E0B; margin-top: 4px">${'★'.repeat(Math.round(glob))}${'☆'.repeat(5 - Math.round(glob))}</div>
        </div>
        <div style="padding: 18px 22px; border-right: 1px solid ${BORDER}">
          <div style="font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: .8px; color: #9CA3AF; margin-bottom: 5px">Top Dimensión</div>
          <div style="font-size: 16px; font-weight: 800; color: #1C2820; line-height: 1; margin-top: 4px">${dimShort[avgs.indexOf(Math.max(...avgs))]}</div>
          <div style="margin-top: 7px"><span style="background: ${LAVENDER}; color: ${PURPLE2}; padding: 3px 10px; border-radius: 20px; font-size: 12px; font-weight: 700">${Math.max(...avgs)}</span></div>
        </div>
        <div style="padding: 18px 22px; background: #FEF0F0">
          <div style="font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: .8px; color: #E53935; margin-bottom: 5px">Crítico</div>
          <div style="font-size: 16px; font-weight: 800; color: #E53935; line-height: 1; margin-top: 4px">${dimShort[avgs.indexOf(Math.min(...avgs))]}</div>
          <div style="margin-top: 7px"><span style="background: #FEF0F0; color: #E53935; border: 1px solid #FECACA; padding: 3px 10px; border-radius: 20px; font-size: 12px; font-weight: 700">${Math.min(...avgs)}</span></div>
        </div>
      </div>

      <!-- Tabla de dimensiones -->
      <div style="padding: 20px 32px 0">
        <div style="font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: .8px; color: #52736A; margin-bottom: 10px">Dimensiones de Calidad</div>
        <table style="width: 100%; border-collapse: collapse; border: 1px solid ${BORDER}; border-radius: 8px; overflow: hidden">
          <thead>
            <tr style="background: ${PURPLE}">
              <th style="${TH}; width: 55%">Dimensión</th>
              <th style="${THC}; width: 12%">Puntaje</th>
              <th style="${TH}">Barra de desempeño</th>
            </tr>
          </thead>
          <tbody>${dimRows}</tbody>
        </table>
      </div>

      <!-- Tabla de registros -->
      <div style="padding: 16px 32px 20px">
        <div style="font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: .8px; color: #52736A; margin-bottom: 10px">
          Historial de Reportes (${n} registros)
        </div>
        <table style="width: 100%; border-collapse: collapse; border: 1px solid ${BORDER}; border-radius: 8px; overflow: hidden">
          <thead>
            <tr style="background: ${PURPLE}">
              <th style="${TH}">Fecha</th>
              <th style="${TH}">Producto</th>
              <th style="${THC}">Precio</th>
              <th style="${THC}">Cal.</th>
              <th style="${THC}">C-P</th>
              <th style="${THC}">Hig.</th>
              <th style="${THC}">Var.</th>
              <th style="${THC}">Ali.</th>
              <th style="${THC}">Prom.</th>
              <th style="${TH}">Comentarios</th>
            </tr>
          </thead>
          <tbody>${tableRows}</tbody>
        </table>
      </div>

      <!-- Pie de página -->
      <div style="padding: 14px 32px; border-top: 1px solid ${BORDER}; display: flex; align-items: center; justify-content: space-between">
        <div style="font-size: 10px; color: #9CA3AF">Análisis de la Relación Calidad-Precio y el Impacto Nutricional de la Oferta Alimentaria – SENA 2026</div>
        <div style="font-size: 10px; color: #9CA3AF">Monitor Cafetería · ${today}</div>
      </div>

    </body>
    </html>`;

  const win = window.open('', '_blank', 'width=1200,height=860');
  win.document.write(html);
  win.document.close();
  setTimeout(() => { toast('✅ PDF listo para imprimir'); }, 400);
}


/* ============================================================
   UTILIDADES
   ============================================================ */

function esc(s) {
  return String(s)
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;');
}
