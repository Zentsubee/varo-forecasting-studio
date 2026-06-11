import { fmt } from '../utils/formatters';

const TH = ({ children, className = '' }) => (
  <th
    className={`px-2 sm:px-3 py-2 sm:py-2.5 text-[9px] sm:text-[10px] font-mono font-bold text-cyan
                  text-center border-b border-navy-600 whitespace-nowrap tracking-wider ${className}`}
  >
    {children}
  </th>
);

const TD = ({ children, className = '' }) => (
  <td
    className={`px-2 sm:px-3 py-1.5 sm:py-2 text-[10px] sm:text-[11px] font-mono text-center
                  border-b border-navy-700/50 whitespace-nowrap ${className}`}
  >
    {children}
  </td>
);

export default function TableTab({ result }) {
  if (!result) {
    return (
      <div className="flex items-center justify-center h-full min-h-[200px] text-muted font-mono text-sm text-center px-4">
        Run analysis first to see results.
      </div>
    );
  }

  const n = result.data.length - 1;
  let absSum = 0,
    sqSum = 0,
    apeSum = 0;

  for (let i = 1; i < result.data.length; i++) {
    const err = result.data[i] - result.fitted[i];
    absSum += Math.abs(err);
    sqSum += err ** 2;
    apeSum += Math.abs(err / result.data[i]) * 100;
  }

  return (
    <div className="animate-fade-in space-y-3">
      <div>
        <h3 className="text-xs font-mono font-bold text-cyan tracking-widest">
          DES Brown Results Table
        </h3>

        <p className="text-[10px] font-mono text-muted mt-1">
          Row 1 is the initialization period — error metrics start from row 2.
        </p>
      </div>

      {/* Scrollable table wrapper */}
      <div className="overflow-x-auto rounded-lg border border-navy-600 -mx-1 sm:mx-0">
        <table className="w-full min-w-[520px]">
          <thead className="bg-navy-900">
            <tr>
              <TH>Period</TH>
              <TH>Actual</TH>
              <TH>Fitted (Ŷ)</TH>
              <TH>Error</TH>
              <TH>|Error|</TH>
              <TH className="hidden sm:table-cell">Error²</TH>
              <TH>APE (%)</TH>
            </tr>
          </thead>

          <tbody>
            {/* Init row */}
            <tr className="bg-navy-950/40 hover:bg-navy-700/20 transition-colors">
              <TD className="text-muted">{result.labels[0]}</TD>
              <TD className="text-ice">{fmt(result.data[0])}</TD>
              <TD className="text-muted">{fmt(result.fitted[0])}</TD>
              <TD className="text-muted">—</TD>
              <TD className="text-muted">—</TD>
              <TD className="text-muted hidden sm:table-cell">—</TD>
              <TD className="text-muted">—</TD>
            </tr>

            {result.data.slice(1).map((act, idx) => {
              const i = idx + 1;
              const err = act - result.fitted[i];
              const ape = Math.abs(err / act) * 100;
              const pos = err >= 0;

              return (
                <tr
                  key={i}
                  className="hover:bg-navy-700/20 transition-colors"
                >
                  <TD className="text-muted">{result.labels[i]}</TD>

                  <TD className="text-ice">{fmt(act)}</TD>

                  <TD className="text-ice">
                    {fmt(result.fitted[i])}
                  </TD>

                  <TD className={pos ? 'text-emerald' : 'text-coral'}>
                    {pos ? '+' : ''}
                    {fmt(err)}
                  </TD>

                  <TD className="text-amber">
                    {fmt(Math.abs(err))}
                  </TD>

                  <TD className="text-muted hidden sm:table-cell">
                    {fmt(err ** 2)}
                  </TD>

                  <TD
                    className={
                      ape < 10
                        ? 'text-emerald'
                        : ape < 20
                        ? 'text-amber'
                        : 'text-coral'
                    }
                  >
                    {ape.toFixed(2)}%
                  </TD>
                </tr>
              );
            })}

            {/* Average row */}
            <tr className="bg-amber/5 font-bold">
              <TD className="text-amber font-bold border-t border-amber/30">
                AVG
              </TD>

              <TD className="border-t border-amber/30 text-muted">
                —
              </TD>

              <TD className="border-t border-amber/30 text-muted">
                —
              </TD>

              <TD className="border-t border-amber/30 text-muted">
                —
              </TD>

              <TD className="border-t border-amber/30 text-amber">
                {fmt(absSum / n, 4)}
              </TD>

              <TD className="border-t border-amber/30 text-amber hidden sm:table-cell">
                {fmt(sqSum / n, 4)}
              </TD>

              <TD className="border-t border-amber/30 text-amber">
                {(apeSum / n).toFixed(4)}%
              </TD>
            </tr>

            {/* Forecast separator */}
            <tr>
              <td
                colSpan={7}
                className="py-2 text-center text-[10px] font-mono font-bold
                                         text-navy-500 tracking-[0.3em] border-t border-navy-600"
              >
                ─── FORECAST ───
              </td>
            </tr>

            {result.fcItems.map((fc, i) => (
              <tr
                key={`fc-${i}`}
                className="bg-coral/5 hover:bg-coral/10 transition-colors"
              >
                <TD className="text-coral font-bold">
                  {fc.tahun}
                </TD>

                <TD className="text-muted">—</TD>

                <TD className="text-coral font-bold">
                  {fmt(fc.value)}
                </TD>

                <TD className="text-muted">—</TD>

                <TD className="text-muted">—</TD>

                <TD className="text-muted hidden sm:table-cell">
                  —
                </TD>

                <TD className="text-muted">—</TD>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile hint */}
      <p className="text-[9px] font-mono text-navy-500 text-center sm:hidden">
        ← Geser untuk melihat semua kolom
      </p>
    </div>
  );
}