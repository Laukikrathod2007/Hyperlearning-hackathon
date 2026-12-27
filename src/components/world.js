import { veil, confluence } from './Veil'
import { genome } from './Genome'
import { rooms } from './rooms'
import * as T from 'three'

// One unit of scroll travels between two gates. The camera approaches each
// through its centre before banking out to reveal the next silhouette.
const spacing = 15
const palette = [0xe2a966, 0xff884d, 0xebd3ac, 0xe87354, 0xd1c99d]
const noise = `
float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
    mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float fbm(vec2 p){
  return .52*noise(p)+.26*noise(p*2.13)+.14*noise(p*4.23)+.08*noise(p*8.07);
}`

// Integrate density along the view ray inside a tapered shaft. Jittering the
// sample locations breaks up banding without a full-resolution post pass.
function shaft(color, clock) {
  const mat = new T.ShaderMaterial({
    uniforms: { tint: { value: color }, clock },
    transparent: true,
    depthWrite: false,
    side: T.BackSide,
    blending: T.AdditiveBlending,
    vertexShader: `varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:
      noise +
      `
      uniform mat4 modelMatrix; uniform vec3 tint;
      uniform float clock;
      varying vec3 v;
      void main(){
        vec3 origin=cameraPosition-modelMatrix[3].xyz;
        vec3 ray=normalize(v-origin);
        float d=length(v-origin);
        float jitter=hash(gl_FragCoord.xy);
        float light=0.;
        for(int i=0;i<14;i++){
          vec3 p=origin+ray*max(0.,d-(float(i)+jitter)*.49);
          float height=clamp((p.y+3.)*.13,0.,1.);
          vec2 q=(p.xz-vec2(.36,.12)*(p.y+1.))/(3.6-2.1*height);
          float density=smoothstep(0.,1.,1.-length(q));
          density*=.35+.65*noise(q*vec2(22.,4.)+clock*.057);
          light+=density*smoothstep(-3.,-1.7,p.y)*(1.-smoothstep(3.,5.,p.y));
        }
        gl_FragColor=vec4(tint*light*.029,1.);
      }`,
  })
  const mesh = new T.Mesh(new T.BoxGeometry(10, 10, 7), mat)
  mesh.renderOrder = 1
  return mesh
}

function gate(index, texture, clock) {
  const group = new T.Group()
  const tint = new T.Color(palette[index])
  const filaments = new T.Group()
  const light = new T.PointLight(tint, 38, 7, 1.7)
  light.position.set(0, 0.8, 1)
  const mist = shaft(tint, clock)
  const set = new T.Group()
  set.position.z = -spacing * index
  set.add(group, mist, light)
  if (index === 0 || index === 2) {
    if (index === 2) group.add(confluence(clock))
    return { set, group, filaments }
  }
  const stone = new T.MeshStandardMaterial({
    map: texture,
    bumpMap: texture,
    bumpScale: 0.035,
    roughness: 0.38,
    metalness: 0.73,
  })
  const glint = new T.MeshBasicMaterial({ color: tint })
  const count = [128, 66, 108, 148, 84][index]
  const blocks = new T.InstancedMesh(new T.BoxGeometry(), stone, count)
  const edges = new T.InstancedMesh(new T.BoxGeometry(), glint, count)
  const part = new T.Object3D()
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2
    const radius = 2.05 + 0.1 * Math.cos(7 * a)
    let length = 0.72 + 0.24 * Math.cos(3 * a) + 0.18 * Math.sin(9 * a)
    let arc = a,
      z = 0.42 * Math.sin(a * 3)
    if (index === 1) {
      length = 0.26 + Math.abs(Math.cos(2 * a)) * 0.92
      z = ((i % 3) - 1) * 0.5
    }
    if (index === 3) {
      length = 0.16 + Math.abs(Math.sin(a * 12) * Math.cos(a * 5)) * 1.46
      z = 0
    }
    if (index === 4) {
      length = 0.62 + 0.52 * Math.sin(5 * a)
      z = Math.sin(a * 5)
    }
    part.rotation.set(0, 0, arc)
    part.rotateX(0.3 * Math.sin(a * 4))
    part.rotateY(0.24 * Math.sin(a * 3))
    part.position.set(radius * Math.cos(a), radius * Math.sin(a), z)
    part.scale.set(length, 11 / count, 0.36 + 0.16 * Math.cos(8 * a))
    part.updateMatrix()
    blocks.setMatrixAt(i, part.matrix)
    part.translateX(-length * 0.5 - 0.008)
    part.scale.set(0.014, 9 / count, i % 7 === 0 ? 0.56 : 0.23)
    part.updateMatrix()
    edges.setMatrixAt(i, part.matrix)
  }
  blocks.castShadow = blocks.receiveShadow = true
  group.add(blocks, edges)
  for (let i = 0; i < 5; i++) {
    const path = []
    for (let j = 0; j <= 160; j++) {
      const a = (j / 160) * Math.PI * 2
      const r = 1.55 + 0.24 * Math.sin(a * (index + 2) + i * 0.27)
      path.push(new T.Vector3(r * Math.cos(a), r * Math.sin(a), 0.9 * Math.sin(a * 2 + i * 0.16)))
    }
    const strand = new T.Mesh(
      new T.TubeGeometry(new T.CatmullRomCurve3(path), 180, i === 0 ? 0.014 : 0.005, 5),
      new T.MeshBasicMaterial({ color: i === 0 ? 0xffd99d : tint }),
    )
    filaments.add(strand)
  }
  group.add(filaments)
  // The archive opens into two shelves. The sound bars follow a decaying envelope.
  if (index === 1 || index === 3) {
    const count = 112
    const stacks = new T.InstancedMesh(blocks.geometry, stone, count)
    const caps = new T.InstancedMesh(blocks.geometry, glint, count)
    for (let i = 0; i < count; i++) {
      let x, y, z, w, h, d
      part.rotation.set(0, 0, 0)
      if (index === 1) {
        const j = i % 56,
          side = i >= 56 ? 1 : -1
        x = side * (1.34 + 0.32 * Math.cos(j * 0.14))
        y = (j - 27.5) * 0.08
        z = Math.sin(j * 0.33) * 0.33
        w = 1.95
        h = 0.054
        d = 1.3
        part.rotation.y = side * 0.72 * Math.sin(j * 0.09)
      } else {
        x = (i - 56) * 0.045
        z = Math.sin(i * 0.18)
        h = 0.08 + Math.exp(-0.3 * x * x) * (0.4 + Math.abs(Math.sin(i * 0.23) * Math.cos(i * 0.38)) * 3.7)
        y = 0
        d = 0.24
        w = 0.029
      }
      part.position.set(x, y, z)
      part.scale.set(w, h, d)
      part.updateMatrix()
      stacks.setMatrixAt(i, part.matrix)
      part.translateY(h * 0.5)
      part.scale.set(w, 0.012, d)
      part.updateMatrix()
      caps.setMatrixAt(i, part.matrix)
    }
    stacks.castShadow = stacks.receiveShadow = true
    group.remove(blocks, edges)
    blocks.dispose()
    edges.dispose()
    group.add(stacks, caps)
    filaments.scale.set(1.4, 0.55, 1)
  }
  // Estimate the visible hemisphere at each instance from neighboring
  // bounding spheres. Bake the result once into diffuse instance colors.
  const solid = group.children.find((child) => child.material === stone)
  const samples = []
  const transform = new T.Matrix4()
  for (let i = 0; i < solid.count; i++) {
    solid.getMatrixAt(i, transform)
    const center = new T.Vector3().setFromMatrixPosition(transform)
    const size = new T.Vector3().setFromMatrixScale(transform)
    samples.push({ center, area: size.x * size.y + size.y * size.z + size.x * size.z })
  }
  for (let i = 0; i < samples.length; i++) {
    let obscured = 0
    const sample = samples[i]
    for (const other of samples) {
      if (other === sample) continue
      const d = sample.center.distanceToSquared(other.center)
      if (d < 1.4) obscured += Math.min(0.5, other.area / (d * 12 + 0.03)) * (1 - d / 1.4)
    }
    solid.setColorAt(i, new T.Color().setScalar(0.29 + 0.71 * Math.exp(-obscured * 0.22)))
  }
  return { set, group, filaments }
}

function field(clock) {
  const geo = new T.BufferGeometry()
  const points = []
  for (let i = 0; i < 22000; i++)
    points.push(Math.random() * 20 - 10, Math.random() * 10 - 4, Math.random() * 80 - 70)
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  const mat = new T.ShaderMaterial({
    uniforms: { clock },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `uniform float clock; varying float energy;varying float warm;
      void main(){
        vec3 p=position;
        float k=fract(sin(position.x*131.1)*731.3);
        p.z=mod(p.z-cameraPosition.z,54.)-41.+cameraPosition.z;
        p.y=mod(p.y+clock*(.05+k*.23),10.)-3.;
        p.x+=.45*sin(p.y+clock*.3+k*5.);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        warm=k;
        energy=(.3+.7*sin(k*31.+clock)*sin(k*31.+clock))*(1.-smoothstep(6.,19.,-mv.z))*smoothstep(.08,1.,-mv.z);
        gl_PointSize=clamp((3.+k*k*21.)/max(.1,-mv.z),1.,26.);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: `varying float energy;varying float warm;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        float falloff=exp(-r*r*6.);
        gl_FragColor=vec4(mix(vec3(1.,.84,.5),vec3(1.,.55,.17),step(.66,warm)),energy*falloff);
      }`,
  })
  return new T.Points(geo, mat)
}

function basalt() {
  const n = 512,
    data = new Uint8Array(n * n * 4)
  for (let i = 0; i < n * n; i++) {
    const u = i % n,
      v = Math.floor(i / n)
    const c = 48 + Math.random() * 115 + Math.sin(v * 2.4 + Math.sin(u * 0.02)) * 17 + (v % 54 < 2 ? 55 : 0)
    data.set([c * 0.82, c * 0.93, c, 255], 4 * i)
  }
  const texture = new T.DataTexture(data, n, n)
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.generateMipmaps = true
  texture.minFilter = T.LinearMipmapLinearFilter
  texture.needsUpdate = true
  return texture
}

export function mount(host, progress, frozen, selection) {
  const renderer = new T.WebGLRenderer({ alpha: false, antialias: true, powerPreference: 'high-performance' })
  renderer.autoClear = false
  const spaces = rooms(renderer, host)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.setClearColor(0x090805)
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(48, 1, 0.12, 44)
  scene.fog = new T.FogExp2(0x130e0b, 0.079)
  const clock = { value: 0 }
  const silk = veil(clock)
  scene.add(silk.mesh)
  const texture = basalt()
  const gates = palette.map((_, i) => gate(i, texture, clock))
  const rail = gallery(clock)
  scene.add(rail.hall)
  const dna = genome()
  dna.group.position.z = -5 * spacing
  const glow = new T.PointLight(0xffc27a, 38, 10)
  glow.position.set(1, 1, -5 * spacing + 2)
  scene.add(dna.group, glow)
  const floor = new T.Mesh(
    new T.PlaneGeometry(140, 260),
    new T.MeshStandardMaterial({
      color: 0x43372e,
      map: texture,
      bumpMap: texture,
      bumpScale: 0.11,
      metalness: 0.46,
      roughness: 0.61,
    }),
  )
  floor.position.set(0, -3, -80)
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  const ground = texture.clone()
  ground.repeat.set(24, 55)
  floor.material.map = floor.material.bumpMap = ground
  floor.material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 surface;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n surface=(modelMatrix*vec4(position,1.)).xyz;',
      )
    shader.fragmentShader =
      'varying vec3 surface;\n' +
      noise +
      '\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      float depth=mod(surface.z+7.5,15.)-7.5;
      float ripples=fbm(surface.xz*vec2(2.,14.));
      float occlusion=exp(-.37*surface.x*surface.x-depth*depth*1.7);
      outgoingLight*=1.-.87*occlusion;
      outgoingLight+=vec3(.12,.071,.029)*ripples*exp(-.45*surface.x*surface.x);
      #include <opaque_fragment>`,
      )
  }
  const key = new T.SpotLight(0xffe6c6, 370, 26, 0.78, 0.65)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.radius = 4
  key.shadow.bias = -0.00035
  key.shadow.normalBias = 0.022
  key.shadow.camera.near = 0.6
  const sun = new T.DirectionalLight(0xffb276, 2.7)
  sun.position.set(-5, 1, -3)
  scene.add(
    streams(clock),
    floor,
    field(clock),
    ...gates.map((g) => g.set),
    key,
    key.target,
    sun,
    new T.HemisphereLight(0xffd8b7, 0x19130f, 0.82),
  )
  // Stable point-light count prevents shader recompiles during camera moves.
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let id,
    visible = false,
    last = 0,
    t = progress.current,
    x = 0,
    y = 0,
    px = 0,
    py = 0,
    dock = 0,
    inspect = 0,
    small = false
  const pin = new T.Vector3()
  let journey = selection.current.journey,
    started = -2000,
    origin = t,
    initialDock = 0
  const stage = host.parentElement
  function render(now) {
    const dt = Math.min(0.05, (now - last) * 0.001)
    last = now
    const stop = reduce.matches || frozen.current
    const ease = stop ? 1 : 1 - Math.exp(-dt * (selection.current.page === 'landing' ? 8 : 4))
    if (!stop) clock.value += dt
    const time = clock.value
    const state = selection.current
    inspect += (Number(!!(state.portal && state.inspect)) - inspect) * ease
    const target =
      reduce.matches && selection.current.page === 'landing' ? Math.round(progress.current) : progress.current
    if (state.journey !== journey) {
      journey = state.journey
      origin = t
      initialDock = dock
      started = now
    }
    if (stop || state.browsing) started = -2000
    const phase = Math.min(1, (now - started) / 1120)
    const travel = phase < 1 ? Math.sin(phase * Math.PI) ** 2 : 0
    const curve = phase * phase * phase * (10 - 15 * phase + 6 * phase * phase)
    if (phase < 1) t = T.MathUtils.lerp(origin, target, curve)
    else t += (target - t) * ease
    if (phase === 1 && stage.dataset.flying) delete stage.dataset.flying
    const workspace = T.MathUtils.smoothstep(t, 5, 5.68)
    renderer.shadowMap.autoUpdate = t < 5.65
    renderer.shadowMap.needsUpdate = t < 5.65
    x += ((stop ? 0 : px) - x) * ease
    y += ((stop ? 0 : py) - y) * ease
    dock += (Number(state.detail && !state.browsing) - dock) * (stop ? 1 : 1 - Math.exp(-dt * 3.7))
    if (phase < 1) dock = T.MathUtils.lerp(initialDock, Number(state.detail), curve)
    const opening = 1 - T.MathUtils.smoothstep(t, 0, 0.76)
    const pulse = Math.sin(Math.PI * dock)
    const z = -t * spacing
    silk.mesh.visible = opening > 0.001
    silk.power.value = opening
    silk.mesh.rotation.set(y * 0.44, x * 0.6, 0.14 * time)
    silk.mesh.scale.setScalar(small ? 0.76 : 1.21)
    const bank = Math.sin(t * Math.PI * 2) * (1 - workspace) * (1 - travel) + 0.94 * travel
    const front = (Math.cos(t * Math.PI * 2) * 0.5 + 0.5) * (1 - workspace) * (1 - travel)
    camera.position.set(
      (small ? 0 : -0.85) * front * (1 - opening) + x * 0.9 + travel * 1.23,
      0.23 + bank * 0.45 + y * 0.7,
      z + 8.4 - pulse * 3.15 - inspect * 0.46 - travel * 1.15,
    )
    camera.lookAt(
      (small ? 0 : -2.48) * front * (1 - opening) + x * 0.22,
      small ? -1.75 * front * (1 - opening) : 0,
      z - 1.35,
    )
    camera.rotateZ(bank * 0.19)
    if (state.portal) {
      const chapter = Math.round(progress.current)
      if (chapter > 0 && chapter < 5) {
        camera.updateMatrixWorld()
        pin.set(0, 0, -spacing * chapter).project(camera)
        const tag = state.portal
        tag.style.left = T.MathUtils.clamp((pin.x + 1) * 50, small ? 36 : 60, small ? 64 : 84) + '%'
        tag.style.top = T.MathUtils.clamp((1 - pin.y) * 50, small ? 18 : 30, small ? 42 : 68) + '%'
        const opacity = 1 - T.MathUtils.smoothstep(Math.abs(t - chapter), 0.21, 0.54)
        tag.style.opacity = opacity
        tag.style.pointerEvents = opacity > 0.4 ? 'auto' : 'none'
      }
    }
    key.position.set(3.4, 5.9, z + 3.6)
    key.target.position.set(0, -0.95, z)
    gates.forEach(({ group, filaments, set }, i) => {
      const delta = i - t
      group.visible =
        i !== 0 &&
        Math.abs(delta) < 1.6 &&
        (travel < 0.42 || Math.abs(i - origin) < 0.6 || Math.abs(i - target) < 0.6)
      set.children[1].visible = delta > -0.72 && delta < 0.88
      const fixed = i > 0 && i < 4
      group.rotation.set(
        (i === 2 ? 0.45 + 0.14 * Math.sin(time * 0.4) : 0.18 * Math.sin(0.4 * time + i)) + y * 0.35,
        (i === 2 ? 0.4 + 0.23 * Math.cos(time * 0.33) : 0.37 * Math.sin(time * 0.25 + 1.6 * i)) +
          x * 0.51 +
          bank * 0.47,
        fixed ? bank * 0.18 : time * 0.085 + delta * 0.55,
      )
      if (i === 3) group.scale.y = 0.86 + 0.18 * Math.cos(time * 2.4)
      filaments.rotation.z = -time * 0.22 + t + inspect * 0.88
      filaments.rotation.y = 0.35 * Math.cos(time * 0.32)
    })
    rail.fade.value =
      (1 - T.MathUtils.smoothstep(t, 4.38, 4.96)) * (0.46 + 1.6 * (1 - front)) +
      2.1 * travel +
      workspace * 0.24
    dna.draw({
      dock,
      time,
      selection: selection.current,
      camera,
      ease,
      x,
      small,
      active: !state.browsing && t > 3.65 && t < 5.67,
    })
    renderer.clear()
    renderer.render(scene, camera)
    spaces.draw(state, time, ease, phase, stop)
    if (visible && !stop) id = requestAnimationFrame(render)
  }
  function wake() {
    cancelAnimationFrame(id)
    if (visible && !stage.classList.contains('static-world')) id = requestAnimationFrame(render)
  }
  function scroll() {
    if (reduce.matches || frozen.current) wake()
  }
  function pointer(e) {
    px = e.clientX / innerWidth - 0.5
    py = e.clientY / innerHeight - 0.5
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    wake()
  })
  const resize = new ResizeObserver(() => {
    const w = host.clientWidth,
      h = host.clientHeight
    if (!w || !h) return
    camera.aspect = w / h
    small = camera.aspect < 1.1
    camera.fov = small ? Math.max(65, (2 * Math.atan(0.39 / camera.aspect) * 180) / Math.PI) : 48
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(1.4, devicePixelRatio, Math.sqrt(1400000 / (w * h))))
    renderer.setSize(w, h)
    wake()
  })
  function lost(e) {
    e.preventDefault()
    cancelAnimationFrame(id)
    stage.classList.add('static-world')
  }
  function restored() {
    stage.classList.remove('static-world')
    wake()
  }
  renderer.domElement.addEventListener('webglcontextlost', lost)
  renderer.domElement.addEventListener('webglcontextrestored', restored)
  host.append(renderer.domElement)
  resize.observe(host)
  observer.observe(host)
  window.addEventListener('pointermove', pointer)
  window.addEventListener('scroll', scroll)
  host.addEventListener('playchange', wake)
  window.addEventListener('skillchange', scroll)
  reduce.addEventListener('change', wake)
  return () => {
    cancelAnimationFrame(id)
    visible = false
    window.removeEventListener('pointermove', pointer)
    window.removeEventListener('scroll', scroll)
    host.removeEventListener('playchange', wake)
    window.removeEventListener('skillchange', scroll)
    reduce.removeEventListener('change', wake)
    resize.disconnect()
    observer.disconnect()
    scene.traverse((item) => {
      item.geometry?.dispose()
      item.material?.dispose()
      if (item.isInstancedMesh) item.dispose()
    })
    spaces.dispose()
    texture.dispose()
    ground.dispose()
    key.shadow.dispose()
    renderer.domElement.removeEventListener('webglcontextlost', lost)
    renderer.domElement.removeEventListener('webglcontextrestored', restored)
    renderer.dispose()
    renderer.domElement.remove()
  }
}

