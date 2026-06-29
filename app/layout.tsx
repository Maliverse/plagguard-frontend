import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'PlagGuard — Plagiarism & AI Detection',
  description: 'Upload research documents to detect plagiarism and AI-written content.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
