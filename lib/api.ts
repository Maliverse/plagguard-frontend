const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export async function analyzeDocuments(source: File, suspect: File) {
  const form = new FormData()
  form.append('source', source)
  form.append('suspect', suspect)
  const res = await fetch(`${API}/api/analyze`, { method: 'POST', body: form })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Unknown error' }))
    throw new Error(err.detail || `Server error ${res.status}`)
  }
  return res.json()
}

export async function analyzeSingle(document: File) {
  const form = new FormData()
  form.append('document', document)
  const res = await fetch(`${API}/api/analyze-single`, { method: 'POST', body: form })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Unknown error' }))
    throw new Error(err.detail || `Server error ${res.status}`)
  }
  return res.json()
}

export async function rephraseText(text: string, context = '') {
  const res = await fetch(`${API}/api/rephrase`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, context }),
  })
  if (!res.ok) throw new Error('Rephrasing failed')
  return res.json()
}

export async function downloadReport(analysisResult: object, filename: string) {
  const res = await fetch(`${API}/api/report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ analysis_result: analysisResult, filename }),
  })
  if (!res.ok) throw new Error('Report generation failed')
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'plagguard-report.pdf'
  a.click()
  URL.revokeObjectURL(url)
}
