import { useLeaveStyle } from '../lib/themeColors'

export default function LeaveBadge({ type, children }) {
  const meta = useLeaveStyle(type)
  return (
    <span className="chip" style={{ background: meta.soft, color: meta.color }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: meta.color }} />
      {children ?? meta.label}
    </span>
  )
}

export function BalancePill({ value, suffix = 'days left' }) {
  const negative = value < 0
  return (
    <span className={`chip ${negative ? 'bg-danger-soft text-danger' : value === 0 ? 'bg-warning-soft text-warning' : 'bg-success-soft text-success'}`}>
      {value} {suffix}
    </span>
  )
}
