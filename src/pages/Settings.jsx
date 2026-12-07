import { useEffect, useState } from 'react'
import { Building2, Check, Plus, RotateCcw, Save, ShieldCheck, Trash2, UserPlus } from 'lucide-react'
import Card, { CardHeader } from '../components/Card'
import Avatar from '../components/Avatar'
import { useApp } from '../state/AppContext'
import { ANNUAL_BASE_DAYS, ANNUAL_SENIOR_DAYS, DEFAULT_SETTINGS, SENIOR_YEARS, WEEKLY_REST_DAYS } from '../lib/leaveRules'
import { formatDate, serviceYears, todayISO } from '../lib/date'

const PERMISSIONS = [
  { key: 'employees.view', label: 'View employees' },
  { key: 'employees.manage', label: 'Add or edit employees' },
  { key: 'leaves.view', label: 'View leaves' },
  { key: 'leaves.create', label: 'Add leaves' },
  { key: 'leaves.approve', label: 'Approve leaves' },
  { key: 'reports.view', label: 'View reports' },
  { key: 'settings.manage', label: 'Manage settings' },
]

const TABS = [
  { key: 'employees', label: 'Add employee' },
  { key: 'departments', label: 'Departments' },
  { key: 'roles', label: 'User roles' },
  { key: 'rules', label: 'Leave rules' },
]

function nextCode(employees) {
  const highest = employees.reduce((max, employee) => {
    const number = Number(String(employee.code).replace(/\D/g, ''))
    return Number.isFinite(number) ? Math.max(max, number) : max
  }, 0)
  return `EMP-${String(highest + 1).padStart(3, '0')}`
}

