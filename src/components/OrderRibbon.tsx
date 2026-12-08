import { useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { ArrowUpRight, Check } from 'lucide-react'
import { contacts } from '../data/catalog'
import { useI18n } from '../i18n'

/**
 * Всё о заказе на одной атласной ленте: отзывы, оплата, как работаем, почему мы.
 * Лента с хвостами-«ласточками» с обеих сторон разматывается слева направо,
 * потом по атласу один раз пробегает блик. На ПК четыре раздела стоят в ряд,
 * на телефоне листаются пальцем внутри ленты.
 * Наблюдаем за секцией, а не за лентой: свёрнутую ленту (clip-path) браузер считает невидимой.
 */

const unroll = [0.65, 0, 0.35, 1] as const
// колонка: на телефоне панель ленты шириной ~3/4 экрана, на ПК ячейка сетки
const col = 'w-[min(64vw,270px)] shrink-0 snap-start px-6 first:pl-0 last:pr-0 xl:w-auto xl:px-7'

export function OrderRibbon() {
  const { t } = useI18n()
  const r = t.ribbon
  const reduce = useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.3 })
  // телефон: какой раздел ленты сейчас перед глазами (для точек под лентой)
  const track = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const panels = () => Array.from(track.current?.children ?? []) as HTMLElement[]
  const onScroll = () => {
    const el = track.current
    if (!el) return
    const list = panels()
    // у правого края считаем активным последний раздел
    if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) return setActive(list.length - 1)
    let best = 0
    list.forEach((c, i) => { if (Math.abs(c.offsetLeft - el.offsetLeft - el.scrollLeft - 40) < Math.abs(list[best].offsetLeft - el.offsetLeft - el.scrollLeft - 40)) best = i })
    setActive(best)
  }
  const goTo = (i: number) => {
    const el = track.current, c = panels()[i]
    if (el && c) el.scrollTo({ left: c.offsetLeft - el.offsetLeft - 40, behavior: reduce ? 'auto' : 'smooth' })
  }
  const titles = [r.reviews.title, r.pay.title, r.how.title, r.why.title]

  const fade = (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0 },
          animate: seen ? { opacity: 1 } : undefined,
          transition: { delay: 0.55 + i * 0.12, duration: 0.5 },
        }

  return (
    <section ref={ref} aria-label={r.label} className="container-x pt-24">
      <motion.div
        initial={reduce ? false : { clipPath: 'inset(0 100% 0 0)' }}
        animate={seen ? { clipPath: 'inset(0 0% 0 0)' } : undefined}
        transition={{ duration: 1.1, ease: unroll }}
      >
        <div className="ribbon relative overflow-hidden text-paper">
          <span aria-hidden className="ribbon-stitch" />
          {!reduce && (
            <motion.span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-paper/[0.13] to-transparent"
              initial={{ x: '-120%' }}
              animate={seen ? { x: '420%' } : undefined}
              transition={{ delay: 1.1, duration: 1.6, ease: 'easeInOut' }}
            />
          )}

          <div ref={track} onScroll={onScroll} className="no-scrollbar relative flex snap-x snap-mandatory scroll-px-10 divide-x divide-paper/15 overflow-x-auto px-10 py-9 xl:grid xl:grid-cols-4 xl:overflow-visible xl:px-16 xl:py-11">
            {/* отзывы */}
            <motion.div {...fade(0)} className={col}>
              <h3 className="font-display text-[30px] italic leading-none">{r.reviews.title}</h3>
              <blockquote className="mt-4 text-[15px] leading-relaxed text-paper/90">«{r.reviews.quote}»</blockquote>
              <p className="mt-2 text-[13px] text-paper/65">{r.reviews.who}</p>
              <a href={contacts.ig} target="_blank" rel="noreferrer" className="mt-4 inline-block text-sm font-medium underline decoration-gold/70 underline-offset-4 transition-colors hover:decoration-paper focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-paper">
                {r.reviews.more}<ArrowUpRight aria-hidden className="ml-1 inline size-3.5 align-[-2px]" />
              </a>
            </motion.div>

            {/* оплата */}
            <motion.div {...fade(1)} className={col}>
              <h3 className="font-display text-[30px] italic leading-none">{r.pay.title}</h3>
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {r.pay.list.map((m) => (
                  <li key={m} className="rounded-full px-2.5 py-1 text-[13px] ring-1 ring-paper/30">{m}</li>
                ))}
                <li className="px-1 py-1 text-[13px] text-paper/70">{r.pay.more}</li>
              </ul>
            </motion.div>

            {/* как работаем: это последовательность, поэтому шаги пронумерованы */}
            <motion.div {...fade(2)} className={col}>
              <h3 className="font-display text-[30px] italic leading-none">{r.how.title}</h3>
              <ol className="mt-4 space-y-2.5">
                {r.how.steps.map((s, i) => (
                  <li key={s} className="flex gap-3 text-[14.5px] leading-snug">
                    <span aria-hidden className="mt-px grid size-5 shrink-0 place-items-center rounded-full bg-gold text-[11px] font-semibold text-wine-deep">{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ol>
            </motion.div>

            {/* почему мы */}
            <motion.div {...fade(3)} className={col}>
              <h3 className="font-display text-[30px] italic leading-none">{r.why.title}</h3>
              <ul className="mt-4 space-y-2.5">
                {r.why.points.map((p) => (
                  <li key={p} className="flex gap-3 text-[14.5px] leading-snug">
                    <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-gold" strokeWidth={2.5} />
                    {p}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </motion.div>

      <div className="mt-3 flex justify-center xl:hidden">
        {titles.map((title, i) => (
          <button
            key={title}
            type="button"
            onClick={() => goTo(i)}
            aria-label={title}
            aria-current={active === i ? 'true' : undefined}
            className="grid h-8 w-7 place-items-center"
          >
            <span className={'block h-1.5 rounded-full transition-all duration-300 ' + (active === i ? 'w-5 bg-wine' : 'w-1.5 bg-ink/45')} />
          </button>
        ))}
      </div>
    </section>
  )
}
