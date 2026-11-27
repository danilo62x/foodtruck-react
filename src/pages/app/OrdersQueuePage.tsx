import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useShopStore } from '@/stores/shop'
import { useUiStore } from '@/stores/ui'
import { filterOrders, ordersByStatus } from '@/data/query'
import { ORDER_FLOW, STATUS_META } from '@/data/orders'
import type { Order, OrderType } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import OrderCard from '@/components/foodtruck/OrderCard'
import FilterBar from '@/components/foodtruck/FilterBar'
import IconBase from '@/components/ui/IconBase'

export default function OrdersQueuePage() {
  const { t } = useTranslation()
  usePageTitle(t('kds.title'))
  const orders = useShopStore((s) => s.orders)
  const advance = useShopStore((s) => s.advanceOrderStatus)
  const notify = useUiStore((s) => s.notifySuccess)

  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<OrderType | 'all'>('all')

  const filtered = useMemo(
    () => filterOrders(orders, { query, type: typeFilter }),
    [orders, query, typeFilter]
  )
  const grouped = useMemo(() => ordersByStatus(filtered), [filtered])

  function handleAdvance(code: string) {
    advance(code)
    notify(t('kds.advanced', { code }))
  }

  function handleCall(order: Order) {
    notify(t('kds.called', { senha: order.senha }))
  }

  const typeOptions = [
    { value: 'all', label: t('kds.allTypes') },
    { value: 'balcao', label: t('orderType.balcao') },
    { value: 'retirada', label: t('orderType.retirada') },
  ]

  return (
    <>
      <PageHeader title={t('kds.title')} subtitle={t('kds.subtitle')} />

      <div className="mb-5">
        <FilterBar
          query={query}
          onQueryChange={setQuery}
          searchPlaceholder={t('kds.searchPlaceholder')}
          segments={[{ value: 'type', active: typeFilter, onChange: (v) => setTypeFilter(v as OrderType | 'all'), options: typeOptions }]}
        />
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {ORDER_FLOW.map((status) => {
          const list = grouped[status] ?? []
          const meta = STATUS_META[status]
          return (
            <div key={status} className="flex w-80 shrink-0 flex-col rounded-2xl border border-themed surface-card p-3">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg" style={{ backgroundColor: `${meta.color}1a`, color: meta.color }}>
                    <IconBase name={meta.icon} size={15} />
                  </span>
                  <span className="text-sm font-semibold text-heading">{t(`orderStatus.${status}`)}</span>
                </div>
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-muted dark:bg-gray-800">{list.length}</span>
              </div>

              <div className="flex flex-1 flex-col gap-3 overflow-y-auto no-scrollbar" style={{ minHeight: 80 }}>
                {list.map((order) => (
                  <OrderCard key={order.code} order={order} onAdvance={handleAdvance} onCall={handleCall} />
                ))}
                {list.length === 0 && (
                  <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-themed py-8 text-xs text-muted">
                    {t('kds.emptyColumn')}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}
