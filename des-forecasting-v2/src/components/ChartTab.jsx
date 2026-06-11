import {
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';
import {
  fmtShort,
  fmt,
  mapeAccuracy,
  keyToHex,
} from '../utils/formatters';

const C = {
  border: '#30363D',
  subtext: '#8B949E',
  text: '#E6EDF3',
  card: '#161B22',
  accent: '#39D5FF',
  teal: '#3FB950',
  orange: '#F78166',
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="glass-card px-3 py-2.5 text-xs font-mono shadow-xl min-w-[140px] max-w-[200px]">
      <p className="text-cyan font-bold mb-2 truncate">
        Period: {label}
      </p>

      {payload.map((p, i) => (
        <div key={i} className="flex justify-between gap-3 mb-0.5">
          <span
            style={{ color: p.color }}
            className="truncate"
          >
            {p.name}
          </span>

          <span className="text-ice flex-shrink-0">
            {fmt(p.value)}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function ChartTab({ result }) {
  if (!result) {
    return (
      <div className="h-full min-h-[280px] flex flex-col items-center justify-center gap-4 text-center px-4">
        <span className="text-5xl sm:text-6xl text-navy-600 select-none">
          ◈
        </span>

        <div>
          <p className="text-sm font-mono text-muted">
            Upload a CSV or input data manually, then run analysis
          </p>

          <p className="text-xs font-mono text-navy-600 mt-1">
            Required: Period · Value
          </p>
        </div>
      </div>
    );
  }

  const acc = mapeAccuracy(result.mape);
  const accHex = keyToHex[acc.key];

  const chartData = [
    ...result.labels.map((lbl, i) => ({
      period: lbl,
      actual: result.data[i],
      fitted: i === 0 ? null : +result.fitted[i].toFixed(2),
    })),
    ...result.fcItems.map((fc) => ({
      period: String(fc.tahun),
      forecast: +fc.value.toFixed(2),
    })),
  ];

  const lastHistPeriod =
    result.labels[result.labels.length - 1];

  return (
    <div className="h-full min-h-[320px] flex flex-col gap-3 sm:gap-4 animate-fade-in">
      {/* Sub-header */}
      <div className="text-center px-2">
        <h2 className="text-xs sm:text-sm font-mono font-bold text-ice leading-snug">
          {result.title}
        </h2>

        <p className="text-[10px] sm:text-[11px] font-mono text-muted mt-1 flex flex-wrap justify-center gap-x-2 gap-y-0.5">
          <span>α = {result.alpha}</span>
          <span>·</span>

          <span>
            MAPE ={' '}
            <span style={{ color: accHex }}>
              {result.mape.toFixed(2)}%
            </span>
          </span>

          <span className="hidden sm:inline">·</span>

          <span
            style={{ color: accHex }}
            className="hidden sm:inline"
          >
            {acc.label}
          </span>

          <span className="hidden sm:inline">·</span>

          <span className="hidden sm:inline">
            MAD = {fmt(result.mad)}
          </span>
        </p>
      </div>

      <div className="flex-1 min-h-[240px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{
              top: 12,
              right: 16,
              left: 0,
              bottom: 4,
            }}
          >
            <defs>
              <linearGradient
                id="gradActual"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="5%"
                  stopColor={C.accent}
                  stopOpacity={0.15}
                />
                <stop
                  offset="95%"
                  stopColor={C.accent}
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke={C.border}
              opacity={0.5}
            />

            <XAxis
              dataKey="period"
              stroke={C.border}
              tick={{
                fill: C.subtext,
                fontSize: 9,
                fontFamily: 'monospace',
              }}
              interval="preserveStartEnd"
              tickLine={false}
            />

            <YAxis
              stroke={C.border}
              tick={{
                fill: C.subtext,
                fontSize: 9,
                fontFamily: 'monospace',
              }}
              tickFormatter={fmtShort}
              width={48}
              tickLine={false}
            />

            <Tooltip content={<CustomTooltip />} />

            <Legend
              wrapperStyle={{
                fontFamily: 'monospace',
                fontSize: 10,
                color: C.subtext,
                paddingTop: 4,
              }}
            />

            <ReferenceLine
              x={lastHistPeriod}
              stroke={C.border}
              strokeDasharray="4 4"
              label={{
                value: 'Cutoff',
                fill: C.subtext,
                fontSize: 8,
                fontFamily: 'monospace',
                position: 'top',
              }}
            />

            <Area
              dataKey="actual"
              type="monotone"
              fill="url(#gradActual)"
              stroke={C.accent}
              strokeWidth={2}
              dot={{
                r: 3,
                fill: C.accent,
                stroke: '#0D1117',
                strokeWidth: 1.5,
              }}
              activeDot={{ r: 5 }}
              name="Actual Data"
              connectNulls={false}
            />

            <Line
              dataKey="fitted"
              type="monotone"
              stroke={C.teal}
              strokeWidth={1.5}
              strokeDasharray="5 3"
              dot={{
                r: 2,
                fill: C.teal,
              }}
              name="DES Fitted"
              connectNulls={false}
            />

            <Line
              dataKey="forecast"
              type="monotone"
              stroke={C.orange}
              strokeWidth={2}
              dot={{
                r: 5,
                fill: C.orange,
                stroke: '#0D1117',
                strokeWidth: 2,
              }}
              activeDot={{ r: 7 }}
              name="Forecast"
              connectNulls={false}
              label={{
                position: 'top',
                formatter: (v) =>
                  v != null ? fmtShort(v) : '',
                fill: C.orange,
                fontSize: 8,
                fontFamily: 'monospace',
              }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}