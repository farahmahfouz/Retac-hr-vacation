import { leaveTypeMeta } from '../lib/leaveRules'

export default function LeaveBadge({ type, children }) {
  const meta = leaveTypeMeta(type)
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
    <span className={`chip ${negative ? 'bg-[#FDECEC] text-[#C0392B]' : value === 0 ? 'bg-[#FEF4E6] text-[#B45309]' : 'bg-[#E9F9F0] text-[#12855A]'}`}>
      {value} {suffix}
    </span>
  )
}
