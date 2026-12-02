import { useEffect, useState } from 'react'

export const TZ = 'Asia/Almaty' // Астана, UTC+5

export const tenge = (n: number) => `${n.toLocaleString('ru-RU').replace(/ | /g, ' ')} ₸`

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

/* Названия задаём сами: не во всех браузерах есть данные локали kk-KZ */
const CAL = {
  ru: {
    months: ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
    weekdays: ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'],
  },
  kk: {
    months: ['қаң', 'ақп', 'нау', 'сәу', 'мам', 'мау', 'шіл', 'там', 'қыр', 'қаз', 'қар', 'жел'],
    weekdays: ['жс', 'дс', 'сс', 'ср', 'бс', 'жм', 'сб'],
  },
} as const

/** Ближайшие дни для выбора даты доставки (по календарю Астаны). */
export function nextDays(now: Date, count: number, lang: 'ru' | 'kk', today: string, tomorrow: string) {
  const ymd = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' })
  const cal = CAL[lang]
  return Array.from({ length: count }, (_, i) => {
    const [y, m, d] = ymd.format(new Date(now.getTime() + i * 86400000)).split('-').map(Number)
    const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay()
    return {
      i,
      top: i === 0 ? today : i === 1 ? tomorrow : cal.weekdays[wd],
      bottom: `${d} ${cal.months[m - 1]}`,
    }
  })
}

/** Путь к файлу из public/ с учётом base (GitHub Pages: /cvetland/). */
export const asset = (path: string) => import.meta.env.BASE_URL + path.replace(/^\//, '')
