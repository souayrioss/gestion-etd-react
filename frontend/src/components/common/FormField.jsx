import { useId } from 'react'
import { cn } from '../../utils/cn'

export default function FormField({
  label,
  name,
  as = 'input',
  hint,
  error,
  required = false,
  className,
  children,
  ...fieldProps
}) {
  const generatedId = useId()
  const fieldId = fieldProps.id ?? name ?? generatedId
  const helpId = `${fieldId}-help`
  const Component = as

  return (
    <div className={cn('block', className)}>
      <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor={fieldId}>
        {label}
        {required && <span className="ml-1 text-rose-600" aria-hidden="true">*</span>}
      </label>
      <Component
        {...fieldProps}
        id={fieldId}
        name={name}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={hint || error ? helpId : undefined}
        className={cn('input', error && 'border-rose-400 focus:border-rose-500 focus:ring-rose-100', fieldProps.className)}
      >
        {children}
      </Component>
      {(error || hint) && (
        <p id={helpId} className={cn('mt-1.5 text-xs', error ? 'font-medium text-rose-600' : 'text-slate-500')}>
          {error ?? hint}
        </p>
      )}
    </div>
  )
}
