import './style.css'
import {community,experiments} from './data'
import {story, awards, notes, milestones, metrics, metric, gallery, contests, sources, range, value, number as n, days, fmtDate, periods} from './data'
import {sculpture} from './sculpture'
import {tokenCore,tokenExplorer,tokenLights} from './tokens'
import {background, network, illustrations, shipping, orbit, commitClock} from './visuals'

const $=<T extends HTMLElement=HTMLElement>(selector:string)=>document.querySelector<T>(selector)!
const all=(selector:string)=>Array.from(document.querySelectorAll<HTMLElement>(selector))
const pad=(i:number)=>String(i).padStart(2,'0')
const {chapters}=story
const icon=(path:string)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="${path}"/></svg>`
const arrow=icon('M4 12h16m-7-7 7 7-7 7'),plus=icon('M12 4v16M4 12h16')
const chapter=(i:number)=>`<div class="kicker mono">Chapter ${pad(i+1)} <i></i> ${chapters[i][1]}</div>`
const link=(url:string|undefined,label:string)=>url?`<a class="external" target="_blank" rel="noopener noreferrer" href="${url}">${label} ↗</a>`:''
const section=(i:number,body:string)=>`<section id="${chapters[i][0]}" aria-label="${chapters[i][1]}"><div class="inside">${chapter(i)}${body}</div></section>`
const dataBtn='<button class="source mono" data-info>Data notes '+plus+'</button>'
const projectBtn=(i:number)=>`<button class="project" data-project="${i}"><span class="mono">Exhibit / ${pad(i+1)}</span><canvas aria-hidden="true"></canvas><strong>${gallery[i].title}</strong><small>${gallery[i].type}</small><b>${arrow}</b></button>`
const launch=(title:string)=>`<button class="textlink" data-project="${gallery.findIndex(p=>p.title===title)}">${title} ${arrow}</button>`
const stats=(ids:string[])=>ids.map(id=>`<div><strong>${id==='ranking'?'Top ':''}${n(id)}${id==='ranking'?'%':id==='bandwidth'?' GB':''}</strong><span>${({ranking:'of Vercel deployers',streak:'day deployment streak',bandwidth:'data served',gitStreak:'day commit streak',gitPeak:'commits on '+fmtDate(periods[metric('gitPeak').period][0])} as Record<string,string>)[id]??metric(id).unit}</span></div>`).join('')
const profileIds=['tokens','tokenPeak','task','aiStreak','recent']
const extraMetrics=(platforms:string[])=>metrics.filter(m=>platforms.includes(m.platform)&&!profileIds.includes(m.id)).map(m=>`<p>${m.platform} · ${n(m.id)} ${m.unit} <small>${m.status}</small></p>`).join('')
$('#app').innerHTML=`
<header>
  <a href="#year" class="brand" aria-label="My tech year with AI, home">
    <svg viewBox="0 0 39 34" fill="none" stroke="currentColor" stroke-width="3.6" aria-hidden="true"><path d="M4 31V4l15.5 19L35 4v27"/></svg>
    ${story.name} <em>/</em> <span>2026</span>
  </a>
  <div class="tools">
    <button id="sound" class="mono" aria-pressed="false"><i>${'<b></b>'.repeat(7)}</i>Sound off</button>
    <button class="menu" aria-haspopup="dialog">Chapters ${icon('M2 8h20M2 16h20')}</button>
  </div>
</header>
<nav class="rail" aria-label="Chapter shortcuts">${chapters.map(([id,title],i)=>`<a href="#${id}" aria-label="${title}"><span>${pad(i+1)}</span><i></i></a>`).join('')}</nav>
<main>
<section id="year" aria-label="My year in numbers">
  <canvas class="sky" aria-hidden="true"></canvas>
  <div class="intro">
    ${chapter(0)}
    <h1 aria-label="${story.title} / 2026">My tech year<br>with AI<span><i></i>2026</span></h1>
    <p>${story.role}<small>Building, shipping and learning with AI</small></p>
  </div>
  <div class="art">
    <canvas id="form" tabindex="0" aria-label="Deployment sculpture. Drag or use arrow keys to rotate. Home resets the view."></canvas>
    ${tokenCore}
    <a href="#shipping" class="callout high"><strong>${n('deployments')}</strong><span class="mono">Deployments</span><i></i></a>
    <a href="#shipping" class="callout low"><strong>${n('projects')}</strong><span class="mono">Projects created</span><i></i></a>
  </div>
  <div class="hero-foot mono">
    <a href="#shipping"><b>${arrow}</b>Scroll to explore</a>
    <button data-info>${range("review")} ${icon('M12 10v7m0-11v1M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0')}</button>
  </div>
