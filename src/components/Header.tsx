'use client'

import { Sparkles, History } from 'lucide-react'

interface HeaderProps {
  onToggleHistory: () => void
  historyCount: number
}

export default function Header({ onToggleHistory, historyCount }: HeaderProps) {
  return (
    <header className="w-full bg-[#0f0f0f] border-b border-white/5 px-4 sm:px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo + tagline */}
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-700 shadow-lg shadow-violet-500/20">
            <Sparkles className="w-5 h-5 text-white" strokeWidth={2} />
          </div>
          <div>
            <h1 className="text-lg font-semibold leading-none">
              <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
                Humanizer AI
              </span>
            </h1>
            <p className="text-xs text-white/40 mt-0.5 leading-none">
              Make AI text sound human
            </p>
          </div>
        </div>

        {/* Right side actions */}
        <button
          onClick={onToggleHistory}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white/60 hover:text-white/90 transition-all duration-200 text-sm font-medium"
          aria-label={`Toggle history (${historyCount} entries)`}
        >
          <History className="w-4 h-4" />
          <span className="hidden sm:inline">History</span>
          {historyCount > 0 && (
            <span className="flex items-center justify-center w-5 h-5 rounded-full bg-violet-600 text-white text-[10px] font-bold leading-none">
              {historyCount > 9 ? '9+' : historyCount}
            </span>
          )}
        </button>
      </div>
    </header>
  )
}
