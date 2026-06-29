'use client'
import { useState } from 'react'
import { AlertTriangle, Bot, RefreshCw, ChevronDown, ChevronUp, Check } from 'lucide-react'
import { rephraseText } from '@/lib/api'
import clsx from 'clsx'

interface FlaggedPassage {
  type: 'plagiarism' | 'ai'
  severity: 'high' | 'medium' | 'low'
  suspect_text: string
  source_text?: string
  score: number
  note?: string
  signals?: string[]
  ai_probability?: number
}

interface Props {
  passage: FlaggedPassage
  index: number
}

export default function PassageCard({ passage, index }: Props) {
  const [expanded, setExpanded] = useState(false)
  const [rephrasing, setRephrasing] = useState(false)
  const [rephrased, setRephrased] = useState<{ rephrased: string; explanation: string } | null>(null)
  const [copied, setCopied] = useState(false)

  const isAI = passage.type === 'ai'
  const score = isAI ? (passage.ai_probability ?? passage.score) : passage.score
  const pct = Math.round(score * 100)

  const severityColor = {
    high: 'bg-red-50 border-red-200',
    medium: 'bg-amber-50 border-amber-200',
    low: 'bg-yellow-50 border-yellow-100',
  }[passage.severity]

  const badgeColor = {
    high: 'bg-red-100 text-red-700',
    medium: 'bg-amber-100 text-amber-700',
    low: 'bg-yellow-100 text-yellow-700',
  }[passage.severity]

  const handleRephrase = async () => {
    setRephrasing(true)
    try {
      const result = await rephraseText(passage.suspect_text)
      setRephrased(result)
    } catch {
      alert('Rephrasing failed. Please try again.')
    } finally {
      setRephrasing(false)
    }
  }

  const handleCopy = () => {
    if (rephrased) {
      navigator.clipboard.writeText(rephrased.rephrased)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className={clsx('border rounded-xl p-4 transition-all', severityColor)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 shrink-0">
          {isAI
            ? <Bot size={16} className="text-purple-500" />
            : <AlertTriangle size={16} className="text-amber-500" />}
          <span className={clsx('text-xs font-semibold px-2 py-0.5 rounded-full', badgeColor)}>
            {isAI ? `AI ${pct}%` : `${pct}% match`}
          </span>
          <span className="text-xs text-gray-400">#{index + 1}</span>
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-gray-400 hover:text-gray-600 shrink-0"
        >
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      <p className="mt-3 text-sm text-gray-700 leading-relaxed line-clamp-3">
        {passage.suspect_text}
      </p>

      {expanded && (
        <div className="mt-3 space-y-3">
          {passage.source_text && (
            <div className="bg-white/70 rounded-lg p-3 border border-gray-200">
              <p className="text-xs font-medium text-gray-500 mb-1">Matched source passage</p>
              <p className="text-sm text-gray-600 leading-relaxed">{passage.source_text}</p>
            </div>
          )}
          {passage.note && (
            <p className="text-xs text-gray-500 italic">{passage.note}</p>
          )}
          {passage.signals && passage.signals.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {passage.signals.map((s, i) => (
                <span key={i} className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                  {s}
                </span>
              ))}
            </div>
          )}

          {/* Rephrase section */}
          {!rephrased ? (
            <button
              onClick={handleRephrase}
              disabled={rephrasing}
              className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-800 font-medium disabled:opacity-50"
            >
              <RefreshCw size={14} className={rephrasing ? 'animate-spin' : ''} />
              {rephrasing ? 'Rephrasing…' : 'Rephrase this passage'}
            </button>
          ) : (
            <div className="bg-white rounded-lg border border-green-200 p-3">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-medium text-green-700">Rephrased version</p>
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700"
                >
                  {copied ? <Check size={12} className="text-green-500" /> : null}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">{rephrased.rephrased}</p>
              {rephrased.explanation && (
                <p className="text-xs text-gray-400 mt-2 italic">{rephrased.explanation}</p>
              )}
              <button
                onClick={() => setRephrased(null)}
                className="mt-2 text-xs text-indigo-500 hover:underline"
              >
                Rephrase again
              </button>
            </div>
          )}
        </div>
      )}

      {!expanded && (
        <button
          onClick={() => setExpanded(true)}
          className="mt-2 text-xs text-indigo-500 hover:underline"
        >
          Show details + rephrase
        </button>
      )}
    </div>
  )
}
