import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PGlite} from '@electric-sql/pglite'
import {app} from '../api/app.ts'
import {calculate} from '../web/money.ts'

test('example leaves 10500 rupees',()=>assert.equal(calculate(['25000','9500','5000']).remaining,1050000))
test('paise remain exact',()=>assert.equal(calculate(['0.30','0.20','0.1']).remaining,0))
test('negative remainder signals a shortfall',()=>assert.equal(calculate(['0','1','2']).remaining,-300))
test('reject invalid entries',()=>{
  for(const v of ['','-1','1e3','3.001','NaN','12345678901']) assert.equal(calculate([v,'0','0']),null)
})
test('health endpoint',async t=>{
  const server=app.listen(0,'127.0.0.1')
  t.after(()=>server.close())
  await new Promise(resolve=>server.once('listening',resolve))
  const res=await fetch('http://127.0.0.1:'+server.address().port+'/api/health')
  assert.deepEqual(await res.json(),{service:'GEN B',version:'0.4.0',status:'ok'})
})
test('Postgres schema',async t=>{
  const db=new PGlite()
  t.after(()=>db.close())
  await db.exec(readFileSync('db/001.sql','utf8'))
  assert.equal((await db.query("select count(*)::int n from pg_tables where schemaname='public'")).rows[0].n,18)
  await db.exec("insert into users(email,name) values ('a','A'),('b','B'); insert into accounts(user_id,name) select id,'Cash' from users where email='a'")
  const tx="insert into transactions(user_id,account_id,amount,kind) select users.id,accounts.id,$1,'expense' from users cross join accounts where email=$2"
  await t.test('valid expense',async()=>assert.equal((await db.query(tx,[100,'a'])).affectedRows,1))
  await t.test('reject another owner’s account',()=>assert.rejects(db.query(tx,[100,'b']),{code:'23503'}))
  await t.test('reject zero amount',()=>assert.rejects(db.query(tx,[0,'a']),{code:'23514'}))
})

import {day,examples,series,sum} from '../web/activity.ts'
test('weekly cash flow excludes pending bills and older entries',()=>{
  const week=series(examples(),7)
  assert.equal(week.length,7)
  assert.equal(week.reduce((n,r)=>n+r.expense,0),475000)
  assert.equal(week.reduce((n,r)=>n+r.income,0),1000000)
})
test('monthly buckets reconcile to example ledger',()=>{
  const month=series(examples(),30)
  assert.equal(month.length,6)
  assert.equal(month.reduce((n,r)=>n+r.expense,0),sum(examples(),'Expense'))
})
test('window boundaries and empty data',()=>{
  const rows=[-30,-29,0,1].map(offset=>({...examples()[0],date:day(offset),amount:1}))
  assert.equal(series(rows,30).reduce((n,r)=>n+r.expense,0),2)
  assert.equal(series([],7)[0].income,0)
})
