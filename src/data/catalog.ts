import raw from './raw.json'
import { asset } from '../lib/utils'

export type CategoryId =
  | 'rose' | 'peony' | 'combo' | 'strawberry' | 'basket' | 'bouquet'
  | 'sweets' | 'cake' | 'premium' | 'plants' | 'art'

export interface Product {
  id: string
  title: string
  price: number
  oldPrice: number | null
  image: string
  category: CategoryId
  hit: boolean
  isNew: boolean
  source: string
}

const titleFix: Record<string, string> = {
  'Комбо» Маме»': 'Комбо «Маме»',
  'клубника в шоколаде 37': 'Клубника в шоколаде №37',
  'ДОФАМИНОВЫЙ БУКЕТ': 'Дофаминовый букет',
  'СУЛУ': 'Букет «Сулу»',
  'Корзина Viver 5': 'Корзина Viver 5',
}

export const products: Product[] = (raw.products as Product[]).map((p) => ({
  ...p,
  image: asset(p.image),
  title: titleFix[p.title] ?? p.title.replace(/\s+/g, ' '),
}))

export const categories = (raw.categories as { id: CategoryId; name: string; image: string }[]).map((c) => ({ ...c, image: asset(c.image) }))
export const reviewPhotos = (raw.reviews as string[]).map(asset)

export const categoryName: Record<CategoryId, string> = {
  rose: 'Розы', peony: 'Пионы', combo: 'Комбо', strawberry: 'Клубника в шоколаде',
  basket: 'Корзины', bouquet: 'Авторские букеты', sweets: 'Сладости', cake: 'Торты',
  premium: 'Premium', plants: 'Растения', art: 'Арт-портреты',
}

export const getProduct = (id: string) => products.find((p) => p.id === id)

/**
 * ДЕМО-ДАННЫЕ для макета: рейтинг и число отзывов.
 * Стабильно выводятся из id товара. Перед запуском заменить реальными отзывами из CMS.
 */
