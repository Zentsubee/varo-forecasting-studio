/**
 * DES Brown Suitability Checker
 *
 * DES Brown is best suited for data with a consistent upward or downward TREND.
 * It is NOT appropriate for:
 *  - Stationary / flat data (no trend)
 *  - Highly volatile / noisy data without a clear direction
 *
 * Checks performed:
 *  1. Trend slope via linear regression (slope ≠ 0 means trend exists)
 *  2. Coefficient of Variation (CV) — extreme noise flags as questionable
 *  3. R² of linear regression — low R² means weak trend structure
 *  4. Minimum data length
 */

export function checkDESSuitability(values) {
  const n = values.length;

  // ── 1. Minimum data points ───────────────────────────────────
  if (n < 4) {
    return {
      suitable: false,
      level: 'error',
      title: 'Not Enough Data',
      reason: 'DES Brown requires at least 4 data points to detect a trend reliably.',
      detail: `Your dataset has only ${n} data point${n === 1 ? '' : 's'}.`,
      stats: null,
    };
  }

  // ── 2. Linear regression ─────────────────────────────────────
  const xs = Array.from({ length: n }, (_, i) => i);
  const meanX = (n - 1) / 2;
  const meanY = values.reduce((a, b) => a + b, 0) / n;

  let ssXY = 0, ssXX = 0, ssYY = 0;
  for (let i = 0; i < n; i++) {
    ssXY += (xs[i] - meanX) * (values[i] - meanY);
    ssXX += (xs[i] - meanX) ** 2;
    ssYY += (values[i] - meanY) ** 2;
  }

  const slope  = ssXY / ssXX;
  const r2     = ssYY > 0 ? (ssXY ** 2) / (ssXX * ssYY) : 0;

  // ── 3. Coefficient of variation ──────────────────────────────
  const stdDev = Math.sqrt(values.reduce((s, v) => s + (v - meanY) ** 2, 0) / n);
  const cv     = Math.abs(meanY) > 0 ? (stdDev / Math.abs(meanY)) * 100 : 0;

  // ── 4. Relative slope (slope per period / mean) ───────────────
  const relSlope = Math.abs(meanY) > 0 ? (Math.abs(slope) / Math.abs(meanY)) * 100 : 0;

  // ── 5. Check for negative values (DES can still handle them, warn) ──
  const hasNegatives = values.some(v => v < 0);

  // ── Classify ──────────────────────────────────────────────────
  const stats = {
    slope:    +slope.toFixed(4),
    r2:       +(r2 * 100).toFixed(2),  // as %
    cv:       +cv.toFixed(2),
    relSlope: +relSlope.toFixed(4),
    n,
    mean:     +meanY.toFixed(4),
    hasNegatives,
  };

  // Strong trend: R² ≥ 0.60 and meaningful slope
  if (r2 >= 0.60 && relSlope >= 0.5) {
    const direction = slope > 0 ? 'upward ↑' : 'downward ↓';
    return {
      suitable: true,
      level: 'good',
      title: 'Data is Suitable for DES Brown',
      reason: `Your data shows a clear ${direction} trend — exactly what DES Brown is designed for.`,
      detail: `Trend strength (R²): ${stats.r2}% · Slope per period: ${slope > 0 ? '+' : ''}${stats.slope} · CV: ${stats.cv}%`,
      stats,
    };
  }

  // Moderate trend: R² between 0.30–0.59
  if (r2 >= 0.30 && relSlope >= 0.2) {
    const direction = slope > 0 ? 'upward' : 'downward';
    return {
      suitable: true,
      level: 'warning',
      title: 'Data is Likely Suitable — Use with Caution',
      reason: `A moderate ${direction} trend is present, but the signal is not very strong. DES Brown can still be applied, but interpret results carefully.`,
      detail: `Trend strength (R²): ${stats.r2}% · Slope per period: ${slope > 0 ? '+' : ''}${stats.slope} · CV: ${stats.cv}%`,
      stats,
    };
  }

  // Weak or no trend
  if (relSlope < 0.2 || r2 < 0.30) {
    const isFlat     = relSlope < 0.1 && r2 < 0.15;
    const isNoisy    = cv > 40;

    if (isFlat) {
      return {
        suitable: false,
        level: 'error',
        title: 'Data Does Not Have a Clear Trend',
        reason: 'DES Brown is designed for trending data. Your dataset appears stationary (flat) — applying DES here will likely produce inaccurate forecasts.',
        detail: `Trend slope is nearly zero (${stats.slope}) · R²: ${stats.r2}% · Consider using Simple Exponential Smoothing (SES) instead.`,
        stats,
      };
    }

    if (isNoisy) {
      return {
        suitable: false,
        level: 'error',
        title: 'Data is Too Volatile for Reliable DES',
        reason: 'Your data is highly irregular with no consistent trend direction. DES Brown requires a stable trend pattern to produce meaningful forecasts.',
        detail: `Coefficient of Variation: ${stats.cv}% (>40% = highly volatile) · R²: ${stats.r2}%`,
        stats,
      };
    }

    return {
      suitable: false,
      level: 'warning',
      title: 'Weak Trend Detected — DES May Not Be Accurate',
      reason: 'DES Brown produces best results when data has a consistent, measurable trend. Your data shows only a weak trend pattern, which may lead to less reliable forecasts.',
      detail: `Trend strength (R²): ${stats.r2}% · Slope: ${slope > 0 ? '+' : ''}${stats.slope} · You can still proceed, but results should be interpreted with extra caution.`,
      stats,
      canProceed: true,
    };
  }

  // Fallback — allow
  return {
    suitable: true,
    level: 'good',
    title: 'Data is Suitable for DES Brown',
    reason: 'Your data has sufficient trend characteristics for Double Exponential Smoothing.',
    detail: `R²: ${stats.r2}% · Slope: ${stats.slope} · CV: ${stats.cv}%`,
    stats,
  };
}
