import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useShopStore } from '@/stores/shop'
import { useCartStore, computeUnitPrice } from '@/stores/cart'
import { useUiStore } from '@/stores/ui'
import { getItem } from '@/data/menu'
import { formatCurrency } from '@/lib/format'
import Breadcrumb from '@/components/ui/Breadcrumb'
import QuantityStepper from '@/components/ui/QuantityStepper'
import MenuItemCard from '@/components/foodtruck/MenuItemCard'
import ItemModal from '@/components/foodtruck/ItemModal'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'
import type { MenuItem } from '@/data/types'

export default function ItemPage() {
  const { t, i18n } = useTranslation()
  const { slug } = useParams<{ slug: string }>()
  const items = useShopStore((s) => s.items)
  const item = items.find((i) => i.slug === slug) ?? (slug ? getItem(slug) : undefined)

  usePageTitle(item ? t(`menu.items.${item.slug}.name`) : t('menu.title'))

  const addConfigured = useCartStore((s) => s.addConfigured)
  const openCart = useUiStore((s) => s.openCartDrawer)
  const notify = useUiStore((s) => s.notifySuccess)

  const [addOns, setAddOns] = useState<string[]>([])
  const [note, setNote] = useState('')
  const [qty, setQty] = useState(1)
  const [configItem, setConfigItem] = useState<MenuItem | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    if (!item) return
    setAddOns([])
    setNote('')
    setQty(1)
  }, [item])

  const related = useMemo(
    () => (item ? items.filter((i) => i.category === item.category && i.id !== item.id).slice(0, 3) : []),
    [item, items]
  )
  const unitPrice = useMemo(() => (item ? computeUnitPrice(item, addOns) : 0), [item, addOns])

  if (!item) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <EmptyState
          icon="search"
          title={t('menu.notFound')}
          action={
            <Link to="/cardapio" className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
              {t('nav.menu')}
            </Link>
          }
        />
      </div>
    )
  }

  const blocked = !item.available || item.soldOut

  function toggleAddOn(id: string) {
    setAddOns((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  function handleAdd() {
    if (!item) return
    addConfigured({ item, addOns, note: note.trim(), qty })
    notify(t('menu.added', { name: t(`menu.items.${item.slug}.name`) }))
    openCart()
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumb
        items={[
          { label: t('nav.home'), href: '/' },
          { label: t('nav.menu'), href: '/cardapio' },
          { label: t(`menu.items.${item.slug}.name`) },
        ]}
      />

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div className="relative overflow-hidden rounded-3xl bg-gray-100 dark:bg-gray-800">
          <img src={item.image} alt={t(`menu.items.${item.slug}.name`)} className="aspect-[4/3] w-full object-cover" />
          <div className="absolute left-4 top-4 flex gap-1.5">
            {item.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-gray-700 dark:bg-gray-dark/90 dark:text-gray-200">
                {t(`tags.${tag}`)}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h1 className="text-title-sm font-bold text-heading">{t(`menu.items.${item.slug}.name`)}</h1>
          <p className="mt-4 text-sm text-body">{t(`menu.items.${item.slug}.desc`)}</p>
          <p className="mt-4 text-2xl font-bold text-heading">{formatCurrency(item.price, i18n.language)}</p>

          {/* Add-ons */}
          {item.addOns.length > 0 && (
            <div className="mt-6">
              <p className="mb-2 text-sm font-semibold text-heading">{t('menu.addOnsTitle')}</p>
              <div className="space-y-2">
                {item.addOns.map((a) => {
                  const checked = addOns.includes(a.id)
                  return (
                    <label
                      key={a.id}
                      className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-sm transition ${
                        checked ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10' : 'border-themed'
                      }`}
                    >
                      <span className="flex items-center gap-2 text-body">
                        <input type="checkbox" checked={checked} onChange={() => toggleAddOn(a.id)} className="h-4 w-4 rounded accent-brand-500" />
                        {t(`menu.addons.${a.id}`)}
                      </span>
                      <span className="text-xs font-medium text-muted">+ {formatCurrency(a.price, i18n.language)}</span>
                    </label>
                  )
                })}
              </div>
            </div>
          )}

          {/* Note */}
          <div className="mt-6">
            <label htmlFor="note" className="mb-1.5 block text-sm font-semibold text-heading">{t('menu.note')}</label>
            <textarea
              id="note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t('menu.notePlaceholder')}
              className="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body placeholder:text-muted"
            />
          </div>

          {/* Add to cart */}
          <div className="mt-6 flex items-center gap-3">
            <QuantityStepper value={qty} onChange={setQty} min={1} max={20} />
            <button
              type="button"
              onClick={handleAdd}
              disabled={blocked}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-50"
            >
              <IconBase name="cart" size={18} />
              {blocked ? t('menu.soldOut') : t('menu.addForPrice', { price: formatCurrency(unitPrice * qty, i18n.language) })}
            </button>
          </div>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-5 text-lg font-bold text-heading">{t('menu.related')}</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <MenuItemCard
                key={r.id}
                item={r}
                onConfigure={(it) => {
                  setConfigItem(it)
                  setModalOpen(true)
                }}
              />
            ))}
          </div>
        </section>
      )}

      <ItemModal item={configItem} open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  )
}
