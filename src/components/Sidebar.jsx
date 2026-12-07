import { NavLink } from 'react-router-dom'
import { BarChart3, CalendarCheck2, CalendarDays, LogOut, Settings, Users } from 'lucide-react'
import Avatar from './Avatar'
import { useApp } from '../state/AppContext'
import { useI18n } from '../i18n/I18nContext'

export const NAV_ITEMS = [
  { to: '/employees', key: 'nav.employees', icon: Users },
  { to: '/leaves', key: 'nav.leaves', icon: CalendarCheck2 },
  { to: '/calendar', key: 'nav.calendar', icon: CalendarDays },
  { to: '/reports', key: 'nav.reports', icon: BarChart3 },
  { to: '/settings', key: 'nav.settings', icon: Settings },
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

export default function Sidebar({ open, onClose }) {
  const { user, signOut, mode } = useApp()
  const { t } = useI18n()
  const roleLabel = !user?.role || user.role === 'Admin' ? t('admin') : user.role

  return (
    <>
      {open ? <div className="fixed inset-0 z-30 bg-ink-900/30 lg:hidden" onClick={onClose} /> : null}
      <aside
        className={`fixed inset-y-0 start-0 z-40 flex w-[248px] flex-col border-e border-line bg-white px-4 py-6 transition-transform duration-200 lg:static lg:!translate-x-0 ${
          open ? 'translate-x-0' : 'max-lg:-translate-x-full max-lg:rtl:translate-x-full'
        }`}
      >
        <div className="px-2">
          <Logo />
        </div>

        <p className="mb-2 mt-8 px-3 text-[11px] font-bold text-ink-300 ltr:uppercase ltr:tracking-[0.14em]">{t('nav.mainMenu')}</p>
        <nav className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ to, key, icon: Icon }) => (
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
                  {t(key)}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto pt-6">
          <div className="mb-3 flex items-center gap-2 rounded-xl bg-canvas px-3 py-2">
            <span className={`h-2 w-2 shrink-0 rounded-full ${mode === 'firebase' ? 'bg-[#22C55E]' : 'bg-[#F59E0B]'}`} />
            <span className="text-[11px] font-semibold text-ink-500">{mode === 'firebase' ? t('nav.firestore') : t('nav.demo')}</span>
          </div>
          <div className="flex items-center gap-2.5 rounded-xl border border-line px-2.5 py-2">
            <Avatar name={user?.displayName || t('admin')} size={34} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-bold text-ink-900">{user?.displayName || t('admin')}</p>
              <p className="truncate text-[11px] text-ink-400">{roleLabel}</p>
            </div>
            <button type="button" onClick={signOut} className="rounded-lg p-1.5 text-ink-400 transition hover:bg-canvas hover:text-ink-700" title={t('nav.signOut')}>
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
