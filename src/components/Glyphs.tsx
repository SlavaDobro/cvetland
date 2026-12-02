import { motion } from 'motion/react'
import type { ReactNode } from 'react'

/**
 * Рисованные ботанические значки. Контуры «прорисовываются» линией,
 * когда значок появляется на экране.
 */

const ease = [0.22, 1, 0.36, 1] as const

type DrawProps = { delay?: number; inView?: boolean }

function useDraw({ delay = 0, inView = false }: DrawProps) {
  const target = { pathLength: 1, opacity: 1 }
  return (i: number, dur = 0.7) => ({
    initial: { pathLength: 0, opacity: 0 },
    ...(inView ? { whileInView: target, viewport: { once: true, margin: '-30px' } } : { animate: target }),
    transition: { pathLength: { delay: delay + i * 0.12, duration: dur, ease }, opacity: { delay: delay + i * 0.12, duration: 0.01 } },
  })
}

function Dot({ cx, cy, r = 0.9, d, i, fill = 'currentColor' }: { cx: number; cy: number; r?: number; d: ReturnType<typeof useDraw>; i: number; fill?: string }) {
  const t = d(i)
  return (
    <motion.circle
      cx={cx} cy={cy} r={r} fill={fill} stroke="none"
      initial={{ scale: 0, opacity: 0 }}
      {...('whileInView' in t ? { whileInView: { scale: 1, opacity: 1 }, viewport: t.viewport } : { animate: { scale: 1, opacity: 1 } })}
      transition={{ delay: t.transition.pathLength.delay + 0.2, type: 'spring', stiffness: 400, damping: 15 }}
    />
  )
}

