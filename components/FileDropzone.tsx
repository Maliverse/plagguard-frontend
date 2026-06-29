'use client'
import { useRef, useState } from 'react'
import { Upload, FileText, X } from 'lucide-react'
import clsx from 'clsx'

interface Props {
  label: string
  file: File | null
  onChange: (f: File | null) => void
}

export default function FileDropzone({ label, file, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f && isValid(f)) onChange(f)
  }

  const isValid = (f: File) =>
    f.name.match(/\.(pdf|docx|doc)$/i) !== null

  return (
    <div>
      <p className="text-sm font-medium text-gray-600 mb-2">{label}</p>
      {file ? (
        <div className="flex items-center gap-3 p-4 bg-white border border-gray-200 rounded-xl">
          <FileText size={20} className="text-indigo-500 shrink-0" />
          <span className="text-sm text-gray-800 truncate flex-1">{file.name}</span>
          <span className="text-xs text-gray-400">{(file.size / 1024).toFixed(0)} KB</span>
          <button onClick={() => onChange(null)} className="text-gray-400 hover:text-gray-600">
            <X size={16} />
          </button>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={clsx(
            'flex flex-col items-center justify-center gap-2 p-8 border-2 border-dashed rounded-xl cursor-pointer transition-colors',
            dragging ? 'border-indigo-400 bg-indigo-50' : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
          )}
        >
          <Upload size={24} className="text-gray-400" />
          <p className="text-sm text-gray-500">Drop PDF or DOCX here, or click to browse</p>
          <p className="text-xs text-gray-400">Max 10MB</p>
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept=".pdf,.docx,.doc"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f && isValid(f)) onChange(f)
        }}
      />
    </div>
  )
}
