import esbuild from 'esbuild'
import {audit} from '../scripts/audit.js'
import {fileURLToPath} from 'node:url'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {scenes,counts,pairCount,deckCount,sample,evaluate,profiles,choiceDelta} from './data.mjs'
import assert from 'node:assert/strict'
import {book} from './print.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
assert.deepEqual(counts,[78,75,80,62,58,68,27,27,32,73,73,76])
assert.deepEqual([pairCount,deckCount],[50,5311])
assert.deepEqual(profiles.map((p,i)=>evaluate(sample(i)).profile.id),[0,1,2,3,4,5,6,7,8,9,10,11])
const coverage=audit()
assert.equal(coverage.decks,deckCount)
const pages=book(coverage)
for(const [k,s] of Object.entries(scenes)){
 for(const item of [s.title,s.greeting,s.ack,s.ask,s.situation,...s.options.flatMap(o=>[o.label,o.effect])])assert(pages.includes(item),item)
 for(const [j,o] of s.options.entries()){
   const w=s.file?2:0
   assert.deepEqual(choiceDelta(k,j),[[-7,8+w,6][j],[8+w,-7,6][j],-o.cost-w-[4,6,15][j]])
 }
}
console.log(Object.keys(scenes).length+' scenes and 132 option values verified.')
const {outputFiles:[bundle]}=await esbuild.build({absWorkingDir:process.cwd(),entryPoints:['app.mjs'],define:{__COVERAGE__:JSON.stringify(coverage)},bundle:true,minify:true,charset:'utf8',format:'iife',target:'es2020',write:false})
const mime={'endings.webp':'image/webp','endings-male.webp':'image/webp','team.webp':'image/webp','mark.svg':'image/svg+xml','barlow.woff2':'font/woff2'}
const inline=str=>str.replace(/assets\/(endings(?:-male)?\.webp|scene-[0-5]\.webp|team\.webp|mark\.svg|barlow\.woff2)/g,(asset,n)=>'data:'+(mime[n]||'image/webp')+';base64,'+read('../'+asset).toString('base64'))
const body=`<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="color-scheme" content="light">
<title>HR 模拟器 · 剧情地图与画像判定</title>
<!-- Barlow license
${read('../assets/Barlow-OFL.txt','utf8')}
-->
<style>${inline(read('app.css','utf8')+'\n'+read('print.css','utf8'))}</style></head>
<body><div class="screen">
<header><div class="wrap"><div id="brand"></div><span class="ver">v2.0.0-demo.7</span><button data-print>打印全册</button></div></header>
<nav aria-label="评审章节"><div class="wrap" id="tabs"></div></nav>
<main class="wrap" id="content"></main>
<footer class="wrap">HR 模拟器　·　v2.0.0-demo.7　　含完整剧透。依据当前版本的事件、引擎与分享卡整理，未采集玩家记录。打印全册为固定的 20 页剧本，批注请单独导出。</footer>
<dialog id="detail" aria-label="评审详情"><div class="closeline"><button data-close aria-label="关闭">×</button></div><div id="inside"></div></dialog>
<div id="toast" role="status" hidden></div>
<noscript>请用浏览器打开文档并启用 JavaScript，或阅读同名 PDF。</noscript>
</div><div id="paper"></div><script>${inline(bundle.text).replace(/<\/script/gi,'<\\/script')}</script></body></html>`
write('../src/review.html',body)
console.log('size', Buffer.byteLength(body))
