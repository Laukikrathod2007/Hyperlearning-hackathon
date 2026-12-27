import * as T from 'three'

// A field extends the silhouette of the active subject beyond its DOM anchor.
// Transform into clip space after perspective division so the dust keeps its
// parallax while the page scrolls and when the camera banks into the room.
export function drift() {
  const geometry = new T.BufferGeometry()
  const seeds = new Float32Array(14500 * 3)
  for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random()
  geometry.setAttribute('position', new T.BufferAttribute(seeds, 3))
  const uniforms = {
    anchor: { value: new T.Vector2() },
    radius: { value: new T.Vector2() },
    mouse: { value: new T.Vector2() },
    time: { value: 0 },
    amount: { value: 1 },
    kind: { value: 0 },
    phase: { value: 0 },
  }
  const material = new T.ShaderMaterial({
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    uniforms,
    vertexShader: `
   uniform float time,amount,kind,phase;
   uniform vec2 anchor,radius,mouse;
   varying vec3 tint;
   void main(){
     float u=position.x, v=position.y-.5, z=position.z;
     float t=time*.12+phase;
     float angle=u*6.2831853;
     float depth=1.+.63*z;
     float scatter=v*v*v*6.;
     float r=.74+.35*z+scatter;
     vec2 p=vec2(cos(angle),sin(angle))*r;
     if(kind<.5){
       // Fine sheets peel away from the archive.
       p=vec2(3.*v,(fract(u+t*.2)-.5)*2.1+.19*sin(v*4.+t));
       p.x+=.13*sin(7.*p.y+t);
     }else if(kind<1.5){
       p=vec2(4.*v,.29*sin(v*7.+t)+.53*pow(cos(4.*v),2.)+u*.95-.42+scatter);
     }else if(kind<2.5){
       p=vec2(cos(angle+t),.22*sin(angle+t))*r*1.66;
       p.y+=.13*p.x+.16*scatter;
     }else if(kind<3.5){
       p=vec2(5.*v,sin(13.*v+2.*t)*.42+.54*cos(u*6.28+t)+scatter);
     }else if(kind<4.5){
       p=vec2(floor(v*19.)*.145,(fract(u+t*z)-.5)*2.72);
       p.x+=p.y*.27;
     }else if(kind<5.5){
       p.y*=.44;
       p.x*=1.46;
       p.y+=p.x*.23+.1*sin(3.*p.x+t);
     }else if(kind<6.5){
       p*=.82+.32*sin(angle*3.+t);
       p.x+=.38*cos(t+angle*2.);
     }else if(kind<7.5){
       p*=.87+.17*sin(angle*15.+t*3.);
     }else if(kind<8.5){
       p=vec2(v*3.,.22*sin(7.*v+t)+.2*sin(21.*v+t)+u*1.45-.65);
     }else if(kind<9.5){
       p=vec2((fract(u+t*z)-.5)*3.,.62*v);
       p.y+=.25*sin(p.x*2.+t)+.21*p.x;
     }else{
       p+=.23*vec2(cos(5.*angle+t),sin(5.*angle+t));
     }
     p+=mouse*(.11+.24*z)+.034*vec2(sin(12.*z+t),cos(17.*u-t));
     gl_Position=vec4(anchor+p*radius*depth,0.,1.);
     float flicker=.32+.68*pow(abs(sin(u*140.+t*4.+v)),5.);
     float power=flicker*(.19+.81*pow(z,6.))*amount;
     tint=mix(vec3(1.,.31,.07),vec3(1.,.82,.54),u)*power;
     gl_PointSize=1.+z*z*2.6+pow(abs(v*2.),48.)*7.;
   }`,
    fragmentShader: `
   varying vec3 tint;
   void main(){
     vec2 q=gl_PointCoord-.5;
     gl_FragColor=vec4(tint,exp(-dot(q,q)*14.));
   }`,
  })
  const field = new T.Points(geometry, material)
  field.frustumCulled = false
  const scene = new T.Scene()
  scene.add(field)
  let offset = 0
  return {
    draw(renderer, camera, room, time, kind, amount, host, ease) {
      const { left, top, width, height } = room.rect
      const w = host.clientWidth,
        h = host.clientHeight
      const radius = Math.min(width, height)
      const v = room.slot.value
      const target =
        (v.index ?? v.current ?? v.day ?? v.slide ?? v.progress ?? 0) * 0.32 + room.slot.spin * 0.2
      offset += (target - offset) * ease
      uniforms.phase.value = offset
      uniforms.time.value = time
      uniforms.kind.value = kind
      uniforms.anchor.value.set((2 * (left + width / 2)) / w - 1, 1 - (2 * (top + height / 2)) / h)
      uniforms.mouse.value.set(room.x, -room.y)
      uniforms.radius.value.set(radius / w, radius / h)
      uniforms.amount.value = amount * (0.39 + Math.abs(room.x) * 0.42)
      renderer.render(scene, camera)
    },
    dispose() {
      geometry.dispose()
      material.dispose()
    },
  }
}
