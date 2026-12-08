import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { cn } from '../lib/utils'
import { BRAND, MarkShapes } from './BrandMark'
import { SEAL_DOTS, SEAL_RING } from './brand-art'

/**
 * Круглая печать из нового логотипа: «Cvetland · Cvetland ·» по кругу, сердце в центре.
 * Кольцо поворачивается вместе с прокруткой страницы (как колесо, которое катится),
 * сердце стоит на месте и при наведении раскрывается. Без анимации при reduced motion.
 */
export function BrandSeal({ className, light = false }: { className?: string; light?: boolean }) {
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()
  const turn = useTransform(scrollY, (y) => (reduce ? 0 : y * 0.12))
  const rotate = useSpring(turn, { stiffness: 120, damping: 30, mass: 0.6 })

  return (
    <motion.div
      className={cn('group aspect-square', className)}
      initial={reduce ? false : { scale: 1.25, opacity: 0, rotate: -12 }}
      whileInView={{ scale: 1, opacity: 1, rotate: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      aria-hidden
    >
      <motion.svg viewBox="-70 -70 140 140" className="absolute inset-0 size-full" style={{ rotate }}>
        <path d={SEAL_RING} fillRule="evenodd" fill={light ? 'currentColor' : BRAND.red} />
        <path d={SEAL_DOTS} fill={light ? 'currentColor' : BRAND.red} />
      </motion.svg>
      <svg viewBox="-70 -70 140 140" className="cl-mark cl-mark-static absolute inset-0 size-full overflow-visible">
        {/* сердце в печати чуть ниже по высоте, как в оригинале */}
        <g transform="translate(-34.15 -19.25) scale(0.677 0.6285)">
          <MarkShapes light={light} />
        </g>
      </svg>
    </motion.div>
  )
}
