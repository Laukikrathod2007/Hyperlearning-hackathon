// Each exhibit supplies a camera in local units. The room renderer handles
// navigation and fitting the view to the responsive document.
const tau = Math.PI * 2
const gold = 0xffcf83,
  amber = 0xff7532,
  ivory = 0xfff3ce
function studio(T) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(38, 1, 0.06, 95)
  const rig = new T.Group()
  scene.add(rig, new T.HemisphereLight(0xffefd2, 0x582116, 1.3))
  for (const [color, intensity, x, y, z] of [
    [0xffedd2, 3, 3, 5, 3],
    [0xff7324, 4, -4, -1, 2],
    [0xffc59d, 5, 2, 2, -3],
  ]) {
    const light = new T.DirectionalLight(color, intensity)
    light.position.set(x, y, z)
    scene.add(light)
  }
  const fit = (width, height) => {
    camera.position.z = Math.max(height, width / camera.aspect) * 1.46
  }
  return { scene, camera, rig, fit }
}
function line(T, group, points, color, opacity = 1) {
  const geometry = new T.BufferGeometry().setFromPoints(points)
  const stroke = new T.Line(
    geometry,
    new T.LineBasicMaterial({
      transparent: true,
      color,
      opacity,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  group.add(stroke)
  return stroke
}
function ball(T, group, size, color) {
  const bead = new T.Mesh(
    new T.SphereGeometry(size, 20, 16),
    new T.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.42,
      metalness: 0.3,
      roughness: 0.21,
    }),
  )
  group.add(bead)
  return bead
}
function dust(T, group, points, color, size, opacity) {
  const geom = new T.BufferGeometry().setFromPoints(points)
  const cloud = new T.Points(
    geom,
    new T.PointsMaterial({
      size,
      color,
      opacity,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  group.add(cloud)
  return cloud
}

// An exploded archive. The active leaf lifts out of its stack.
export function archive(T) {
  const { scene, camera, rig, fit } = studio(T)
  const pages = [],
    paper = new T.Color(ivory)
  for (let i = 0; i < 28; i++) {
    const sheet = new T.Mesh(
      new T.BoxGeometry(3.5, 0.025, 2.31),
      new T.MeshStandardMaterial({ color: 0x754323, metalness: 0.68, roughness: 0.32 }),
    )
    const rim = new T.LineSegments(
      new T.EdgesGeometry(sheet.geometry),
      new T.LineBasicMaterial({ color: gold, transparent: true, opacity: 0.43 }),
    )
    sheet.add(rim)
    rig.add(sheet)
    pages.push(sheet)
  }
  let active = 0
  return {
    scene,
    camera,
    draw(time, { index }, x, y, ease) {
      fit(6.15, 4.85)
      active += (index - active) * ease
      rig.rotation.set(0.43 + y * 0.44, -0.32 + x * 1.2 + Math.sin(time * 0.45) * 0.24, 0.06)
      pages.forEach((sheet, i) => {
        const j = i / 7,
          distance = j - active - 0.46
        const lifted = Math.exp(-distance * distance * 14)
        sheet.position.set(
          0.44 * Math.sin(j * 1.5 + time * 0.5) + 0.44 * lifted,
          (j - 2) * 0.59 + 0.33 * Math.tanh(distance * 9),
          0.5 * lifted,
        )
        sheet.rotation.y = 0.38 * Math.sin(j * 1.2 + time * 0.4) + lifted * 0.32
        sheet.material.color.setHex(0x683616).lerp(paper, lifted)
        sheet.material.emissive.setHex(amber).multiplyScalar(0.34 * lifted)
      })
    },
  }
}

// Applications follow one orbital arc, with a moving sun for the inspected stage.
export function transit(T) {
  const { scene, camera, rig, fit } = studio(T)
  const path = (u, v = 0) =>
    new T.Vector3(
      (u - 0.5) * 8,
      1.24 * Math.sin(Math.PI * u) - 0.8 + v * 0.28 * Math.cos(u * 6),
      0.9 * Math.sin(tau * u) + v * 0.65,
    )
  for (let i = -16; i <= 16; i++) {
    line(
      T,
      rig,
      Array.from({ length: 150 }, (_, k) => path(k / 149, i / 16)),
      i === 0 ? ivory : gold,
      i === 0 ? 0.87 : 0.14,
    )
  }
  const nodes = Array.from({ length: 10 }, () => ball(T, rig, 0.11, ivory))
  const sun = ball(T, rig, 0.24, amber)
  const halo = dust(
    T,
    sun,
    Array.from({ length: 1300 }, (_, i) => {
      const a = i * 2.4,
        r = 0.34 + Math.random() ** 3 * 0.37
      return new T.Vector3(Math.cos(a) * r, Math.sin(a) * r, (Math.random() - 0.5) * 0.18)
    }),
    gold,
    0.027,
    0.85,
  )
  let position = 0
  return {
    scene,
    camera,
    draw(t, { index, count }, x, y, ease) {
      fit(10.8, 3.8)
      const n = Math.max(1, count - 1)
      position += (index / n - position) * ease
      nodes.forEach((b, i) => {
        b.visible = i < count
        b.position.copy(path(i / n))
      })
      sun.position.copy(path(position))
      halo.rotation.set(0.53 + 0.3 * Math.cos(t), 0.4 + x, t * 0.42)
      rig.rotation.set(y * 0.54, x * 0.65, 0.06 * Math.cos(t * 0.6))
    },
  }
}

// A point globe with great-circle routes converging on the chosen role.
export function atlas(T) {
  const { scene, camera, rig, fit } = studio(T)
  const sphere = (i, n, r) => {
    const y = 1 - (2 * (i + 0.5)) / n,
      a = i * 2.399963,
      d = Math.sqrt(1 - y * y)
    return new T.Vector3(Math.cos(a) * d, y, Math.sin(a) * d).multiplyScalar(r)
  }
  const shell = new T.Mesh(new T.SphereGeometry(1.42, 48, 32), new T.MeshBasicMaterial({ color: 0x130e0a }))
  rig.add(shell)
  const sites = Array.from({ length: 15000 }, (_, i) => sphere(i, 15000, 1.46)).filter(
    ({ x, y, z }) =>
      Math.sin(6 * x + y) * Math.cos(4 * y + z) + 0.42 * Math.sin(9 * z + 6 * y) + 0.13 * Math.cos(25 * x) >
      0.06,
  )
  dust(T, rig, sites, gold, 0.024, 0.85)
  for (let j = 0; j < 7; j++) {
    const ring = Array.from(
      { length: 180 },
      (_, i) =>
        new T.Vector3(1.93 * Math.sin((i * tau) / 179), 0.13 * j - 0.37, 1.93 * Math.cos((i * tau) / 179)),
    )
    line(T, rig, ring, gold, 0.21).rotation.z = 0.28
  }
  const sources = Array.from({ length: 4 }, (_, i) =>
    new T.Vector3(Math.sin((i * Math.PI) / 2), 0.19 * Math.cos(i), Math.cos((i * Math.PI) / 2)).normalize(),
  )
  const arcs = sources.map((origin, j) => {
    const routes = new T.Group()
    rig.add(routes)
    const ends = Array.from({ length: 12 }, (_, i) => {
      const end = sphere(i, 12, 1)
      const pts = Array.from({ length: 80 }, (_, k) =>
        origin
          .clone()
          .lerp(end, k / 79)
          .normalize()
          .multiplyScalar(1.48 + Math.sin((k / 79) * Math.PI) * 0.53),
      )
      line(T, routes, pts, i % 2 ? amber : ivory, 0.63)
      return { pts, b: ball(T, routes, 0.027, gold) }
    })
    ball(T, routes, 0.08, ivory).position.copy(origin).multiplyScalar(1.49)
    return { routes, ends }
  })
  let turn = 0
  return {
    scene,
    camera,
    draw(t, { index }, x, y, ease) {
      fit(5.2, 4.2)
      turn += (index - turn) * ease
      rig.rotation.set(0.23 + y * 0.57, (-turn * Math.PI) / 2 + 0.24 * Math.sin(t * 0.45) + x * 1.45, -0.18)
      arcs.forEach(({ routes, ends }, j) => {
        routes.visible = j === index
        if (routes.visible)
          ends.forEach(({ pts, b }, i) => b.position.copy(pts[Math.floor((t * 23 + i * 17) % 80)]))
      })
    },
  }
}

// The code sample controls a wave of light through a three-dimensional grid.
export function lattice(T) {
  const { scene, camera, rig, fit } = studio(T)
  const cells = new T.InstancedMesh(
    new T.BoxGeometry(0.24, 0.24, 0.24),
    new T.MeshStandardMaterial({ metalness: 0.52, roughness: 0.27 }),
    729,
  )
  rig.add(cells)
  const node = new T.Object3D(),
    cold = new T.Color(0x53351c),
    lit = new T.Color(ivory),
    tint = new T.Color()
  let level = 0
  return {
    scene,
    camera,
    draw(time, { status, length }, x, y, ease) {
      fit(5.6, 5.6)
      level += ((status === 'idle' ? 0 : status === 'running' ? 1 : 0.53) - level) * ease
      rig.rotation.set(0.51 + y * 0.76, -0.62 + time * 0.21 + x + 0.4 * level, 0.12)
      for (let i = 0; i < 729; i++) {
        const a = (i % 9) - 4,
          b = (((i / 9) | 0) % 9) - 4,
          c = ((i / 81) | 0) - 4
        const glow = Math.pow(
          0.5 + 0.5 * Math.sin(0.65 * a + 0.42 * b + c * 0.38 + length * 0.32 - time * (1.2 + level * 3)),
          5,
        )
        node.position.set(a, b, c).multiplyScalar(0.35 + level * 0.06)
        node.scale.setScalar(0.29 + 0.8 * glow)
        node.updateMatrix()
        cells.setMatrixAt(i, node.matrix)
        cells.setColorAt(i, tint.copy(cold).lerp(lit, glow))
      }
      cells.instanceMatrix.needsUpdate = cells.instanceColor.needsUpdate = true
    },
  }
}

// Three bands twist into a different knot for each candidate.
export function signature(T) {
  const { scene, camera, rig, fit } = studio(T)
  const threads = Array.from({ length: 39 }, (_, i) =>
    line(
      T,
      rig,
      Array.from({ length: 240 }, () => new T.Vector3()),
      [ivory, amber, gold][i % 3],
      0.32,
    ),
  )
  let phase = 0
  return {
    scene,
    camera,
    draw(t, { index, scores }, x, y, ease) {
      fit(5, 4.1)
      phase += (index - phase) * ease
      rig.rotation.set(0.32 + y, 0.23 * Math.sin(0.6 * t) + x, phase * 0.8 + 0.12 * t)
      threads.forEach((thread, j) => {
        const p = thread.geometry.attributes.position,
          band = j % 3
        for (let k = 0; k < p.count; k++) {
          const u = (k * tau) / (p.count - 1)
          const b = u * 3 + phase + 0.28 * t + (tau * band) / 3 + j * 0.033
          const r = 1.24 + 0.51 * Math.sin(b) + 0.07 * Math.cos(u * 5 + t)
          p.setXYZ(k, Math.cos(2 * u) * r, Math.sin(2 * u) * r, (0.8 * Math.cos(b) * scores[band]) / 100)
        }
        p.needsUpdate = true
        thread.frustumCulled = false
      })
    },
  }
}

// An aperture formed by overlapping leaves opens on a new slide.
export function aperture(T) {
  const { scene, camera, rig, fit } = studio(T)
  const blades = new T.InstancedMesh(
    new T.SphereGeometry(1, 24, 14),
    new T.MeshStandardMaterial({ metalness: 0.78, roughness: 0.27 }),
    76,
  )
  const dummy = new T.Object3D(),
    tint = new T.Color()
  rig.add(blades)
  let fold = 0
  return {
    scene,
    camera,
    draw(t, { slide, index, score }, x, y, ease) {
      fit(6.1, 5.9)
      fold += (slide + index * 0.42 + score * 0.01 - fold) * ease
      rig.rotation.set(0.45 + y, 0.36 + x, fold * 0.76 + t * 0.09)
      for (let i = 0; i < 76; i++) {
        const a = (tau * i) / 76,
          r = 1.49 + 0.15 * Math.sin(a * 3 + t * 0.42)
        dummy.position.set(r * Math.cos(a), r * Math.sin(a), 0.35 * Math.sin(a * 4 + fold))
        dummy.rotation.set(
          0.32 + Math.sin(a * 3 + fold) * 0.55,
          0.65 * Math.sin(a * 2 + t * 0.25),
          a + 0.62 + 0.56 * Math.cos(fold),
        )
        dummy.scale.set(0.94, 0.043, 0.43)
        dummy.updateMatrix()
        blades.setMatrixAt(i, dummy.matrix)
        blades.setColorAt(
          i,
          tint.setHSL(0.085 + 0.048 * Math.sin(a + fold), 0.72, 0.54 + 0.16 * Math.sin(5 * a + fold)),
        )
      }
      blades.instanceMatrix.needsUpdate = blades.instanceColor.needsUpdate = true
    },
  }
}

// Preserve the horizontal date scale. Contours recede into the history.
export function seismograph(T) {
  const { scene, camera, rig, fit } = studio(T)
  const contours = Array.from({ length: 45 }, (_, i) =>
    line(
      T,
      rig,
      Array.from({ length: 450 }, () => new T.Vector3()),
      i % 9 === 0 ? ivory : gold,
      i === 0 ? 0.92 : 0.26,
    ),
  )
  const trace = line(T, rig, [new T.Vector3(), new T.Vector3()], amber)
  const marker = ball(T, rig, 0.053, ivory)
  let lastData = null,
    position = 0
  return {
    scene,
    camera,
    draw(t, { data, max, day }, x, y, ease) {
      fit(0, 4.2)
      const width = 4.2 * camera.aspect
      if (lastData !== data || rig.userData.width !== width) {
        lastData = data
        rig.userData.width = width
        contours.forEach((thread, i) => {
          const pos = thread.geometry.attributes.position
          for (let k = 0; k < pos.count; k++) {
            const u = k / (pos.count - 1),
              d = u * (data.length - 1),
              j = Math.floor(d)
            const sample =
              data[j].commits + (data[Math.min(j + 1, data.length - 1)].commits - data[j].commits) * (d - j)
            const decay = 1 - i / 50
            pos.setXYZ(
              k,
              (u - 0.5) * width * (1 + i * 0.016),
              -1.32 + i * 0.062 + (sample / max) * decay * 2.2,
              -i * 0.1,
            )
          }
          thread.frustumCulled = false
          pos.needsUpdate = true
        })
      }
      position += (day / (data.length - 1) - position) * ease
      const posX = (position - 0.5) * width
      marker.position.set(posX, -1.32 + (data[day].commits / max) * 2.2, 0.01)
      marker.scale.setScalar(1.3 + 0.3 * Math.sin(t * 4))
      const p = trace.geometry.attributes.position
      p.setXYZ(0, posX, -1.6, 0)
      p.setXYZ(1, posX, 1.76, 0)
      p.needsUpdate = true
      trace.frustumCulled = false
      rig.rotation.x = y * 0.2
    },
  }
}

// Five undulating race paths. The leading light on each has the team's
// normalized score as its finishing position.
export function race(T) {
  const { scene, camera, rig, fit } = studio(T)
  const size = new T.Vector3()
  const lanes = Array.from({ length: 5 }, (_, i) => {
    const path = (u) =>
      new T.Vector3(9 * u - 4.5, Math.sin(u * 5.6) * 0.86 + (2 - i) * 0.48, -1.7 * Math.cos(u * 5.6))
    const strands = Array.from({ length: 9 }, (_, j) => {
      const strand = line(
        T,
        rig,
        Array.from({ length: 130 }, (_, k) => path(k / 129)),
        j === 4 ? ivory : gold,
        0.22,
      )
      strand.position.y = (j - 4) * 0.021
      return strand
    })
    return { path, strands, orb: ball(T, rig, 0.084, ivory), pulse: ball(T, rig, 0.045, amber) }
  })
  return {
    scene,
    camera,
    draw(t, { index, scores }, x, y, ease) {
      fit(10.4, 4.8)
      rig.rotation.set(0.27 + y * 0.65, x * 0.7, 0.31)
      lanes.forEach(({ path, strands, pulse, orb }, i) => {
        const active = i === index
        const finish = (scores[i] - 60) / 40
        orb.position.copy(path(finish))
        orb.scale.lerp(size.setScalar(active ? 2 : 1), ease)
        pulse.position.copy(path(((t * 0.32 + i / 5) % 1) * finish))
        strands.forEach((l, j) => {
          l.geometry.setDrawRange(0, Math.ceil(130 * finish))
          l.material.opacity = active ? (j === 4 ? 1 : 0.43) : 0.13
        })
      })
    },
  }
}
