import { useMemo, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import Modal from '../components/Modal'
import LeaveBadge from '../components/LeaveBadge'
import Avatar from '../components/Avatar'
import { annualEntitlement, computeBalance, yearlyTotal } from '../lib/leaveRules'
import { chartColors } from '../lib/themeColors'
import { useTheme } from '../state/ThemeContext'
import { addMonths, daysInWindow, formatDate, isoOf, monthLabel, serviceYears, startOfMonth } from '../lib/date'

function Tile({ label, value, tone = 'default' }) {
  const tones = {
    default: 'text-ink-900',
    good: 'text-success',
    bad: 'text-danger',
  }
  return (
    <div className="rounded-xl border border-line px-4 py-3">
      <p className="text-[11px] font-semibold text-ink-400">{label}</p>
      <p className={`mt-1 text-[19px] font-extrabold leading-none ${tones[tone]}`}>{value}</p>
    </div>
  )
}

export default function EmployeeModal({ employee, open, onClose, leaves, settings }) {
  const { theme } = useTheme()
  const chart = chartColors(theme)
  const [monthCursor, setMonthCursor] = useState(() => startOfMonth(new Date()))

  const year = new Date().getFullYear()
  const balance = useMemo(() => (employee ? computeBalance(employee, leaves, settings, year) : null), [employee, leaves, settings, year])

  const monthLeaves = useMemo(() => {
    if (!employee) return []
    const start = isoOf(monthCursor)
    const end = isoOf(new Date(monthCursor.getFullYear(), monthCursor.getMonth() + 1, 0))
    return leaves
      .filter((l) => l.employeeId === employee.id && l.from <= end && l.to >= start)
      .sort((a, b) => (a.from < b.from ? -1 : 1))
      .map((l) => ({ ...l, daysInMonth: daysInWindow(l.from, l.to, start, end) }))
  }, [employee, leaves, monthCursor])

  const monthDays = monthLeaves.reduce((acc, l) => (l.type === 'official' ? acc : acc + l.daysInMonth), 0)
  const history = useMemo(() => {
    if (!employee) return []
    return leaves
      .filter((l) => l.employeeId === employee.id)
      .sort((a, b) => (a.from < b.from ? 1 : -1))
  }, [employee, leaves])

  if (!employee || !balance) return null

  const usedRatio = Math.min(100, Math.round((balance.usedTotal / balance.annualEntitlement) * 100))
  const over = balance.remaining < 0

  return (
    <Modal open={open} onClose={onClose} title={employee.name} subtitle={`${employee.code} · ${employee.jobTitle} · ${employee.department}`} width="max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-canvas px-4 py-3">
        <div className="flex items-center gap-3">
          <Avatar name={employee.name} size={42} />
          <div>
            <p className="text-sm font-bold text-ink-900">{employee.name}</p>
            <p className="text-[11px] text-ink-400">
              Joined {formatDate(employee.joinDate)} · {serviceYears(employee.joinDate)} years of service
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="chip bg-surface text-ink-500">{annualEntitlement(employee)} annual days / year</span>
          <span className="chip bg-surface text-ink-500">{yearlyTotal(employee)} total days / year</span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Tile label="Annual entitlement" value={`${balance.annualEntitlement} d`} />
        <Tile label="Used this year" value={`${balance.usedTotal} d`} />
        <Tile label="Remaining" value={`${balance.remaining} d`} tone={over ? 'bad' : 'good'} />
        <Tile label="Days used this month" value={`${monthDays} d`} />
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-ink-400">
          <span>Yearly balance used</span>
          <span className={over ? 'text-danger' : 'text-ink-500'}>
            {balance.usedTotal} of {balance.annualEntitlement} days
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-canvas">
          <div className="h-full rounded-full" style={{ width: `${usedRatio}%`, background: over ? chart.danger : chart.accent }} />
        </div>
        {over ? <p className="mt-1.5 text-[11px] font-semibold text-danger">Over the yearly balance by {Math.abs(balance.remaining)} days.</p> : null}
      </div>

      <div className="mt-6 flex items-center justify-between">
        <h4 className="text-[13px] font-bold text-ink-900">This month</h4>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setMonthCursor((d) => addMonths(d, -1))} className="rounded-lg border border-line p-1.5 text-ink-500 hover:bg-canvas">
            <ChevronLeft size={14} />
          </button>
          <span className="min-w-[110px] text-center text-[12px] font-semibold text-ink-700">{monthLabel(monthCursor.getFullYear(), monthCursor.getMonth())}</span>
          <button type="button" onClick={() => setMonthCursor((d) => addMonths(d, 1))} className="rounded-lg border border-line p-1.5 text-ink-500 hover:bg-canvas">
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      <div className="mt-3 rounded-xl border border-line">
        {monthLeaves.length ? (
          monthLeaves.map((leave) => (
            <div key={leave.id} className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 last:border-b-0">
              <div className="flex items-center gap-3">
                <LeaveBadge type={leave.type} />
                <span className="text-[13px] font-semibold text-ink-700">
                  {formatDate(leave.from)} → {formatDate(leave.to)}
                </span>
              </div>
              <span className="text-[12px] font-bold text-ink-900">
                {leave.daysInMonth} d {leave.type === 'official' ? <span className="font-medium text-ink-400">(not deducted)</span> : null}
              </span>
            </div>
          ))
        ) : (
          <div className="flex items-center gap-2.5 px-4 py-6 text-[12px] text-ink-400">
            <CalendarDays size={16} />
            No leave recorded in {monthLabel(monthCursor.getFullYear(), monthCursor.getMonth())}.
          </div>
        )}
      </div>

      <h4 className="mb-2 mt-6 text-[13px] font-bold text-ink-900">Leave history</h4>
      <div className="overflow-hidden rounded-xl border border-line">
        <table className="w-full text-left text-[12px]">
          <thead className="bg-canvas text-[11px] uppercase tracking-wide text-ink-400">
            <tr>
              <th className="px-4 py-2.5 font-semibold">Type</th>
              <th className="px-4 py-2.5 font-semibold">From</th>
              <th className="px-4 py-2.5 font-semibold">To</th>
              <th className="px-4 py-2.5 font-semibold">Days</th>
              <th className="px-4 py-2.5 font-semibold">Note</th>
            </tr>
          </thead>
          <tbody>
            {history.map((leave) => (
              <tr key={leave.id} className="border-t border-line">
                <td className="px-4 py-2.5">
                  <LeaveBadge type={leave.type} />
                </td>
                <td className="px-4 py-2.5 text-ink-700">{formatDate(leave.from)}</td>
                <td className="px-4 py-2.5 text-ink-700">{formatDate(leave.to)}</td>
                <td className="px-4 py-2.5 font-semibold text-ink-900">{leave.days}</td>
                <td className="px-4 py-2.5 text-ink-400">{leave.note || '—'}</td>
              </tr>
            ))}
            {history.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-ink-400">
                  No leave recorded yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <div className="mt-4 grid gap-2 text-[11px] text-ink-400 sm:grid-cols-2">
        <p>Annual: {balance.annualEntitlement} days. Weekly rest: {balance.weeklyRest} days. Total: {balance.yearlyTotal} days.</p>
        <p>Casual used: {balance.casualUsed} d · Official holidays: {balance.officialUsed} d (never deducted).</p>
      </div>
    </Modal>
  )
}
