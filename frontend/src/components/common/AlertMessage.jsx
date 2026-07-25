import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from 'lucide-react'
import { cn } from '../../utils/cn'

const types = {
  success: {
    icon: CheckCircle2,
    style: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  },
  error: {
    icon: AlertCircle,
    style: 'border-rose-200 bg-rose-50 text-rose-800',
  },
  warning: {
    icon: TriangleAlert,
    style: 'border-amber-200 bg-amber-50 text-amber-800',
  },
  info: {
    icon: Info,
    style: 'border-blue-200 bg-blue-50 text-blue-800',
  },
}

export default function AlertMessage({
  type = 'info',
  title,
  message,
  onClose,
  className,
}) {
  const config = types[type] ?? types.info
  const Icon = config.icon

  return (
    <div
      className={cn('flex gap-3 rounded-xl border p-4', config.style, className)}
      role={type === 'error' || type === 'warning' ? 'alert' : 'status'}
    >
      <Icon className="mt-0.5 shrink-0" size={19} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="text-sm font-bold">{title}</p>}
        {message && <p className={cn('text-sm opacity-90', title && 'mt-0.5')}>{message}</p>}
      </div>
      {onClose && (
        <button
          type="button"
          aria-label="Fermer le message"
          className="grid size-7 shrink-0 place-items-center rounded-md hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
          onClick={onClose}
        >
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
