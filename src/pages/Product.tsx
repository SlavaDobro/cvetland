import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import {
  Calendar, Camera, Check, ChevronDown, ChevronRight, Droplets, EyeOff, Gift, Heart, Leaf,
  MapPinned, Minus, PenLine, Plus, Ruler, Scissors, ShieldCheck, Share2, Sun, Truck, ZoomIn,
} from 'lucide-react'
import {
  addons, details, discount, getProduct, products, reviewPhotos, sizes, stemCount, waLink, wraps, type Product,
} from '../data/catalog'
import { useI18n } from '../i18n'
import { ProductCard } from '../components/ProductCard'
import { WhatsAppIcon } from '../components/Icons'
import { GrowthGlyph } from '../components/Glyphs'
import { useCart } from '../lib/cart'
import { astanaHour, cn, eta, fmtTime, nextDays, tenge, useNow } from '../lib/utils'

const ease = [0.22, 1, 0.36, 1] as const
const round100 = (n: number) => Math.round(n / 100) * 100

const slots = [
  { id: 'asap', label: '', from: -1, to: 24 },
  { id: '9', label: '09:00–12:00', from: 9, to: 12 },
  { id: '12', label: '12:00–15:00', from: 12, to: 15 },
  { id: '15', label: '15:00–18:00', from: 15, to: 18 },
  { id: '18', label: '18:00–21:00', from: 18, to: 21 },
  { id: '21', label: '21:00–00:00', from: 21, to: 24 },
  { id: 'night', label: '', from: 0, to: 9 },
]

export default function ProductPage() {
  const { id = '' } = useParams()
  const p = getProduct(id) ?? products[0]
  return <ProductView key={p.id} p={p} />
}

