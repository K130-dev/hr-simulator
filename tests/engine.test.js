import { test } from 'node:test'
import assert from 'node:assert/strict'
import { arcs, singles } from '../src/stories.js'
import { team } from '../src/team.js'
import {
  advance, answer, decisions, evaluate, eventAt, coordinationCost,
  live, newGame, profiles, stats, dayReport
} from '../src/engine.js'

test('All 44 exchanges have three unique replies with feedback and real contacts',()=>{
  assert.equal(team.length,16)
  const scenes = [...arcs.flatMap(x=>[x.opening,...x.branches]),...singles]
  assert.equal(new Set(scenes.map(x=>x.title)).size,44)
  assert.equal(new Set(scenes.map(x=>x.who)).size,15)
  for(const sc of scenes) {
    assert.ok(team[sc.who] && sc.who!==0)
    for(const line of [sc.greeting, sc.ack, sc.situation, sc.ask]) assert.ok(line?.length)
    if(sc.file) assert.equal(sc.file.detail.split(';').length,3)
    assert.equal(new Set(sc.options.map(x=>x.label)).size,3)
    assert.equal(new Set(sc.options.map(x=>x.effect)).size,3)
    for(const {label,effect,cost} of sc.options) {
      assert.ok(label.length>0 && effect.length>0 && cost>=0)
    }
  }
})
test('Every first reply sends the corresponding follow-up',()=>{
  for(const [id,arc] of arcs.entries()) {
    assert.ok(arc.opening.topic && arc.opening.topic!==arc.opening.title)
    assert.equal(new Set(arc.branches.map(b=>b.update)).size,3)
    const game=newGame()
    game.arcs=[id,id]
    for (let i=0;i<3;i++) {
      game.answers[1]=game.answers[3]=i
      for(const pos of [2,4]) {
        const follow=eventAt(game,pos)
        assert.equal(follow.title,arc.branches[i].title)
        assert.equal(follow.follows,arc.opening.title)
        assert.equal(follow.source,pos-1)
        assert.equal(follow.topic,arc.opening.topic)
        assert.ok(follow.update)
        assert.equal(follow.update,arc.branches[i].update)
        assert.equal(follow.who,arc.branches[i].who)
      }
    }
  }
})
test('Prevent actions in the wrong chat or day and reject duplicate answers',()=>{
  const g=newGame()
  assert.throws(()=>evaluate(g))
  assert.ok(!advance(g) && !answer(g,2,0) && !answer(g,1,0) && !answer(g,0,3))
  assert.ok(answer(g,0,2))
  assert.ok(!answer(g,0,1) && !advance(g))
  assert.deepEqual(live(g),[1])
})
test('New weeks deliver one message at a time with adjacent callbacks on all 729 routes',()=>{
  const ids=new Set()
  for(let value=0;value<729;value++) {
    const g=newGame([],()=>.999)
    for(let index=0;index<6;index++){
      const scene=eventAt(g,index)
      assert.deepEqual(live(g),[index])
      if(index===2 || index===4) {
        assert.equal(g.contact,scene.who)
        assert.equal(scene.source,g.sequence.at(-1))
      }
      if(index%2===0){
        g.contact=eventAt(g,index+1).who
        assert.equal(answer(g,index+1,0),false)
      }
      g.contact=scene.who
      assert.ok(answer(g,index,Math.floor(value/3**index)%3))
      assert.equal(advance(g),index===1 || index===3)
    }
    assert.deepEqual(live(g),[])
    ids.add(evaluate(g).profile.id)
  }
  assert.equal(ids.size,12)
})
test('Older saves with 729 decision patterns × 8 message orders retain all 12 endings',()=>{
  const ids=new Set()
  const week={...newGame([],()=>.999),layout:"aXAbBY"}
  for(let value=0;value<729;value++) {
    const choices=Array.from({length:6},(_,i)=>Math.floor(value/3**i)%3)
    let expected
    for(let order=0; order<8;order++) {
      const game=structuredClone(week)
      for(let day=0;day<3;day++) {
        const pending=live(game)
        assert.equal(pending.length,2)
        if(order & (1<<day)) pending.reverse()
        for(const index of pending) {
          game.contact=eventAt(game,index).who
          assert.ok(answer(game,index,choices[index]))
        }
        assert.equal(advance(game),day!==2)
      }
      const {profile,tally,lean}=evaluate(game)
      if(order===0) expected=profile.id
      assert.equal(profile.id,expected)
      assert.equal(tally.reduce((a,b)=>a+b),6)
      assert.ok(lean)
      assert.deepEqual(decisions(game).map(x=>x.index),game.sequence)
      ids.add(profile.id)
      assert.ok(stats(game).every(v=>v>=0 && v<=100))
    }
  }
  assert.equal(ids.size,12)
  assert.equal(profiles.filter(p=>p.hidden).length,3)
  assert.equal(profiles.filter(p=>!p.hidden && !p.extreme).length,6)
  assert.equal(profiles.filter(p=>p.extreme).length,3)
})
test('No repeated themes from the prior two games or competing threads for one person',()=>{
  let n=427
  const random=()=>((n=(n*16807)%2147483647)/2147483647)
  const last=[]
  for(let i=0;i<10000;i++) {
    const g=newGame(last,random)
    for(const field of ['arcs','singles']) {
      const all=[...last,g].flatMap(game=>game[field])
      assert.equal(new Set(all).size,all.length)
    }
    for (const order of g.orders) assert.equal([...order].sort().join(''),'012')
    for(let branch=0;branch<3;branch++) {
      g.answers.fill(branch)
      for (const index of [0,2,4]) assert.notEqual(eventAt(g,index).who,eventAt(g,index+1).who)
    }
    last.push(g)
    if(last.length>2)last.shift()
  }
})

