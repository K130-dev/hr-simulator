import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'

const types = {'.png':'image/png','.woff2':'font/woff2',
  '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg'
}
const app = createServer(async (request, response) => {
  let path = new URL(request.url, 'http://localhost').pathname
  if (path === '/') path = '/index.html'
  if (!/^\/(?:index\.html|(?:src|assets)\/[\w.-]+)$/.test(path) || !types[extname(path)]) {
    response.writeHead(404).end()
    return
  }
  try {
    const bytes = await readFile('.' + path)
    response.writeHead(200, {
      'Content-Type': types[extname(path)] + (path.startsWith('/assets/') ? '' : '; charset=utf-8'),
      'Cache-Control': 'no-cache',
      'Content-Length': bytes.length
    })
    response.end(bytes)
  } catch {
    response.writeHead(404).end()
  }
})
app.listen(3000, '0.0.0.0', () => console.log('HR Simulator running on port 3000'))
