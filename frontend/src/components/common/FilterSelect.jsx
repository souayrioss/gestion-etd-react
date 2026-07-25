import { cn } from '../../utils/cn'

function normalizeOption(option) {
  return typeof option === 'object'
    ? option
    : { value: option, label: option }
}

export default function FilterSelect({
  label,
  value,
  onChange,
  options = [],
  placeholder = 'Tous',
  name,
  disabled = false,
  className,
}) {
  const inputId = `filter-${name ?? label.toLowerCase().replaceAll(' ', '-')}`

  return (
    <label className={cn('block min-w-44', className)} htmlFor={inputId}>
      <span className="sr-only">{label}</span>
      <select
        id={inputId}
        name={name}
        className="input"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">{placeholder}</option>
        {options.map((rawOption) => {
          const option = normalizeOption(rawOption)
          return <option key={option.value} value={option.value}>{option.label}</option>
        })}
      </select>
    </label>
  )
}
