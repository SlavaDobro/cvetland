import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, ArrowUpRight, Heart, LayoutGrid, Menu, Phone, Search, X } from 'lucide-react'
import { BloomMark, InstagramIcon, TelegramIcon, WhatsAppIcon } from './Icons'
import { categories, categoryName, contacts, discount, products, recipients } from '../data/catalog'
import { useCart } from '../lib/cart'
import { TZ, cn, eta, fmtTime, tenge, useNow } from '../lib/utils'

const ease = [0.22, 1, 0.36, 1] as const

/* ------------------------------------------------------------------ */
/*  Время суток в Астане → «небо» в шапке                              */
/* ------------------------------------------------------------------ */

type Phase = { id: 'dawn' | 'day' | 'dusk' | 'night'; label: string; sky: string; dark: boolean }

const PHASES: Record<Phase['id'], Phase> = {
  dawn: { id: 'dawn', label: 'Рассвет', sky: 'linear-gradient(100deg,#f7d4c6 0%,#f9e7d3 55%,#f1dccb 100%)', dark: false },
  day: { id: 'day', label: 'День', sky: 'linear-gradient(100deg,#f3eadb 0%,#e6eedd 55%,#f5ead8 100%)', dark: false },
  dusk: { id: 'dusk', label: 'Закат', sky: 'linear-gradient(100deg,#f2b49c 0%,#d76a73 52%,#7d2944 100%)', dark: true },
  night: { id: 'night', label: 'Ночь', sky: 'linear-gradient(100deg,#1a1230 0%,#2e0b14 58%,#3b1431 100%)', dark: true },
}

const phaseOf = (h: number): Phase =>
  h >= 5 && h < 8 ? PHASES.dawn : h >= 8 && h < 17 ? PHASES.day : h >= 17 && h < 20.5 ? PHASES.dusk : PHASES.night

/** Часы Астаны дробным числом. Для показа заказчику: ?hour=22 подменяет время. */
function useAstanaHour() {
  const now = useNow(30000)
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now)
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0)
  const real = get('hour') + get('minute') / 60
  const params = new URLSearchParams(window.location.search)
  const override = Number(params.get('hour'))
  if (params.has('hour') && !Number.isNaN(override)) {
    const hour = Math.min(23.99, Math.max(0, override))
    // сдвигаем «сейчас», чтобы все подписи времени совпадали с подменённым часом
    return { now: new Date(now.getTime() + (hour - real) * 3600000), hour }
  }
  return { now, hour: real }
}

