// Importación Excel y exportación CSV, en web/escritorio y móvil
import { Platform } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as XLSX from 'xlsx';
import { normExcelHeader, pad, todayKey } from './logic';

export async function pickSpreadsheet() {
  const res = await DocumentPicker.getDocumentAsync({
    type: [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'text/csv',
      'text/comma-separated-values',
      '*/*',
    ],
    copyToCacheDirectory: true,
    multiple: false,
  });
  if (res.canceled || !res.assets?.length) return null;
  const asset = res.assets[0];
  let buffer;
  if (Platform.OS === 'web' && asset.file) {
    buffer = await asset.file.arrayBuffer();
  } else {
    const { File } = require('expo-file-system');
    buffer = await new File(asset.uri).arrayBuffer();
  }
  return { name: asset.name, buffer };
}

export function readMatrix(buffer) {
  const wb = XLSX.read(new Uint8Array(buffer), { type: 'array', cellDates: true });
  const ws = wb.Sheets[wb.SheetNames[0]];
  return XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', raw: true });
}

export function excelDate(v) {
  if (v == null || v === '') return '';
  if (v instanceof Date && !isNaN(v)) return `${v.getFullYear()}-${pad(v.getMonth() + 1)}-${pad(v.getDate())}`;
  if (typeof v === 'number') { const d = XLSX.SSF.parse_date_code(v); if (d) return `${d.y}-${pad(d.m)}-${pad(d.d)}`; }
  const s = String(v).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const m = s.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);
  return m ? `${m[3]}-${pad(m[2])}-${pad(m[1])}` : '';
}
export function excelTime(v) {
  if (v == null || v === '') return '';
  if (v instanceof Date && !isNaN(v)) return `${pad(v.getHours())}:${pad(v.getMinutes())}`;
  if (typeof v === 'number') { const mins = Math.round((v % 1) * 1440); return `${pad(Math.floor(mins / 60) % 24)}:${pad(mins % 60)}`; }
  const m = String(v).trim().match(/^(\d{1,2})[:.](\d{2})$/);
  if (!m) return '';
  const hh = Number(m[1]), mm = Number(m[2]);
  return hh < 24 && mm < 60 ? `${pad(hh)}:${pad(mm)}` : '';
}
export function excelNum(v) {
  if (v == null || v === '') return '';
  if (typeof v === 'number') return Number.isFinite(v) ? v : '';
  let s = String(v).trim().replace(/\s/g, '');
  if (!s) return '';
  if (s.includes(',') && s.includes('.')) s = s.replace(/\./g, '').replace(',', '.'); else s = s.replace(',', '.');
  const n = Number(s);
  return Number.isFinite(n) ? n : '';
}

export function buildImportedRecord(row, map, panel) {
  // Acepta varios nombres de columna: usa el primero que tenga dato
  const get = (...names) => {
    for (const n of names) { const v = row[map[normExcelHeader(n)]]; if (v !== undefined && v !== null && v !== '') return v; }
    return '';
  };
  const ponton = String(get('PONTON') || '').trim().toUpperCase();
  const dischargeDate = excelDate(get('FECHA DESCARGA'));
  const arrivalDate = excelDate(get('FECHA RECALADA')) || dischargeDate || '';
  const monthDate = arrivalDate || todayKey();
  const start = excelTime(get('H. I.', 'HORA INICIO', 'HORA DE INICIO'));
  const end = excelTime(get('H. T.', 'HORA TERMINO', 'HORA DE TERMINO'));
  const species = {
    sardina: excelNum(get('SARDINA [TON]')), anchoveta: excelNum(get('ANCHOVETA [TON]')), jurel: excelNum(get('JUREL [TON]')),
    mote: excelNum(get('MOTE [TON]')), tritre: excelNum(get('TRITRE [TON]')), caballa: excelNum(get('CABALLA [TON]')),
    pampano: excelNum(get('PÁMPANO [TON]')), otros: excelNum(get('OTROS [TON]')),
  };
  const speciesSum = Object.values(species).reduce((a, v) => a + (Number(v) || 0), 0);
  let totalFinal = excelNum(get('TOTAL [TON]'));
  if (totalFinal === '') totalFinal = speciesSum;
  const raw = {};
  for (const [h, i] of Object.entries(map)) raw[h] = row[i] instanceof Date ? row[i].toISOString() : row[i] ?? '';
  return {
    section: panel, sectionLocked: true, isArrivalNotice: !dischargeDate && !start && !end,
    controller: String(get('CONTROLADOR') || '').trim(), ponton, arrivalDate, dischargeDate,
    month: String(get('MES') || Number(monthDate.slice(5, 7))).trim(),
    monthName: String(get('Nombre Mes') || '').trim(), boat: String(get('LANCHA') || '').trim(),
    destination: String(get('DESTINO PESCA', 'DESTINO DE PESCA') || '').trim(), eta: excelTime(get('ETA')), announced: excelNum(get('ANUNCIADO [TON]', 'TONELADAS ANUNCIADAS')),
    undL: excelNum(get('Und/L')), start, end,
    downloadDuration: String(get('TIEMPO DESCARGA') ?? ''), sernap: String(get('SERNAP') || '').trim(),
    activation: String(get('N°ACTV.', 'CODIGO DE ACTIVACION') ?? '').trim(), totalFinal, ...species, totalBackup: excelNum(get('TOTAL RESPALDO')),
    folio: String(get('Nº FOLIO') ?? '').trim(), sourceExcel: raw, sourceExcelColumns: Object.keys(map),
    importedFrom: 'Excel importado · ' + panel, finalValidated: !!end, created: new Date().toISOString(),
  };
}

// Cada grupo se cumple con cualquiera de sus nombres de columna
export const REQUIRED_GROUPS = [['LANCHA'], ['DESTINO PESCA', 'DESTINO DE PESCA'], ['N°ACTV.', 'CODIGO DE ACTIVACION'], ['ANUNCIADO [TON]', 'TONELADAS ANUNCIADAS'], ['ETA']];

// Exporta CSV (; separado, BOM UTF-8 para Excel)
export async function saveCsv(filename, rows) {
  const csv = '﻿' + rows.map((r) => r.map((v) => '"' + String(v ?? '').replace(/"/g, '""') + '"').join(';')).join('\r\n');
  if (Platform.OS === 'web') {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    return;
  }
  const { File, Paths } = require('expo-file-system');
  const Sharing = require('expo-sharing');
  const file = new File(Paths.cache, filename);
  if (file.exists) file.delete();
  file.create();
  file.write(csv);
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, { mimeType: 'text/csv', dialogTitle: filename, UTI: 'public.comma-separated-values-text' });
  }
}
