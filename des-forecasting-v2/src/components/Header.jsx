const STATUS_MAP = {
  idle:       { label: 'READY',       dot: 'bg-navy-500' },
  loaded:     { label: 'FILE LOADED', dot: 'bg-cyan'     },
  processing: { label: 'PROCESSING',  dot: 'bg-amber animate-pulse-dot' },
  done:       { label: 'COMPLETE',    dot: 'bg-emerald animate-pulse-dot' },
  error:      { label: 'ERROR',       dot: 'bg-coral'    },
};

export default function Header({ status }) {
  const s = STATUS_MAP[status] ?? STATUS_MAP.idle;

  return (
    <header className="flex-shrink-0 bg-navy-800 border-b border-navy-600 px-6 h-14 flex items-center justify-between">
      {/* Brand */}
      <div className="flex items-center gap-3">
        <span className="text-xl font-mono font-bold text-cyan tracking-widest select-none">VARO</span>
        <div className="w-px h-5 bg-navy-600 hidden sm:block" />
        <div className="hidden sm:block">
          <span className="text-sm font-mono font-bold text-ice tracking-wide">Smart Forecasting Studio</span>
          <span className="hidden lg:inline text-[10px] font-mono text-muted ml-3 tracking-widest">
            DOUBLE EXPONENTIAL SMOOTHING · BROWN 1-PARAMETER
          </span>
        </div>
      </div>

      {/* Status indicator */}
      <div className="flex items-center gap-2">
        <span className={`w-2 h-2 rounded-full ${s.dot}`} />
        <span className="text-xs font-mono font-bold text-muted tracking-widest">{s.label}</span>
      </div>
    </header>
  );
}