function ProductView({ p }: { p: Product }) {
  const { add, favs, toggleFav } = useCart()
  const { t, title } = useI18n()
  const tp = t.product
  const now = useNow()
  const info = { ...details(p), ...(tp.details[p.category] ?? tp.details.bouquet) }
  const composition = info.composition(stemCount(p.title))
  const slotLabel = (s: (typeof slots)[number]) => (s.id === 'asap' ? tp.asap : s.id === 'night' ? tp.night : s.label)
  const d = discount(p)

  const [size, setSize] = useState<(typeof sizes)[number]['id']>('s')
  const [wrap, setWrap] = useState<(typeof wraps)[number]['id']>('photo')
  const [extra, setExtra] = useState<Set<string>>(new Set(['card']))
  const [day, setDay] = useState(0)
  const [slot, setSlot] = useState('asap')
  const [opts, setOpts] = useState({ photo: true, anon: false, ask: false })
  const [note, setNote] = useState('')
  const [qty, setQty] = useState(1)

  const sz = sizes.find((s) => s.id === size)!
  const unit = round100(p.price * sz.k)
  const unitOld = p.oldPrice ? round100(p.oldPrice * sz.k) : null
  const extrasSum = addons.filter((a) => extra.has(a.id)).reduce((s, a) => s + a.price, 0)
  const total = (unit + extrasSum) * qty

  const hour = astanaHour(now)
  const slotDisabled = (s: (typeof slots)[number]) => day === 0 && s.id !== 'asap' && s.to <= hour + 2 && !(s.id === 'night' && hour < 7)
  useEffect(() => {
    const cur = slots.find((s) => s.id === slot)!
    if (slotDisabled(cur)) setSlot('asap')
  }, [day]) // eslint-disable-line react-hooks/exhaustive-deps

  const buy = () => {
    const parts = [tp.sizes[sz.id], tp.wraps[wrap]]
    add(p, { price: unit, qty, note: parts.join(' · ') })
    addons.filter((a) => a.id !== 'card' && extra.has(a.id)).forEach((a) => {
      const ap = products.find((x) => x.title === a.title)
      if (ap) add(ap, { qty })
    })
  }

  const waText = `${t.common.greet}: ${title(p)} (${tp.sizes[sz.id]}) — ${tenge(total)}`
  const related = useMemo(() => products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4), [p])
  const sweets = useMemo(() => products.filter((x) => x.category === 'strawberry' && x.id !== p.id).slice(0, 4), [p])

  return (
    <>
      <div className="container-x pb-24 pt-4 lg:pt-6">
        {/* хлебные крошки */}
        <nav className="no-scrollbar flex items-center gap-1.5 overflow-x-auto whitespace-nowrap text-[13px] text-ink-soft">
          <Link to="/" className="hover:text-ink">{tp.home}</Link>
          <ChevronRight className="size-3.5 shrink-0" />
          <Link to="/#catalog" className="hover:text-ink">{t.categories[p.category]}</Link>
          <ChevronRight className="size-3.5 shrink-0" />
          <span className="text-ink">{title(p)}</span>
        </nav>

        <div className="mt-5 grid grid-cols-1 gap-10 lg:mt-8 lg:grid-cols-12 lg:gap-12 xl:gap-16">
          {/* ===== ГАЛЕРЕЯ ===== */}
          <div className="min-w-0 lg:col-span-7">
            <div className="lg:sticky lg:top-24">
              <Gallery p={p} sizeCm={Math.round(info.size * (sz.k > 1 ? 1 + (sz.k - 1) / 3 : 1))} />
            </div>
          </div>

          {/* ===== ИНФО ===== */}
          <div className="min-w-0 lg:col-span-5">
            <div className="flex flex-wrap items-center gap-2">
              {p.hit && <span className="rounded-full bg-ink px-3 py-1 text-xs font-semibold text-paper">{tp.hitSales}</span>}
              {p.isNew && <span className="rounded-full bg-sage px-3 py-1 text-xs font-semibold text-paper">{t.common.isNew}</span>}
              {d > 0 && <span className="rounded-full bg-rose px-3 py-1 text-xs font-bold text-paper">−{d}%</span>}
              <span className="ml-auto flex gap-1">
                <button onClick={() => toggleFav(p.id)} className="grid size-10 place-items-center rounded-full hover:bg-sand" aria-label={t.common.fav}>
                  <Heart className={cn('size-5', favs.has(p.id) && 'fill-rose text-rose')} />
                </button>
                <button className="grid size-10 place-items-center rounded-full hover:bg-sand" aria-label={tp.share}><Share2 className="size-5" /></button>
              </span>
            </div>

            <h1 className="h-display mt-3 text-[44px] sm:text-[56px]">{title(p)}</h1>
            <p className="mt-4 text-[16px] leading-relaxed text-ink-soft">{info.lead}</p>

            {/* цена */}
            <div className="mt-6 flex flex-wrap items-end gap-x-4 gap-y-1">
              <motion.span key={unit} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-[40px] font-bold leading-none tracking-tight">
                {tenge(unit)}
              </motion.span>
              {unitOld && <span className="pb-1 text-lg text-ink-soft line-through">{tenge(unitOld)}</span>}
              {unitOld && <span className="mb-1 rounded-full bg-blush px-3 py-1 text-xs font-semibold text-wine">{tp.save(tenge(unitOld - unit))}</span>}
            </div>
            <p className="mt-3 flex items-center gap-2 text-sm font-medium text-sage-ink">
              <Truck className="size-4" /> {tp.canToday(fmtTime(eta(now)))}
            </p>

            <Block stage={0} title={tp.blocks.size} hint={tp.grows}>
              <div className="grid grid-cols-3 gap-2">
                {sizes.map((s) => (
                  <button key={s.id} onClick={() => setSize(s.id)} className={cn('rounded-2xl border p-3 text-left transition', size === s.id ? 'border-ink bg-ink text-paper' : 'border-ink/15 hover:border-ink/40')}>
                    <span className="block text-[13px] font-semibold">{tp.sizes[s.id]}</span>
                    <span className={cn('mt-0.5 block text-xs', size === s.id ? 'text-paper/70' : 'text-ink-soft')}>{tenge(round100(p.price * s.k))}</span>
                  </button>
                ))}
              </div>
            </Block>

            <Block stage={1} title={tp.blocks.wrap} hint={tp.grows} aside={tp.wraps[wrap]}>
              <div className="flex gap-3">
                {wraps.map((w) => (
                  <button key={w.id} onClick={() => setWrap(w.id)} aria-label={tp.wraps[w.id]} title={tp.wraps[w.id]} className={cn('grid size-12 place-items-center rounded-full ring-offset-2 ring-offset-cream transition', wrap === w.id ? 'ring-2 ring-ink' : 'ring-1 ring-ink/10 hover:ring-ink/30')}>
                    <span className="size-10 rounded-full" style={{ background: w.color }} />
                  </button>
                ))}
              </div>
            </Block>

            <Block stage={2} title={tp.blocks.addons} hint={tp.grows}>
              <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:px-0">
                {addons.map((a) => {
                  const on = extra.has(a.id)
                  return (
                    <button
                      key={a.id}
                      onClick={() => setExtra((s) => { const n = new Set(s); if (n.has(a.id)) n.delete(a.id); else n.add(a.id); return n })}
                      className={cn('flex w-[230px] shrink-0 items-center gap-3 rounded-2xl border p-2.5 text-left transition sm:w-auto', on ? 'border-wine bg-blush/60' : 'border-ink/15 hover:border-ink/40')}
                    >
                      <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-sand">
                        {a.image ? <img src={a.image} alt="" className="size-full object-cover" /> : a.id === 'card' ? <PenLine className="size-5 text-wine" /> : <Gift className="size-5 text-wine" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium">{tp.addons[a.id]}</span>
                        <span className="block text-xs text-ink-soft">{a.price ? `+ ${tenge(a.price)}` : tp.gift}</span>
                      </span>
                      <span className={cn('grid size-5 shrink-0 place-items-center rounded-md border transition', on ? 'border-wine bg-wine text-paper' : 'border-ink/25')}>
                        {on && <Check className="size-3.5" />}
                      </span>
                    </button>
                  )
                })}
              </div>
            </Block>

            {extra.has('card') && (
              <Block stage={3} title={tp.blocks.card} hint={tp.grows}>
                <Postcard note={note} setNote={setNote} />
              </Block>
            )}

            <Block stage={4} title={tp.blocks.when} hint={tp.grows}>
              <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
                {nextDays(now, 6, t.meta.lang as 'ru' | 'kk', tp.today, tp.tomorrow).map((x) => (
                  <button key={x.i} onClick={() => setDay(x.i)} className={cn('w-[74px] shrink-0 rounded-2xl border py-2.5 text-center transition', day === x.i ? 'border-ink bg-ink text-paper' : 'border-ink/15 hover:border-ink/40')}>
                    <span className="block text-[12px] capitalize opacity-70">{x.top}</span>
                    <span className="block text-[15px] font-semibold">{x.bottom}</span>
                  </button>
                ))}
                <button className="grid w-[56px] shrink-0 place-items-center rounded-2xl border border-dashed border-ink/25" aria-label={tp.otherDate}><Calendar className="size-5" /></button>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {slots.map((s) => {
                  if (s.id === 'asap' && day !== 0) return null
                  const dis = slotDisabled(s)
                  return (
                    <button
                      key={s.id}
                      disabled={dis}
                      onClick={() => setSlot(s.id)}
                      className={cn(
                        'rounded-xl border px-3 py-2.5 text-[13px] font-medium transition',
                        s.id === 'asap' && 'col-span-2 sm:col-span-3 flex items-center justify-between',
                        dis && 'cursor-not-allowed border-ink/5 text-ink/25 line-through',
                        !dis && (slot === s.id ? 'border-wine bg-wine text-paper' : 'border-ink/15 hover:border-ink/40'),
                      )}
                    >
                      {slotLabel(s)}
                      {s.id === 'asap' && <span className={cn('text-xs', slot === s.id ? 'text-paper/75' : 'text-sage-ink')}>{tp.approx(fmtTime(eta(now)))}</span>}
                    </button>
                  )
                })}
              </div>
              <div className="mt-4 space-y-1">
                <Toggle icon={Camera} on={opts.photo} set={(v) => setOpts({ ...opts, photo: v })} title={tp.toggles.photo[0]} hint={tp.toggles.photo[1]} />
                <Toggle icon={EyeOff} on={opts.anon} set={(v) => setOpts({ ...opts, anon: v })} title={tp.toggles.anon[0]} hint={tp.toggles.anon[1]} />
                <Toggle icon={MapPinned} on={opts.ask} set={(v) => setOpts({ ...opts, ask: v })} title={tp.toggles.ask[0]} hint={tp.toggles.ask[1]} />
              </div>
            </Block>

            {/* итог и CTA */}
            <div className="mt-8 rounded-[28px] bg-paper p-5 ring-1 ring-ink/5 sm:p-6">
              <div className="flex items-center justify-between">
                <span className="text-sm text-ink-soft">{tp.total}{extrasSum ? tp.withExtras : ''}</span>
                <div className="flex items-center rounded-full border border-ink/15">
                  <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid size-9 place-items-center" aria-label={t.common.less}><Minus className="size-3.5" /></button>
                  <span className="w-6 text-center text-sm font-semibold">{qty}</span>
                  <button onClick={() => setQty((q) => q + 1)} className="grid size-9 place-items-center" aria-label={t.common.more}><Plus className="size-3.5" /></button>
                </div>
              </div>
              <motion.p key={total} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} className="mt-1 text-3xl font-bold">{tenge(total)}</motion.p>
              <div className="mt-5 grid gap-2.5">
                <button onClick={buy} className="btn-primary w-full py-4 text-base">{tp.addToCart}</button>
                <div className="grid grid-cols-2 gap-2.5">
                  <a href={waLink(waText)} target="_blank" rel="noreferrer" className="btn border border-wa/40 px-3 text-[14px] text-wa hover:bg-wa hover:text-white"><WhatsAppIcon /> WhatsApp</a>
                  <button className="btn-ghost px-3 text-[14px]">{tp.oneClick}</button>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold text-ink-soft">
                {['Kaspi', 'Visa', 'Mastercard', 'Apple Pay', tp.cash].map((m) => <span key={m} className="rounded-md border border-ink/10 px-2 py-1">{m}</span>)}
              </div>
            </div>

            <ul className="mt-6 grid gap-3 text-[13.5px] sm:grid-cols-3 sm:gap-2">
              {[ShieldCheck, Leaf, Gift].map((Icon, k) => {
                return <li key={k} className="flex items-start gap-2 text-ink-soft sm:flex-col"><Icon className="size-5 shrink-0 text-wine" /> {tp.perks[k]}</li>
              })}
            </ul>

            <div className="mt-8 divide-y divide-ink/10 border-y border-ink/10">
              <Accordion title={tp.description} defaultOpen>
                <ul className="space-y-2">{info.bullets.map((b) => <li key={b} className="flex gap-2"><span className="text-rose">✿</span>{b}</li>)}</ul>
              </Accordion>
              <Accordion title={tp.composition}>
                <ul className="grid grid-cols-2 gap-2">{composition.map((c) => <li key={c} className="rounded-xl bg-paper px-3 py-2">{c}</li>)}</ul>
                <p className="mt-3 text-xs">{tp.compositionNote}</p>
              </Accordion>
              <Accordion title={tp.care}>
                <ul className="space-y-3">
                  <li className="flex gap-3"><Scissors className="size-4 shrink-0 text-wine" /> {tp.careTips[0]}</li>
                  <li className="flex gap-3"><Droplets className="size-4 shrink-0 text-wine" /> {tp.careTips[1]}</li>
                  <li className="flex gap-3"><Sun className="size-4 shrink-0 text-wine" /> {tp.careTips[2]}</li>
                </ul>
              </Accordion>
              <Accordion title={tp.delivery}>
                <p>{tp.deliveryText}</p>
              </Accordion>
            </div>
          </div>
        </div>
      </div>

      {/* Как выглядит вживую */}
      <section className="bg-paper py-20">
        <div className="container-x">
          <p className="eyebrow">{tp.liveEyebrow}</p>
          <h2 className="h-display mt-3 text-5xl">{tp.liveTitle.a}<em className="text-rose">{tp.liveTitle.em}</em></h2>
        </div>
        <div className="no-scrollbar mt-10 flex gap-4 overflow-x-auto px-4 sm:px-6 lg:px-[max(2.5rem,calc((100vw-1360px)/2+2.5rem))]">
          {reviewPhotos.map((src, i) => (
            <img key={src} src={src} alt={`${tp.deliveryPhoto} ${i + 1}`} loading="lazy" className="h-[300px] w-auto shrink-0 rounded-[24px] object-cover sm:h-[360px]" />
          ))}
        </div>
      </section>

      {sweets.length > 0 && <Row title={<>{tp.withThis.a}<em className="text-rose">{tp.withThis.em}</em></>} list={sweets} />}
      {related.length > 0 && <Row title={<>{tp.similar.a}<em className="text-rose">{tp.similar.em}</em></>} list={related} />}

      {/* мобильная панель покупки */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink/10 bg-paper/95 px-4 py-3 backdrop-blur-xl lg:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs text-ink-soft">{title(p)}</p>
            <p className="text-lg font-bold leading-tight">{tenge(total)}</p>
          </div>
          <a href={waLink(waText)} target="_blank" rel="noreferrer" className="ml-auto grid size-12 shrink-0 place-items-center rounded-full bg-wa text-white" aria-label="WhatsApp"><WhatsAppIcon className="size-5" /></a>
          <button onClick={buy} className="btn-primary shrink-0 px-5">{t.common.addToCart}</button>
        </div>
      </div>
      <div className="h-20 lg:hidden" />
    </>
  )
}

