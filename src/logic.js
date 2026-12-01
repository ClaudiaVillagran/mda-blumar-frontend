// Lógica de negocio portada 1:1 desde monitor_descargas_artesanales_v38.html

export const PANELS = ['TTP', 'SAN VICENTE', 'CORONEL'];
export const DATA_PANELS = ['CORONEL', 'TTP', 'SAN VICENTE'];

export const panelPontoons = {
  TTP: ['YOMA MARIA ISABEL', 'YOMA FIJA'],
  'SAN VICENTE': ['PONTON RÍO PUELO', 'PONTÓN PULPO'],
  CORONEL: ['PONTÓN FREIA', 'PONTON FREIA', 'PONTON ESTRELLA', 'PONTON THOR'],
};

export const dropdownOptions = {
  boat: ['ADRIANA', 'ADRIANA IX', 'ADRIANA X', 'AGUSTINA F', 'ALONSO I', 'ANA BELEN', 'ANGELA VALENTINA', 'ANITA', 'AURORA I', 'BEATRIZ', 'BENDICION II', 'CANAAN', 'CARLA AGUSTIN', 'CARLOS PATRICIO', 'CECILIA III', 'CHUMINGO', 'CLAUDIO', 'CRISTIAN ANTONIO', 'CRISTINA', 'DANIA AYRINA II', 'DEMETRIO N', 'DON ALONSO', 'DON AUGUSTO', 'DON BOSCO', 'DON CHEMO', 'DON CHELO II', 'DON DANIEL I', 'DON ENRI', 'DON ISMAEL', 'DON JAIME', 'DON JASON', 'DON JOAQUIN II', 'DON JORGE MP', 'DON JOSE L I', 'DON JUAN C', 'DON JUAN I', 'DON JULIAN', 'DON LUIS D', 'DON MATEO', 'DON NENE II', 'DON NORMA', 'DON ORLANDO', 'DON PASCUAL II', 'DON PEDRITO', 'DON POLACO', 'DON RAIMUNDO', 'DON ROBERT', 'DON RODRIGO B', 'DON RUBEN', 'DOÑA ISABEL I', 'ENZO NICOLAS I', 'ESPERANZA EN DIOS', 'FELIPE R', 'HURACAN I', 'JERUSALEN I', 'JORGE ANDRES', 'JOSUE SEGUNDO', 'KIPPERNES', 'L MAXIMILIANO I', 'L.MAXIMILIANO', 'LA DONCELLA I', 'LAGO RANCO', 'LERITO', 'LONQUIMAY', 'MAGDALENA II', 'MARCELA E', 'MARCO POLO', 'MARIA ISABEL', 'MARIA JESUS III', 'MARIA TRINIDAD', 'MARISELA I', 'MARISOL I', 'MARTIN RENATO', 'MATEO EMILIANO', 'MATIAS NICOLAS', 'MATILDA', 'MAULINA V', 'MONSERRAT I', 'NEBRASKA', 'NEUQUEN', 'R.ISABEL II', 'REY DAVID I', 'REY DE REYES', 'RIEKA I', 'RODRIGO I', 'ROSA MARCELA II', 'SADAN', 'SALOMON I', 'SANDRITA I', 'SANTA TERESITA III', 'SOFIA A', 'SRA MARIOLY', 'STA ELENA', 'STA NATALIA II', 'SUSANA 1', 'TERESITA II', 'TIARE', 'TIO CHITO', 'TITAN DEL MAR II', 'TOCONAO', 'TSUNAMI S', 'VICTOR GUILLERMO', 'YENNY', 'YENNY VALESKA II', 'DON MANUEL', 'MARISOL III', 'DIOSA DEL MAR', 'DON ELENO', 'VALERI ALBERTO', 'ANA NURY', 'MAMI NELLY', 'ANA MARIA', 'NICOLAS AGUSTIN', 'MATEO ABDON', 'ABED-NEGO', 'UZIEL IV', 'MARIA BERNARDA II', 'ISABEL V', 'JOSEFA ANTONIA', 'DOÑA MERCEDES B', 'GENERADOR MARIA ISABEL', 'ALASKA I', 'VENTISQUERO', 'RAUL CESAR', 'SORAYA I', 'CONSUELO MARIBEL', 'MATEO A', 'MAR DE LIGURIA', 'NELLY', 'PEDRO ELIASER', 'BARBARITA', 'RAINIER ALEJANDRO', 'AURORA PAULETTE', 'RELAMPAGO', 'DON DOMINGO S', 'MAR DE BERING', 'JOSEFA III', 'FELIPE RICARDO', 'CRISTIAN GUILLERMO', 'NANO YEMO', 'MARIA BRISTELA', 'DON ISAAC I', 'JULIETA IGNACIA', 'DOMENICA', 'CRISTOBAL', 'SARAY ESMERALDA', 'SIXTO ABRAHAM I', 'BENJAMIN M', 'RUTH M', 'DON GOYO', 'VIVICITA I', 'ABRAHAM ANTONIO', 'JEAN CARLOS', 'GALILLEA', 'MARIANO -A', 'SRA. CELINDA', 'KORMORAN II', 'JUAN FELIPE', 'FLORENCIA', 'ANA BELEN I', 'DON SIXTO', 'EDEN I', 'ARMANDO-S', 'DON PEDRO I', 'DON SEBA - I', 'MOISES ABRAHAM', 'ROLANDO R', 'MARIA ISABEL II', 'CARLOS BELART', 'MARY ALEJANDRA', 'CAPELLO', 'CARLOS S', 'SRA MARIOLY R', 'DANIEL JOSUE', 'KATHERINE III', 'DON DANIEL II', 'MEGHAN ABIGAIL', 'MAURICIO F', 'ABIEL A', 'FRANCISCO JAVIER', 'DON PAYEYE', 'DON GUME', 'DIEGO BENJAMIN I', 'REY SALOMON', 'FLOPY S', 'BAYRON DAVID I', 'JOHANA II', 'DON ANSELMO III', 'SUSANA R'],
  ponton: ['YOMA MARIA ISABEL', 'YOMA FIJA', 'PONTON RÍO PUELO', 'PONTÓN PULPO', 'PONTÓN FREIA', 'PONTON FREIA', 'PONTON ESTRELLA', 'PONTON THOR'],
  controller: ['ALEJANDRO VARELA', 'ALEXANDRA GUZMAN', 'GUSTAVO VENEGAS', 'HANS SILVA', 'CRISTIAN SILVA', 'RICARDO ABURTO', 'RODOLFO VARELA', 'AIDA PEÑA', 'JOSE CARMONA', 'GUILLERMO FIGUEROA', 'JAIME CISTERNA', 'OSCAR BEDOYA', 'RUDY FERNANDEZ', 'CARLOS BEDOYA', 'MATIAS VILLAGRAN'],
  sernap: ['SERNAP', 'ME'],
  destination: ['CAMANCHACA S.A.', 'ORIZON S.A.', 'Planta Harina Coronel', 'Planta Harina San Vicente', 'Planta Congelado San Vicente', 'Planta Congelado Rocuant', 'Planta Harina Corral', 'FOODCORP S.A'],
};

