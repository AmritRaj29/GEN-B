import React,{useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowUpRight,ArrowRight,Bookmark,Wallet,ReceiptText,Landmark,RotateCcw,Sun,Moon,Trash2,Plus,ShieldCheck,ChartPie,Check,ChevronRight} from 'lucide-react'
import {calculate,rupees} from './money.ts'
import '@fontsource-variable/manrope'
import {Workspace,resolve as route} from './dashboard.tsx'
import './style.css'
import './dashboard.css'
import {examples} from './activity.ts'

const example=['25000','9500','5000']
const labels=['Available balance','Upcoming bills','Savings reserve']
const icons=[Wallet,ReceiptText,Landmark]
const routes=['Home','Dashboard','Planner','Saved plans']
const path=(name:string)=>'#'+name.toLowerCase().replace(' ','-')
type Plan={id:string,name:string,values:string[]}
const storageKey='genb.plans.v1'
function readPlans():Plan[]{
  try{
    const rows=JSON.parse(localStorage.getItem(storageKey)??'[]')
    return rows.filter((p:Plan)=>typeof p?.id==='string' && typeof p.name==='string' && Array.isArray(p.values) && p.values.every(v=>typeof v==='string') && calculate(p.values))
  }catch{return []}
}
function Art(){
  return <div className="art" aria-hidden="true">
    <img src="/viper.webp" alt=""/>
    {[1,2,3].map(n=><span key={n} className={'coin c'+n}>₹</span>)}
  </div>
}
function App(){
  const [values,setValues]=useState(example)
  const [rows,setRows]=useState(examples)
  const [page,setPage]=useState(route)
  const [light,setLight]=useState(false)
  const [plans,setPlans]=useState(readPlans)
  const [name,setName]=useState('')
  const [message,setMessage]=useState('')
  const [online,setOnline]=useState('Checking API')
  useEffect(()=>{
    const change=()=>{document.title=route()+' · GEN B';setPage(route());setMessage('');window.scrollTo(0,0)}
    window.addEventListener('hashchange',change)
    fetch('/api/health').then(r=>r.json()).then(r=>setOnline(r.status==='ok'?'API online':'API offline')).catch(()=>setOnline('API offline'))
    return ()=>window.removeEventListener('hashchange',change)
  },[])
  const home=page==='Home', planner=page==='Planner'
  const result=calculate(values),free=result?.remaining??0
  const amount=result?rupees(Math.abs(free)):'—'
  const total=result?Math.max(result.balance,result.bills+result.reserve,1):1
  const update=(items:Plan[])=>{
    try{localStorage.setItem(storageKey,JSON.stringify(items));setPlans(items);return true}
    catch{setMessage('Browser storage unavailable. Check site permissions.');return false}
  }
  const save=(e:React.FormEvent)=>{
    e.preventDefault()
    if(result && update([{id:crypto.randomUUID(),name:name.trim()||'Plan '+(plans.length+1),values},...plans])){
      setMessage('Saved on this device.');setName('')
    }
  }
  return <main className={light?'light':''}>
    {home&&<><header><div className="wrap top">
      <a href="#home" aria-label="GEN B home" className="brand"><img src="/gen-b.webp" alt="GEN B"/></a>
      <nav>{routes.map(n=><a key={n} aria-current={page===n?'page':undefined} href={path(n)}>{n}</a>)}</nav>
      <div className="actions"><button className="icon" aria-label={light?'Dark mode':'Light mode'} title={light?'Dark mode':'Light mode'} onClick={()=>setLight(!light)}>{light?<Moon/>:<Sun/>}</button>
      <a href="#dashboard" className="btn launch">Dashboard<ArrowUpRight/></a></div>
    </div></header>
    <div className="wrap">
      <section className="hero">
        <Art/>
        <div className="copy">
          <div className="kicker">Personal finance</div>
          <h1>Know what’s<br/><em>safe to spend.</em></h1>
          <p>Set aside your bills and savings. See exactly how much you have left for everyday spending.</p>
          <div className="actions"><a className="btn red" href="#planner">Plan my spending <ArrowRight/></a>
          <a className="btn" href="#saved-plans"><Bookmark/>Saved plans</a></div>
        </div>
      </section>
      <section className="overview">
        <div className="row"><h2>Spending overview</h2><a className="edit" href="#planner">Edit amounts <ChevronRight/></a></div>
        <div className="cards">{[...icons,ChartPie].map((Icon,i)=><a href="#planner" className="panel stat" key={i}>
          <div className="label"><span><Icon/></span>{i===3?(free<0?'Shortfall':'Safe to spend'):labels[i]}</div>
          <strong>{result?[rupees(result.balance),rupees(result.bills),rupees(result.reserve),amount][i]:'—'}</strong>
        </a>)}</div>
        <p className="note">{values===example?'Example amounts in INR. Edit them to try your own plan.':result?'Showing your current plan in INR.':'Finish entering amounts in the planner.'}</p>
      </section></div></>}
      {!home&&<Workspace rows={rows} setRows={setRows} page={page} values={values} example={values===example} light={light} toggle={()=>setLight(!light)} art={<Art/>}>
      <section className="banner"><Art/><div className="copy"><div className="kicker">GEN B / INR</div><h1>{planner?'Spending planner':'Saved plans'}</h1>
      <p>{planner?'Adjust your amounts to see what’s left.':'Your spending scenarios, stored only in this browser.'}</p></div></section>
      {planner?<div className="columns">
        <section className="panel"><div className="row"><h2>Your money</h2><button className="edit" onClick={()=>{setValues(example);setMessage('');setName('')}}><RotateCcw/>Reset example</button></div>
        {labels.map((label,i)=><label key={label}>{label}<span className="field">₹
          <input aria-label={label} inputMode="decimal" placeholder="0.00" value={values[i]} onChange={e=>{setValues(values.map((v,j)=>j===i?e.target.value:v));setMessage('')}}/></span></label>)}
        <p className="note">Include only unpaid bills and savings still in your balance.</p></section>
        <section className="panel summary">
          <div aria-live="polite"><div className="kicker">{free<0?'Shortfall':'Safe to spend'}</div>
          <h2 className="amount">{amount}</h2>
          {!result?<p role="alert">Enter positive amounts or zero, with up to 10 digits and 2 decimal places.</p>:<>
          <div className="bar">{[result.bills,result.reserve,Math.max(free,0)].map((n,i)=><i key={i} style={{width:n/total*100+'%'}}/>)}</div>
          {['Bills','Savings','Available'].map((s,i)=><div key={s} className="part"><i/>{s}<b>{rupees([result.bills,result.reserve,Math.max(free,0)][i])}</b></div>)}
          {free<0&&<p className="note">Your bills and savings exceed your balance.</p>}</>}</div>
          <form onSubmit={save}><label>Plan name (optional)<span className="field"><input maxLength={48} placeholder="e.g. January budget" value={name} onChange={e=>{setName(e.target.value);setMessage('')}}/></span></label>
          <button className="btn red" disabled={!result}><Bookmark/>Save plan</button></form>
          <p className="note" role="status">{message||'Saved plans stay in this browser on this device.'}</p>
        </section></div>:<section>
        <div className="row"><h2>{plans.length} {plans.length===1?'plan':'plans'}</h2><a href="#planner" className="btn red" onClick={()=>{setValues(example);setName('')}}><Plus/>New plan</a></div>
        {plans.length===0&&<div className="panel empty"><Bookmark/><h2>No saved plans yet</h2><p>Save your first plan to compare different budgets here.</p><a className="edit" href="#planner">Go to planner <ArrowRight/></a></div>}
        <p role="status">{message}</p>
        {plans.map(p=>{
          const r=calculate(p.values)!
          return <article className="panel saved" key={p.id}><div><h2>{p.name}</h2><p>{rupees(r.balance)} balance</p></div>
          <div><p>{r.remaining<0?'Shortfall':'Safe to spend'}</p><strong>{rupees(Math.abs(r.remaining))}</strong></div>
          <div className="actions"><a href="#planner" className="btn" onClick={()=>{setValues(p.values);setName(p.name)}}>Open <ArrowUpRight/></a>
          <button aria-label={'Delete '+p.name} className="icon" onClick={()=>{if(confirm('Delete "'+p.name+'" from this device?'))update(plans.filter(x=>x.id!==p.id))}}><Trash2/></button></div></article>
        })}</section>}
      </Workspace>}
      {home&&<div className="wrap"><footer><span><ShieldCheck/>Amounts stay on this device</span><span>{online==='API online'&&<Check/>}{online} · v0.3.0</span></footer>
    </div>}
  </main>
}
createRoot(document.getElementById('root')!).render(<App/>)
