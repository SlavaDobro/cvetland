import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, CreditCard, Globe2, MapPin, Zap } from 'lucide-react'
import { getProduct, waLink } from '../data/catalog'
import { WhatsAppIcon } from './Icons'
import { cn, tenge } from '../lib/utils'

const ease = [0.22, 1, 0.36, 1] as const

/* Города доставки — список из выбора города на cvetland.kz */
const CITIES = [
  { id: 'astana', name: 'Астана', lat: 51.17, lon: 71.45 },
  { id: 'almaty', name: 'Алматы', lat: 43.24, lon: 76.89 },
  { id: 'shymkent', name: 'Шымкент', lat: 42.32, lon: 69.59 },
  { id: 'karaganda', name: 'Караганда', lat: 49.8, lon: 73.1 },
  { id: 'aktobe', name: 'Актобе', lat: 50.28, lon: 57.17 },
  { id: 'aktau', name: 'Актау', lat: 43.65, lon: 51.17 },
  { id: 'atyrau', name: 'Атырау', lat: 47.1, lon: 51.92 },
  { id: 'oral', name: 'Уральск', lat: 51.23, lon: 51.37 },
  { id: 'pavlodar', name: 'Павлодар', lat: 52.29, lon: 76.97 },
  { id: 'semey', name: 'Семей', lat: 50.41, lon: 80.25 },
  { id: 'kostanay', name: 'Костанай', lat: 53.21, lon: 63.63 },
  { id: 'petropavlovsk', name: 'Петропавловск', lat: 54.87, lon: 69.15 },
  { id: 'kokshetau', name: 'Кокшетау', lat: 53.28, lon: 69.38 },
  { id: 'taraz', name: 'Тараз', lat: 42.9, lon: 71.37 },
  { id: 'kyzylorda', name: 'Кызылорда', lat: 44.85, lon: 65.51 },
  { id: 'turkestan', name: 'Туркестан', lat: 43.3, lon: 68.25 },
  { id: 'taldykorgan', name: 'Талдыкорган', lat: 45.02, lon: 78.37 },
  { id: 'temirtau', name: 'Темиртау', lat: 50.06, lon: 72.96 },
  { id: 'ekibastuz', name: 'Экибастуз', lat: 51.72, lon: 75.32 },
  { id: 'balkhash', name: 'Балхаш', lat: 46.85, lon: 74.98 },
  { id: 'zheskazgan', name: 'Жезказган', lat: 47.78, lon: 67.71 },
  { id: 'rudniy', name: 'Рудный', lat: 52.97, lon: 63.12 },
  { id: 'lisakovsk', name: 'Лисаковск', lat: 52.54, lon: 62.49 },
  { id: 'ridder', name: 'Риддер', lat: 50.34, lon: 83.51 },
  { id: 'stepnogorsk', name: 'Степногорск', lat: 52.35, lon: 71.88 },
  { id: 'shchuchinsk', name: 'Щучинск', lat: 52.94, lon: 70.19 },
] as const

const LABELED = new Set(['astana', 'almaty', 'shymkent', 'karaganda', 'aktau', 'aktobe', 'kostanay', 'semey', 'oral', 'pavlodar'])

// проекция широты/долготы в координаты viewBox 0 0 160 100
const px = (lon: number) => 8 + ((lon - 50) / 34.5) * 144
const py = (lat: number) => 6 + ((55.5 - lat) / 13.6) * 86

/* Откуда платит покупатель. Курсы — ориентировочные, для макета */
const ORIGINS = [
  { id: 'kz', label: 'Из Казахстана', cur: 'KZT', x: 80, y: 50 },
  { id: 'ru', label: 'Из России', cur: 'RUB', x: 12, y: -6 },
  { id: 'world', label: 'Из другой страны', cur: 'USD', x: 148, y: -6 },
] as const
const RATE = { KZT: 1, RUB: 6.4, USD: 515 } as const

const money = (kzt: number, cur: keyof typeof RATE) =>
  cur === 'KZT' ? tenge(kzt) : cur === 'RUB' ? `${Math.round(kzt / RATE.RUB).toLocaleString('ru-RU').replace(/ /g, ' ')} ₽` : `$${Math.round(kzt / RATE.USD)}`

