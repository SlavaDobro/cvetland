import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, ArrowUpRight, Heart, LayoutGrid, Menu, Phone, Search, X } from 'lucide-react'
import { InstagramIcon, TelegramIcon, WhatsAppIcon } from './Icons'
import { BrandMark } from './BrandMark'
import { MenuGlyph, type MenuKind } from './Glyphs'
import { categories, contacts, discount, products, recipients } from '../data/catalog'
import { useI18n } from '../i18n'
import type { Lang } from '../i18n/dict'
import { useCart } from '../lib/cart'
import { cn, tenge } from '../lib/utils'

const ease = [0.22, 1, 0.36, 1] as const

/* ------------------------------------------------------------------ */
/*  Логотип (используется и в подвале)                                 */
/* ------------------------------------------------------------------ */

export function Logo({ light = false, compact = false, pulse }: { light?: boolean; compact?: boolean; pulse?: number }) {
  const { t } = useI18n()
  return (
    <Link to="/" className="group flex items-center gap-1.5 min-[400px]:gap-2.5" aria-label={t.common.toHome}>
      <BrandMark light={light} pulse={pulse} className={cn('w-auto shrink-0 transition-[height] duration-500', compact ? 'h-[26px] min-[400px]:h-[30px]' : 'h-[26px] min-[400px]:h-[34px] sm:h-[38px]')} />
      <span className="leading-none">
        <span className={cn('block font-display font-semibold italic tracking-tight', compact ? 'text-[20px] min-[400px]:text-[23px]' : 'text-[20px] min-[400px]:text-[24px] sm:text-[27px]', light ? 'text-paper' : 'text-ink')}>{t.common.brand}</span>
        {!compact && (
          <span className={cn('mt-0.5 block whitespace-nowrap max-[400px]:hidden text-[8.5px] font-semibold uppercase tracking-[0.2em] sm:text-[9.5px]', light ? 'text-paper/60' : 'text-ink-soft')}>
            {t.common.tagline}
          </span>
        )}
      </span>
    </Link>
  )
}

/* ------------------------------------------------------------------ */
/*  Переключатель языка RU / KZ                                        */
/* ------------------------------------------------------------------ */

const LANGS: { id: Lang; label: string; full: string }[] = [
  { id: 'ru', label: 'RU', full: 'Русский' },
  { id: 'kk', label: 'KZ', full: 'Қазақша' },
]

