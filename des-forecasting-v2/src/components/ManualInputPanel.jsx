import { Trash2, Plus, Calendar, Hash } from 'lucide-react';

export default function ManualInputPanel({ mode, switchMode, rows, updateRow, addRow, removeRow, errors }) {
  return (
    <div className="space-y-3">

      {/* Mode toggle */}
      <div className="flex gap-1 bg-navy-900 border border-navy-600 rounded-lg p-1">
        <button
          onClick={() => switchMode('yearly')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-[10px] font-mono font-bold tracking-wider transition-all ${
            mode === 'yearly'
              ? 'bg-cyan/20 text-cyan border border-cyan/40'
              : 'text-muted hover:text-ice'
          }`}
        >
          <Hash size={10} />
          TAHUNAN
        </button>
        <button
          onClick={() => switchMode('monthly')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-[10px] font-mono font-bold tracking-wider transition-all ${
            mode === 'monthly'
              ? 'bg-cyan/20 text-cyan border border-cyan/40'
              : 'text-muted hover:text-ice'
          }`}
        >
          <Calendar size={10} />
          BULANAN
        </button>
      </div>

      {/* Header kolom */}
      <div className="flex gap-2 px-1">
        <span className="text-[9px] font-mono font-bold tracking-wider text-muted uppercase w-24 flex-shrink-0">
          {mode === 'yearly' ? 'Tahun' : 'Bulan'}
        </span>
        <span className="text-[9px] font-mono font-bold tracking-wider text-muted uppercase flex-1">
          Nilai
        </span>
        <span className="w-6 flex-shrink-0" />
      </div>

      {/* Baris data */}
      <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
        {rows.map((row, idx) => (
          <div key={idx} className="space-y-0.5">
            <div className="flex gap-2 items-center">
              {/* Label */}
              <input
                value={row.label}
                onChange={e => updateRow(idx, 'label', e.target.value)}
                placeholder={mode === 'yearly' ? '2020' : 'Jan 2024'}
                className={`w-24 flex-shrink-0 bg-navy-900 border rounded-md px-2 py-1.5
                  text-[10px] font-mono text-ice placeholder-navy-500
                  focus:outline-none focus:border-cyan transition-colors
                  ${errors[idx] ? 'border-coral/70' : 'border-navy-600'}`}
              />
              {/* Value */}
              <input
                value={row.value}
                onChange={e => updateRow(idx, 'value', e.target.value)}
                placeholder="0"
                inputMode="decimal"
                className={`flex-1 bg-navy-900 border rounded-md px-2 py-1.5
                  text-[10px] font-mono text-ice placeholder-navy-500
                  focus:outline-none focus:border-cyan transition-colors
                  ${errors[idx] ? 'border-coral/70' : 'border-navy-600'}`}
              />
              {/* Hapus */}
              <button
                onClick={() => removeRow(idx)}
                disabled={rows.length <= 3}
                className="w-6 h-6 flex-shrink-0 flex items-center justify-center
                  text-muted hover:text-coral disabled:opacity-20
                  transition-colors rounded"
              >
                <Trash2 size={11} />
              </button>
            </div>

            {/* Error message per baris */}
            {errors[idx] && (
              <p className="text-[9px] font-mono text-coral pl-1">
                ⚠ {errors[idx]}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Tambah baris */}
      <button
        onClick={addRow}
        disabled={rows.length >= 60}
        className="w-full flex items-center justify-center gap-1.5 py-2
          border border-dashed border-navy-600 hover:border-cyan/50
          hover:bg-cyan/5 rounded-lg text-[10px] font-mono text-muted
          hover:text-cyan transition-all disabled:opacity-30"
      >
        <Plus size={11} />
        TAMBAH BARIS {rows.length >= 60 && '(MAX 60)'}
      </button>

      {/* Info jumlah baris */}
      <p className="text-[9px] font-mono text-navy-500 text-center">
        {rows.length} baris · minimal 3 baris untuk analisis
      </p>
    </div>
  );
}