import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { Heart, Plus, Truck } from 'lucide-react'
import { discount, type Product } from '../data/catalog'
import { useCart } from '../lib/cart'
import { useI18n } from '../i18n'
import { cn, eta, fmtTime, tenge, useNow } from '../lib/utils'

export function ProductCard({ p, index = 0 }: { p: Product; index?: number }) {
  const { add, favs, toggleFav } = useCart()
  const { t, title } = useI18n()
  const now = useNow(60000)
  const d = discount(p)
  const fav = favs.has(p.id)

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay: (index % 4) * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col"
    >
      <Link to={`/product/${p.id}`} className="relative block overflow-hidden rounded-[22px] bg-sand sm:rounded-[28px]">
        <div className="aspect-[4/5]">
          <img
            src={p.image}
            alt={title(p)}
            loading="lazy"
            className="size-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06]"
          />
        </div>
        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5 sm:left-3.5 sm:top-3.5">
          {d > 0 && <span className="rounded-full bg-rose px-2.5 py-1 text-[11px] font-bold text-paper">−{d}%</span>}
          {p.hit && <span className="rounded-full bg-paper/90 px-2.5 py-1 text-[11px] font-semibold text-ink backdrop-blur">{t.common.hit}</span>}
          {p.isNew && <span className="rounded-full bg-sage px-2.5 py-1 text-[11px] font-semibold text-paper">{t.common.isNew}</span>}
        </div>
        {/* быстрая покупка — desktop hover */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 hidden translate-y-3 opacity-0 transition-all duration-300 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 md:block">
          <button
            onClick={(e) => { e.preventDefault(); add(p) }}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-ink/90 py-3 text-sm font-semibold text-paper backdrop-blur transition hover:bg-wine"
          >
            <Plus className="size-4" /> {t.common.addToCart}
          </button>
        </div>
      </Link>

      <button
        onClick={() => toggleFav(p.id)}
        aria-label={fav ? t.common.unfav : t.common.fav}
        className="absolute right-2.5 top-2.5 grid size-9 place-items-center rounded-full bg-paper/85 backdrop-blur transition hover:scale-110 sm:right-3.5 sm:top-3.5"
      >
        <Heart className={cn('size-[17px] transition', fav ? 'fill-rose text-rose' : 'text-ink')} />
      </button>

      <div className="flex flex-1 flex-col px-1 pt-3 sm:pt-4">
        <Link to={`/product/${p.id}`} className="line-clamp-2 text-[14px] font-medium leading-snug text-ink/90 hover:text-wine sm:text-[15px]">
          {title(p)}
        </Link>
        <div className="mt-1.5 flex items-end justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-[17px] font-bold tracking-tight sm:text-lg">{tenge(p.price)}</span>
            {p.oldPrice && <span className="text-[13px] text-ink-soft line-through">{tenge(p.oldPrice)}</span>}
          </div>
          <button
            onClick={() => add(p)}
            aria-label={t.common.addToCart}
            className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-paper md:hidden"
          >
            <Plus className="size-4" />
          </button>
        </div>
        <p className="mt-1.5 flex items-center gap-1.5 text-[12px] font-medium text-sage">
          <Truck className="size-3.5" /> {t.common.deliverAt(fmtTime(eta(now)))}
        </p>
      </div>
    </motion.article>
  )
}
