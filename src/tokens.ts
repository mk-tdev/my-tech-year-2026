import {value, number as formatted} from './data'
import {randomSequence} from './sculpture'
import './tokens.css'

export const tokenLights=Math.round(value('tokens')*10)
const total=formatted('tokens')+'B'
const tau=Math.PI*2
const step=tau/tokenLights
const lightMs=80
const cycleMs=(tokenLights-1)*lightMs+2400
const origin=-Math.PI/2
const positions=Array.from({length:tokenLights},(_,i)=>origin+i*step)
const ring=positions.map((angle,i)=>{
  const x=100+94*Math.cos(angle),y=100+94*Math.sin(angle)
  return `<circle cx="${x}" cy="${y}" r="1.18" style="animation-delay:${-i*4/tokenLights}s"/>`
}).join('')

export const tokenCore=`
  <button class="token-core" aria-haspopup="dialog" aria-label="Explore ChatGPT lifetime usage, approximately ${formatted('tokens')} billion tokens">
    <svg class="mint-ring" viewBox="0 0 200 200" aria-hidden="true">${ring}</svg>
    <span class="mono">ChatGPT</span>
    <strong>≈${total}</strong>
    <span>Lifetime tokens</span>
    <span class="explore mono">Explore <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13L13 3M4 3H13V12" stroke="currentColor" stroke-width="1.6" fill="none"/></svg></span>
  </button>`

// A fixed inner light represents each 100M block. Dust and traveling glints
// trace the same arms and do not encode any additional usage or time series.
function buildArm(index:number){
  const random=randomSequence(13+index*327)
  const phase=index*step
  const length=158+22*Math.sin(phase*5)+13*Math.cos(phase*9)+random()*29
  const bend=1.87+.23*Math.sin(phase*4)
  const point=(t:number)=>{
    const a=origin+phase+bend*(1-Math.exp(-t*2.6))+.19*t*Math.sin(phase*6+t*5)
    const r=136+length*Math.pow(t,1.24)
    return [Math.cos(a)*r,Math.sin(a)*r]
  }
  const path=new Path2D()
  for(let i=0;i<=80;i++){
    const [x,y]=point(i/80)
    path.lineTo(x,y)
  }
  const dust=new Path2D()
  for(let i=0;i<540;i++){
    const t=random(),[x,y]=point(t)
    const size=.46+random()**5*1.48
    const spread=4+24*t*t
    dust.rect(x+(random()-.5)*spread,y+(random()-.5)*spread,size,size)
  }
  return {path,dust,point,offset:random(),speed:random()*.09+.08}
}

