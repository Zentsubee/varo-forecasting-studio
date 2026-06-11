import { useState } from 'react';
import { Table2, FlaskConical, FileText, TrendingUp } from 'lucide-react';
import Header from './components/Header';
import ControlPanel from './components/ControlPanel';
import ChartTab from './components/ChartTab';
import TableTab from './components/TableTab';
import AlphaTab from './components/AlphaTab';
import AnalysisTab from './components/AnalysisTab';
import SuitabilityModal from './components/SuitabilityModal';
import { useForecasting } from './hooks/useForecasting';

const TABS = [
  { id: 'chart',    label: 'Chart',        icon: TrendingUp   },
  { id: 'table',    label: 'Result Table', icon: Table2       },
  { id: 'alpha',    label: 'Alpha Test',   icon: FlaskConical },
  { id: 'analysis', label: 'Analysis',     icon: FileText     },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('chart');
  const fc = useForecasting();

  return (
    <div className="h-screen flex flex-col bg-navy-950 overflow-hidden">
      <Header status={fc.status} />

      <div className="flex flex-1 overflow-hidden gap-3 p-3">
        <ControlPanel
          title={fc.title}
          setTitle={fc.setTitle}
          steps={fc.steps}
          setSteps={fc.setSteps}
          file={fc.file}
          csvPreview={fc.csvPreview}
          result={fc.result}
          status={fc.status}
          suitability={fc.suitability}
          loadFile={fc.loadFile}
          loadManual={fc.loadManual}
          runAnalysis={fc.runAnalysis}
          reset={fc.reset}
          exportCSV={fc.exportCSV}
        />

        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Tabs */}
          <div className="flex gap-1 flex-shrink-0">
            {TABS.map(tab => {
              const Icon   = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center gap-1.5 px-4 py-2.5 text-[11px] font-mono font-bold
                    tracking-wider transition-all duration-150 rounded-t-lg
                    ${active
                      ? 'bg-navy-800 text-cyan border border-navy-600 border-b-transparent -mb-px z-10'
                      : 'text-muted hover:text-ice bg-transparent border border-transparent'
                    }
                  `}
                >
                  <Icon size={12} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Content */}
          <div className="flex-1 glass-card rounded-tl-none overflow-auto p-5">
            {activeTab === 'chart'    && <ChartTab    result={fc.result} />}
            {activeTab === 'table'    && <TableTab    result={fc.result} />}
            {activeTab === 'alpha'    && <AlphaTab    alphaTable={fc.alphaTable} />}
            {activeTab === 'analysis' && <AnalysisTab result={fc.result} />}
          </div>
        </div>
      </div>

      {/* Status bar */}
      <div className="flex-shrink-0 bg-navy-800 border-t border-navy-600 px-5 py-1.5
                      flex items-center gap-2 text-[10px] font-mono text-muted">
        <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
          fc.status === 'done'       ? 'bg-emerald animate-pulse-dot' :
          fc.status === 'error'      ? 'bg-coral' :
          fc.status === 'processing' ? 'bg-amber animate-pulse-dot' :
          fc.status === 'loaded'     ? 'bg-cyan' : 'bg-navy-500'
        }`} />
        <span className="truncate">{fc.message}</span>
      </div>

      {/* Suitability Modal */}
      {fc.showSuitModal && (
        <SuitabilityModal
          result={fc.suitability}
          onClose={fc.closeSuitModal}
          onProceed={fc.confirmAnalysis}
        />
      )}
    </div>
  );
}