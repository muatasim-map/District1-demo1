// Shared touch drag-to-dismiss behavior for <dialog> bottom sheets.
import { useEffect } from 'react'
import type { RefObject } from 'react'
import { haptic } from '../platform/haptics'

export function useSheetDrag(dialogRef: RefObject<HTMLDialogElement | null>, open: boolean, onClose: () => void): void {
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || !open) return
    dialog.style.transform = ''
    dialog.style.transition = ''

    let active = false
    let dragging = false
    let startX = 0
    let startY = 0
    let startTime = 0
    let lastDy = 0

    const onStart = (event: TouchEvent) => {
      if (event.touches.length !== 1 || dialog.scrollTop > 1) return
      const target = event.target as HTMLElement | null
      if (target?.closest('input[type="range"], textarea, select')) return
      active = true
      dragging = false
      startX = event.touches[0].clientX
      startY = event.touches[0].clientY
      startTime = Date.now()
      lastDy = 0
    }

    const onMove = (event: TouchEvent) => {
      if (!active || event.touches.length !== 1) return
      const dx = event.touches[0].clientX - startX
      const dy = event.touches[0].clientY - startY
      if (!dragging) {
        if (dy < 8) return
        if (Math.abs(dx) > dy || dialog.scrollTop > 1) {
          active = false
          return
        }
        dragging = true
        dialog.style.transition = 'none'
      }
      lastDy = Math.max(0, dy)
      dialog.style.transform = `translate3d(0, ${lastDy}px, 0)`
      if (event.cancelable) event.preventDefault()
    }

    const onEnd = () => {
      if (!active) return
      active = false
      if (!dragging) return
      dragging = false
      const elapsed = Math.max(1, Date.now() - startTime)
      const velocity = lastDy / elapsed
      dialog.style.transition = 'transform 200ms cubic-bezier(0.2, 0, 0, 1)'
      if (lastDy > 88 || (lastDy > 28 && velocity > 0.45)) {
        haptic('tap')
        dialog.style.transform = 'translate3d(0, 100%, 0)'
        setTimeout(() => {
          dialog.style.transform = ''
          dialog.style.transition = ''
          onClose()
        }, 160)
      } else {
        dialog.style.transform = ''
      }
    }

    dialog.addEventListener('touchstart', onStart, { passive: true })
    dialog.addEventListener('touchmove', onMove, { passive: false })
    dialog.addEventListener('touchend', onEnd, { passive: true })
    dialog.addEventListener('touchcancel', onEnd, { passive: true })
    return () => {
      dialog.removeEventListener('touchstart', onStart)
      dialog.removeEventListener('touchmove', onMove)
      dialog.removeEventListener('touchend', onEnd)
      dialog.removeEventListener('touchcancel', onEnd)
      dialog.style.transform = ''
      dialog.style.transition = ''
    }
  }, [dialogRef, open, onClose])
}