/* ---------- Галерея ---------- */
function Gallery({ p, sizeCm }: { p: Product; sizeCm: number }) {
  const { t, title } = useI18n()
  const [view, setView] = useState<'photo' | 'detail' | 'scale'>('photo')
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null)
  const box = useRef<HTMLDivElement>(null)

  const thumbs = [
    { id: 'photo' as const, label: t.product.thumbs.photo },
    { id: 'detail' as const, label: t.product.thumbs.detail },
    { id: 'scale' as const, label: t.product.thumbs.scale },
  ]

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:gap-4">
      <div className="flex gap-3 sm:flex-col">
        {thumbs.map((t) => (
          <button key={t.id} onClick={() => setView(t.id)} className={cn('group relative size-[72px] overflow-hidden rounded-2xl bg-sand ring-offset-2 ring-offset-cream transition sm:size-20', view === t.id ? 'ring-2 ring-ink' : 'opacity-70 hover:opacity-100')}>
            {t.id === 'scale' ? (
              <span className="grid size-full place-items-center bg-sage-soft"><Ruler className="size-6 text-sage" /></span>
            ) : (
              <img src={p.image} alt="" className={cn('size-full object-cover', t.id === 'detail' && 'scale-[2] object-[50%_30%]')} />
            )}
            <span className="absolute inset-x-0 bottom-0 bg-ink/55 py-0.5 text-center text-[10px] font-medium text-paper">{t.label}</span>
          </button>
        ))}
      </div>

      <div
        ref={box}
        className="relative aspect-square flex-1 cursor-zoom-in overflow-hidden rounded-[32px] bg-sand"
        onMouseMove={(e) => {
          if (view !== 'photo' || window.matchMedia('(hover: none)').matches) return
          const r = box.current!.getBoundingClientRect()
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 })
        }}
        onMouseLeave={() => setZoom(null)}
      >
        <AnimatePresence mode="wait">
          {view === 'scale' ? (
            <motion.div key="scale" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 cursor-default bg-sage-soft">
              <ScaleView p={p} cm={sizeCm} />
            </motion.div>
          ) : (
            <motion.img
              key={view}
              src={p.image}
              alt={title(p)}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease }}
              className="absolute inset-0 size-full object-cover transition-transform duration-300"
              style={
                view === 'detail'
                  ? { transform: 'scale(1.9)', transformOrigin: '50% 28%' }
                  : zoom
                    ? { transform: 'scale(1.8)', transformOrigin: `${zoom.x}% ${zoom.y}%` }
                    : undefined
              }
            />
          )}
        </AnimatePresence>
        {view === 'photo' && !zoom && (
          <span className="pointer-events-none absolute bottom-4 right-4 hidden items-center gap-1.5 rounded-full bg-paper/85 px-3 py-1.5 text-xs font-medium backdrop-blur md:flex">
            <ZoomIn className="size-3.5" /> {t.product.hoverZoom}
          </span>
        )}
      </div>
    </div>
  )
}

