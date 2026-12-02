import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react'
import { ArrowRight, ArrowUpRight, Camera, CheckCheck, ChevronLeft, ChevronRight, Clock, Gift, Moon, Sparkles, X } from 'lucide-react'
import { budgets, categories, contacts, getProduct, products, recipients, reviewPhotos, type CategoryId } from '../data/catalog'
import { ProductCard } from '../components/ProductCard'
import { LineFlower, TelegramIcon, WhatsAppIcon } from '../components/Icons'
import { addMinutes, asset, cn, eta, fmtTime, tenge, useNow } from '../lib/utils'

const ease = [0.22, 1, 0.36, 1] as const

type Finder = { who: string | null; budget: string | null }

export default function Home() {
  const [finder, setFinder] = useState<Finder>({ who: null, budget: null })
  return (
    <>
      <Hero finder={finder} setFinder={setFinder} />
      <Marquee />
      <Categories />
      <Catalog finder={finder} setFinder={setFinder} />
      <LiveProcess />
      <ComboBanner />
      <Reviews />
      <FloristCta />
    </>
  )
}

/* ================= HERO ================= */
function Hero({ finder, setFinder }: { finder: Finder; setFinder: (f: Finder) => void }) {
  const now = useNow()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y1 = useTransform(scrollYProgress, [0, 1], [0, -80])
  const y2 = useTransform(scrollYProgress, [0, 1], [0, 60])

  const matches = filterProducts(finder, 'all').length

  return (
    <section ref={ref} className="relative overflow-hidden">
      <div className="container-x grid items-center gap-10 pb-14 pt-8 lg:grid-cols-12 lg:gap-6 lg:pb-20 lg:pt-12">
        <div className="lg:col-span-7">
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="eyebrow flex items-center gap-2">
            <Moon className="size-3.5" /> Доставка цветов по Астане — днём и ночью
          </motion.p>
          <h1 className="h-display mt-5 text-[52px] sm:text-[76px] lg:text-[92px] xl:text-[106px]">
            {['Цветы,', 'которые'].map((w, i) => (
              <motion.span key={w} className="mr-[0.22em] inline-block" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 * i, duration: 0.8, ease }}>
                {w}
              </motion.span>
            ))}
            <br />
            <motion.em initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.8, ease }} className="inline-block italic text-rose">
              успевают
            </motion.em>{' '}
            <motion.span initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28, duration: 0.8, ease }} className="inline-block">
              раньше слов
            </motion.span>
          </h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }} className="mt-6 max-w-xl text-[17px] leading-relaxed text-ink-soft">
            Сейчас в Астане <b className="font-semibold text-ink">{fmtTime(now)}</b>. Закажите в течение часа — и букет будет у получателя примерно к{' '}
            <b className="font-semibold text-wine">{fmtTime(eta(now))}</b>. Перед отправкой пришлём живое фото в WhatsApp.
          </motion.p>

          {/* Подбор за 10 секунд */}
          <motion.div
            id="finder"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.7, ease }}
            className="mt-8 max-w-2xl scroll-mt-28 rounded-[28px] bg-paper p-5 shadow-[0_30px_60px_-30px_rgb(46_11_20/0.25)] ring-1 ring-ink/5 sm:p-6"
          >
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-2 font-display text-[22px] font-semibold italic"><Sparkles className="size-4 text-gold" /> Подобрать за 10 секунд</p>
              {(finder.who || finder.budget) && (
                <button onClick={() => setFinder({ who: null, budget: null })} className="text-xs font-medium text-ink-soft underline-offset-4 hover:underline">сбросить</button>
              )}
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-x-5">
              <span className="eyebrow">Кому</span>
              <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
                {recipients.map((r) => (
                  <button key={r.id} onClick={() => setFinder({ ...finder, who: finder.who === r.id ? null : r.id })} className={cn('chip shrink-0', finder.who === r.id && 'chip-on')}>
                    {r.label}
                  </button>
                ))}
              </div>
              <span className="eyebrow">Бюджет</span>
              <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
                {budgets.map((b) => (
                  <button key={b.id} onClick={() => setFinder({ ...finder, budget: finder.budget === b.id ? null : b.id })} className={cn('chip shrink-0', finder.budget === b.id && 'chip-on')}>
                    {b.label} ₸
                  </button>
                ))}
              </div>
            </div>
            <a href="#catalog" className="btn-primary mt-5 w-full justify-between sm:w-auto">
              Показать {matches} {plural(matches, ['вариант', 'варианта', 'вариантов'])} <ArrowRight className="size-4" />
            </a>
          </motion.div>
        </div>

        {/* Коллаж */}
        <div className="relative mx-auto h-[460px] w-full max-w-[520px] sm:h-[560px] lg:col-span-5 lg:h-[640px]">
          <motion.div style={{ y: y1 }} className="absolute right-0 top-0 h-[86%] w-[74%]">
            <motion.div initial={{ clipPath: 'inset(100% 0 0 0 round 999px 999px 32px 32px)' }} animate={{ clipPath: 'inset(0% 0 0 0 round 999px 999px 32px 32px)' }} transition={{ duration: 1.2, ease }} className="size-full overflow-hidden rounded-t-full rounded-b-[32px] bg-sand">
              <img src={asset('img/p/buket-iz-5-aromatnyh-pion.jpg')} alt="Букет из 5 ароматных пионов" className="size-full object-cover object-[50%_30%]" />
            </motion.div>
            <Link to="/product/buket-iz-5-aromatnyh-pion" className="absolute -left-8 top-[38%] z-10 flex items-center gap-3 rounded-2xl bg-paper/95 py-2.5 pl-2.5 pr-4 shadow-xl backdrop-blur transition hover:-translate-y-0.5">
              <img src={asset('img/p/buket-iz-5-aromatnyh-pion.jpg')} alt="" className="size-11 rounded-xl object-cover" />
              <span>
                <span className="block text-[12px] text-ink-soft">5 ароматных пионов</span>
                <span className="block font-bold">29 900 ₸ <s className="text-xs font-normal text-ink-soft">49 000</s></span>
              </span>
            </Link>
          </motion.div>

          <motion.div style={{ y: y2 }} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6, duration: 0.8, ease }} className="absolute bottom-2 left-0 size-[46%] overflow-hidden rounded-full border-[6px] border-cream bg-sand shadow-2xl">
            <img src={asset('img/p/klubnika-v-shokolade-n66.jpg')} alt="Клубника в шоколаде" className="size-full object-cover" />
          </motion.div>

          {/* Вращающийся бейдж 24/7 */}
          <div className="absolute left-[4%] top-[6%] grid size-28 place-items-center sm:size-32">
            <svg viewBox="0 0 100 100" className="absolute inset-0 animate-spin-slow text-wine">
              <defs><path id="circ" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" /></defs>
              <text fontSize="9.5" fontWeight="600" fill="currentColor">
                <textPath href="#circ" textLength="236" lengthAdjust="spacing">БЕЗ ВЫХОДНЫХ · КРУГЛОСУТОЧНО ·</textPath>
              </text>
            </svg>
            <span className="font-display text-3xl font-semibold italic text-wine">24/7</span>
          </div>

          {/* Карточка «фото перед отправкой» */}
          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1, duration: 0.7, ease }} className="absolute -right-1 bottom-[22%] w-[210px] rotate-[3deg] rounded-2xl bg-ink p-3.5 text-paper shadow-2xl sm:right-[-12px]">
            <div className="flex items-center gap-2 text-[11px] text-paper/60">
              <span className="grid size-5 place-items-center rounded-full bg-wa"><WhatsAppIcon className="size-3" /></span> Цветландия · {fmtTime(addMinutes(now, -2))}
            </div>
            <p className="mt-2 text-[13px] leading-snug">Ваш букет готов 💐 Отправляем курьера?</p>
            <div className="mt-2 flex items-center justify-end gap-1 text-[11px] text-sage"><CheckCheck className="size-3.5" /> прочитано</div>
          </motion.div>
        </div>
      </div>

      {/* факты */}
      <div className="container-x">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[28px] bg-ink/10 ring-1 ring-ink/10 lg:grid-cols-4">
          {[
            [Clock, 'от 90 минут', 'доставка по Астане'],
            [Moon, '24/7', 'принимаем и возим заказы'],
            [Camera, 'Фото', 'букета до отправки'],
            [Gift, '27 городов', 'доставка по Казахстану'],
          ].map(([Icon, big, small]) => {
            const I = Icon as typeof Clock
            return (
              <div key={big as string} className="flex flex-col items-start gap-3 bg-cream p-5 sm:flex-row sm:items-center sm:gap-4 sm:p-6">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-blush text-wine"><I className="size-5" /></span>
                <span>
                  <span className="block font-display text-2xl font-semibold leading-none lining-nums">{big as string}</span>
                  <span className="mt-1 block text-[13px] text-ink-soft">{small as string}</span>
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ================= БЕГУЩАЯ СТРОКА ================= */
function Marquee() {
  const words = ['Розы', 'Пионы', 'Клубника в шоколаде', 'Комбо', 'Корзины', 'Гортензии', 'Сладкие боксы', 'Арт-портреты']
  return (
    <div className="mt-16 overflow-hidden border-y border-ink/10 bg-wine py-5 text-paper">
      <div className="flex w-max animate-marquee">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-center" aria-hidden={k === 1}>
            {words.map((w) => (
              <span key={w} className="flex items-center font-display text-3xl italic sm:text-4xl">
                <span className="px-8">{w}</span>
                <span className="text-gold">✿</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

/* ================= КАТЕГОРИИ ================= */
function Categories() {
  const scroller = useRef<HTMLDivElement>(null)
  const scroll = (d: number) => scroller.current?.scrollBy({ left: d * 320, behavior: 'smooth' })
  return (
    <section className="container-x pt-20">
      <div className="flex items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Каталог</p>
          <h2 className="h-display mt-3 text-5xl sm:text-6xl">Что дарим <em className="text-rose">сегодня?</em></h2>
        </div>
        <div className="hidden gap-2 sm:flex">
          <button onClick={() => scroll(-1)} className="grid size-12 place-items-center rounded-full border border-ink/15 hover:bg-ink hover:text-paper" aria-label="Назад"><ChevronLeft /></button>
          <button onClick={() => scroll(1)} className="grid size-12 place-items-center rounded-full border border-ink/15 hover:bg-ink hover:text-paper" aria-label="Вперёд"><ChevronRight /></button>
        </div>
      </div>
      <div ref={scroller} className="no-scrollbar -mx-4 mt-10 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 sm:scroll-px-6 lg:scroll-px-10 sm:-mx-6 sm:gap-6 sm:px-6 lg:-mx-10 lg:px-10">
        {categories.map((c, i) => (
          <motion.a
            key={c.id}
            href="#catalog"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05, duration: 0.6, ease }}
            className="group w-[38vw] max-w-[190px] shrink-0 snap-start sm:w-[190px]"
          >
            <div className="relative aspect-[3/4] overflow-hidden rounded-t-full rounded-b-[24px] bg-paper ring-1 ring-ink/5">
              <img src={c.image} alt="" loading="lazy" className="size-full object-cover transition duration-700 group-hover:scale-110" />
              <span className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/25 to-transparent opacity-0 transition group-hover:opacity-100" />
            </div>
            <p className="mt-3 flex items-center justify-between font-medium">
              {c.name}
              <ArrowUpRight className="size-4 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
            </p>
          </motion.a>
        ))}
      </div>
    </section>
  )
}

/* ================= КАТАЛОГ ================= */
const tabs: { id: CategoryId | 'all' | 'sale'; label: string }[] = [
  { id: 'all', label: 'Все хиты' },
  { id: 'rose', label: 'Розы' },
  { id: 'peony', label: 'Пионы' },
  { id: 'combo', label: 'Комбо' },
  { id: 'strawberry', label: 'Клубника' },
  { id: 'basket', label: 'Корзины' },
  { id: 'sale', label: 'Со скидкой' },
]

function filterProducts(f: Finder, tab: string) {
  const who = recipients.find((r) => r.id === f.who)
  const b = budgets.find((x) => x.id === f.budget)
  return products.filter((p) => {
    if (tab === 'sale' && !p.oldPrice) return false
    if (tab !== 'all' && tab !== 'sale' && p.category !== tab) return false
    if (who && !(who.cats as readonly string[]).includes(p.category)) return false
    if (b && (p.price < b.min || p.price >= b.max)) return false
    return true
  })
}

function Catalog({ finder, setFinder }: { finder: Finder; setFinder: (f: Finder) => void }) {
  const [tab, setTab] = useState<string>('all')
  const [limit, setLimit] = useState(8)
  const list = useMemo(() => filterProducts(finder, tab), [finder, tab])
  const who = recipients.find((r) => r.id === finder.who)
  const b = budgets.find((x) => x.id === finder.budget)

  return (
    <section id="catalog" className="container-x scroll-mt-20 pt-24">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow">Выбор Астаны</p>
          <h2 className="h-display mt-3 text-5xl sm:text-6xl">Хиты <em className="text-rose">недели</em></h2>
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:px-0">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => { setTab(t.id); setLimit(8) }} className={cn('chip shrink-0', tab === t.id && 'chip-on')}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {(who || b) && (
        <div className="mt-6 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-ink-soft">Подбор:</span>
          {who && <button onClick={() => setFinder({ ...finder, who: null })} className="chip bg-blush !border-transparent">{who.label} <X className="size-3.5" /></button>}
          {b && <button onClick={() => setFinder({ ...finder, budget: null })} className="chip bg-blush !border-transparent">{b.label} ₸ <X className="size-3.5" /></button>}
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.div key={tab + finder.who + finder.budget} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          {list.length === 0 ? (
            <div className="mt-10 rounded-[28px] bg-paper p-10 text-center">
              <p className="font-display text-3xl italic">Ничего не нашлось</p>
              <p className="mt-2 text-ink-soft">Попробуйте другой бюджет — или напишите флористу, соберём индивидуально.</p>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-y-12">
              {list.slice(0, limit).map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {list.length > limit && (
        <div className="mt-12 flex justify-center">
          <button onClick={() => setLimit((l) => l + 8)} className="btn-ghost">
            Показать ещё {Math.min(8, list.length - limit)} <span className="text-ink-soft">· из {list.length}</span>
          </button>
        </div>
      )}
    </section>
  )
}

/* ================= «В ПРЯМОМ ЭФИРЕ» ================= */
function LiveProcess() {
  const now = useNow()
  const steps = [
    { t: now, title: 'Вы оформили заказ', text: 'Сайт, WhatsApp или звонок — в любое время суток.' },
    { t: addMinutes(now, 10), title: 'Флорист собирает', text: 'Цветы из утренней поставки, руками мастера, без шаблонов.' },
    { t: addMinutes(now, 40), title: 'Фото вам в WhatsApp', text: 'Видите букет до отправки. Что-то поправить — поправим.' },
    { t: eta(now), title: 'Вручаем лично в руки', text: 'Курьер напишет, когда букет у получателя.' },
  ]
  return (
    <section className="grain relative mt-28 overflow-hidden bg-wine-deep py-20 text-paper sm:py-28">
      <LineFlower className="pointer-events-none absolute -right-6 top-10 h-[420px] text-paper/10 sm:right-10" />
      <div className="container-x grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="eyebrow !text-paper/50">Как это работает</p>
          <h2 className="h-display mt-3 text-5xl sm:text-7xl">Ваш букет — <em className="text-blush">в прямом эфире</em></h2>
          <p className="mt-5 max-w-lg text-paper/65">Мы не прячем процесс. Если оформить заказ прямо сейчас, всё будет выглядеть примерно так:</p>

          <ol className="relative mt-12 space-y-9 border-l border-paper/15 pl-8">
            {steps.map((s, i) => (
              <motion.li key={i} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12, duration: 0.6, ease }} className="relative">
                <span className={cn('absolute -left-[38.5px] top-1 grid size-[17px] place-items-center rounded-full ring-4 ring-wine-deep', i === 0 ? 'bg-sage' : 'bg-paper/25')}>
                  {i === 0 && <span className="size-[17px] animate-ping rounded-full bg-sage/60" />}
                </span>
                <div className="flex flex-wrap items-baseline gap-x-4">
                  <span className="font-display text-3xl font-semibold lining-nums tabular-nums text-gold">{fmtTime(s.t)}</span>
                  <span className="text-xl font-medium">{s.title}</span>
                </div>
                <p className="mt-1 text-paper/60">{s.text}</p>
              </motion.li>
            ))}
          </ol>
        </div>

        {/* Телефон */}
        <div className="flex justify-center lg:col-span-5 lg:justify-end">
          <motion.div initial={{ opacity: 0, y: 40, rotate: 4 }} whileInView={{ opacity: 1, y: 0, rotate: -3 }} viewport={{ once: true }} transition={{ duration: 0.9, ease }} className="w-[300px] rounded-[44px] bg-ink p-3 shadow-[0_40px_80px_-20px_rgb(0_0_0/0.6)] ring-1 ring-paper/10">
            <div className="overflow-hidden rounded-[34px] bg-[#efe7dc]">
              <div className="flex items-center gap-3 bg-[#1f2c26] px-4 pb-3 pt-6 text-paper">
                <span className="grid size-9 place-items-center rounded-full bg-wine font-display text-lg italic">Ц</span>
                <span className="text-sm"><b className="block font-semibold">Цветландия</b><span className="text-[11px] text-paper/60">в сети</span></span>
              </div>
              <div className="space-y-2.5 p-3 text-[13px] text-ink">
                <div className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-tr-sm bg-[#d8f5c8] px-3 py-2">Здравствуйте! Хочу «Комбо Маме» к 19:00 🙏</div>
                <div className="w-fit max-w-[85%] rounded-2xl rounded-tl-sm bg-white p-1.5">
                  <img src={asset('img/p/buket-iz-9-roz-s-evkaliptom-mame.jpg')} alt="" className="aspect-square w-full rounded-xl object-cover" />
                  <p className="px-1.5 pb-1 pt-2">Ваш букет готов 💐 Отправляем курьера?</p>
                  <p className="px-1.5 text-right text-[10px] text-ink-soft">{fmtTime(steps[2].t)}</p>
                </div>
                <div className="ml-auto w-fit rounded-2xl rounded-tr-sm bg-[#d8f5c8] px-3 py-2">Да, идеально! ❤️</div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

/* ================= КОМБО ================= */
function ComboBanner() {
  const p = getProduct('buket-iz-9-roz-s-evkaliptom-mame')!
  const save = (p.oldPrice ?? p.price) - p.price
  return (
    <section id="combo" className="container-x scroll-mt-24 pt-24">
      <div className="grid overflow-hidden rounded-[36px] bg-blush lg:grid-cols-2">
        <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-16">
          <p className="eyebrow">Комбо выгоднее</p>
          <h2 className="h-display mt-4 text-5xl sm:text-6xl">Букет <span className="text-rose">+</span> клубника <br /><em>= экономия {tenge(save)}</em></h2>
          <p className="mt-5 max-w-md text-ink-soft">Розы с эвкалиптом и 8 ягод в бельгийском шоколаде с надписью «МАМЕ». Одним заказом, одной доставкой.</p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link to={`/product/${p.id}`} className="btn-primary">Собрать комбо · {tenge(p.price)}</Link>
            <span className="text-ink-soft line-through">{tenge(p.oldPrice!)}</span>
          </div>
        </div>
        <Link to={`/product/${p.id}`} className="group relative min-h-[340px] overflow-hidden">
          <img src={p.image} alt={p.title} className="absolute inset-0 size-full object-cover transition duration-1000 group-hover:scale-105" />
          <span className="absolute bottom-6 right-6 grid size-24 rotate-12 place-items-center rounded-full bg-rose text-center text-xl font-bold leading-none text-paper shadow-xl">
            −{Math.round((save / p.oldPrice!) * 100)}%
          </span>
        </Link>
      </div>
    </section>
  )
}

/* ================= ОТЗЫВЫ ================= */
function Reviews() {
  // подписи-заглушки: заменить на реальные цитаты из отзывов клиентов
  const captions = ['Вручено ♥', 'Астана, 2026', 'С любовью, Цветландия']
  return (
    <section className="pt-28">
      <div className="container-x flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Реальные фото с доставок</p>
          <h2 className="h-display mt-3 text-5xl sm:text-6xl">Счастливые <em className="text-rose">обладатели</em></h2>
        </div>
        <a href={contacts.ig} target="_blank" rel="noreferrer" className="btn-ghost self-start sm:self-auto">Больше в Instagram <ArrowUpRight className="size-4" /></a>
      </div>
      <div className="no-scrollbar mt-12 flex snap-x gap-5 overflow-x-auto px-4 pb-10 pt-4 sm:px-6 lg:px-[max(2.5rem,calc((100vw-1360px)/2+2.5rem))]">
        {reviewPhotos.map((src, i) => (
          <motion.figure
            key={src}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            whileHover={{ rotate: 0, y: -8 }}
            transition={{ duration: 0.5, ease }}
            style={{ rotate: i % 2 ? 2 : -2 }}
            className="w-[230px] shrink-0 snap-center bg-paper p-3 pb-4 shadow-[0_20px_40px_-20px_rgb(46_11_20/0.35)] sm:w-[260px]"
          >
            <div className="aspect-[3/4] overflow-hidden bg-sand">
              <img src={src} alt={`Отзыв ${i + 1}`} loading="lazy" className="size-full object-cover" />
            </div>
            <figcaption className="mt-3 text-center font-hand text-[22px] leading-tight text-wine">{captions[i % captions.length]}</figcaption>
          </motion.figure>
        ))}
      </div>
    </section>
  )
}

/* ================= ФЛОРИСТ ================= */
function FloristCta() {
  return (
    <section className="container-x pt-16">
      <div className="relative overflow-hidden rounded-[36px] bg-sage-soft px-6 py-14 text-center sm:px-12 sm:py-20">
        <LineFlower className="pointer-events-none absolute -left-4 bottom-0 hidden h-72 text-sage sm:block" />
        <LineFlower className="pointer-events-none absolute -right-4 bottom-0 hidden h-72 -scale-x-100 text-sage sm:block" />
        <p className="eyebrow">Бесплатная помощь флориста</p>
        <h2 className="h-display mx-auto mt-4 max-w-3xl text-5xl sm:text-7xl">Не знаете, <em>что выбрать?</em></h2>
        <p className="mx-auto mt-5 max-w-lg text-ink-soft">Расскажите о поводе и бюджете — флорист предложит 3 варианта с фото за 5 минут. Даже в 3 часа ночи.</p>
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <a href={contacts.wa} target="_blank" rel="noreferrer" className="btn bg-wa text-white hover:brightness-110"><WhatsAppIcon className="size-5" /> Написать в WhatsApp</a>
          <a href={contacts.tg} target="_blank" rel="noreferrer" className="btn bg-[#2aa3df] text-white hover:brightness-110"><TelegramIcon className="size-5" /> Telegram</a>
          <a href={contacts.phoneHref} className="btn-ghost">{contacts.phone}</a>
        </div>
      </div>
    </section>
  )
}

function plural(n: number, f: [string, string, string]) {
  const a = n % 100, b = n % 10
  if (a > 10 && a < 20) return f[2]
  if (b > 1 && b < 5) return f[1]
  if (b === 1) return f[0]
  return f[2]
}
