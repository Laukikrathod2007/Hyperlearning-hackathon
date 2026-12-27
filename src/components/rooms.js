import * as T from './sceneKit'
import { mountains, soundField, constellation } from './scenes'
import { archive, atlas, signature, lattice, aperture, transit, race, seismograph } from './exhibits'
import { drift } from './Drift'
import { genome } from './Genome'

function helix() {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(40, 1, 0.1, 32)
  const dna = genome()
  scene.add(dna.group, new T.HemisphereLight(0xffecc8, 0xc27943, 2.1))
  return {
    scene,
    camera,
    draw(time, selection, x, y, ease) {
      camera.position.z = 8.5
      dna.draw({ dock: 0, time, selection, camera, ease, x, small: false, active: true })
    },
  }
}

const examples = {
  profile: [archive, { index: 1 }],
  career: [mountains, { index: 0, progress: 0.62 }],
  mercor: [helix, { index: 1, flags: [true, false, true, false] }],
  tracker: [transit, { index: 3, count: 6 }],
  trugen: [soundField, { index: 1, running: false }],
  skills: [lattice, { status: 'running', length: 64 }],
  codility: [lattice, { status: 'idle', length: 100 }],
  turing: [atlas, { index: 1 }],
  recruiter: [signature, { index: 0, scores: [88, 96, 93] }],
  pitch: [aperture, { slide: 0, index: 1, score: 96 }],
  fraud: [
    seismograph,
    {
      data: Array.from({ length: 20 }, (_, i) => ({ commits: 1 + Math.abs(Math.sin(i * 21)) * 9 })),
      day: 7,
      max: 10,
    },
  ],
  hackathon: [race, { scores: [97, 92, 89, 88, 86], index: 2 }],
  swarm: [constellation, { current: 1, playing: true, completed: false }],
}

// One context, one render loop. Keep the outgoing object alive long enough
// to fly through it even after React has replaced the page that measured it.
export function rooms(renderer, host) {
  const field = drift()
  const camera = new T.PerspectiveCamera()
  const veil = new T.Scene()
  const material = new T.MeshBasicMaterial({
    color: 0x090604,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  })
  const shade = new T.Mesh(new T.PlaneGeometry(2, 2), material)
  const flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2)
  flat.position.z = 1
  veil.add(shade)
  const kinds = [
    archive,
    mountains,
    transit,
    soundField,
    lattice,
    atlas,
    signature,
    aperture,
    seismograph,
    race,
    constellation,
  ]
  let active,
    previous,
    preview,
    previewEase = 0

  function free(room) {
    room?.scene.traverse((o) => {
      o.geometry?.dispose()
      o.material?.dispose()
      if (o.isInstancedMesh) o.dispose()
    })
  }
  function paint(room, time, ease, shift, stop) {
    if (!room?.rect || shift >= 1) return
    const { left, top, width: w, height: h } = room.rect
    if (!w || !h || top > host.clientHeight || top + h < 0) return
    const slot = room.slot
    room.x += ((stop ? 0 : slot.x) - room.x) * ease
    room.y += ((stop ? 0 : slot.y) - room.y) * ease
    room.camera.aspect = w / h
    room.draw(time, slot.value, room.x, room.y, ease)
    camera.copy(room.camera)
    camera.position.applyAxisAngle(room.axis, slot.spin + shift * 0.6)
    camera.rotateOnWorldAxis(room.axis, slot.spin + shift * 0.6)
    camera.rotateZ(shift * 0.4)
    camera.updateProjectionMatrix()
    // The departing foreground passes the lens. The incoming subject
    // starts at the vanishing point before resolving into its DOM anchor.
    const scale = room === previous ? 1 + shift * 2 : 1 - shift
    const cx = T.MathUtils.lerp(
      left + w / 2,
      host.clientWidth * (room === previous ? -1.6 : 0.5),
      shift * shift,
    )
    const cy = T.MathUtils.lerp(top + h / 2, host.clientHeight / 2, shift)
    renderer.setViewport(cx - (w * scale) / 2, host.clientHeight - cy - (h * scale) / 2, w * scale, h * scale)
    renderer.clearDepth()
    renderer.render(room.scene, camera)
  }
  function browse(state, time, ease, stop) {
    const [create, value] = examples[state.browsing]
    if (preview?.slot.create !== create) {
      free(preview)
      preview = {
        ...create(T),
        slot: { create, value, x: 0, y: 0, spin: 0 },
        x: 0,
        y: 0,
        axis: new T.Vector3(0, 1, 0),
      }
      previewEase = stop ? 0 : 0.43
    }
    const element = host.parentElement.querySelector('.preview-space')
    if (!element) return
    preview.rect = element.getBoundingClientRect()
    previewEase *= 1 - ease
    paint(preview, time, Math.max(ease, 0.2), previewEase, stop)
    renderer.setViewport(0, 0, host.clientWidth, host.clientHeight)
  }
  function draw(state, time, ease, phase, stop) {
    if (state.browsing) {
      material.opacity = 0.79
      renderer.render(veil, flat)
      browse(state, time, ease, stop)
      return
    }
    if (preview) {
      free(preview)
      preview = null
    }
    const slot = state.slot
    if (slot?.create !== active?.slot.create) {
      if (active) {
        free(previous)
        previous = active
      }
      active = slot ? { ...slot.create(T), slot, x: 0, y: 0, axis: new T.Vector3(0, 1, 0) } : null
    }
    if (active) {
      active.slot = slot
      active.rect = slot.element.getBoundingClientRect()
    }
    if (phase > 0.31) {
      free(previous)
      previous = null
    }
    const showRoom = state.page !== 'landing' && state.page !== 'mercor' && !state.browsing
    const arrival = T.MathUtils.smoothstep(phase, 0.41, 1)
    const exit = T.MathUtils.smoothstep(phase, 0, 0.31)
    material.opacity = 0.88 * Math.max(showRoom ? arrival : 0, previous ? 1 - exit : 0)
    if (material.opacity) renderer.render(veil, flat)
    if (showRoom && active && arrival)
      field.draw(renderer, flat, active, time, kinds.indexOf(active.slot.create), arrival, host, ease)
    if (previous) paint(previous, time, ease, exit, stop)
    if (showRoom) paint(active, time, ease, 1 - arrival, stop)
    if (previous || showRoom) {
      renderer.setViewport(0, 0, host.clientWidth, host.clientHeight)
    }
  }
  return {
    draw,
    dispose() {
      field.dispose()
      free(active)
      free(previous)
      free(preview)
      material.dispose()
      shade.geometry.dispose()
    },
  }
}
