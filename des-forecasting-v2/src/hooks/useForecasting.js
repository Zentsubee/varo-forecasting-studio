import { useState, useCallback } from 'react';
import { desBrown, computeErrors, findBestAlpha, forecast } from '../utils/desBrown';
import { parseCSV } from '../utils/csvParser';
import { checkDESSuitability } from '../utils/suitabilityCheck';

const INITIAL = {
  status:       'idle',
  message:      'Upload CSV atau input data manual untuk memulai.',
  file:         null,
  rawRows:      null,
  periodLabel:  'Year',
  csvPreview:   '',
  result:       null,
  alphaTable:   [],
  suitability:  null,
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

  // ── Run Analysis (actual computation) ─────────────────────────
  const _doAnalysis = useCallback(() => {
    if (!state.rawRows) {
      patch({ status: 'error', message: '⚠ Belum ada data. Upload CSV atau input manual terlebih dahulu.' });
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
          title,
          labels,
          data,
          fitted,
          S1,
          S2,
          a_,
          b_,
          alpha: bestAlpha,
          mad,
          mse,
          mape,
          fcItems,
          periodLabel: state.periodLabel,
        };

        patch({
          status:     'done',
          message:    `✓ Done  ·  α=${bestAlpha}  ·  MAPE=${mape.toFixed(2)}%  ·  Forecast ${steps} periods`,
          result,
          alphaTable,
        });
      } catch (err) {
        patch({ status: 'error', message: `Error: ${err.message}` });
      }
    }, 60);
  }, [state.rawRows, state.periodLabel, steps, title]);

  // ── Run Analysis (with suitability check) ─────────────────────
  const runAnalysis = useCallback(() => {
    if (!state.rawRows) {
      patch({ status: 'error', message: '⚠ Belum ada data. Upload CSV atau input manual terlebih dahulu.' });
      return;
    }
    const values      = state.rawRows.map(r => r.value);
    const suitability = checkDESSuitability(values);
    patch({ suitability, showSuitModal: true });
  }, [state.rawRows]);

  // ── Confirm & proceed (called from modal) ────────────────────
  const confirmAnalysis = useCallback(() => {
    patch({ showSuitModal: false });
    setTimeout(_doAnalysis, 50);
  }, [_doAnalysis]);

  // ── Reset ─────────────────────────────────────────────────────
  const reset = useCallback(() => {
    setState({ ...INITIAL, message: 'Reset. Upload CSV atau input data manual untuk memulai.' });
  }, []);

  // ── Export CSV ───────────────────────────────────────────────
  const exportCSV = useCallback(() => {
    const r = state.result;
    if (!r) return;

    const rows = [
      ['Period', 'Actual Data', 'Fitted', 'Error', '|Error|', 'Error²', 'APE (%)'],
    ];

    r.data.forEach((act, i) => {
      if (i === 0) {
        rows.push([r.labels[i], act.toFixed(2), r.fitted[i].toFixed(2), '—', '—', '—', '—']);
        return;
      }
      const err = act - r.fitted[i];
      rows.push([
        r.labels[i],
        act.toFixed(2),
        r.fitted[i].toFixed(2),
        err.toFixed(2),
        Math.abs(err).toFixed(2),
        (err ** 2).toFixed(2),
        (Math.abs(err / act) * 100).toFixed(2) + '%',
      ]);
    });

    rows.push(['— FORECAST —', '', '', '', '', '', '']);
    r.fcItems.forEach(fc =>
      rows.push([fc.tahun, '—', fc.value.toFixed(2), '—', '—', '—', '—'])
    );

    const csv  = rows.map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `forecast_DES_alpha${r.alpha}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [state.result]);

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