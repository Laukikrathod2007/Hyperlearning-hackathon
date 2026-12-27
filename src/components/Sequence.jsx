import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'

const chapters = [
  ['Profile', 'Show what you’ve built.', 'Built a ticketing API? Connect GitHub and add your résumé to show where you used Python, FastAPI and Redis.', 'Build my profile', 'profile'],
  ['Match', 'See where you fit.', 'Your ticketing API covers three of four skills for a sample backend role in Pune. The gap is Kafka. Try the match and see what changes when you add it.', 'Try these skills', 'match'],
  ['Interview', 'Say it out loud.', 'Two people book the last seat at once. What happens? Use a mock interview to practice explaining the choices behind your API.', 'Practice an interview', 'trugen'],
]

const mix = (a,b,t) => a+(b-a)*t
const clamp = n => Math.max(0,Math.min(1,n))

// Each pair of points follows the same index from DNA to orbit to audio waveform.
function createSequence(T, el, progress) {
  const renderer = new T.WebGLRenderer({alpha:true,antialias:true})
  el.append(renderer.domElement)
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(43,1,.05,60)
  camera.position.z=10
  const geometry = new T.SphereGeometry(1,12,9)
  const material = new T.MeshPhongMaterial({specular:0xffffff,shininess:65})
  const n=144
  const beads = new T.InstancedMesh(geometry,material,n*3)
  beads.frustumCulled=false
  const part = new T.Object3D()
  const axis = new T.Vector3(0,1,0)
  const direction = new T.Vector3()
  const a = new T.Vector3(), b = new T.Vector3()
  const colors = [0xff4400,0xe5e4dc,0x747675].map(c=>new T.Color(c))
  for(let i=0;i<3*n;i++) beads.setColorAt(i,colors[Math.floor(i/n)])
  scene.add(beads,new T.HemisphereLight(0xfff3eb,0x4e586b,1.5))
  const key = new T.DirectionalLight(0xffffff,2.6)
  key.position.set(-3,5,4)
  const rim = new T.DirectionalLight(0xff743a,4)
  rim.position.set(3,-2,-3)
  scene.add(key,rim)
  // A separate layer of sparks gives the moving camera foreground parallax.
  const dustGeo=new T.BufferGeometry()
  const positions=[]
  for(let i=0;i<1150;i++){
    positions.push((Math.random()-.5)*20,(Math.random()-.5)*20,(Math.random()-.5)*20)
  }
  dustGeo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  const dustMat=new T.PointsMaterial({size:.019,color:0xffac70,transparent:true,opacity:.7,blending:T.AdditiveBlending})
  const dust=new T.Points(dustGeo,dustMat)
  // The grid builds out of individual repository fragments as the camera passes through.
  const block=new T.BoxGeometry(1,1,1)
  const coreMat=new T.MeshPhongMaterial({specular:0x999999,shininess:30})
  const core=new T.InstancedMesh(block,coreMat,n)
  core.frustumCulled=false
  for(let i=0;i<n;i++) core.setColorAt(i,new T.Color(i%7===0?0xff4605:i%3===0?0xd6ccbb:0x464445))
  scene.add(core,dust)
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  let frame, visible=false, time=0, last=0, phase=0, px=0, py=0
  function render(now){
    const dt=Math.min(.05,(now-last)/1000)
    last=now
    const ease=reduce.matches?1:1-Math.exp(-dt*9)
    if(!reduce.matches) time+=dt
    phase+=((reduce.matches?Math.round(progress.current):progress.current)-phase)*ease
    if(phase<.0001) phase=0
    const orbit=clamp(phase), voice=clamp(phase-1)
    beads.rotation.x+=(py-beads.rotation.x)*ease
    beads.rotation.y+=(px-beads.rotation.y)*ease
    const dive=reduce.matches?0:Math.sin(phase*Math.PI)**6
    const distance=7.6/Math.min(camera.aspect,1)*(1-.82*dive)
    const yaw=.28*Math.sin(time*.3)+phase*Math.PI+.7*orbit*(1-voice)
    camera.position.set(distance*Math.sin(yaw),distance*(.08*Math.sin(phase*4)+.55*orbit*(1-voice)),distance*Math.cos(yaw))
    camera.lookAt(0,0,0)
    dust.rotation.y=time*.035
    dust.rotation.x=phase*.48
    core.rotation.y=.14*Math.sin(time*.4)
    const built=orbit*(1-voice)
    core.visible=built>.001
    for(let i=0;i<n && core.visible;i++){
      const x=i%12-5.5,z=Math.floor(i/12)-5.5
      const h=.18+(1.4+Math.sin(i*113)*.85+.24*Math.cos(time*2+i))*Math.exp(-(x*x+z*z)/16)
      part.rotation.set(0,0,0)
      part.position.set(x*.258,h/2-.58+(1-built)*Math.cos(i*58)*4,z*.258)
      part.scale.set(.22,h,.22).multiplyScalar(built)
      part.updateMatrix()
      core.setMatrixAt(i,part.matrix)
    }
    core.instanceMatrix.needsUpdate=true
    beads.rotation.z=mix(-.56,.15,orbit)*(1-voice)
    for(let i=0;i<n;i++){
      const u=i/(n-1), t=u*Math.PI*2
      const twist=t*1.65+time*.83+phase*3
      const angle=t+time*1.55
      const audio=.12+Math.sin(Math.PI*u)**2*(.42+Math.abs(Math.sin(t*3-time*2)+.6*Math.sin(t*7+time*3)))
      for(let j=0;j<2;j++){
        const sign=j?-1:1
        const radius=2.34
        const p=j?b:a
        p.set(
          mix(mix(sign*Math.cos(twist)*1.03,Math.cos(angle)*radius,orbit),(u-.5)*5.25,voice),
          mix(mix((u-.5)*4.85,Math.sin(angle)*radius*.64*sign,orbit),sign*audio,voice),
          mix(sign*Math.sin(twist),Math.sin(angle)*radius*.77,orbit)*(1-voice)
        )
        part.position.copy(p)
        part.scale.setScalar(mix(mix(.091,.013+.032*u**6+(i===n-1?.085:0),orbit),.045,voice)+.014*(1-orbit)*Math.cos(t*3-time))
        part.quaternion.identity()
        part.updateMatrix()
        beads.setMatrixAt(i+n*j,part.matrix)
      }
      direction.subVectors(a,b)
      part.position.lerpVectors(a,b,.5)
      const width=(i%5===0?.022*(1-orbit):0)+voice*.012
      part.scale.set(width,direction.length()/2,width)
      part.quaternion.setFromUnitVectors(axis,direction.normalize())
      part.updateMatrix()
      beads.setMatrixAt(i+n*2,part.matrix)
    }
    beads.instanceMatrix.needsUpdate=true
    renderer.render(scene,camera)
    if(visible&&!reduce.matches) frame=requestAnimationFrame(render)
  }
  function wake(){
    cancelAnimationFrame(frame)
    if(visible) frame=requestAnimationFrame(render)
  }
  function pointer(e){
    if(reduce.matches) return
    const box=el.getBoundingClientRect()
    px=(e.clientX-box.left)/box.width-.5
    py=(e.clientY-box.top)/box.height-.5
  }
  function reset(){px=py=0}
  const size=new ResizeObserver(()=>{
    const w=el.clientWidth,h=el.clientHeight
    if(!w||!h)return
    camera.aspect=w/h
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
    renderer.setSize(w,h)
    wake()
  })
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()})
  observer.observe(el)
  size.observe(el)
  el.addEventListener('pointermove',pointer)
  el.addEventListener('pointerleave',reset)
  reduce.addEventListener('change',wake)
  return {
    sync(){if(reduce.matches)wake()},
    dispose(){
      visible=false
      cancelAnimationFrame(frame)
      observer.disconnect()
      size.disconnect()
      el.removeEventListener('pointermove',pointer)
      el.removeEventListener('pointerleave',reset)
      reduce.removeEventListener('change',wake)
      dustGeo.dispose()
      dustMat.dispose()
      block.dispose()
      core.dispose()
      coreMat.dispose()
      beads.dispose()
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }
}

