import type { TFunction } from 'i18next'
import type { OrderLine } from '@/data/types'

/**
 * Build a short, localized "+ bacon · cheddar" description for a cart line or
 * order line from its selected add-ons. Add-ons map to menu.addons.<id>.
 */
export function describeConfig(t: TFunction, addOns: string[]): string {
  return addOns.map((id) => t(`menu.addons.${id}`, id)).join(' · ')
}

export function describeLine(t: TFunction, line: Pick<OrderLine, 'addOns'>): string {
  return describeConfig(t, line.addOns)
}
