// Locale-aware formatting shared by every screen. Dates are ISO day strings (YYYY-MM-DD).
import { getLang, intlLocale, ltr } from '../i18n'

export type ISODate = string
const at = (date: ISODate) => new Date(date + 'T12:00:00Z')
export const formatDate = (date: ISODate, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(intlLocale(), { timeZone: 'UTC', ...options }).format(at(date))

export const longDate = (date: ISODate) =>
  formatDate(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
export const dayMonth = (date: ISODate) => formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' })
export const shortDate = (date: ISODate) => formatDate(date, { weekday: 'short', day: 'numeric', month: 'short' })
export const compactDate = (date: ISODate) => formatDate(date, { day: 'numeric', month: 'short' })
export const compactYear = (date: ISODate) => formatDate(date, { day: 'numeric', month: 'short', year: 'numeric' })
export const longDay = (date: ISODate) => formatDate(date, { day: 'numeric', month: 'long', year: 'numeric' })
export const monthYear = (date: ISODate) => formatDate(date, { month: 'long', year: 'numeric' })
export const shortMonthYear = (date: ISODate) => formatDate(date, { month: 'short', year: 'numeric' })
export const weekdayLong = (date: ISODate) => formatDate(date, { weekday: 'long' })
export const weekdayShort = (date: ISODate) => formatDate(date, { weekday: 'short' })
export const dayNumber = (date: ISODate) => String(Number(date.slice(8)))
export const stampLabel = (stamp: string) => compactDate(stamp.slice(0, 10)) + ' · ' + ltr(stamp.slice(11, 16))

export const mins = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))
export const hm = (value: number) =>
  String(Math.floor(((value + 1440) % 1440) / 60)).padStart(2, '0') + ':' + String((value + 1440) % 60).padStart(2, '0')
export const timeRange = (time: string, duration: number) => ltr(time + '–' + hm(mins(time) + duration))
export const hours = (session: { time: string; duration: number }) => timeRange(session.time, session.duration)

export const number = (value: number, decimals = 0) =>
  Number(value).toLocaleString(intlLocale(), { minimumFractionDigits: decimals, maximumFractionDigits: 2 })
// 'SAR 200' in English, '200 ر.س' in Arabic.
export const sar = (value: number, decimal = false) => {
  const amount = number(value, decimal ? 2 : 0)
  return getLang() === 'ar' ? ltr(amount) + ' ر.س' : 'SAR ' + amount
}
// Amounts that keep two decimals only when they have cents (slot prices).
export const price = (value: number) => sar(value, value % 1 !== 0)

// Masked Saudi mobile number: +966 55 ••• 4812.
export function maskedPhone(digits: string): string {
  const clean = digits.replace(/\D/g, '').slice(-9)
  return clean.length === 9 ? ltr('+966 ' + clean.slice(0, 2) + ' ••• ' + clean.slice(-4)) : ''
}
export function fullPhone(digits: string, isolate = true): string {
  const clean = digits.replace(/\D/g, '').slice(-9)
  if (!clean) return ''
  const formatted = '+966 ' + clean.slice(0, 2) + ' ' + clean.slice(2, 5) + ' ' + clean.slice(5)
  return isolate ? ltr(formatted) : formatted
}
export const groupPhone = (digits: string) => {
  const d = digits.replace(/\D/g, '').slice(0, 9)
  return d.length > 5
    ? d.slice(0, 2) + ' ' + d.slice(2, 5) + ' ' + d.slice(5)
    : d.length > 2
      ? d.slice(0, 2) + ' ' + d.slice(2)
      : d
}
