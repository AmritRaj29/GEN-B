import React,{useEffect,useState} from 'react'
import {ArrowRight,ArrowUpRight,Sun,Moon,Bookmark,ChartColumn,Calculator,Wallet,ReceiptText,ShieldCheck,ChevronRight,Plus,Check,Target,MessageSquare} from 'lucide-react'
import {calculate,rupees} from './money.ts'
import {examples,series} from './activity.ts'
import {slug} from './dashboard.tsx'
import './public.css'

const primary=['Home','Features','How it works','About','Contact']
export const publicPages=[...primary,'Privacy','Terms']
const project='https://github.com/AmritRaj29/GEN-B'
const features=[
 [Calculator,'Spending planner','Subtract unpaid bills and savings from your balance in real time.','Planner'],
 [Bookmark,'Saved plans','Keep separate budgets for a regular month and a big purchase.','Saved plans'],
 [Wallet,'Dashboard','Check your current plan alongside clearly marked sample activity.','Dashboard'],
 [ReceiptText,'Upcoming bills','Explore sample due dates and add a bill for this session.','Bills'],
 [ChartColumn,'Cash flow','Compare seven or thirty days of sample income and expenses.','Analytics'],
 [Target,'Budget progress','See how demo expenses count toward four category limits.','Budgets']
] as const
const headings:Record<string,[string,string]>={
 Features:['Explore the tools','Start with your own plan or explore the dashboard with sample activity.'],
 'How it works':['Build a plan','Try three amounts and watch your spending limit change at each step.'],
 About:['Why GEN B?','A balance can look comfortable even when most of it is already spoken for.'],
 Contact:['Get in touch','Ask a question, report a bug or suggest a change.'],
 Privacy:['Your data','How the local Windows release handles your information.'],
 Terms:['Using GEN B','What to expect from this development release.']
}
const info:Record<string,string[][]>={
 About:[
 ['The everyday question','Can I afford a night out if rent is due on Friday? GEN B helps students, roommates and households answer that question before they spend.'],
 ['One calculation','Start with the money available today. Deduct unpaid bills and the savings you want to protect. If those commitments exceed your balance, you’ll see the shortfall.'],
 ['What comes next','Today you can save plans in a local database and try a demo ledger. Permanent transaction history, accounts and recurring reminders are planned.']
 ],
 Privacy:[
 ['Amounts and saved plans','The planner calculates amounts in this browser. Save plan sends its name and amounts to the local API. The default database is shared by browsers on this computer while the server runs. There is no login yet.'],
 ['Removing data','Delete individual plans from Saved plans. Browser imports leave the original copy in browser storage. Keep downloaded backups private. Refreshing clears unsaved changes and resets demo entries.'],
 ['Connections','The app loads assets and checks server availability on the local server. By default the server stores plans locally. A configured external PostgreSQL server receives saved plans instead. GitHub links open a separate website. Issues posted there are public.']
 ],
 Terms:[
 ['Personal planning','The figures depend on what you enter. Check the amounts against your own records before making decisions. GEN B does not move money or pay bills.'],
 ['Demo limits','Quick add, charts, bills and budget activity use temporary data. Some modules are previews. This release has no account sync or cloud backups.'],
 ['Keeping records','Keep your own copy of important records. Export a JSON backup before changing computers. Use the Contact page to report unexpected behaviour without sharing financial details.']
 ]
}
const faq=[
 ['Do I need to sign up?','No. Open the dashboard or start a spending plan directly.'],
 ['What should I enter for bills?','Include unpaid bills you intend to cover from this balance. Leave out money already deducted from the account.'],
 ['Why did my demo transaction disappear?','Quick add is a sandbox. Refreshing restores the original examples. Save a named plan in Planner to keep its three amounts in the database.'],
 ['Can GEN B make payments?','No. The app does not connect to a bank, transfer funds or pay bills.']
]
function FAQ(){
 return <section className="faq"><div><div className="kicker">Help</div><h2>Common questions</h2><a className="edit" href="#contact">Contact <ArrowRight/></a></div>
 <div>{faq.map(([q,a])=><details key={q}><summary>{q}<Plus/></summary><p>{a}</p></details>)}</div></section>
}
const steps=[
 ['Available balance','What can you access today?','Include only the cash or account balance you want to plan with.'],
 ['Upcoming bills','What still needs paying?','Include rent, utilities or other payments due before your next income.'],
 ['Savings reserve','What will you set aside?','Enter the savings you want to keep untouched within this balance.']
]
function Tour({apply}:{apply:(v:string[])=>void}){
 const [index,setIndex]=useState(0)
 const [values,setValues]=useState(['25000','9500','5000'])
 const [label,title,help]=steps[index]
 const result=calculate(values.map((v,i)=>i<=index?v:'0'))
 const free=result?.remaining??0
 const denom=result?Math.max(result.balance,result.bills+result.reserve,1):1
 return <div className="tour">
 <form className="panel" onSubmit={e=>{e.preventDefault();if(!result)return;if(index<2)setIndex(index+1);else apply(values)}}>
 <div className="track">{steps.map(([s],i)=><span key={s} className={i<=index?'on':''}/>)}</div>
 <div className="kicker">Step 0{index+1} / 03</div>
 <h2>{title}</h2><p>{help}</p>
 <label>{label}<span className="field">₹<input key={index} inputMode="decimal" value={values[index]} onFocus={e=>e.target.select()} onChange={e=>setValues(values.map((v,i)=>i===index?e.target.value:v))}/></span></label>
 {!result&&<p role="alert">Use up to 10 digits and 2 decimal places without commas.</p>}
 <div className="actions"><button type="button" className="btn" onClick={()=>{if(index)setIndex(index-1);else setValues(['25000','9500','5000'])}}>{index?'Back':'Reset'}</button>
 <button className="btn red" disabled={!result}>{index===2?'Use in planner':'Next'}<ArrowRight/></button></div>
 <p className="note">Use in planner replaces the current draft. Saved plans stay unchanged.</p></form>
 <div className="panel summary" aria-live="polite"><div className="kicker">{free<0?'Shortfall':index===2?'Safe to spend':'Remaining so far'}</div>
 <strong>{result?rupees(Math.abs(free)):'—'}</strong>
 <div className="bar">{result&&[result.bills,result.reserve,Math.max(0,free)].map((n,i)=><i key={i} style={{width:n/denom*100+'%'}}/>)}</div>
 {steps.map(([s],i)=><div className="row" key={s}><span>{s}</span><b>{result&&i<=index?rupees([result.balance,result.bills,result.reserve][i]):'—'}</b></div>)}
 <p className="note">{free<0?'Your commitments exceed the available balance.':index===2?'Your plan is ready to review.':'The next step will update this estimate.'}</p></div></div>
}
function Preview(){
 const [span,change]=useState(7)
 const bars=series(examples(),span)
 const max=Math.max(1,...bars.map(r=>r.expense))
 return <section className="peek"><div><div className="kicker">Dashboard demo</div><h2>Where did it go?</h2><p>Switch between a week and a month of sample spending. Open the dashboard to try adding your own demo expense.</p>
 <a className="btn" href="#dashboard">Explore demo <ArrowUpRight/></a></div>
 <div className="panel"><div className="row"><h3>Sample expenses</h3><div className="period">{[7,30].map(d=><button key={d} aria-pressed={d===span} onClick={()=>change(d)}>{d}D</button>)}</div></div>
 <strong>{rupees(bars.reduce((n,r)=>n+r.expense,0))}</strong>
 <div className="miniChart">{bars.map(r=><div key={r.date} title={rupees(r.expense)}><i style={{height:100*r.expense/max+'%'}}/></div>)}</div>
 <p className="note">{span===7?'Daily':'Five-day'} totals · Last {span} days</p></div></section>
}
type Props={page:string,light:boolean,toggle:()=>void,art:React.ReactNode,apply:(v:string[])=>void,online:string,children:React.ReactNode}
export function Website({page,light,toggle,art,apply,online,children}:Props){
 const home=page==='Home'
 useEffect(()=>{document.title=page+' · GEN B'},[page])
 return <div className="site"><header><div className="wrap top">
 <a href="#home" aria-label="GEN B home" className="brand"><img src="/gen-b.webp" alt="GEN B"/></a>
 <nav aria-label="Website">{primary.map(n=><a key={n} aria-current={page===n?'page':undefined} href={slug(n)}>{n}</a>)}</nav>
 <div className="actions"><button className="icon" aria-label={light?'Dark mode':'Light mode'} onClick={toggle}>{light?<Moon/>:<Sun/>}</button>
 <a href="#dashboard" className="btn launch">Dashboard<ArrowUpRight/></a></div></div></header>
 <div className="wrap">
 {home?<>{children}<Preview/><FAQ/></>:<>
 <section className="banner">{art}<div className="copy"><div className="kicker">GEN B / {page}</div><h1>{headings[page][0]}</h1><p>{headings[page][1]}</p></div></section>
 {page==='Features'&&<section className="featureGrid">{features.map(([Icon,title,body,route],i)=><a key={title} href={slug(route)} className="panel">
 <div className="row"><span className="badge"><Icon/></span><small>{i>2?'Demo':'Available'}</small></div><h2>{title}</h2><p>{body}</p><span className="edit">Open {route.toLowerCase()} <ArrowUpRight/></span></a>)}</section>}
 {page==='How it works'&&<Tour apply={apply}/>}
 {info[page]&&<section className="story">{info[page].map(([title,body],i)=><article key={title}><span>0{i+1}</span><h2>{title}</h2><p>{body}</p></article>)}</section>}
 {page==='Contact'?<><section className="panel contact"><span className="badge"><MessageSquare/></span><div><h2>Contact via GitHub Issues</h2><p>Search existing issues or open a new one with your app version, the steps you tried and what happened. A GitHub account is required to post.</p>
 <p className="warning">Issues are public. Leave out contact details, balances, bank information and personal screenshots.</p></div><a className="btn red" href={project+'/issues'} target="_blank" rel="noopener noreferrer">Open GitHub Issues <ArrowUpRight/></a></section><FAQ/></>:<div className="nextLinks">
 <a href={page==='How it works'?'#features':'#how-it-works'} className="edit">{page==='How it works'?'Explore features':'Try the walkthrough'} <ChevronRight/></a><a className="edit" href="#dashboard">Explore dashboard <ArrowRight/></a></div>}
 </>}
 <footer><div className="footLinks">{[...publicPages,'Planner','Saved plans'].map(n=><a key={n} href={slug(n)}>{n}</a>)}</div>
 <div className="row"><span><ShieldCheck/>Single-user workspace</span><span>{online==='API online'&&<Check/>}{online} · v0.4.0</span></div></footer>
 </div></div>
}
