import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartItem, MenuItem, OrderType } from '@/data/types'

/** Unit price for a configured item: base + selected add-on prices. */
export function computeUnitPrice(item: MenuItem, addOns: string[]): number {
  let price = item.price
  for (const id of addOns) {
    const add = item.addOns.find((a) => a.id === id)
    if (add) price += add.price
  }
  return price
}

/** Stable key so identical configurations stack into one line. */
function lineKey(itemId: number, addOns: string[], note: string): string {
  const add = [...addOns].sort().join(',')
  return [itemId, add, note.trim().toLowerCase()].join('|')
}

export interface AddInput {
  item: MenuItem
  addOns: string[]
  note: string
  qty: number
}

interface CartState {
  items: CartItem[]
  orderType: OrderType
  /** code of the last placed order (so the UI can deep-link to /pedido/:code) */
  lastOrderCode: string | null

  addConfigured: (input: AddInput) => void
  removeItem: (id: string) => void
  setQty: (id: string, qty: number) => void
  increment: (id: string) => void
  decrement: (id: string) => void
  clear: () => void
  setOrderType: (type: OrderType) => void
  setLastOrderCode: (code: string | null) => void

  count: () => number
  subtotal: () => number
  total: () => number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      orderType: 'balcao',
      lastOrderCode: null,

      addConfigured({ item, addOns, note, qty }) {
        const unitPrice = computeUnitPrice(item, addOns)
        const id = lineKey(item.id, addOns, note)
        const existing = get().items.find((i) => i.id === id)
        if (existing) {
          set({ items: get().items.map((i) => (i.id === id ? { ...i, qty: i.qty + qty } : i)) })
        } else {
          const line: CartItem = {
            id,
            itemId: item.id,
            slug: item.slug,
            nameKey: item.slug,
            image: item.image,
            basePrice: item.price,
            addOns,
            note,
            qty,
            unitPrice,
          }
          set({ items: [...get().items, line] })
        }
      },
      removeItem(id) {
        set({ items: get().items.filter((i) => i.id !== id) })
      },
      setQty(id, qty) {
        set({ items: get().items.map((i) => (i.id === id ? { ...i, qty: Math.max(1, qty) } : i)) })
      },
      increment(id) {
        const i = get().items.find((x) => x.id === id)
        if (i) get().setQty(id, i.qty + 1)
      },
      decrement(id) {
        const i = get().items.find((x) => x.id === id)
        if (i) get().setQty(id, i.qty - 1)
      },
      clear() {
        set({ items: [] })
      },
      setOrderType(type) {
        set({ orderType: type })
      },
      setLastOrderCode(code) {
        set({ lastOrderCode: code })
      },

      count() {
        return get().items.reduce((s, i) => s + i.qty, 0)
      },
      subtotal() {
        return get().items.reduce((s, i) => s + i.unitPrice * i.qty, 0)
      },
      total() {
        return get().subtotal()
      },
    }),
    {
      name: 'fd-cart',
      partialize: (s) => ({ items: s.items, orderType: s.orderType, lastOrderCode: s.lastOrderCode }),
    }
  )
)
