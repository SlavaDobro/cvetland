import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { DICTS, kkTitles, type Dict, type Lang } from './dict'
import type { Product } from '../data/catalog'

interface I18n {
  lang: Lang
  setLang: (l: Lang) => void
  t: Dict
  /** Название товара на текущем языке */
  title: (p: Product) => string
}

const Ctx = createContext<I18n | null>(null)

const read = (): Lang => {
  try {
    const v = localStorage.getItem('cl-lang')
    return v === 'kk' || v === 'ru' ? v : 'ru'
  } catch {
    return 'ru'
  }
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(read)
  const t = DICTS[lang]

  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    try { localStorage.setItem('cl-lang', l) } catch { /* private mode */ }
  }, [])

  useEffect(() => {
    document.documentElement.lang = t.meta.lang
    document.title = t.meta.title
  }, [t])

  const value = useMemo<I18n>(() => ({
    lang,
    setLang,
    t,
    title: (p) => (lang === 'kk' ? kkTitles[p.id] ?? p.title : p.title),
  }), [lang, setLang, t])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useI18n() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useI18n outside LangProvider')
  return c
}
