import { cn } from '../../utils/cn'

const sizes = {
  sm: 'size-4 border-2',
  md: 'size-7 border-[3px]',
  lg: 'size-10 border-4',
}

export default function LoadingSpinner({
  size = 'md',
  label = 'Chargement en cours',
  fullPage = false,
  className,
}) {
  return (
    <div
      className={cn(
        'flex items-center justify-center gap-3 text-sm text-slate-500',
        fullPage && 'min-h-[50vh]',
        className,
      )}
      role="status"
    >
      <span
        className={cn(
          'animate-spin rounded-full border-indigo-600 border-r-transparent',
          sizes[size] ?? sizes.md,
        )}
        aria-hidden="true"
      />
      <span className={size === 'sm' ? 'sr-only' : undefined}>{label}</span>
    </div>
  )
}
