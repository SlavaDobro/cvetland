import { AnimatePresence, motion } from 'motion/react'
import { Check, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '../lib/cart'
import { tenge } from '../lib/utils'
import { waLink } from '../data/catalog'
import { WhatsAppIcon } from './Icons'

export function CartDrawer() {
  const { open, setOpen, items, total, setQty, remove } = useCart()
  const order = items.map((i) => `• ${i.product.title}${i.note ? ` (${i.note})` : ''} × ${i.qty} — ${tenge(i.price * i.qty)}`).join('\n')

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[60]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]" onClick={() => setOpen(false)} />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-paper"
          >
            <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
              <h2 className="font-display text-3xl font-medium italic">Корзина</h2>
              <button onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-full hover:bg-sand" aria-label="Закрыть"><X /></button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
                <div className="grid size-20 place-items-center rounded-full bg-blush"><ShoppingBag className="size-8 text-wine" /></div>
                <p className="font-display text-2xl italic">Здесь пока пусто</p>
                <p className="text-sm text-ink-soft">Загляните в хиты — там самые любимые букеты Астаны.</p>
                <button onClick={() => setOpen(false)} className="btn-primary mt-2">Смотреть букеты</button>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-ink/10 overflow-y-auto px-6">
                  {items.map((i) => (
                    <li key={i.key} className="flex gap-4 py-5">
                      <Link to={`/product/${i.product.id}`} onClick={() => setOpen(false)} className="size-24 shrink-0 overflow-hidden rounded-2xl bg-sand">
                        <img src={i.product.image} alt="" className="size-full object-cover" />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <p className="font-medium leading-snug">{i.product.title}</p>
                        {i.note && <p className="mt-1 text-xs text-ink-soft">{i.note}</p>}
                        <div className="mt-auto flex items-center justify-between pt-2">
                          <div className="flex items-center rounded-full border border-ink/15">
                            <button onClick={() => setQty(i.key, i.qty - 1)} className="grid size-8 place-items-center" aria-label="Меньше"><Minus className="size-3.5" /></button>
                            <span className="w-6 text-center text-sm font-semibold">{i.qty}</span>
                            <button onClick={() => setQty(i.key, i.qty + 1)} className="grid size-8 place-items-center" aria-label="Больше"><Plus className="size-3.5" /></button>
                          </div>
                          <span className="font-bold">{tenge(i.price * i.qty)}</span>
                        </div>
                      </div>
                      <button onClick={() => remove(i.key)} className="self-start p-1 text-ink-soft hover:text-rose" aria-label="Удалить"><Trash2 className="size-4" /></button>
                    </li>
                  ))}
                </ul>
                <div className="space-y-3 border-t border-ink/10 bg-cream px-6 py-5">
                  <div className="flex items-center gap-2 text-[13px] text-sage"><Check className="size-4" /> Открытка и фото перед отправкой — бесплатно</div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-ink-soft">Итого</span>
                    <span className="text-2xl font-bold">{tenge(total)}</span>
                  </div>
                  <button className="btn-primary w-full">Оформить заказ</button>
                  <a href={waLink(`Здравствуйте! Хочу заказать:\n${order}\nИтого: ${tenge(total)}`)} target="_blank" rel="noreferrer" className="btn w-full border border-wa/40 text-wa hover:bg-wa hover:text-white">
                    <WhatsAppIcon /> Заказать через WhatsApp
                  </a>
                </div>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Toast() {
  const { toast, setOpen } = useCart()
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          className="fixed bottom-24 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-3 rounded-full bg-ink py-2.5 pl-3 pr-2.5 text-sm text-paper shadow-2xl md:bottom-8"
        >
          <span className="grid size-6 place-items-center rounded-full bg-sage"><Check className="size-3.5" /></span>
          <span className="max-w-[48vw] truncate">«{toast}» в корзине</span>
          <button onClick={() => setOpen(true)} className="rounded-full bg-paper px-3 py-1 text-xs font-semibold text-ink">Открыть</button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