export function DeliveryMap() {
  const product = getProduct('buket-iz-9-roz-s-evkaliptom-mame')!
  const [cityId, setCityId] = useState<string>('almaty')
  const [originId, setOriginId] = useState<(typeof ORIGINS)[number]['id']>('ru')
  const city = CITIES.find((c) => c.id === cityId)!
  const origin = ORIGINS.find((o) => o.id === originId)!

  const cx = px(city.lon), cy = py(city.lat)
  // для «Из Казахстана» дуга идёт из Астаны
  const ox = origin.id === 'kz' ? px(71.45) : origin.x
  const oy = origin.id === 'kz' ? py(51.17) : origin.y
  const arc = useMemo(() => {
    const mx = (ox + cx) / 2, my = Math.max(Math.min(oy, cy) - 18, -12)
    return `M${ox} ${oy} Q${mx} ${my} ${cx} ${cy}`
  }, [ox, oy, cx, cy])
  const sameCity = origin.id === 'kz' && city.id === 'astana'

  const waText = `Здравствуйте! Хочу заказать «${product.title}». Город доставки: ${city.name}. Оплата в ${origin.cur}.`

  return (
    <section className="grain relative mt-28 overflow-hidden bg-wine-deep py-20 text-paper sm:py-28">
      <div className="container-x">
        <div className="max-w-3xl">
          <p className="eyebrow !text-paper/50">Доставка по Казахстану</p>
          <h2 className="h-display mt-3 text-5xl sm:text-7xl">Цветы туда, <em className="text-blush">где вас ждут</em></h2>
          <p className="mt-5 max-w-xl text-paper/65">
            Живёте в другом городе или за границей? Оплатите в тенге, рублях или долларах — букет вручат в любом из {CITIES.length} городов Казахстана.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* ===== Карта-созвездие ===== */}
          <div className="relative overflow-hidden rounded-[32px] bg-paper/[0.04] ring-1 ring-paper/10 lg:col-span-7">
            <svg viewBox="0 -14 160 120" className="block w-full" role="img" aria-label="Карта городов доставки">
              <defs>
                <pattern id="dots" width="4" height="4" patternUnits="userSpaceOnUse">
                  <circle cx="2" cy="2" r=".25" fill="#fbf8f3" opacity=".12" />
                </pattern>
                <radialGradient id="glow">
                  <stop offset="0" stopColor="#c9a46a" stopOpacity=".55" />
                  <stop offset="1" stopColor="#c9a46a" stopOpacity="0" />
                </radialGradient>
              </defs>
              <rect x="0" y="-14" width="160" height="120" fill="url(#dots)" />

              {/* тонкие связи между соседними городами — «созвездие» */}
              {CITIES.map((c, i) =>
                CITIES.slice(i + 1)
                  .filter((d) => Math.hypot(px(c.lon) - px(d.lon), py(c.lat) - py(d.lat)) < 20)
                  .map((d) => (
                    <line key={c.id + d.id} x1={px(c.lon)} y1={py(c.lat)} x2={px(d.lon)} y2={py(d.lat)} stroke="#fbf8f3" strokeOpacity=".09" strokeWidth=".3" />
                  )),
              )}

              {/* точка отправителя за пределами карты */}
              {origin.id !== 'kz' && (
                <g>
                  <circle cx={ox} cy={oy} r="2.2" fill="none" stroke="#c9a46a" strokeWidth=".4" strokeDasharray="1 1" />
                  <text x={ox} y={oy + (origin.id === 'ru' ? 0 : 0)} dx={origin.id === 'ru' ? 4 : -4} dy="1" textAnchor={origin.id === 'ru' ? 'start' : 'end'} fontSize="3.2" fill="#c9a46a">
                    {origin.id === 'ru' ? 'вы в России' : 'вы за границей'}
                  </text>
                </g>
              )}

              {/* дуга доставки */}
              {!sameCity && (
                <motion.path
                  key={arc}
                  d={arc}
                  fill="none"
                  stroke="#c9a46a"
                  strokeWidth=".6"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.1, ease }}
                />
              )}

              {/* города */}
              {CITIES.map((c) => {
                const x = px(c.lon), y = py(c.lat)
                const active = c.id === cityId
                return (
                  <g key={c.id} onClick={() => setCityId(c.id)} className="cursor-pointer">
                    <title>{c.name}</title>
                    <circle cx={x} cy={y} r="4" fill="transparent" />
                    {active && <circle cx={x} cy={y} r="7" fill="url(#glow)" />}
                    <circle cx={x} cy={y} r={active ? 1.5 : c.id === 'astana' ? 1.15 : 0.75} fill={active ? '#c9a46a' : '#fbf8f3'} fillOpacity={active ? 1 : 0.7} className="transition-all" />
                    {(LABELED.has(c.id) || active) && (
                      <text x={x} y={active ? y - 5.2 : y - 2.6} textAnchor="middle" fontSize={active ? 3.6 : 2.7} fill={active ? '#c9a46a' : '#fbf8f3'} fillOpacity={active ? 1 : 0.45} fontWeight={active ? 600 : 400}>
                        {c.name}
                      </text>
                    )}
                  </g>
                )
              })}

              {/* цветок, прилетевший в город */}
              <AnimatePresence mode="wait">
                <motion.g key={city.id + origin.id} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: sameCity ? 0 : 0.95, type: 'spring', stiffness: 380, damping: 14 }} style={{ originX: `${cx}px`, originY: `${cy}px` }}>
                  {[0, 72, 144, 216, 288].map((a) => (
                    <ellipse key={a} cx={cx} cy={cy - 2.3} rx="1" ry="1.7" fill="#d3264b" transform={`rotate(${a} ${cx} ${cy})`} />
                  ))}
                  <circle cx={cx} cy={cy} r=".9" fill="#c9a46a" />
                </motion.g>
              </AnimatePresence>
            </svg>
            <p className="absolute bottom-4 left-5 text-xs text-paper/40">Нажмите на город</p>
          </div>

          {/* ===== Панель заказа ===== */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            <div>
              <p className="eyebrow !text-paper/50">Откуда вы платите</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {ORIGINS.map((o) => (
                  <button
                    key={o.id}
                    onClick={() => setOriginId(o.id)}
                    className={cn('inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ring-1 transition', originId === o.id ? 'bg-paper text-ink ring-paper' : 'ring-paper/20 hover:ring-paper/50')}
                  >
                    {o.label} <span className={cn('text-xs', originId === o.id ? 'text-ink-soft' : 'text-paper/50')}>{o.cur}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="eyebrow !text-paper/50">Куда доставить</p>
              <label className="relative mt-3 flex items-center rounded-2xl ring-1 ring-paper/20 focus-within:ring-paper/50">
                <MapPin className="pointer-events-none absolute left-4 size-4 text-gold" />
                <select value={cityId} onChange={(e) => setCityId(e.target.value)} className="w-full appearance-none bg-transparent py-3.5 pl-11 pr-10 font-display text-2xl italic text-paper outline-none" aria-label="Город доставки">
                  {[...CITIES].sort((a, b) => a.name.localeCompare(b.name, 'ru')).map((c) => (
                    <option key={c.id} value={c.id} className="bg-wine-deep font-sans text-base not-italic">{c.name}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-4 size-4 opacity-60" />
              </label>
            </div>

            {/* карточка-итог */}
            <div className="rounded-[28px] bg-paper p-4 text-ink sm:p-5">
              <div className="flex gap-4">
                <Link to={`/product/${product.id}`} className="size-24 shrink-0 overflow-hidden rounded-2xl bg-sand sm:size-28">
                  <img src={product.image} alt={product.title} className="size-full object-cover" />
                </Link>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-ink-soft">Хит · пример заказа</p>
                  <Link to={`/product/${product.id}`} className="mt-0.5 block font-display text-2xl leading-tight hover:text-wine">{product.title}</Link>
                  <AnimatePresence mode="wait">
                    <motion.p key={origin.cur} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} transition={{ duration: 0.25 }} className="mt-2 text-2xl font-bold">
                      {money(product.price, origin.cur)}
                      {origin.cur !== 'KZT' && <span className="ml-2 text-xs font-normal text-ink-soft">≈ {tenge(product.price)}</span>}
                    </motion.p>
                  </AnimatePresence>
                </div>
              </div>
              <p className="mt-4 flex items-center gap-2 rounded-xl bg-cream px-3 py-2.5 text-sm">
                <Zap className="size-4 shrink-0 text-rose" />
                <span><b>{city.name}</b>: доставка от 1 часа, круглосуточно</span>
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <a href={waLink(waText)} target="_blank" rel="noreferrer" className="btn bg-wa px-3 text-[14px] text-white hover:brightness-110"><WhatsAppIcon /> Купить сейчас</a>
                <button className="btn-ghost px-3 text-[14px]">Оплата в 1 клик</button>
              </div>
            </div>
          </div>
        </div>

        {/* факты с оригинального сайта */}
        <div className="mt-10 grid gap-px overflow-hidden rounded-[24px] bg-paper/10 sm:grid-cols-3">
          {[
            [MapPin, `${CITIES.length} городов`, 'от Актау до Риддера'],
            [Globe2, 'KZT · RUB · USD', 'международные платежи'],
            [CreditCard, 'В один клик', 'оплата картой онлайн'],
          ].map(([I, big, small]) => {
            const Icon = I as typeof MapPin
            return (
              <div key={big as string} className="flex items-center gap-4 bg-wine-deep/90 p-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-paper/[0.07] text-gold ring-1 ring-paper/10"><Icon className="size-5" /></span>
                <span>
                  <span className="block font-display text-2xl leading-none">{big as string}</span>
                  <span className="mt-1 block text-[13px] text-paper/55">{small as string}</span>
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