const hhmm = (h: number) => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`

/* ------------------------------------------------------------------ */
/*  Логотип (используется и в подвале)                                 */
/* ------------------------------------------------------------------ */

export function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label="Цветландия — на главную">
      <BloomMark className={cn('size-8 shrink-0 transition-transform duration-700 group-hover:rotate-[135deg]', light ? 'text-blush' : 'text-wine')} />
      <span className="leading-none">
        <span className={cn('block font-display font-semibold italic tracking-tight', compact ? 'text-[23px]' : 'text-[24px] sm:text-[27px]', light ? 'text-paper' : 'text-ink')}>Цветландия</span>
        {!compact && (
          <span className={cn('mt-0.5 block whitespace-nowrap max-[400px]:hidden text-[8.5px] font-semibold uppercase tracking-[0.2em] sm:text-[9.5px]', light ? 'text-paper/60' : 'text-ink-soft')}>
            цветы · Астана · 24/7
          </span>
        )}
      </span>
    </Link>
  )
}

/* ------------------------------------------------------------------ */
/*  Небесная лента: 24-часовая шкала с солнцем / луной                 */
/* ------------------------------------------------------------------ */

const STARS = [[4, 30], [9, 65], [15, 25], [22, 55], [31, 35], [38, 70], [47, 28], [55, 60], [63, 22], [71, 52], [79, 32], [86, 66], [93, 40]]

function SkyRibbon({ phase, hour, now }: { phase: Phase; hour: number; now: Date }) {
  const pct = (hour / 24) * 100
  const sun = phase.id === 'day' || phase.id === 'dawn'
  const labelLeft = pct > 62
  const ink = phase.dark ? 'text-paper' : 'text-ink'

  return (
    <div className={cn('relative overflow-hidden transition-[background] duration-1000', ink)} style={{ background: phase.sky }}>
      {phase.id === 'night' &&
        STARS.map(([x, y], i) => (
          <span key={i} className="absolute size-[2px] animate-twinkle rounded-full bg-paper" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 0.37}s` }} />
        ))}

      <div className="container-x relative flex h-11 items-center gap-4 text-[12.5px] sm:gap-6">
        {/* статус */}
        <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
          <span className="size-2 animate-pulse-dot rounded-full bg-sage" />
          <span className="hidden sm:inline opacity-75">{phase.label} в Астане ·</span>
          <b className="font-semibold tabular-nums">{fmtTime(now)}</b>
          <span className="hidden lg:inline opacity-75">· флористы на смене</span>
        </div>

        {/* шкала суток */}
        <div className="relative h-full min-w-0 flex-1" aria-label={`Сейчас ${hhmm(hour)}, доставляем круглосуточно`}>
          <div
            className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full opacity-80"
            style={{ background: 'linear-gradient(90deg,#2e0b14 0%,#3b1431 18%,#f2b49c 24%,#f3e2c4 34%,#dfe7d9 50%,#f3e2c4 66%,#d76a73 76%,#3b1431 86%,#2e0b14 100%)' }}
          />
          {[0, 6, 12, 18, 24].map((t) => (
            <span key={t} className="absolute top-1/2 hidden translate-y-[7px] text-[9px] font-semibold tabular-nums opacity-45 md:block" style={{ left: `${(t / 24) * 100}%`, transform: `translate(${t === 0 ? '0' : t === 24 ? '-100%' : '-50%'}, 7px)` }}>
              {String(t).padStart(2, '0')}
            </span>
          ))}
          {/* светило */}
          <motion.div className="absolute top-1/2" initial={false} animate={{ left: `${pct}%` }} transition={{ duration: 1.2, ease }} style={{ translateX: '-50%', translateY: '-50%' }}>
            {sun ? (
              <span className="relative block size-4 rounded-full bg-gold shadow-[0_0_0_4px_rgb(201_164_106/0.25),0_0_18px_4px_rgb(255_210_140/0.7)]">
                <span className="absolute inset-0 animate-ping rounded-full bg-gold/40" />
              </span>
            ) : (
              <span className="block size-4 rounded-full shadow-[inset_-5px_-1px_0_0_#f4e9d6,0_0_14px_2px_rgb(244_233_214/0.35)]" />
            )}
          </motion.div>
          {/* подпись у светила */}
          <motion.span
            initial={false}
            animate={{ left: `${pct}%` }}
            transition={{ duration: 1.2, ease }}
            className="absolute top-1/2 hidden -translate-y-[calc(50%+9px)] whitespace-nowrap text-[11px] font-medium md:block"
            style={{ translateX: labelLeft ? 'calc(-100% - 16px)' : '16px' }}
          >
            закажите сейчас — привезём к <b className="font-semibold">{fmtTime(eta(now))}</b>
          </motion.span>
        </div>

        {/* связь */}
        <div className="flex shrink-0 items-center gap-3.5">
          <a href={contacts.phoneHref} className="hidden items-center gap-1.5 font-medium hover:opacity-70 lg:flex">
            <Phone className="size-3.5" /> {contacts.phone}
          </a>
          <a href={contacts.wa} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="hover:opacity-70"><WhatsAppIcon /></a>
          <a href={contacts.tg} target="_blank" rel="noreferrer" aria-label="Telegram" className="hidden hover:opacity-70 sm:block"><TelegramIcon /></a>
          <a href={contacts.ig} target="_blank" rel="noreferrer" aria-label="Instagram" className="hidden hover:opacity-70 sm:block"><InstagramIcon /></a>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Корзина-ваза: на каждый товар «вырастает» цветок                  */
/* ------------------------------------------------------------------ */

const BLOOMS = [
  { x: 12, y: 5, c: '#d3264b' },
  { x: 7.5, y: 7.5, c: '#f4dcd8' },
  { x: 16.5, y: 7.5, c: '#c9a46a' },
  { x: 9.5, y: 3.6, c: '#f4dcd8' },
  { x: 14.5, y: 3.6, c: '#d3264b' },
]

