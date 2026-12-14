// Web only: publish the design tokens as CSS custom properties on <html>.
// A React Native app reads src/design/tokens.ts directly instead.
import { cssVariables } from '../tokens'

export function applyTokens(root: HTMLElement = document.documentElement): void {
  for (const [name, value] of Object.entries(cssVariables())) root.style.setProperty(name, value)
}

// Web only: language and reading direction on <html>.
export function applyDirection(lang: 'en' | 'ar', root: HTMLElement = document.documentElement): void {
  root.lang = lang
  root.dir = lang === 'ar' ? 'rtl' : 'ltr'
}
