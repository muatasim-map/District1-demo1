// Shared English/Arabic localisation. Platform independent: no DOM access here.
// Components call t() during render; the app re-renders the tree when the language changes.
import { Fragment, createContext, createElement, useContext } from 'react'
import type { ReactNode } from 'react'
import { en } from './en'
import { ar } from './ar'

export type Lang = 'en' | 'ar'
export type Dir = 'ltr' | 'rtl'
type Tree = { readonly [key: string]: string | Tree }
type Vars = Record<string, string | number>

const dictionaries: Record<Lang, Tree> = { en, ar }
let current: Lang = 'en'

export const LANGS: readonly Lang[] = ['en', 'ar']
export const isLang = (value: unknown): value is Lang => value === 'en' || value === 'ar'
export const getLang = (): Lang => current
export const setLang = (lang: Lang) => {
  current = lang
}
export const dirOf = (lang: Lang = current): Dir => (lang === 'ar' ? 'rtl' : 'ltr')
export const isRtl = () => current === 'ar'

// Intl locale: Arabic keeps the Gregorian calendar and Latin digits used across the venue's signage.
export const intlLocale = (lang: Lang = current) => (lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB')

function lookup(tree: Tree, key: string): string | undefined {
  let node: string | Tree | undefined = tree
  for (const part of key.split('.')) {
    if (!node || typeof node === 'string') return undefined
    node = node[part]
  }
  return typeof node === 'string' ? node : undefined
}

const fill = (text: string, vars?: Vars) =>
  vars ? text.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? String(vars[name]) : match)) : text

// t('profile.title'), t('games.sessions', { count: 3 }) picks a plural form when the key is an object.
export function t(key: string, vars?: Vars): string {
  const dict = dictionaries[current]
  if (vars && typeof vars.count === 'number') {
    const rule = new Intl.PluralRules(current === 'ar' ? 'ar' : 'en').select(vars.count)
    const plural =
      lookup(dict, key + '.' + rule) ??
      lookup(dict, key + '.other') ??
      lookup(en, key + '.' + rule) ??
      lookup(en, key + '.other')
    if (plural) return fill(plural, vars)
  }
  const text = lookup(dict, key) ?? lookup(en, key)
  if (text === undefined) {
    if (import.meta.env?.DEV) console.warn('Missing translation', key)
    return key
  }
  return fill(text, vars)
}

// Like t(), but placeholders can be React nodes (links inside a sentence), so word order
// stays correct in every language: tNodes('auth.agree', { terms: <button/> }).
export function tNodes(key: string, nodes: Record<string, ReactNode>, vars?: Vars): ReactNode[] {
  return t(key, vars)
    .split(/(\{\w+\})/)
    .filter(Boolean)
    .map((part, i) => {
      const name = /^\{(\w+)\}$/.exec(part)?.[1]
      return name && name in nodes ? createElement(Fragment, { key: i }, nodes[name]) : part
    })
}

// True when a key exists (used for optional per-item copy).
export const has = (key: string) => lookup(dictionaries[current], key) !== undefined || lookup(en, key) !== undefined

// Keep left-to-right runs (times, references, phone numbers) in order inside Arabic text.
export const ltr = (text: string | number) => (current === 'ar' ? '⁦' + text + '⁩' : String(text))

export interface I18n {
  lang: Lang
  dir: Dir
  t: typeof t
  setLanguage: (lang: Lang) => void
}
export const I18nContext = createContext<I18n>({ lang: 'en', dir: 'ltr', t, setLanguage: () => {} })
export const useI18n = () => useContext(I18nContext)
