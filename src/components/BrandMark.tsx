import { useEffect, useRef, useState } from 'react'
import { cn } from '../lib/utils'
import { MARK_PATHS } from './brand-art'

/**
 * Знак Cvetland — сердце из лепестков розы.
 * Обведён в вектор с логотипа заказчика (2000 px, со сглаживанием), разбит на лепестки,
 * чтобы каждый мог анимироваться. Анимации — в index.css (.cl-mark …).
 */

const PATHS = MARK_PATHS

/* Новый логотип одноцветный: знак, надпись и печать в фирменном красном.
 * На тёмном фоне всё рисуется цветом текста (currentColor). */
export const BRAND = { red: '#9d1d21' } as const
const PALETTE = {
  brand: { pink: BRAND.red, red: BRAND.red, green: BRAND.red },
  light: { pink: 'currentColor', red: 'currentColor', green: 'currentColor' },
}

/** Лепестки знака без обёртки: для шапки, подвала и круглой печати */
export function MarkShapes({ light = false }: { light?: boolean }) {
  const pal = light ? PALETTE.light : PALETTE.brand
  return (
    <g className="cl-heart">
      <g className="cl-h cl-h-pink"><path className="cl-p cl-pink" d={PATHS.pink} fill={pal.pink} /></g>
      <g className="cl-h cl-h-tall"><path className="cl-p cl-tall" d={PATHS.tall} fill={pal.red} /></g>
      <g className="cl-h cl-h-top"><path className="cl-p cl-top" d={PATHS.top} fill={pal.red} /></g>
      <g className="cl-h cl-h-mid"><path className="cl-p cl-mid" d={PATHS.mid} fill={pal.red} /></g>
      <g className="cl-h cl-h-leaf"><path className="cl-p cl-leaf" d={PATHS.leaf} fill={pal.green} /></g>
    </g>
  )
}

/** «Тук-тук» при изменении pulse (например, при добавлении в корзину) */
export function useBeat(pulse?: number) {
  const [beat, setBeat] = useState(false)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    setBeat(false)
    const a = requestAnimationFrame(() => setBeat(true))
    const t = setTimeout(() => setBeat(false), 900)
    return () => { cancelAnimationFrame(a); clearTimeout(t) }
  }, [pulse])
  return beat
}

export function BrandMark({ className, light = false, pulse }: { className?: string; light?: boolean; pulse?: number }) {
  const beat = useBeat(pulse)
  return (
    <svg viewBox="-3 -3 106 78" className={cn('cl-mark overflow-visible', beat && 'cl-beat-now', className)} aria-hidden>
      <MarkShapes light={light} />
    </svg>
  )
}

/** Статичный SVG знака (для фавикона) */
export const BRAND_PATHS = PATHS