// Trails carry the same warm sparks from one space into the next.
function streams(clock) {
  const geo = new T.BufferGeometry()
  const seeds = []
  for (let i = 0; i < 48000; i++) seeds.push(Math.random(), Math.random() - 0.5, Math.random() - 0.5)
  geo.setAttribute('position', new T.Float32BufferAttribute(seeds, 3))
  const mat = new T.ShaderMaterial({
    uniforms: { clock },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      uniform float clock;
      varying float intensity;
      varying float side;
      void main(){
        float z=mod(position.x*64.+clock*1.2-cameraPosition.z,64.)-47.+cameraPosition.z;
        side=sign(position.y);
        float u=z*.42+clock*.19;
        vec3 p=vec3(side*(2.7+1.8*sin(u*.76+side)+position.z*.9),-1.6+sin(u+side)+abs(position.y)*.54+.2*sin(z*2.+position.y*3.),z);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        intensity=(1.-smoothstep(5.,21.,-mv.z))*smoothstep(.3,3.,-mv.z)*(.35+.6*sin(position.x*1000.)*sin(position.x*1000.));
        gl_PointSize=clamp((9.+position.z*14.)/max(1.,-mv.z),1.,12.);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: `
      varying float side;
      varying float intensity;
      void main(){
        float r=length(gl_PointCoord-.5);
        gl_FragColor=vec4(side>0.?vec3(.95,.44,.09):vec3(.92,.68,.37),intensity*exp(-r*r*13.));
      }`,
  })
  const points = new T.Points(geo, mat)
  points.frustumCulled = false
  return points
}

// The rails trace a double helix down the entire gallery. Each pair of
// strands shares the same tangent and opposite phase, including during travel.
function gallery(clock) {
  const hall = new T.Group()
  const arch = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshStandardMaterial({ color: 0x524331, roughness: 0.45, metalness: 0.68 }),
    236,
  )
  const frame = new T.Object3D()
  for (let j = 0; j < 236; j++) {
    frame.position.set((j % 2 ? 1 : -1) * 5.7, 1, 7 - Math.floor(j / 2) * 1.6)
    frame.scale.set(0.22, 11, 0.38)
    frame.rotation.z = (j % 2 ? 1 : -1) * 0.22
    frame.updateMatrix()
    arch.setMatrixAt(j, frame.matrix)
  }
  hall.add(arch)
  const paths = new T.BufferGeometry()
  const seeds = []
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 13; j++) {
      for (let k = 0; k < 3100; k++) {
        const z = 7 - k * 0.054
        seeds.push(i, j, z, i, j, z - 0.054)
      }
    }
  }
  paths.setAttribute('position', new T.Float32BufferAttribute(seeds, 3))
  const lines = new T.LineSegments(
    paths,
    new T.ShaderMaterial({
      uniforms: { clock, fade: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
      uniform float clock;
      varying vec3 tone;
      varying float strength;
      void main(){
        float v=position.y/12.-.5;
        float z=position.z;
        float twist=z*.42+clock*.16+position.x*3.14159+v*.25;
        float r=1.01+1.2*(1.-cos(z*.418879))*.5+.18*v;
        vec3 p=vec3(cos(twist)*r,sin(twist)*r,z);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        strength=smoothstep(.4,3.,-mv.z)*(1.-smoothstep(5.,20.,-mv.z));
        strength*=.09+.26*pow(1.-abs(v),8.)+.35*pow(max(0.,sin(z*1.4+clock*3.+v)),14.);
        tone=mix(vec3(1.,.79,.47),vec3(1.,.43,.21),position.x);
        gl_Position=projectionMatrix*mv;
      }`,
      fragmentShader: `
      uniform float fade;
      varying vec3 tone;
      varying float strength;
      void main(){gl_FragColor=vec4(tone,strength*fade);}
    `,
    }),
  )
  lines.frustumCulled = false
  hall.add(lines)
  return { hall, fade: lines.material.uniforms.fade }
}
