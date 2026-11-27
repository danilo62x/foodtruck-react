import { useTranslation } from 'react-i18next'
import type { TruckStop } from '@/data/types'
import IconBase from '@/components/ui/IconBase'

interface Props {
  stop: TruckStop
  /** Highlight as today's stop. */
  today?: boolean
}

export default function LocationCard({ stop, today = false }: Props) {
  const { t } = useTranslation()
  return (
    <div
      className={`surface-card rounded-2xl border p-5 transition ${
        today ? 'border-brand-500 ring-2 ring-brand-500/15' : 'hover:shadow-theme-md'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
            <IconBase name="map-pin" size={22} />
          </span>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">{t(`days.${stop.day}`)}</p>
            <h3 className="text-sm font-semibold text-heading">{stop.place}</h3>
          </div>
        </div>
        {today && (
          <span className="rounded-full bg-brand-500 px-2.5 py-1 text-[10px] font-semibold uppercase text-white">
            {t('location.today')}
          </span>
        )}
      </div>

      <ul className="mt-4 space-y-1.5 text-sm text-muted">
        <li className="flex items-center gap-2">
          <IconBase name="map-pin" size={15} /> {stop.area}
        </li>
        <li className="flex items-center gap-2">
          <IconBase name="clock" size={15} /> {stop.from} – {stop.to}
        </li>
        <li className="flex items-center gap-2">
          <IconBase name="truck" size={15} /> {stop.mapLabel}
        </li>
      </ul>
    </div>
  )
}
