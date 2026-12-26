import { test } from 'node:test'
import assert from 'node:assert/strict'
import { arcs, singles } from '../src/stories.js'
import { team } from '../src/team.js'
import {
  advance, answer, decisions, evaluate, eventAt, highlight,
  live, newGame, profiles, stats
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
    const game=newGame()
    game.arcs=[id,id]
    for (let i=0;i<3;i++) {
      game.answers[0]=game.answers[3]=i
      for(const pos of [2,4]) {
        const follow=eventAt(game,pos)
        assert.equal(follow.title,arc.branches[i].title)
        assert.equal(follow.follows,arc.opening.title)
        assert.equal(follow.source,pos===2?0:3)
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
test('729 decision patterns × 8 message orders reach all 9 endings',()=>{
  const ids=new Set()
  for(let value=0;value<729;value++) {
    const choices=Array.from({length:6},(_,i)=>Math.floor(value/3**i)%3)
    let expected
    for(let order=0; order<8;order++) {
      const game=newGame()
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
      if (profile.id===6||profile.id===7) assert.equal(highlight(game).index,4)
      else assert.equal(tally[highlight(game).choice],Math.max(...tally))
      ids.add(profile.id)
      assert.ok(stats(game).every(v=>v>=0 && v<=100))
    }
  }
  assert.equal(ids.size,9)
  assert.equal(profiles.filter(p=>p.hidden).length,3)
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
