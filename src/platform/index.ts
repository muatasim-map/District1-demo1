// Platform adapters. Every browser API the app needs goes through this module so a
// React Native build can swap the implementations (AsyncStorage, expo-sharing,
// expo-clipboard, expo-file-system, expo-linking, expo-image-picker) in one place.

export type StorageArea = 'session' | 'local'

const area = (kind: StorageArea): Storage | null => {
  try {
    return kind === 'local' ? globalThis.localStorage : globalThis.sessionStorage
  } catch {
    return null
  }
}

// Synchronous JSON storage. Native replacement: a hydrated AsyncStorage cache.
export const storage = {
  read<T>(key: string, fallback: T, kind: StorageArea = 'session'): T {
    try {
      const raw = area(kind)?.getItem(key)
      return raw ? (JSON.parse(raw) as T) : fallback
    } catch {
      return fallback
    }
  },
  write(key: string, value: unknown, kind: StorageArea = 'session'): void {
    try {
      area(kind)?.setItem(key, JSON.stringify(value))
    } catch {
      /* The value stays in memory. */
    }
  },
  remove(key: string, kind: StorageArea = 'session'): void {
    try {
      area(kind)?.removeItem(key)
    } catch {
      /* Nothing stored. */
    }
  },
}

export type ShareResult = 'shared' | 'copied' | 'cancelled' | 'unavailable'

// Share plain text. Falls back to the clipboard. Native: expo-sharing / Share API.
export async function shareText(title: string, text: string, url?: string): Promise<ShareResult> {
  const nav = globalThis.navigator
  try {
    if (nav?.share) {
      await nav.share({ title, text, url })
      return 'shared'
    }
  } catch (error) {
    if ((error as Error)?.name === 'AbortError') return 'cancelled'
  }
  return (await copyText(url ? text + ' ' + url : text)) ? 'copied' : 'unavailable'
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await globalThis.navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

// Share a generated file (PDF). Returns false when the platform cannot share files.
export async function shareFile(title: string, blob: Blob, filename: string): Promise<ShareResult> {
  const file = new File([blob], filename, { type: blob.type })
  const nav = globalThis.navigator
  if (!nav?.canShare?.({ files: [file] })) return 'unavailable'
  try {
    await nav.share({ title, files: [file] })
    return 'shared'
  } catch (error) {
    return (error as Error)?.name === 'AbortError' ? 'cancelled' : 'unavailable'
  }
}

// Save generated data as a download. Native: expo-file-system + expo-sharing.
export function saveFile(data: BlobPart, filename: string, type: string): void {
  const url = URL.createObjectURL(new Blob([data], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// External links: maps, phone and mail. Native: expo-linking.
export function openExternal(url: string): void {
  globalThis.open?.(url, '_blank', 'noopener,noreferrer')
}

export const VENUE_MAPS_QUERY = 'District 1 Jubail'

export const mapsUrl = (query = VENUE_MAPS_QUERY) =>
  'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query)

// Query-string demo switches (?demoPayment, ?demoMembership). Native: deep-link params or a debug menu.
export function demoParam(name: string): string | null {
  try {
    return new URLSearchParams(globalThis.location?.search || '').get(name)
  } catch {
    return null
  }
}

// Local photo picking. Returns an object URL the caller must release with releasePhoto.
// Native: expo-image-picker returns a file URI instead.
export const photoRules = { types: ['image/jpeg', 'image/png', 'image/webp'], maxBytes: 5 * 1024 * 1024 }
export function readPhoto(file: File): { url: string } | { error: 'type' } {
  if (!photoRules.types.includes(file.type) || file.size > photoRules.maxBytes) return { error: 'type' }
  return { url: URL.createObjectURL(file) }
}
export const releasePhoto = (url: string | null) => {
  if (url) URL.revokeObjectURL(url)
}
