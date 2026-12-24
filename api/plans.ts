import express from 'express'
import {randomUUID} from 'node:crypto'
import type {Prisma, PrismaClient, SpendingPlan} from '@prisma/client'
import {calculate} from '../web/money.ts'

const owner='00000000-0000-4000-8000-000000000001'
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
function fields(body:unknown){
  if(!body||typeof body!=='object'||!('name' in body)||!('values' in body))return null
  const {name,values}=body
  if(typeof name!=='string'||!name.trim()||name.length>48||name.includes('\0')||
    !Array.isArray(values)||!values.every(x=>typeof x==='string'))return null
  const result=calculate(values)
  if(!result)return null
  return {name:name.trim(),balance:BigInt(result.balance),bills:BigInt(result.bills),reserve:BigInt(result.reserve)}
}
function encode(p:SpendingPlan){
  return {id:p.id,name:p.name,revision:p.revision,values:[p.balance,p.bills,p.reserve].map(n=>(Number(n)/100).toFixed(2).replace(/\.00$/,''))}
}
export function plansAPI(db:PrismaClient){
 const router=express.Router()
 const plans=db.spendingPlan
 const list=async()=> (await plans.findMany({where:{owner},orderBy:[{created:'desc'},{id:'asc'}]})).map(encode)
 router.use((req,res,next)=>{
   res.set('Cache-Control','no-store')
   const host=req.get('host')
   if(!host||!/^127\.0\.0\.1:\d+$/.test(host)||
      (req.get('origin')&&req.get('origin')!=='http://'+host)||
      (req.get('sec-fetch-site')==='cross-site'))return res.sendStatus(403)
   if(req.method!=='GET'&&(!req.is('application/json')||req.get('X-GenB')!=='plans'))return res.sendStatus(415)
   next()
 })
 router.use(express.json({limit:'5mb'}))
 router.get('/',async(_req,res)=>res.json(await list()))
 router.get('/backup',async(_req,res)=>{
   res.attachment('GEN-B-plans-'+new Date().toISOString().slice(0,10)+'.json')
   res.json({format:'genb-plans-v1',plans:await list()})
 })
 router.post('/restore',async(req,res)=>{
   const rows=req.body?.plans
   if(req.body?.format!=='genb-plans-v1'||!Array.isArray(rows)||!rows.length||rows.length>10000)return res.sendStatus(400)
   const data:Prisma.SpendingPlanCreateManyInput[]=[]
   for(const row of rows){
     const input=fields(row)
     if(!input||typeof row.id!=='string'||!uuid.test(row.id))return res.sendStatus(400)
     data.push({...input,id:row.id,owner})
   }
   const count=await db.$transaction(async tx=>{
     let n=0
     for(let i=0;i<data.length;i+=250){
       n+=(await tx.spendingPlan.createMany({data:data.slice(i,i+250),skipDuplicates:true})).count
     }
     return n
   },{timeout:60000})
   res.json({added:count,skipped:data.length-count})
 })
 router.post('/',async(req,res)=>{
   const data=fields(req.body)
   if(!data)return res.sendStatus(400)
   res.status(201).json(encode(await plans.create({data:{...data,id:randomUUID(),owner}})))
 })
 router.get('/:id',async(req,res)=>{
   const id=req.params.id
   if(!uuid.test(id))return res.sendStatus(400)
   const item=await plans.findFirst({where:{id,owner}})
   if(!item)return res.sendStatus(404)
   res.json(encode(item))
 })
 router.all('/:id',async(req,res)=>{
   if(!['PUT','DELETE'].includes(req.method))return res.sendStatus(405)
   const id=req.params.id,revision=req.body?.revision
   if(!uuid.test(id)||!Number.isSafeInteger(revision)||revision<1||revision>2147483646)return res.sendStatus(400)
   const where={id,owner,revision}
   if(req.method==='DELETE'){
     const {count}=await plans.deleteMany({where})
     return res.sendStatus(count?204:409)
   }
   const data=fields(req.body)
   if(!data)return res.sendStatus(400)
   const {count}=await plans.updateMany({where,data:{...data,revision:{increment:1}}})
   res.sendStatus(count?204:409)
 })
 router.use(((err,req,res,next)=>{
   res.sendStatus(err.status===413?413:err.status===400?400:500)
 }) as express.ErrorRequestHandler)
 return router
}
