/* Lightweight i18n: dictionaries + native Intl formatting. No dependency.
   const { t, format, locale } = useI18n()
   t('auth.signInTo', { app: 'Quantum' })      → "Sign in to Quantum"
   t('notif.unread', { count: 3 })              → plural-aware
   format.number(1234.5) · format.date(d) · format.relative(d) · format.bytes(n) */
import { createContext, useContext, useEffect, useMemo } from 'react'
import { useSettings } from './settings'
import { LOCALES } from '../locales'

export { LOCALES }

export function resolveLocale(pref) {
  if (pref && pref !== 'auto' && LOCALES[pref]) return pref
  const langs = typeof navigator !== 'undefined' ? navigator.languages || [navigator.language] : ['en']
  for (const l of langs) {
    const base = String(l).toLowerCase().split('-')[0]
    if (LOCALES[base]) return base
  }
  return 'en'
}

const interpolate = (s, vars = {}) => String(s).replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`))

function makeT(locale, overrides) {
  const dict = LOCALES[locale]?.dict || {}
  const fallback = LOCALES.en.dict
  const plural = new Intl.PluralRules(locale)
  return (key, vars) => {
    let v = overrides?.[key] ?? dict[key] ?? fallback[key]
    if (v == null) return vars?.default ?? key
    if (typeof v === 'object') {
      const n = Number(vars?.count ?? 0)
      v = (n === 0 && v.zero) || v[plural.select(n)] || v.other
    }
    return interpolate(v, vars)
  }
}

function makeFormat(locale) {
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
  const units = [['year', 31536e6], ['month', 2592e6], ['week', 6048e5], ['day', 864e5], ['hour', 36e5], ['minute', 6e4], ['second', 1e3]]
  return {
    number: (n, o) => new Intl.NumberFormat(locale, o).format(n),
    compact: (n) => new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }).format(n),
    percent: (n, digits = 0) => new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: digits }).format(n),
    currency: (n, currency = 'USD') => new Intl.NumberFormat(locale, { style: 'currency', currency }).format(n),
    date: (d, o = { dateStyle: 'medium' }) => new Intl.DateTimeFormat(locale, o).format(new Date(d)),
    time: (d, o = { timeStyle: 'short' }) => new Intl.DateTimeFormat(locale, o).format(new Date(d)),
    dateTime: (d) => new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(d)),
    list: (arr, type = 'conjunction') => new Intl.ListFormat(locale, { type }).format(arr),
    relative: (d) => {
      const diff = new Date(d).getTime() - Date.now()
      for (const [u, ms] of units) if (Math.abs(diff) >= ms || u === 'second') return rtf.format(Math.round(diff / ms), u)
    },
    bytes: (n) => {
      const u = ['byte', 'kilobyte', 'megabyte', 'gigabyte', 'terabyte']
      let i = 0
      while (n >= 1024 && i < u.length - 1) { n /= 1024; i++ }
      return new Intl.NumberFormat(locale, { style: 'unit', unit: u[i], unitDisplay: 'short', maximumFractionDigits: 1 }).format(n)
    }
  }
}

const I18nContext = createContext(null)

export function I18nProvider({ children, overrides }) {
  const { settings } = useSettings()
  const locale = resolveLocale(settings.locale)
  useEffect(() => { document.documentElement.lang = locale }, [locale])
  const value = useMemo(() => ({ locale, t: makeT(locale, overrides), format: makeFormat(locale), locales: LOCALES }), [locale, overrides])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) {
    // Usable outside the provider (e.g. tests): English defaults.
    return { locale: 'en', t: makeT('en'), format: makeFormat('en'), locales: LOCALES }
  }
  return ctx
}
export const useT = () => useI18n().t
