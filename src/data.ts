import report from '../data/metrics.json' with { type: "json" }
import series from '../data/commit-days.json' with { type: "json" }
import story from '../data/story.json' with { type: "json" }
import projects from '../data/projects.json' with { type: "json" }
import placements from '../data/awards.json' with { type: "json" }
import events from '../data/events.json' with { type: "json" }
import milestones from '../data/milestones.json' with { type: "json" }
import notes from '../data/notes.json' with { type: "json" }
import community from '../data/community.json' with { type: "json" }
import experiments from '../data/experiments.json' with { type: "json" }

export {story,notes,milestones,community,experiments}
export const awards:{metric:string;title:string;event?:string;evidence?:string}[]=placements
export const days=Object.entries(series.days).sort(([a],[b])=>a.localeCompare(b))
export interface Project {
  title:string; type:string; art:string; problem:string; impact:string
  architecture:string; agents?:string; technology:string[]
  demo?:string; github?:string; video?:string; screenshots?:string[]
}
export const gallery:Project[]=projects
export const contests:{name:string;project:string;evidence?:string;status?:string}[]=events
export const periods:Record<string,string[]>=report.periods
export const sources:Record<string,string>=report.sources
export const metrics=report.metrics
export const metric=(id:string)=>{
  const item=metrics.find(m=>m.id===id)
  if(!item)throw Error('Missing required metric: '+id)
  return item
}
export const value=(id:string)=>metric(id).value
export const number=(id:string)=>value(id).toLocaleString('en-US')
export const fmtDate=(iso:string)=>new Date(iso+'T00:00Z').toLocaleDateString('en-US',{month:'short',day:'2-digit',timeZone:'UTC'})
const undated:Record<string,string>={lifetime:'Lifetime to capture',snapshot:'At capture · date unspecified'}
export const range=(period:string)=>undated[period]??([...new Set(periods[period].map(fmtDate))].join(' — ')+', '+periods[period][1].slice(0,4))
export function checkData(){
  // Editorial strings also appear in double-quoted attributes.
  const checkText=(v:unknown):void=>{
    if(typeof v==='string'&&/[<>"]/.test(v))throw Error('Use plain text and typographic quotes in published data')
    if(v&&typeof v==='object')Object.values(v).forEach(checkText)
  }
  checkText([report,story,projects,events,awards,milestones,notes,community,experiments])
  if(new Set(community.map(item=>item.date+item.title)).size!==community.length)
    throw Error('Duplicate community event')
  const ids=new Set<string>()
  for(const m of metrics){
    if(!m.id||ids.has(m.id)||!m.unit||!m.platform||!Number.isFinite(m.value)||m.value<0||
       !['verified','rounded','estimated','self-reported','planned'].includes(m.status)||
       !m.sources.length||m.sources.some(s=>!Object.hasOwn(sources,s)))
      throw Error('Duplicate or invalid metric: '+m.id)
    ids.add(m.id)
    if(Object.hasOwn(undated,m.period)){
      if(!m.method||m.subsetOf||m.platform!=='ChatGPT')throw Error('Check undated usage scope: '+m.id)
      continue
    }
    const interval=periods[m.period]
    if(!interval||interval.length!==2||interval.some(d=>!/^2026-\d\d-\d\d$/.test(d)||new Date(d).toISOString().slice(0,10)!==d)||interval[0]>interval[1])
      throw Error('Check period for '+m.id)
    if(m.subsetOf){
      const parent=metric(m.subsetOf), span=periods[parent.period]
      if(parent.id===m.id||m.value>parent.value||m.unit!==parent.unit||m.platform!==parent.platform||interval[0]<span[0]||interval[1]>span[1])
        throw Error('Invalid subset: '+m.id)
    }
  }
  for(const id of ['deployments','ranking','peak','active','projects','streak','requests','bandwidth','commits','gitDays','repositories','pulls','gitStreak','gitPeak','contributions','issues']){
    if(metric(id).status!=='verified')throw Error('Replace headline with verified data: '+id)
  }
  if(value('contributions')!==value('commits')+value('pulls')+value('issues'))
    throw Error('Reconcile tracked contributions without adding repository counts or duplicate events')
  if(value('streak')>value('active')||metric('peak').subsetOf!=='deployments'||metric('agents').status!=='planned')
    throw Error('Review streak, peak and agent scope')
  const [from,to]=periods[metric(series.metric).period]
  let total=0, maxRun=0, run=0, last=0, peak=0
  for(const [day,count] of days){
    const t=Date.parse(day)
    if(day<from||day>to||new Date(t).toISOString().slice(0,10)!==day||!Number.isInteger(count)||count<=0)
      throw Error('Invalid commit day: '+day)
    run=t-last===86400000?run+1:1
    last=t
    maxRun=Math.max(maxRun,run)
    peak=Math.max(peak,count)
    total+=count
  }
  if(total!==value('commits')||maxRun!==value('gitStreak')||days.length!==value('gitDays')||
     peak!==value('gitPeak')||!days.some(([d,n])=>d===periods[metric('gitPeak').period][0]&&n===peak))
    throw Error('Reconcile GitHub totals with the anonymous daily series')
  for(const e of contests) if(!gallery.some(p=>p.title===e.project))throw Error('Unknown project: '+e.project)
  for(const a of awards)metric(a.metric)
  for(const url of [...gallery.flatMap(p=>[p.demo,p.github,p.video,...p.screenshots??[]]),...contests.map(c=>c.evidence),...awards.map(a=>a.evidence)]){
    if(url&&!/^(https:\/\/|\.\/)/.test(url))throw Error('Expected HTTPS or relative media URL')
  }
}