function VaseIcon({ count }: { count: number }) {
  const n = Math.min(count, BLOOMS.length)
  return (
    <svg viewBox="0 0 24 24" className="-my-1 size-[28px]" aria-hidden>
      <AnimatePresence>
        {BLOOMS.slice(0, n).map((b, i) => (
          <motion.g key={i} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 16, delay: i * 0.05 }} style={{ originX: '12px', originY: '13px' }}>
            <path d={`M12 13.2 Q${(12 + b.x) / 2} ${(13 + b.y) / 2 + 1} ${b.x} ${b.y}`} stroke="#7d9677" strokeWidth="1" fill="none" />
            <circle cx={b.x} cy={b.y} r="2.1" fill={b.c} />
          </motion.g>
        ))}
      </AnimatePresence>
      {n === 0 && <path d="M12 13 C12 10 11 8 9.5 7 M12 11 C13 9.5 14.5 9 15.5 9.2" stroke="currentColor" strokeWidth="1.3" fill="none" strokeLinecap="round" opacity="0.55" />}
      <path d="M8 13h8l-.9 6.6a2.2 2.2 0 0 1-2.2 1.9h-1.8a2.2 2.2 0 0 1-2.2-1.9L8 13Z" fill="currentColor" />
      <rect x="7.4" y="12.2" width="9.2" height="1.6" rx=".8" fill="currentColor" />
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/*  Шапка                                                              */
/* ------------------------------------------------------------------ */

const quick = [
  ['Розы', '/#catalog'],
  ['Пионы', '/#catalog'],
  ['Клубника', '/#catalog'],
  ['Комбо', '/#combo'],
] as const

type Panel = 'catalog' | 'search' | null

