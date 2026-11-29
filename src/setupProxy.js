const chatHandler = require('../api/chat')

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
      resolve(req.body)
      return
    }
    const chunks = []
    req.on('data', chunk => chunks.push(chunk))
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8')
      if (!raw) {
        resolve({})
        return
      }
      try {
        resolve(JSON.parse(raw))
      } catch (error) {
        reject(error)
      }
    })
    req.on('error', reject)
  })
}

module.exports = function setupProxy(app) {
  app.use('/api/chat', async (req, res) => {
    try {
      if (req.method === 'POST') {
        req.body = await readJsonBody(req)
      }
      await chatHandler(req, res)
    } catch (error) {
      console.error('chat proxy:', error)
      if (!res.headersSent) {
        res.statusCode = 500
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.end(JSON.stringify({ error: 'Falha no chat local' }))
      }
    }
  })
}
