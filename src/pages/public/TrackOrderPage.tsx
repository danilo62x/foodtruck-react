import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useShopStore } from '@/stores/shop'
import { formatCurrency, formatTime } from '@/lib/format'
import { describeLine } from '@/lib/cartLabels'
import OrderStatusTimeline from '@/components/foodtruck/OrderStatusTimeline'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'

export default function TrackOrderPage() {
  const { t, i18n } = useTranslation()
  const { code } = useParams<{ code: string }>()
  const order = useShopStore((s) => s.orders.find((o) => o.code === code))
  usePageTitle(code ? `${t('track.title')} ${code}` : t('track.title'))
  const lang = i18n.language

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <EmptyState
          icon="search"
          title={t('track.notFound')}
          description={t('track.notFoundDesc')}
          action={
            <Link to="/cardapio" className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
              {t('nav.menu')}
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Senha highlight */}
      <div className="surface-card mb-6 flex flex-col items-center gap-2 rounded-2xl border bg-gradient-to-br from-brand-50 to-white p-8 text-center dark:from-brand-500/10 dark:to-transparent">
        <p className="text-sm font-medium text-muted">{t('track.yourSenha')}</p>
        <p className="text-title-xl font-bold text-brand-600 dark:text-brand-400">{order.senha}</p>
        <p className="text-sm text-muted">{t('track.senhaHint')}</p>
      </div>

      <div className="surface-card rounded-2xl border p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-themed pb-5">
          <div>
            <p className="text-sm text-muted">{t('track.orderCode')}</p>
            <h1 className="text-title-sm font-bold text-heading">{order.code}</h1>
          </div>
          <div className="text-right">
            <p className="flex items-center gap-1.5 text-sm font-medium text-brand-600">
              <IconBase name="clock" size={16} /> {t('track.eta', { min: order.etaMinutes })}
            </p>
            <p className="mt-0.5 text-xs text-muted">{formatTime(order.createdAt, lang)}</p>
          </div>
        </div>

        <div className="grid gap-8 pt-6 lg:grid-cols-2">
          <div>
            <h2 className="mb-5 text-base font-semibold text-heading">{t('track.statusTitle')}</h2>
            <OrderStatusTimeline status={order.status} />
          </div>

          <div>
            <h2 className="mb-4 text-base font-semibold text-heading">{t('track.itemsTitle')}</h2>
            <ul className="space-y-3">
              {order.lines.map((line, i) => {
                const config = describeLine(t, line)
                return (
                  <li key={i} className="flex justify-between gap-3 text-sm">
                    <div>
                      <span className="font-medium text-heading">{line.qty}× {t(`menu.items.${line.nameKey}.name`)}</span>
                      {config && <span className="block text-xs text-muted">+ {config}</span>}
                      {line.note && <span className="block text-xs italic text-muted">“{line.note}”</span>}
                    </div>
                    <span className="font-medium text-heading">{formatCurrency(line.unitPrice * line.qty, lang)}</span>
                  </li>
                )
              })}
            </ul>

            <div className="mt-5 flex items-center justify-between border-t border-themed pt-4 text-base">
              <span className="font-semibold text-heading">{t('cart.total')}</span>
              <span className="font-bold text-heading">{formatCurrency(order.total, lang)}</span>
            </div>

            <div className="mt-5 space-y-1.5 rounded-xl bg-gray-50 p-4 text-sm dark:bg-gray-900/40">
              <p className="flex items-center gap-2 text-muted">
                <IconBase name={order.type === 'retirada' ? 'shopping-bag' : 'utensils'} size={15} /> {t(`orderType.${order.type}`)}
              </p>
              <p className="flex items-center gap-2 text-muted"><IconBase name="user" size={15} /> {order.customer}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 text-center">
        <Link to="/cardapio" className="text-sm font-medium text-brand-600 hover:text-brand-700">{t('track.orderMore')}</Link>
      </div>
    </div>
  )
}
