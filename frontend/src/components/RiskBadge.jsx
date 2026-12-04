import React from 'react'

const STYLE_MAP = {
  low: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  medium: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  high: 'bg-orange-500/15 text-orange-300 border-orange-500/40',
  very_high: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
}

export default function RiskBadge({ level, label }) {
  const classes = STYLE_MAP[level] || STYLE_MAP.low
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${classes}`}>
      <span className="h-2 w-2 rounded-full bg-current" />
      {label}
    </span>
  )
}