export default function Settings() {
  const {
    employees,
    departments,
    roles,
    settings,
    addEmployee,
    deleteEmployee,
    addDepartment,
    deleteDepartment,
    addRole,
    deleteRole,
    updateSettings,
    resetDemoData,
    mode,
  } = useApp()
  const [tab, setTab] = useState('employees')

  const [employeeForm, setEmployeeForm] = useState({
    name: '',
    email: '',
    departmentId: departments[0]?.id || '',
    jobTitle: '',
    joinDate: todayISO(),
  })
  const [employeeError, setEmployeeError] = useState('')
  const [employeeFlash, setEmployeeFlash] = useState('')

  const [departmentForm, setDepartmentForm] = useState({ name: '', manager: '' })
  const [roleForm, setRoleForm] = useState({ name: '', description: '', permissions: ['leaves.view'] })
  const [rules, setRules] = useState({ casualOwnBucket: settings.casualOwnBucket, casualAllowance: settings.casualAllowance })
  const [rulesFlash, setRulesFlash] = useState('')

  useEffect(() => {
    if (!employeeForm.departmentId && departments[0]) {
      setEmployeeForm((prev) => ({ ...prev, departmentId: departments[0].id }))
    }
  }, [departments, employeeForm.departmentId])

  const submitEmployee = async (event) => {
    event.preventDefault()
    setEmployeeError('')
    setEmployeeFlash('')
    if (!employeeForm.name.trim()) return setEmployeeError('Enter the employee name.')
    const department = departments.find((item) => item.id === employeeForm.departmentId)
    try {
      const created = await addEmployee({
        code: nextCode(employees),
        name: employeeForm.name.trim(),
        email: employeeForm.email.trim(),
        departmentId: employeeForm.departmentId,
        department: department?.name || 'Unassigned',
        jobTitle: employeeForm.jobTitle.trim() || 'Team member',
        joinDate: employeeForm.joinDate,
        status: 'active',
      })
      setEmployeeFlash(`${created.name} added as ${created.code}.`)
      setEmployeeForm({ name: '', email: '', departmentId: departments[0]?.id || '', jobTitle: '', joinDate: todayISO() })
    } catch (error) {
      setEmployeeError(error?.message || 'Could not add that employee.')
    }
  }

  const submitDepartment = async (event) => {
    event.preventDefault()
    if (!departmentForm.name.trim()) return
    await addDepartment({ name: departmentForm.name.trim(), manager: departmentForm.manager.trim() })
    setDepartmentForm({ name: '', manager: '' })
  }

  const submitRole = async (event) => {
    event.preventDefault()
    if (!roleForm.name.trim()) return
    await addRole({ name: roleForm.name.trim(), description: roleForm.description.trim(), permissions: roleForm.permissions })
    setRoleForm({ name: '', description: '', permissions: ['leaves.view'] })
  }

  const saveRules = async () => {
    await updateSettings({ casualOwnBucket: rules.casualOwnBucket, casualAllowance: Number(rules.casualAllowance) || 0 })
    setRulesFlash('Leave rules saved.')
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`rounded-xl px-4 py-2 text-[13px] font-semibold transition ${
              tab === item.key ? 'bg-brand-600 text-white' : 'border border-line bg-surface text-ink-500 hover:text-ink-900'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'employees' ? (
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-5">
          <Card className="xl:col-span-2">
            <CardHeader title="Add employee" subtitle="The code is generated automatically." />
            <form onSubmit={submitEmployee} className="space-y-3">
              <div>
                <label className="label">Full name</label>
                <input value={employeeForm.name} onChange={(event) => setEmployeeForm({ ...employeeForm, name: event.target.value })} className="input" placeholder="e.g. Hana Samir" />
              </div>
              <div>
                <label className="label">Work email</label>
                <input value={employeeForm.email} onChange={(event) => setEmployeeForm({ ...employeeForm, email: event.target.value })} className="input" placeholder="name@metrixa.co" />
              </div>
              <div>
                <label className="label">Department</label>
                <select value={employeeForm.departmentId} onChange={(event) => setEmployeeForm({ ...employeeForm, departmentId: event.target.value })} className="input">
                  {departments.map((department) => (
                    <option key={department.id} value={department.id}>
                      {department.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Job title</label>
                <input value={employeeForm.jobTitle} onChange={(event) => setEmployeeForm({ ...employeeForm, jobTitle: event.target.value })} className="input" placeholder="e.g. Marketing Specialist" />
              </div>
              <div>
                <label className="label">Join date</label>
                <input type="date" value={employeeForm.joinDate} onChange={(event) => setEmployeeForm({ ...employeeForm, joinDate: event.target.value })} className="input" />
              </div>
              <button type="submit" className="btn-primary w-full">
                <UserPlus size={16} />
                Add employee
              </button>
              {employeeError ? <p className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-xs font-semibold text-danger">{employeeError}</p> : null}
              {employeeFlash ? <p className="rounded-xl bg-success-soft px-3.5 py-2.5 text-xs font-semibold text-success">{employeeFlash}</p> : null}
            </form>
          </Card>

          <Card className="xl:col-span-3" padded={false}>
            <div className="border-b border-line px-5 py-4">
              <h3 className="text-[15px] font-bold text-ink-900">Employees</h3>
              <p className="mt-0.5 text-xs text-ink-400">{employees.length} people</p>
            </div>
            <div className="max-h-[560px] overflow-y-auto">
              {employees.map((employee) => (
                <div key={employee.id} className="flex items-center gap-3 border-b border-line px-5 py-3 last:border-b-0">
                  <Avatar name={employee.name} size={32} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-bold text-ink-900">{employee.name}</p>
                    <p className="truncate text-[11px] text-ink-400">
                      {employee.code} · {employee.department} · {serviceYears(employee.joinDate)} yrs · joined {formatDate(employee.joinDate)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteEmployee(employee.id)}
                    className="rounded-lg p-1.5 text-ink-300 transition hover:bg-danger-soft hover:text-danger"
                    title="Remove employee"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </Card>
        </div>
      ) : null}

      {tab === 'departments' ? (
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-5">
          <Card className="xl:col-span-2">
            <CardHeader title="Add department" subtitle="Departments group employees in every page." />
            <form onSubmit={submitDepartment} className="space-y-3">
              <div>
                <label className="label">Department name</label>
                <input value={departmentForm.name} onChange={(event) => setDepartmentForm({ ...departmentForm, name: event.target.value })} className="input" placeholder="e.g. Marketing" />
              </div>
              <div>
                <label className="label">Manager (optional)</label>
                <input value={departmentForm.manager} onChange={(event) => setDepartmentForm({ ...departmentForm, manager: event.target.value })} className="input" placeholder="e.g. Hana Samir" />
              </div>
              <button type="submit" className="btn-primary w-full">
                <Building2 size={16} />
                Add department
              </button>
            </form>
          </Card>

          <Card className="xl:col-span-3" padded={false}>
            <div className="border-b border-line px-5 py-4">
              <h3 className="text-[15px] font-bold text-ink-900">Departments</h3>
              <p className="mt-0.5 text-xs text-ink-400">{departments.length} departments</p>
            </div>
            {departments.map((department) => {
              const count = employees.filter((employee) => employee.departmentId === department.id || employee.department === department.name).length
              return (
                <div key={department.id} className="flex items-center gap-3 border-b border-line px-5 py-3 last:border-b-0">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-accent">
                    <Building2 size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-bold text-ink-900">{department.name}</p>
                    <p className="truncate text-[11px] text-ink-400">
                      {department.manager ? `Manager: ${department.manager}` : 'No manager set'} · {count} employees
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteDepartment(department.id)}
                    className="rounded-lg p-1.5 text-ink-300 transition hover:bg-danger-soft hover:text-danger"
                    title="Remove department"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              )
            })}
          </Card>
        </div>
      ) : null}

      {tab === 'roles' ? (
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-5">
          <Card className="xl:col-span-2">
            <CardHeader title="Add user role" subtitle="Choose what this role is allowed to do." />
            <form onSubmit={submitRole} className="space-y-3">
              <div>
                <label className="label">Role name</label>
                <input value={roleForm.name} onChange={(event) => setRoleForm({ ...roleForm, name: event.target.value })} className="input" placeholder="e.g. Team Lead" />
              </div>
              <div>
                <label className="label">Description</label>
                <input value={roleForm.description} onChange={(event) => setRoleForm({ ...roleForm, description: event.target.value })} className="input" placeholder="What this role is for" />
              </div>
              <div>
                <label className="label">Permissions</label>
                <div className="space-y-1.5">
                  {PERMISSIONS.map((permission) => {
                    const checked = roleForm.permissions.includes(permission.key)
                    return (
                      <button
                        key={permission.key}
                        type="button"
                        onClick={() =>
                          setRoleForm({
                            ...roleForm,
                            permissions: checked
                              ? roleForm.permissions.filter((key) => key !== permission.key)
                              : [...roleForm.permissions, permission.key],
                          })
                        }
                        className={`flex w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-[12px] font-semibold transition ${
                          checked ? 'border-brand-200 bg-brand-50 text-accent' : 'border-line bg-surface text-ink-500'
                        }`}
                      >
                        <span className={`flex h-4 w-4 items-center justify-center rounded ${checked ? 'bg-brand-600 text-white' : 'border border-line'}`}>
                          {checked ? <Check size={11} /> : null}
                        </span>
                        {permission.label}
                      </button>
                    )
                  })}
                </div>
              </div>
              <button type="submit" className="btn-primary w-full">
                <Plus size={16} />
                Add role
              </button>
            </form>
          </Card>

          <Card className="xl:col-span-3" padded={false}>
            <div className="border-b border-line px-5 py-4">
              <h3 className="text-[15px] font-bold text-ink-900">User roles</h3>
              <p className="mt-0.5 text-xs text-ink-400">{roles.length} roles</p>
            </div>
            <div className="divide-y divide-line">
              {roles.map((role) => (
                <div key={role.id} className="px-5 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="flex items-center gap-2 text-[13px] font-bold text-ink-900">
                        <ShieldCheck size={15} className="text-accent" />
                        {role.name}
                      </p>
                      {role.description ? <p className="mt-1 text-[11px] text-ink-400">{role.description}</p> : null}
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteRole(role.id)}
                      className="rounded-lg p-1.5 text-ink-300 transition hover:bg-danger-soft hover:text-danger"
                      title="Remove role"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {(role.permissions || []).map((key) => (
                      <span key={key} className="chip bg-canvas text-ink-500">
                        {PERMISSIONS.find((permission) => permission.key === key)?.label || key}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      ) : null}

      {tab === 'rules' ? (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <Card>
            <CardHeader title="Leave rules" subtitle="These figures follow your policy. They are fixed in version 1." />
            <div className="space-y-2">
              {[
                ['Annual leave, first ten years', `${ANNUAL_BASE_DAYS} days / year`],
                ['Annual leave, after ten years of service', `${ANNUAL_SENIOR_DAYS} days / year`],
                ['Weekly rest', `${WEEKLY_REST_DAYS} days / year (one day a week)`],
                ['Total per year', `${ANNUAL_BASE_DAYS + WEEKLY_REST_DAYS} days, or ${ANNUAL_SENIOR_DAYS + WEEKLY_REST_DAYS} after ${SENIOR_YEARS} years`],
                ['Official holidays', 'Never deducted from any balance'],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-3 rounded-xl bg-canvas px-4 py-3">
                  <span className="text-[12px] font-semibold text-ink-500">{label}</span>
                  <span className="text-[12px] font-bold text-ink-900">{value}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader title="Casual leave" subtitle="How casual leave counts against the balance." />
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setRules({ ...rules, casualOwnBucket: !rules.casualOwnBucket })}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-line px-4 py-3 text-left"
              >
                <span>
                  <span className="block text-[12px] font-bold text-ink-900">Casual leave has its own balance</span>
                  <span className="mt-0.5 block text-[11px] text-ink-400">
                    Off: casual days are deducted from the annual balance. On: they use a separate allowance.
                  </span>
                </span>
                <span className={`flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition ${rules.casualOwnBucket ? 'bg-brand-600' : 'bg-[#DDE1EE] dark:bg-[#333A4C]'}`}>
                  <span className={`h-5 w-5 rounded-full bg-white transition ${rules.casualOwnBucket ? 'translate-x-5' : ''}`} />
                </span>
              </button>

              <div>
                <label className="label">Casual allowance (days per year)</label>
                <input
                  type="number"
                  min="0"
                  value={rules.casualAllowance}
                  onChange={(event) => setRules({ ...rules, casualAllowance: event.target.value })}
                  className="input"
                  disabled={!rules.casualOwnBucket}
                />
              </div>

              <button type="button" onClick={saveRules} className="btn-primary w-full">
                <Save size={16} />
                Save leave rules
              </button>
              {rulesFlash ? <p className="rounded-xl bg-success-soft px-3.5 py-2.5 text-xs font-semibold text-success">{rulesFlash}</p> : null}

              {mode === 'demo' ? (
                <button
                  type="button"
                  onClick={async () => {
                    await resetDemoData()
                    setRules({ casualOwnBucket: DEFAULT_SETTINGS.casualOwnBucket, casualAllowance: DEFAULT_SETTINGS.casualAllowance })
                    setRulesFlash('Demo data restored to the original sample.')
                  }}
                  className="btn-ghost w-full"
                >
                  <RotateCcw size={15} />
                  Reset demo data
                </button>
              ) : null}
            </div>
          </Card>
        </div>
      ) : null}
    </div>
  )
}
