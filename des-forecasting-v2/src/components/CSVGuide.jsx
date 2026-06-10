import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Info, X } from 'lucide-react';

const EXAMPLE_YEAR = `Year,Value
2015,47230
2016,45100
2017,43870
2018,42500
2019,41320
2020,43150
2021,44780
2022,42900`;

const EXAMPLE_MONTH = `Month,Value
Jan-2023,3200
Feb-2023,3450
Mar-2023,3100
Apr-2023,3600`;

export default function CSVGuide() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 text-[10px] font-mono text-cyan hover:text-ice transition-colors"
        title="Accepted CSV format"
      >
        <Info size={12} />
        CSV Format
      </button>

      {open && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
          style={{ background: 'rgba(6,11,20,0.88)', backdropFilter: 'blur(6px)' }}
          onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}
        >
          <div className="glass-card w-full max-w-lg animate-slide-up overflow-hidden">
            {/* Modal header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-navy-600">
              <div className="flex items-center gap-2">
                <span className="text-cyan text-base">◈</span>
                <span className="font-mono font-bold text-sm text-ice">CSV File Format Guide</span>
              </div>
              <button onClick={() => setOpen(false)} className="text-muted hover:text-ice transition-colors">
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs font-mono">

              {/* Rule */}
              <div className="bg-navy-900 border border-navy-600 rounded-lg p-3 space-y-1">
                <p className="text-cyan font-bold tracking-widest text-[10px]">REQUIRED COLUMNS</p>
                <p className="text-ice">Column 1 — <span className="text-amber">Year</span> <span className="text-muted">or</span> <span className="text-amber">Month</span> <span className="text-muted">(period label)</span></p>
                <p className="text-ice">Column 2 — <span className="text-emerald">Value</span> <span className="text-muted">(numeric data)</span></p>
                <p className="text-muted mt-2">Accepted separators: comma (,) · semicolon (;) · pipe (|) · tab</p>
              </div>

              {/* DES requirement callout */}
              <div className="bg-amber/5 border border-amber/30 rounded-lg p-3">
                <p className="text-amber font-bold text-[9px] tracking-widest mb-1">DES BROWN REQUIREMENT</p>
                <p className="text-muted text-[10px] leading-relaxed">
                  DES Brown works best with data that has a <span className="text-ice">consistent upward or downward trend</span>.
                  The app will automatically check your data suitability after upload.
                </p>
              </div>

              {/* Examples */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-[10px] font-bold tracking-widest text-muted mb-2">YEARLY DATA</p>
                  <pre className="bg-navy-900 border border-navy-600 rounded-md p-3 text-[10px] text-ice overflow-auto leading-relaxed">{EXAMPLE_YEAR}</pre>
                </div>
                <div>
                  <p className="text-[10px] font-bold tracking-widest text-muted mb-2">MONTHLY DATA</p>
                  <pre className="bg-navy-900 border border-navy-600 rounded-md p-3 text-[10px] text-ice overflow-auto leading-relaxed">{EXAMPLE_MONTH}</pre>
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-1 text-muted text-[10px] leading-relaxed">
                <p>✓ Decimal numbers: use either dot <span className="text-ice">(.)</span> or comma <span className="text-ice">(,)</span></p>
                <p>✓ Minimum <span className="text-ice">4 rows</span> of valid data required</p>
                <p>✓ Empty lines and extra whitespace are ignored automatically</p>
                <p>✗ Do not use thousand separators — write <span className="text-ice">47230</span> not <span className="text-coral">47,230</span></p>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
