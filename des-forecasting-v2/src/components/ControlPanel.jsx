import { useRef, useState } from 'react';
import {
  Upload,
  Zap,
  Download,
  RotateCcw,
  Minus,
  Plus,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Info,
  PenLine
} from 'lucide-react';
import CSVGuide from './CSVGuide';
import ManualInputPanel from './ManualInputPanel';
import { useManualInput } from '../hooks/useManualInput';
import { fmt } from '../utils/formatters';

function MetricChip({ label, value, color }) {
  return (
    <div className="bg-navy-900 border border-navy-600 rounded-lg p-2 sm:p-2.5 text-center flex-1">
      <p
        className="text-[9px] font-mono font-bold tracking-[0.15em] mb-1"
        style={{ color }}
      >
        {label}
      </p>
      <p className="text-xs sm:text-sm font-mono font-bold text-ice leading-none">
        {value}
      </p>
    </div>
  );
}

function SuitabilityBadge({ suitability, onReview }) {
  if (!suitability) return null;

  const config = {
    good: {
      icon: CheckCircle,
      color: '#3FB950',
      bg: 'bg-emerald/10 border-emerald/30',
      label: 'Suitable for DES',
    },
    warning: {
      icon: AlertTriangle,
      color: '#E3B341',
      bg: 'bg-amber/10 border-amber/30',
      label: 'Use with Caution',
    },
    error: {
      icon: XCircle,
      color: '#F78166',
      bg: 'bg-coral/10 border-coral/30',
      label: 'Not Recommended',
    },
  };

  const cfg = config[suitability.level] ?? config.warning;
  const Icon = cfg.icon;

  return (
    <button
      onClick={onReview}
      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg border
                  text-left transition-all hover:brightness-110 ${cfg.bg}`}
    >
      <div className="flex items-center gap-2">
        <Icon size={12} style={{ color: cfg.color }} />
        <span
          className="text-[10px] font-mono font-bold"
          style={{ color: cfg.color }}
        >
          {cfg.label}
        </span>
      </div>

      <span className="text-[9px] font-mono text-muted flex items-center gap-1">
        <Info size={9} /> Details
      </span>
    </button>
  );
}

export default function ControlPanel({
  title,
  setTitle,
  steps,
  setSteps,
  file,
  csvPreview,
  result,
  status,
  suitability,
  loadFile,
  loadManual,
  runAnalysis,
  reset,
  exportCSV,
  onActionDone,
  hideTitle,
}) {
  const fileRef = useRef();
  const [inputMode, setInputMode] = useState('csv');
  const manual = useManualInput();

  const handleChange = (e) => {
    const f = e.target.files[0];
    if (f) {
      loadFile(f);
      onActionDone?.();
    }
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f) {
      loadFile(f);
      onActionDone?.();
    }
  };

  const handleLoadManual = () => {
    const compiled = manual.compile();
    if (compiled) {
      loadManual(compiled);
      onActionDone?.();
    }
  };

  const processing = status === 'processing';

  return (
    <div className="w-full flex flex-col glass-card">
      {!hideTitle && (
        <div className="px-4 py-3 border-b border-navy-600 flex-shrink-0">
          <p className="label-micro">Control Panel</p>
        </div>
      )}

      <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-4 space-y-5">
        {/* Analysis Title */}
        <div className="space-y-1.5">
          <label className="label-micro">Analysis Title</label>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-navy-900 border border-navy-600 rounded-lg px-3 py-2
                       text-[11px] font-mono text-ice placeholder-muted
                       focus:outline-none focus:border-cyan transition-colors"
            placeholder="Enter a title for your forecast…"
          />
        </div>

        {/* Data Source Toggle */}
        <div className="space-y-1.5">
          <label className="label-micro">Data Source</label>

          <div className="flex gap-1 bg-navy-900 border border-navy-600 rounded-lg p-1">
            <button
              onClick={() => setInputMode('csv')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md
                text-[10px] font-mono font-bold tracking-wider transition-all
                ${
                  inputMode === 'csv'
                    ? 'bg-cyan/20 text-cyan border border-cyan/40'
                    : 'text-muted hover:text-ice'
                }`}
            >
              <Upload size={10} />
              UPLOAD CSV
            </button>

            <button
              onClick={() => setInputMode('manual')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md
                text-[10px] font-mono font-bold tracking-wider transition-all
                ${
                  inputMode === 'manual'
                    ? 'bg-cyan/20 text-cyan border border-cyan/40'
                    : 'text-muted hover:text-ice'
                }`}
            >
              <PenLine size={10} />
              INPUT MANUAL
            </button>
          </div>
        </div>

        {/* CSV Upload */}
        {inputMode === 'csv' && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="label-micro">CSV File</label>
              <CSVGuide />
            </div>

            <input
              ref={fileRef}
              type="file"
              accept=".csv,.txt"
              onChange={handleChange}
              className="hidden"
            />

            <div
              onClick={() => fileRef.current.click()}
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              className={`relative border-2 border-dashed rounded-lg p-4 text-center cursor-pointer
                transition-all duration-200 group
                ${
                  file && file.name !== 'Input Manual'
                    ? 'border-emerald/50 bg-emerald/5 hover:border-emerald/70'
                    : 'border-navy-600 hover:border-cyan/50 hover:bg-cyan/5'
                }`}
            >
              <Upload
                size={18}
                className={`mx-auto mb-1.5 transition-colors
                  ${
                    file && file.name !== 'Input Manual'
                      ? 'text-emerald'
                      : 'text-muted group-hover:text-cyan'
                  }`}
              />

              {file && file.name !== 'Input Manual' ? (
                <>
                  <p className="text-[10px] font-mono text-emerald font-bold truncate max-w-full">
                    ✓ {file.name}
                  </p>

                  <p className="text-[9px] font-mono text-muted mt-0.5">
                    {file.rows} rows · Tap to replace
                  </p>
                </>
              ) : (
                <>
                  <p className="text-[10px] font-mono text-muted group-hover:text-cyan transition-colors">
                    Tap or drag a CSV file here
                  </p>

                  <p className="text-[9px] font-mono text-navy-500 mt-0.5">
                    Format: Year,Value or Month,Value
                  </p>
                </>
              )}
            </div>

            {suitability && file && file.name !== 'Input Manual' && (
              <SuitabilityBadge
                suitability={suitability}
                onReview={runAnalysis}
              />
            )}
          </div>
        )}

        {/* Manual Input */}
        {inputMode === 'manual' && (
          <div className="space-y-1.5">
            <label className="label-micro">Input Data Manual</label>

            <ManualInputPanel
              mode={manual.mode}
              switchMode={manual.switchMode}
              rows={manual.rows}
              updateRow={manual.updateRow}
              addRow={manual.addRow}
              removeRow={manual.removeRow}
              errors={manual.errors}
            />

            <button
              onClick={handleLoadManual}
              className="w-full flex items-center justify-center gap-2 mt-2
                bg-cyan/10 hover:bg-cyan/20 border border-cyan/40 hover:border-cyan/70
                text-cyan text-[10px] font-mono font-bold tracking-wider
                py-2 rounded-lg transition-all"
            >
              <Upload size={11} />
              MUAT DATA INI
            </button>

            {suitability && file && file.name === 'Input Manual' && (
              <SuitabilityBadge
                suitability={suitability}
                onReview={runAnalysis}
              />
            )}
          </div>
        )}

        {/* Forecast Periods */}
        <div className="space-y-2">
          <label className="label-micro">Forecast Periods</label>

          <div className="flex items-center justify-between bg-navy-900 border border-navy-600 rounded-lg px-3 py-2">
            <span className="text-[11px] font-mono text-muted">
              Periods ahead
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setSteps((s) => Math.max(1, s - 1))}
                className="w-7 h-7 bg-navy-700 hover:bg-navy-600 rounded text-ice
                           flex items-center justify-center transition-colors active:scale-95"
              >
                <Minus size={12} />
              </button>

              <span className="text-base font-mono font-bold text-cyan w-5 text-center">
                {steps}
              </span>

              <button
                onClick={() => setSteps((s) => Math.min(20, s + 1))}
                className="w-7 h-7 bg-navy-700 hover:bg-navy-600 rounded text-ice
                           flex items-center justify-center transition-colors active:scale-95"
              >
                <Plus size={12} />
              </button>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          <button
            onClick={() => {
              runAnalysis();
            }}
            disabled={processing || !file}
            className="btn-success w-full flex items-center justify-center gap-2"
          >
            <Zap size={13} />
            {processing ? 'PROCESSING…' : 'RUN ANALYSIS'}
          </button>

          <button
            onClick={exportCSV}
            disabled={!result}
            className="btn-warning w-full flex items-center justify-center gap-2"
          >
            <Download size={13} />
            EXPORT TO EXCEL
          </button>

          <button
            onClick={reset}
            className="btn-danger w-full flex items-center justify-center gap-2"
          >
            <RotateCcw size={13} />
            RESET
          </button>
        </div>

        <div className="border-t border-navy-600" />

        {/* Metrics */}
        <div className="space-y-3">
          <div>
            <p className="label-micro mb-2">Optimal Alpha</p>

            <div className="text-3xl font-mono font-bold text-cyan text-center py-2">
              {result ? `α = ${result.alpha}` : '—'}
            </div>
          </div>

          <div className="flex gap-2">
            <MetricChip
              label="MAPE"
              value={result ? `${result.mape.toFixed(2)}%` : '—%'}
              color="#BC8CFF"
            />

            <MetricChip
              label="MSE"
              value={result ? fmt(result.mse, 1) : '—'}
              color="#39D5FF"
            />

            <MetricChip
              label="MAD"
              value={result ? fmt(result.mad, 1) : '—'}
              color="#E3B341"
            />
          </div>
        </div>

        {/* Data Preview */}
        {csvPreview && (
          <>
            <div className="border-t border-navy-600" />

            <div>
              <p className="label-micro mb-2">Data Preview</p>

              <pre
                className="bg-navy-900 border border-navy-600 rounded-lg p-3
                              text-[9px] font-mono text-ice overflow-auto max-h-28 leading-relaxed"
              >
                {csvPreview}
              </pre>
            </div>
          </>
        )}
      </div>
    </div>
  );
}