export const speciesFields = [
  ['sardina', 'SARDINA [TON]'], ['anchoveta', 'ANCHOVETA [TON]'], ['jurel', 'JUREL [TON]'], ['mote', 'MOTE [TON]'],
  ['tritre', 'TRITRE [TON]'], ['caballa', 'CABALLA [TON]'], ['pampano', 'PÁMPANO [TON]'], ['otros', 'OTROS [TON]'],
];
export const speciesLabel = (l) => l.replace(' [TON]', '');

export const LEGACY_HEADERS = ['Und/L', 'Columna1', 'Nombre Mes', 'IMPUTADO A RES N°', 'OBSERVACIONES', 'Permanencia en Bahía [h:mm]', 'Tiempo de Descarga [h:mm]', 'Tiempo cambio de Lancha [h:mm]', 'Para Ton/H', 'Eficiencia Descarga [Ton/h]', 'TOTAL RESPALDO'];

// Copia de las listas originales, antes de aplicar los cambios guardados
const BASE = { ponton: { ...panelPontoons }, options: { ...dropdownOptions } };
delete BASE.options.ponton; // los pontones se manejan por punto de descarga

const norm = (v) => String(v ?? '').trim().normalize('NFD').replace(/[̀-ͯ]/g, '').toLocaleUpperCase('es-CL');
export const normalizeFilter = (v) => String(v ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
export const normExcelHeader = (v) => String(v ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9]/g, '');