export function Header() {
  const { count, setOpen, favs } = useCart()
  const { now, hour } = useAstanaHour()
  const phase = phaseOf(hour)
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [menu, setMenu] = useState(false)
  const [panel, setPanel] = useState<Panel>(null)
  const closeTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => { setPanel(null); setMenu(false) }, [location.pathname, location.hash])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setPanel(null); setMenu(false) }
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement))) {
        e.preventDefault()
        setPanel('search')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const hoverOpen = () => { window.clearTimeout(closeTimer.current); setPanel('catalog') }
  const hoverClose = () => { closeTimer.current = window.setTimeout(() => setPanel((p) => (p === 'catalog' ? null : p)), 180) }

  return (
    <>
      <SkyRibbon phase={phase} hour={hour} now={now} />

      <header className="pointer-events-none sticky top-0 z-40 pt-2.5 sm:pt-3">
        <div className="mx-auto w-full max-w-[1360px] px-2.5 sm:px-6 lg:px-10">
          <div
            className={cn(
              'pointer-events-auto relative mx-auto transition-[max-width] duration-500 ease-[cubic-bezier(.22,1,.36,1)]',
              scrolled ? 'max-w-[1160px]' : 'max-w-[1360px]',
            )}
          >
            {/* ОСТРОВ */}
            <div
              className={cn(
                'relative grid h-[62px] grid-cols-[auto_1fr_auto] items-center lg:grid-cols-[1fr_auto_1fr] rounded-full px-2 ring-1 transition-all duration-500 sm:h-16 sm:px-2.5',
                scrolled || panel
                  ? 'bg-paper/90 shadow-[0_18px_40px_-22px_rgb(46_11_20/0.45)] ring-ink/10 backdrop-blur-xl'
                  : 'bg-paper/70 ring-ink/[0.06] backdrop-blur-md',
              )}
            >
              {/* слева */}
              <div className="flex items-center gap-1">
                <button onClick={() => setMenu(true)} className="grid size-11 place-items-center rounded-full hover:bg-sand xl:hidden" aria-label="Меню">
                  <Menu className="size-[22px]" />
                </button>
                <div onMouseEnter={hoverOpen} onMouseLeave={hoverClose} className="hidden lg:block">
                  <button
                    onClick={() => setPanel(panel === 'catalog' ? null : 'catalog')}
                    aria-expanded={panel === 'catalog'}
                    className={cn('flex h-11 items-center gap-2 rounded-full pl-3.5 pr-4 text-[14.5px] font-semibold transition', panel === 'catalog' ? 'bg-ink text-paper' : 'bg-sand/70 hover:bg-sand')}
                  >
                    <motion.span animate={{ rotate: panel === 'catalog' ? 45 : 0 }} transition={{ duration: 0.4, ease }}><LayoutGrid className="size-4" /></motion.span>
                    Каталог
                  </button>
                </div>
                <nav className="ml-1 hidden items-center xl:flex">
                  {quick.map(([label, href]) => (
                    <Link key={label} to={href} className="group relative whitespace-nowrap px-3 py-2 text-[14.5px] font-medium text-ink/75 transition-colors hover:text-ink">
                      {label}
                      <span className="absolute inset-x-3 bottom-1 h-px origin-left scale-x-0 bg-rose transition-transform duration-300 group-hover:scale-x-100" />
                    </Link>
                  ))}
                </nav>
              </div>

              {/* центр — логотип */}
              <div className="flex min-w-0 justify-start px-1 lg:justify-center lg:px-2">
                <Logo compact={scrolled} />
              </div>

              {/* справа */}
              <div className="flex items-center justify-end gap-1">
                <button
                  onClick={() => setPanel(panel === 'search' ? null : 'search')}
                  className="hidden h-11 items-center gap-2 rounded-full pl-3.5 pr-2 text-sm text-ink-soft ring-1 ring-ink/10 transition hover:ring-ink/30 xl:flex"
                >
                  <Search className="size-4" /> Найти букет
                  <kbd className="rounded-full bg-sand px-2 py-0.5 font-sans text-[11px] font-semibold text-ink/60">/</kbd>
                </button>
                <button onClick={() => setPanel(panel === 'search' ? null : 'search')} className="grid size-11 place-items-center rounded-full hover:bg-sand xl:hidden" aria-label="Поиск">
                  <Search className="size-[19px]" />
                </button>
                <button className="relative hidden size-11 place-items-center rounded-full hover:bg-sand sm:grid" aria-label="Избранное">
                  <Heart className={cn('size-[19px]', favs.size > 0 && 'fill-rose text-rose')} />
                  {favs.size > 0 && <span className="absolute right-1.5 top-1.5 grid min-w-4 place-items-center rounded-full bg-ink px-1 text-[9.5px] font-bold leading-4 text-paper">{favs.size}</span>}
                </button>
                <button
                  onClick={() => setOpen(true)}
                  className="group relative flex h-11 items-center gap-2 rounded-full bg-wine pl-3 pr-3.5 text-sm font-semibold text-paper transition hover:bg-wine-deep sm:pr-4"
                  aria-label={`Корзина, товаров: ${count}`}
                >
                  <VaseIcon count={count} />
                  <span className="hidden sm:inline">{count ? 'Ваш букет' : 'Корзина'}</span>
                  <AnimatePresence>
                    {count > 0 && (
                      <motion.span key={count} initial={{ scale: 0.3, y: -6 }} animate={{ scale: 1, y: 0 }} className="grid min-w-5 place-items-center rounded-full bg-paper px-1.5 text-[11px] font-bold leading-5 text-wine">
                        {count}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              </div>
            </div>

            {/* ВЫПАДАЮЩИЕ ПАНЕЛИ */}
            <AnimatePresence>
              {panel === 'catalog' && (
                <motion.div
                  key="catalog"
                  onMouseEnter={hoverOpen}
                  onMouseLeave={hoverClose}
                  initial={{ opacity: 0, y: -10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.98 }}
                  transition={{ duration: 0.3, ease }}
                  className="absolute inset-x-0 top-full mt-3 origin-top"
                >
                  <CatalogPanel onPick={() => setPanel(null)} />
                </motion.div>
              )}
              {panel === 'search' && (
                <motion.div key="search" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25, ease }} className="absolute inset-x-0 top-full mt-3">
                  <SearchPanel onClose={() => setPanel(null)} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* затемнение под панелями */}
      <AnimatePresence>
        {panel && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPanel(null)} className="fixed inset-0 z-30 bg-ink/25 backdrop-blur-[2px]" />
        )}
      </AnimatePresence>

      <MobileMenu open={menu} onClose={() => setMenu(false)} phase={phase} now={now} />
    </>
  )
}

/* ------------------------------------------------------------------ */
/*  Каталог-витрина                                                    */
/* ------------------------------------------------------------------ */

