'use client'

interface HumanLevelSliderProps {
  value: number
  onChange: (v: number) => void
}

function getLevelLabel(value: number): string {
  if (value <= 30) return 'Subtle'
  if (value <= 60) return 'Moderate'
  if (value <= 85) return 'Strong'
  return 'Maximum'
}

function getLevelColor(value: number): string {
  if (value <= 30) return 'text-blue-400'
  if (value <= 60) return 'text-emerald-400'
  if (value <= 85) return 'text-violet-400'
  return 'text-fuchsia-400'
}

export default function HumanLevelSlider({ value, onChange }: HumanLevelSliderProps) {
  const label = getLevelLabel(value)
  const labelColor = getLevelColor(value)
  const fillPercent = value

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3">
        <label className="text-xs font-medium text-white/50 uppercase tracking-widest">
          Humanization Level
        </label>
        <div className="flex items-center gap-2">
          <span className={`text-sm font-semibold ${labelColor}`}>{label}</span>
          <span className="text-xs text-white/30 font-mono">{value}</span>
        </div>
      </div>

      <div className="relative">
        {/* Track background */}
        <div className="relative h-2 rounded-full bg-white/10 overflow-hidden">
          {/* Filled portion */}
          <div
            className="absolute left-0 top-0 h-full rounded-full transition-all duration-150"
            style={{
              width: `${fillPercent}%`,
              background: `linear-gradient(90deg, #3b82f6 0%, #8b5cf6 50%, #d946ef 100%)`,
              backgroundSize: '200% 100%',
              backgroundPosition: `${100 - fillPercent}% 0`,
            }}
          />
        </div>

        {/* Range input overlaid */}
        <input
          type="range"
          min={0}
          max={100}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="slider-input absolute inset-0 w-full opacity-0 cursor-pointer h-2"
          aria-label={`Humanization level: ${value} (${label})`}
        />

        {/* Visible thumb */}
        <div
          className="pointer-events-none absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-white shadow-lg shadow-violet-500/40 transition-all duration-150"
          style={{
            left: `calc(${fillPercent}% - 8px)`,
            background: `linear-gradient(135deg, #a78bfa, #8b5cf6)`,
          }}
        />
      </div>

      {/* Scale labels */}
      <div className="flex justify-between mt-2">
        <span className="text-[10px] text-white/20">Subtle</span>
        <span className="text-[10px] text-white/20">Moderate</span>
        <span className="text-[10px] text-white/20">Strong</span>
        <span className="text-[10px] text-white/20">Maximum</span>
      </div>
    </div>
  )
}
