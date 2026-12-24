import React,{useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {calculate,rupees} from './money.ts'
import './style.css'

const example=['25000','9500','5000']
const labels=['Available balance','Upcoming bills','Savings reserve']
function Planner(){
  const [values,setValues]=useState(example)
  const [online,setOnline]=useState('Checking API')
  const [light,setLight]=useState(false)
  useEffect(()=>{
    fetch('/api/health').then(r=>r.json()).then(r=>setOnline(r.status==='ok'?'API online':'API offline')).catch(()=>setOnline('API offline'))
  },[])
  const result=calculate(values)
  const free=result?.remaining??0
  const total=Math.max(result?.balance??0,(result?.bills??0)+(result?.reserve??0),1)
  return <main className={light?'light':''}>
    <div className="mx-auto max-w-5xl px-5 py-8">
      <header className="flex items-center justify-between">
        <strong className="text-2xl tracking-tight"><b>G</b> GEN B</strong>
        <button onClick={()=>setLight(!light)}>{light?'Dark':'Light'} mode</button>
      </header>
      <section className="mt-16 mb-9">
        <small>SPENDING PLANNER &nbsp; / &nbsp; INR</small>
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mt-4 mb-3">What can I spend?</h1>
        <p>Try the example or enter your own amounts. Values stay in this tab until you refresh.</p>
      </section>
      <div className="grid gap-5 md:grid-cols-2">
        <article>
          {labels.map((label,i)=><label key={label}>{label}
            <span className="flex items-center gap-3 rounded-xl px-4 mt-2 mb-5">₹
            <input inputMode="decimal" className="w-full py-3 text-lg" value={values[i]}
              onChange={e=>setValues(values.map((v,j)=>j===i?e.target.value:v))}/></span>
          </label>)}
          <button onClick={()=>setValues(example)}>Reset example</button>
        </article>
        <article className="summary flex flex-col justify-between" aria-live="polite">
          <div><small>{free<0?'SHORTFALL':'SAFE TO SPEND'}</small>
          <h2 className="font-semibold tracking-tight my-4">{result?rupees(Math.abs(free)):'—'}</h2>
          <p>{!result?'Enter non-negative amounts with up to 10 digits and 2 decimal places.':free<0?'Bills and savings exceed your balance.':'Balance after bills and savings.'}</p></div>
          {result&&<div className="mt-10">
            <div className="flex h-3 rounded-full overflow-hidden mb-6">
              {[result.bills,result.reserve,Math.max(free,0)].map((n,i)=><i key={i} style={{width:n/total*100+'%'}}/>)}
            </div>
            {[result.bills,result.reserve,Math.max(free,0)].map((n,i)=><div className="row flex items-center gap-3 mt-3" key={i}><i className="size-3 rounded-full"/>{['Bills','Savings','Available'][i]}<strong className="ml-auto">{rupees(n)}</strong></div>)}
          </div>}
        </article>
      </div>
      <footer className="flex justify-between mt-7 text-sm"><p>GEN B · v0.1.0</p><p>{online}</p></footer>
    </div>
  </main>
}
createRoot(document.getElementById('root')!).render(<Planner/>)
