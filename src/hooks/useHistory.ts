'use client'

import { useState, useEffect, useCallback } from 'react'
import { HistoryEntry } from '@/lib/types'

const STORAGE_KEY = 'humanizer-history'
const MAX_ENTRIES = 20

function loadFromStorage(): HistoryEntry[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed as HistoryEntry[]
  } catch {
    return []
  }
}

function saveToStorage(entries: HistoryEntry[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  } catch {
    // Storage quota exceeded or unavailable — fail silently
  }
}

export function useHistory(): {
  history: HistoryEntry[]
  addEntry: (entry: Omit<HistoryEntry, 'id' | 'timestamp'>) => void
  removeEntry: (id: string) => void
  clearHistory: () => void
} {
  const [history, setHistory] = useState<HistoryEntry[]>([])

  // Hydrate from localStorage after mount (avoids SSR mismatch)
  useEffect(() => {
    setHistory(loadFromStorage())
  }, [])

  const addEntry = useCallback(
    (entry: Omit<HistoryEntry, 'id' | 'timestamp'>) => {
      const newEntry: HistoryEntry = {
        ...entry,
        id: crypto.randomUUID(),
        timestamp: Date.now(),
      }

      setHistory((prev) => {
        // Prepend new entry, then trim to max
        const updated = [newEntry, ...prev].slice(0, MAX_ENTRIES)
        saveToStorage(updated)
        return updated
      })
    },
    []
  )

  const removeEntry = useCallback((id: string) => {
    setHistory((prev) => {
      const updated = prev.filter((e) => e.id !== id)
      saveToStorage(updated)
      return updated
    })
  }, [])

  const clearHistory = useCallback(() => {
    setHistory([])
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(STORAGE_KEY)
    }
  }, [])

  return { history, addEntry, removeEntry, clearHistory }
}
