import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { products, type Product } from '../data/catalog'
import { cn, tenge } from '../lib/utils'

const ease = [0.22, 1, 0.36, 1] as const
const CYCLE_MS = 7000

/* ------------------------------------------------------------------ */
/*  Символика цветов (общепринятые значения во флористике)            */
/* ------------------------------------------------------------------ */

type Flower = {
  id: 'rose' | 'peony' | 'hydrangea' | 'chrysanthemum' | 'eucalyptus'
  name: string
  says: string
  text: string
  fits: string[]
  match: (p: Product) => boolean
}

const FLOWERS: Flower[] = [
  {
    id: 'rose',
    name: 'Роза',
    says: 'Люблю',
    text: 'Самое прямое признание. Красная — о страсти, розовая — о нежности, белая — о чистых намерениях.',
    fits: ['любимой', 'на годовщину', 'без повода'],
    match: (p) => p.category === 'rose',
  },
  {
    id: 'peony',
    name: 'Пион',
    says: 'Счастья и благополучия',
    text: 'Символ процветания и счастливого дома. Пышные бутоны раскрываются день за днём — как пожелание, которое сбывается.',
    fits: ['на свадьбу', 'на юбилей', 'маме'],
    match: (p) => /пион/i.test(p.title),
  },
  {
    id: 'hydrangea',
    name: 'Гортензия',
    says: 'Спасибо от сердца',
    text: 'Цветок искренней благодарности. Объёмные соцветия говорят «ты много для меня сделал» без лишних слов.',
    fits: ['маме', 'учителю', 'коллеге'],
    match: (p) => /гортенз/i.test(p.title),
  },
  {
    id: 'chrysanthemum',
    name: 'Хризантема',
    says: 'Долгих лет',
    text: 'На Востоке — символ долголетия и уважения. Стойкая, солнечная, долго радует в вазе.',
    fits: ['старшим', 'руководителю', 'на юбилей'],
    match: (p) => p.category === 'basket' || /элита|cheap/i.test(p.title),
  },
  {
    id: 'eucalyptus',
    name: 'Эвкалипт',
    says: 'Свежего взгляда',
    text: 'Не цветок, а душа букета: серебристая зелень добавляет воздуха и считается оберегом.',
    fits: ['в любой букет', 'себе', 'для дома'],
    match: (p) => /эвкалипт|маме/i.test(p.title),
  },
]

/* ------------------------------------------------------------------ */
/*  Иллюстрации — прорисовываются линией                               */
/* ------------------------------------------------------------------ */

function Draw({ d, i, w = 1.4, fill }: { d: string; i: number; w?: number; fill?: string }) {
  return (
    <motion.path
      d={d}
      fill={fill ?? 'none'}
      stroke="currentColor"
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{ pathLength: { delay: i * 0.08, duration: 1.1, ease }, opacity: { delay: i * 0.08, duration: 0.01 } }}
    />
  )
}

const stem = (top: number) => `M60 148C58 128 62 ${top + 20} 60 ${top}`
const leafL = (y: number, s = 1) => `M60 ${y}C${60 - 16 * s} ${y - 4} ${60 - 26 * s} ${y - 16} ${60 - 24 * s} ${y - 26}C${60 - 10 * s} ${y - 24} ${58} ${y - 12} 60 ${y}Z`
const leafR = (y: number, s = 1) => `M60 ${y}C${60 + 14 * s} ${y - 4} ${60 + 24 * s} ${y - 14} ${60 + 24 * s} ${y - 24}C${60 + 10 * s} ${y - 22} ${62} ${y - 12} 60 ${y}Z`
const floret = (x: number, y: number, r = 5.5) =>
  `M${x} ${y - r}C${x + r * 0.7} ${y - r * 0.6} ${x + r * 0.7} ${y + r * 0.6} ${x} ${y + r}C${x - r * 0.7} ${y + r * 0.6} ${x - r * 0.7} ${y - r * 0.6} ${x} ${y - r}ZM${x - r} ${y}C${x - r * 0.6} ${y - r * 0.7} ${x + r * 0.6} ${y - r * 0.7} ${x + r} ${y}C${x + r * 0.6} ${y + r * 0.7} ${x - r * 0.6} ${y + r * 0.7} ${x - r} ${y}Z`

