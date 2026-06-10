import {
  ComposedChart, Area, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ReferenceLine, ResponsiveContainer,
} from 'recharts';
import { fmtShort, fmt, mapeAccuracy, keyToHex } from '../utils/formatters';

const C = {
  border:  '#30363D',
  subtext: '#8B949E',
  text:    '#E6EDF3',
  card:    '#161B22',
  accent:  '#39D5FF',
  teal:    '#3FB950',
  orange:  '#F78166',
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card px-3 py-2.5 text-xs font-mono shadow-xl min-w-[160px]">
      <p className="text-cyan font-bold mb-2">Period: {label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex justify-between gap-4 mb-0.5">
          <span style={{ color: p.color }}>{p.name}</span>
          <span className="text-ice">{fmt(p.value)}</span>
        </div>
      ))}
    </div>
  );
};

export default function ChartTab({ result }) {
  if (!result) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-4 text-center">
        <span className="text-6xl text-navy-600 select-none">◈</span>
        <div>
          <p className="text-sm font-mono text-muted">Upload a CSV file and run analysis to see the forecast chart</p>
          <p className="text-xs font-mono text-navy-600 mt-1">Required columns: Year/Month · Value</p>
        </div>
      </div>
    );
  }

  const acc    = mapeAccuracy(result.mape);
  const accHex = keyToHex[acc.key];

  const chartData = [
    ...result.labels.map((lbl, i) => ({
      period: lbl,
      actual: result.data[i],
      fitted: i === 0 ? null : +result.fitted[i].toFixed(2),
    })),
    ...result.fcItems.map((fc) => ({
      period:   String(fc.tahun),
      forecast: +fc.value.toFixed(2),
    })),
  ];

  const lastHistPeriod = result.labels[result.labels.length - 1];

  return (
    <div className="h-full flex flex-col gap-4 animate-fade-in">
      {/* Sub-header */}
      <div className="text-center">
        <h2 className="text-sm font-mono font-bold text-ice">{result.title}</h2>
        <p className="text-[11px] font-mono text-muted mt-1">
          α = {result.alpha}  ·  MAPE = <span style={{ color: accHex }}>{result.mape.toFixed(2)}%</span>
          &ensp;(<span style={{ color: accHex }}>{acc.label}</span>)
          &ensp;·  MAD = {fmt(result.mad)}  ·  MSE = {fmt(result.mse)}
        </p>
      </div>

      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 16, right: 40, left: 10, bottom: 8 }}>
            <defs>
              <linearGradient id="gradActual" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={C.accent} stopOpacity={0.15} />
                <stop offset="95%" stopColor={C.accent} stopOpacity={0}    />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke={C.border} opacity={0.5} />

            <XAxis
              dataKey="period"
              stroke={C.border}
              tick={{ fill: C.subtext, fontSize: 10, fontFamily: 'monospace' }}
              interval="preserveStartEnd"
            />
            <YAxis
              stroke={C.border}
              tick={{ fill: C.subtext, fontSize: 10, fontFamily: 'monospace' }}
              tickFormatter={fmtShort}
              width={60}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontFamily: 'monospace', fontSize: 11, color: C.subtext }}
            />

            <ReferenceLine
              x={lastHistPeriod}
              stroke={C.border}
              strokeDasharray="4 4"
              label={{ value: 'Cutoff', fill: C.subtext, fontSize: 9, fontFamily: 'monospace', position: 'top' }}
            />

            <Area
              dataKey="actual"
              type="monotone"
              fill="url(#gradActual)"
              stroke={C.accent}
              strokeWidth={2}
              dot={{ r: 4, fill: C.accent, stroke: '#0D1117', strokeWidth: 1.5 }}
              activeDot={{ r: 6 }}
              name="Actual Data"
              connectNulls={false}
            />
            <Line
              dataKey="fitted"
              type="monotone"
              stroke={C.teal}
              strokeWidth={1.5}
              strokeDasharray="5 3"
              dot={{ r: 3, fill: C.teal }}
              name="DES Fitted"
              connectNulls={false}
            />
            <Line
              dataKey="forecast"
              type="monotone"
              stroke={C.orange}
              strokeWidth={2}
              dot={{ r: 6, fill: C.orange, stroke: '#0D1117', strokeWidth: 2 }}
              activeDot={{ r: 8 }}
              name="Forecast"
              connectNulls={false}
              label={{
                position: 'top',
                formatter: v => (v != null ? fmtShort(v) : ''),
                fill: C.orange,
                fontSize: 9,
                fontFamily: 'monospace',
              }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
