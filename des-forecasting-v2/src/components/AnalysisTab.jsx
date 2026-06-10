import { fmt, mapeAccuracy, keyToHex } from '../utils/formatters';

const Section = ({ title, children }) => (
  <div className="mb-5">
    <p className="text-[10px] font-mono font-bold text-amber tracking-[0.2em] mb-2.5">▸ {title}</p>
    <div className="pl-3 text-[11px] font-mono text-muted leading-7 space-y-0.5">
      {children}
    </div>
  </div>
);

const Hl = ({ color = '#39D5FF', children }) => (
  <span style={{ color }} className="font-bold">{children}</span>
);

export default function AnalysisTab({ result }) {
  if (!result) {
    return (
      <div className="flex items-center justify-center h-full text-muted font-mono text-sm">
        Run analysis first to view the report.
      </div>
    );
  }

  const acc      = mapeAccuracy(result.mape);
  const accHex   = keyToHex[acc.key];
  const lastB    = result.b_[result.b_.length - 1];
  const trendDir = lastB > 0 ? 'upward ↑' : 'downward ↓';
  const trendHex = lastB > 0 ? '#3FB950' : '#F78166';

  const lastActual   = result.data[result.data.length - 1];
  const lastForecast = result.fcItems[result.fcItems.length - 1].value;
  const deltaP       = ((lastForecast - lastActual) / lastActual) * 100;

  return (
    <div className="animate-fade-in max-w-2xl space-y-1">

      {/* Report header */}
      <div className="border border-navy-600 rounded-xl p-4 mb-5 bg-navy-900/60">
        <p className="text-[10px] font-mono tracking-[0.3em] text-navy-500 mb-1">FORECASTING ANALYSIS REPORT</p>
        <h2 className="text-sm font-mono font-bold text-ice">{result.title}</h2>
      </div>

      <Section title="METHOD">
        <p>
          <Hl color="#39D5FF">Double Exponential Smoothing (DES) — Brown 1-Parameter</Hl>
        </p>
        <p>
          This method applies two successive smoothing passes to simultaneously track both the
          <Hl> level</Hl> and the <Hl>trend</Hl> of a time series.
        </p>
        <p>Equations:</p>
        <div className="bg-navy-900 border border-navy-600 rounded-lg px-3 py-2 my-1 text-[10px] leading-6">
          <p><Hl color="#BC8CFF">S¹ₜ</Hl> = α·Yₜ + (1−α)·S¹ₜ₋₁</p>
          <p><Hl color="#BC8CFF">S²ₜ</Hl> = α·S¹ₜ + (1−α)·S²ₜ₋₁</p>
          <p><Hl color="#39D5FF">aₜ</Hl> = 2S¹ₜ − S²ₜ</p>
          <p><Hl color="#39D5FF">bₜ</Hl> = α/(1−α) · (S¹ₜ − S²ₜ)</p>
          <p><Hl color="#F78166">Fₜ₊ₘ</Hl> = aₜ + bₜ·m</p>
        </div>
      </Section>

      <Section title="OPTIMAL PARAMETER">
        <p>
          Smoothing constant (α)&nbsp;: &nbsp;<Hl color="#39D5FF">α = {result.alpha}</Hl>
        </p>
        <p>Selected from trial α ∈ {'{0.1, 0.2, …, 0.9}'}</p>
        <p>Criterion: minimize combined normalized score (MAPE + MSE + MAD)</p>
      </Section>

      <Section title="MODEL ACCURACY">
        <p>
          MAPE &nbsp;= &nbsp;
          <Hl color={accHex}>{result.mape.toFixed(4)}%</Hl>
          &nbsp;→&nbsp;
          <Hl color={accHex}>{acc.label}</Hl>
        </p>
        <p>MSE &nbsp;&nbsp;= &nbsp;{fmt(result.mse, 4)}</p>
        <p>MAD &nbsp;&nbsp;= &nbsp;{fmt(result.mad, 4)}</p>
      </Section>

      <Section title="MAPE INTERPRETATION">
        <p><Hl color="#3FB950">MAPE &lt; 10%</Hl> &nbsp;&nbsp;→ Highly Accurate</p>
        <p><Hl color="#E3B341">MAPE 10–20%</Hl> &nbsp;→ Accurate</p>
        <p><Hl color="#F78166">MAPE 20–50%</Hl> &nbsp;→ Low Accuracy</p>
        <p><Hl color="#F78166">MAPE &gt; 50%</Hl> &nbsp;&nbsp;→ Inaccurate</p>
      </Section>

      <Section title="TREND & PROJECTION">
        <p>
          Final trend coefficient (b)&nbsp;:&nbsp;
          <Hl color={trendHex}>{lastB >= 0 ? '+' : ''}{fmt(lastB, 4)}</Hl>
        </p>
        <p>
          Data shows a <Hl color={trendHex}>{trendDir}</Hl> trend
        </p>
        <p className="mt-1">Projection for the next {result.fcItems.length} period(s):</p>
        <div className="mt-1 space-y-0.5">
          {result.fcItems.map((fc, i) => (
            <p key={i}>
              <span className="text-muted mr-3">{i + 1}.</span>
              <Hl color="#E6EDF3">{fc.tahun}</Hl>
              <span className="text-muted mx-2">→</span>
              <Hl color="#F78166">{fmt(fc.value)}</Hl>
            </p>
          ))}
        </div>
        <p className="mt-2">
          Total change from last actual to end of projection:&nbsp;
          <Hl color={deltaP >= 0 ? '#3FB950' : '#F78166'}>
            {deltaP >= 0 ? '+' : ''}{deltaP.toFixed(2)}%
          </Hl>
        </p>
      </Section>

      <Section title="CONCLUSION">
        <p>
          The DES Brown model with α = <Hl color="#39D5FF">{result.alpha}</Hl> achieves
          an accuracy level of&nbsp;<Hl color={accHex}>{acc.label}</Hl>&nbsp;
          (MAPE = {result.mape.toFixed(2)}%).
        </p>
        <p>
          This model is <Hl color="#3FB950">suitable</Hl> for short-term forecasting
          based on the applied evaluation criteria.
        </p>
      </Section>
    </div>
  );
}
