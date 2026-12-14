// Subtle tactile feedback via the Vibration API when supported and motion is not reduced.

export type HapticKind = 'tap' | 'select' | 'success' | 'error'

const PATTERNS: Record<HapticKind, number | number[]> = {
  tap: 8,
  select: 12,
  success: [10, 24, 14],
  error: [18, 28, 18],
}

export function haptic(kind: HapticKind = 'tap'): void {
  try {
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    navigator.vibrate(PATTERNS[kind])
  } catch {
    // Vibration is optional and may be blocked before user gesture.
  }
}
