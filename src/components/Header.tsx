import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, Heart, MapPin, Menu, Phone, Search, ShoppingBag, X } from 'lucide-react'
import { BloomMark, InstagramIcon, TelegramIcon, WhatsAppIcon } from './Icons'
import { contacts } from '../data/catalog'
import { useCart } from '../lib/cart'
import { cn, fmtTime, useNow } from '../lib/utils'

const nav = [
  ['Хиты', '/#catalog'],
  ['Розы', '/#catalog'],
  ['Пионы', '/#catalog'],
  ['Клубника в шоколаде', '/#catalog'],
  ['Комбо', '/#combo'],
  ['Корзины', '/#catalog'],
  ['Повод', '/#finder'],
] as const

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label="Цветландия — на главную">
      <BloomMark className={cn('size-8 transition-transform duration-700 group-hover:rotate-45', light ? 'text-blush' : 'text-wine')} />
      <span className="leading-none">
        <span className={cn('block font-display text-[24px] font-semibold italic tracking-tight sm:text-[27px]', light ? 'text-paper' : 'text-ink')}>Цветландия</span>
        <span className={cn('mt-0.5 block whitespace-nowrap text-[8.5px] font-semibold uppercase tracking-[0.2em] sm:text-[9.5px]', light ? 'text-paper/60' : 'text-ink-soft')}>цветы · Астана · 24/7</span>
      </span>
    </Link>
  )
}

const offers = ['Фото букета — до отправки', 'Открытка в подарок к каждому заказу', 'Доставка по Астане от 90 минут', 'Оплата Kaspi, картой и в 1 клик']

export function Header() {
  const { count, setOpen, favs } = useCart()
  const now = useNow()
  const [scrolled, setScrolled] = useState(false)
  const [menu, setMenu] = useState(false)
  const [offer, setOffer] = useState(0)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    const t = setInterval(() => setOffer((o) => (o + 1) % offers.length), 3800)
    return () => clearInterval(t)
  }, [])

  return (
    <>
      {/* служебная полоса */}
      <div className="bg-wine-deep text-[12.5px] text-paper/85">
        <div className="container-x flex h-9 items-center justify-between gap-4">
          <div className="flex items-center gap-2 whitespace-nowrap">
            <span className="size-2 animate-pulse-dot rounded-full bg-sage" />
            <span>Флористы на смене · <b className="font-semibold text-paper">{fmtTime(now)}</b> в Астане</span>
          </div>
          <div className="relative hidden h-full flex-1 items-center justify-center overflow-hidden md:flex">
            <AnimatePresence mode="wait">
              <motion.span
                key={offer}
                initial={{ y: 14, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -14, opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="absolute"
              >
                ✦ {offers[offer]}
              </motion.span>
            </AnimatePresence>
          </div>
          <div className="flex items-center gap-4">
            <a href={contacts.phoneHref} className="hidden items-center gap-1.5 hover:text-paper sm:flex">
              <Phone className="size-3.5" /> {contacts.phone}
            </a>
            <div className="flex items-center gap-3">
              <a href={contacts.wa} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="hover:text-paper"><WhatsAppIcon /></a>
              <a href={contacts.tg} target="_blank" rel="noreferrer" aria-label="Telegram" className="hover:text-paper"><TelegramIcon /></a>
              <a href={contacts.ig} target="_blank" rel="noreferrer" aria-label="Instagram" className="hover:text-paper"><InstagramIcon /></a>
            </div>
          </div>
        </div>
      </div>

      <header className={cn('sticky top-0 z-40 transition-all duration-300', scrolled ? 'bg-cream/85 shadow-[0_1px_0_rgb(36_20_24/0.08)] backdrop-blur-xl' : 'bg-cream')}>
        <div className={cn('container-x flex items-center gap-6 transition-all', scrolled ? 'h-16' : 'h-20')}>
          <button className="-ml-1 p-1 xl:hidden" onClick={() => setMenu(true)} aria-label="Меню"><Menu className="size-6" /></button>
          <Logo />

          <nav className="ml-4 hidden items-center gap-0.5 xl:flex">
            {nav.map(([label, href]) => (
              <Link key={label} to={href} className="whitespace-nowrap rounded-full px-3 py-2 text-[14.5px] font-medium text-ink/80 transition-colors hover:bg-sand hover:text-ink">
                {label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <button className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium hover:bg-sand 2xl:flex">
              <MapPin className="size-4 text-rose" /> Астана <ChevronDown className="size-3.5 opacity-60" />
            </button>
            <button className="grid size-10 place-items-center rounded-full hover:bg-sand" aria-label="Поиск"><Search className="size-[19px]" /></button>
            <button className="relative hidden size-10 place-items-center rounded-full hover:bg-sand sm:grid" aria-label="Избранное">
              <Heart className="size-[19px]" />
              {favs.size > 0 && <span className="absolute right-1 top-1 size-2 rounded-full bg-rose" />}
            </button>
            <button
              onClick={() => setOpen(true)}
              className="relative flex h-10 items-center gap-2 rounded-full bg-ink pl-3.5 pr-4 text-sm font-semibold text-paper transition hover:bg-wine"
            >
              <ShoppingBag className="size-[18px]" />
              <span className="hidden sm:inline">Корзина</span>
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.4 }}
                    animate={{ scale: 1 }}
                    className="grid min-w-5 place-items-center rounded-full bg-rose px-1.5 text-[11px] leading-5"
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
      </header>

      {/* мобильное меню */}
      <AnimatePresence>
        {menu && (
          <motion.div className="fixed inset-0 z-50 xl:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-ink/40" onClick={() => setMenu(false)} />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-cream p-6"
            >
              <div className="flex items-center justify-between">
                <Logo />
                <button onClick={() => setMenu(false)} aria-label="Закрыть"><X className="size-6" /></button>
              </div>
              <nav className="mt-10 flex flex-col">
                {nav.map(([label, href]) => (
                  <NavLink key={label} to={href} onClick={() => setMenu(false)} className="border-b border-ink/10 py-4 font-display text-3xl italic">
                    {label}
                  </NavLink>
                ))}
              </nav>
              <div className="mt-auto space-y-3 text-sm">
                <a href={contacts.phoneHref} className="flex items-center gap-2 font-semibold"><Phone className="size-4" /> {contacts.phone}</a>
                <a href={contacts.wa} className="btn w-full bg-wa text-white"><WhatsAppIcon /> Написать в WhatsApp</a>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
