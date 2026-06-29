import clsx from 'clsx'

interface Props {
  score: number   // 0–1
  label: string
  sublabel?: string
  size?: 'sm' | 'md' | 'lg'
}

export default function ScoreRing({ score, label, sublabel, size = 'md' }: Props) {
  const pct = Math.round(score * 100)
  const r = size === 'lg' ? 44 : size === 'md' ? 34 : 24
  const stroke = size === 'lg' ? 6 : 5
  const circ = 2 * Math.PI * r
  const offset = circ - (pct / 100) * circ

  const color = score < 0.2 ? '#639922' : score < 0.45 ? '#EF9F27' : '#E24B4A'
  const dim = (r + stroke) * 2 + 4
  const center = dim / 2

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={dim} height={dim} viewBox={`0 0 ${dim} ${dim}`}>
        <circle cx={center} cy={center} r={r} fill="none" stroke="#E5E7EB" strokeWidth={stroke} />
        <circle
          cx={center} cy={center} r={r}
          fill="none" stroke={color} strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${center} ${center})`}
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
        <text x={center} y={center} textAnchor="middle" dominantBaseline="central"
          fontSize={size === 'lg' ? 16 : 13} fontWeight="600" fill={color}>
          {pct}%
        </text>
      </svg>
      <p className={clsx('font-medium text-gray-800', size === 'lg' ? 'text-sm' : 'text-xs')}>{label}</p>
      {sublabel && <p className="text-xs text-gray-400">{sublabel}</p>}
    </div>
  )
}
