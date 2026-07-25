import { cn } from '../../utils/cn'

const variants = {
  primary: 'bg-indigo-50 text-indigo-600',
  success: 'bg-emerald-50 text-emerald-600',
  danger: 'bg-rose-50 text-rose-600',
  neutral: 'bg-slate-100 text-slate-600',
}

export default function StatCard({
  title,
  value,
  icon: Icon,
  description,
  variant = 'neutral',
}) {
  return (
    <article className="card p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
        </div>
        {Icon && (
          <span className={cn('grid size-11 shrink-0 place-items-center rounded-xl', variants[variant] ?? variants.neutral)}>
            <Icon size={22} aria-hidden="true" />
          </span>
        )}
      </div>
      {description && (
        <p className="mt-4 text-xs text-slate-500">
          {description}
        </p>
      )}
    </article>
  )
}