function Svg({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {children}
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/*  Значки разделов меню                                               */
/* ------------------------------------------------------------------ */

export type MenuKind = 'hits' | 'rose' | 'peony' | 'strawberry' | 'combo' | 'finder'

export function MenuGlyph({ kind, className = 'size-7', ...p }: { kind: MenuKind; className?: string } & DrawProps) {
  const d = useDraw(p)
  switch (kind) {
    case 'hits':
      return (
        <Svg className={className}>
          <motion.path d="M11 3c.7 4.4 2.2 5.9 6.6 6.6-4.4.7-5.9 2.2-6.6 6.6-.7-4.4-2.2-5.9-6.6-6.6C8.8 8.9 10.3 7.4 11 3Z" {...d(0, 0.9)} />
          <motion.path d="M18.5 14.5c.3 1.6.8 2.1 2.4 2.4-1.6.3-2.1.8-2.4 2.4-.3-1.6-.8-2.1-2.4-2.4 1.6-.3 2.1-.8 2.4-2.4Z" {...d(1)} />
          <Dot cx={5.5} cy={19} d={d} i={2} />
        </Svg>
      )
    case 'rose':
      return (
        <Svg className={className}>
          <motion.path d="M8 8.6C8 5.6 9.9 4 12 4s4 1.6 4 4.6c0 2.6-1.8 4.4-4 4.4s-4-1.8-4-4.4Z" {...d(0)} />
          <motion.path d="M12 6.4c1.2 0 2 .8 2 1.8s-.9 1.7-2 1.7c-1 0-1.6-.6-1.6-1.4 0-.6.4-1 1-1" {...d(1)} />
          <motion.path d="M12 13v8" {...d(2)} />
          <motion.path d="M12 17.2c1.5-2 3.4-2.5 5-2.1-1 1.9-3 2.6-5 2.1Z" {...d(3)} />
        </Svg>
      )
    case 'peony':
      return (
        <Svg className={className}>
          <motion.path d="M6.2 11.2C4.6 9.2 5.7 6.1 8.2 6 8.8 4 10.3 3.2 12 3.2s3.2.8 3.8 2.8c2.5.1 3.6 3.2 2 5.2-1.1 1.5-3.3 2.4-5.8 2.4s-4.7-.9-5.8-2.4Z" {...d(0, 0.9)} />
          <motion.path d="M8.8 10c.9-1.5 1.9-2.2 3.2-2.2s2.3.7 3.2 2.2" {...d(1)} />
          <motion.path d="M10.4 7.2c.5-.8 1-1.1 1.6-1.1s1.1.3 1.6 1.1" {...d(2)} />
          <motion.path d="M12 13.6V21" {...d(3)} />
          <motion.path d="M12 18.2c-1.6-1.8-3.5-2.1-5-1.5 1 1.8 3 2.4 5 1.5Z" {...d(4)} />
        </Svg>
      )
    case 'strawberry':
      return (
        <Svg className={className}>
          <motion.path d="M12 21c-3.8-1.9-6-5.1-6-8.3C6 9.5 8.4 8.1 12 8.1s6 1.4 6 4.6c0 3.2-2.2 6.4-6 8.3Z" {...d(0, 0.9)} />
          <motion.path d="M8.4 8.5 9.8 6.2l2.2 1.6 2.2-1.6 1.4 2.3" {...d(1)} />
          <motion.path d="M12 7.6c0-1.6.5-2.8 1.6-3.6" {...d(2)} />
          {[[10, 12], [14, 12], [12, 14.6], [9.8, 16.4], [14.2, 16.4]].map(([x, y], i) => (
            <Dot key={i} cx={x} cy={y} r={0.55} d={d} i={3 + i * 0.3} />
          ))}
        </Svg>
      )
    case 'combo':
      return (
        <Svg className={className}>
          <motion.path d="M2.4 10.8 5 21h2.8l2.6-10.2" {...d(0)} />
          <motion.path d="M4.6 16.2c.8.5 2.8.5 3.6 0M6.4 16.4l-1.6 2M6.4 16.4l1.6 2" {...d(0.6)} />
          <motion.path d="M3.1 9.6c-.9-1.4-.6-3 .6-3.7M9.8 9.6c.9-1.4.6-3-.6-3.7" {...d(1)} />
          <motion.circle cx="5" cy="8.3" r="1.7" {...d(1.4)} />
          <motion.circle cx="7.9" cy="8.3" r="1.7" {...d(1.7)} />
          <motion.circle cx="6.45" cy="5.4" r="1.7" {...d(2)} />
          <motion.path d="M13 14h8v6.4a.6.6 0 0 1-.6.6h-6.8a.6.6 0 0 1-.6-.6V14Z" {...d(2.4)} />
          <motion.path d="M12.4 14h9.2M17 14v7" {...d(3)} />
          <motion.path d="M17 14c-1.4-2.2-3.6-1.8-2.8-.6M17 14c1.4-2.2 3.6-1.8 2.8-.6" {...d(3.4)} />
        </Svg>
      )
    case 'finder':
      return (
        <Svg className={className}>
          <motion.path d="M3.8 4h7.6l8.8 8.8-7.4 7.4L4 11.4 3.8 4Z" {...d(0, 0.9)} />
          <motion.circle cx="7.6" cy="7.8" r="1" {...d(1)} />
          <motion.path d="M13 16.6c-1.9-1.3-2.9-2.4-2.9-3.6 0-.9.6-1.5 1.4-1.5.7 0 1.2.4 1.5.9.3-.5.8-.9 1.5-.9.8 0 1.4.6 1.4 1.5 0 1.2-1 2.3-2.9 3.6Z" {...d(2)} />
        </Svg>
      )
  }
}

/* ------------------------------------------------------------------ */
/*  Стадии роста — вместо номеров шагов на карточке товара             */
/*  0 семечко · 1 росток · 2 листья · 3 бутон · 4 цветок               */
/* ------------------------------------------------------------------ */

export function GrowthGlyph({ stage, className = 'size-7' }: { stage: 0 | 1 | 2 | 3 | 4; className?: string }) {
  const d = useDraw({ inView: true })
  const ground = <motion.path d="M5 20.5h14" strokeOpacity={0.45} {...d(0, 0.5)} />

  if (stage === 0)
    return (
      <Svg className={className}>
        {ground}
        <motion.path d="M8.6 20.5c0-2 1.5-3.4 3.4-3.4s3.4 1.4 3.4 3.4" {...d(1)} />
        <motion.path d="M12 17.1c0-1.6-.4-2.6-1.4-3.2" {...d(2)} />
        <motion.path d="M10.6 13.9c-1.2-.1-2-.9-2.1-2.1 1.2 0 2 .8 2.1 2.1Z" {...d(2.6)} />
      </Svg>
    )
  if (stage === 1)
    return (
      <Svg className={className}>
        {ground}
        <motion.path d="M12 20.5v-6.8" {...d(1)} />
        <motion.path d="M12 15.6c-1.6-.1-2.9-1.2-3.1-3.1 1.7 0 2.9 1.1 3.1 3.1Z" {...d(2)} />
        <motion.path d="M12 14.4c1.5-.4 2.5-1.6 2.6-3.2-1.6.2-2.5 1.5-2.6 3.2Z" {...d(2.5)} />
      </Svg>
    )
  if (stage === 2)
    return (
      <Svg className={className}>
        {ground}
        <motion.path d="M12 20.5V8.5" {...d(1)} />
        <motion.path d="M12 17c-1.8-.1-3.2-1.3-3.4-3.4 1.9 0 3.2 1.3 3.4 3.4Z" {...d(2)} />
        <motion.path d="M12 15.4c1.8-.3 3-1.6 3.1-3.5-1.9.2-3 1.6-3.1 3.5Z" {...d(2.4)} />
        <motion.path d="M12 11.6c-1.4-.2-2.4-1.1-2.6-2.7 1.5.1 2.4 1.1 2.6 2.7Z" {...d(2.8)} />
        <motion.path d="M12 10.4c1.3-.3 2.1-1.2 2.2-2.6-1.3.2-2.1 1.2-2.2 2.6Z" {...d(3.2)} />
      </Svg>
    )
  if (stage === 3)
    return (
      <Svg className={className}>
        {ground}
        <motion.path d="M12 20.5V10.2" {...d(1)} />
        <motion.path d="M12 16.8c-1.8-.1-3.2-1.3-3.4-3.4 1.9 0 3.2 1.3 3.4 3.4Z" {...d(2)} />
        <motion.path d="M12 14.6c1.8-.3 3-1.6 3.1-3.5-1.9.2-3 1.6-3.1 3.5Z" {...d(2.4)} />
        <motion.path d="M12 10.2c-1.8-.8-2.5-2.6-1.8-5 .6.7 1.2 1 1.8 1.1.6-.1 1.2-.4 1.8-1.1.7 2.4 0 4.2-1.8 5Z" {...d(3)} />
        <motion.path d="M12 10.2V7" strokeOpacity={0.5} {...d(3.5)} />
      </Svg>
    )
  return (
    <Svg className={className}>
      {ground}
      <motion.path d="M12 20.5V12" {...d(1)} />
      <motion.path d="M12 17.6c-1.8-.1-3.2-1.3-3.4-3.4 1.9 0 3.2 1.3 3.4 3.4Z" {...d(1.6)} />
      {[0, 72, 144, 216, 288].map((a, i) => (
        <motion.ellipse key={a} cx="12" cy="4.6" rx="1.7" ry="2.6" transform={`rotate(${a} 12 7.4)`} {...d(2 + i * 0.35)} />
      ))}
      <Dot cx={12} cy={7.4} r={1.4} d={d} i={4} fill="var(--color-gold)" />
    </Svg>
  )
}
