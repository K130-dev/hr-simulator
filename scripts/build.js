import { build } from 'esbuild'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { extname } from 'node:path'

// Offline edition. Inline everything so it also runs from file:// with no server.
const read = name => readFileSync(name, 'utf8')
const mime = {'.woff2':'font/woff2','.webp':'image/webp','.mp3':'audio/mpeg','.svg':'image/svg+xml'}
const inline = source => source.replace(/(?:\.\.\/)?assets\/[\w-]+\.(webp|mp3|svg|woff2)/g, ref => {
  const path = ref.replace('../', '')
  return 'data:' + mime[extname(path)] + ';base64,' + readFileSync(path).toString('base64')
})
const result = await build({
  entryPoints: ['src/app.js'], bundle: true, minify: true,
  target: 'es2020', format: 'iife', write: false, charset: 'utf8'
})
const html = inline(read('index.html'))
  .replace('<link rel="stylesheet" href="src/style.css">', () => '<style>/*\n' + read('assets/Barlow-OFL.txt') + '\n*/\n' + inline(read('src/style.css')) + '</style>')
  .replace('<script type="module" src="src/app.js"></script>', () => '<script>' + inline(result.outputFiles[0].text) + '</script>')
mkdirSync('dist', {recursive:true})
writeFileSync('dist/index.html', html)
console.log('dist/index.html · ' + Math.round(Buffer.byteLength(html)/1024) + ' KB')
