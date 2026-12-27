import * as T from 'three'

// Two tapered streams of fine threads fold around an opening. The seed
// coordinates identify the strand, the distance along it, and its phase.
export function veil(clock) {
  const geo = new T.BufferGeometry()
  const coords = []
  for (let row = 0; row < 128; row++) {
    for (let i = 0; i < 290; i++) {
      const v = (row % 64) / 63
      const s = row < 64 ? -1 : 1
      coords.push(i / 290, v, s, (i + 1) / 290, v, s)
    }
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  const power = { value: 1 }
  const material = new T.ShaderMaterial({
    uniforms: { clock, power },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      uniform float clock;
      varying float alpha;
      varying vec3 tint;
      void main(){
        float u=position.x, v=position.y-.5, s=position.z;
        float a=6.283185*u;
        float drift=clock*.32;
        float fold=sin(3.*a+drift+v*1.6);
        float sweep=cos(a*2.+drift*.7+v*.84);
        float rad=2.12+.32*fold+.24*sweep+v*.74;
        vec3 p=vec3(s*rad*cos(a),s*rad*sin(a),.74*cos(3.*a+v+drift)+v*1.38);
        p.x+=s*v*sin(drift+4.*a)*1.16;
        p.y+=.54*sin(2.*a+v+drift*.55);
        p.z+=.6*sin(5.*a+drift+v);
        alpha=(.035+.11*pow(abs(fold),7.)+.24*pow(max(0.,cos(a*2.-clock*.48+v)),24.))*(1.-smoothstep(.31,.51,abs(v)));
        tint=mix(vec3(1.,.18,.042),vec3(1.,.87,.55),.5+.5*sweep);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `
      uniform float power;
      varying float alpha;
      varying vec3 tint;
      void main(){gl_FragColor=vec4(tint,alpha*power);}
    `,
  })
  const mesh = new T.LineSegments(geo, material)
  mesh.frustumCulled = false
  return { mesh, power }
}

// Two populations orbit one another. Neighboring particles share a flow
// line, and scatter with radius so the outermost arm dissolves into dust.
export function confluence(clock) {
  const seeds = []
  for (let i = 0; i < 52000; i++) seeds.push(Math.random(), Math.random() - 0.5, Math.random() - 0.5)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(seeds, 3))
  const mat = new T.ShaderMaterial({
    uniforms: { clock },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      uniform float clock;
      varying vec3 color;
      void main(){
        float u=position.x, v=position.y, j=position.z;
        float s=sign(v);
        float arm=abs(v)*2.;
        float r=.24+u*2.72;
        float spin=.24*clock;
        float angle=u*5.74+spin+arm*.45+sin(u*5.+spin)*.22;
        float scatter=pow(abs(j)*2.,5.);
        float w=arm-.5;
        float beat=sin(u*8.-clock*.62+3.*w);
        r+=.48*w+.23*beat+scatter*j*.65;
        vec3 p=vec3(s*r*cos(angle),s*r*sin(angle),.44*beat+w*(.32+u)+scatter*sin(j*548.));
        p.y+=.45*cos(1.5*p.x+spin);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        color=mix(vec3(1.,.24,.049),vec3(1.,.8,.42),step(0.,s));
        color*=(.2+.65*pow(.5+.5*cos(arm*79.),4.))*(1.-smoothstep(.71,1.,u));
        color*=1.-.82*scatter;
        color*=smoothstep(.8,3.,-mv.z);
        gl_PointSize=clamp((12.+12.*j+18.*pow(arm,16.))/max(1.,-mv.z),1.,9.);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: `
      varying vec3 color;
      void main(){
        vec2 p=gl_PointCoord-.5;
        gl_FragColor=vec4(color,exp(-dot(p,p)*14.));
      }`,
  })
  const points = new T.Points(geo, mat)
  points.frustumCulled = false
  return points
}
