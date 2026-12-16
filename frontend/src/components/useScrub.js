import { useRef } from 'react'

// Keep scrolling on the page until a horizontal gesture has actually started.
export function useScrub(value, select, length) {
  const gesture = useRef(null)
  const suppressClick = useRef(false)

  function end(event, cancelled) {
    const start = gesture.current
    if (!start || start.id !== event.pointerId) return
    gesture.current = null
    const row = event.currentTarget
    row.style.removeProperty('--scrub')
    delete row.dataset.dragging
    if (cancelled) select(start.value)
  }

  return {
    onPointerDown(event) {
      if (!event.isPrimary || event.button !== 0) return
      suppressClick.current = false
      const rect = event.currentTarget.getBoundingClientRect()
      gesture.current = { value, id: event.pointerId, x: event.clientX, rect }
      const target = event.target.closest('button') || event.currentTarget
      target.setPointerCapture(event.pointerId)
    },
    onPointerMove(event) {
      const start = gesture.current
      if (!start || start.id !== event.pointerId) return
      if (!suppressClick.current && Math.abs(event.clientX - start.x) < 5) return
      suppressClick.current = true
      const row = event.currentTarget
      const raw = ((event.clientX - start.rect.left) / start.rect.width) * length - 0.5
      const bounded = Math.max(0, Math.min(length - 1, raw))
      row.dataset.dragging = 'true'
      row.style.setProperty('--scrub', bounded)
      const closest = Math.round(bounded)
      if (closest !== value) select(closest)
    },
    onPointerUp: (event) => end(event, false),
    onPointerCancel: (event) => end(event, true),
    onLostPointerCapture: (event) => end(event, true),
    onClickCapture(event) {
      if (suppressClick.current && event.detail) event.stopPropagation()
    },
    onKeyDown(event) {
      const choices = { ArrowLeft: value - 1, ArrowRight: value + 1, Home: 0, End: length - 1 }
      if (!Object.hasOwn(choices, event.key)) return
      event.preventDefault()
      const next = Math.max(0, Math.min(length - 1, choices[event.key]))
      select(next)
      event.currentTarget.querySelectorAll('button')[next].focus({ preventScroll: true })
    },
  }
}
