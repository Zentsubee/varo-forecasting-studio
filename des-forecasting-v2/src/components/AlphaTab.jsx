import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts';
import { fmt } from '../utils/formatters';

const TH = ({ children }) => (
  <th className="px-3 py-2.5 text-[10px] font-mono font-bold text-cyan text-center
                 border-b border-navy-600 whitespace-nowrap tracking-wider">
    {children}
  </th>
);

const TD = ({ children, className = '' }) => (
  <td className={`px-3 py-2 text-[11px] font-mono text-center border-b border-navy-700/50 whitespace-nowrap ${className}`}>
    {children}
  </td>
);

export default function AlphaTab({ alphaTable }) {
  if (!alphaTable?.length) {
    return (
      <div className="flex items-center justify-center h-full text-muted font-mono text-sm">
        Run analysis first to see alpha comparison.
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-5">
      <div>
        <h3 className="text-xs font-mono font-bold text-cyan tracking-widest">
          Optimal Alpha Selection (Trial α = 0.1 — 0.9)
        </h3>
        <p className="text-[10px] font-mono text-muted mt-1">
          Combined score = average of normalized (MAPE + MSE + MAD) — lowest score wins
        </p>
      </div>

      {/* Bar chart of MAPE per alpha */}
      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={alphaTable} margin={{ top: 8, right: 20, left: 0, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#30363D" opacity={0.5} />
            <XAxis
              dataKey="alpha"
              tick={{ fill: '#8B949E', fontSize: 10, fontFamily: 'monospace' }}
              stroke="#30363D"
              tickFormatter={v => `α${v}`}
            />
            <YAxis
              tick={{ fill: '#8B949E', fontSize: 10, fontFamily: 'monospace' }}
              stroke="#30363D"
              tickFormatter={v => `${v.toFixed(1)}%`}
              width={50}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                return (
                  <div className="glass-card px-3 py-2 text-xs font-mono">
                    <p className="text-cyan font-bold mb-1">α = {label}</p>
                    <p className="text-ice">MAPE: {payload[0]?.value?.toFixed(4)}%</p>
                  </div>
                );
              }}
            />
            <Bar dataKey="mape" name="MAPE (%)" radius={[3, 3, 0, 0]}>
              {alphaTable.map((row) => (
                <Cell
                  key={row.alpha}
                  fill={row.best ? '#3FB950' : '#30363D'}
                  stroke={row.best ? '#3FB950' : 'transparent'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-navy-600">
        <table className="w-full">
          <thead className="bg-navy-900">
            <tr>
              <TH>Alpha (α)</TH>
              <TH>MAD</TH>
              <TH>MSE</TH>
              <TH>MAPE (%)</TH>
              <TH>Score</TH>
              <TH>Status</TH>
            </tr>
          </thead>
          <tbody>
            {alphaTable.map(row => (
              <tr
                key={row.alpha}
                className={`transition-colors hover:bg-navy-700/20
                  ${row.best ? 'bg-emerald/5' : ''}`}
              >
                <TD className={row.best ? 'text-emerald font-bold' : 'text-ice'}>{row.alpha}</TD>
                <TD className={row.best ? 'text-emerald' : 'text-muted'}>{fmt(row.mad, 4)}</TD>
                <TD className={row.best ? 'text-emerald' : 'text-muted'}>{fmt(row.mse, 4)}</TD>
                <TD className={row.best ? 'text-emerald' : 'text-muted'}>{fmt(row.mape, 4)}</TD>
                <TD className={row.best ? 'text-emerald' : 'text-muted'}>{fmt(row.score, 4)}</TD>
                <TD>
                  {row.best && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full
                                     bg-emerald/20 border border-emerald/40
                                     text-[9px] font-mono font-bold text-emerald tracking-widest">
                      ✓ OPTIMAL
                    </span>
                  )}
                </TD>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
