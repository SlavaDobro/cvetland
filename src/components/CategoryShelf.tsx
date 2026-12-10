import type { CSSProperties } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { categories, type CategoryId } from '../data/catalog'
import { cn } from '../lib/utils'
import { useI18n } from '../i18n'

/**
 * Категории как полки цветочной лавки: букеты стоят на деревянной полке,
 * под каждым висит бирка с названием. При наведении букет «берут в руки»
 * (он приподнимается, тень под ним тает), бирка качается.
 */

// категории, для которых в макете есть вкладка каталога
const TABS = new Set<CategoryId>(['rose', 'peony', 'combo', 'strawberry', 'basket'])

// остальные ведут на страницы категорий действующего сайта
const LIVE = 'https://cvetland.kz/astana/product-category/'
const LIVE_SLUG: Partial<Record<CategoryId, string>> = {
  sweets: 'korzina-so-sladostyami/',
  cake: 'torty/',
  premium: 'bukety-ot-florista/',
  plants: 'komnatnye-rasteniya/',
  art: '%d0%b0%d1%80%d1%82-%d0%bf%d0%be%d1%80%d1%82%d1%80%d0%b5%d1%82-%d0%bd%d0%b0-%d1%85%d0%be%d0%bb%d1%81%d1%82%d0%b5/',
}

// фото обрезаны по краю предмета; приземистые вещи ставим чуть меньше букетов, чтобы ряд был ровным
const FIT: Partial<Record<CategoryId, string>> = {
  strawberry: 'px-[10%] pt-[20%]',
  cake: 'px-[6%] pt-[12%]',
  sweets: 'px-[4%] pt-[8%]',
}

const ease = [0.22, 1, 0.36, 1] as const
type Cat = (typeof categories)[number]

export function CategoryShelf() {
  const { t } = useI18n()
  const shelves = [categories.slice(0, 5), categories.slice(5, 10)]
  return (
    <section id="categories" className="container-x scroll-mt-24 pt-20">
      <div className="flex items-end justify-between gap-6">
        <div>
          <p className="eyebrow">{t.home.catEyebrow}</p>
          <h2 className="h-display mt-3 text-5xl sm:text-6xl">{t.home.catTitle.a}<em className="text-rose">{t.home.catTitle.em}</em></h2>
        </div>
        <a href="#catalog" className="hidden shrink-0 text-sm font-medium underline decoration-ink/25 underline-offset-4 transition-colors hover:decoration-ink sm:block">
          {t.common.allCatalog}
        </a>
      </div>

      <div className="mt-10 space-y-12 sm:mt-14 sm:space-y-16">
        {shelves.map((row, s) => (
          <ul key={s} className="no-scrollbar -mx-4 flex snap-x scroll-px-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-5 sm:overflow-visible sm:px-0 sm:pb-0">
            {row.map((c, i) => (
              <ShelfItem key={c.id} c={c} i={i} first={i === 0} last={i === row.length - 1} />
            ))}
          </ul>
        ))}
      </div>
    </section>
  )
}

function ShelfItem({ c, i, first, last }: { c: Cat; i: number; first: boolean; last: boolean }) {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const inCatalog = TABS.has(c.id)
  const href = inCatalog ? '#catalog' : LIVE + (LIVE_SLUG[c.id] ?? 'catalog/')
  const canvas = c.id === 'art' // арт-портрет — фото холста, ставим его как картину, прислонённую к стене

  return (
    <li className="w-[40vw] max-w-[220px] shrink-0 snap-start sm:w-auto sm:max-w-none">
      <a
        href={href}
        {...(inCatalog
          ? { onClick: () => window.dispatchEvent(new CustomEvent('cvl:tab', { detail: c.id })) }
          : { target: '_blank', rel: 'noreferrer' })}
        className="group block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-wine focus-visible:ring-offset-4 focus-visible:ring-offset-cream"
      >
        {/* букет на полке */}
        <div className="relative mx-3 aspect-square sm:mx-[11%]">
          <span
            aria-hidden
            className="absolute inset-x-[22%] bottom-0 h-3 rounded-[50%] bg-wine-deep/30 blur-[6px] transition duration-500 [@media(hover:hover)]:group-hover:scale-x-75 [@media(hover:hover)]:group-hover:opacity-40"
          />
          <motion.div
            className="relative size-full"
            initial={reduce ? false : { y: -28, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ delay: i * 0.08, y: { type: 'spring', stiffness: 260, damping: 18, delay: i * 0.08 }, opacity: { duration: 0.25, delay: i * 0.08 } }}
          >
            <img
              src={c.image}
              alt=""
              loading="lazy"
              decoding="async"
              width={640}
              height={640}
              className={cn(
                'size-full transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] [@media(hover:hover)]:group-hover:-translate-y-2.5',
                canvas
                  ? 'origin-bottom -rotate-[4deg] object-contain object-bottom p-[14%] pb-0 drop-shadow-[0_10px_12px_rgb(46_11_20/0.28)] [@media(hover:hover)]:group-hover:rotate-0'
                  : cn('object-contain object-bottom', FIT[c.id]),
              )}
            />
          </motion.div>
        </div>

        {/* полка */}
        <div aria-hidden className="relative h-3.5 bg-[linear-gradient(180deg,#f3e8da_0%,#e3d0b8_55%,#cdb497_100%)] shadow-[0_18px_18px_-16px_rgb(46_11_20/0.5)] before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-white/80">
          {first && <Bracket side="left" />}
          {last && <Bracket side="right" />}
        </div>

        {/* бирка на нитке */}
        <div className="flex flex-col items-center">
          <span aria-hidden className="h-3.5 w-px bg-ink/30" />
          <span
            style={{ '--r': `${i % 2 ? 2.5 : -2.5}deg` } as CSSProperties}
            className="shelf-tag relative -mt-0.5 max-w-[92%] rounded-[7px] bg-paper px-3.5 pb-2 pt-3.5 text-center shadow-[0_6px_14px_-8px_rgb(46_11_20/0.35)] ring-1 ring-ink/10"
          >
            <span aria-hidden className="absolute left-1/2 top-1.5 size-1.5 -translate-x-1/2 rounded-full bg-cream ring-1 ring-ink/25" />
            <span className="font-display text-[17px] italic leading-[1.1] sm:text-[20px]">{t.categories[c.id]}</span>
            {!inCatalog && (
              <>
                <ArrowUpRight aria-hidden className="ml-0.5 inline size-3.5 align-[-1px] text-ink-soft" />
                <span className="sr-only"> {t.home.catLive}</span>
              </>
            )}
          </span>
        </div>
      </a>
    </li>
  )
}

function Bracket({ side }: { side: 'left' | 'right' }) {
  return (
    <span
      className={cn(
        'absolute top-full h-5 w-3 bg-[#cdb497]',
        side === 'left' ? 'left-[14%] [clip-path:polygon(0_0,100%_0,0_100%)]' : 'right-[14%] [clip-path:polygon(0_0,100%_0,100%_100%)]',
      )}
    />
  )
}
