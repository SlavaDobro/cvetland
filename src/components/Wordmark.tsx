import { useId, type CSSProperties } from 'react'
import { cn } from '../lib/utils'
import { WORDMARK_LETTERS } from './brand-art'
import { BRAND } from './BrandMark'

/**
 * Надпись Cvetland из нового логотипа: контуры, а не шрифт.
 * Каждая буква в своей группе: при появлении буквы прорастают снизу по очереди,
 * при наведении на логотип по ним пробегает волна (см. .cl-word в index.css).
 */
export function Wordmark({ className, light = false, animate = true }: { className?: string; light?: boolean; animate?: boolean }) {
  const clip = `cl-soil-${useId().replace(/:/g, '')}`
  return (
    <svg viewBox="-0.5 -0.5 273.2 42.5" className={cn('cl-word overflow-visible', !animate && 'cl-word-static', className)} aria-hidden>
      {/* «почва»: всё, что ниже линии букв, обрезается, поэтому буквы именно прорастают из строки */}
      <defs>
        <clipPath id={clip}><rect x="-5" y="-20" width="285" height="61.7" /></clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        {WORDMARK_LETTERS.map((d, i) => (
          <g key={i} className="cl-l" style={{ '--i': i } as CSSProperties}>
            <path d={d} fillRule="evenodd" fill={light ? 'currentColor' : BRAND.red} />
          </g>
        ))}
      </g>
    </svg>
  )
}
