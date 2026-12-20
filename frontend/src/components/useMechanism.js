import { useRef } from 'react'
import { useReducedMotion } from 'framer-motion'

// Each mechanism keeps its own last detent. Feedback follows the user's
// finger, never an animation or a selection restored from an enquiry.
export function useMechanism(paused) {
  const reduced = useReducedMotion()
  const last = useRef(-Infinity)
  const still = paused || reduced
  function tick(touch, duration = 6) {
    if (!touch || still || !navigator.vibrate) return
    const now = performance.now()
    if (now - last.current > 55) {
      last.current = now
      navigator.vibrate(duration)
    }
  }
  return { still, tick }
}

export const clamp = (n, low, high) => Math.max(low, Math.min(high, n))

// Keep vertical scroll native, even on a knob or the middle of the cable.
// Losing capture is the same as cancelling. A tap is handled by onClick
// so keyboards and assistive technology get the same action.
export function usePull({ start, move, release, tap }) {
  const hand = useRef(null)
  const suppress = useRef(false)
  const touch = useRef(false)
  function end(e, cancel) {
    const state = hand.current
    if (!state || state.id !== e.pointerId) return
    hand.current = null
    suppress.current = state.moved || cancel
    release(state, cancel, e)
  }
  return {
    onPointerDown(e) {
      if (hand.current || !e.isPrimary || e.button !== 0) return
      const root = e.currentTarget
      const bounds = root.getBoundingClientRect()
      touch.current = e.pointerType === 'touch'
      suppress.current = false
      hand.current = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        last: e.clientX,
        dx: 0,
        velocity: 0,
        time: e.timeStamp,
        bounds,
        moved: false,
        touch: touch.current,
        ...start(e, bounds),
      }
      root.setPointerCapture(e.pointerId)
      root.focus({ preventScroll: true })
    },
    onPointerMove(e) {
      const h = hand.current
      if (!h || h.id !== e.pointerId) return
      h.dx = e.clientX - h.x
      if (!h.moved && Math.abs(h.dx) < 4) return
      h.moved = true
      const dt = e.timeStamp - h.time
      if (dt > 0) {
        h.velocity = 0.36 * h.velocity + (0.64 * (e.clientX - h.last)) / dt
        h.last = e.clientX
        h.time = e.timeStamp
      }
      move(h, e)
    },
    onPointerUp: (e) => end(e, false),
    onPointerCancel: (e) => end(e, true),
    onLostPointerCapture: (e) => end(e, true),
    onClick(e) {
      if (!e.detail || !suppress.current) tap(e, !!e.detail && touch.current)
      suppress.current = false
    },
  }
}
