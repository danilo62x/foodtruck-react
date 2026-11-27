import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useShopStore } from '@/stores/shop'
import { popularItems, todayLocation } from '@/data/query'
import { CATEGORIES } from '@/data/categories'
import type { MenuItem } from '@/data/types'
import MenuItemCard from '@/components/foodtruck/MenuItemCard'
import ItemModal from '@/components/foodtruck/ItemModal'
import IconBase from '@/components/ui/IconBase'

export default function HomePage() {
  const { t } = useTranslation()
  usePageTitle()
  const items = useShopStore((s) => s.items)
  const stops = useShopStore((s) => s.stops)
  const popular = popularItems(items, 6)
  const today = todayLocation(stops)
  const [configItem, setConfigItem] = useState<MenuItem | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  function configure(item: MenuItem) {
    setConfigItem(item)
    setModalOpen(true)
  }

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-brand-50 via-white to-brand-100 dark:from-gray-900 dark:via-gray-dark dark:to-gray-900" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-500/10 px-3 py-1 text-xs font-medium text-brand-600 dark:text-brand-400">
              <IconBase name="truck" size={14} /> {t('home.hero.badge')}
            </span>
            <h1 className="mt-5 text-title-md font-bold leading-tight text-heading sm:text-title-lg">{t('home.hero.title')}</h1>
            <p className="mt-4 max-w-lg text-base text-muted">{t('home.hero.subtitle')}</p>

            {/* Where we are today */}
            <div className="surface-card mt-6 flex items-center gap-3 rounded-2xl border p-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name="map-pin" size={22} />
              </span>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-brand-600 dark:text-brand-400">{t('home.hero.todayLabel')}</p>
                <p className="text-sm font-semibold text-heading">{today.place} · {today.area}</p>
                <p className="text-xs text-muted">{t(`days.${today.day}`)} · {today.from} – {today.to}</p>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/cardapio" className="flex h-12 items-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-semibold text-white shadow-theme-md transition hover:bg-brand-600">
                <IconBase name="burger" size={18} /> {t('home.hero.ctaPrimary')}
              </Link>
              <Link to="/onde-estamos" className="flex h-12 items-center gap-2 rounded-xl border border-themed px-6 text-sm font-semibold text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
                <IconBase name="map-pin" size={18} /> {t('home.hero.ctaSecondary')}
              </Link>
            </div>
          </div>
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1550547660-d9450f859349?w=720&h=560&fit=crop&q=70&auto=format"
              alt={t('brand')}
              className="aspect-[5/4] w-full rounded-3xl object-cover shadow-theme-xl"
            />
            <div className="surface-card absolute -bottom-5 -left-5 hidden items-center gap-3 rounded-2xl border p-4 shadow-theme-lg sm:flex">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-warning-50 text-warning-600 dark:bg-warning-500/15">
                <IconBase name="flame" size={22} />
              </span>
              <div>
                <p className="text-sm font-bold text-heading">{t('home.hero.statValue')}</p>
                <p className="text-xs text-muted">{t('home.hero.statLabel')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h2 className="text-title-sm font-bold text-heading">{t('home.categories.title')}</h2>
          <p className="mt-2 text-sm text-muted">{t('home.categories.subtitle')}</p>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {CATEGORIES.map((c) => (
            <Link
              key={c.id}
              to={`/cardapio?cat=${c.id}`}
              className="surface-card group flex flex-col items-center gap-3 rounded-2xl border p-5 text-center transition hover:shadow-theme-md"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 transition group-hover:bg-brand-500 group-hover:text-white dark:bg-brand-500/15">
                <IconBase name={c.icon} size={26} />
              </span>
              <span className="text-sm font-medium text-heading">{t(`categories.${c.id}`)}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Popular items */}
      <section className="border-y border-themed surface-card">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="text-title-sm font-bold text-heading">{t('home.popular.title')}</h2>
              <p className="mt-2 text-sm text-muted">{t('home.popular.subtitle')}</p>
            </div>
            <Link to="/cardapio" className="hidden text-sm font-medium text-brand-600 hover:text-brand-700 sm:block">
              {t('common.viewAll')}
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {popular.map((item) => (
              <MenuItemCard key={item.id} item={item} onConfigure={configure} />
            ))}
          </div>
        </div>
      </section>

      {/* How QR ordering works */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h2 className="text-title-sm font-bold text-heading">{t('home.how.title')}</h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          {[
            { icon: 'list', key: 'browse' },
            { icon: 'cart', key: 'order' },
            { icon: 'bell', key: 'pickup' },
          ].map((step, i) => (
            <div key={step.key} className="surface-card rounded-2xl border p-6 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name={step.icon} size={24} />
              </span>
              <p className="mt-3 text-xs font-bold text-brand-600">{t('home.how.step', { n: i + 1 })}</p>
              <h3 className="mt-1 text-sm font-semibold text-heading">{t(`home.how.${step.key}.title`)}</h3>
              <p className="mt-1 text-sm text-muted">{t(`home.how.${step.key}.desc`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-brand-500 px-8 py-14 text-center text-white">
          <h2 className="text-title-sm font-bold">{t('home.cta.title')}</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-white/80">{t('home.cta.subtitle')}</p>
          <Link
            to="/cardapio"
            className="mt-7 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-7 text-sm font-semibold text-brand-600 transition hover:bg-brand-50"
          >
            <IconBase name="burger" size={18} /> {t('home.cta.button')}
          </Link>
        </div>
      </section>

      <ItemModal item={configItem} open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  )
}
