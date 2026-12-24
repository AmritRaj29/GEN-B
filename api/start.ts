import {spawn} from 'node:child_process'
import {app} from './app.ts'

const url = 'http://127.0.0.1:4173'
app.listen(4173, '127.0.0.1', () => {
  console.log('GEN B at ' + url + ' (Ctrl+C to stop)')
  if (process.platform === 'win32' && process.argv.includes('--open')) {
    const browser = spawn('explorer.exe', [url], {stdio:'ignore'})
    browser.on('error', () => console.log('Open ' + url + ' in your browser.'))
    browser.unref()
  }
}).on('error', (error: NodeJS.ErrnoException) => {
  console.error(error.code === 'EADDRINUSE' ? 'Port 4173 is busy. Close the previous server and retry.' : error.message)
  process.exitCode = 1
})
