'use client'

import { MODES } from '@/lib/prompts'
import { HumanizeMode } from '@/lib/types'
import clsx from 'clsx'

interface ModeSelectorProps {
  selectedMode: HumanizeMode
  onChange: (mode: HumanizeMode) => void
}

export default function ModeSelector({ selectedMode, onChange }: ModeSelectorProps) {
  const modes = Object.values(MODES)

  return (
    <div className="w-full">
      <label className="block text-xs font-medium text-white/50 uppercase tracking-widest mb-3">
        Writing Style
      </label>
      <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-thin">
        {modes.map((mode) => {
          const isSelected = selectedMode === mode.id
          return (
            <button
              key={mode.id}
              onClick={() => onChange(mode.id)}
              className={clsx(
                'flex-shrink-0 flex flex-col items-start gap-1.5 px-4 py-3 rounded-xl border transition-all duration-200 text-left min-w-[140px] sm:min-w-[160px]',
                isSelected
                  ? 'bg-violet-950/60 border-violet-500/60 shadow-lg shadow-violet-500/10 ring-1 ring-violet-500/40'
                  : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06] hover:border-white/20'
              )}
              aria-pressed={isSelected}
            >
              <div className="flex items-center gap-2">
                <span className="text-lg leading-none" role="img" aria-hidden>
                  {mode.icon}
                </span>
                <span
                  className={clsx(
                    'text-sm font-semibold leading-none',
                    isSelected ? 'text-violet-300' : 'text-white/80'
                  )}
                >
                  {mode.label}
                </span>
              </div>
              <p
                className={clsx(
                  'text-xs leading-snug',
                  isSelected ? 'text-violet-400/80' : 'text-white/40'
                )}
              >
                {mode.description}
              </p>
              {isSelected && (
                <span className="absolute inset-0 rounded-xl bg-gradient-to-br from-violet-600/10 to-purple-800/10 pointer-events-none" />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
