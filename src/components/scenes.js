// Elevation samples double as coordinates for the moving trail marker.
export function mountains(T) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(40, 1, 0.1, 80)
  const geometry = new T.PlaneGeometry(10, 7, 88, 62)
  geometry.rotateX(-Math.PI / 2)
  const points = geometry.attributes.position
  const surface = new T.Mesh(geometry, new T.MeshBasicMaterial({ color: 0x261c13 }))
  const lines = new T.Mesh(
    geometry,
    new T.MeshBasicMaterial({ wireframe: true, color: 0xf3c290, transparent: true, opacity: 0.34 }),
  )
  lines.position.y = 0.009
  const marker = new T.Mesh(new T.SphereGeometry(0.14, 20, 16), new T.MeshBasicMaterial({ color: 0xff6524 }))
  const trail = new T.InstancedMesh(
    new T.SphereGeometry(0.044, 8, 6),
    new T.MeshBasicMaterial({ color: 0xffdfaa }),
    51,
  )
  trail.frustumCulled = false
  const matrix = new T.Matrix4()
  scene.add(surface, lines, marker, trail)
  let progress = 0,
    seed = 0
  function altitude(x, z) {
    const k = seed * 0.7
    return (
      2.9 * Math.exp(-0.48 * ((x - 1) ** 2 + (z + 0.8) ** 2)) +
      1.55 * Math.exp(-0.65 * ((x + 2) ** 2 + (z + 1.5) ** 2)) +
      0.29 * Math.sin(x * 2 + k) * Math.cos(z * 2.4 + k) +
      0.12 * Math.cos(3 * x - 4 * z + k)
    )
  }
  function waypoint(t) {
    const x = -3.6 + 4.6 * t + 0.4 * Math.sin(t * 10)
    const z = 2.4 - 3.2 * t + 0.45 * Math.sin(t * 6.28)
    return [x, altitude(x, z) + 0.1, z]
  }
  return {
    camera,
    scene,
    draw(time, value, x, y, ease) {
      progress += (value.progress - progress) * ease
      if (geometry.userData.built !== true || Math.abs(value.index - seed) > 0.001) {
        seed += (value.index - seed) * ease
        for (let i = 0; i < points.count; i++) points.setY(i, altitude(points.getX(i), points.getZ(i)))
        points.needsUpdate = true
        geometry.userData.built = true
        for (let i = 0; i <= 50; i++) trail.setMatrixAt(i, matrix.makeTranslation(...waypoint(i / 50)))
        trail.instanceMatrix.needsUpdate = true
      }
      trail.count = Math.floor(progress * 50) + 1
      marker.position.set(...waypoint(progress))
      marker.scale.setScalar(1 + 0.12 * Math.sin(time * 4))
      camera.position.set(1.5 * Math.sin(time * 0.23) + x * 3, 5 + y * 2, 8 + 1 / camera.aspect)
      camera.lookAt(0, 0.95, 0)
    },
  }
}

// A ribbon of luminous threads responds to the clock and the selected prompt.
export function soundField(T) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(40, 1, 0.1, 40)
  camera.position.z = 7
  const coords = []
  for (let i = 0; i < 85; i++)
    for (let j = 0; j < 192; j++) {
      coords.push(j / 192 - 0.5, i / 84 - 0.5, 0, (j + 1) / 192 - 0.5, i / 84 - 0.5, 0)
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  const uniforms = {
    tick: { value: 0 },
    power: { value: 0 },
    theme: { value: 0 },
    w: { value: 0 },
    cursor: { value: 0 },
  }
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms,
    vertexShader: `
      uniform float tick, power, theme, w, cursor;
      varying float edge; varying vec3 shade;
      void main(){
        float x=position.x*10., v=position.y;edge=1.-smoothstep(.36,.5,abs(position.x));
        float a=x*1.3+v*3.+tick;
        float b=sin(a*.7+theme+cursor)*cos(x*1.55-tick*.52);
        float y=(.8+power*.42)*b+v*.58+.22*sin(a*2.+tick+v);
        shade=mix(vec3(.94,.24,.06),vec3(.99,.84,.46),.5+.48*sin(x*.75+theme+v));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x*w*5.48,y,sin(a)*.86,1.);
      }`,
    fragmentShader: `
      varying float edge; varying vec3 shade;
      void main(){gl_FragColor=vec4(shade,.42*edge);}
    `,
  })
  const waves = new T.LineSegments(geo, mat)
  waves.frustumCulled = false
  scene.add(waves)
  return {
    camera,
    scene,
    draw(time, { index, running }, x, y, ease) {
      uniforms.tick.value = time * 0.85
      uniforms.w.value = camera.aspect
      uniforms.power.value += (Number(running) - uniforms.power.value) * ease
      uniforms.theme.value += (index * 1.5 - uniforms.theme.value) * ease
      uniforms.cursor.value = x * 2
      waves.rotation.x = y * 0.55
    },
  }
}

