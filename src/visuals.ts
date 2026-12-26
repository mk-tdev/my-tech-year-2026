import {randomSequence} from './sculpture'
const {PI,sin,cos,min,max,hypot}=Math, tau=PI*2
type Ctx=CanvasRenderingContext2D
function dot(ctx:Ctx,x:number,y:number,r:number,color:string){
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()
}
function line(ctx:Ctx,x:number,y:number,x2:number,y2:number,color:string){
  ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke()
}
function glow(ctx:Ctx,x:number,y:number,r:number,color:string){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,'transparent')
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
}
export function background(c:HTMLCanvasElement){
  const ctx=c.getContext('2d')!,r=randomSequence(182),w=c.width,h=c.height
  for(let i=0;i<w*h/1250;i++){
    const x=r()*w,y=r()*h,b=r()**3
    ctx.globalAlpha=(.14+.72*b)*(x<w*.4?.55:1)
    dot(ctx,x,y,.3+b*.85,'#bcb5ff')
    if(b>.95){
      glow(ctx,x,y,7,'#785cff88')
      if(r()>.7){
        line(ctx,x-4,y,x+4,y,'#dedaff99')
        line(ctx,x,y-4,x,y+4,'#dedaff99')
      }
    }
  }
}
function stage(c:HTMLCanvasElement){
  const ctx=c.getContext('2d')!,w=c.width,h=c.height,s=min(w,h)/600
  ctx.resetTransform();ctx.clearRect(0,0,w,h)
  ctx.translate(w/2,h/2);ctx.scale(s,s)
  ctx.textAlign='center';ctx.textBaseline='middle'
  return ctx
}
export function shipping(c:HTMLCanvasElement,count:number,peak:number,ms:number){
  const ctx=stage(c),selected=peak||count
  ctx.font='500 101px Inter';ctx.fillStyle='white';ctx.fillText(selected.toLocaleString('en-US'),0,-9)
  ctx.font='16px Plex';ctx.fillStyle='#a8cfff'
  ctx.fillText(peak?'IN SEPTEMBER':'DEPLOYMENTS',0,64)
  for(let i=0;i<count;i++){
    const a=i/count*tau-PI/2+ms*.000026,r=139+134*((i*.61803398875)%1)
    const x=r*cos(a),y=r*sin(a)
    dot(ctx,x,y,2.1+sin(i*75+ms*.002)*.8,i<selected?i%4?'#84baff':'#f7faff':'#29283c')
  }
}
export function commitClock(c:HTMLCanvasElement,days:[string,number][],months:string[],selected:number,total:number,ms:number){
  const ctx=stage(c),step=tau/months.length
  ctx.font='500 86px Inter';ctx.fillStyle='white';ctx.fillText(String(total),0,-8)
  ctx.font='16px Plex';ctx.fillStyle='#b4d6ff'
  ctx.fillText(selected<0?'COMMITS':months[selected].toUpperCase()+' COMMITS',0,53)
  months.forEach((name,i)=>{
    const a=i*step-PI/2,b=a+step/2
    ctx.fillStyle=selected===i?'white':'#97b3ce'
    ctx.fillText(name.toUpperCase(),275*cos(b),275*sin(b))
    line(ctx,115*cos(a),115*sin(a),259*cos(a),259*sin(a),'#91c3ff40')
  })
  const spacing=126/Math.max(...days.map(([,n])=>n))
  for(const [date,count] of days){
    const m=Number(date.slice(5,7))-1
    const a=step*(m+Number(date.slice(8))/32)-PI/2
    for(let i=0;i<count;i++){
      const r=121+i*spacing
      const lit=selected<0||selected===m
      dot(ctx,r*cos(a),r*sin(a),lit?1.15+.15*cos(ms*.002+i):.95,lit?i>9?'#fff':'#83bdff':'#2c354a')
    }
  }
}
export function orbit(c:HTMLCanvasElement,tools:string[],ms:number){
  const ctx=stage(c)
  for(let j=0;j<tools.length;j++){
    ctx.save()
    ctx.rotate(j*PI/tools.length+.2+ms*.000075)
    for(let layer=0;layer<16;layer++){
      ctx.beginPath();ctx.ellipse(0,0,223+layer*3,72+layer*2,0,0,tau)
      ctx.strokeStyle='rgba(106,244,208,'+(.24-layer*.012)+')';ctx.stroke()
    }
    const a=ms*.00042+j*tau/tools.length
    glow(ctx,243*cos(a),86*sin(a),35,'#4ceebb')
    dot(ctx,243*cos(a),86*sin(a),5,'white')
    ctx.restore()
  }
  glow(ctx,0,0,120,'#33eec36b')
  ctx.font='500 22px Inter';ctx.fillStyle='white'
  tools.forEach((name,i)=>ctx.fillText(name,0,30*(i-(tools.length-1)/2)))
}
export function illustrations(c:HTMLCanvasElement,art:string){
  const ctx=stage(c)
  const color=({moon:'#b5a3ff',ball:'#75eb98',cube:'#f9ba71',wave:'#89ceff',sun:'#ff7854',code:'#77eee2',flight:'#8dcaff'} as Record<string,string>)[art]??'#af93ff'
  ctx.globalCompositeOperation='lighter'
  glow(ctx,0,0,290,color+'29')
  for(let j=0;j<46;j++){
    ctx.beginPath()
    for(let i=0;i<=180;i++){
      const u=i*tau/180,v=(j/45-.5)*PI
      let x=200*cos(u),y=200*sin(u)
      switch(art){
        case 'moon': x*=cos(v); y*=cos(v); x+=cos(v*2)*45;break
        case 'ball': x*=cos(v); y=190*sin(v)+y*.3*cos(v);break
        case 'cube': {
          const a=160*Math.sign(x)*Math.abs(cos(u))**.14,b=160*Math.sign(y)*Math.abs(sin(u))**.14
          x=(a-b)*.7;y=(a+b)*.32+v*83;break
        }
        case 'wave': x=i*3.6-324;y=95*cos(u*1.6+v)*cos(v*.6)+v*96+40*sin(u*3-v);break
        case 'sun': x*=cos(v);y=196*sin(v)+sin(u*6+v)*16;break
        case 'flight': x=i*3-270;y=v*78-Math.abs(x)*.65+92+45*sin(u*.5+v);break
        default: x=200*cos(3*u+v)*cos(v*.6);y=197*sin(2*u)*cos(v*.55)
      }
      ctx.lineTo(x,y)
    }
    ctx.strokeStyle=color+'89';ctx.lineWidth=1.55;ctx.stroke()
  }
}
export function network(canvas:HTMLCanvasElement,count:number,ping:()=>void){
  const rand=randomSequence(58)
  const nodes=Array.from({length:count},(_,i)=>{
    const y=1-2*(i+.5)/count,angle=i*2.39996, r=Math.sqrt(1-y*y)
    return {x:r*cos(angle),y,z:r*sin(angle),phase:rand()*tau}
  })
  // Each node can relay a message along its closest links.
  const links:number[][]=[]
  const graph=nodes.map(()=>new Set<number>())
  nodes.forEach((a,i)=>{
    const nearest=nodes.map((b,j)=>({j,d:hypot(a.x-b.x,a.y-b.y,a.z-b.z)})).sort((a,b)=>a.d-b.d)
    for(const {j} of nearest.slice(1,5)){
      if(graph[i].has(j))continue
      links.push([i,j]);graph[i].add(j);graph[j].add(i)
    }
  })
  const hopMs=440
  let selected=-1,launched=0,time=0,nextSignal=0,dist:number[]=[]
  function send(i:number,automatic=false){
    selected=i;launched=time
    if(!automatic)ping()
    dist=nodes.map(()=>Infinity);dist[i]=0
    const queue=[i]
    for(const a of queue)for(const b of graph[a]){
      if(dist[b]!==Infinity)continue
      dist[b]=dist[a]+1;queue.push(b)
    }
    // Let the wave reach the last recipient before starting another.
    nextSignal=time+(Math.max(...dist)+1)*hopMs
    canvas.setAttribute('aria-label','Simulated signal from agent '+(selected+1)+'. Use arrows to select, Enter to send.')
  }
  const project=(t:number)=>nodes.map(p=>{
    const a=t*.000145,z=p.x*sin(a)+p.z*cos(a),s=228+39*z
    const x=p.x*cos(a)-p.z*sin(a)
    return {x:s*x+10*sin(p.phase+t*.001),y:s*p.y+12*cos(p.phase+t*.0008),z}
  })
  canvas.onclick=e=>{
    const rect=canvas.getBoundingClientRect(),s=600/min(rect.width,rect.height)
    const x=(e.clientX-rect.left-rect.width/2)*s,y=(e.clientY-rect.top-rect.height/2)*s
    const hits=project(time).map((p,i)=>({i,d:hypot(p.x-x,p.y-y)})).sort((a,b)=>a.d-b.d)
    send(hits[0].i)
  }
  const pulse=()=>send((selected+1)%count)
  canvas.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return
    e.preventDefault()
    send(e.key==='ArrowLeft'?(max(0,selected)+count-1)%count:e.key==='ArrowRight'?(selected+1)%count:max(0,selected))
  }
  function draw(delta:number,motion:boolean){
    const rect=canvas.getBoundingClientRect()
    if(rect.top>=innerHeight||rect.bottom<=0)return
    time+=delta
    // A stride of 17 moves across the sphere and visits all 50 senders.
    if(delta>0&&time>=nextSignal)send(selected<0?0:(selected+17)%count,true)
    const ctx=stage(canvas),points=project(time)
    ctx.globalCompositeOperation='lighter'
    glow(ctx,0,0,295,'#5525b936')
    const wave=(time-launched)/hopMs
    for(const [i,j] of links){
      const a=points[i],b=points[j],d=min(dist[i],dist[j])
      const active=motion?wave>=d&&wave<d+1:selected===i||selected===j
      line(ctx,a.x,a.y,b.x,b.y,active?'#7dfcff':'rgba(161,129,255,'+(.29+.1*(a.z+b.z))+')')
      if(active||i%4===0){
        let f=active?wave-d:((i+j)*.32+time*.0005)%1
        if(!motion&&active)f=.5
        if(dist[i]>dist[j])f=1-f
        dot(ctx,a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,active?3:1.5,'#dcdcff')
      }
    }
    points.forEach((p,i)=>{
      const r=5+p.z*2+sin(i+time*.002),lit=i===selected||motion&&Math.abs(wave-dist[i])<.6
      glow(ctx,p.x,p.y,r*6,lit?'#3cfafa':'#8042ff99')
      dot(ctx,p.x,p.y,r,lit?'#76fffe':'#9572ff')
      dot(ctx,p.x,p.y,r*.5,'white')
      if(i===selected){
        if(motion&&wave<1){
          ctx.globalAlpha=1-wave
          ctx.beginPath();ctx.arc(p.x,p.y,16+wave*48,0,tau);ctx.strokeStyle='#7dfcff';ctx.stroke()
          ctx.globalAlpha=1
        }
        ctx.beginPath();ctx.arc(p.x,p.y,16,0,tau);ctx.strokeStyle='#acfcff';ctx.stroke()
        ctx.fillStyle='white';ctx.font='14px Plex';ctx.fillText('AGENT '+String(i+1).padStart(2,'0'),p.x,p.y-30)
      }
    })
  }
  return {draw,pulse}
}
