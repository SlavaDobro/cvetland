import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Heart, Plus, Star } from 'lucide-react'
import { discount, reviewsOf, waLink, type Product } from '../data/catalog'
import { useCart } from '../lib/cart'
import { useI18n } from '../i18n'
import { WhatsAppIcon } from './Icons'
import { cn, tenge } from '../lib/utils'

/**
 * Карточка в формате маркетплейса: белая подложка, фото со скруглением внутри,
 * скидка и «избранное» поверх фото, название в 2 строки, цена в плашке.
 * Радиусы: фото 16px + отступ 8px = карточка 24px.
 */
export function ProductCard({ p, index = 0 }: { p: Product; index?: number }) {
  const { add, favs, toggleFav } = useCart()
  const { t, title } = useI18n()
  const d = discount(p)
  const r = reviewsOf(p) // демо-рейтинг, см. catalog.ts
  const rating = r.rating.toFixed(1).replace('.', ',')
  const fav = favs.has(p.id)
  // после добавления в корзину значок на секунду сменяется галочкой
  const [added, setAdded] = useState(false)
  useEffect(() => {
    if (!added) return
    const id = setTimeout(() => setAdded(false), 1400)
    return () => clearTimeout(id)
  }, [added])
  const addToCart = () => {
    add(p)
    setAdded(true)
  }
  // флористу сразу видно, какой букет: название, цена и ссылка на карточку
  const url = new URL(`product/${p.id}`, location.origin + import.meta.env.BASE_URL).href
  const wa = waLink(`${t.common.greet}: ${title(p)} (${tenge(p.price)})
${url}`)

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: (index % 4) * 0.05, ease: [0.22, 1, 0.36, 1] }}
      className="@container group relative flex flex-col rounded-[24px] border border-transparent bg-white p-2 shadow-[0_0_0_1px_rgb(36_20_24/0.05),0_1px_2px_rgb(36_20_24/0.04),0_10px_24px_-14px_rgb(46_11_20/0.18)] transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_rgb(36_20_24/0.06),0_2px_4px_rgb(36_20_24/0.05),0_18px_36px_-16px_rgb(46_11_20/0.28)]"
    >
      <div className="relative">
      <Link to={`/product/${p.id}`} className="relative block overflow-hidden rounded-[16px] bg-cream">
        <div className="aspect-[4/5]">
          <img
            src={p.image}
            alt={title(p)}
            loading="lazy"
            className="size-full object-cover"
          />
        </div>
        {/* тонкая обводка фото */}
        <span className="pointer-events-none absolute inset-0 rounded-[16px] outline outline-1 -outline-offset-1 outline-black/10" />

        <div className="absolute left-2 top-2 flex flex-wrap gap-1">
          {d > 0 && <span className="rounded-full bg-white px-2 py-0.5 text-[12px] font-semibold tabular-nums text-[#2e8540] shadow-sm">−{d}%</span>}
          {!d && p.isNew && <span className="rounded-full bg-white px-2 py-0.5 text-[12px] font-semibold text-sage-ink shadow-sm">{t.common.isNew}</span>}
        </div>

      </Link>

      {/* быстрая покупка мышью: соседка ссылки (не вложена в неё); видна при наведении и при фокусе с клавиатуры */}
      <button
        onClick={addToCart}
        className="absolute inset-x-2 bottom-2 hidden translate-y-2 items-center justify-center gap-2 rounded-[12px] bg-ink/90 py-2.5 text-sm font-semibold text-paper opacity-0 backdrop-blur transition-all duration-300 hover:bg-wine focus-visible:translate-y-0 focus-visible:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 [@media(hover:hover)]:flex"
      >
        {added ? <Check className="size-4" /> : <Plus className="size-4" />} {t.common.addToCart}
      </button>

      {/* быстрая покупка на сенсорных экранах: наведения там нет, поэтому круглая кнопка видна всегда */}
      <button
        onClick={addToCart}
        aria-label={t.common.addToCart}
        className={cn(
          'absolute bottom-2 right-2 grid size-11 place-items-center rounded-full text-paper shadow-[0_4px_14px_-4px_rgb(46_11_20/0.5)] transition-[background-color,transform] duration-200 active:scale-90 [@media(hover:hover)]:hidden',
          added ? 'bg-sage-ink' : 'bg-wine',
        )}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={added ? 'ok' : 'add'}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="grid place-items-center"
          >
            {added ? <Check className="size-5" strokeWidth={2.5} /> : <Plus className="size-5" strokeWidth={2.25} />}
          </motion.span>
        </AnimatePresence>
      </button>
      </div>

      <button
        onClick={() => toggleFav(p.id)}
        aria-label={fav ? t.common.unfav : t.common.fav}
        aria-pressed={fav}
        className="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-white shadow-sm transition active:scale-90"
      >
        <Heart className={cn('size-[18px] transition', fav ? 'fill-rose text-rose' : 'text-ink/70')} strokeWidth={1.75} />
      </button>

      <Link to={`/product/${p.id}`} className="mt-3 line-clamp-2 min-h-[2.6em] px-1.5 text-[14px] font-medium leading-[1.3] text-ink sm:text-[15px]">
        {title(p)}
      </Link>

      <div className="mt-auto flex flex-col gap-2 px-1 pt-3 sm:flex-row sm:items-center sm:justify-between">
        <span className="order-2 flex items-center gap-1 px-0.5 text-[13px] sm:order-1">
          <span className="sr-only">{t.common.ratingAria(rating, r.count)}</span>
          <Star className="size-[15px] shrink-0 fill-gold text-gold" strokeWidth={0} aria-hidden />
          <span className="font-semibold tabular-nums text-ink" aria-hidden>{rating}</span>
          <span className="tabular-nums text-ink-soft" aria-hidden>{t.common.reviews(r.count)}</span>
        </span>
        <span className="order-1 inline-flex w-fit items-baseline gap-1.5 rounded-[10px] bg-cream px-2.5 py-1.5 sm:order-2">
          <span className="text-[16px] font-bold tabular-nums tracking-tight">{tenge(p.price)}</span>
          {p.oldPrice && <s className="text-[12px] tabular-nums text-ink-soft">{tenge(p.oldPrice).replace(' ₸', '')}</s>}
        </span>
      </div>

      <a
        href={wa}
        target="_blank"
        rel="noreferrer"
        className="mx-1 mb-1 mt-2.5 flex items-center justify-center gap-1.5 rounded-[12px] bg-wa/10 px-2 py-2.5 text-[13px] font-semibold text-wa-ink transition-[background-color,color,transform] duration-200 hover:bg-wa-ink hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wa-ink active:scale-[0.97] @[16rem]:text-[14px]"
      >
        <WhatsAppIcon className="size-[17px] shrink-0" />
        <span className="truncate @[16rem]:hidden" aria-hidden>{t.common.orderWaShort}</span>
        <span className="truncate @max-[16rem]:sr-only">{t.common.orderWa}</span>
      </a>
    </motion.article>
  )
}