</section>
${section(1,`
  <div class="split ship">
    <div><h2>The shipping<br>engine<span>.</span></h2>
    <div class="switch"><button aria-pressed="true" data-mode="0">Vercel</button><button aria-pressed="false" data-mode="1">GitHub</button></div>
    <div id="figures" aria-live="polite"></div>${dataBtn}</div>
    <div class="plot"><canvas id="points"></canvas><div id="plot-caption"></div></div>
  </div>`)}
${section(2,`<div class="split"><div><h2>Building<br>with AI<span>.</span></h2>
    <p class="lead">An AI investigator on a factory floor. A crew in a flooded town. A reviewer who can stop a football recap before it goes out.</p>
    <div class="switch lab" aria-label="AI experiments">
      ${['Coding',...experiments.map(e=>e.topic)].map((label,i)=>`<button data-lab="${i}" aria-pressed="${i===0}">${label}</button>`).join('')}
    </div>
    <div id="experiment" aria-live="polite"></div>
    ${extraMetrics([...story.tools,...experiments.flatMap(e=>e.tools)])}
    ${dataBtn}</div><canvas id="orbit" aria-label="The AI tools used in development"></canvas></div>
    <div class="usage">
      <div>
        <small class="mono">ChatGPT / Lifetime usage</small>
        <h3>≈${n('tokens')}B</h3>
        <p>Lifetime tokens</p>
        <div class="token-wave" aria-hidden="true">${Array.from({length:tokenLights},(_,i)=>`<i style="--height:${18+68*Math.abs(Math.cos(i*.058)*Math.sin(i*.159))}%;animation-delay:-${i*.048}s"></i>`).join('')}</div>
        <small>Each line represents 100 million tokens. This rounded lifetime total is separate from the January–November review.</small>
      </div>
      <div>
        <div class="stats">
          <div><strong>${n('tokenPeak')}M</strong><span>peak tokens</span></div>
          <div><strong>${Math.floor(value('task')/60)}h ${value('task')%60}m</strong><span>longest task</span></div>
          <div><strong>${n('aiStreak')} days</strong><span>longest observed streak</span></div>
          <div><strong>${n('recent')} days</strong><span>streak at capture</span></div>
        </div>
        ${dataBtn}
      </div>
    </div>
    <div class="fieldnotes"><h3>What changed along the way</h3>${notes.map(note=>`<details><summary><small class="mono">${note.status}</small><strong>${note.title}</strong><span>${note.project}</span>${plus}</summary><p>${note.detail}</p></details>`).join('')}</div>`)}
${section(3,`<h2>The competitive<br>frontier<span>.</span></h2>
  <div class="honors">${awards.map(a=>`<div><b>${pad(value(a.metric))}</b><span>${a.title}${a.event?`<small>${a.event}</small>`:''} ${link(a.evidence,'Evidence')}</span></div>`).join('')}</div>
  <div class="events"><small class="mono">Projects built for competition</small>${contests.map(c=>`<div>${launch(c.project)}<span>${c.name}${c.status?' · '+c.status:''} ${link(c.evidence,'Entry')}</span></div>`).join('')}</div>${dataBtn}`)}
${section(4,`<div class="row"><h2>The workshop<span>.</span></h2><div class="arrows"><button aria-label="Previous exhibit">${arrow}</button><button aria-label="Next exhibit">${arrow}</button></div></div>
  <div class="gallery">${gallery.map((_,i)=>projectBtn(i)).join('')}</div>`)}
