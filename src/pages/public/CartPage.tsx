import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useCartStore } from '@/stores/cart'
import { useShopStore } from '@/stores/shop'
import { useUiStore } from '@/stores/ui'
import { formatCurrency } from '@/lib/format'
import { describeConfig } from '@/lib/cartLabels'
import type { OrderType } from '@/data/types'
import QuantityStepper from '@/components/ui/QuantityStepper'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'

export default function CartPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('nav.cart'))
  const lang = i18n.language
  const navigate = useNavigate()

  const items = useCartStore((s) => s.items)
  const orderType = useCartStore((s) => s.orderType)
  const setOrderType = useCartStore((s) => s.setOrderType)
  const setQty = useCartStore((s) => s.setQty)
  const removeItem = useCartStore((s) => s.removeItem)
  const clear = useCartStore((s) => s.clear)
  const setLastOrderCode = useCartStore((s) => s.setLastOrderCode)
  const total = useCartStore((s) => s.total())

  const placeOrder = useShopStore((s) => s.placeOrder)
  const notify = useUiStore((s) => s.notify)

  const [customer, setCustomer] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <EmptyState
          icon="cart"
          title={t('cart.empty')}
          description={t('cart.emptyDesc')}
          action={
            <Link to="/cardapio" className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
              {t('cart.browseMenu')}
            </Link>
          }
        />
      </div>
    )
  }

  const types: OrderType[] = ['balcao', 'retirada']

  function handlePlaceOrder() {
    setSubmitting(true)
    const order = placeOrder({ customer: customer.trim(), type: orderType, lines: items, total })
    setLastOrderCode(order.code)
    clear()
    notify(t('cart.orderPlaced', { senha: order.senha }), 'success')
    navigate(`/pedido/${order.code}`)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-title-sm font-bold text-heading">{t('cart.title')}</h1>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Items */}
        <div className="space-y-4">
          {/* Order type toggle */}
          <div className="surface-card flex gap-2 rounded-2xl border p-2">
            {types.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setOrderType(type)}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                  orderType === type ? 'bg-brand-500 text-white' : 'text-body hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                <IconBase name={type === 'retirada' ? 'shopping-bag' : 'utensils'} size={16} />
                {t(`orderType.${type}`)}
              </button>
            ))}
          </div>

          {items.map((item) => {
            const config = describeConfig(t, item.addOns)
            return (
              <div key={item.id} className="surface-card flex gap-4 rounded-2xl border p-4">
                <Link to={`/item/${item.slug}`} className="shrink-0">
                  <img src={item.image} alt={t(`menu.items.${item.nameKey}.name`)} className="h-24 w-24 rounded-xl border border-themed object-cover" />
                </Link>
                <div className="flex flex-1 flex-col">
                  <div className="flex justify-between gap-2">
                    <Link to={`/item/${item.slug}`} className="font-semibold text-heading hover:text-brand-600">
                      {t(`menu.items.${item.nameKey}.name`)}
                    </Link>
                    <button type="button" onClick={() => removeItem(item.id)} className="text-gray-400 hover:text-error-500" aria-label={t('common.delete')}>
                      <IconBase name="trash" size={18} />
                    </button>
                  </div>
                  {config && <p className="mt-0.5 text-xs text-muted">+ {config}</p>}
                  {item.note && <p className="text-xs italic text-muted">“{item.note}”</p>}
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <QuantityStepper value={item.qty} onChange={(q) => setQty(item.id, q)} min={1} max={20} />
                    <span className="font-semibold text-heading">{formatCurrency(item.unitPrice * item.qty, lang)}</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Summary */}
        <aside className="surface-card h-fit rounded-2xl border p-6">
          <h2 className="text-lg font-semibold text-heading">{t('cart.summary')}</h2>

          <div className="mt-4">
            <label htmlFor="customer" className="mb-1.5 block text-sm font-medium text-heading">{t('cart.customerName')}</label>
            <input
              id="customer"
              value={customer}
              onChange={(e) => setCustomer(e.target.value)}
              placeholder={t('cart.customerPlaceholder')}
              className="focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body placeholder:text-muted"
            />
            <p className="mt-1.5 text-xs text-muted">{t('cart.customerHint')}</p>
          </div>

          <dl className="mt-5 space-y-2.5 border-t border-themed pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">{t(`orderType.${orderType}`)}</dt>
              <dd className="font-medium text-heading">{orderType === 'retirada' ? t('cart.pickupNote') : t('cart.counterNote')}</dd>
            </div>
          </dl>

          <div className="mt-4 flex items-center justify-between border-t border-themed pt-4">
            <span className="text-base font-semibold text-heading">{t('cart.total')}</span>
            <span className="text-xl font-bold text-heading">{formatCurrency(total, lang)}</span>
          </div>

          <button
            type="button"
            onClick={handlePlaceOrder}
            disabled={submitting}
            className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-60"
          >
            {t('cart.placeOrder')} <IconBase name="arrow-right" size={18} />
          </button>
          <Link to="/cardapio" className="mt-2 flex h-11 items-center justify-center rounded-xl text-sm font-medium text-muted hover:text-heading">
            {t('cart.browseMenu')}
          </Link>
        </aside>
      </div>
    </div>
  )
}