export function reviewsOf(p: Product) {
  let h = 0
  for (const ch of p.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  const rating = 4.6 + (h % 5) / 10 // 4.6–5.0
  const count = 12 + (h % 470)
  return { rating, count }
}

export const discount = (p: Product) =>
  p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0

/* ---------- Подбор по поводу ---------- */
export const recipients = [
  { id: 'mom', label: 'Маме', cats: ['combo', 'peony', 'rose', 'basket'] },
  { id: 'love', label: 'Любимой', cats: ['rose', 'strawberry', 'combo', 'peony'] },
  { id: 'friend', label: 'Подруге', cats: ['bouquet', 'peony', 'strawberry'] },
  { id: 'work', label: 'Коллеге', cats: ['basket', 'bouquet', 'rose'] },
  { id: 'me', label: 'Себе', cats: ['peony', 'bouquet', 'strawberry'] },
] as const

export const budgets = [
  { id: 'b1', label: 'до 20 000', min: 0, max: 20000 },
  { id: 'b2', label: '20–40 тыс.', min: 20000, max: 40000 },
  { id: 'b3', label: '40–70 тыс.', min: 40000, max: 70000 },
  { id: 'b4', label: 'от 70 тыс.', min: 70000, max: Infinity },
] as const

/* ---------- Контент карточки (пример — уточнить у заказчика) ---------- */
export const stemCount = (title: string) => Number(title.match(/(\d+)\s*(роз|пион)/)?.[1] ?? 0)

export function details(p: Product) {
  const n = stemCount(p.title)
  const byCat: Record<string, { lead: string; bullets: string[]; composition: string[]; size: number }> = {
    rose: {
      lead: 'Классика, которая не требует слов. Свежие розы, собранные флористом в день доставки.',
      bullets: ['Розы высотой 50–60 см', 'Эвкалипт или зелень по сезону', 'Дизайнерская упаковка и лента Cvetland'],
      composition: [`Роза${n ? ` — ${n} шт.` : ''}`, 'Эвкалипт / зелень', 'Плёнка, тишью', 'Атласная лента'],
      size: n > 50 ? 80 : n > 20 ? 65 : 50,
    },
    peony: {
      lead: 'Пионы — самый ароматный подарок сезона. Раскрываются за 1–2 дня прямо в вазе.',
      bullets: ['Крупные бутоны сорта Sarah Bernhardt', 'Нежная упаковка в пастельных тонах', 'Подкормка для цветов в комплекте'],
      composition: [`Пион${n ? ` — ${n} шт.` : ''}`, 'Сезонная зелень', 'Тишью, плёнка', 'Лента'],
      size: 50,
    },
    combo: {
      lead: 'Самому дорогому человеку — самые красивые подарки! Букет и сладкий сет в одном заказе — выгоднее, чем по отдельности.',
      bullets: ['Яркий букет красных роз', 'Нежная клубника в шоколаде', 'Красивое оформление и особенное настроение'],
      composition: ['Роза — 9 шт.', 'Эвкалипт', 'Клубника в бельгийском шоколаде — 8 шт.', 'Подарочная коробка'],
      size: 50,
    },
    strawberry: {
      lead: 'Отборная клубника в бельгийском шоколаде с ручным декором. Готовим в день заказа.',
      bullets: ['Бельгийский шоколад Callebaut', 'Ручной декор: посыпки, золото, надписи', 'Хранить в холодильнике до 48 часов'],
      composition: ['Клубника', 'Молочный, белый и тёмный шоколад', 'Декор', 'Подарочная коробка'],
      size: 20,
    },
    basket: {
      lead: 'Пышная корзина, которой не нужна ваза. Удобно дарить в офис и на юбилей.',
      bullets: ['Флористическая губка — цветы стоят до 7–10 дней', 'Плетёная корзина остаётся в подарок', 'Подходит для доставки в офис'],
      composition: ['Розы, хризантемы, гортензия', 'Сезонная зелень', 'Корзина', 'Флористическая губка'],
      size: 55,
    },
    bouquet: {
      lead: 'Авторский сборный букет: флорист подбирает цветы по оттенку и настроению.',
      bullets: ['Сезонные цветы премиум-качества', 'Уникальная сборка — двух одинаковых не бывает', 'Фото готового букета перед отправкой'],
      composition: ['Гортензия', 'Кустовая роза', 'Лизиантус, хризантема', 'Зелень и декор'],
      size: 55,
    },
  }
  return byCat[p.category] ?? byCat.bouquet
}

export const addons = [
  { id: 'card', title: 'Открытка с вашим текстом', price: 0, image: '' },
  { id: 'love', title: 'Клубника LOVE', price: 24900, image: asset('img/p/sbornyj-buket-iz-roz-i-podsolnuh.jpg') },
  { id: 'n25', title: 'Клубника в шоколаде №25', price: 21500, image: asset('img/p/klubnika-v-shokolade-n25.jpg') },
  { id: 'balloon', title: 'Шар-сердце с гелием', price: 3500, image: '' },
  { id: 'raffaello', title: 'Raffaello, 150 г', price: 3900, image: '' },
] as const

export const wraps = [
  { id: 'photo', label: 'Как на фото', color: '#e0287a' },
  { id: 'powder', label: 'Пудровая', color: '#efc9c4' },
  { id: 'milk', label: 'Молочная', color: '#f4ede2' },
  { id: 'black', label: 'Чёрный крафт', color: '#231c1c' },
] as const

export const sizes = [
  { id: 's', label: 'Как на фото', k: 1 },
  { id: 'm', label: 'Пышнее', k: 1.35 },
  { id: 'l', label: 'Вау-эффект', k: 1.8 },
] as const

export const contacts = {
  phone: '+7 (700) 502-42-42',
  phoneHref: 'tel:+77005024242',
  phone2: '+7 (707) 821-93-87',
  wa: 'https://api.whatsapp.com/send?phone=77005024242',
  tg: 'https://t.me/cvetland_kz',
  ig: 'https://www.instagram.com/cvetland.kz/',
  address: 'Астана, ул. Потанина 3/2',
}

export const waLink = (text: string) => `${contacts.wa}&text=${encodeURIComponent(text)}`