export function LangSwitch({ id, className }: { id: string; className?: string }) {
  const { lang, setLang, t } = useI18n()
  return (
    <div role="radiogroup" aria-label={t.common.language} className={cn('relative flex rounded-full bg-paper/10 p-0.5 ring-1 ring-paper/20', className)}>
      {LANGS.map((l) => {
        const on = lang === l.id
        return (
          <button
            key={l.id}
            role="radio"
            aria-checked={on}
            title={l.full}
            onClick={() => setLang(l.id)}
            className={cn('relative z-10 rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wider transition-colors', on ? 'text-wine-deep' : 'text-paper/70 hover:text-paper')}
          >
            {on && <motion.span layoutId={`lang-pill-${id}`} transition={{ type: 'spring', stiffness: 500, damping: 34 }} className="absolute inset-0 -z-10 rounded-full bg-paper" />}
            {l.label}
          </button>
        )
      })}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Верхняя полоса: преимущества + связь                               */
/* ------------------------------------------------------------------ */

function TopBar() {
  const { t, lang } = useI18n()
  const OFFERS = t.top.offers
  const [i, setI] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setI((x) => (x + 1) % OFFERS.length), 3800)
    return () => clearInterval(id)
  }, [OFFERS.length])

  return (
    <div className="grain relative overflow-hidden bg-wine-deep text-paper">
      <div className="container-x relative flex h-11 items-center gap-3 text-[12.5px] sm:gap-6">
        <div className="flex min-w-0 items-center gap-2 whitespace-nowrap">
          <span className="size-2 shrink-0 animate-pulse-dot rounded-full bg-sage" />
          <span className="truncate opacity-80"><span className="sm:hidden">{t.top.deliveryShort}</span><span className="hidden sm:inline">{t.top.deliveryLong}</span></span>
        </div>

        <div className="relative hidden h-full min-w-0 flex-1 items-center justify-center overflow-hidden md:flex">
          <AnimatePresence mode="wait">
            <motion.span
              key={lang + i}
              initial={{ y: 16, opacity: 0, filter: 'blur(4px)' }}
              animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
              exit={{ y: -16, opacity: 0, filter: 'blur(4px)' }}
              transition={{ duration: 0.45, ease }}
              className="absolute flex items-center gap-2 whitespace-nowrap"
            >
              <span className="text-gold">✿</span> {OFFERS[i % OFFERS.length]}
            </motion.span>
          </AnimatePresence>
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-3.5">
          <LangSwitch id="top" />
          <a href={contacts.phoneHref} className="hidden items-center gap-1.5 font-medium hover:opacity-70 lg:flex">
            <Phone className="size-3.5" /> {contacts.phone}
          </a>
          <a href={contacts.wa} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="hover:opacity-70"><WhatsAppIcon /></a>
          <a href={contacts.tg} target="_blank" rel="noreferrer" aria-label="Telegram" className="hover:opacity-70"><TelegramIcon /></a>
          <a href={contacts.ig} target="_blank" rel="noreferrer" aria-label="Instagram" className="hover:opacity-70"><InstagramIcon /></a>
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

const QUICK_HREFS = ['/#catalog', '/#catalog', '/#catalog', '/#combo']

type Panel = 'catalog' | 'search' | null

export function Header() {
  const { count, setOpen, favs } = useCart()
  const { t } = useI18n()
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
      <TopBar />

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
                <button onClick={() => setMenu(true)} className="grid size-11 place-items-center rounded-full hover:bg-sand xl:hidden" aria-label={t.header.menu}>
                  <Menu className="size-[22px]" />
                </button>
                <div onMouseEnter={hoverOpen} onMouseLeave={hoverClose} className="hidden lg:block">
                  <button
                    onClick={() => setPanel(panel === 'catalog' ? null : 'catalog')}
                    aria-expanded={panel === 'catalog'}
                    className={cn('flex h-11 items-center gap-2 rounded-full pl-3.5 pr-4 text-[14.5px] font-semibold transition', panel === 'catalog' ? 'bg-ink text-paper' : 'bg-sand/70 hover:bg-sand')}
                  >
                    <motion.span animate={{ rotate: panel === 'catalog' ? 45 : 0 }} transition={{ duration: 0.4, ease }}><LayoutGrid className="size-4" /></motion.span>
                    {t.header.catalog}
                  </button>
                </div>
                <nav className="ml-1 hidden items-center xl:flex">
                  {t.header.quick.map((label, qi) => (
                    <Link key={label} to={QUICK_HREFS[qi]} className="group relative whitespace-nowrap px-3 py-2 text-[14.5px] font-medium text-ink/75 transition-colors hover:text-ink">
                      {label}
                      <span className="absolute inset-x-3 bottom-1 h-px origin-left scale-x-0 bg-rose transition-transform duration-300 group-hover:scale-x-100" />
                    </Link>
                  ))}
                </nav>
              </div>

              {/* центр — логотип */}
              <div className="flex min-w-0 justify-start px-1 lg:justify-center lg:px-2">
                <Logo compact={scrolled} pulse={count} />
              </div>

              {/* справа */}
              <div className="flex items-center justify-end gap-1">
                <button
                  onClick={() => setPanel(panel === 'search' ? null : 'search')}
                  className="hidden h-11 items-center gap-2 rounded-full pl-3.5 pr-2 text-sm text-ink-soft ring-1 ring-ink/10 transition hover:ring-ink/30 xl:flex"
                >
                  <Search className="size-4" /> {t.header.findBouquet}
                  <kbd className="rounded-full bg-sand px-2 py-0.5 font-sans text-[11px] font-semibold text-ink/60">/</kbd>
                </button>
                <button onClick={() => setPanel(panel === 'search' ? null : 'search')} className="grid size-11 place-items-center rounded-full hover:bg-sand xl:hidden" aria-label={t.header.search}>
                  <Search className="size-[19px]" />
                </button>
                <button className="relative hidden size-11 place-items-center rounded-full hover:bg-sand sm:grid" aria-label={t.header.favorites}>
                  <Heart className={cn('size-[19px]', favs.size > 0 && 'fill-rose text-rose')} />
                  {favs.size > 0 && <span className="absolute right-1.5 top-1.5 grid min-w-4 place-items-center rounded-full bg-ink px-1 text-[9.5px] font-bold leading-4 text-paper">{favs.size}</span>}
                </button>
                <button
                  onClick={() => setOpen(true)}
                  className="group relative flex h-11 items-center gap-2 rounded-full bg-wine pl-3 pr-3.5 text-sm font-semibold text-paper transition hover:bg-wine-deep sm:pr-4"
                  aria-label={t.header.cartAria(count)}
                >
                  <VaseIcon count={count} />
                  <span className="hidden sm:inline">{count ? t.header.yourBouquet : t.header.cart}</span>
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

      <MobileMenu open={menu} onClose={() => setMenu(false)} />
    </>
  )
}