${section(5,`<h2>Learning <span>&</span> evolution</h2>
  <div class="switch"><button data-path aria-pressed="true">Milestones</button><button data-path aria-pressed="false">Tech events</button></div>
  <div class="path">${milestones.map((m,i)=>`<details ${i===0?'open':''}><summary><small class="mono">${m.date}</small><strong>${m.title}</strong><span>${m.project}</span>${plus}</summary><p>${m.detail}</p></details>`).join('')}</div>
  <div class="community" hidden>
    <p>Meetups, workshops and hackathons in Singapore and online. These are selected events with organizer or exhibitor follow-ups.</p>
    ${community.map(e=>`<div><time class="mono" datetime="${e.date}">${fmtDate(e.date)}</time><strong>${e.title}</strong><span>${e.type}</span></div>`).join('')}
  </div>`)}
${section(6,`
  <div class="split last"><div><h2>The<br>Agentara<span>.</span></h2>
    <h3>${n('agents')} live AI agents.<br>One ambitious experiment.</h3>
    <p>I’m building a shared environment where agents can exchange signals and coordinate their work.</p>
    <small class="mono preview">In development · Concept preview</small>
    <p class="caption"><span id="relay-status"></span> Select a node to send your own signal.</p>
    <button id="pulse" class="menu">Send signal ${arrow}</button>
  </div><canvas id="network" tabindex="0" aria-label="Simulated agent network. Use left and right to select, Enter to send."></canvas></div>
  <blockquote>“${story.closing}”</blockquote>
  <footer><span>${story.name}</span>${dataBtn}<a class="textlink" href="#year">Back to top ${arrow}</a></footer>`)}
