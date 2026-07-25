import { cn } from '../../utils/cn'

const statusStyles = {
  Admis: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  'Non admis': 'bg-rose-50 text-rose-700 ring-rose-600/20',
  'Non évalué': 'bg-amber-50 text-amber-700 ring-amber-600/20',
}

export default function StatusBadge({ status, className }) {
  return (
    <span className={cn(
      'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset',
      statusStyles[status] ?? 'bg-slate-100 text-slate-700 ring-slate-500/20',
      className,
    )}>
      {status}
    </span>
  )
}
