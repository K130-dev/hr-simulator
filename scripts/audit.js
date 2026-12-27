// Every legal first week has equal weight. This is a design check, not telemetry.
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {arcs,singles} from '../src/stories.js'
import {newGame,evaluate,stats,profiles} from '../src/engine.js'

export function audit() {
  const patterns=Array.from({length:729},(_,i)=>Array.from(i.toString(3).padStart(6,'0'),Number))
  const g={...newGame([],()=>.999),day:2,sequence:[0,1,2,3,4,5]}
  const totals=profiles.map(()=>0)
  let decks=0,minExtreme=patterns.length,maxExtreme=0
  for (const [i,a] of arcs.entries()) for(const [j,b] of arcs.entries()){
    if(i===j || a.branches.some(v=>v.who===b.opening.who))continue
    g.arcs=[i,j]
    for(const [x,s] of singles.entries()) for(const [y,t] of singles.entries()){
      if(a.opening.who===s.who || t.who===s.who || b.branches.some(v=>v.who===t.who))continue
      g.singles=[x,y]
      decks++
      const counts=profiles.map(()=>0)
      let severe=0
      for(const answers of patterns){
        g.answers=answers
        const {profile:p,tally}=evaluate(g)
        counts[p.id]++
        totals[p.id]++
        if(p.extreme)severe++
        if(tally[0]>=4)assert.equal(p.id,9)
        if(tally[1]>=4)assert.equal(p.id,10)
        if(tally[2]>=4)assert.equal(p.id,11)
        if(p.id===11)assert.equal(stats(g)[2],0)
      }
      // Test each deck individually so an average cannot hide an outlier.
      const label=`arcs=${i},${j} singles=${x},${y} counts=${counts}`
      const hidden=profiles.filter(p=>p.hidden).map(p=>counts[p.id])
      assert.ok(hidden.every(n=>n>=patterns.length*.03 && n<patterns.length*.05),label)
      assert.ok(hidden.reduce((a,b)=>a+b,0)>=patterns.length*.10,label)
      assert.ok(profiles.every(p=>!p.extreme || Math.abs(counts[p.id]/patterns.length-.10)<=.01),label)
      assert.ok(counts.every(n=>n>0 && n<=patterns.length*.15),label)
      minExtreme=Math.min(minExtreme,severe)
      maxExtreme=Math.max(maxExtreme,severe)
    }
  }
  assert.ok(decks>0)
  return {decks,combinations:decks*patterns.length,totals,minExtreme,maxExtreme}
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const data=audit()
  const percent=n=>(100*n/data.combinations).toFixed(2)+'%'
  console.log(data)
  for(const p of profiles)console.log(p.name,percent(data.totals[p.id]))
  for(const [name,match] of [['普通',p=>!p.hidden && !p.extreme],['隐藏',p=>p.hidden],['极端',p=>p.extreme]]){
    console.log(name+'画像合计',percent(profiles.filter(match).reduce((sum,p)=>sum+data.totals[p.id],0)))
  }
}
