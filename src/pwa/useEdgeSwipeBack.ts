// RTL-aware leading-edge swipe-to-go-back gesture for drill-down screens.
import { useEffect, useState } from 'react'
import type { RefObject } from 'react'
import { haptic } from '../platform/haptics'

export function useEdgeSwipeBack({
  enabled,
  rtl,
  containerRef,
  onBack,
}: {
  enabled: boolean
  rtl: boolean
  containerRef: RefObject<HTMLElement | null>
  onBack: () => void
}): number {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const el = containerRef.current
    if (!el || !enabled) {
      setProgress(0)
      return
    }

    let tracking = false
    let locked = false
    let startX = 0
    let startY = 0
    let startTime = 0
    let lastDx = 0

    const activeScreen = () => el.querySelector<HTMLElement>('.screen:not([hidden])')

    const onStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return
      if (document.querySelector('dialog[open]')) return
      const target = event.target as HTMLElement | null
      if (target?.closest('input, textarea, select, [contenteditable]')) return
      const rect = el.getBoundingClientRect()
      const x = event.touches[0].clientX
      const edgeDist = rtl ? rect.right - x : x - rect.left
      if (edgeDist < 0 || edgeDist > 28) return
      tracking = true
      locked = false
      startX = x
      startY = event.touches[0].clientY
      startTime = Date.now()
      lastDx = 0
    }

    const onMove = (event: TouchEvent) => {
      if (!tracking || event.touches.length !== 1) return
      const rawDx = rtl ? startX - event.touches[0].clientX : event.touches[0].clientX - startX
      const dy = Math.abs(event.touches[0].clientY - startY)
      if (!locked) {
        if (dy > 12 && dy > Math.abs(rawDx)) {
          tracking = false
          return
        }
        if (rawDx < 10) return
        locked = true
      }
      lastDx = Math.max(0, rawDx)
      const screen = activeScreen()
      if (screen) {
        screen.style.transition = 'none'
        const shift = (rtl ? -1 : 1) * Math.min(lastDx * 0.32, 72)
        screen.style.transform = `translate3d(${shift}px, 0, 0)`
      }
      setProgress(Math.min(1, lastDx / 88))
      if (event.cancelable) event.preventDefault()
    }

    const onEnd = () => {
      if (!tracking) return
      tracking = false
      const screen = activeScreen()
      if (screen) {
        screen.style.transition = 'transform 180ms cubic-bezier(0.2, 0, 0, 1)'
        screen.style.transform = ''
        setTimeout(() => {
          screen.style.transition = ''
        }, 190)
      }
      setProgress(0)
      if (!locked) return
      locked = false
      const velocity = lastDx / Math.max(1, Date.now() - startTime)
      if (lastDx >= 72 || (lastDx >= 36 && velocity > 0.45)) {
        haptic('tap')
        onBack()
      }
    }

    el.addEventListener('touchstart', onStart, { passive: true })
    el.addEventListener('touchmove', onMove, { passive: false })
    el.addEventListener('touchend', onEnd, { passive: true })
    el.addEventListener('touchcancel', onEnd, { passive: true })
    return () => {
      el.removeEventListener('touchstart', onStart)
      el.removeEventListener('touchmove', onMove)
      el.removeEventListener('touchend', onEnd)
      el.removeEventListener('touchcancel', onEnd)
      const screen = activeScreen()
      if (screen) {
        screen.style.transform = ''
        screen.style.transition = ''
      }
      setProgress(0)
    }
  }, [enabled, rtl, containerRef, onBack])

  return progress
}
