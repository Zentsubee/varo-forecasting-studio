// ─────────────────────────────────────────────
//  DOUBLE EXPONENTIAL SMOOTHING — BROWN 1-PARAM
// ─────────────────────────────────────────────

/**
 * Run DES Brown for a single alpha value.
 * @param {number[]} data  - raw time-series values
 * @param {number}   alpha - smoothing constant (0 < α < 1)
 */
export function desBrown(data, alpha) {
  const n = data.length;
  const S1 = new Array(n).fill(0);
  const S2 = new Array(n).fill(0);
  const a_ = new Array(n).fill(0);
  const b_ = new Array(n).fill(0);
  const fitted = new Array(n).fill(0);

  S1[0] = data[0];
  S2[0] = data[0];
  a_[0] = data[0];
  b_[0] = 0.0;

  for (let t = 1; t < n; t++) {
    S1[t] = alpha * data[t] + (1 - alpha) * S1[t - 1];
    S2[t] = alpha * S1[t]  + (1 - alpha) * S2[t - 1];
    a_[t] = 2 * S1[t] - S2[t];
    b_[t] = (alpha / (1 - alpha)) * (S1[t] - S2[t]);
  }

  for (let t = 0; t < n - 1; t++) {
    fitted[t + 1] = a_[t] + b_[t] * 1;
  }
  fitted[0] = data[0];

  return { S1, S2, a_, b_, fitted };
}

/**
 * Compute MAD, MSE, MAPE (skip index 0 — initialisation row).
 */
export function computeErrors(actual, fitted) {
  const n = actual.length - 1; // skip i=0
  let absSum = 0, sqSum = 0, apeSum = 0;

  for (let i = 1; i <= n; i++) {
    const err = actual[i] - fitted[i];
    absSum  += Math.abs(err);
    sqSum   += err * err;
    apeSum  += Math.abs(err / actual[i]);
  }

  return {
    mad:  absSum  / n,
    mse:  sqSum   / n,
    mape: (apeSum / n) * 100,
  };
}

/**
 * Trial α ∈ {0.1 … 0.9}, rank by normalised composite score,
 * return best alpha + full comparison table.
 */
export function findBestAlpha(data) {
  const alphas = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
  const records = alphas.map((alpha) => {
    const { fitted } = desBrown(data, alpha);
    const errors     = computeErrors(data, fitted);
    return { alpha, ...errors, fitted };
  });

  const normalize = (arr) => {
    const mn = Math.min(...arr), mx = Math.max(...arr);
    const rng = mx - mn + 1e-9;
    return arr.map(v => (v - mn) / rng);
  };

  const normMad  = normalize(records.map(r => r.mad));
  const normMse  = normalize(records.map(r => r.mse));
  const normMape = normalize(records.map(r => r.mape));
  const scores   = records.map((_, i) => (normMad[i] + normMse[i] + normMape[i]) / 3);

  const bestIdx = scores.indexOf(Math.min(...scores));

  const alphaTable = records.map((r, i) => ({
    alpha:  r.alpha,
    mad:    +r.mad.toFixed(4),
    mse:    +r.mse.toFixed(4),
    mape:   +r.mape.toFixed(4),
    score:  +scores[i].toFixed(4),
    best:   i === bestIdx,
  }));

  return { bestAlpha: alphas[bestIdx], alphaTable };
}

/** Forecast m steps ahead from the last a_ and b_ values. */
export function forecast(a_, b_, lastYear, steps) {
  const lastA = a_[a_.length - 1];
  const lastB = b_[b_.length - 1];
  return Array.from({ length: steps }, (_, i) => ({
    tahun: lastYear + i + 1,
    value: lastA + lastB * (i + 1),
  }));
}
