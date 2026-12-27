import { useEffect, useRef } from 'react'

export default function Sculpture({variant=0, ribbon=false, hero=false, expanded=false}) {
  const host = useRef(null)
  const repaint=useRef(null)
  const spread=useRef(expanded)
  useEffect(()=>{spread.current=expanded; repaint.current?.()},[expanded])
  const shape = useRef(variant)
  useEffect(()=>{ shape.current = variant; repaint.current?.() },[variant])
  useEffect(()=>{
    let disposed = false, destroy
    const el = host.current
    import('./sceneKit').then(THREE=>{
      if(disposed) return
      const renderer = new THREE.WebGLRenderer({alpha:true, antialias:true})
      el.append(renderer.domElement)
      const scene = new THREE.Scene()
      const camera = new THREE.OrthographicCamera(-2,2,2,-2,.1,30)
      camera.position.z = 9
      const outline = new THREE.Shape()
      outline.moveTo(-.54,-.42)
      outline.lineTo(.54,-.42).quadraticCurveTo(.7,-.42,.7,-.26)
        .lineTo(.7,.26).quadraticCurveTo(.7,.42,.54,.42)
        .lineTo(-.54,.42).quadraticCurveTo(-.7,.42,-.7,.26)
        .lineTo(-.7,-.26).quadraticCurveTo(-.7,-.42,-.54,-.42)
      const geo = new THREE.ExtrudeGeometry(outline,{depth:.024,bevelThickness:.013,bevelSize:.016,bevelSegments:3,curveSegments:5})
      geo.center()
      const material = new THREE.MeshPhongMaterial({specular:0xaaaaaa,shininess:45})
      const count = 84
      const fins = new THREE.InstancedMesh(geo,material,count)
      fins.frustumCulled = false
      const part = new THREE.Object3D()
      for(let i=0;i<count;i++){
        fins.setColorAt(i,new THREE.Color(i>=9 && i<18 ? 0xff4608 : 0x303235))
      }
      scene.add(fins,new THREE.HemisphereLight(0xffffff,0xc5bcb5,1.4))
      function light(x,y,z,power){
        const source = new THREE.DirectionalLight(0xffffff,power)
        source.position.set(x,y,z)
        scene.add(source)
      }
      light(-4,6,3,3)
      light(3,1,-3,5)
      light(1,-4,2,1.2)
      const reduce = matchMedia('(prefers-reduced-motion: reduce)')
      let flight=0, split=0, time=0, last=0, frame, x=0,y=0, visible=false, morph=shape.current
      function draw(now){
        const dt=Math.min((now-last)/1000,.05)
        last=now
        const eased=reduce.matches?1:1-Math.exp(-dt*5)
        if(hero){
          flight=reduce.matches?0:Math.min(1,window.scrollY/window.innerHeight)
          split+=(Math.max(flight,Number(spread.current))-split)*eased
          fins.scale.setScalar(1+flight**2*1.7)
        }
        morph+=(shape.current-morph)*eased
        if(!reduce.matches) time+=dt
        fins.rotation.x+=((.54+Math.sin(time*.48)*.23+y)-fins.rotation.x)*eased
        fins.rotation.y+=((-.38+x+.25*Math.sin(morph))-fins.rotation.y)*eased
        if(ribbon) {
          fins.rotation.x *= .3
          fins.rotation.y *= .3
        }
        fins.rotation.z=ribbon ? .06 : time*.14-.6+morph*.55+flight*1.7
        for(let i=0;i<count;i++){
          const angle=i/count*Math.PI*2
          const wave=Math.sin(3*angle+time*.7)
          const radius=1.19+wave*.09*Math.sin(morph)
          part.position.set(Math.cos(angle)*radius,Math.sin(angle)*radius,.22*Math.sin(2*angle+time*.42))
          part.rotation.set(Math.PI/2,0,angle,'ZYX')
          part.rotateZ(angle*1.5+time*.42+morph*.6)
          part.scale.x=.88+.12*wave
          if(ribbon) {
            const t=angle*2-time*1.2+morph
            part.position.set((i/count-.5)*6,.44*Math.sin(t)+y*.45,.42*Math.cos(t))
            part.rotation.set(t*.6+x,.5*Math.sin(t)+1.3,.32*Math.cos(t),'ZYX')
            part.scale.x=.85+.2*Math.sin(t+morph)
          }
          if(hero){
            part.position.multiplyScalar(1+split*.23)
            part.position.z+=split*Math.sin(angle*6+time)*.75
            part.rotateX(split*(angle+time*.45))
            part.scale.multiplyScalar(1-split*.35)
          }
          part.updateMatrix()
          fins.setMatrixAt(i,part.matrix)
        }
        fins.instanceMatrix.needsUpdate=true
        renderer.render(scene,camera)
        if(visible && !reduce.matches) frame=requestAnimationFrame(draw)
      }
      function refresh(){
        cancelAnimationFrame(frame)
        if(visible) frame=requestAnimationFrame(draw)
      }
      repaint.current=()=>{if(reduce.matches)refresh()}
      function point(event){
        if(reduce.matches) return
        const rect=el.getBoundingClientRect()
        x=(event.clientX-rect.left)/rect.width-.5
        y=.5-(event.clientY-rect.top)/rect.height
      }
      function reset(){ x=y=0 }
      const size=new ResizeObserver(()=>{
        const w=el.clientWidth,h=el.clientHeight
        if(!w || !h) return
        renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
        renderer.setSize(w,h)
        const scale=ribbon ? Math.max(3.6/w,1.5/h) : 2.12/Math.min(w,h)
        camera.left=-(camera.right=w*scale)
        camera.bottom=-(camera.top=h*scale)
        camera.updateProjectionMatrix()
        refresh()
      })
      const watch=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()})
      size.observe(el)
      watch.observe(el)
      el.addEventListener('pointermove',point)
      el.addEventListener('pointerleave',reset)
      reduce.addEventListener('change',refresh)
      destroy=()=>{
        repaint.current=null
        visible=false
        cancelAnimationFrame(frame)
        size.disconnect()
        watch.disconnect()
        el.removeEventListener('pointermove',point)
        el.removeEventListener('pointerleave',reset)
        reduce.removeEventListener('change',refresh)
        fins.dispose()
        geo.dispose()
        material.dispose()
        renderer.dispose()
        renderer.domElement.remove()
      }
    }).catch(()=>el.classList.add('no-gl'))
    return ()=>{disposed=true;destroy?.()}
  },[ribbon,hero])
  return <div className="sculpture" ref={host} aria-hidden="true"/>
}
