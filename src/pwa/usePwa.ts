// PWA lifecycle hook: online/offline status, non-blocking SW update toast, and native/iOS install prompt.
import { useCallback, useEffect, useRef, useState } from 'react'
import { registerSW } from 'virtual:pwa-register'
import { storage } from '../platform'
import { haptic } from '../platform/haptics'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const DISMISS_KEY = 'district1.pwa.installDismissed'

const isStandalone = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia?.('(display-mode: standalone)').matches === true ||
    (navigator as { standalone?: boolean }).standalone === true)

const detectIosSafari = () => {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  const ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)
  const safari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua)
  return ios && safari
}

export interface PwaState {
  online: boolean
  onlineToast: boolean
  needRefresh: boolean
  installed: boolean
  canInstall: boolean
  isIosSafari: boolean
  bannerDismissed: boolean
  iosSheetOpen: boolean
  setIosSheetOpen: (open: boolean) => void
  promptInstall: () => Promise<void>
  dismissBanner: () => void
  updateApp: () => void
  dismissUpdate: () => void
}

export function usePwa(): PwaState {
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine))
  const [onlineToast, setOnlineToast] = useState(false)
  const [needRefresh, setNeedRefresh] = useState(false)
  const [installed, setInstalled] = useState(isStandalone)
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [bannerDismissed, setBannerDismissed] = useState(() => storage.read(DISMISS_KEY, false))
  const [iosSheetOpen, setIosSheetOpen] = useState(false)
  const wasOffline = useRef(!online)
  const updateSwRef = useRef<((reloadPage?: boolean) => Promise<void>) | null>(null)

  const isIosSafari = detectIosSafari()

  // Register SW and check for updates when returning to the app in foreground.
  useEffect(() => {
    let lastCheck = 0
    let registration: ServiceWorkerRegistration | undefined

    updateSwRef.current = registerSW({
      immediate: true,
      onNeedRefresh() {
        setNeedRefresh(true)
      },
      onRegisteredSW(_swUrl, reg) {
        registration = reg
      },
    })

    const onVisibility = () => {
      if (document.visibilityState !== 'visible' || !navigator.onLine || !registration) return
      const now = Date.now()
      if (now - lastCheck < 60_000) return
      lastCheck = now
      registration.update().catch(() => {})
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  // Online / offline status tracking with brief reconnect confirmation.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const onOffline = () => {
      wasOffline.current = true
      setOnline(false)
      setOnlineToast(false)
      clearTimeout(timer)
    }
    const onOnline = () => {
      setOnline(true)
      if (wasOffline.current) {
        wasOffline.current = false
        setOnlineToast(true)
        timer = setTimeout(() => setOnlineToast(false), 2600)
      }
    }
    window.addEventListener('offline', onOffline)
    window.addEventListener('online', onOnline)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('offline', onOffline)
      window.removeEventListener('online', onOnline)
    }
  }, [])

  // Installability & standalone detection.
  useEffect(() => {
    const mq = window.matchMedia?.('(display-mode: standalone)')
    const onMode = () => setInstalled(isStandalone())
    const onBeforeInstall = (event: Event) => {
      event.preventDefault()
      setDeferredPrompt(event as BeforeInstallPromptEvent)
    }
    const onInstalled = () => {
      setInstalled(true)
      setDeferredPrompt(null)
      setIosSheetOpen(false)
    }
    mq?.addEventListener?.('change', onMode)
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      mq?.removeEventListener?.('change', onMode)
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const promptInstall = useCallback(async () => {
    haptic('tap')
    if (deferredPrompt) {
      await deferredPrompt.prompt()
      const choice = await deferredPrompt.userChoice
      setDeferredPrompt(null)
      if (choice.outcome === 'accepted') {
        haptic('success')
        setInstalled(true)
      }
      return
    }
    if (isIosSafari) setIosSheetOpen(true)
  }, [deferredPrompt, isIosSafari])

  const dismissBanner = useCallback(() => {
    haptic('tap')
    setBannerDismissed(true)
    storage.write(DISMISS_KEY, true)
  }, [])

  const updateApp = useCallback(() => {
    haptic('select')
    setNeedRefresh(false)
    updateSwRef.current?.(true)
  }, [])

  const dismissUpdate = useCallback(() => {
    haptic('tap')
    setNeedRefresh(false)
  }, [])

  return {
    online,
    onlineToast,
    needRefresh,
    installed,
    canInstall: !installed && (Boolean(deferredPrompt) || isIosSafari),
    isIosSafari,
    bannerDismissed,
    iosSheetOpen,
    setIosSheetOpen,
    promptInstall,
    dismissBanner,
    updateApp,
    dismissUpdate,
  }
}
