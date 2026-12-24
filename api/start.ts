import {spawn} from 'node:child_process'
import {createServer} from 'node:http'
import {app} from './app.ts'
import {connect,defaultDir} from './database.ts'
import {plansAPI} from './plans.ts'

const url='http://127.0.0.1:4173'
let ready=false
const server=createServer((req,res)=>{
  if(!ready){res.writeHead(503,{'Retry-After':'3'});res.end('Opening local database. Please refresh in a few seconds.');return}
  app(req,res)
})
// Bind before opening PGlite so a second launcher cannot open the same files.
server.listen(4173,'127.0.0.1',async()=>{
  console.log('Opening GEN B database...')
  try{
    const store=await connect(defaultDir(),process.env.GENB_DATABASE_URL)
    app.use('/api/plans',plansAPI(store.db))
    ready=true
    console.log('GEN B at '+url+' (Ctrl+C to stop)')
    const stop=()=>{ready=false;server.close(async()=>{await store.close();process.exit(0)})}
    process.once('SIGINT',stop)
    process.once('SIGTERM',stop)
    if(process.platform==='win32'&&process.argv.includes('--open')){
      const browser=spawn('explorer.exe',[url],{stdio:'ignore'})
      browser.on('error',()=>console.log('Open '+url+' in your browser.'))
      browser.unref()
    }
  }catch(err){
    console.error('Database startup failed. Check the data folder or GENB_DATABASE_URL. No reset was attempted.')
    if(process.env.GENB_DEBUG)console.error(err)
    server.close()
    process.exitCode=1
  }
}).on('error',(error:NodeJS.ErrnoException)=>{
  console.error(error.code==='EADDRINUSE'?'Port 4173 is busy. Close the previous server and retry.':error.message)
  process.exitCode=1
})
