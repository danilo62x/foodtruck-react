import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { MENU_ITEMS, photoUrl } from '@/data/menu'
import { ORDERS, TRUCK_STOPS, nextStatus } from '@/data/orders'
import type { CartItem, MenuItem, Order, OrderType, TruckStop } from '@/data/types'

const img = (seed: string) => photoUrl(seed, 0)

export interface PlaceOrderInput {
  customer: string
  type: OrderType
  lines: CartItem[]
  total: number
}

interface ShopState {
  items: MenuItem[]
  orders: Order[]
  stops: TruckStop[]

  // Menu management
  addItem: (data: Omit<MenuItem, 'id' | 'image' | 'addOns' | 'soldOut'>) => MenuItem
  updateItem: (id: number, patch: Partial<MenuItem>) => void
  toggleAvailable: (id: number) => void
  toggleSoldOut: (id: number) => void
  removeItem: (id: number) => void

  // Orders / queue (KDS)
  /** Advance an order to the next status (recebido → preparando → pronto → entregue). */
  advanceOrderStatus: (code: string) => void
  /** Place a new order from the cart; assigns code + senha (call number). */
  placeOrder: (input: PlaceOrderInput) => Order

  // Location / schedule
  updateStop: (id: number, patch: Partial<TruckStop>) => void

  reset: () => void
}

let itemSeq = 1000
let orderSeq = 151
let senhaSeq = 44

export const useShopStore = create<ShopState>()(
  persist(
    (set, get) => ({
      items: MENU_ITEMS,
      orders: ORDERS,
      stops: TRUCK_STOPS,

      addItem(data) {
        const id = ++itemSeq
        const item: MenuItem = {
          ...data,
          id,
          image: img(data.slug || `item${id}`),
          soldOut: false,
          addOns: [],
        }
        set({ items: [item, ...get().items] })
        return item
      },
      updateItem(id, patch) {
        set({ items: get().items.map((i) => (i.id === id ? { ...i, ...patch } : i)) })
      },
      toggleAvailable(id) {
        set({ items: get().items.map((i) => (i.id === id ? { ...i, available: !i.available } : i)) })
      },
      toggleSoldOut(id) {
        set({ items: get().items.map((i) => (i.id === id ? { ...i, soldOut: !i.soldOut } : i)) })
      },
      removeItem(id) {
        set({ items: get().items.filter((i) => i.id !== id) })
      },

      advanceOrderStatus(code) {
        set({
          orders: get().orders.map((o) => {
            if (o.code !== code) return o
            const next = nextStatus(o.status)
            return next ? { ...o, status: next } : o
          }),
        })
      },
      placeOrder(input) {
        const code = `FD-${++orderSeq}`
        const senha = ++senhaSeq
        const order: Order = {
          code,
          senha,
          type: input.type,
          status: 'recebido',
          customer: input.customer || 'Cliente',
          lines: input.lines.map((l) => ({
            itemId: l.itemId,
            nameKey: l.nameKey,
            qty: l.qty,
            unitPrice: l.unitPrice,
            addOns: l.addOns,
            note: l.note,
          })),
          total: input.total,
          createdAt: new Date().toISOString(),
          etaMinutes: input.type === 'retirada' ? 18 : 12,
        }
        set({ orders: [order, ...get().orders] })
        return order
      },

      updateStop(id, patch) {
        set({ stops: get().stops.map((s) => (s.id === id ? { ...s, ...patch } : s)) })
      },

      reset() {
        set({ items: MENU_ITEMS, orders: ORDERS, stops: TRUCK_STOPS })
      },
    }),
    { name: 'fd-data' }
  )
)
