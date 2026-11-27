import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useShopStore } from '@/stores/shop'
import { todayLocation } from '@/data/query'
import LocationCard from '@/components/foodtruck/LocationCard'
import IconBase from '@/components/ui/IconBase'

export default function LocationPage() {
  const { t } = useTranslation()
  usePageTitle(t('nav.location'))
  const stops = useShopStore((s) => s.stops)
  const today = todayLocation(stops)

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-brand-500/10 px-3 py-1 text-xs font-medium text-brand-600 dark:text-brand-400">
          <IconBase name="truck" size={14} /> {t('location.badge')}
        </span>
        <h1 className="mt-4 text-title-sm font-bold text-heading">{t('location.title')}</h1>
        <p className="mt-2 text-sm text-muted">{t('location.subtitle')}</p>
      </div>

      {/* Today highlight + static map */}
      <div className="grid gap-6 lg:grid-cols-2">
        <LocationCard stop={today} today />
        <div className="surface-card relative flex min-h-56 items-center justify-center overflow-hidden rounded-2xl border">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(70,95,255,0.12),transparent_55%),radial-gradient(circle_at_70%_70%,rgba(247,144,9,0.12),transparent_55%)]" />
          <div className="relative flex flex-col items-center gap-2 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-theme-md">
              <IconBase name="map-pin" size={26} />
            </span>
            <p className="text-sm font-semibold text-heading">{today.place}</p>
            <p className="text-xs text-muted">{today.mapLabel}</p>
            <a
              href="#"
              className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-brand-600 hover:text-brand-700"
            >
              <IconBase name="link" size={13} /> {t('location.openMap')}
            </a>
          </div>
        </div>
      </div>

      {/* Weekly schedule */}
      <section className="mt-12">
        <h2 className="mb-5 text-lg font-bold text-heading">{t('location.weekTitle')}</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {stops.map((stop) => (
            <LocationCard key={stop.id} stop={stop} today={stop.id === today.id} />
          ))}
        </div>
      </section>
    </div>
  )
}
