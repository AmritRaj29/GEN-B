import express from 'express'
export const app = express()
app.disable('x-powered-by')
app.get('/api/health', (_req, res) => {
  res.json({service:'GEN B',version:'0.4.0',status:'ok'})
})
app.use(express.static('dist'))
