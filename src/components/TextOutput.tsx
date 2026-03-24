'use client'

import { useState, useEffect, useRef } from 'react'
import { Copy, Download, RefreshCw, Check } from 'lucide-react'
import { HumanizeMode } from '@/lib/types'
import { MODES } from '@/lib/prompts'
import clsx from 'clsx'

interface TextOutputProps {
  value: string
  isLoading: boolean
  onRegenerate: () => void
  mode: HumanizeMode
}

const PIPELINE_STEPS = [
  'Analyzing sentence structure...',
  'Injecting voice and tone...',
  'Final polish pass...',
]

export default function TextOutput({
  value,
  isLoading,
  onRegenerate,
  mode,
}: TextOutputProps) {
  const [copied, setCopied] = useState(false)
  const [showCheck, setShowCheck] = useState(false)
  const [activeStep, setActiveStep] = useState(0)
  const prevValue = useRef('')
  const stepIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Animate pipeline steps during loading
  useEffect(() => {
    if (isLoading) {
      setActiveStep(0)
      stepIntervalRef.current = setInterval(() => {
        setActiveStep((s) => (s + 1) % PIPELINE_STEPS.length)
      }, 2200)
    } else {
      if (stepIntervalRef.current) {
        clearInterval(stepIntervalRef.current)
        stepIntervalRef.current = null
      }
      setActiveStep(0)
    }
    return () => {
      if (stepIntervalRef.current) clearInterval(stepIntervalRef.current)
    }
  }, [isLoading])

  // Show check animation when new text arrives
  useEffect(() => {
    if (value && value !== prevValue.current) {
      setShowCheck(true)
      prevValue.current = value
      const t = setTimeout(() => setShowCheck(false), 2000)
      return () => clearTimeout(t)
    }
  }, [value])

  const handleCopy = async () => {
    if (!value) return
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback for older browsers
      try {
        const textarea = document.createElement('textarea')
        textarea.value = value
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        document.body.removeChild(textarea)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      } catch {
        // Copy failed silently
      }
    }
  }

  const handleDownload = () => {
    if (!value) return
    const blob = new Blob([value], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `humanized-${mode}-${Date.now()}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const modeConfig = MODES[mode]

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-2">
        <label className="text-xs font-medium text-white/50 uppercase tracking-widest">
          Output
        </label>
        {value && (
          <div className="flex items-center gap-1">
            {showCheck && (
              <span className="flex items-center gap-1 text-xs text-emerald-400 animate-fade-in">
                <Check className="w-3.5 h-3.5" />
                Done
              </span>
            )}
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-950/60 border border-violet-500/30 text-violet-300 font-medium">
              {modeConfig.icon} {modeConfig.label}
            </span>
          </div>
        )}
      </div>

      <div className="relative flex-1 min-h-[220px]">
        {/* Loading state */}
        {isLoading && (
          <div className="absolute inset-0 rounded-xl bg-white/[0.03] border border-white/10 flex flex-col items-center justify-center gap-6 px-6 z-10">
            <div className="flex flex-col items-center gap-2">
              <div className="w-8 h-8 rounded-full border-2 border-violet-500/30 border-t-violet-500 animate-spin" />
              <p className="text-sm text-white/60 font-medium">
                Processing through pipeline...
              </p>
            </div>
            <div className="flex flex-col gap-2 w-full max-w-xs">
              {PIPELINE_STEPS.map((step, i) => (
                <div
                  key={i}
                  className={clsx(
                    'flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-500',
                    i === activeStep
                      ? 'bg-violet-950/60 border border-violet-500/30'
                      : i < activeStep
                      ? 'opacity-40'
                      : 'opacity-20'
                  )}
                >
                  <div
                    className={clsx(
                      'w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0',
                      i === activeStep
                        ? 'bg-violet-600 text-white animate-pulse'
                        : i < activeStep
                        ? 'bg-emerald-600/60 text-white'
                        : 'bg-white/10 text-white/30'
                    )}
                  >
                    {i < activeStep ? '✓' : i + 1}
                  </div>
                  <span
                    className={clsx(
                      'text-xs',
                      i === activeStep ? 'text-white/80' : 'text-white/30'
                    )}
                  >
                    {step}
                  </span>
                </div>
              ))}
            </div>
            {/* Skeleton shimmer */}
            <div className="w-full space-y-2 mt-2">
              {[80, 95, 70, 88, 60].map((w, i) => (
                <div
                  key={i}
                  className="h-3 rounded-full bg-white/5 overflow-hidden"
                  style={{ width: `${w}%` }}
                >
                  <div
                    className="h-full w-full animate-shimmer"
                    style={{
                      background:
                        'linear-gradient(90deg, transparent 0%, rgba(139,92,246,0.08) 50%, transparent 100%)',
                      backgroundSize: '200% 100%',
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Result text */}
        {!isLoading && value && (
          <div
            className={clsx(
              'w-full h-full min-h-[220px] rounded-xl px-4 py-3 text-sm leading-relaxed',
              'bg-white/[0.03] border border-white/10 text-white/85',
              'overflow-y-auto scrollbar-thin whitespace-pre-wrap',
              'animate-fade-in'
            )}
          >
            {value}
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !value && (
          <div className="w-full h-full min-h-[220px] rounded-xl border border-dashed border-white/10 flex flex-col items-center justify-center gap-3 text-center px-6">
            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-xl">
              {modeConfig.icon}
            </div>
            <p className="text-sm text-white/25">
              Your humanized text will appear here
            </p>
            <p className="text-xs text-white/15">
              Paste text on the left, choose a style, and hit Humanize
            </p>
          </div>
        )}
      </div>

      {/* Action buttons */}
      {value && !isLoading && (
        <div className="flex items-center gap-2 mt-3 animate-fade-in">
          <button
            onClick={handleCopy}
            className={clsx(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200',
              copied
                ? 'bg-emerald-600/20 border border-emerald-500/40 text-emerald-400'
                : 'bg-white/5 border border-white/10 text-white/60 hover:bg-white/10 hover:text-white/80'
            )}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy
              </>
            )}
          </button>

          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/5 border border-white/10 text-white/60 hover:bg-white/10 hover:text-white/80 transition-all duration-200"
          >
            <Download className="w-3.5 h-3.5" />
            Download
          </button>

          <button
            onClick={onRegenerate}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/5 border border-white/10 text-white/60 hover:bg-white/10 hover:text-white/80 transition-all duration-200 ml-auto"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Regenerate
          </button>
        </div>
      )}
    </div>
  )
}
