import React,{useEffect,useLayoutEffect,useRef,useState} from 'react'
import {LayoutDashboard,Wallet,ReceiptText,CalendarDays,ArrowLeftRight,ArrowUpRight,ArrowDownLeft,Landmark,Repeat,Target,ChartColumn,PiggyBank,Users,ScanLine,Sparkles,FileText,User,Settings,LifeBuoy,Bell,Bookmark,Plus,PanelLeft,Sun,Moon,Eye,EyeOff,Search,X,Menu,ChevronRight,House,Clock,Calculator,ArrowRight,SlidersHorizontal} from 'lucide-react'
import {calculate,rupees} from './money.ts'
import {categories,limits,examples,day,series,sum,type Entry} from './activity.ts'

const pages=[
 ['Overview','Dashboard',LayoutDashboard,'Your financial snapshot'],
 ['Overview','Planner',Calculator,'Calculate safe spending'],
 ['Overview','Saved plans',Bookmark,'Reopen a saved scenario'],
 ['Money','Transactions',ArrowLeftRight,'Review income and expenses'],
 ['Money','Accounts',Wallet,'Manage cash, bank accounts and wallets'],
 ['Money','Transfers',ArrowLeftRight,'Move funds between accounts'],
 ['Money','Income',ArrowDownLeft,'Review earnings'],
 ['Money','Expenses',ArrowUpRight,'Review spending'],
 ['Bills','Bills',ReceiptText,'Review upcoming payments'],
 ['Bills','Subscriptions',Repeat,'Track renewals and recurring costs'],
 ['Bills','Calendar',CalendarDays,'View due dates and income on a calendar'],
 ['Bills','Reminders',Clock,'Choose when to receive payment alerts'],
 ['Planning','Budgets',SlidersHorizontal,'Track category limits'],
 ['Planning','Savings goals',Target,'Set a target and track contributions'],
 ['Planning','Analytics',ChartColumn,'Compare money in and out'],
 ['Tools','Split expenses',Users,'Divide shared bills with friends'],
 ['Tools','Receipt scanner',ScanLine,'Extract amounts from receipts'],
 ['Tools','GEN B AI',Sparkles,'Ask questions about your spending'],
 ['Tools','Reports',FileText,'Export financial summaries'],
 ['Personal','Notifications',Bell,'Review upcoming bill alerts'],
 ['Personal','Profile',User,'Manage account details'],
 ['Personal','Settings',Settings,'Manage privacy and appearance'],
 ['Personal','Help',LifeBuoy,'Get help using GEN B']
] as const
export const slug=(s:string)=>'#'+s.toLowerCase().replaceAll(' ','-')
export const resolve=()=>!location.hash||location.hash==='#home'?'Home':pages.find(p=>slug(p[1])===location.hash)?.[1]??'Page not found'
const dateText=(date:number)=>new Date(date).toLocaleDateString('en-IN',{day:'numeric',month:'short'})
const actions=['Expense','Income','Bill'] as const
type Props={rows:Entry[],setRows:React.Dispatch<React.SetStateAction<Entry[]>>,page:string,values:string[],example:boolean,light:boolean,toggle:()=>void,art:React.ReactNode,children:React.ReactNode}
export function Workspace({rows,setRows,page,values,example,light,toggle,art,children}:Props){
 const [compact,setCompact]=useState(()=>window.innerWidth<=1060)
 const [hidden,hide]=useState(false)
 const [menu,show]=useState('')
 const [query,search]=useState('')

 const [span,period]=useState(7)
 const [index,pick]=useState<number|null>(null)
 const [error,setError]=useState('')
 const [kind,choose]=useState<Entry['kind']>('Expense')
 const dialog=useRef<HTMLDialogElement>(null)
 const main=useRef<HTMLDivElement>(null)
 const home=page==='Dashboard'
 const result=calculate(values)
 const fmt=(v:number)=>hidden?'••••':rupees(v)
 const bills=rows.filter(r=>r.kind==='Bill').sort((a,b)=>a.date-b.date)
 const recent=rows.filter(r=>r.kind!=='Bill'&&(page==='Income'?r.kind==='Income':page==='Expenses'?r.kind==='Expense':true))
 const range=series(rows,span)
 const peak=Math.max(1,...range.flatMap(x=>[x.income,x.expense]))
 const point=index===null?null:range[index]
 const open=(name:string)=>{search('');setError('');show(name)}
 useLayoutEffect(()=>{
   show('');pick(null);main.current?.focus({preventScroll:true})
   document.title=page+' · GEN B'
 },[page])
 useLayoutEffect(()=>{
   if(menu){dialog.current?.showModal();dialog.current?.querySelector('input')?.focus()}
   else dialog.current?.close()
 },[menu])
 useEffect(()=>{
   const key=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key==='k'){e.preventDefault();open('Search')}}
   window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)
 },[])
 function add(e:React.FormEvent<HTMLFormElement>){
   e.preventDefault()
   const data=new FormData(e.currentTarget)
   const amount=calculate([String(data.get('amount')),'0','0'])?.balance
   const title=String(data.get('title')).trim()
   if(!amount||!title){setError('Enter a name and a positive amount with up to two decimal places.');return}
   const date=kind==='Bill'?new Date(String(data.get('due'))+'T00:00:00').getTime():day()
   if(!Number.isFinite(date)||date<day()){setError('Choose today or a future date.');return}
   setRows([{title,amount,date,kind,category:String(data.get('category')||kind)},...rows])
   show('');location.hash=kind==='Bill'?'bills':'transactions'
 }
 const links=(filter='')=>pages.filter(p=>(p[1]+' '+p[3]).toLowerCase().includes(filter.trim().toLowerCase())).map(([section,title,Icon],i,a)=>
  <React.Fragment key={title}>{!filter&&a[i-1]?.[0]!==section&&<small>{section}</small>}
  <a href={slug(title)} title={title} aria-label={title} aria-current={page===title?'page':undefined} onClick={()=>show('')}><Icon/><span>{title}</span></a></React.Fragment>)
 const list=(items:Entry[],limit=Infinity)=>items.length?items.slice(0,limit).map((r,i)=>
  <div className="entry" key={i}><span className={'badge '+r.kind}>{r.kind==='Bill'?<ReceiptText/>:r.kind==='Expense'?<ArrowUpRight/>:<ArrowDownLeft/>}</span>
  <div><b>{r.title}</b><p>{r.kind==='Bill'?'Due ':r.category+' · '}{dateText(r.date)}</p></div>
  <b>{r.kind==='Income'?'+':r.kind==='Expense'?'−':''}{fmt(r.amount)}</b></div>):<p className="note">No entries here. Use Quick add to try a sample.</p>
 const titleRow=(title:string,dest:string)=><div className="row"><h2>{title}</h2>{page!==dest&&<a href={slug(dest)} className="edit">View all <ChevronRight/></a>}</div>
 const chart=<section className="panel flow"><div className="row"><h2>Cash flow</h2><div className="period">{[7,30].map(d=><button key={d} aria-pressed={d===span} onClick={()=>{period(d);pick(null)}}>{d}D</button>)}</div></div>
  <div className="legend"><span>Income <b>{fmt(point?.income??range.reduce((n,r)=>n+r.income,0))}</b></span><span>Expenses <b>{fmt(point?.expense??range.reduce((n,r)=>n+r.expense,0))}</b></span></div>
  <div className="plot">{range.map((r,i)=><button key={i} aria-label={dateText(r.date)+' income '+fmt(r.income)+' expenses '+fmt(r.expense)} aria-pressed={i===index} onClick={()=>pick(index===i?null:i)}>
   <span>{[r.income,r.expense].map((v,k)=><i key={k} style={{height:v?Math.max(2,v/peak*100)+'%':'0'}}/>)}</span>{span===7?new Date(r.date).toLocaleDateString('en',{weekday:'short'}):dateText(r.date)}</button>)}</div>
  <p className="note">{point?dateText(point.date)+(span===30?' – '+dateText(day(1-span+index!*5+4)):'')+' · Select again for totals':(span===7?'Daily':'Five-day')+' totals · Select a column to inspect'}</p></section>
 const budgets=<section className="panel">{titleRow('Budget progress','Budgets')}<p className="note">Last 30 days</p>{categories.map((cat,i)=>{
   const spent=sum(rows.filter(r=>r.category===cat&&r.date>=day(-29)),'Expense')
   return <div className="budget" key={cat}><div className="row"><b>{cat}</b><span>{fmt(spent)} / {fmt(limits[i])}</span></div><progress max={limits[i]} value={spent}/>{spent>limits[i]&&<p>Over by {fmt(spent-limits[i])}</p>}</div>
 })}</section>
 const preview=pages.find(p=>p[1]===page)
 const samples=['Transactions','Expenses','Income','Bills','Notifications','Budgets','Analytics'].includes(page)
 const expenseTotal=sum(rows.filter(r=>r.date>=day(-29)),'Expense')
 const distribution=<section className="panel splitChart"><h2>Expense breakdown</h2><p className="note">Last 30 days</p>
 {categories.map(cat=>{
   const spent=sum(rows.filter(r=>r.category===cat&&r.date>=day(-29)),'Expense')
   const pct=expenseTotal?Math.round(spent*100/expenseTotal):0
   return <div key={cat} className="budget"><div className="row"><b>{cat}</b><span>{fmt(spent)} · {pct}%</span></div><progress max={100} value={pct}/></div>
 })}</section>
 const panel=<><div className="demoLine"><span>Demo activity</span><p>Sample data resets on refresh and stays separate from the planner.</p>
 <button className="edit" onClick={()=>{if(confirm('Replace this session’s demo entries with the original examples?')){setRows(examples());pick(null)}}}>Reset demo</button>
 <button className="edit" onClick={()=>{if(confirm('Clear all demo entries? Saved plans will stay on this device.')){setRows([]);pick(null)}}}>Clear demo</button></div>
 <div className={home?'dashGrid':'singleView'}>
 {(home||page==='Analytics')&&chart}
 {(home||page==='Bills'||page==='Notifications')&&<section className="panel">{titleRow('Upcoming bills','Bills')}{list(bills,home?3:Infinity)}</section>}
 {(home||['Transactions','Expenses','Income'].includes(page))&&<section className="panel">{titleRow(home?'Recent transactions':page,'Transactions')}{list(recent,home?5:Infinity)}</section>}
 {(home||page==='Budgets')&&budgets}
 {page==='Analytics'&&distribution}
 </div></>
 return <div className={'workspace'+(compact?' compact':'')}>
 <aside><a href="#home" aria-label="GEN B home"><img src="/gen-b.webp" alt="GEN B"/></a><div className="routes">{links()}</div></aside>
 <div className="desk">
 <div className="toolbar"><button className="wideOnly" title="Toggle sidebar" aria-label="Toggle sidebar" aria-expanded={!compact} onClick={()=>setCompact(!compact)}><PanelLeft/></button>
 <a className="mobileLogo" href="#home"><img src="/gen-b.webp" alt="GEN B"/></a>
 <button className="finder" aria-label="Search" onClick={()=>open('Search')}><Search/><span>Search GEN B</span><kbd>Ctrl K</kbd></button>
 <button className="btn red wideOnly" onClick={()=>open('Quick add')}><Plus/>Quick add</button>
 {(home||samples)&&<button title={hidden?'Show balances':'Hide balances'} aria-label={hidden?'Show balances':'Hide balances'} onClick={()=>hide(!hidden)}>{hidden?<EyeOff/>:<Eye/>}</button>}
 <button aria-label={light?'Dark mode':'Light mode'} onClick={toggle}>{light?<Moon/>:<Sun/>}</button>
 <button aria-label="Notifications" onClick={()=>open('Notifications')}><Bell/></button>
 <button aria-label="Profile menu" className="avatar" onClick={()=>open('Profile')}><User/></button></div>
 <div className="workBody" ref={main} tabIndex={-1}>
 {home?<><div className="row dashTitle"><h1>Dashboard</h1><p><CalendarDays/>{new Date().toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}</p></div>
 <section className="balanceHero">{art}<div className="heroData"><div className="kicker">{example?'Example plan':'Current plan'} · INR</div>
 <h2>{result&&result.remaining<0?'Shortfall':'Safe to spend'}</h2>
 <strong>{result?fmt(Math.abs(result.remaining)):'—'}</strong>
 <a className="btn red" href="#planner">{result?'Edit plan':'Complete plan'} <ArrowRight/></a></div></section>
 <div className="metrics">{[Wallet,ReceiptText,PiggyBank].map((Icon,i)=><a key={i} href="#planner" className="panel"><span className="badge"><Icon/></span><div><p>{['Available balance','Bills reserved','Savings reserve'][i]}</p><strong>{result?fmt([result.balance,result.bills,result.reserve][i]):'—'}</strong></div><ChevronRight/></a>)}</div>{panel}</>:
 page==='Planner'||page==='Saved plans'?children:<>
 <section className="banner">{art}<div className="copy"><div className="kicker">{samples?'Demo workspace':!preview?'404':page==='Help'?'GEN B':'Module preview'}</div><h1>{page}</h1><p>{preview?.[3]??'This page does not exist.'}</p></div></section>
 {samples?panel:page==='Help'?<section className="panel"><h2>Using GEN B</h2><p>Enter your balance, outstanding bills and savings in Planner. Save a named plan to reopen it in this browser. Quick add creates temporary demo entries only. Press Ctrl + K to find a page.</p><a href="#contact" className="edit">Contact support</a> · <a href="#planner" className="edit">Open planner <ArrowRight/></a></section>:
 <section className="panel empty">{preview&&<p>This feature is planned for a future release.</p>}<a href="#dashboard" className="edit">Back to dashboard <ArrowRight/></a></section>}</>}
 </div></div>
 <div className="dock">{([['Dashboard',LayoutDashboard],['Bills',ReceiptText],['Add',Plus],['Analytics',ChartColumn],['More',Menu]] as const).map(([n,I])=>n==='Add'||n==='More'?<button key={n} onClick={()=>open(n==='Add'?'Quick add':'More')}><I/>{n}</button>:<a key={n} aria-current={page===n?'page':undefined} href={slug(n)}><I/>{n}</a>)}</div>
 <dialog ref={dialog} onCancel={()=>show('')} onClick={e=>{if(e.target===e.currentTarget)show('')}}>
 <div className="pop"><div className="row"><h2>{menu}</h2><button aria-label="Close" onClick={()=>show('')}><X/></button></div>
 {menu==='Search'&&<input placeholder="Search pages and tools" aria-label="Search pages and tools" value={query} onChange={e=>search(e.target.value)}/>}
 {['More','Search'].includes(menu)&&<div className="routes">{!query&&<a href="#home"><House/>Home</a>}{links(query).length?links(query):<p>No matching pages.</p>}</div>}
 {menu==='Notifications'&&<><p>Demo bill reminders</p>{list(bills,3)}<a className="edit" href="#bills" onClick={()=>show('')}>Review bills <ChevronRight/></a></>}
 {menu==='Profile'&&<div className="routes"><p>Guest workspace</p>{['Profile','Settings','Saved plans','Help','Home'].map(n=><a key={n} href={slug(n)} onClick={()=>show('')}>{n}</a>)}</div>}
 {menu==='Quick add'&&<div className="routes"><p>Try a demo entry or open a tool.</p>{actions.map(n=><button key={n} onClick={()=>{choose(n);open('Add '+n.toLowerCase())}}><Plus/>{n}</button>)}
 {['Planner','Accounts','Transfers','Budgets','Savings goals','Receipt scanner','Split expenses'].map(n=><a key={n} href={slug(n)} onClick={()=>show('')}>{n}<ChevronRight/></a>)}</div>}
 {menu.startsWith('Add ')&&<form onSubmit={add}><p>Demo only · Cleared on refresh</p><label>Name<input required name="title" maxLength={48}/></label><label>Amount (₹)<input required name="amount" inputMode="decimal"/></label>
 {kind==='Expense'&&<label>Category<select name="category">{categories.map(c=><option key={c}>{c}</option>)}</select></label>}
 {kind==='Bill'&&<label>Due date<input required type="date" name="due"/></label>}
 <p role="alert">{error}</p><button className="btn red">Add to demo</button></form>}
 </div></dialog>
 </div>
}