export const normSpaces = (v) => norm(v).replace(/\s+/g, ' ');
// Busca en las listas vigentes y, si el pontón fue quitado, en las originales (los registros históricos no cambian de sección)
const panelByPontoon = (ponton) => {
  const p = normSpaces(ponton);
  return [panelPontoons, BASE.ponton].map((src) => PANELS.find((k) => src[k].some((x) => normSpaces(x) === p))).find(Boolean);
};
export function inferSection(destination, ponton) {
  const dest = norm(destination);
  if (/SAN\s*VICENTE/.test(dest)) return 'SAN VICENTE';
  if (/CORONEL/.test(dest)) return 'CORONEL';
  return panelByPontoon(ponton) || 'TTP';
}
export function panelForRecord(r) {
  const explicit = String(r?.section || '').trim().toUpperCase();
  if (r?.sectionLocked && PANELS.includes(explicit)) return explicit;
  return panelByPontoon(r?.ponton) || (PANELS.includes(explicit) ? explicit : inferSection(r?.destination, r?.ponton));
}

// ---- Listas editables: base de la app + agregados − eliminados (guardados en el servidor) ----
const same = (a, b) => String(a).toLocaleUpperCase('es-CL') === String(b).toLocaleUpperCase('es-CL');
export const sameItem = same;
export const catalogKey = (type, panel) => (type === 'ponton' ? 'ponton:' + panel : type);
export const catalogList = (type, panel) => (type === 'ponton' ? panelPontoons[panel] : dropdownOptions[type]) || [];
export function applyCatalogs(list) {
  const build = (base, key) => {
    const c = (list || []).find((x) => x.key === key) || { added: [], removed: [] };
    const all = [...base, ...c.added.filter((v) => !base.some((b) => same(b, v)))];
    return [...new Set(all)].filter((v) => !c.removed.some((x) => same(x, v)));
  };
  Object.keys(BASE.options).forEach((k) => { dropdownOptions[k] = build(BASE.options[k], k); });
  PANELS.forEach((p) => { panelPontoons[p] = build(BASE.ponton[p], 'ponton:' + p); });
}

