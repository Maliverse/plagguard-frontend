'use client'
import { useState } from 'react'
import { Download, FileText, Bot, AlertTriangle } from 'lucide-react'
import ScoreRing from './ScoreRing'
import PassageCard from './PassageCard'
import { downloadReport } from '@/lib/api'

interface Props {
  result: any
  onReset: () => void
}

export default function ResultsPanel({ result, onReset }: Props) {
  const [downloading, setDownloading] = useState(false)
  const [activeTab, setActiveTab] = useState<'plagiarism' | 'ai'>('plagiarism')

  const plag = result.plagiarism
  const aiResults = result.ai_detection || []
  const avgAi = aiResults.length
    ? aiResults.reduce((s: number, r: any) => s + r.ai_probability, 0) / aiResults.length
    : 0

  const flagged = plag?.flagged_passages || []
  const highAi = aiResults.filter((r: any) => r.ai_probability >= 0.65)

  const handleDownload = async () => {
    setDownloading(true)
    try {
      await downloadReport(result, result.suspect_filename || 'document')
    } catch {
      alert('Report generation failed. Please try again.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Analysis complete</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {result.suspect_filename} vs {result.source_filename}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleDownload}
            disabled={downloading}
            className="flex items-center gap-2 px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            <Download size={15} />
            {downloading ? 'Generating…' : 'Download PDF'}
          </button>
          <button
            onClick={onReset}
            className="px-4 py-2 text-sm border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
          >
            New analysis
          </button>
        </div>
      </div>

      {/* Score summary */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6">
        <div className="flex items-center justify-around flex-wrap gap-6">
          <ScoreRing
            score={plag?.overall_score || 0}
            label="Overall similarity"
            sublabel={plag?.verdict?.label}
            size="lg"
          />
          <ScoreRing
            score={plag?.lexical_score || 0}
            label="Lexical match"
            sublabel="Exact copying"
            size="md"
          />
          <ScoreRing
            score={plag?.semantic_score || 0}
            label="Semantic match"
            sublabel="Paraphrasing"
            size="md"
          />
          <ScoreRing
            score={avgAi}
            label="AI writing"
            sublabel="Avg probability"
            size="md"
          />
        </div>

        {plag?.verdict && (
          <div className={`mt-6 p-3 rounded-lg text-sm text-center font-medium ${
            plag.verdict.color === 'green' ? 'bg-green-50 text-green-800' :
            plag.verdict.color === 'amber' ? 'bg-amber-50 text-amber-800' :
            'bg-red-50 text-red-800'
          }`}>
            {plag.verdict.description}
          </div>
        )}

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Object.entries({
            'Source words': plag?.stats?.source_words,
            'Suspect words': plag?.stats?.suspect_words,
            'Flagged passages': flagged.length,
            'AI-flagged paragraphs': highAi.length,
          }).map(([k, v]) => (
            <div key={k} className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-500">{k}</p>
              <p className="text-lg font-semibold text-gray-800">{v ?? '—'}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        {[
          { id: 'plagiarism', label: `Plagiarism (${flagged.length})`, icon: AlertTriangle },
          { id: 'ai', label: `AI writing (${highAi.length})`, icon: Bot },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id as any)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
              activeTab === id
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {/* Passage list */}
      <div className="space-y-3">
        {activeTab === 'plagiarism' && (
          flagged.length === 0
            ? <EmptyState icon={AlertTriangle} message="No plagiarism detected" />
            : flagged.map((p: any, i: number) => (
                <PassageCard key={i} passage={{ ...p, type: 'plagiarism' }} index={i} />
              ))
        )}
        {activeTab === 'ai' && (
          highAi.length === 0
            ? <EmptyState icon={Bot} message="No AI-written content detected" />
            : highAi.map((r: any, i: number) => (
                <PassageCard
                  key={i}
                  passage={{
                    type: 'ai',
                    severity: r.ai_probability >= 0.85 ? 'high' : 'medium',
                    suspect_text: r.text,
                    score: r.ai_probability,
                    ai_probability: r.ai_probability,
                    signals: r.signals,
                    note: '',
                  }}
                  index={i}
                />
              ))
        )}
      </div>
    </div>
  )
}

function EmptyState({ icon: Icon, message }: { icon: any; message: string }) {
  return (
    <div className="flex flex-col items-center py-12 text-gray-400 gap-2">
      <Icon size={28} />
      <p className="text-sm">{message}</p>
    </div>
  )
}
