import {useEffect,useState} from 'react'
import {calculate} from './money.ts'
export type Plan={id:string,name:string,values:string[],revision:number}
const storageKey='genb.plans.v1'
function legacyRows():Plan[]{
  try{
    if(localStorage.getItem(storageKey+'.imported')==='yes')return []
    const rows=JSON.parse(localStorage.getItem(storageKey)??'[]')
    return rows.filter((p:Plan)=>typeof p?.id==='string' && typeof p.name==='string' && Array.isArray(p.values) && p.values.every(v=>typeof v==='string') && calculate(p.values))
  }catch{return []}
}
async function request(path='',method='GET',body?:unknown){
  const res=await fetch('/api/plans'+path,{method,headers:{'X-GenB':'plans','Content-Type':'application/json'},body:JSON.stringify(body)})
  if(!res.ok)throw new Error(res.status===409?'Plan changed elsewhere. Refresh and reopen it.':res.status===400?'Check the plan or backup format.':res.status===413?'Backup exceeds 5 MB.':'Database unavailable. Check the server and reload.')
  return res.status===204?null:res.json()
}
export function usePlans(){
  const [plans,setPlans]=useState<Plan[]>([])
  const [legacy,setLegacy]=useState(legacyRows)
  const [busy,setBusy]=useState(true)
  const [ready,setReady]=useState(false)
  const [message,setMessage]=useState('')
  const [editing,edit]=useState<Plan|null>(null)
  async function refresh(){
    const rows=await request()
    setPlans(rows)
    setReady(true)
  }
  useEffect(()=>{refresh().catch(()=>setReady(false)).finally(()=>setBusy(false))},[])
  async function run(fn:()=>Promise<string>){
    if(busy)return
    setBusy(true);setMessage('')
    try{
      const status=await fn()
      try{await refresh();setMessage(status)}
      catch{setReady(false);setMessage(status+' Reload to refresh the list.')}
    }catch(e){setMessage(e instanceof TypeError?'Connection lost. Reload to verify the result.':e instanceof Error?e.message:'Operation failed.')}
    finally{setBusy(false)}
  }
  function save(name:string,values:string[],copy=false){
    const target=copy?null:editing
    return run(async()=>{
      const item=await request(target?'/'+target.id:'',target?'PUT':'POST',{name:name.trim()||'Plan '+(plans.length+1),values,revision:target?.revision})
      edit(target?{...target,name,values,revision:target.revision+1}:item)
      return target?'Plan updated.':'Saved on this device.'
    })
  }
  function remove(plan:Plan){
    if(!confirm('Delete "'+plan.name+'" from the database?'))return
    return run(async()=>{
      await request('/'+plan.id,'DELETE',{revision:plan.revision})
      if(editing?.id===plan.id)edit(null)
      return 'Plan deleted.'
    })
  }
  function restore(file?:File){
    if(file&&file.size>5*1024*1024){setMessage('Backup exceeds 5 MB.');return}
    if(!confirm('Add missing plans to this database? Existing IDs will be skipped.'))return
    return run(async()=>{
      let data
      try{data=file?JSON.parse(await file.text()):{format:'genb-plans-v1',plans:legacy}}
      catch{throw new Error('Cannot read this file. Choose a GEN B JSON backup.')}
      const result=await request('/restore','POST',data)
      if(!file){
        setLegacy([])
        try{localStorage.setItem(storageKey+'.imported','yes')}catch{}
      }
      return result.added+' added · '+result.skipped+' existing IDs skipped'
    })
  }
  return {plans,save,remove,restore,busy,ready,message,setMessage,editing,edit,legacy}
}
