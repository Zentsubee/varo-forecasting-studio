import { createPortal } from 'react-dom';
import { CheckCircle, AlertTriangle, XCircle, X, TrendingUp, BarChart2, Activity, Hash } from 'lucide-react';

const LEVEL_CONFIG = {
  good: {
    icon: CheckCircle,
    iconColor: '#3FB950',
    borderColor: 'border-emerald/40',
    bgColor: 'bg-emerald/5',
    badgeBg: 'bg-emerald/20 border-emerald/40 text-emerald',
    badgeLabel: 'SUITABLE',
    dotColor: 'bg-emerald',
  },
  warning: {
    icon: AlertTriangle,
    iconColor: '#E3B341',
    borderColor: 'border-amber/40',
    bgColor: 'bg-amber/5',
    badgeBg: 'bg-amber/20 border-amber/40 text-amber',
    badgeLabel: 'USE WITH CAUTION',
    dotColor: 'bg-amber',
  },
  error: {
    icon: XCircle,
    iconColor: '#F78166',
    borderColor: 'border-coral/40',
    bgColor: 'bg-coral/5',
    badgeBg: 'bg-coral/20 border-coral/40 text-coral',
    badgeLabel: 'NOT RECOMMENDED',
    dotColor: 'bg-coral',
  },
};

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-navy-900 border border-navy-600 rounded-lg p-3 flex flex-col gap-1">
      <div className="flex items-center gap-1.5">
        <Icon size={10} style={{ color }} />
        <span className="text-[9px] font-mono font-bold tracking-[0.15em] uppercase" style={{ color }}>
          {label}
        </span>
      </div>
      <span className="text-sm font-mono font-bold text-ice">{value}</span>
    </div>
  );
}

export default function SuitabilityModal({ result, onClose, onProceed }) {
  if (!result) return null;

  const cfg = LEVEL_CONFIG[result.level] ?? LEVEL_CONFIG.warning;
  const Icon = cfg.icon;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{ background: 'rgba(6,11,20,0.88)', backdropFilter: 'blur(6px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-navy-800 border border-navy-600 rounded-2xl w-full max-w-md shadow-2xl animate-slide-up overflow-hidden">

        {/* Header strip */}
        <div className={`px-5 py-4 border-b border-navy-600 ${cfg.bgColor} flex items-start justify-between gap-3`}>
          <div className="flex items-start gap-3">
            <Icon size={28} style={{ color: cfg.iconColor }} className="flex-shrink-0 mt-0.5" />
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[9px] font-mono font-bold tracking-widest ${cfg.badgeBg}`}>
                  {cfg.badgeLabel}
                </span>
              </div>
              <h3 className="text-sm font-mono font-bold text-ice leading-snug">{result.title}</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-muted hover:text-ice transition-colors flex-shrink-0 mt-0.5"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">

          {/* Reason */}
          <div className="text-[11px] font-mono text-ice leading-relaxed">
            {result.reason}
          </div>

          {/* Detail */}
          <div className={`rounded-lg px-3 py-2.5 border ${cfg.borderColor} ${cfg.bgColor}`}>
            <p className="text-[10px] font-mono text-muted leading-relaxed">{result.detail}</p>
          </div>

          {/* Stats grid */}
          {result.stats && (
            <div className="grid grid-cols-2 gap-2">
              <StatCard
                icon={TrendingUp}
                label="Trend Slope"
                value={result.stats.slope >= 0 ? `+${result.stats.slope}` : `${result.stats.slope}`}
                color={result.stats.slope > 0 ? '#3FB950' : result.stats.slope < 0 ? '#F78166' : '#8B949E'}
              />
              <StatCard
                icon={BarChart2}
                label="R² (Trend Fit)"
                value={`${result.stats.r2}%`}
                color={result.stats.r2 >= 60 ? '#3FB950' : result.stats.r2 >= 30 ? '#E3B341' : '#F78166'}
              />
              <StatCard
                icon={Activity}
                label="Volatility (CV)"
                value={`${result.stats.cv}%`}
                color={result.stats.cv < 20 ? '#3FB950' : result.stats.cv < 40 ? '#E3B341' : '#F78166'}
              />
              <StatCard
                icon={Hash}
                label="Data Points"
                value={result.stats.n}
                color="#39D5FF"
              />
            </div>
          )}

          {/* DES requirement hint */}
          <div className="bg-navy-900 border border-navy-600 rounded-lg p-3 text-[10px] font-mono text-muted space-y-1 leading-relaxed">
            <p className="text-cyan font-bold tracking-widest text-[9px] mb-1.5">WHY DOES THIS MATTER?</p>
            <p>DES Brown is built for data with a <span className="text-ice">consistent upward or downward trend</span>. It tracks both the level and the slope of the trend simultaneously.</p>
            <p className="mt-1">If data is <span className="text-amber">flat, cyclical, or highly irregular</span>, DES Brown's forecasts will be misleading.</p>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            {result.suitable || result.canProceed ? (
              <>
                <button
                  onClick={onClose}
                  className="flex-1 bg-navy-700 hover:bg-navy-600 border border-navy-500 text-muted hover:text-ice
                             font-mono font-bold text-xs tracking-widest py-2.5 rounded-lg transition-all"
                >
                  CANCEL
                </button>
                <button
                  onClick={() => { onProceed(); onClose(); }}
                  className={`flex-1 font-mono font-bold text-xs tracking-widest py-2.5 rounded-lg transition-all
                    hover:brightness-110 active:scale-[0.98]
                    ${result.level === 'good'
                      ? 'bg-emerald text-navy-950'
                      : 'bg-amber text-navy-950'
                    }`}
                >
                  {result.level === 'good' ? 'RUN ANALYSIS' : 'PROCEED ANYWAY'}
                </button>
              </>
            ) : (
              <button
                onClick={onClose}
                className="flex-1 bg-coral/20 hover:bg-coral/30 border border-coral/40 text-coral
                           font-mono font-bold text-xs tracking-widest py-2.5 rounded-lg transition-all"
              >
                UNDERSTOOD — GO BACK
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