export default function Sequence({onEnter,onExample}){
  const root=useRef(null), host=useRef(null), progress=useRef(0)
  const [active,setActive]=useState(0)
  useEffect(()=>{
    const wrap=root.current
    let engine, disposed=false
    function update(){
      const box=wrap.getBoundingClientRect()
      const offset=-box.top/(box.height/3)
      progress.current=clamp((offset-.16)/.68)+clamp((offset-1.16)/.68)
      setActive(Math.round(progress.current))
      wrap.style.setProperty('--travel',String(Math.sin(progress.current*Math.PI)**2))
      engine?.sync()
    }
    update()
    import('./sceneKit').then(T=>{
      if(!disposed)engine=createSequence(T,host.current,progress)
    }).catch(()=>host.current?.classList.add('no-gl'))
    window.addEventListener('scroll',update,{passive:true})
    window.addEventListener('resize',update)
    return ()=>{
      disposed=true
      engine?.dispose()
      window.removeEventListener('scroll',update)
      window.removeEventListener('resize',update)
    }
  },[])
  return <div id="how" ref={root}>
    <div className="sequence-pin">
      <div className="helix" ref={host} aria-hidden="true"/>
      <div className="chapter-links">{chapters.map(([title],i)=>
        <a key={title} aria-current={i===active?'step':undefined} href={'#step'+i}>0{i+1} {title}</a>)}</div>
    </div>
    {chapters.map(([label,title,copy,cta,view],i)=>
      <div className="chapter" key={view} id={'step'+i}>
        <div><small>0{i+1} / {label}</small><h2>{title}</h2><p>{copy}</p>
        <button onClick={()=>view==='match'?onExample():onEnter(view)}>{cta}<ArrowUpRight size={18}/></button></div>
      </div>)}
  </div>
}
