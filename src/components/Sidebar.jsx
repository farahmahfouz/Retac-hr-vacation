import { NavLink } from 'react-router-dom'
import { BarChart3, BookOpen, CalendarCheck2, CalendarDays, LifeBuoy, LogOut, Users } from 'lucide-react'
import Avatar from './Avatar'
import { useApp } from '../state/AppContext'

export const NAV_ITEMS = [
  { to: '/employees', label: 'Employees', icon: Users },
  { to: '/leaves', label: 'Leaves', icon: CalendarCheck2 },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
]

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-brand-600">
        <svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="6.5" stroke="white" strokeWidth="3.4" />
          <path d="M16 3.6v4.2M16 24.2v4.2" stroke="white" strokeWidth="3.4" strokeLinecap="round" />
        </svg>
      </span>
      <span className="text-[19px] font-extrabold tracking-tight text-brand-600">Retac</span>
    </div>
  )
}

export default function Sidebar({ open, onClose, onOpenGuide }) {
  const { user, signOut, mode } = useApp()

  return (
    <>
      {open ? <div className="fixed inset-0 z-30 bg-ink-900/30 lg:hidden" onClick={onClose} /> : null}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[248px] flex-col border-r border-line bg-white px-4 py-6 transition-transform lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-2">
          <Logo />
        </div>

        <p className="mb-2 mt-8 px-3 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-300">Main Menu</p>
        <nav className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                  isActive ? 'bg-brand-50 font-bold text-brand-600' : 'font-medium text-ink-500 hover:bg-canvas hover:text-ink-900'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={18} strokeWidth={2} className={isActive ? 'text-brand-600' : 'text-ink-400'} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* <p className="mb-2 mt-8 px-3 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-300">Help Center</p> */}
        {/* <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={onOpenGuide}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-500 transition hover:bg-canvas hover:text-ink-900"
          >
            <BookOpen size={18} strokeWidth={2} className="text-ink-400" />
            Setup guide
          </button>
          <a
            href="https://firebase.google.com/docs/hosting"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-500 transition hover:bg-canvas hover:text-ink-900"
          >
            <LifeBuoy size={18} strokeWidth={2} className="text-ink-400" />
            Firebase docs
          </a>
        </div> */}

        <div className="mt-auto pt-6">
          <div className="mb-3 flex items-center gap-2 rounded-xl bg-canvas px-3 py-2">
            <span className={`h-2 w-2 rounded-full ${mode === 'firebase' ? 'bg-[#22C55E]' : 'bg-[#F59E0B]'}`} />
            <span className="text-[11px] font-semibold text-ink-500">
              {mode === 'firebase' ? 'Connected to Firestore' : 'Demo data (local)'}
            </span>
          </div>
          <div className="flex items-center gap-2.5 rounded-xl border border-line px-2.5 py-2">
            <Avatar name={user?.displayName || 'Admin'} size={34} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-bold text-ink-900">{user?.displayName || 'Admin'}</p>
              <p className="truncate text-[11px] text-ink-400">{user?.role || 'Admin'}</p>
            </div>
            <button type="button" onClick={signOut} className="rounded-lg p-1.5 text-ink-400 transition hover:bg-canvas hover:text-ink-700" title="Sign out">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
