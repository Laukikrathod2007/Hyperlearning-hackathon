import { createContext, useContext, useLayoutEffect, useEffect, useRef, useState } from 'react'

const Flight = createContext(null)
export const useFlight = () => useContext(Flight)

// The camera survives navigation. The page changes the destination, never
// the renderer. Detail views can update a band without remounting the scene.
// The helix at the end of the public tour is the door to the job board.
const destinations = {
  mercor: 5,
  profile: 5.72,
  career: 6.18,
  tracker: 6.64,
  trugen: 7.1,
  skills: 7.34,
  codility: 7.56,
  turing: 8.02,
  recruiter: 8.48,
  pitch: 8.94,
  fraud: 9.4,
  hackathon: 9.86,
  swarm: 10.32,
}

export default function Stage({ view, roleId, children }) {
  const host = useRef(null),
    progress = useRef(0),
    frozen = useRef(false)
  const selection = useRef({ index: 2, flags: [false, false, false, false], hover: -1, labels: [] })
  const [paused, setPaused] = useState(false)
  function preview(target) {
    const state = selection.current
    state.browsing = target
    progress.current = destinations[state.page] ?? 0
    host.current.dispatchEvent(new Event('playchange'))
  }
  function toggle() {
    frozen.current = !frozen.current
    setPaused(frozen.current)
    host.current.dispatchEvent(new Event('playchange'))
  }
  useLayoutEffect(() => {
    const detail = view === 'mercor' && !!roleId
    const state = selection.current
    if (state.page && (state.page !== view || state.detail !== detail)) {
      state.journey = (state.journey || 0) + 1
      if (!frozen.current && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const stage = host.current.parentElement
        stage.dataset.flying = 'true'
        clearTimeout(state.arrive)
        state.arrive = setTimeout(() => delete stage.dataset.flying, 1150)
      }
    }
    state.page = view
    state.browsing = null
    state.detail = detail
    if (view !== 'landing') progress.current = destinations[view] ?? 0
    else if (location.hash === '#match') progress.current = 5
    host.current.dispatchEvent(new Event('playchange'))
  }, [view, roleId])
  useEffect(() => {
    let closed = false,
      dispose
    const el = host.current
    import('./world')
      .then(({ mount }) => {
        if (!closed) dispose = mount(el, progress, frozen, selection)
      })
      .catch(() => el.parentElement?.classList.add('static-world'))
    return () => {
      clearTimeout(selection.current.arrive)
      closed = true
      dispose?.()
    }
  }, [])
  return (
    <Flight.Provider value={{ progress, selection, paused, toggle, preview }}>
      <div
        className="theatre"
        data-scene={view}
        data-detail={view === 'mercor' && !!roleId}
        data-paused={paused}
      >
        <div className="world" aria-hidden="true" ref={host} />
        {children}
      </div>
    </Flight.Provider>
  )
}
