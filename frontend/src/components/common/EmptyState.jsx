import { Inbox } from 'lucide-react'
import { cn } from '../../utils/cn'

export default function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className,
}) {
  return (
    <div className={cn('px-5 py-12 text-center sm:py-16', className)}>
      <span className="mx-auto grid size-12 place-items-center rounded-xl bg-slate-100 text-slate-500">
        <Icon size={23} aria-hidden="true" />
      </span>
      <h3 className="mt-4 font-bold text-slate-800">{title}</h3>
      {description && <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
