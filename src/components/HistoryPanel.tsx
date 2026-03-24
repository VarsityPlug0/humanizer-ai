'use client'

import { X, Trash2, Clock } from 'lucide-react'
import { HistoryEntry } from '@/lib/types'
import { MODES } from '@/lib/prompts'
import clsx from 'clsx'

interface HistoryPanelProps {
  history: HistoryEntry[]
  isOpen: boolean
  onClose: () => void
  onSelect: (entry: HistoryEntry) => void
  onClear: () => void
}

function formatTimestamp(ts: number): string {
  const now = Date.now()
  const diff = now - ts
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`

  return new Date(ts).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

export default function HistoryPanel({
  history,
  isOpen,
  onClose,
  onSelect,
  onClear,
}: HistoryPanelProps) {
  return (
    <>
      {/* Backdrop */}
      <div
        className={clsx(
          'fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-300',
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        )}
        onClick={onClose}
        aria-hidden
      />

      {/* Panel */}
      <aside
        className={clsx(
          'fixed top-0 right-0 h-full w-full sm:w-96 z-50',
          'bg-[#111111] border-l border-white/10 shadow-2xl',
          'flex flex-col transition-transform duration-300 ease-out',
          isOpen ? 'translate-x-0' : 'translate-x-full'
        )}
        aria-label="History panel"
        aria-hidden={!isOpen}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-violet-400" />
            <h2 className="text-sm font-semibold text-white/90">History</h2>
            {history.length > 0 && (
              <span className="text-xs text-white/30">
                ({history.length} / 20)
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {history.length > 0 && (
              <button
                onClick={onClear}
                className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs text-red-400/70 hover:text-red-400 hover:bg-red-500/10 transition-all duration-150"
                aria-label="Clear all history"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear all
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-white/40 hover:text-white/80 hover:bg-white/10 transition-all duration-150"
              aria-label="Close history panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto scrollbar-thin">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 px-6 text-center">
              <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center">
                <Clock className="w-5 h-5 text-white/20" />
              </div>
              <p className="text-sm text-white/30">No history yet</p>
              <p className="text-xs text-white/20">
                Your recent humanizations will appear here
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-white/5">
              {history.map((entry) => {
                const modeConfig = MODES[entry.mode]
                return (
                  <li key={entry.id}>
                    <button
                      onClick={() => onSelect(entry)}
                      className="w-full px-4 py-3 text-left hover:bg-white/[0.04] transition-colors duration-150 group"
                    >
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-violet-950/60 border border-violet-500/20 text-violet-400 font-medium">
                          <span role="img" aria-hidden className="text-[10px]">
                            {modeConfig.icon}
                          </span>
                          {modeConfig.label}
                        </span>
                        <span className="text-[11px] text-white/25 flex-shrink-0 mt-0.5">
                          {formatTimestamp(entry.timestamp)}
                        </span>
                      </div>
                      <p className="text-xs text-white/50 leading-snug line-clamp-2 group-hover:text-white/70 transition-colors duration-150">
                        {entry.input.slice(0, 120)}
                        {entry.input.length > 120 ? '...' : ''}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <div className="flex-1 h-0.5 rounded-full bg-white/5 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-violet-600 to-purple-500 rounded-full"
                            style={{ width: `${entry.humanLevel}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-white/25 font-mono">
                          {entry.humanLevel}%
                        </span>
                      </div>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </aside>
    </>
  )
}
