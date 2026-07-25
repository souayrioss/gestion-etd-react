import { CalendarDays, Menu } from 'lucide-react'
import { useLocation } from 'react-router-dom'

function getPageTitle(pathname) {
  if (pathname === '/dashboard') return 'Tableau de bord'
  if (pathname === '/students') return 'Étudiants'
  if (pathname === '/students/add') return 'Ajouter un étudiant'
  if (/^\/students\/[^/]+\/edit$/.test(pathname)) return 'Modifier un étudiant'
  if (/^\/students\/[^/]+$/.test(pathname)) return 'Détails de l’étudiant'
  if (pathname === '/grades') return 'Notes'
  return 'EduTrack'
}

const formattedDate = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
}).format(new Date())

export default function Navbar({ onMenuOpen }) {
  const { pathname } = useLocation()

  return (
    <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          aria-label="Ouvrir le menu"
          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
          onClick={onMenuOpen}
        >
          <Menu size={21} />
        </button>
        <div className="min-w-0">
          <p className="truncate text-lg font-bold text-slate-900">{getPageTitle(pathname)}</p>
          <p className="hidden text-xs text-slate-500 sm:block">Espace de gestion scolaire</p>
        </div>
      </div>
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <CalendarDays size={17} aria-hidden="true" />
        <span className="hidden capitalize sm:inline">{formattedDate}</span>
      </div>
    </header>
  )
}
