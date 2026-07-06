'use client'
import { useState } from 'react'
import { ShieldCheck, Loader2 } from 'lucide-react'
import FileDropzone from '@/components/FileDropzone'
import ResultsPanel from '@/components/ResultsPanel'
import { analyzeDocuments, analyzeSingle, downloadReport } from '@/lib/api'

type Mode = 'compare' | 'single'

export default function Home() {
  const [mode, setMode] = useState<Mode>('compare')
  const [sourceFile, setSourceFile] = useState<File | null>(null)
  const [suspectFile, setSuspectFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [loadingMsg, setLoadingMsg] = useState('')
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState('')

  const canAnalyze = mode === 'compare'
    ? sourceFile && suspectFile
    : suspectFile

  const handleAnalyze = async () => {
  if (!suspectFile) return
  setError('')
  setLoading(true)
  setLoadingMsg('Extracting text from documents…')

  try {
    setTimeout(() => setLoadingMsg('Running analysis…'), 2000)
    setTimeout(() => setLoadingMsg('Detecting AI-written passages…'), 5000)

    let res
    if (mode === 'compare') {
      res = await analyzeDocuments(sourceFile!, suspectFile)
    } else {
      res = await analyzeSingle(suspectFile)
      // Normalize single-doc result to match compare format
      res = { ...res, plagiarism: null, source_filename: '—', suspect_filename: res.filename }
    }
    setResult(res)
  } catch (e: any) {
    setError(e.message || 'Analysis failed. Please try again.')
  } finally {
    setLoading(false)
  }
}

  const handleReset = () => {
    setResult(null)
    setSourceFile(null)
    setSuspectFile(null)
    setError('')
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50/30">
      <div className="max-w-3xl mx-auto px-4 py-10">

        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
            <ShieldCheck size={22} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">PlagGuard</h1>
            <p className="text-sm text-gray-500">Plagiarism & AI writing detection for research documents</p>
          </div>
        </div>

        {result ? (
          <ResultsPanel result={result} onReset={handleReset} />
        ) : (
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-6">

            {/* Mode tabs */}
            <div className="flex bg-gray-100 rounded-lg p-1 gap-1">
              {([
                { id: 'compare', label: 'Compare two documents' },
                { id: 'single', label: 'Check for AI writing only' },
              ] as { id: Mode; label: string }[]).map(({ id, label }) => (
                <button
                  key={id}
                  onClick={() => setMode(id)}
                  className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
                    mode === id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Upload area */}
            {mode === 'compare' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FileDropzone label="Source document (original)" file={sourceFile} onChange={setSourceFile} />
                <FileDropzone label="Suspect document (to check)" file={suspectFile} onChange={setSuspectFile} />
              </div>
            ) : (
              <FileDropzone label="Document to check" file={suspectFile} onChange={setSuspectFile} />
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              onClick={handleAnalyze}
              disabled={!canAnalyze || loading}
              className="w-full py-3 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  {loadingMsg}
                </>
              ) : (
                'Analyze documents'
              )}
            </button>

            {loading && (
              <p className="text-xs text-center text-gray-400">
                This usually takes 10–20 seconds depending on document length
              </p>
            )}
          </div>
        )}

        <p className="text-center text-xs text-gray-400 mt-8">
          Files are processed securely and not stored after analysis
        </p>
      </div>
    </main>
  )
}