test('Extreme outcomes use final scores, including weeks with mixed answers',()=>{
  const game={...newGame([],()=>.999),sequence:[0,1,2,3,4,5]}
  for(const [code,id] of [['000000',9],['111111',10],['222222',11],
    ['100020',9],['111212',10],['222220',11],['000011',9],['111100',10],['222200',11],['221112',11]]) {
    game.answers=Array.from(code,Number)
    assert.equal(evaluate(game).profile.id,id,code)
    if(code==='000011')assert.ok(stats(game)[0]<60)
  }
  // Three coordination choices can still drain energy in a very demanding week.
  const lighter={...newGame([],()=>.001),sequence:game.sequence,answers:game.answers}
  assert.ok(stats(lighter)[2]>0)
  assert.equal(evaluate(lighter).profile.id,1)
  assert.equal(stats(game)[2],0)
})

test('Hidden endings require specific arcs even when priorities are perfectly balanced',()=>{
  const game=newGame([],()=>.999)
  for(const [code,id] of [['012120',6],['201012',7],['102012',7],['021210',8],['102120',8],['001122',5],
    ['112212',1],['000112',0],['012020',3],['210121',6],['001022',7],['221210',4],['021221',2]]){
    game.answers=Array.from(code,Number)
    assert.equal(evaluate(game).profile.id,id,code)
  }
})

test('Demo 5 keeps completed results, including cards now earned by other routes',()=>{
  const game={...newGame([],()=>.999),layout:"aXAbBY"}
  for(const [code,id] of [['000011',0],['111100',1],['120121',4],['012012',8],['201210',5]]){
    game.answers=Array.from(code,Number)
    assert.equal(evaluate({...game,demo5Award:true}).profile.id,id)
    assert.notEqual(evaluate(game).profile.id,id)
  }
  assert.equal(evaluate({...game,awardId:0}).profile.id,0)
})

test('Demo 4 and earlier awards keep their rules',()=>{
  const game={...newGame([],()=>.999),layout:"aXAbBY"}
  for(const [code,id] of [['000000',9],['111111',10],['222222',11],
    ['000001',0],['111110',1],['222220',2],['222221',11],['001122',8]]) {
    game.answers=Array.from(code,Number)
    assert.equal(evaluate({...game,demo4Award:true}).profile.id,id,code)
  }
  for(let i=0;i<3;i++){
    game.answers.fill(i)
    assert.equal(evaluate({...game,legacyAward:true}).profile.id,i)
  }
})

test('Coordination fatigue follows the real click order. It never rewrites a past cost.',()=>{
  const g=newGame()
  for(let d=0;d<3;d++){
    while(live(g).length){
      const [index]=live(g)
      g.contact=eventAt(g,index).who
      assert.ok(answer(g,index,2))
      const k=g.sequence.length
      assert.equal(coordinationCost(g,index),[0,0,4,10,16,22][k-1])
      if(k<4)assert.ok(stats(g)[2]>0)
      if(k>=5)assert.equal(stats(g)[2],0)
    }
    advance(g)
  }
  assert.deepEqual(g.sequence.map(i=>coordinationCost(g,i)),[0,0,4,10,16,22])
  assert.equal(stats(g)[2],0)
  assert.equal(evaluate(g).profile.name,'最后关灯人')
})

test('Daily recap matches actual changes after caps and coordination costs',()=>{
  for(let route=0;route<729;route++){
    const choices=Array.from(route.toString(3).padStart(6,'0'),Number)
    const g=newGame([],()=>.993)
    for(let day=0;day<3;day++){
      const before=stats(g)
      for(const index of [day*2,day*2+1]){
        g.contact=eventAt(g,index).who
        assert.ok(answer(g,index,choices[index]))
      }
      const report=dayReport(g)
      const after=stats(g)
      assert.deepEqual(report.before,before)
      assert.deepEqual(report.delta,after.map((v,k)=>v-before[k]))
      assert.equal(report.summary.includes('耗尽'),after[2]===0)
      if(day<2) assert.ok(advance(g))
    }
  }
})