/* ------------------------------------------------------------------ */
/*  Каталог-витрина                                                    */
/* ------------------------------------------------------------------ */

function CatalogPanel({ onPick }: { onPick: () => void }) {
  const { t, title } = useI18n()
  const star = useMemo(() => [...products].sort((a, b) => discount(b) - discount(a))[0], [])
  return (
    <div className="grid max-h-[calc(100vh-140px)] gap-6 overflow-y-auto rounded-[32px] bg-paper p-5 shadow-[0_40px_80px_-30px_rgb(46_11_20/0.5)] ring-1 ring-ink/5 sm:p-7 lg:grid-cols-[1fr_260px_260px]">
      <div>
        <p className="eyebrow">{t.header.showcase}</p>
        <div className="mt-4 grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-5">
          {categories.map((c, i) => (
            <motion.div key={c.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 * i, duration: 0.4, ease }}>
              <Link to="/#catalog" onClick={onPick} className="group block">
                <span className="block aspect-[4/5] overflow-hidden rounded-t-full rounded-b-2xl bg-cream">
                  <img src={c.image} alt="" className="size-full object-cover transition duration-500 group-hover:scale-110" />
                </span>
                <span className="mt-2 block text-center text-[13px] font-medium group-hover:text-wine">{t.categories[c.id]}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="border-ink/10 lg:border-l lg:pl-6">
        <p className="eyebrow">{t.header.byOccasion}</p>
        <ul className="mt-3">
          {recipients.map((r) => (
            <li key={r.id}>
              <Link to="/#finder" onClick={onPick} className="group flex items-center justify-between border-b border-ink/10 py-2.5 font-display text-[22px] italic">
                {t.recipients[r.id]}
                <ArrowRight className="size-4 -translate-x-2 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
              </Link>
            </li>
          ))}
          {t.header.occasions.map((o) => (
            <li key={o}>
              <Link to="/#finder" onClick={onPick} className="group flex items-center justify-between border-b border-ink/10 py-2.5 font-display text-[22px] italic">
                {o}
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
          <span className="absolute left-4 top-4 rounded-full bg-rose px-3 py-1 text-xs font-bold text-paper">−{discount(star)}% · {t.header.findOfDay}</span>
          <span className="absolute inset-x-4 bottom-4 text-paper">
            <span className="block text-[12px] opacity-75">{t.categories[star.category]}</span>
            <span className="mt-0.5 block font-display text-2xl leading-tight">{title(star)}</span>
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

function SearchPanel({ onClose }: { onClose: () => void }) {
  const { t, title } = useI18n()
  const [q, setQ] = useState('')
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => { input.current?.focus() }, [])

  const results = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return []
    const stem = s.length > 4 ? s.slice(0, -1) : s
    return products.filter((p) => [p.title, title(p), t.categories[p.category]].some((x) => x.toLowerCase().includes(stem))).slice(0, 6)
  }, [q, t, title])

  return (
    <div className="overflow-hidden rounded-[32px] bg-paper shadow-[0_40px_80px_-30px_rgb(46_11_20/0.5)] ring-1 ring-ink/5">
      <div className="flex items-center gap-3 border-b border-ink/10 px-5 sm:px-7">
        <Search className="size-5 shrink-0 text-wine" />
        <input
          ref={input}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t.header.searchPlaceholder}
          className="h-16 min-w-0 flex-1 bg-transparent font-display text-2xl italic outline-none placeholder:text-ink/30 sm:text-3xl"
        />
        <button onClick={onClose} className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-sand" aria-label={t.header.searchClose}><X className="size-5" /></button>
      </div>
      <div className="max-h-[60vh] overflow-y-auto p-5 sm:p-7">
        {!q.trim() ? (
          <div>
            <p className="eyebrow">{t.header.oftenSearched}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {t.header.hints.map((h) => <button key={h} onClick={() => setQ(h)} className="chip">{h}</button>)}
            </div>
          </div>
        ) : results.length ? (
          <ul className="grid gap-2 sm:grid-cols-2">
            {results.map((p) => (
              <li key={p.id}>
                <Link to={`/product/${p.id}`} onClick={onClose} className="flex items-center gap-4 rounded-2xl p-2 transition hover:bg-cream">
                  <img src={p.image} alt="" className="size-16 shrink-0 rounded-xl object-cover" />
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{title(p)}</span>
                    <span className="text-sm text-ink-soft">{t.categories[p.category]} · <b className="text-ink">{tenge(p.price)}</b></span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-ink-soft">{t.header.notFound(q)}</p>
            <a href={contacts.wa} target="_blank" rel="noreferrer" className="btn shrink-0 bg-wa py-2.5 text-white"><WhatsAppIcon /> {t.header.askFlorist}</a>
          </div>
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Мобильное меню                                                     */
/* ------------------------------------------------------------------ */

const MENU_LINKS: [string, MenuKind][] = [
  ['/#catalog', 'hits'],
  ['/#catalog', 'rose'],
  ['/#catalog', 'peony'],
  ['/#catalog', 'strawberry'],
  ['/#combo', 'combo'],
  ['/#finder', 'finder'],
]

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useI18n()

  // пока меню открыто, страница под ним не прокручивается
  useEffect(() => {
    if (!open) return
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = 'hidden'
    return () => { html.style.overflow = prev }
  }, [open])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="grain fixed inset-0 z-50 flex flex-col overflow-y-auto overflow-x-hidden overscroll-contain bg-wine-deep text-paper xl:hidden"
          initial={{ clipPath: 'circle(0% at 32px 80px)' }}
          animate={{ clipPath: 'circle(150% at 32px 80px)' }}
          exit={{ clipPath: 'circle(0% at 32px 80px)' }}
          transition={{ duration: 0.6, ease }}
        >
          <div className="flex items-center justify-between px-5 pt-5">
            <Logo light />
            <button onClick={onClose} className="grid size-11 place-items-center rounded-full ring-1 ring-paper/25" aria-label={t.common.close}><X className="size-5" /></button>
          </div>
          <div className="mt-6 flex items-center justify-between gap-3 px-5">
            <p className="text-sm opacity-70">{t.header.mobileLead}</p>
            <LangSwitch id="menu" className="shrink-0" />
          </div>
          <nav className="mt-4 px-5">
            {MENU_LINKS.map(([href, kind], i) => (
              <motion.div key={kind} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.05, duration: 0.5, ease }}>
                <Link to={href} onClick={onClose} className="group flex items-center gap-4 border-b border-paper/15 py-3 font-display text-[34px] italic leading-none">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-paper/[0.07] text-gold ring-1 ring-paper/10 transition group-active:scale-90">
                    <MenuGlyph kind={kind} delay={0.35 + i * 0.08} className="size-6" />
                  </span>
                  {t.header.mobileLinks[i]}
                </Link>
              </motion.div>
            ))}
          </nav>
          {/* «Клумба»: категории вырастают из земли, без горизонтальной прокрутки */}
          <div className="mt-7 px-5">
            <p className="eyebrow !text-paper/45">{t.header.showcase}</p>
            {[categories.slice(0, 4), categories.slice(4, 8)].map((row, r) => (
              <div key={r} className="@container relative mt-4 grid grid-cols-4 gap-2.5">
                {row.map((c, k) => {
                  const i = r * 4 + k
                  return (
                    <Link key={c.id} to="/#catalog" onClick={onClose} className="group relative z-10 min-w-0 text-center">
                      <motion.span
                        className="block origin-bottom"
                        initial={{ scaleY: 0, scaleX: 0.6, opacity: 0 }}
                        animate={{ scaleY: 1, scaleX: 1, opacity: 1 }}
                        transition={{ delay: 0.55 + i * 0.06, type: 'spring', stiffness: 260, damping: 18 }}
                      >
                        <span className="block aspect-[4/5] overflow-hidden rounded-t-full rounded-b-md bg-paper ring-1 ring-paper/10 transition group-active:scale-95">
                          <img src={c.image} alt="" className="size-full object-cover" />
                        </span>
                      </motion.span>
                      <motion.span
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.8 + i * 0.06, duration: 0.4 }}
                        className="mt-2 line-clamp-2 block text-[10.5px] font-medium leading-tight text-paper/80"
                      >
                        {t.categories[c.id]}
                      </motion.span>
                    </Link>
                  )
                })}
                {/* линия земли: ровно под основанием арок (ширина колонки × 5/4) */}
                <motion.span
                  aria-hidden
                  className="pointer-events-none absolute -inset-x-2 z-20 h-px origin-left"
                  style={{
                    top: 'calc((100cqw - 1.875rem) / 4 * 1.25)',
                    background: 'linear-gradient(90deg, transparent, rgb(201 164 106 / .7) 12%, rgb(201 164 106 / .7) 88%, transparent)',
                  }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.45 + r * 0.1, duration: 0.6, ease }}
                />
              </div>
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
