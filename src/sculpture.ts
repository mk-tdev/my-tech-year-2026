const { sin, cos, PI } = Math
export function randomSequence(seed: number) {
  return () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296
}

// A twisted bundle of filaments. Only the larger, haloed lights encode deployments.
function geometry(count: number) {
  const rand = randomSequence(1024), result: number[] = []
  function sample(u: number, v: number, fuzz: number, strength: number, size: number) {
    const a = v + 1.06 * sin(u * 3 + .3) + u * 2
    const r = .624 + .066 * sin(3*u-.2) + (.255+fuzz) * cos(a) + .07*sin(2*a-u)
    const x = r * cos(u), y = r * sin(u)
    const z = .185*sin(2*u+.9) + (.24+fuzz)*sin(a) + .088*sin(3*a+u)
    const light = .68 + .28*cos(a + u + .5) + .18*sin(3*a + u)
    result.push(x,y,z, strength*light, size, u, a)
  }
  for (let j=0;j<196;j++) {
    const v = j * 2*PI/196
    const power = .22 + .95*rand()**3
    const shift = rand()
    for (let i=0;i<620;i++) {
      sample((i+shift)*2*PI/620,v,(rand()-.5)*.004,power*(.45+rand()),1.02+rand()*.84)
    }
  }
  for(let i=0;i<31000;i++) sample(rand()*PI*2,rand()*PI*2,(rand()-.5)*.52*rand()**2,.12+.38*rand(), .55+1.25*rand())
  for(let i=0;i<count;i++) sample(i*2*PI/count,rand()*PI*2,(rand()-.5)*.16,1, 2.7+rand()**3*3.4)
  return new Float32Array(result)
}

const vertex = `
attribute vec3 position;
attribute vec4 props;
uniform vec2 angle, aspect;
uniform float time, scale;
varying vec4 tint;
varying float halo;
mat2 rotate(float a){ return mat2(cos(a), sin(a), -sin(a), cos(a)); }
void main(){
  vec3 p = position;
  p.xy *= 1.0 + .026*sin(time*.7+props.z*3.+props.w);
  p.z += .054*sin(time*.8+2.*props.z);
  p.xy = rotate(angle.x) * p.xy;
  p.yz = rotate(angle.y) * p.yz;
  p.xy = rotate(.64)*p.xy;
  float depth = smoothstep(-.72,.8,p.z);
  gl_Position=vec4(p.xy*aspect*(1.+.135*p.z),0.,1.);
  float glow = .5+.5*cos(props.z*3.-time*.85+props.w*.4);
  float size=props.y*scale*(.87+.35*depth);
  halo=step(2.,props.y);
  gl_PointSize=max(1.,size*(1.+halo*3.));
  vec3 color=mix(vec3(.32,.08,.94),vec3(.68,.54,1.),depth);
  color=mix(color,vec3(.38,.45,1.),.21+.19*sin(props.z*2.+props.w*.3));
  float opacity=props.x*(.72+depth*1.32)*(.91+.81*glow);
  if(halo>.5){
    color=mix(vec3(.32,.16,1.),vec3(.88,.8,1.),depth);
    opacity=(1.0+1.08*glow)*(.53+.74*depth);
  }
  tint=vec4(color,opacity);
}`
const fragment = `
precision mediump float;
varying vec4 tint;
varying float halo;
void main(){
  float r=length(gl_PointCoord-.5)*2.;
  float f=halo>.5 ? 1.5*(1.-smoothstep(.07,.25,r))+.47*exp(-4.2*r) : 1.-smoothstep(.28,1.,r);
  gl_FragColor=vec4(tint.rgb,f*tint.a);
}`

function program(gl: WebGLRenderingContext) {
  const p=gl.createProgram()!
  for (const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const) {
    const shader=gl.createShader(type)!
    gl.shaderSource(shader,source)
    gl.compileShader(shader)
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader)!)
    gl.attachShader(p,shader)
  }
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)!)
  gl.useProgram(p)
  return p
}
export function sculpture(canvas: HTMLCanvasElement, count: number) {
  const vertices=geometry(count)
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false})
  let yaw=0, pitch=.84, drag=false, last=0
  canvas.onpointerdown=e=>{drag=true;canvas.setPointerCapture(e.pointerId)}
  canvas.onlostpointercapture=()=>drag=false
  canvas.onpointermove=e=>{
    if(!drag)return
    yaw+=e.movementX*.008
    pitch+=e.movementY*.008
  }
  canvas.onkeydown=e=>{
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key)) return
    e.preventDefault()
    if(e.key==='Home'){yaw=0;pitch=.84}
    if(e.key==='ArrowLeft')yaw-=.2
    if(e.key==='ArrowRight')yaw+=.2
    if(e.key==='ArrowDown')pitch+=.2
    if(e.key==='ArrowUp')pitch-=.2
  }
  let render:(a:number,b:number,t:number)=>void
  if (gl) {
    const p=program(gl)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE)
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW)
    for(const [name,size,offset] of [['position',3,0],['props',4,12]] as const){
      const loc=gl.getAttribLocation(p,name)
      gl.enableVertexAttribArray(loc)
      gl.vertexAttribPointer(loc,size,gl.FLOAT,false,28,offset)
    }
    const u=(name:string)=>gl.getUniformLocation(p,name)
    const angle=u('angle'), time=u('time'), aspect=u('aspect'), scale=u('scale')
    render=(a,b,t)=>{
      const {width:w,height:h}=canvas, s=Math.min(w,h*1.12)/1.19
      gl.viewport(0,0,w,h)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform2f(angle,a,b)
      gl.uniform1f(time,t)
      gl.uniform2f(aspect,s/w,s/h)
      gl.uniform1f(scale,Math.max(.68,s/805))
      gl.drawArrays(gl.POINTS,0,vertices.length/7)
    }
  } else {
    // Software projection for devices with GPU compositing disabled.
    const ctx=canvas.getContext('2d')!
    render=(a,b)=>{
      const {width:w,height:h}=canvas, s=Math.min(w,h*1.12)/1.19/2
      ctx.clearRect(0,0,w,h)
      ctx.globalCompositeOperation='lighter'
      ctx.fillStyle='#8e75ff'
      const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),cr=cos(.64),sr=sin(.64)
      for(let i=0;i<vertices.length;i+=7) {
        const x=vertices[i]*ca-vertices[i+1]*sa,y=vertices[i]*sa+vertices[i+1]*ca
        const yy=y*cb-vertices[i+2]*sb,z=y*sb+vertices[i+2]*cb
        const r=vertices[i+4]*s/440
        ctx.globalAlpha=Math.min(1,vertices[i+3]*(.6+.55*z))
        ctx.fillRect(w/2+(x*cr-yy*sr)*s*(1+.135*z),h/2-(x*sr+yy*cr)*s*(1+.135*z),r,r)
      }
    }
  }
  let previous=''
  return (ms:number,now:number,animating:boolean)=>{
    const key=[yaw,pitch,canvas.width,canvas.height,ms].join('/')
    if(key===previous||(animating&&now-last<(gl?30:90)))return
    previous=key
    last=now
    render(yaw+.56+.15*sin(ms*.00022),pitch+.09*sin(ms*.00034),ms/1000)
  }
}
