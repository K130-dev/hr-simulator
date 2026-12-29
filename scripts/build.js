import { execFileSync } from 'node:child_process'
import { build } from 'esbuild'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { extname } from 'node:path'

// Offline edition. Inline everything so it also runs from file:// with no server.
const read = name => readFileSync(name, 'utf8')
const mime = {'.png':'image/png','.woff2':'font/woff2','.webp':'image/webp','.mp3':'audio/mpeg','.svg':'image/svg+xml'}
const inline = source => source.replace(/(?:\.\.\/)?assets\/[\w-]+\.(webp|mp3|svg|woff2|png)/g, ref => {
  const path = ref.replace('../', '')
  return 'data:' + mime[extname(path)] + ';base64,' + readFileSync(path).toString('base64')
})
const wechat=process.argv.includes('--wechat')
const result = await build({
  define: { 'import.meta.env.WECHAT_CARDS': String(wechat) },
  entryPoints: ['src/app.js'], bundle: true, minify: true,
  target: 'es2020', format: 'iife', write: false, charset: 'utf8'
})
const html = inline(read('index.html'))
  .replace('<link rel="stylesheet" href="src/style.css">', () => '<style>/*\n' + read('assets/Barlow-OFL.txt') + '\n*/\n' + inline(read('src/style.css')) + '</style>')
  .replace('<script type="module" src="src/app.js"></script>', () => '<script>' + inline(result.outputFiles[0].text) + '</script>')
mkdirSync('dist', {recursive:true})
writeFileSync('dist/index.html', html)
console.log('dist/index.html · ' + Math.round(Buffer.byteLength(html)/1024) + ' KB')

if(wechat) {
  // Render public cards without a player name. Only the selected image loads in WeChat.
  const renderer=await build({
    stdin:{resolveDir:process.cwd(),contents:`
      import {drawPoster} from './src/poster.js'
      import {profiles} from './src/engine.js'
      window.drawCard=async (hero,id)=>{
        const canvas=document.createElement('canvas')
        await drawPoster(canvas,profiles[id],hero,'',true)
        return canvas.toDataURL('image/jpeg',.93)
      }
      window.cardCount=profiles.length
    `},
    bundle:true,minify:true,write:false,format:'iife',charset:'utf8'
  })
  const font=read('src/style.css').split('\n')[0]
  const input='<style>'+inline(font)+'</style><script>'+inline(renderer.outputFiles[0].text)+'</script>'
  execFileSync('python3',['scripts/wechat_cards.py'],{input,stdio:['pipe','inherit','inherit']})
}
