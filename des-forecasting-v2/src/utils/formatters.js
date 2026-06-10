/** Format a number with given decimal places */
export const fmt = (n, decimals = 2) =>
  Number(n).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

/** Short-format large numbers */
export const fmtShort = (n) => {
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (Math.abs(n) >= 1_000)     return `${(n / 1_000).toFixed(0)}k`;
  return fmt(n, 2);
};

/** MAPE → accuracy label + colour key */
export const mapeAccuracy = (mape) => {
  if (mape < 10)  return { label: 'Highly Accurate', key: 'emerald' };
  if (mape < 20)  return { label: 'Accurate',        key: 'amber'   };
  if (mape < 50)  return { label: 'Low Accuracy',    key: 'coral'   };
  return               { label: 'Inaccurate',       key: 'coral'   };
};

/** colour map for Tailwind text classes */
export const keyToText = {
  emerald: 'text-emerald',
  amber:   'text-amber',
  coral:   'text-coral',
};

export const keyToHex = {
  emerald: '#3FB950',
  amber:   '#E3B341',
  coral:   '#F78166',
};