function ScaleView({ p, cm }: { p: Product; cm: number }) {
  const { t } = useI18n()
  const max = 180
  const pct = (cm / max) * 100
  return (
    <div className="relative flex size-full items-end justify-center gap-[6%] px-[10%] pb-[8%] pt-[10%]">
      {/* линейка */}
      <div className="absolute bottom-[8%] left-[6%] top-[10%] w-8 border-r border-ink/30">
        {[0, 30, 60, 90, 120, 150, 180].map((v) => (
          <span key={v} className="absolute right-0 flex translate-y-1/2 items-center gap-1 text-[10px] text-ink-soft" style={{ bottom: `${(v / max) * 100}%` }}>
            {v}<span className="h-px w-2 bg-ink/40" />
          </span>
        ))}
      </div>
      {/* силуэт человека 170 см */}
      <div className="relative flex h-full flex-col items-center justify-end">
        <svg viewBox="0 0 60 170" className="h-[94.4%] text-ink/15" fill="currentColor" aria-hidden>
          <circle cx="30" cy="12" r="10" />
          <path d="M16 28h28c4 0 7 3 7 7v48c0 3-2 5-5 5h-2v76c0 3-2 5-5 5h-3c-2 0-4-2-4-4V108h-4v57c0 2-2 4-4 4h-3c-3 0-5-2-5-5V88h-2c-3 0-5-2-5-5V35c0-4 3-7 7-7Z" />
        </svg>
      </div>
      {/* букет в масштабе */}
      <div className="relative flex h-full flex-col items-center justify-end">
        <motion.div layout className="relative aspect-square overflow-hidden rounded-full border-4 border-paper shadow-xl" style={{ height: `${pct * 1.05}%` }}>
          <img src={p.image} alt="" className="size-full object-cover" />
        </motion.div>
        <span className="mt-3 rounded-full bg-ink px-3 py-1 text-xs font-semibold text-paper">≈ {cm} {t.product.cm}</span>
      </div>
      <p className="absolute left-0 right-0 top-5 text-center text-sm font-medium text-ink-soft">{t.product.scaleCaption}</p>
    </div>
  )
}