// Five particle clusters exchange streaks as the replay advances.
export function constellation(T) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(42, 1, 0.1, 50)
  const geometry = new T.BufferGeometry()
  const total = 10000,
    positions = new T.Float32BufferAttribute(new Float32Array(total * 3), 3)
  const colors = new T.Float32BufferAttribute(new Float32Array(total * 3), 3)
  geometry.setAttribute('position', positions)
  geometry.setAttribute('color', colors)
  const stars = new T.Points(
    geometry,
    new T.PointsMaterial({
      vertexColors: true,
      size: 0.032,
      opacity: 0.86,
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
    }),
  )
  stars.frustumCulled = false
  scene.add(stars)
  const seeds = Array.from({ length: total }, (_, i) => {
    const theta = i * 2.39996,
      h = (2 * (i % 2000)) / 1999 - 1,
      r = Math.sqrt(1 - h * h)
    const rad = 0.42 + Math.random() * 0.17
    return [r * Math.cos(theta) * rad, h * rad, r * Math.sin(theta) * rad]
  })
  let phase = 0,
    spin = 0,
    merge = 0
  return {
    camera,
    scene,
    draw(time, { current, playing, completed, count = 5 }, x, y, ease) {
      phase += (current - phase) * ease
      merge += (Number(completed) - merge) * ease
      spin += (time - spin) * ease
      const clusters = Math.min(5, count)
      const increment = (2 * Math.PI) / clusters
      geometry.setDrawRange(0, clusters * 2000)
      const turn = phase * increment
      for (let j = 0; j < clusters; j++) {
        const angle = j * increment + Math.PI / 2
        const dx = Math.cos(angle) * (clusters === 1 ? 0 : 1.64) * (1 - merge),
          dy = Math.sin(angle) * 1.64 * (1 - merge)
        const active = Math.max(0, 1 - Math.abs(phase - j))
        const scale = 1 + active * 0.52 + 0.06 * Math.sin(spin * 2 + j) + merge * 0.82
        const rot = spin * 0.38 + j
        const c = Math.cos(rot),
          s = Math.sin(rot)
        for (let i = j * 2000; i < (j + 1) * 2000; i++) {
          const [a, b, z] = seeds[i]
          const bridge = i % 9 === 0
          const f = bridge ? (i * 0.618 + spin * (playing ? 0.52 : 0.06)) % 1 : 1
          positions.setXYZ(
            i,
            dx * f + scale * (a * c - z * s) * f,
            dy * f + scale * b * f,
            (a * s + z * c) * scale * f + 0.24 * Math.cos(angle - turn),
          )
          colors.setXYZ(i, 0.75 + 0.2 * f, 0.37 + 0.4 * active, 0.12 + 0.38 * merge)
        }
      }
      positions.needsUpdate = colors.needsUpdate = true
      stars.rotation.set(0.18 + y * 0.54, x * 0.78, -turn + Math.sin(time * 0.26) * 0.16)
      camera.position.z = (7.3 - merge * 2) / Math.min(1, camera.aspect)
    },
  }
}
