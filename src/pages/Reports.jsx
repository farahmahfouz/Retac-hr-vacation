import { useMemo, useState } from 'react'
import { CalendarRange, CheckCircle2, XCircle } from 'lucide-react'
import Card, { CardHeader } from '../components/Card'
import Avatar from '../components/Avatar'
import LeaveBadge from '../components/LeaveBadge'
import { useApp } from '../state/AppContext'
import { computeBalance } from '../lib/leaveRules'
import { daysInWindow, formatDate, isoOf, todayISO } from '../lib/date'

export default function Reports() {
  const { employees, leaves, settings } = useApp()
  const today = todayISO()
  const [employeeId, setEmployeeId] = useState(employees[0]?.id || '')
  const [from, setFrom] = useState(isoOf(new Date(new Date().getFullYear(), new Date().getMonth(), 1)))
  const [to, setTo] = useState(isoOf(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0)))

  const employee = employees.find((item) => item.id === employeeId)
  const validRange = Boolean(from && to && to >= from)

  const matches = useMemo(() => {
    if (!employee || !validRange) return []
    return leaves
      .filter((leave) => leave.employeeId === employee.id && leave.from <= to && leave.to >= from)
      .sort((a, b) => (a.from < b.from ? -1 : 1))
      .map((leave) => ({ ...leave, daysInRange: daysInWindow(leave.from, leave.to, from, to) }))
  }, [employee, leaves, from, to, validRange])

  const totalDays = matches.filter((leave) => leave.type !== 'official').reduce((acc, leave) => acc + leave.daysInRange, 0)
  const officialDays = matches.filter((leave) => leave.type === 'official').reduce((acc, leave) => acc + leave.daysInRange, 0)
  const balance = employee ? computeBalance(employee, leaves, settings) : null

  const everyone = useMemo(() => {
    if (!validRange) return []
    return employees
      .map((item) => {
        const days = leaves
          .filter((leave) => leave.employeeId === item.id && leave.type !== 'official')
          .reduce((acc, leave) => acc + daysInWindow(leave.from, leave.to, from, to), 0)
        return { employee: item, days }
      })
      .filter((row) => row.days > 0)
      .sort((a, b) => b.days - a.days)
  }, [employees, leaves, from, to, validRange])

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader title="Leave report" subtitle="Pick a period and an employee to check whether they have leave inside it." />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="label">Employee</label>
            <select value={employeeId} onChange={(event) => setEmployeeId(event.target.value)} className="input h-[42px]">
              {employees.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.code} · {item.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">From</label>
            <input type="date" value={from} onChange={(event) => setFrom(event.target.value)} className="input h-[42px]" />
          </div>
          <div>
            <label className="label">To</label>
            <input type="date" value={to} onChange={(event) => setTo(event.target.value)} className="input h-[42px]" />
          </div>
          <div className="flex items-end">
            <div className="flex h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-canvas px-3 text-[12px] font-semibold text-ink-500">
              <CalendarRange size={15} className="text-accent" />
              {validRange ? `${formatDate(from)} → ${formatDate(to)}` : 'Pick a valid period'}
            </div>
          </div>
        </div>
      </Card>

      <div
        className={`card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between ${
          matches.length ? 'border-[#C7EBD7] bg-[#F4FCF7] dark:border-[#1E4A36] dark:bg-[#0F2A20]' : 'border-line'
        }`}
      >
        <div className="flex items-start gap-3">
          {matches.length ? (
            <CheckCircle2 size={22} className="mt-0.5 shrink-0 text-success" />
          ) : (
            <XCircle size={22} className="mt-0.5 shrink-0 text-ink-300" />
          )}
          <div>
            <p className="text-[15px] font-extrabold text-ink-900">
              {employee?.name} {matches.length ? `has ${totalDays} leave ${totalDays === 1 ? 'day' : 'days'} in this period` : 'has no leave in this period'}
            </p>
            <p className="mt-1 text-[12px] text-ink-500">
              {matches.length
                ? `${matches.length} record${matches.length === 1 ? '' : 's'} between ${formatDate(from)} and ${formatDate(to)}${
                    officialDays ? ` · ${officialDays} official holiday day${officialDays === 1 ? '' : 's'} (not deducted)` : ''
                  }`
                : `Checked every leave record for ${employee?.name} from ${formatDate(from)} to ${formatDate(to)}.`}
            </p>
          </div>
        </div>
        {balance ? (
          <div className="flex shrink-0 items-center gap-4 rounded-xl bg-surface px-4 py-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Balance now</p>
              <p className={`text-[17px] font-extrabold ${balance.remaining < 0 ? 'text-danger' : 'text-ink-900'}`}>{balance.remaining} d</p>
            </div>
            <div className="h-8 w-px bg-line" />
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Entitlement</p>
              <p className="text-[17px] font-extrabold text-ink-900">{balance.annualEntitlement} d</p>
            </div>
          </div>
        ) : null}
      </div>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-5">
        <Card className="xl:col-span-3" padded={false}>
          <div className="border-b border-line px-5 py-4">
            <h3 className="text-[15px] font-bold text-ink-900">Records in this period</h3>
            <p className="mt-0.5 text-xs text-ink-400">{employee?.name} · {employee?.code}</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-canvas text-[11px] uppercase tracking-wide text-ink-400">
                <tr>
                  <th className="px-5 py-3 font-semibold">Type</th>
                  <th className="px-5 py-3 font-semibold">From</th>
                  <th className="px-5 py-3 font-semibold">To</th>
                  <th className="px-5 py-3 font-semibold">Days in period</th>
                </tr>
              </thead>
              <tbody>
                {matches.map((leave) => (
                  <tr key={leave.id} className="border-t border-line">
                    <td className="px-5 py-3">
                      <LeaveBadge type={leave.type} />
                    </td>
                    <td className="px-5 py-3 text-[13px] text-ink-700">{formatDate(leave.from)}</td>
                    <td className="px-5 py-3 text-[13px] text-ink-700">{formatDate(leave.to)}</td>
                    <td className="px-5 py-3 text-[13px] font-bold text-ink-900">{leave.daysInRange}</td>
                  </tr>
                ))}
                {matches.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-10 text-center text-sm text-ink-400">
                      No leave records overlap this period.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="xl:col-span-2" padded={false}>
          <div className="border-b border-line px-5 py-4">
            <h3 className="text-[15px] font-bold text-ink-900">Everyone in this period</h3>
            <p className="mt-0.5 text-xs text-ink-400">Employees with leave days between the two dates</p>
          </div>
          <div className="divide-y divide-line">
            {everyone.map(({ employee: item, days }) => (
              <div key={item.id} className="flex items-center gap-3 px-5 py-3">
                <Avatar name={item.name} size={30} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-ink-900">{item.name}</p>
                  <p className="text-[11px] text-ink-400">{item.department}</p>
                </div>
                <span className="chip bg-brand-50 text-accent">{days} d</span>
              </div>
            ))}
            {everyone.length === 0 ? <p className="px-5 py-8 text-center text-[12px] text-ink-400">No leave in this period.</p> : null}
          </div>
        </Card>
      </div>

      <p className="px-1 text-[11px] text-ink-400">
        Report generated on {formatDate(today)}. Official holidays are listed but never deducted from a balance.
      </p>
    </div>
  )
}
