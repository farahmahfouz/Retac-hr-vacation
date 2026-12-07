import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Navbar from './Navbar'
import Modal from './Modal'
import { useApp } from '../state/AppContext'

const TITLES = {
  '/employees': 'Employees',
  '/leaves': 'Leaves',
  '/calendar': 'Calendar',
  '/reports': 'Reports',
  '/settings': 'Settings',
}

export default function Layout() {
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [guideOpen, setGuideOpen] = useState(false)
  const { mode } = useApp()

  return (
    <div className="flex min-h-screen bg-canvas">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} onOpenGuide={() => setGuideOpen(true)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar title={TITLES[pathname] || 'Dashboard'} onOpenMenu={() => setMenuOpen(true)} />
        <main className="flex-1 px-4 pb-10 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>

      <Modal open={guideOpen} onClose={() => setGuideOpen(false)} title="Setup guide" subtitle="How this project runs, and how to point it at your own Firebase project.">
        <ol className="space-y-3 text-sm leading-relaxed text-ink-700">
          <li>
            <span className="font-bold text-ink-900">1. Run it locally.</span> In the project folder run <code className="rounded bg-canvas px-1.5 py-0.5 text-[12px]">npm install</code> then{' '}
            <code className="rounded bg-canvas px-1.5 py-0.5 text-[12px]">npm run dev</code> and open the address it prints. It starts on seeded demo data, no Firebase needed.
          </li>
          <li>
            <span className="font-bold text-ink-900">2. Create a Firebase project.</span> console.firebase.google.com, add a Web app, and copy the config values.
          </li>
          <li>
            <span className="font-bold text-ink-900">3. Add the values.</span> Copy <code className="rounded bg-canvas px-1.5 py-0.5 text-[12px]">.env.example</code> to{' '}
            <code className="rounded bg-canvas px-1.5 py-0.5 text-[12px]">.env</code> and paste them in.
          </li>
          <li>
            <span className="font-bold text-ink-900">4. Turn on Firestore and Auth.</span> Firestore Database, then Authentication with Email/Password, then create your first user.
          </li>
          <li>
            <span className="font-bold text-ink-900">5. Deploy.</span> <code className="rounded bg-canvas px-1.5 py-0.5 text-[12px]">npm run build</code> then{' '}
            <code className="rounded bg-canvas px-1.5 py-0.5 text-[12px]">firebase deploy</code>. The full steps are in the README file that came with the project.
          </li>
        </ol>
        <p className="mt-4 rounded-xl bg-canvas px-4 py-3 text-xs text-ink-500">
          Current data source: <span className="font-bold text-ink-700">{mode === 'firebase' ? 'Firestore' : 'seeded demo data in the browser'}</span>
          {mode === 'demo' ? '. Add your Firebase values to .env to switch.' : '.'}
        </p>
      </Modal>
    </div>
  )
}
