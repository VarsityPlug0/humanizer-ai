'use client'

import { X } from 'lucide-react'
import clsx from 'clsx'

interface TextInputProps {
  value: string
  onChange: (v: string) => void
  maxLength?: number
}

export default function TextInput({
  value,
  onChange,
  maxLength = 10000,
}: TextInputProps) {
  const count = value.length
  const nearLimit = count > maxLength * 0.9
  const atLimit = count >= maxLength

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-2">
        <label className="text-xs font-medium text-white/50 uppercase tracking-widest">
          Input Text
        </label>
        {value && (
          <button
            onClick={() => onChange('')}
            className="flex items-center gap-1 text-xs text-white/30 hover:text-white/60 transition-colors duration-150"
            aria-label="Clear input"
          >
            <X className="w-3.5 h-3.5" />
            Clear
          </button>
        )}
      </div>

      <div className="relative flex-1">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          maxLength={maxLength}
          placeholder="Paste your AI-generated text here..."
          className={clsx(
            'w-full h-full min-h-[220px] resize-y rounded-xl px-4 py-3 text-sm leading-relaxed',
            'bg-white/[0.03] border text-white/90 placeholder-white/20',
            'focus:outline-none focus:ring-1 transition-all duration-200',
            'scrollbar-thin',
            atLimit
              ? 'border-red-500/50 focus:border-red-500/70 focus:ring-red-500/30'
              : 'border-white/10 focus:border-violet-500/50 focus:ring-violet-500/20 hover:border-white/20'
          )}
          spellCheck={false}
        />

        {/* Character counter */}
        <div
          className={clsx(
            'absolute bottom-3 right-3 text-[11px] font-mono pointer-events-none',
            nearLimit ? 'text-red-400' : 'text-white/20'
          )}
        >
          {count.toLocaleString()} / {maxLength.toLocaleString()}
        </div>
      </div>
    </div>
  )
}