/* ---------- Открытка ---------- */
function Postcard({ note, setNote }: { note: string; setNote: (v: string) => void }) {
  const { t } = useI18n()
  return (
    <div>
      <div className="relative overflow-hidden rounded-2xl bg-[#fffaf2] p-5 shadow-[0_14px_30px_-18px_rgb(46_11_20/0.4)] ring-1 ring-ink/5">
        <span className="absolute right-4 top-4 font-display text-sm italic text-wine/50">{t.common.brand}</span>
        <div className="absolute inset-x-5 top-[54px] space-y-[29px]">{[0, 1, 2].map((i) => <div key={i} className="h-px bg-wine/10" />)}</div>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value.slice(0, 160))}
          rows={3}
          placeholder={t.product.cardPlaceholder}
          className="relative mt-5 w-full resize-none bg-transparent font-display text-[24px] italic leading-[30px] text-wine outline-none placeholder:text-wine/35"
        />
        <span className="absolute bottom-2 right-4 text-[11px] text-ink-soft">{note.length}/160</span>
      </div>
      <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {t.product.cardIdeas.map((c) => (
          <button key={c} onClick={() => setNote(c)} className="shrink-0 rounded-full bg-paper px-3 py-1.5 text-xs text-ink-soft ring-1 ring-ink/10 hover:text-ink hover:ring-ink/30">
            {c.length > 28 ? c.slice(0, 28) + '…' : c}
          </button>
        ))}
      </div>
    </div>
  )
}