export function tokenExplorer(motion:()=>boolean,ping:()=>void){
  const trigger=document.querySelector<HTMLButtonElement>('.token-core')!
  const dialog=document.createElement('dialog')
  dialog.className='token-dialog'
  dialog.setAttribute('aria-labelledby','token-title')
  dialog.innerHTML=`
    <div class="token-stage">
      <div class="token-top">
        <div><span class="mono">ChatGPT</span><h2 id="token-title">Lifetime usage</h2></div>
        <button aria-label="Close lifetime usage" autofocus>×</button>
      </div>
      <div class="token-space">
        <canvas aria-hidden="true"></canvas>
        <div class="token-readout">
          <strong></strong>
          <span></span>
          <small class="mono"></small>
        </div>
      </div>
      <div class="token-controls">
        <label for="token-amount">Each light represents <b>100 million tokens</b></label>
        <input type="range" min="1" max="${tokenLights}" value="${tokenLights}" id="token-amount" aria-label="Number of highlighted lights">
        <div class="scale-labels mono"><span>100M</span><span>≈${total} lifetime</span></div>
        <button type="button" class="token-playback" aria-controls="token-amount"></button>
      </div>
    </div>`
  document.body.append(dialog)
  const canvas=dialog.querySelector('canvas')!
  const ctx=canvas.getContext('2d')!
  const input=dialog.querySelector('input')!
  const playback=dialog.querySelector<HTMLButtonElement>('.token-playback')!
  const readout=dialog.querySelector('.token-readout')!
  const arms:ReturnType<typeof buildArm>[]=[]
  const layer=document.createElement('canvas')
  const field=layer.getContext('2d')!
  let selected=tokenLights,last=0,refresh=true
  let playing=false,elapsed=0,painted=0
  function setPlaying(active:boolean){
    playing=active
    playback.textContent=active?'Pause loop':'Play loop'
    playback.dataset.playing=String(active)
    last=performance.now()
    refresh=true
  }
  function select(count:number){
    selected=count
    input.value=String(count)
    const full=count===tokenLights
    const amount=count<10?count*100+'M':(count/10).toLocaleString('en-US')+'B'
    readout.querySelector('strong')!.textContent=full?'≈'+total:amount
    readout.querySelector('span')!.textContent=full?'Lifetime tokens':'of ≈'+total+' lifetime tokens'
    readout.querySelector('small')!.textContent=count+' / '+tokenLights+' lights'
    input.setAttribute('aria-valuetext',amount+' tokens, '+count+' of '+tokenLights+' lights')
    input.style.setProperty('--fill',((count-1)/(tokenLights-1)*100)+'%')
    refresh=true
  }
  trigger.onclick=()=>{
    if(!arms.length)positions.forEach((_,i)=>arms.push(buildArm(i)))
    elapsed=0
    setPlaying(motion())
    select(playing?1:tokenLights)
    dialog.showModal()
    ping()
  }
  dialog.querySelector('button')!.onclick=()=>dialog.close()
  dialog.onclose=()=>{trigger.focus({preventScroll:true})}
  playback.onclick=()=>{
    if(!playing&&selected===tokenLights){
      elapsed=0
      select(1)
    }
    setPlaying(!playing)
  }
  function manualSelect(count:number){
    if(playing)setPlaying(false)
    elapsed=(count-1)*lightMs
    select(count)
  }
  input.onpointerdown=()=>{if(playing)setPlaying(false)}
  input.oninput=()=>manualSelect(input.valueAsNumber)
  input.onchange=ping
  function trace(event:PointerEvent){
    const box=canvas.getBoundingClientRect()
    const x=event.clientX-box.left-box.width/2,y=event.clientY-box.top-box.height/2
    if(Math.hypot(x,y)<Math.min(box.width,box.height)*.12)return
    const angle=(Math.atan2(y,x)-origin+tau)%tau
    manualSelect(Math.min(tokenLights,1+Math.round(angle/step)))
  }
  canvas.onpointerdown=event=>{canvas.setPointerCapture(event.pointerId);trace(event)}
  canvas.onpointermove=event=>{if(canvas.hasPointerCapture(event.pointerId))trace(event)}
  canvas.onpointerup=ping

  // Paint the dim spiral once per cycle, then add only newly lit arms.
  function paintLayer(){
    if(!painted||selected<painted||layer.width!==canvas.width){
      painted=0
      layer.width=canvas.width;layer.height=canvas.height
      const scale=canvas.width/740
      field.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2)
      field.globalCompositeOperation='lighter'
      const glow=field.createRadialGradient(0,0,116,0,0,366)
      glow.addColorStop(0,'#55ffe200')
      glow.addColorStop(.105,'#55ffe234')
      glow.addColorStop(.44,'#6755ff29')
      glow.addColorStop(1,'#572ffe00')
      field.fillStyle=glow
      field.fillRect(-370,-370,740,740)
      field.strokeStyle='#6c669e15'
      field.fillStyle='#8e8bce14'
      for(const {path,dust} of arms){
        field.stroke(path)
        field.fill(dust)
      }
    }
    for(let i=painted;i<selected;i++){
      const {path,dust}=arms[i]
      const mint=i%4===0
      field.strokeStyle=mint?'#78fff8af':'#9585ff97'
      field.lineWidth=mint?1:.75
      field.stroke(path)
      field.fillStyle=mint?'#9affeaac':'#ac91ffa0'
      field.fill(dust)
    }
    painted=selected
  }
  function draw(now:number,dirty:boolean){
    if(!refresh&&!dirty&&(!playing||now-last<30))return
    if(playing){
      elapsed+=Math.max(0,now-last)
      const count=Math.min(tokenLights,1+Math.floor((elapsed%cycleMs)/lightMs))
      if(count!==selected)select(count)
    }
    last=now
    const size=Math.round(canvas.clientWidth*Math.min(2,devicePixelRatio))
    if(!size)return
    if(canvas.width!==size||canvas.height!==size){
      canvas.width=canvas.height=size
      refresh=true
    }
    if(refresh){paintLayer();refresh=false}
    const t=elapsed*.001
    ctx.resetTransform()
    ctx.clearRect(0,0,size,size)
    const scale=size/740
    ctx.setTransform(scale,0,0,scale,size/2,size/2)
    ctx.drawImage(layer,-370,-370,740,740)
    ctx.globalCompositeOperation='lighter'
    arms.forEach(({point,speed,offset},i)=>{
      const active=i<selected
      if(active){
        const f=(offset+t*speed)%1
        const [x,y]=point(f)
        ctx.fillStyle=i%4?'#cbc1ff':'#7ffffb'
        ctx.globalAlpha=Math.sin(f*Math.PI)
        ctx.fillRect(x,y,2.2,2.2)
      }
      const [x,y]=point(0)
      const lit=active
      ctx.globalAlpha=1
      ctx.beginPath()
      ctx.arc(x,y,lit?3.2:2.2,0,tau)
      ctx.fillStyle=lit?'#acfdf4':'#42415c'
      ctx.fill()
      if(lit){
        const flare=ctx.createRadialGradient(x,y,0,x,y,9)
        flare.addColorStop(0,'#52ffefaa');flare.addColorStop(1,'#4dedfc00')
        ctx.globalAlpha=.7+.3*Math.sin(t*2-i*step*3)
        ctx.fillStyle=flare
        ctx.fillRect(x-12,y-12,24,24)
      }
    })
    ctx.globalAlpha=1
    ctx.globalCompositeOperation='source-over'
  }
  return {open:()=>dialog.open,draw}
}
