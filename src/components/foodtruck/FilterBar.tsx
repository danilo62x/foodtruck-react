import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'

export interface FilterOption {
  value: string
  label: string
}

interface Props {
  query: string
  onQueryChange: (value: string) => void
  searchPlaceholder?: string
  /** Optional segmented filters rendered as pill buttons. */
  segments?: { value: string; active: string; onChange: (v: string) => void; options: FilterOption[] }[]
}

/** Search input + optional segmented pill filters. Used by the orders queue. */
export default function FilterBar({ query, onQueryChange, searchPlaceholder, segments = [] }: Props) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <div className="relative flex-1">
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
          <IconBase name="search" size={18} />
        </span>
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={searchPlaceholder ?? t('common.search')}
          className="h-11 w-full rounded-full border border-themed bg-gray-50 pl-11 pr-4 text-sm text-body placeholder:text-muted outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"
        />
      </div>
      {segments.map((seg, si) => (
        <div key={si} className="flex gap-1 rounded-lg border border-themed p-1">
          {seg.options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => seg.onChange(opt.value)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                seg.active === opt.value ? 'bg-brand-500 text-white' : 'text-body hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      ))}
    </div>
  )
}
