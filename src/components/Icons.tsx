type P = { className?: string }

export const WhatsAppIcon = ({ className = 'size-4' }: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm5.8 14.1c-.24.68-1.42 1.3-1.95 1.35-.5.05-1.13.07-1.82-.11a16.6 16.6 0 0 1-1.65-.61c-2.9-1.25-4.8-4.18-4.94-4.37-.14-.2-1.18-1.57-1.18-3s.75-2.13 1.02-2.42c.26-.29.57-.36.76-.36h.55c.18 0 .42-.07.65.5.24.57.82 1.99.89 2.13.07.15.12.32.02.51-.1.2-.14.31-.29.48-.14.17-.3.38-.43.5-.14.15-.29.3-.12.59.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.42.29.14.46.12.62-.07.17-.2.72-.84.91-1.13.19-.29.38-.24.65-.14.26.1 1.68.79 1.97.94.29.14.48.21.55.33.07.12.07.69-.17 1.37Z" />
  </svg>
)

export const TelegramIcon = ({ className = 'size-4' }: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
    <path d="M21.94 4.3 18.9 18.65c-.23 1.01-.83 1.26-1.68.79l-4.63-3.41-2.23 2.15c-.25.25-.45.45-.93.45l.33-4.71 8.58-7.75c.37-.33-.08-.52-.58-.18L7.2 12.66l-4.57-1.43c-.99-.31-1.01-.99.21-1.47L20.7 2.88c.83-.31 1.55.19 1.24 1.42Z" />
  </svg>
)

export const InstagramIcon = ({ className = 'size-4' }: P) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
)

/** Знак бренда: восьмилепестковый цветок-розетка */
export const BloomMark = ({ className = 'size-7' }: P) => (
  <svg viewBox="0 0 40 40" className={className} aria-hidden>
    <g fill="currentColor">
      {Array.from({ length: 8 }).map((_, i) => (
        <ellipse key={i} cx="20" cy="10" rx="5" ry="9" transform={`rotate(${i * 45} 20 20)`} opacity={i % 2 ? 0.55 : 1} />
      ))}
    </g>
    <circle cx="20" cy="20" r="4.2" fill="var(--color-gold)" />
  </svg>
)

/** Тонкий рисованный цветок для декора */
export const LineFlower = ({ className = '' }: P) => (
  <svg viewBox="0 0 120 220" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" className={className} aria-hidden>
    <path d="M60 218C60 170 58 130 62 92" />
    <path d="M61 160c-14-6-30-4-40 6 14 8 30 6 40-6Z" />
    <path d="M62 132c12-10 28-12 40-4-12 10-28 12-40 4Z" />
    <path d="M62 92c-10-6-16-18-12-30 6 4 10 10 12 18 2-10 8-20 18-24 2 12-4 26-18 36Z" />
    <path d="M62 92c-16-2-28-14-28-30 12 2 22 10 28 22" />
    <path d="M62 92c14-4 24-16 24-32-10 4-18 12-22 24" />
    <path d="M56 64c0-14 4-28 6-36 2 8 6 22 6 36" />
  </svg>
)
