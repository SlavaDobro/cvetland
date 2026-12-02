import { useEffect, useState } from 'react'

export const TZ = 'Asia/Almaty' // Астана, UTC+5

export const tenge = (n: number) =>
  n === 0 ? 'бесплатно' : `${n.toLocaleString('ru-RU').replace(/ | /g, ' ')} ₸`

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

const timeFmt = new Intl.DateTimeFormat('ru-RU', { timeZone: TZ, hour: '2-digit', minute: '2-digit' })
export const fmtTime = (d: Date) => timeFmt.format(d)

export const astanaHour = (d: Date) =>
  Number(new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', hourCycle: 'h23' }).format(d))

/** Текущее время в Астане, обновляется раз в 20 сек. */
export function useNow(intervalMs = 20000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(t)
  }, [intervalMs])
  return now
}

/** Ориентировочное время доставки: +90 минут, округление вверх до 15 мин. */
export function eta(now: Date, minutes = 90) {
  const step = 15 * 60 * 1000
  return new Date(Math.ceil((now.getTime() + minutes * 60000) / step) * step)
}

export const addMinutes = (d: Date, m: number) => new Date(d.getTime() + m * 60000)

export function nextDays(now: Date, count: number) {
  const day = new Intl.DateTimeFormat('ru-RU', { timeZone: TZ, day: 'numeric', month: 'short' })
  const wd = new Intl.DateTimeFormat('ru-RU', { timeZone: TZ, weekday: 'short' })
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(now.getTime() + i * 86400000)
    return {
      i,
      top: i === 0 ? 'Сегодня' : i === 1 ? 'Завтра' : wd.format(d).replace('.', ''),
      bottom: day.format(d).replace('.', ''),
    }
  })
}

/** Путь к файлу из public/ с учётом base (GitHub Pages: /cvetland/). */
export const asset = (path: string) => import.meta.env.BASE_URL + path.replace(/^\//, '')
