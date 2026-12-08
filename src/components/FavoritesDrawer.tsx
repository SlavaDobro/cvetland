import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Heart, Plus, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '../lib/cart'
import { products } from '../data/catalog'
import { tenge } from '../lib/utils'
import { useI18n } from '../i18n'

/** Избранное: выезжает справа, как корзина. Список хранится в localStorage (см. lib/cart). */
export function FavoritesDrawer() {
  const { favOpen, setFavOpen, favs, toggleFav, add } = useCart()
  const { t, title } = useI18n()
  const list = products.filter((p) => favs.has(p.id))
  const [added, setAdded] = useState<string | null>(null)

  useEffect(() => {
    if (!added) return
    const id = setTimeout(() => setAdded(null), 1400)
    return () => clearTimeout(id)
  }, [added])

  useEffect(() => {
    if (!favOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setFavOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [favOpen, setFavOpen])

  return (
    <AnimatePresence>
      {favOpen && (
        <motion.div className="fixed inset-0 z-[60]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]" onClick={() => setFavOpen(false)} />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={t.fav.title}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-paper"
          >
            <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
              <h2 className="flex items-baseline gap-2 font-display text-3xl font-medium italic">
                {t.fav.title}
                {list.length > 0 && <span className="font-sans text-base font-semibold not-italic tabular-nums text-ink-soft">{list.length}</span>}
              </h2>
              <button onClick={() => setFavOpen(false)} className="grid size-10 place-items-center rounded-full hover:bg-sand" aria-label={t.common.close}><X /></button>
            </div>

            {list.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
                <div className="grid size-20 place-items-center rounded-full bg-blush"><Heart className="size-8 text-rose" /></div>
                <p className="font-display text-2xl italic">{t.fav.emptyTitle}</p>
                <p className="max-w-[30ch] text-sm text-ink-soft text-pretty">{t.fav.emptyText}</p>
                <Link to="/#catalog" onClick={() => setFavOpen(false)} className="btn-primary mt-2">{t.fav.browse}</Link>
              </div>
            ) : (
              <ul className="flex-1 divide-y divide-ink/10 overflow-y-auto overscroll-contain px-6">
                <AnimatePresence initial={false}>
                  {list.map((p) => (
                    <motion.li
                      key={p.id}
                      layout
                      exit={{ opacity: 0, x: 40 }}
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      className="flex gap-4 py-5"
                    >
                      <Link to={`/product/${p.id}`} onClick={() => setFavOpen(false)} className="size-24 shrink-0 overflow-hidden rounded-2xl bg-sand">
                        <img src={p.image} alt="" className="size-full object-cover" />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <Link to={`/product/${p.id}`} onClick={() => setFavOpen(false)} className="font-medium leading-snug hover:text-wine">{title(p)}</Link>
                        <p className="mt-1 flex items-baseline gap-1.5">
                          <span className="font-bold tabular-nums">{tenge(p.price)}</span>
                          {p.oldPrice && <s className="text-xs tabular-nums text-ink-soft">{tenge(p.oldPrice)}</s>}
                        </p>
                        <button
                          onClick={() => { add(p); setAdded(p.id) }}
                          className="mt-auto inline-flex h-9 w-fit items-center gap-1.5 rounded-full bg-wine px-4 text-[13px] font-semibold text-paper transition hover:bg-wine-deep active:scale-[0.97]"
                        >
                          {added === p.id ? <Check className="size-4" /> : <Plus className="size-4" />}
                          {added === p.id ? t.fav.added : t.fav.toCart}
                        </button>
                      </div>
                      <button onClick={() => toggleFav(p.id)} className="grid size-9 shrink-0 place-items-center self-start rounded-full hover:bg-blush" aria-label={t.fav.remove}>
                        <Heart className="size-[18px] fill-rose text-rose" strokeWidth={1.75} />
                      </button>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
