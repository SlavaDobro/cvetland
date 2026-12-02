import { MapPin, Phone } from 'lucide-react'
import { contacts } from '../data/catalog'
import { InstagramIcon, TelegramIcon, WhatsAppIcon } from './Icons'
import { Logo } from './Header'

const cols = [
  ['Каталог', ['Хиты продаж', 'Розы', 'Пионы', 'Клубника в шоколаде', 'Комбо', 'Корзины', 'Premium букеты']],
  ['Покупателям', ['Оплата и доставка', 'Отзывы', 'Акции', 'Публичная оферта', 'Политика конфиденциальности']],
] as const

export function Footer() {
  return (
    <footer className="grain relative mt-24 overflow-hidden bg-wine-deep text-paper/80">
      <div className="container-x grid gap-12 pb-10 pt-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo light />
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-paper/65">
            Круглосуточная доставка цветов по Астане и ещё 26 городам Казахстана. Собираем вручную, показываем фото до отправки.
          </p>
          <form className="mt-8 flex max-w-sm rounded-full bg-paper/10 p-1.5 ring-1 ring-paper/15 focus-within:ring-paper/40" onSubmit={(e) => e.preventDefault()}>
            <input type="email" placeholder="E-mail для акций" className="min-w-0 flex-1 bg-transparent px-4 text-sm text-paper outline-none placeholder:text-paper/40" />
            <button className="rounded-full bg-paper px-5 py-2.5 text-sm font-semibold text-ink">Подписаться</button>
          </form>
        </div>
        {cols.map(([title, links]) => (
          <div key={title} className="md:col-span-2">
            <p className="eyebrow !text-paper/45">{title}</p>
            <ul className="mt-4 space-y-2.5 text-[14.5px]">
              {links.map((l) => <li key={l}><a href="#" className="hover:text-paper">{l}</a></li>)}
            </ul>
          </div>
        ))}
        <div className="md:col-span-3">
          <p className="eyebrow !text-paper/45">Контакты</p>
          <ul className="mt-4 space-y-3 text-[14.5px]">
            <li><a href={contacts.phoneHref} className="flex items-center gap-2 text-lg font-semibold text-paper"><Phone className="size-4" />{contacts.phone}</a></li>
            <li className="pl-6">{contacts.phone2}</li>
            <li className="flex items-start gap-2"><MapPin className="mt-0.5 size-4 shrink-0" />{contacts.address}</li>
          </ul>
          <div className="mt-6 flex gap-2">
            {[[contacts.wa, WhatsAppIcon, 'WhatsApp'], [contacts.tg, TelegramIcon, 'Telegram'], [contacts.ig, InstagramIcon, 'Instagram']].map(([href, Icon, label]) => {
              const I = Icon as typeof WhatsAppIcon
              return (
                <a key={label as string} href={href as string} target="_blank" rel="noreferrer" aria-label={label as string} className="grid size-11 place-items-center rounded-full ring-1 ring-paper/20 transition hover:bg-paper hover:text-wine">
                  <I className="size-[18px]" />
                </a>
              )
            })}
          </div>
        </div>
      </div>
      <div className="container-x select-none">
        <p className="h-display -mb-[0.18em] whitespace-nowrap text-center text-[19vw] italic leading-none text-paper/[0.06] lg:text-[15.5vw] 2xl:text-[230px]">Цветландия</p>
      </div>
      <div className="border-t border-paper/10">
        <div className="container-x flex flex-col justify-between gap-2 py-5 text-xs text-paper/45 sm:flex-row">
          <span>© {new Date().getFullYear()} ИП «Cvetland». Все права защищены.</span>
          <span>Концепт редизайна · главная и карточка товара</span>
        </div>
      </div>
    </footer>
  )
}