/* ---------- мелкие части ---------- */
function Block({ stage, title, hint, aside, children }: { stage: 0 | 1 | 2 | 3 | 4; title: string; hint: string; aside?: string; children: ReactNode }) {
  return (
    <section className="mt-8">
      <div className="mb-3 flex items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-blush/70 text-wine" title={hint} data-growth>
          <GrowthGlyph stage={stage} className="size-[26px]" />
        </span>
        <h3 className="text-[15px] font-semibold">{title}</h3>
        {aside && <span className="ml-auto text-sm text-ink-soft">{aside}</span>}
      </div>
      {children}
    </section>
  )
}

function Toggle({ icon: Icon, on, set, title, hint }: { icon: typeof Camera; on: boolean; set: (v: boolean) => void; title: string; hint: string }) {
  return (
    <button onClick={() => set(!on)} className="flex w-full items-center gap-3 rounded-xl px-1 py-2 text-left">
      <Icon className={cn('size-5 shrink-0', on ? 'text-wine' : 'text-ink-soft')} />
      <span className="flex-1">
        <span className="block text-sm font-medium">{title}</span>
        <span className="block text-xs text-ink-soft">{hint}</span>
      </span>
      <span className={cn('relative h-6 w-11 shrink-0 rounded-full transition', on ? 'bg-wine' : 'bg-ink/15')}>
        <motion.span layout transition={{ type: 'spring', stiffness: 500, damping: 30 }} className={cn('absolute top-0.5 size-5 rounded-full bg-paper shadow', on ? 'right-0.5' : 'left-0.5')} />
      </span>
    </button>
  )
}

function Accordion({ title, defaultOpen = false, children }: { title: string; defaultOpen?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div>
      <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between py-4 text-left font-semibold">
        {title}
        <ChevronDown className={cn('size-5 transition-transform', open && 'rotate-180')} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease }} className="overflow-hidden">
            <div className="pb-5 text-[14.5px] leading-relaxed text-ink-soft">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Row({ title, list }: { title: ReactNode; list: Product[] }) {
  const { t } = useI18n()
  return (
    <section className="container-x pt-20">
      <div className="flex items-end justify-between">
        <h2 className="h-display text-4xl sm:text-5xl">{title}</h2>
        <Link to="/#catalog" className="hidden items-center gap-1 text-sm font-semibold hover:text-wine sm:flex">{t.common.allCatalog} <ChevronRight className="size-4" /></Link>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4 lg:gap-5">
        {list.map((x, i) => <ProductCard key={x.id} p={x} index={i} />)}
      </div>
    </section>
  )
}


