/**
 * Parse a CSV/TXT file into { label, value }[] rows.
 *
 * Accepted column names (case-insensitive):
 *   Period column : year | month | tahun | bulan | periode | period
 *   Value  column : value | jumlah | data | amount | total | nilai
 *
 * Separators: comma, semicolon, pipe, tab
 */
export function parseCSV(text) {
  const lines = text
    .trim()
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(Boolean);

  if (lines.length < 2) throw new Error('File too short — need at least 1 header row + 2 data rows.');

  const sep    = detectSep(lines[0]);
  const header = lines[0].toLowerCase().split(sep).map(h => h.trim().replace(/["']/g, ''));

  const periodIdx = header.findIndex(h =>
    ['year','month','tahun','bulan','periode','period'].some(k => h.includes(k))
  );
  const valueIdx = header.findIndex(h =>
    ['value','jumlah','data','amount','total','nilai'].some(k => h.includes(k))
  );

  if (periodIdx === -1)
    throw new Error(
      'Period column not found.\nUse column names: "Year", "Month", or "Period".'
    );
  if (valueIdx === -1)
    throw new Error(
      'Value column not found.\nUse column names: "Value", "Amount", or "Total".'
    );

  const rows = lines.slice(1).map((line, idx) => {
    const cols  = line.split(sep).map(c => c.trim().replace(/["']/g, ''));
    const label = cols[periodIdx] ?? '';
    const raw   = (cols[valueIdx] ?? '').replace(',', '.');
    const value = parseFloat(raw);

    if (isNaN(value))
      throw new Error(`Row ${idx + 2}: value "${cols[valueIdx]}" is not a valid number.`);

    return { label, value };
  }).filter(r => r.label !== '');

  if (rows.length < 3)
    throw new Error('At least 3 data rows are required for forecasting.');

  const isYear = rows.every(r => /^\d{4}$/.test(r.label));

  return { rows, periodLabel: isYear ? 'Year' : header[periodIdx], isYear };
}

function detectSep(line) {
  const counts = {
    ',':  (line.match(/,/g)  || []).length,
    ';':  (line.match(/;/g)  || []).length,
    '|':  (line.match(/\|/g) || []).length,
    '\t': (line.match(/\t/g) || []).length,
  };
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
}
