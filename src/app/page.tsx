'use client'

import { useState, useCallback } from 'react'
import { Sparkles, AlertCircle, Loader2 } from 'lucide-react'
import Header from '@/components/Header'
import ModeSelector from '@/components/ModeSelector'
import HumanLevelSlider from '@/components/HumanLevelSlider'
import TextInput from '@/components/TextInput'
import TextOutput from '@/components/TextOutput'
import HistoryPanel from '@/components/HistoryPanel'
import { useHistory } from '@/hooks/useHistory'
import { HumanizeMode, HistoryEntry, HumanizeResponse } from '@/lib/types'
import clsx from 'clsx'

export default function HomePage() {
  const [inputText, setInputText] = useState<string>('')
  const [outputText, setOutputText] = useState<string>('')
  const [selectedMode, setSelectedMode] = useState<HumanizeMode>('casual')
  const [humanLevel, setHumanLevel] = useState<number>(70)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  const { history, addEntry, clearHistory } = useHistory()

  const handleHumanize = useCallback(async () => {
    if (!inputText.trim() || isLoading) return

    setIsLoading(true)
    setError(null)
    setOutputText('')

    try {
      const response = await fetch('/api/humanize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: inputText.trim(),
          mode: selectedMode,
          humanLevel,
        }),
      })

      const data: HumanizeResponse = await response.json()

      if (!response.ok || data.error) {
        setError(data.error ?? `Request failed with status ${response.status}`)
        return
      }

      if (!data.result) {
        setError('Received an empty result from the AI. Please try again.')
        return
      }

      setOutputText(data.result)

      // Save to history
      addEntry({
        input: inputText.trim(),
        output: data.result,
        mode: selectedMode,
        humanLevel,
      })
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Network error. Please check your connection and try again.'
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }, [inputText, selectedMode, humanLevel, isLoading, addEntry])

  const handleRegenerate = useCallback(() => {
    if (inputText.trim()) {
      handleHumanize()
    }
  }, [inputText, handleHumanize])

  const handleSelectHistory = useCallback((entry: HistoryEntry) => {
    setInputText(entry.input)
    setOutputText(entry.output)
    setSelectedMode(entry.mode)
    setHumanLevel(entry.humanLevel)
    setError(null)
    setIsHistoryOpen(false)
  }, [])

  const canHumanize = inputText.trim().length >= 20 && !isLoading

  return (
    <div className="flex flex-col min-h-screen bg-[#0a0a0a]">
      <Header
        onToggleHistory={() => setIsHistoryOpen((o) => !o)}
        historyCount={history.length}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6">
        {/* Mode Selector */}
        <section>
          <ModeSelector selectedMode={selectedMode} onChange={setSelectedMode} />
        </section>

        {/* Human Level Slider */}
        <section>
          <HumanLevelSlider value={humanLevel} onChange={setHumanLevel} />
        </section>

        {/* Two-column text area */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">
          <div className="flex flex-col">
            <TextInput
              value={inputText}
              onChange={(v) => {
                setInputText(v)
                if (error) setError(null)
              }}
              maxLength={10000}
            />
          </div>
          <div className="flex flex-col">
            <TextOutput
              value={outputText}
              isLoading={isLoading}
              onRegenerate={handleRegenerate}
              mode={selectedMode}
            />
          </div>
        </section>

        {/* Humanize Button */}
        <section className="flex flex-col items-center gap-3">
          <button
            onClick={handleHumanize}
            disabled={!canHumanize}
            className={clsx(
              'relative flex items-center gap-2.5 px-8 py-3.5 rounded-xl font-semibold text-base transition-all duration-200',
              'focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:ring-offset-2 focus:ring-offset-[#0a0a0a]',
              canHumanize
                ? [
                    'bg-gradient-to-r from-violet-600 via-purple-600 to-violet-700',
                    'hover:from-violet-500 hover:via-purple-500 hover:to-violet-600',
                    'text-white shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30',
                    'hover:-translate-y-0.5 active:translate-y-0',
                  ]
                : [
                    'bg-white/5 border border-white/10 text-white/20',
                    'cursor-not-allowed',
                  ]
            )}
            aria-label={isLoading ? 'Humanizing text...' : 'Humanize text'}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Humanizing...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>Humanize Text</span>
              </>
            )}
            {/* Glow effect when active */}
            {canHumanize && !isLoading && (
              <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-violet-600/20 to-purple-600/20 blur-xl -z-10" />
            )}
          </button>

          {inputText.trim().length > 0 && inputText.trim().length < 20 && !isLoading && (
            <p className="text-xs text-white/30">
              Need at least 20 characters ({20 - inputText.trim().length} more)
            </p>
          )}
        </section>

        {/* Error Banner */}
        {error && (
          <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-red-950/40 border border-red-500/30 text-red-300 animate-fade-in">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-400" />
            <div>
              <p className="text-sm font-medium text-red-300">Error</p>
              <p className="text-xs text-red-400/80 mt-0.5">{error}</p>
            </div>
            <button
              onClick={() => setError(null)}
              className="ml-auto text-red-400/60 hover:text-red-300 transition-colors text-lg leading-none"
              aria-label="Dismiss error"
            >
              ×
            </button>
          </div>
        )}
      </main>

      {/* History Panel */}
      <HistoryPanel
        history={history}
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        onSelect={handleSelectHistory}
        onClear={clearHistory}
      />
    </div>
  )
}