function Illustration({ id }: { id: Flower['id'] }) {
  let body: ReactNode
  if (id === 'rose') {
    body = (
      <>
        <Draw i={0} d={stem(80)} />
        <Draw i={1} d={leafL(122)} />
        <Draw i={2} d={leafR(104)} />
        <Draw i={3} d="M38 50C38 70 48 80 60 80C72 80 82 70 82 50" />
        <Draw i={4} d="M38 50C33 38 42 28 53 31M82 50C87 38 78 28 67 31M53 31C56 25 64 25 67 31" />
        <Draw i={5} d="M60 38C71 38 75 49 67 56C59 63 49 55 53 47C56 41 64 43 63 49" />
        <Draw i={6} d="M44 62C48 70 56 73 63 71M76 60C74 66 70 70 66 71" w={1.1} />
        <Draw i={7} d="M50 78L44 87M70 78L76 87" w={1.1} />
      </>
    )
  } else if (id === 'peony') {
    body = (
      <>
        <Draw i={0} d={stem(90)} />
        <Draw i={1} d={leafL(128, 1.1)} />
        <Draw i={2} d={leafR(114, 1.1)} />
        <Draw i={3} d="M26 60C26 80 41 91 60 91C79 91 94 80 94 60" />
        <Draw i={4} d="M26 60C21 47 30 37 41 41C43 28 54 24 60 29C66 24 77 28 79 41C90 37 99 47 94 60" />
        <Draw i={5} d="M38 64C40 51 49 46 55 51C57 42 65 42 67 51C73 46 82 52 81 64" />
        <Draw i={6} d="M46 74C51 64 69 64 74 74M53 60C56 55 64 55 67 60" />
        <Draw i={7} d="M33 78C40 84 50 87 60 87M87 78C80 84 70 87 60 87" w={1.1} />
      </>
    )
  } else if (id === 'hydrangea') {
    const pts = [[60, 30], [46, 36], [74, 36], [36, 50], [52, 46], [68, 46], [84, 50], [42, 64], [58, 60], [74, 62], [50, 76], [68, 76]]
    body = (
      <>
        <Draw i={0} d={stem(84)} />
        <Draw i={1} d={leafL(124, 1.2)} />
        <Draw i={2} d={leafR(110, 1.2)} />
        {pts.map(([x, y], k) => <Draw key={k} i={2.5 + k * 0.35} d={floret(x, y)} w={1.15} />)}
      </>
    )
  } else if (id === 'chrysanthemum') {
    body = (
      <>
        <Draw i={0} d={stem(78)} />
        <Draw i={1} d="M60 124C48 122 40 114 36 104L42 106L40 98L48 102L48 94C54 102 58 112 60 124Z" />
        <Draw i={2} d="M60 108C72 106 80 98 84 88L78 90L80 82L72 86L72 78C66 86 62 96 60 108Z" />
        {Array.from({ length: 20 }).map((_, k) => {
          const a = (k / 20) * Math.PI * 2
          const x2 = 60 + Math.cos(a) * 30, y2 = 52 + Math.sin(a) * 26
          const x1 = 60 + Math.cos(a) * 9, y1 = 52 + Math.sin(a) * 8
          const nx = Math.cos(a + Math.PI / 2) * 3.2, ny = Math.sin(a + Math.PI / 2) * 3.2
          return <Draw key={k} i={2.5 + k * 0.12} w={1.1} d={`M${x1} ${y1}Q${(x1 + x2) / 2 + nx} ${(y1 + y2) / 2 + ny} ${x2} ${y2}Q${(x1 + x2) / 2 - nx} ${(y1 + y2) / 2 - ny} ${x1} ${y1}`} />
        })}
        <Draw i={5.5} d="M60 44a8 8 0 1 0 .01 0Z" />
      </>
    )
  } else {
    const leaves = [[52, 128, -1], [66, 112, 1], [51, 96, -1], [67, 80, 1], [53, 64, -1], [65, 48, 1], [56, 32, -1], [62, 20, 1]]
    body = (
      <>
        <Draw i={0} d="M60 148C55 118 66 84 58 50C56 38 59 26 62 14" />
        {leaves.map(([x, y, s], k) => {
          const r = 11 - k * 0.85
          const cx = x + s * r * 0.9, cy = y - r * 0.35
          return (
            <Draw
              key={k}
              i={1 + k * 0.4}
              w={1.2}
              d={`M${cx} ${cy - r}a${r} ${r} 0 1 0 .01 0ZM${x} ${y}Q${(x + cx) / 2} ${cy + 1} ${cx + s * r * 0.55} ${cy - r * 0.25}`}
            />
          )
        })}
      </>
    )
  }
  return (
    <svg viewBox="14 10 92 140" className="h-full w-full text-gold" aria-hidden>
      {body}
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/*  Блок                                                               */
/* ------------------------------------------------------------------ */

export function FlowerLanguage() {
  const [idx, setIdx] = useState(0)
  const [auto, setAuto] = useState(true)
  const flower = FLOWERS[idx]

  useEffect(() => {
    if (!auto) return
    const t = setTimeout(() => setIdx((i) => (i + 1) % FLOWERS.length), CYCLE_MS)
    return () => clearTimeout(t)
  }, [idx, auto])

  const picks = useMemo(() => {
    const m = products.filter(flower.match)
    return (m.length >= 3 ? m : [...m, ...products.filter((p) => p.hit && !m.includes(p))]).slice(0, 3)
  }, [flower])

  const choose = (i: number) => { setAuto(false); setIdx(i) }

  return (
    <section className="grain relative mt-28 overflow-hidden bg-wine-deep py-20 text-paper sm:py-28" onMouseEnter={() => setAuto(false)}>
      <div className="container-x grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
        {/* слева: заголовок и словарь */}
        <div className="min-w-0 lg:col-span-5">
          <p className="eyebrow !text-paper/50">Язык цветов</p>
          <h2 className="h-display mt-3 text-5xl sm:text-7xl">Что скажет <em className="text-blush">ваш букет?</em></h2>
          <p className="mt-5 max-w-md text-paper/65">У каждого цветка своё значение. Выберите, что хотите сказать, — и мы покажем букеты, которые скажут это за вас.</p>

          <div className="no-scrollbar -mx-4 mt-10 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:block lg:space-y-0 lg:overflow-visible lg:px-0">
            {FLOWERS.map((f, i) => {
              const on = i === idx
              return (
                <button
                  key={f.id}
                  onClick={() => choose(i)}
                  className={cn(
                    'group relative shrink-0 text-left transition',
                    'rounded-full px-4 py-2 ring-1 lg:flex lg:w-full lg:items-baseline lg:justify-between lg:rounded-none lg:border-b lg:border-paper/12 lg:px-0 lg:py-4 lg:ring-0',
                    on ? 'bg-paper text-ink ring-paper lg:bg-transparent lg:text-paper' : 'ring-paper/20 text-paper/55 hover:text-paper',
                  )}
                >
                  <span className={cn('font-display italic leading-none transition-all lg:text-[40px]', on ? 'text-lg lg:translate-x-3 lg:text-gold' : 'text-lg')}>{f.name}</span>
                  <span className={cn('hidden text-sm transition lg:block', on ? 'text-paper' : 'text-paper/35 group-hover:text-paper/60')}>«{f.says}»</span>
                  {on && (
                    <span className="absolute inset-x-0 bottom-[-1px] hidden h-px overflow-hidden lg:block">
                      <motion.span
                        key={`${f.id}-${auto}`}
                        className="block h-full origin-left bg-gold"
                        initial={{ scaleX: auto ? 0 : 1 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: auto ? CYCLE_MS / 1000 : 0, ease: 'linear' }}
                      />
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* справа: иллюстрация, значение, букеты */}
        <div className="min-w-0 lg:col-span-7">
          <div className="relative overflow-hidden rounded-[36px] bg-paper/[0.04] p-6 ring-1 ring-paper/10 sm:p-10">
            <AnimatePresence mode="wait">
              <motion.div key={flower.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.2 } }} className="grid items-center gap-8 sm:grid-cols-[200px_1fr] sm:gap-10">
                <div className="mx-auto h-[220px] w-[176px] sm:h-[260px] sm:w-[200px]">
                  <Illustration id={flower.id} />
                </div>
                <div>
                  <p className="text-sm text-paper/50">{flower.name} говорит</p>
                  <motion.p initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15, duration: 0.6, ease }} className="h-display mt-2 text-[42px] italic text-blush sm:text-[52px]">
                    «{flower.says}»
                  </motion.p>
                  <motion.p initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.25, duration: 0.6, ease }} className="mt-4 leading-relaxed text-paper/70">
                    {flower.text}
                  </motion.p>
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }} className="mt-5 flex flex-wrap gap-2">
                    {flower.fits.map((f) => (
                      <span key={f} className="rounded-full bg-paper/[0.07] px-3 py-1 text-xs text-paper/75 ring-1 ring-paper/10">{f}</span>
                    ))}
                  </motion.div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* букеты с этим цветком */}
            <div className="mt-8 border-t border-paper/10 pt-6">
              <div className="flex items-center justify-between">
                <p className="text-sm text-paper/55">Скажут это за вас</p>
                <a href="#catalog" className="flex items-center gap-1 text-sm font-medium text-paper/80 hover:text-paper">Весь каталог <ArrowUpRight className="size-4" /></a>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3 sm:gap-4">
                <AnimatePresence mode="popLayout">
                  {picks.map((p, i) => (
                    <motion.div key={flower.id + p.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: 0.3 + i * 0.08, duration: 0.5, ease }}>
                      <Link to={`/product/${p.id}`} className="group block">
                        <span className="block aspect-square overflow-hidden rounded-2xl bg-paper/10">
                          <img src={p.image} alt={p.title} loading="lazy" className="size-full object-cover transition duration-700 group-hover:scale-105" />
                        </span>
                        <span className="mt-2 line-clamp-2 block text-[13px] leading-snug text-paper/80 group-hover:text-paper">{p.title}</span>
                        <span className="mt-0.5 block text-sm font-semibold">{tenge(p.price)}</span>
                      </Link>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
