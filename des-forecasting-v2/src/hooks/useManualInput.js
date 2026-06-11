import { useState, useCallback } from 'react';

const MONTHLY_LABELS = [
  'Jan','Feb','Mar','Apr','Mei','Jun',
  'Jul','Agu','Sep','Okt','Nov','Des'
];

function generateDefaultRows(mode, count) {
  const rows = [];
  if (mode === 'yearly') {
    const startYear = new Date().getFullYear() - count + 1;
    for (let i = 0; i < count; i++) {
      rows.push({ label: String(startYear + i), value: '' });
    }
  } else {
    const now = new Date();
    let year = now.getFullYear();
    let monthIdx = now.getMonth(); // 0-based
    // start from (count) months ago
    let startMonth = monthIdx - count + 1;
    let startYear  = year;
    while (startMonth < 0) { startMonth += 12; startYear--; }
    for (let i = 0; i < count; i++) {
      const mIdx = (startMonth + i) % 12;
      const y    = startYear + Math.floor((startMonth + i) / 12);
      rows.push({ label: `${MONTHLY_LABELS[mIdx]} ${y}`, value: '' });
    }
  }
  return rows;
}

export function useManualInput() {
  const [mode, setMode]   = useState('yearly'); // 'yearly' | 'monthly'
  const [rows, setRows]   = useState(() => generateDefaultRows('yearly', 6));
  const [errors, setErrors] = useState({});

  // Switch mode → regenerate default rows
  const switchMode = useCallback((newMode) => {
    setMode(newMode);
    setRows(generateDefaultRows(newMode, 6));
    setErrors({});
  }, []);

  // Update a single cell
  const updateRow = useCallback((idx, field, val) => {
    setRows(prev => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: val };
      return next;
    });
    // Clear error for that row
    setErrors(prev => {
      const next = { ...prev };
      delete next[idx];
      return next;
    });
  }, []);

  // Add a row at the end
  const addRow = useCallback(() => {
    setRows(prev => {
      const last = prev[prev.length - 1];
      let nextLabel = '';
      if (mode === 'yearly') {
        const lastYear = parseInt(last?.label);
        nextLabel = isNaN(lastYear) ? '' : String(lastYear + 1);
      } else {
        // Attempt to auto-increment month
        if (last?.label) {
          const parts = last.label.split(' ');
          const mIdx  = MONTHLY_LABELS.indexOf(parts[0]);
          const y     = parseInt(parts[1]);
          if (mIdx !== -1 && !isNaN(y)) {
            const nextM = (mIdx + 1) % 12;
            const nextY = mIdx === 11 ? y + 1 : y;
            nextLabel = `${MONTHLY_LABELS[nextM]} ${nextY}`;
          }
        }
      }
      return [...prev, { label: nextLabel, value: '' }];
    });
  }, [mode]);

  // Remove a row by index
  const removeRow = useCallback((idx) => {
    setRows(prev => prev.filter((_, i) => i !== idx));
    setErrors(prev => {
      const next = {};
      Object.entries(prev).forEach(([k, v]) => {
        const ki = parseInt(k);
        if (ki < idx)       next[ki]     = v;
        else if (ki > idx)  next[ki - 1] = v;
      });
      return next;
    });
  }, []);

  // Validate & build output compatible with parseCSV output
  const compile = useCallback(() => {
    const newErrors = {};
    const labels = new Set();

    rows.forEach((r, i) => {
      if (!r.label.trim()) {
        newErrors[i] = 'Label kosong';
      } else if (labels.has(r.label.trim())) {
        newErrors[i] = 'Label duplikat';
      } else {
        labels.add(r.label.trim());
      }

      const num = parseFloat(String(r.value).replace(',', '.'));
      if (r.value === '' || isNaN(num)) {
        newErrors[i] = newErrors[i]
          ? newErrors[i] + ' & nilai kosong/invalid'
          : 'Nilai kosong atau bukan angka';
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return null;
    }

    setErrors({});
    const compiled = rows.map(r => ({
      label: r.label.trim(),
      value: parseFloat(String(r.value).replace(',', '.')),
    }));
    return {
      rows: compiled,
      periodLabel: mode === 'yearly' ? 'Year' : 'Month',
    };
  }, [rows, mode]);

  // Reset to default
  const resetManual = useCallback(() => {
    setRows(generateDefaultRows(mode, 6));
    setErrors({});
  }, [mode]);

  return {
    mode, switchMode,
    rows, updateRow, addRow, removeRow,
    errors,
    compile,
    resetManual,
  };
}