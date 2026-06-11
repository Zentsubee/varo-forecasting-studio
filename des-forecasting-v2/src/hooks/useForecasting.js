import { useState, useCallback } from 'react';
import { desBrown, computeErrors, findBestAlpha, forecast } from '../utils/desBrown';
import { parseCSV } from '../utils/csvParser';
import { checkDESSuitability } from '../utils/suitabilityCheck';
import * as XLSX from 'xlsx';

const INITIAL = {
  status:        'idle',
  message:       'Upload CSV atau input data manual untuk memulai.',
  file:          null,
  rawRows:       null,
  periodLabel:   'Year',
  csvPreview:    '',
  result:        null,
  alphaTable:    [],
  suitability:   null,
  showSuitModal: false,
};

export function useForecasting() {
  const [state, setState] = useState(INITIAL);
  const [steps, setSteps] = useState(5);
  const [title, setTitle] = useState('DES Brown Forecasting Analysis');

  const patch = (updates) => setState(s => ({ ...s, ...updates }));

  // ── Load CSV ──────────────────────────────────────────────────
  const loadFile = useCallback((file) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const text = ev.target.result;
        const { rows, periodLabel } = parseCSV(text);
        const lines = text.trim().split('\n').slice(0, 8).join('\n');
        const values      = rows.map(r => r.value);
        const suitability = checkDESSuitability(values);
        patch({
          status:        'loaded',
          message:       `✓ File loaded: ${file.name}  ·  ${rows.length} rows`,
          file:          { name: file.name, rows: rows.length },
          rawRows:       rows,
          periodLabel,
          csvPreview:    lines,
          result:        null,
          alphaTable:    [],
          suitability,
          showSuitModal: true,
        });
      } catch (err) {
        patch({ status: 'error', message: `Error: ${err.message}`, result: null });
      }
    };
    reader.readAsText(file);
  }, []);

  // ── Load Manual Input ─────────────────────────────────────────
  const loadManual = useCallback(({ rows, periodLabel }) => {
    try {
      if (!rows || rows.length < 3) {
        patch({ status: 'error', message: '⚠ Minimal 3 baris data diperlukan.' });
        return;
      }
      const values      = rows.map(r => r.value);
      const suitability = checkDESSuitability(values);
      patch({
        status:        'loaded',
        message:       `✓ Data manual dimuat  ·  ${rows.length} baris`,
        file:          { name: 'Input Manual', rows: rows.length },
        rawRows:       rows,
        periodLabel,
        csvPreview:    rows.slice(0, 8).map(r => `${r.label.padEnd(12)}${r.value}`).join('\n'),
        result:        null,
        alphaTable:    [],
        suitability,
        showSuitModal: true,
      });
    } catch (err) {
      patch({ status: 'error', message: `Error: ${err.message}` });
    }
  }, []);

  // ── Dismiss modal ─────────────────────────────────────────────
  const closeSuitModal = useCallback(() => {
    patch({ showSuitModal: false });
  }, []);

  // ── Run Analysis ──────────────────────────────────────────────
  const _doAnalysis = useCallback(() => {
    if (!state.rawRows) {
      patch({ status: 'error', message: '⚠ Belum ada data.' });
      return;
    }
    patch({ status: 'processing', message: 'Optimizing alpha…' });

    setTimeout(() => {
      try {
        const data   = state.rawRows.map(r => r.value);
        const labels = state.rawRows.map(r => r.label);

        const { bestAlpha, alphaTable } = findBestAlpha(data);
        const { a_, b_, fitted, S1, S2 } = desBrown(data, bestAlpha);
        const { mad, mse, mape }          = computeErrors(data, fitted);

        const lastLabel = labels[labels.length - 1];
        const isYear    = /^\d{4}$/.test(lastLabel);
        const fcItems   = forecast(a_, b_, isYear ? parseInt(lastLabel) : labels.length, steps);

        const result = {
          title, labels, data, fitted, S1, S2,
          a_, b_, alpha: bestAlpha,
          mad, mse, mape, fcItems,
          periodLabel: state.periodLabel,
        };

        patch({
          status:    'done',
          message:   `✓ Done  ·  α=${bestAlpha}  ·  MAPE=${mape.toFixed(2)}%  ·  Forecast ${steps} periods`,
          result,
          alphaTable,
        });
      } catch (err) {
        patch({ status: 'error', message: `Error: ${err.message}` });
      }
    }, 60);
  }, [state.rawRows, state.periodLabel, steps, title]);

  const runAnalysis = useCallback(() => {
    if (!state.rawRows) {
      patch({ status: 'error', message: '⚠ Belum ada data.' });
      return;
    }
    const values      = state.rawRows.map(r => r.value);
    const suitability = checkDESSuitability(values);
    patch({ suitability, showSuitModal: true });
  }, [state.rawRows]);

  const confirmAnalysis = useCallback(() => {
    patch({ showSuitModal: false });
    setTimeout(_doAnalysis, 50);
  }, [_doAnalysis]);

  const reset = useCallback(() => {
    setState({ ...INITIAL, message: 'Reset. Upload CSV atau input data manual untuk memulai.' });
  }, []);

  // ── Export Excel ─────────────────────────────────────────────
  const exportCSV = useCallback(() => {
    const r = state.result;
    if (!r) return;

    const wb = XLSX.utils.book_new();

    // ─────────────────────────────────────────────
    // SHEET 1 — Ringkasan & Tabel Hasil
    // ─────────────────────────────────────────────
    const periodLabel = r.periodLabel ?? 'Period';

    const sheetData = [];

    // Judul laporan
    sheetData.push([r.title]);
    sheetData.push(['Metode: Double Exponential Smoothing (Brown)']);
    sheetData.push([]);

    // Ringkasan parameter
    sheetData.push(['RINGKASAN ANALISIS']);
    sheetData.push(['Parameter', 'Nilai']);
    sheetData.push(['Optimal Alpha (α)', r.alpha]);
    sheetData.push(['MAPE (%)', parseFloat(r.mape.toFixed(4))]);
    sheetData.push(['MSE', parseFloat(r.mse.toFixed(4))]);
    sheetData.push(['MAD', parseFloat(r.mad.toFixed(4))]);
    sheetData.push(['Jumlah Data Historis', r.data.length]);
    sheetData.push(['Jumlah Periode Forecast', r.fcItems.length]);
    sheetData.push([]);

    // Header tabel data
    sheetData.push(['TABEL HASIL PERAMALAN']);
    sheetData.push([
      periodLabel,
      'Data Aktual',
      'Nilai Fitted (Ŷ)',
      'Error (Y - Ŷ)',
      '|Error|',
      'Error Kuadrat',
      'APE (%)',
    ]);

    // Baris data aktual
    r.data.forEach((act, i) => {
      if (i === 0) {
        sheetData.push([
          r.labels[i],
          act,
          parseFloat(r.fitted[i].toFixed(4)),
          '-', '-', '-', '-',
        ]);
        return;
      }
      const err  = act - r.fitted[i];
      const ape  = Math.abs(err / act) * 100;
      sheetData.push([
        r.labels[i],
        act,
        parseFloat(r.fitted[i].toFixed(4)),
        parseFloat(err.toFixed(4)),
        parseFloat(Math.abs(err).toFixed(4)),
        parseFloat((err ** 2).toFixed(4)),
        parseFloat(ape.toFixed(4)),
      ]);
    });

    sheetData.push([]);

    // Header tabel forecast
    sheetData.push(['HASIL FORECAST']);
    sheetData.push([periodLabel, 'Nilai Forecast']);
    r.fcItems.forEach(fc => {
      sheetData.push([String(fc.tahun), parseFloat(fc.value.toFixed(4))]);
    });

    const ws1 = XLSX.utils.aoa_to_sheet(sheetData);

    // Lebar kolom sheet 1
    ws1['!cols'] = [
      { wch: 16 }, // Period
      { wch: 14 }, // Aktual
      { wch: 16 }, // Fitted
      { wch: 16 }, // Error
      { wch: 12 }, // |Error|
      { wch: 16 }, // Error²
      { wch: 10 }, // APE
    ];

    XLSX.utils.book_append_sheet(wb, ws1, 'Hasil Analisis');

    // ─────────────────────────────────────────────
    // SHEET 2 — Tabel Alpha
    // ─────────────────────────────────────────────
    if (state.alphaTable && state.alphaTable.length > 0) {
      const alphaData = [];
      alphaData.push(['PERBANDINGAN NILAI ALPHA']);
      alphaData.push([]);
      alphaData.push(['Alpha (α)', 'MAPE (%)', 'MSE', 'MAD']);

      state.alphaTable.forEach(row => {
        alphaData.push([
          row.alpha,
          parseFloat(row.mape.toFixed(4)),
          parseFloat(row.mse.toFixed(4)),
          parseFloat(row.mad.toFixed(4)),
        ]);
      });

      const ws2 = XLSX.utils.aoa_to_sheet(alphaData);
      ws2['!cols'] = [
        { wch: 12 },
        { wch: 12 },
        { wch: 14 },
        { wch: 12 },
      ];
      XLSX.utils.book_append_sheet(wb, ws2, 'Alpha Test');
    }

    // ─────────────────────────────────────────────
    // SHEET 3 — Data Mentah
    // ─────────────────────────────────────────────
    const rawData = [];
    rawData.push(['DATA MENTAH INPUT']);
    rawData.push([]);
    rawData.push([periodLabel, 'Nilai']);
    r.data.forEach((val, i) => {
      rawData.push([r.labels[i], val]);
    });

    const ws3 = XLSX.utils.aoa_to_sheet(rawData);
    ws3['!cols'] = [{ wch: 16 }, { wch: 14 }];
    XLSX.utils.book_append_sheet(wb, ws3, 'Data Mentah');

    // ─────────────────────────────────────────────
    // Download file
    // ─────────────────────────────────────────────
    const safeName = r.title.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 40);
    XLSX.writeFile(wb, `${safeName}_alpha${r.alpha}.xlsx`);

  }, [state.result, state.alphaTable]);

  return {
    ...state,
    steps,
    setSteps,
    title,
    setTitle,
    loadFile,
    loadManual,
    runAnalysis,
    confirmAnalysis,
    closeSuitModal,
    reset,
    exportCSV,
  };
}