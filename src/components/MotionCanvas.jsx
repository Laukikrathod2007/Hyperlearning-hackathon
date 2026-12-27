import { useLayoutEffect, useRef } from 'react'
import { useFlight } from './Stage'

// A DOM anchor gives the shared renderer the position of this page's subject.
// The active scene survives changes of selection and uses a single frame clock.
export default function MotionCanvas({ create, value, fallback, onScrub, onSelect, label }) {
  const host = useRef(null)
  const drag = useRef(null)
  const flight = useFlight()
  const selection = flight?.selection
  useLayoutEffect(() => {
    if (!selection) return
    const element = host.current
    const state = selection.current
    const slot = { element, create, value, x: 0, y: 0, spin: 0 }
    state.slot = slot
    function refresh() {
      window.dispatchEvent(new Event('skillchange'))
    }
    const size = new ResizeObserver(refresh)
    size.observe(element)
    return () => {
      size.disconnect()
      if (state.slot === slot) {
        state.slot = null
        refresh()
      }
    }
  }, [create])
  useLayoutEffect(() => {
    if (!selection) return
    if (selection.current.slot) selection.current.slot.value = value
    window.dispatchEvent(new Event('skillchange'))
  }, [value])
  function move(event) {
    const slot = selection.current.slot
    if (!slot) return
    const r = event.currentTarget.getBoundingClientRect()
    slot.x = Math.max(-0.5, Math.min(0.5, (event.clientX - r.left) / r.width - 0.5))
    slot.y = (event.clientY - r.top) / r.height - 0.5
    if (onScrub) onScrub(slot.x + 0.5)
    else if (drag.current) {
      const dx = event.clientX - drag.current.last
      drag.current.distance += Math.abs(dx)
      drag.current.last = event.clientX
      slot.spin += dx * 0.011
    }
    window.dispatchEvent(new Event('skillchange'))
  }
  return (
    <div
      className="motion"
      ref={host}
      aria-hidden={onSelect ? undefined : true}
      role={onSelect ? 'button' : undefined}
      aria-label={onSelect ? label : undefined}
      tabIndex={onSelect ? 0 : undefined}
      title={label || 'Drag to rotate'}
      onKeyDown={(e) => {
        if (onSelect && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault()
          onSelect()
        }
      }}
      onPointerDown={(e) => {
        if (e.button !== 0) return
        drag.current = { last: e.clientX, distance: 0 }
        e.currentTarget.setPointerCapture(e.pointerId)
        move(e)
      }}
      onPointerCancel={() => {
        drag.current = null
      }}
      onPointerUp={() => {
        if (drag.current?.distance < 6) onSelect?.()
        drag.current = null
      }}
      onClick={(e) => {
        if (e.detail === 0) onSelect?.()
      }}
      onPointerMove={move}
      onPointerLeave={() => {
        const s = selection.current.slot
        if (s) {
          s.x = s.y = 0
          window.dispatchEvent(new Event('skillchange'))
        }
      }}
    >
      <div>{fallback || <img alt="" src="/favicon.svg" width="60" />}</div>
      {onSelect && <span className="exhibit-hint">{label} ↗</span>}
    </div>
  )
}
