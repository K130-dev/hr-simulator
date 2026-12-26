// Offline design audit. Each valid deck is counted once, not weighted by draw probability.
import assert from 'node:assert/strict'
import {arcs,singles} from '../src/stories.js'
import {newGame,evaluate,stats,profiles} from '../src/engine.js'
const patterns=Array.from({length:729},(_,i)=>Array.from(i.toString(3).padStart(6,'0'),Number))
const g={...newGame(),day:2,sequence:[0,1,2,3,4,5]}
const totals=profiles.map(()=>0), spread={},burnout={}
let n=0
for (const [i,a] of arcs.entries()) for(const [j,b] of arcs.entries()){
  if(i===j || a.branches.some(v=>v.who===b.opening.who))continue
  g.arcs=[i,j]
  for(const [x,s] of singles.entries()) for(const [y,t] of singles.entries()){
    if(a.opening.who===s.who || t.who===s.who || b.branches.some(v=>v.who===t.who))continue
    g.singles=[x,y]
    n++
    let severe=0
    for(const answers of patterns){
      g.answers=answers
      const {profile:p,tally}=evaluate(g)
      totals[p.id]++
      if(p.extreme)severe++
      if(tally[0]===6)assert.equal(p.id,9)
      if(tally[1]===6)assert.equal(p.id,10)
      if(tally[2]===6)assert.equal(p.id,11)
      if(p.id===11){
        assert.equal(stats(g)[2],0)
        const k=answers.join('')
        burnout[k]=(burnout[k]||0)+1
      }
    }
    spread[severe]=(spread[severe]||0)+1
  }
}
console.log({n,combinations:n*patterns.length,totals,spread,burnout})
