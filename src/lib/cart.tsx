import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Product } from '../data/catalog'

export interface CartItem {
  key: string
  product: Product
  qty: number
  price: number
  note?: string
}

interface CartCtx {
  items: CartItem[]
  count: number
  total: number
  open: boolean
  setOpen: (v: boolean) => void
  favOpen: boolean
  setFavOpen: (v: boolean) => void
  add: (product: Product, opts?: { price?: number; note?: string; qty?: number }) => void
  setQty: (key: string, qty: number) => void
  remove: (key: string) => void
  favs: Set<string>
  toggleFav: (id: string) => void
  toast: string | null
}

const Ctx = createContext<CartCtx | null>(null)

const load = <T,>(k: string, fallback: T): T => {
  try {
    const v = localStorage.getItem(k)
    return v ? (JSON.parse(v) as T) : fallback
  } catch {
    return fallback
  }
}
const save = (k: string, v: unknown) => {
  try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* private mode */ }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => load('cl-cart', []))
  const [favs, setFavs] = useState<Set<string>>(() => new Set(load<string[]>('cl-favs', [])))
  const [open, setOpen] = useState(false)
  const [favOpen, setFavOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => save('cl-cart', items), [items])
  useEffect(() => save('cl-favs', [...favs]), [favs])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(t)
  }, [toast])

  const add: CartCtx['add'] = useCallback((product, opts = {}) => {
    const price = opts.price ?? product.price
    const key = `${product.id}|${price}|${opts.note ?? ''}`
    setItems((prev) => {
      const ex = prev.find((i) => i.key === key)
      if (ex) return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + (opts.qty ?? 1) } : i))
      return [...prev, { key, product, qty: opts.qty ?? 1, price, note: opts.note }]
    })
    setToast(product.title)
  }, [])

  const value = useMemo<CartCtx>(() => ({
    items,
    count: items.reduce((s, i) => s + i.qty, 0),
    total: items.reduce((s, i) => s + i.qty * i.price, 0),
    open, setOpen, favOpen, setFavOpen, add,
    setQty: (key, qty) => setItems((p) => (qty <= 0 ? p.filter((i) => i.key !== key) : p.map((i) => (i.key === key ? { ...i, qty } : i)))),
    remove: (key) => setItems((p) => p.filter((i) => i.key !== key)),
    favs,
    toggleFav: (id) => setFavs((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n }),
    toast,
  }), [items, open, favOpen, add, favs, toast])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useCart() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useCart outside CartProvider')
  return c
}
