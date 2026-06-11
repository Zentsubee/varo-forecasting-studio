import { useState } from 'react';
import { Table2, FlaskConical, FileText, TrendingUp, SlidersHorizontal, X } from 'lucide-react';
import Header from './components/Header';
import ControlPanel from './components/ControlPanel';
import ChartTab from './components/ChartTab';
import TableTab from './components/TableTab';
import AlphaTab from './components/AlphaTab';
import AnalysisTab from './components/AnalysisTab';
import SuitabilityModal from './components/SuitabilityModal';
import { useForecasting } from './hooks/useForecasting';

const TABS = [
  { id: 'chart',    label: 'Chart',    icon: TrendingUp   },
  { id: 'table',    label: 'Table',    icon: Table2       },
  { id: 'alpha',    label: 'Alpha',    icon: FlaskConical },
  { id: 'analysis', label: 'Analysis', icon: FileText     },
];

export default function App() {
  const [activeTab, setActiveTab]     = useState('chart');
  const [drawerOpen, setDrawerOpen]   = useState(false);
  const fc = useForecasting();

  return (
    <div className="min-h-screen flex flex-col bg-navy-950">
      <Header status={fc.status} onMenuClick={() => setDrawerOpen(true)} />

      {/* ── Mobile drawer overlay ── */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      {/* ── Mobile drawer ── */}
      <div className={`
        fixed top-0 left-0 h-full z-50 w-[85vw] max-w-sm
        bg-navy-800 border-r border-navy-600
        transform transition-transform duration-300 ease-in-out
        lg:hidden overflow-y-auto
        ${drawerOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Drawer close button */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-navy-600">
          <p className="label-micro">Control Panel</p>
          <button
            onClick={() => setDrawerOpen(false)}
            className="text-muted hover:text-ice transition-colors p-1"
          >
            <X size={16} />
          </button>
        </div>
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
          onActionDone={() => setDrawerOpen(false)}
          hideTitle
        />
      </div>

      {/* ── Main layout ── */}
      <div className="flex flex-1 overflow-hidden gap-3 p-3">

        {/* ── Desktop sidebar ── */}
        <aside className="hidden lg:flex w-80 flex-shrink-0">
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
        </aside>

        {/* ── Content area ── */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Tabs */}
          <div className="flex gap-1 flex-shrink-0 overflow-x-auto pb-0 scrollbar-none">
            {TABS.map(tab => {
              const Icon   = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center gap-1.5 px-3 sm:px-4 py-2.5
                    text-[10px] sm:text-[11px] font-mono font-bold
                    tracking-wider transition-all duration-150 rounded-t-lg
                    whitespace-nowrap flex-shrink-0
                    ${active
                      ? 'bg-navy-800 text-cyan border border-navy-600 border-b-transparent -mb-px z-10'
                      : 'text-muted hover:text-ice bg-transparent border border-transparent'
                    }
                  `}
                >
                  <Icon size={11} />
                  <span className="hidden xs:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab content */}
          <div className="flex-1 glass-card rounded-tl-none overflow-auto p-3 sm:p-5">
            {activeTab === 'chart'    && <ChartTab    result={fc.result} />}
            {activeTab === 'table'    && <TableTab    result={fc.result} />}
            {activeTab === 'alpha'    && <AlphaTab    alphaTable={fc.alphaTable} />}
            {activeTab === 'analysis' && <AnalysisTab result={fc.result} />}
          </div>
        </div>
      </div>

      {/* ── Status bar ── */}
      <div className="flex-shrink-0 bg-navy-800 border-t border-navy-600 px-4 py-1.5
                      flex items-center gap-2 text-[10px] font-mono text-muted">
        <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
          fc.status === 'done'       ? 'bg-emerald animate-pulse-dot' :
          fc.status === 'error'      ? 'bg-coral' :
          fc.status === 'processing' ? 'bg-amber animate-pulse-dot' :
          fc.status === 'loaded'     ? 'bg-cyan' : 'bg-navy-500'
        }`} />
        <span className="truncate">{fc.message}</span>

        {/* Mobile: floating action button area */}
        <div className="ml-auto lg:hidden flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => setDrawerOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg
              bg-cyan/10 border border-cyan/30 text-cyan
              text-[10px] font-mono font-bold tracking-wider
              hover:bg-cyan/20 transition-all"
          >
            <SlidersHorizontal size={11} />
            PANEL
          </button>
        </div>
      </div>

      {/* ── Suitability Modal ── */}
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