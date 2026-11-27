import { useTranslation } from 'react-i18next'
import type { Order } from '@/data/types'
import { nextStatus } from '@/data/orders'
import { formatCurrency, formatTime } from '@/lib/format'
import { describeLine } from '@/lib/cartLabels'
import IconBase from '@/components/ui/IconBase'
import StatusPill from './StatusPill'

interface Props {
  order: Order
  onAdvance: (code: string) => void
  /** Show the "call senha" button (when order is ready). */
  onCall?: (order: Order) => void
}

export default function OrderCard({ order, onAdvance, onCall }: Props) {
  const { t, i18n } = useTranslation()
  const next = nextStatus(order.status)

  return (
    <div className="surface-card rounded-xl border p-4 shadow-theme-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-7 min-w-7 items-center justify-center rounded-lg bg-brand-50 px-1.5 text-sm font-bold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
            {order.senha}
          </span>
          <span className="text-sm font-bold text-heading">{order.code}</span>
        </div>
        <span className="text-xs text-muted">{formatTime(order.createdAt, i18n.language)}</span>
      </div>

      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted">
        <IconBase name={order.type === 'retirada' ? 'shopping-bag' : 'utensils'} size={13} />
        {t(`orderType.${order.type}`)} · {order.customer}
      </p>

      <ul className="mt-3 space-y-1.5">
        {order.lines.map((line, i) => {
          const config = describeLine(t, line)
          return (
            <li key={i} className="text-sm text-body">
              <span className="font-medium text-heading">{line.qty}×</span> {t(`menu.items.${line.nameKey}.name`)}
              {config && <span className="block pl-5 text-xs text-muted">+ {config}</span>}
              {line.note && <span className="block pl-5 text-xs italic text-muted">“{line.note}”</span>}
            </li>
          )
        })}
      </ul>

      <div className="mt-3 flex items-center justify-between border-t border-themed pt-3">
        <StatusPill status={order.status} size="sm" />
        <span className="text-sm font-bold text-heading">{formatCurrency(order.total, i18n.language)}</span>
      </div>

      <div className="mt-3 flex gap-2">
        {order.status === 'pronto' && onCall && (
          <button
            type="button"
            onClick={() => onCall(order)}
            className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-success-500 text-sm font-medium text-success-600 transition hover:bg-success-50 dark:hover:bg-success-500/10"
          >
            <IconBase name="bell" size={15} /> {t('kds.callSenha', { senha: order.senha })}
          </button>
        )}
        {next && (
          <button
            type="button"
            onClick={() => onAdvance(order.code)}
            className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            {t('kds.advanceTo', { status: t(`orderStatus.${next}`) })}
            <IconBase name="arrow-right" size={15} />
          </button>
        )}
      </div>
    </div>
  )
}
