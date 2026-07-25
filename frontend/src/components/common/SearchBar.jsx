import { Search, X } from 'lucide-react'
import { cn } from '../../utils/cn'

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Rechercher…',
  label = 'Rechercher',
  className,
}) {
  return (
    <div className={cn('relative w-full', className)}>
      <label className="sr-only" htmlFor="common-search">{label}</label>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        size={18}
        aria-hidden="true"
      />
      <input
        id="common-search"
        type="search"
        className="input px-10"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
      {value && (
        <button
          type="button"
          aria-label="Effacer la recherche"
          className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          onClick={() => onChange('')}
        >
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
