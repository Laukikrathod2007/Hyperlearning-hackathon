import * as T from 'three'

// Four bands correspond to the four requirements of the current role.
// Construct in local space so the labels project from the same anchors.
export function genome() {
  const group = new T.Group()
  const strand = new T.Group()
  group.add(strand)
  const points = [],
    colors = [],
    slots = []
  function at(u, side = 0, offset = 0) {
    const a = u * Math.PI * 3.3 + side * Math.PI + offset
    const r = 0.94 + 0.09 * Math.sin(u * 6.28)
    return new T.Vector3(Math.cos(a) * r, 2.7 - 5.4 * u, Math.sin(a) * r)
  }
  for (let j = 0; j < 2; j++) {
    const hue = j ? 0xff7f36 : 0xffedaf
    for (let k = -3; k <= 3; k++) {
      const path = Array.from({ length: 161 }, (_, i) => at(i / 160, j, k * 0.046))
      const tube = new T.TubeGeometry(new T.CatmullRomCurve3(path), 160, k === 0 ? 0.034 : 0.009, 7, false)
      const mat = new T.MeshStandardMaterial({
        color: hue,
        roughness: 0.21,
        metalness: 0.58,
        emissive: hue,
        emissiveIntensity: k === 0 ? 0.64 : 0.16,
      })
      const wire = new T.Mesh(tube, mat)
      wire.castShadow = true
      strand.add(wire)
    }
    for (let i = 0; i < 5600; i++) {
      const p = at(Math.random(), j, (Math.random() - 0.5) * 0.6)
      const fuzz = 0.4 * Math.random() ** 4
      points.push(p.x + fuzz * (Math.random() - 0.5), p.y, p.z + fuzz * (Math.random() - 0.5))
      colors.push(...(j ? [1, 0.38, 0.17] : [1, 0.83, 0.46]))
    }
  }
  const grain = new T.BufferGeometry()
  grain.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  grain.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  strand.add(
    new T.Points(
      grain,
      new T.PointsMaterial({
        size: 0.021,
        vertexColors: true,
        transparent: true,
        opacity: 0.66,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    ),
  )
  const geo = new T.CylinderGeometry(1, 1, 1, 10)
  const sphere = new T.SphereGeometry(1, 16, 12)
  const up = new T.Vector3(0, 1, 0)
  for (let i = 0; i < 40; i++) {
    const u = (i + 0.5) / 40,
      a = at(u),
      b = at(u, 1)
    const mat = new T.MeshStandardMaterial({
      metalness: 0.4,
      roughness: 0.24,
      color: 0x73675b,
      emissive: 0xffb650,
    })
    const bridge = new T.Mesh(geo, mat)
    bridge.position.lerpVectors(a, b, 0.5)
    bridge.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize())
    bridge.scale.set(0.012, a.distanceTo(b), 0.012)
    strand.add(bridge)
    for (const end of [a, b]) {
      const bead = new T.Mesh(sphere, mat)
      bead.position.copy(end)
      bead.scale.setScalar(0.059)
      strand.add(bead)
    }
    slots.push(mat)
  }
  const levels = [0, 0, 0, 0]
  let pivot = 0
  const anchor = new T.Vector3()
  function draw({ dock, time, selection, camera, ease, x, small, active }) {
    group.visible = active
    if (!active) return
    pivot += (selection.index * 0.97 - pivot) * ease
    group.rotation.z = small ? -Math.PI / 2 : -0.24
    group.position.y = small ? 1.4 : 0
    group.scale.setScalar(small ? 0.76 : 0.91)
    group.rotation.z += dock * (small ? Math.PI : 1.06)
    group.rotation.x = dock * 0.44
    group.position.x = small ? 0 : dock * 0.56
    group.position.y += dock * (small ? 0.9 : 0.22)
    strand.rotation.y = time * 0.34 + pivot + x * 0.8 + dock * Math.PI
    strand.scale.set(1 - dock * 0.32, 1 + dock * 0.21, 1 - dock * 0.32)
    levels.forEach((level, j) => {
      levels[j] += (Number(!!selection.flags[j]) - level) * ease
    })
    slots.forEach((m, i) => {
      const n = Math.floor(i / 10)
      m.emissiveIntensity =
        0.025 + levels[n] * (1.12 + 0.28 * Math.sin(i * 0.68 - time * 4)) + (selection.hover === n ? 0.52 : 0)
      m.color.setHex(levels[n] > 0.5 ? 0xffefc7 : 0x73675b)
    })
    if ((!small || selection.detail) && selection.labels) {
      strand.updateWorldMatrix(true, false)
      camera.updateMatrixWorld()
      selection.labels.forEach((el, i) => {
        if (!el) return
        anchor
          .set(0, 2.7 - (i + 0.5) * 1.35, 0)
          .applyMatrix4(strand.matrixWorld)
          .project(camera)
        el.style.left = (anchor.x + 1) * 50 + '%'
        el.style.top = (1 - anchor.y) * 50 + '%'
      })
    }
  }
  return { group, draw }
}
