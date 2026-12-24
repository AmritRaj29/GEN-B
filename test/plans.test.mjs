import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {once} from 'node:events'
import express from 'express'
import {connect} from '../api/database.ts'
import {plansAPI} from '../api/plans.ts'

test('disk-backed PostgreSQL lifecycle',async t=>{
 const dir=mkdtempSync(join(tmpdir(),'GEN B test '))
 let server,store,url
 async function start(){
   store=await connect(dir)
   server=express().use('/api/plans',plansAPI(store.db)).listen(0,'127.0.0.1')
   await once(server,'listening')
   url='http://127.0.0.1:'+server.address().port+'/api/plans'
 }
 async function stop(){
   if(server)await new Promise(r=>server.close(r))
   server=null
   await store?.close()
   store=null
 }
 t.after(async()=>{await stop();rmSync(dir,{recursive:true,force:true})})
 await start()
 const request=(method,path='',body,headers={})=>fetch(url+path,{method,body:JSON.stringify(body),headers:{'Content-Type':'application/json','X-GenB':'plans',...headers}})
 const input={name:'December',values:['20000','9500','3000.25']}
 await t.test('validation and origin checks',async()=>{
   assert.equal((await request('POST','',{...input,values:['1','0','-1']})).status,400)
   assert.equal((await request('POST','',input,{Origin:'https://example.org'})).status,403)
 })
 const created=await request('POST','',input)
 assert.equal(created.status,201)
 const plan=await created.json(),path='/'+plan.id
 await stop()
 await start()
 await t.test('survives restart without reapplying migrations',async()=>{
   assert.deepEqual((await (await request('GET',path)).json()).values,input.values)
 })
 await t.test('update and reject stale revision',async()=>{
   assert.equal((await request('PUT',path,{...plan,name:'Revised'})).status,204)
   assert.equal((await request('DELETE',path,{revision:1})).status,409)
 })
 const backup=await (await request('GET','/backup')).json()
 assert.equal(backup.plans[0].name,'Revised')
 assert.equal((await request('DELETE',path,{revision:2})).status,204)
 await t.test('all-or-nothing restore and repeat import',async()=>{
   assert.equal((await request('POST','/restore',{...backup,plans:[plan,{}]})).status,400)
   assert.deepEqual(await (await request('GET')).json(),[])
   assert.equal((await request('POST','/restore',backup)).status,200)
   assert.deepEqual(await (await request('POST','/restore',backup)).json(),{added:0,skipped:1})
   assert.deepEqual((await (await request('GET')).json())[0].values,input.values)
 })
})