function CatalogPanel({ onPick }: { onPick: () => void }) {
  const star = useMemo(() => [...products].sort((a, b) => discount(b) - discount(a))[0], [])
  return (
    <div className="grid max-h-[calc(100vh-140px)] gap-6 overflow-y-auto rounded-[32px] bg-paper p-5 shadow-[0_40px_80px_-30px_rgb(46_11_20/0.5)] ring-1 ring-ink/5 sm:p-7 lg:grid-cols-[1fr_260px_260px]">
      <div>
        <p className="eyebrow">Витрина</p>
        <div className="mt-4 grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-5">
          {categories.map((c, i) => (
            <motion.div key={c.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 * i, duration: 0.4, ease }}>
              <Link to="/#catalog" onClick={onPick} className="group block">
                <span className="block aspect-[4/5] overflow-hidden rounded-t-full rounded-b-2xl bg-cream">
                  <img src={c.image} alt="" className="size-full object-cover transition duration-500 group-hover:scale-110" />
                </span>
                <span className="mt-2 block text-center text-[13px] font-medium group-hover:text-wine">{c.name}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="border-ink/10 lg:border-l lg:pl-6">
        <p className="eyebrow">По поводу</p>
        <ul className="mt-3">
          {recipients.map((r) => (
            <li key={r.id}>
              <Link to="/#finder" onClick={onPick} className="group flex items-center justify-between border-b border-ink/10 py-2.5 font-display text-[22px] italic">
                {r.label}
                <ArrowRight className="size-4 -translate-x-2 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
              </Link>
            </li>
          ))}
          {['День рождения', 'Извинение', 'Просто так'].map((t) => (
            <li key={t}>
              <Link to="/#finder" onClick={onPick} className="group flex items-center justify-between border-b border-ink/10 py-2.5 font-display text-[22px] italic">
                {t}
                <ArrowRight className="size-4 -translate-x-2 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {star && (
        <Link to={`/product/${star.id}`} onClick={onPick} className="group relative hidden overflow-hidden rounded-[24px] bg-sand lg:block">
          <img src={star.image} alt="" className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-105" />
          <span className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
          <span className="absolute left-4 top-4 rounded-full bg-rose px-3 py-1 text-xs font-bold text-paper">−{discount(star)}% · находка дня</span>
          <span className="absolute inset-x-4 bottom-4 text-paper">
            <span className="block text-[12px] opacity-75">{categoryName[star.category]}</span>
            <span className="mt-0.5 block font-display text-2xl leading-tight">{star.title}</span>
            <span className="mt-2 flex items-center justify-between">
              <span className="font-bold">{tenge(star.price)} <s className="text-xs font-normal opacity-60">{tenge(star.oldPrice!)}</s></span>
              <span className="grid size-9 place-items-center rounded-full bg-paper text-ink transition group-hover:rotate-45"><ArrowUpRight className="size-4" /></span>
            </span>
          </span>
        </Link>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Живой поиск                                                        */
/* ------------------------------------------------------------------ */

const hints = ['розы', 'пионы', 'клубника', 'комбо', 'корзина', '101']

function SearchPanel({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('')
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => { input.current?.focus() }, [])

  const results = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return []
    const stem = s.length > 4 ? s.slice(0, -1) : s
    return products.filter((p) => p.title.toLowerCase().includes(stem) || categoryName[p.category].toLowerCase().includes(stem)).slice(0, 6)
  }, [q])

  return (
    <div className="overflow-hidden rounded-[32px] bg-paper shadow-[0_40px_80px_-30px_rgb(46_11_20/0.5)] ring-1 ring-ink/5">
      <div className="flex items-center gap-3 border-b border-ink/10 px-5 sm:px-7">
        <Search className="size-5 shrink-0 text-wine" />
        <input
          ref={input}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Розы, пионы, клубника в шоколаде…"
          className="h-16 min-w-0 flex-1 bg-transparent font-display text-2xl italic outline-none placeholder:text-ink/30 sm:text-3xl"
        />
        <button onClick={onClose} className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-sand" aria-label="Закрыть поиск"><X className="size-5" /></button>
      </div>
      <div className="max-h-[60vh] overflow-y-auto p-5 sm:p-7">
        {!q.trim() ? (
          <div>
            <p className="eyebrow">Часто ищут</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {hints.map((h) => <button key={h} onClick={() => setQ(h)} className="chip">{h}</button>)}
            </div>
          </div>
        ) : results.length ? (
          <ul className="grid gap-2 sm:grid-cols-2">
            {results.map((p) => (
              <li key={p.id}>
                <Link to={`/product/${p.id}`} onClick={onClose} className="flex items-center gap-4 rounded-2xl p-2 transition hover:bg-cream">
                  <img src={p.image} alt="" className="size-16 shrink-0 rounded-xl object-cover" />
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{p.title}</span>
                    <span className="text-sm text-ink-soft">{categoryName[p.category]} · <b className="text-ink">{tenge(p.price)}</b></span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-ink-soft">По запросу «{q}» ничего нет — флорист соберёт такой букет на заказ.</p>
            <a href={contacts.wa} target="_blank" rel="noreferrer" className="btn shrink-0 bg-wa py-2.5 text-white"><WhatsAppIcon /> Спросить флориста</a>
          </div>
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Мобильное меню — на «небе» текущего времени суток                  */
/* ------------------------------------------------------------------ */

function MobileMenu({ open, onClose, phase, now }: { open: boolean; onClose: () => void; phase: Phase; now: Date }) {
  const links = [['Хиты недели', '/#catalog'], ['Розы', '/#catalog'], ['Пионы', '/#catalog'], ['Клубника в шоколаде', '/#catalog'], ['Комбо', '/#combo'], ['Подбор по поводу', '/#finder']] as const
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className={cn('fixed inset-0 z-50 flex flex-col overflow-y-auto xl:hidden', phase.dark ? 'text-paper' : 'text-ink')}
          style={{ background: phase.sky }}
          initial={{ clipPath: 'circle(0% at 32px 80px)' }}
          animate={{ clipPath: 'circle(150% at 32px 80px)' }}
          exit={{ clipPath: 'circle(0% at 32px 80px)' }}
          transition={{ duration: 0.6, ease }}
        >
          <div className="flex items-center justify-between px-5 pt-5">
            <Logo light={phase.dark} />
            <button onClick={onClose} className={cn('grid size-11 place-items-center rounded-full ring-1', phase.dark ? 'ring-paper/25' : 'ring-ink/15')} aria-label="Закрыть"><X className="size-5" /></button>
          </div>
          <p className="mt-6 px-5 text-sm opacity-75">{phase.label} в Астане · {fmtTime(now)} — привезём к {fmtTime(eta(now))}</p>
          <nav className="mt-4 px-5">
            {links.map(([label, href], i) => (
              <motion.div key={label} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.05, duration: 0.5, ease }}>
                <Link to={href} onClick={onClose} className={cn('flex items-baseline gap-3 border-b py-3.5 font-display text-[34px] italic leading-none', phase.dark ? 'border-paper/15' : 'border-ink/10')}>
                  <span className="font-sans text-[11px] font-semibold not-italic opacity-50">0{i + 1}</span>
                  {label}
                </Link>
              </motion.div>
            ))}
          </nav>
          <div className="no-scrollbar mt-6 flex gap-3 overflow-x-auto px-5 pb-2">
            {categories.slice(0, 7).map((c) => (
              <Link key={c.id} to="/#catalog" onClick={onClose} className="w-20 shrink-0 text-center text-[11px] font-medium">
                <span className="block aspect-[4/5] overflow-hidden rounded-t-full rounded-b-xl bg-paper/40">
                  <img src={c.image} alt="" className="size-full object-cover" />
                </span>
                <span className="mt-1.5 block truncate">{c.name}</span>
              </Link>
            ))}
          </div>
          <div className="mt-auto space-y-3 px-5 pb-8 pt-6">
            <a href={contacts.phoneHref} className="flex items-center gap-2 text-lg font-semibold"><Phone className="size-4" /> {contacts.phone}</a>
            <div className="grid grid-cols-2 gap-2">
              <a href={contacts.wa} target="_blank" rel="noreferrer" className="btn bg-wa text-white"><WhatsAppIcon /> WhatsApp</a>
              <a href={contacts.tg} target="_blank" rel="noreferrer" className="btn bg-[#2aa3df] text-white"><TelegramIcon /> Telegram</a>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
