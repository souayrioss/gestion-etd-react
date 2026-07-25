import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-6">
      <div className="text-center">
        <p className="text-7xl font-black text-indigo-600 sm:text-8xl">404</p>
        <h1 className="mt-5 text-2xl font-bold text-slate-900">Page introuvable</h1>
        <p className="mx-auto mt-2 max-w-md text-slate-500">La page demandée n’existe pas ou a été déplacée.</p>
        <Link className="btn-primary mt-7" to="/dashboard"><ArrowLeft size={18} /> Retour au tableau de bord</Link>
      </div>
    </main>
  )
}
