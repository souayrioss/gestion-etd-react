import { BarChart3, GraduationCap, LayoutDashboard, X } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const navigation = [
  { label: 'Tableau de bord', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Étudiants', to: '/students', icon: GraduationCap },
  { label: 'Notes', to: '/grades', icon: BarChart3 },
]

export default function Sidebar({ isOpen, onClose }) {
  return (
    <aside
      aria-label="Navigation principale"
      className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-800 bg-slate-950 text-white transition-transform duration-200 lg:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="flex h-20 items-center justify-between border-b border-slate-800 px-5">
        <NavLink to="/dashboard" className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-indigo-600">
            <GraduationCap size={22} aria-hidden="true" />
          </span>
          <span>
            <span className="block text-base font-bold">EduTrack</span>
            <span className="block text-xs text-slate-400">Gestion scolaire</span>
          </span>
        </NavLink>
        <button
          type="button"
          aria-label="Fermer le menu"
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          onClick={onClose}
        >
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Navigation
        </p>
        {navigation.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to !== '/students'}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            <Icon size={19} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="m-4 rounded-xl border border-slate-800 bg-slate-900 p-4">
        <p className="text-sm font-semibold">Année scolaire</p>
        <p className="mt-1 text-xs text-slate-400">2025 — 2026</p>
      </div>
    </aside>
  )
}
