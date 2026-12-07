import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowDownRight, ArrowUpRight, CalendarClock, ChevronRight, Search, UserCheck, Users, Wallet } from 'lucide-react'
import Card, { CardHeader } from '../components/Card'
import StatCard from '../components/StatCard'
import Avatar from '../components/Avatar'
import EmployeeModal from './EmployeeModal'
import { DonutChart, TrendChart } from '../components/Charts'
import { useApp } from '../state/AppContext'
import { annualEntitlement, computeBalance, yearlyTotal } from '../lib/leaveRules'
import { leaveStyle } from '../lib/themeColors'
import { useTheme } from '../state/ThemeContext'
import { daysInWindow, isoOf, monthShort, serviceYears, todayISO } from '../lib/date'

export default function Employees() {
  const { employees, leaves, settings } = useApp()
  const { theme } = useTheme()
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [department, setDepartment] = useState('all')

  const year = new Date().getFullYear()
  const today = todayISO()

  const rows = useMemo(
    () =>
      employees
        .map((employee) => ({ employee, balance: computeBalance(employee, leaves, settings, year) }))
        .sort((a, b) => a.employee.code.localeCompare(b.employee.code)),
    [employees, leaves, settings, year],
  )

  const departments = useMemo(() => Array.from(new Set(employees.map((e) => e.department))).sort(), [employees])

  const filtered = rows.filter(({ employee }) => {
    const q = query.trim().toLowerCase()
    const matchesQuery =
      !q ||
      employee.name.toLowerCase().includes(q) ||
      employee.code.toLowerCase().includes(q) ||
      employee.jobTitle.toLowerCase().includes(q)
    const matchesDepartment = department === 'all' || employee.department === department
    return matchesQuery && matchesDepartment
  })

  const totals = rows.reduce(
    (acc, { balance }) => ({
      used: acc.used + balance.usedTotal,
      remaining: acc.remaining + balance.remaining,
      entitlement: acc.entitlement + balance.annualEntitlement,
      annualUsed: acc.annualUsed + balance.annualUsed,
      casualUsed: acc.casualUsed + balance.casualUsed,
      officialUsed: acc.officialUsed + balance.officialUsed,
      negative: acc.negative + (balance.remaining < 0 ? 1 : 0),
    }),
    { used: 0, remaining: 0, entitlement: 0, annualUsed: 0, casualUsed: 0, officialUsed: 0, negative: 0 },
  )

  const onLeaveToday = employees.filter((employee) =>
    leaves.some((leave) => leave.employeeId === employee.id && leave.type !== 'official' && leave.from <= today && leave.to >= today),
  ).length

  const donutData = [
    { name: 'Annual', value: totals.annualUsed, color: leaveStyle('annual', theme).color },
    { name: 'Casual', value: totals.casualUsed, color: leaveStyle('casual', theme).color },
    { name: 'Official', value: totals.officialUsed, color: leaveStyle('official', theme).color },
  ].filter((item) => item.value > 0)

  const trendData = useMemo(
    () =>
      Array.from({ length: 12 }, (_, month) => {
        const start = isoOf(new Date(year, month, 1))
        const end = isoOf(new Date(year, month + 1, 0))
        const days = leaves
          .filter((leave) => leave.type !== 'official')
          .reduce((acc, leave) => acc + daysInWindow(leave.from, leave.to, start, end), 0)
        return { month: monthShort(month), days }
      }),
    [leaves, year],
  )

  const selectedCode = searchParams.get('employee')
  const selected = employees.find((employee) => employee.code === selectedCode) || null

  const openEmployee = (code) => setSearchParams({ employee: code })
  const closeEmployee = () => setSearchParams({})

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Users} label="Total employees" value={employees.length} hint={`${departments.length} departments`} tone="flat" accent="brand" />
        <StatCard
          icon={CalendarClock}
          label={`Days deducted ${year}`}
          value={totals.used}
          hint={`${totals.officialUsed} official days excluded`}
          tone="up"
          accent="violet"
        />
        <StatCard
          icon={Wallet}
          label="Balance remaining"
          value={totals.remaining}
          hint={totals.negative ? `${totals.negative} over balance` : 'All within balance'}
          tone={totals.negative ? 'down' : 'up'}
          accent={totals.negative ? 'red' : 'green'}
        />
        <StatCard icon={UserCheck} label="On leave today" value={onLeaveToday} hint={formatHint(today)} tone="flat" accent="amber" />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
        <Card className="xl:col-span-2">
          <CardHeader title="Leave usage by type" subtitle={`All days recorded in ${year}, official holidays included`} />
          <DonutChart data={donutData} total={totals.annualUsed + totals.casualUsed + totals.officialUsed} centerLabel="days recorded" />
          <div className="mt-4 space-y-2">
            {donutData.length ? (
              donutData.map((item) => (
                <div key={item.name} className="flex items-center justify-between rounded-lg bg-canvas px-3 py-2">
                  <span className="flex items-center gap-2 text-[12px] font-semibold text-ink-700">
                    <span className="h-2 w-2 rounded-full" style={{ background: item.color }} />
                    {item.name}
                  </span>
                  <span className="text-[12px] font-bold text-ink-900">{item.value} d</span>
                </div>
              ))
            ) : (
              <p className="text-[12px] text-ink-400">No leave recorded this year yet.</p>
            )}
          </div>
        </Card>

        <Card className="xl:col-span-3">
          <CardHeader
            title="Leave days by month"
            subtitle={`Annual and casual leave across ${year}`}
            action={<span className="chip bg-brand-50 text-accent">Last 12 months</span>}
          />
          <TrendChart data={trendData} />
          <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] font-semibold text-ink-400">
            <span className="flex items-center gap-1.5">
              <ArrowUpRight size={13} className="text-success" /> Peak month: {peakMonth(trendData)}
            </span>
            <span className="flex items-center gap-1.5">
              <ArrowDownRight size={13} className="text-danger" /> Official holidays are excluded from this chart
            </span>
          </div>
        </Card>
      </div>

      <Card padded={false}>
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-[15px] font-bold text-ink-900">Employees</h3>
            <p className="mt-0.5 text-xs text-ink-400">Click a row to see the month's usage and remaining balance.</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search name or code"
                className="h-10 w-full rounded-xl border border-line bg-surface pl-9 pr-3 text-sm outline-none focus:border-brand-300 focus:ring-4 focus:ring-brand-100 sm:w-[210px]"
              />
            </div>
            <select
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
              className="h-10 rounded-xl border border-line bg-surface px-3 text-sm font-medium text-ink-700 outline-none focus:border-brand-300"
            >
              <option value="all">All departments</option>
              {departments.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="bg-canvas text-[11px] uppercase tracking-wide text-ink-400">
              <tr>
                <th className="px-5 py-3 font-semibold">Employee</th>
                <th className="px-5 py-3 font-semibold">Department</th>
                <th className="px-5 py-3 font-semibold">Service</th>
                <th className="px-5 py-3 font-semibold">Annual</th>
                <th className="px-5 py-3 font-semibold">Used</th>
                <th className="px-5 py-3 font-semibold">Remaining</th>
                <th className="px-5 py-3 font-semibold">Total / year</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map(({ employee, balance }) => {
                const negative = balance.remaining < 0
                return (
                  <tr
                    key={employee.id}
                    onClick={() => openEmployee(employee.code)}
                    className="cursor-pointer border-t border-line transition hover:bg-canvas/70"
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={employee.name} size={34} />
                        <div>
                          <p className="text-[13px] font-bold text-ink-900">{employee.name}</p>
                          <p className="text-[11px] text-ink-400">{employee.code}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-[13px] text-ink-500">{employee.department}</td>
                    <td className="px-5 py-3 text-[13px] text-ink-500">{serviceYears(employee.joinDate)} yrs</td>
                    <td className="px-5 py-3 text-[13px] font-semibold text-ink-700">{annualEntitlement(employee)} d</td>
                    <td className="px-5 py-3 text-[13px] font-semibold text-ink-700">{balance.usedTotal} d</td>
                    <td className="px-5 py-3">
                      <span className={`chip ${negative ? 'bg-danger-soft text-danger' : 'bg-success-soft text-success'}`}>{balance.remaining} d</span>
                    </td>
                    <td className="px-5 py-3 text-[13px] font-semibold text-ink-700">{yearlyTotal(employee)} d</td>
                    <td className="px-5 py-3 text-right">
                      <ChevronRight size={16} className="ml-auto text-ink-300" />
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-sm text-ink-400">
                    No employees match that search.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Card>

      <EmployeeModal employee={selected} open={Boolean(selected)} onClose={closeEmployee} leaves={leaves} settings={settings} />
    </div>
  )
}

function peakMonth(data) {
  const top = data.reduce((best, item) => (item.days > best.days ? item : best), data[0] || { month: '—', days: 0 })
  return top.days ? `${top.month} (${top.days} d)` : '—'
}

function formatHint(iso) {
  return `As of ${new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}`
}