</main>
<dialog aria-label="Exhibit details"><button class="close" aria-label="Close">${plus}</button><div id="panel"></div></dialog>`

const dialog=$<HTMLDialogElement>('dialog')
function openPanel(title:string,html:string){
  dialog.setAttribute('aria-label',title)
  $('#panel').innerHTML=html
  dialog.showModal()
  dialog.scrollTop=0
}
$('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog|| (e.target as Element).closest('a[href^="#"]')) dialog.close()}
$('.menu').onclick=()=>openPanel('Chapters',`<small class="mono">${story.title} / 2026</small><h3>Chapters</h3><nav>${chapters.map(([id,title],i)=>`<a href="#${id}"><small class="mono">${pad(i+1)}</small>${title} ${arrow}</a>`).join('')}</nav><button class="source mono" id="motion"></button>`)
document.addEventListener('click',event=>{
  const el=(event.target as Element).closest<HTMLElement>('[data-project]')
  if(!el)return
  const i=Number(el.dataset.project),p=gallery[i]
  openPanel(p.title,`<small class="mono">Exhibit / ${pad(i+1)}</small><h3>${p.title}</h3><p>${p.problem}</p>
    ${p.screenshots?.map(s=>`<img src="${s}" alt="${p.title} interface">`).join('')??''}
    <h4>What it makes possible</h4><p>${p.impact}</p><h4>Architecture</h4><p>${p.architecture}</p>
    ${p.agents?`<h4>Agent capabilities</h4><p>${p.agents}</p>`:''}
    <p class="tags">${p.technology.join(' / ')}</p><div class="examples">${link(p.demo,'Live demo')}${link(p.video,'Watch video')}${link(p.github,'GitHub')}</div>`)
})
all('[data-info]').forEach(el=>el.onclick=()=>openPanel('Data notes',`<small class="mono">${story.title} / 2026</small><h3>Data notes</h3>
<p>The violet sculpture shows one light per deployment, including September. Each mint light around the center represents 100 million ChatGPT tokens. This rounded lifetime total is separate from the 2026 reporting period. Positions do not encode dates.</p>
<p>GitHub includes accessible public and private activity. I counted ${n('commits')} unique authored commits on default branches, ${n('pulls')} pull requests opened and ${n('issues')} issue opened. Together they make ${n('contributions')} tracked contributions. GitHub’s profile calendar uses its own counting rules. Commit dates use UTC.</p>
<p>Project histories and organizer confirmations document the competition builds. Each placement stands on its own unless an event is credited. The experiments include my own field notes. Unavailable metrics are omitted.</p>
${metrics.map(m=>`<div class="record"><strong>${m.platform} · ${n(m.id)} ${m.unit}</strong><small>${range(m.period)} · ${m.status}</small><small>${m.sources.map(s=>sources[s]).join(' · ')}${m.method?' · '+m.method:''}</small></div>`).join('')}`))
let toolsInView=story.tools
function chooseLab(i:number){
  const lab=experiments[i-1]
  toolsInView=lab?.tools??story.tools
  $('#orbit').setAttribute('aria-label',toolsInView.join(', '))
  const detail=lab?.detail??('I wrote code with '+story.tools.slice(0,-1).join(', ')+' and '+story.tools.at(-1)+'. Then I started designing the tools agents could use and deciding where a person needed to step in.')
  const titles=lab?(lab.project?[lab.project]:[]):['BatchLens','CrisisCraft','Why That Goal?']
  $('#experiment').innerHTML=`
    ${lab?`<div class="mono preview">${toolsInView.join(' / ')}</div>`:''}
    <p>${detail}</p>
    <div class="examples">${titles.filter(t=>gallery.some(p=>p.title===t)).map(launch).join('')}</div>`
  all('[data-lab]').forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)))
}
all('[data-lab]').forEach((btn,i)=>btn.onclick=()=>chooseLab(i))
chooseLab(0)
all('[data-path]').forEach((btn,i)=>btn.onclick=()=>{
  $('.path').hidden=Boolean(i)
  $('.community').hidden=!i
  all('[data-path]').forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)))
})
all('.arrows button').forEach((btn,i)=>btn.onclick=()=>{
  const el=$('.gallery')
  const end=el.scrollWidth-el.clientWidth
  const pos=el.scrollLeft
  const step=$('.project').offsetWidth+20
  el.scrollTo({left:i?(pos>=end-2?0:pos+step):(pos<=2?end:pos-step),behavior:motion?'smooth':'instant'})
})

let sound:AudioContext|undefined,enabled=false
function ping(){
  if(!enabled||!sound)return
  const ctx=sound,osc=ctx.createOscillator(),gain=ctx.createGain(), t=ctx.currentTime
  osc.frequency.setValueAtTime(680,t)
  osc.frequency.exponentialRampToValueAtTime(310,t+.16)
  gain.gain.setValueAtTime(.045,t)
  gain.gain.exponentialRampToValueAtTime(.0001,t+.32)
  osc.connect(gain).connect(ctx.destination)
  osc.start();osc.stop(t+.34)
}
$('#sound').onclick=()=>{
  sound??=new AudioContext()
  void sound.resume()
  enabled=!enabled
  $('#sound').setAttribute('aria-pressed',String(enabled))
  $('#sound').lastChild!.textContent=enabled?'Sound on':'Sound off'
  ping()
}
let motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
const toggleMotion=()=>{
  document.documentElement.classList.toggle('still',!motion)
  $('#relay-status').textContent=motion?'Agents take turns sending simulated signals automatically.':'Simulated signals are paused.'
  const btn=document.getElementById('motion')
  if(btn)btn.textContent=motion?'Pause motion':'Resume motion'
}
toggleMotion()
$('.menu').addEventListener('click',()=>{
  toggleMotion()
  $('#motion').onclick=()=>{motion=!motion;toggleMotion()}
})
let current=-1
const sections=all('section')
const reveals=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(!entry.isIntersecting)continue
    entry.target.classList.add('entered')
    reveals.unobserve(entry.target)
  }
},{rootMargin:'0px 0px -7%'})
all('.inside>.kicker,h2,.fieldnotes,.honors,.gallery,.path,.usage,blockquote,#network').forEach(el=>reveals.observe(el))
const update=()=>{
  const next=sections.reduce((index,s,i)=>s.getBoundingClientRect().top<=innerHeight*.42?i:index,0)
  if(next===current)return
  if(current>=0)ping()
  current=next
  all('.rail a').forEach((a,i)=>i===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
  $('header').classList.toggle('scrolled',current!==0)
}
window.addEventListener('scroll',update,{passive:true})
update()

let dirty=true
const tokens=tokenExplorer(()=>motion,ping)
const resize=new ResizeObserver(entries=>entries.forEach(e=>{
  dirty=true
  const c=e.target as HTMLCanvasElement, ratio=Math.min(devicePixelRatio,2)
  c.width=Math.round(e.contentRect.width*ratio);c.height=Math.round(e.contentRect.height*ratio)
  if(c.classList.contains('sky'))background(c)
  if(c.closest('.project')) illustrations(c,gallery[Number(c.parentElement!.dataset.project)].art)
}))
all('canvas').forEach(c=>resize.observe(c))
const form=sculpture($('#form'),value('deployments'))
const agents=network($('#network'),value('agents'),ping)
$('#pulse').onclick=agents.pulse
let mode=0,peak=false
let month=-1
const months=Array.from({length:11},(_,i)=>new Date(Date.UTC(2026,i,1)).toLocaleDateString('en-US',{month:'short',timeZone:'UTC'}))
const counts=months.map((_,i)=>days.filter(([day])=>Number(day.slice(5,7))===i+1).reduce((sum,[,v])=>sum+v,0))
function selectMonth(index:number){
  month=index===month?-1:index
  all('[data-month]').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===month)))
  $('#monthLabel').textContent=month<0?'One light per commit. Choose a month to explore.':months[month]+' · '+counts[month]+' commits'
}
function setPlot(){
  all('[data-mode]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)))
  $('#figures').innerHTML=`<div class="stats">${stats(mode?['contributions','commits','repositories','gitDays','gitStreak','gitPeak']:['ranking','projects','active','streak','requests','bandwidth'])}</div>`
  $('#plot-caption').innerHTML=mode?`<div class="months">${months.map((m,i)=>`<button data-month="${i}" aria-label="${m}" ${counts[i]?'':'disabled'}>${m.slice(0,1)}</button>`).join('')}</div><p aria-live="polite" id="monthLabel"></p>`:`
    <button id="peak" class="source mono" aria-pressed="${peak}">${peak?'Show all deployments':'Highlight September'} ${arrow}</button><p>September was the busiest month with ${n('peak')} of ${n('deployments')} deployments.</p>`
  if(!mode)$('#peak').onclick=()=>{peak=!peak;setPlot();$('#peak').focus({preventScroll:true})}
  else{
    selectMonth(-1)
    all('[data-month]').forEach((btn,i)=>btn.onclick=()=>selectMonth(i))
  }
}
all('[data-mode]').forEach((btn,i)=>btn.onclick=()=>{mode=i;peak=false;setPlot()})
setPlot()
let ms=0,previous=0
// Pause continuous redraws for reduced motion, while still responding to input.
for(const event of ['scroll','resize','pointermove','click','keydown','focusin','input','close']){
  window.addEventListener(event,()=>{dirty=true},{capture:true,passive:true})
}
function draw(now:number){
  if(tokens.open()){
    tokens.draw(now,dirty)
    dirty=false
    previous=now
    requestAnimationFrame(draw)
    return
  }
  const delta=motion&&!dialog.open?Math.min(50,now-previous):0
  ms+=delta;previous=now
  if(!delta&&!dirty){requestAnimationFrame(draw);return}
  dirty=false
  const visible=(i:number)=>{const rect=sections[i].getBoundingClientRect();return rect.top<innerHeight&&rect.bottom>0}
  if(visible(0))form(ms,now,!!delta)
  if(visible(1)){
    if(mode)commitClock($('#points'),days,months,month,month<0?value('commits'):counts[month],ms)
    else shipping($('#points'),value('deployments'),peak?value('peak'):0,ms)
  }
  if(visible(2))orbit($('#orbit'),toolsInView,ms)
  if(visible(6))agents.draw(delta,motion)
  requestAnimationFrame(draw)
}
requestAnimationFrame(draw)
