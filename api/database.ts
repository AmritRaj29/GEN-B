import {PGlite} from '@electric-sql/pglite'
import {PrismaClient} from '@prisma/client'
import {PrismaPGlite} from 'pglite-prisma-adapter'
import {PrismaPg} from '@prisma/adapter-pg'
import {Client} from 'pg'
import {readFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {homedir} from 'node:os'

export const defaultDir=()=>process.env.GENB_DATA_DIR||join(process.env.LOCALAPPDATA||homedir(),'GEN-B','postgres')
async function migrate(exec:(sql:string)=>Promise<unknown>,applied:()=>Promise<number[]>){
  await exec('BEGIN')
  try{
    await exec('CREATE TABLE IF NOT EXISTS genb_migrations (version integer PRIMARY KEY, installed timestamptz NOT NULL DEFAULT now())')
    await exec('LOCK TABLE genb_migrations IN EXCLUSIVE MODE')
    const versions=await applied()
    if(versions.some(n=>n>2))throw new Error('Newer database version detected')
    for(const version of [1,2]){
      if(versions.includes(version))continue
      const script=readFileSync('db/00'+version+'.sql','utf8').replace(/^BEGIN;/,'').replace(/COMMIT;\s*$/,'')
      await exec(script)
      await exec('INSERT INTO genb_migrations(version) VALUES ('+version+')')
    }
    await exec('COMMIT')
  }catch(error){await exec('ROLLBACK');throw error}
}

export async function connect(dir:string,url?:string){
  let embedded:PGlite|undefined
  let db:PrismaClient|undefined
  const close=async()=>{try{await db?.$disconnect()}finally{await embedded?.close()}}
  try{
    if(url){
      const pg=new Client({connectionString:url})
      await pg.connect()
      try{
        await migrate(q=>pg.query(q),async()=> (await pg.query('SELECT version FROM genb_migrations')).rows.map(r=>r.version))
      }finally{await pg.end()}
      db=new PrismaClient({adapter:new PrismaPg({connectionString:url})})
    }else{
      mkdirSync(dir,{recursive:true,mode:0o700})
      const local=new PGlite(dir)
      embedded=local
      await local.waitReady
      await migrate(q=>local.exec(q),async()=> (await local.query<{version:number}>('SELECT version FROM genb_migrations')).rows.map(r=>r.version))
      db=new PrismaClient({adapter:new PrismaPGlite(local)})
    }
    await db.spendingPlan.count()
    return {db,close}
  }catch(e){await close();throw e}
}