export const pad = (n) => String(n).padStart(2, '0');
export function todayKey() { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
export function currentTime() { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; }
export function recordDay(r) { return String(r.dischargeDate || r.arrivalDate || (r.created || '').slice(0, 10) || ''); }
export function status(r) { return r.end && r.finalValidated ? 'done' : r.start ? 'live' : 'waiting'; }
export function statusLabel(r) { const s = status(r); return s === 'waiting' ? 'EN ESPERA' : s === 'live' ? 'EN DESCARGA' : 'FINALIZADA'; }
export function currentDayRecords(list) {
  const today = todayKey();
  return list.filter((r) => {
    if (status(r) === 'done') return String(r.dischargeDate || r.arrivalDate || '') === today;
    // Las recaladas pendientes y las descargas en proceso siguen visibles aunque
    // hayan comenzado antes, hasta que se finalicen. Las futuras no se muestran.
    const arrival = String(r.arrivalDate || r.dischargeDate || (r.created || '').slice(0, 10) || '');
    return !!arrival && arrival <= today;
  });
}
export function recordDateTime(r) { return `${r.dischargeDate || r.arrivalDate || recordDay(r)}T${r.end || r.start || r.eta || '00:00'}:00`; }
export function panelLabel(p) {
  return p === 'TTP' ? 'Operación TTP · YOMA MARIA ISABEL / YOMA FIJA'
    : p === 'SAN VICENTE' ? 'Operación SAN VICENTE · PONTON RÍO PUELO / PONTÓN PULPO'
      : 'Operación CORONEL · PONTÓN FREIA';
}
export function monthFromDate(date) { if (!date) return ''; const d = new Date(date + 'T12:00:00'); return isNaN(d) ? '' : String(d.getMonth() + 1); }
export function datefmt(v) { if (!v) return '—'; const d = new Date(v + 'T12:00:00'); return isNaN(d) ? v : `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`; }
export const timefmt = (v) => v || '—';
export function duration(r) {
  if (!r.start || !r.end) return '—';
  const [sh, sm] = r.start.split(':').map(Number), [eh, em] = r.end.split(':').map(Number);
  let mins = (eh * 60 + em) - (sh * 60 + sm); if (mins < 0) mins += 1440;
  return `${Math.floor(mins / 60)} h ${mins % 60} min`;
}
export function totalSpecies(r) { return speciesFields.reduce((s, [k]) => s + (Number(r[k]) || 0), 0); }
export function total(r) { return Number(r.totalFinal || totalSpecies(r)) || 0; }

// Formato chileno: 1.234,567
export function fmt(n, min = 3, max = 3) {
  const v = Number(n) || 0;
  const neg = v < 0; const fixed = Math.abs(v).toFixed(max);
  let [int, dec = ''] = fixed.split('.');
  dec = dec.replace(/0+$/, ''); while (dec.length < min) dec += '0';
  int = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (neg ? '-' : '') + int + (dec ? ',' + dec : '');
}
export const fmtT = (n) => fmt(n) + ' t';

export function parseTonnes(raw, label, blankAsZero = true) {
  const v = String(raw ?? '').trim().replace(',', '.');
  if (v === '') return blankAsZero ? { ok: true, milli: 0, value: 0 } : { ok: false, error: 'Ingresa ' + label + '.' };
  if (!/^\d+(?:\.\d{1,3})?$/.test(v)) return { ok: false, error: label + ' debe ser un número no negativo con máximo tres decimales.' };
  const milli = Math.round(Number(v) * 1000);
  if (!Number.isSafeInteger(milli)) return { ok: false, error: label + ' está fuera del rango permitido.' };
  return { ok: true, milli, value: milli / 1000 };
}

// Valida especies vs total. Devuelve {ok, values, total} o {ok:false, error}
export function checkFinal(obj) {
  const values = {}; let sumMilli = 0;
  for (const [k, label] of speciesFields) {
    const p = parseTonnes(obj[k], label, true);
    if (!p.ok) return { ok: false, error: p.error };
    values[k] = p.value; sumMilli += p.milli;
  }
  const raw = String(obj.totalFinal ?? '').trim();
  const t = raw === '' ? { ok: true, milli: sumMilli, value: sumMilli / 1000 } : parseTonnes(raw, 'toneladas totales', false);
  if (!t.ok) return { ok: false, error: t.error };
  if (sumMilli !== t.milli) {
    const diff = Math.abs(sumMilli - t.milli) / 1000;
    return { ok: false, error: `La suma de las especies (${fmtT(sumMilli / 1000)}) no coincide con el total (${fmtT(t.milli / 1000)}). Diferencia: ${fmtT(diff)}.` };
  }
  return { ok: true, values, total: t.value };
}

export function validDropdowns(values, keys, activePanel) {
  for (const [key, label] of keys) {
    const v = String(values[key] ?? '').trim();
    const allowed = key === 'ponton' ? panelPontoons[activePanel] || [] : dropdownOptions[key] || [];
    if (v && !allowed.includes(v)) return 'Selecciona una opción válida para ' + label;
  }
  return null;
}

export function legacyExcelValue(r, header) {
  const key = normExcelHeader(header);
  return r.sourceExcel && Object.prototype.hasOwnProperty.call(r.sourceExcel, key) ? r.sourceExcel[key] : '';
}

// La misma activación puede existir en puntos distintos: la sección forma parte de la clave.
// Debe coincidir con fingerprint() del backend.
export function importFingerprint(r) {
  const n = normSpaces;
  const date = r.dischargeDate || r.arrivalDate || '';
  let key;
  if (r.activation) key = ['ACT:' + n(r.activation), 'BOAT:' + n(r.boat), 'DATE:' + date, 'PONTON:' + n(r.ponton), 'ETA:' + n(r.eta), 'DEST:' + n(r.destination), 'ANN:' + n(r.announced)].join('|');
  else if (r.folio) key = 'FOL:' + n(r.ponton) + '|' + n(r.folio);
  else key = ['DATE:' + date, 'BOAT:' + n(r.boat), 'PONTON:' + n(r.ponton), 'START:' + n(r.start), 'END:' + n(r.end), 'TOTAL:' + n(r.totalFinal), 'ETA:' + n(r.eta)].join('|');
  return 'SECTION:' + n(r.section || panelForRecord(r)) + '|' + key;
}

export function speciesText(r) {
  return speciesFields.filter(([k]) => Number(r[k]) > 0).map(([k, l]) => `${speciesLabel(l)}: ${fmt(r[k], 0, 3)} t`).join(' · ');
}

export const chartPalette = ['#1769a7', '#e28b26', '#26945d', '#8b62b5', '#d35f69', '#28a6a1', '#8a9b36', '#64748b'];

export function longDate() {
  const d = new Date();
  const days = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const months = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  return `${days[d.getDay()]}, ${pad(d.getDate())} de ${months[d.getMonth()]} de ${d.getFullYear()}`;
}
