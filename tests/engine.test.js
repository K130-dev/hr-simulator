import test from 'node:test'
import assert from 'node:assert/strict'
import { arcs, singles } from '../src/stories.js'
import { newGame, evaluate, eventAt, decisions, highlight, profiles, rounds } from '../src/engine.js'

test('all scenarios have three complete, distinct options and branches', () => {
  const all = [...singles]
  for (const arc of arcs) {
    assert.equal(arc.branches.length, 3)
    all.push(arc.opening, ...arc.branches)
  }
  assert.equal(all.length, new Set(all.map(s => s.title)).size)
  for (const scene of all) {
    assert.ok(scene.text && scene.topic && [0,1,2,3].includes(scene.photo))
    assert.equal(scene.options.length, 3)
    assert.equal(new Set(scene.options.map(o => o.label)).size, 3)
    for (const option of scene.options) assert.ok(option.label && option.effect)
  }
})

test('both event orders, every path, all endings achievable', () => {
  for (const random of [() => 0, () => 0.9]) {
    const ids = new Set()
    const game = newGame([], random)
    for (let i = 0; i < 3 ** rounds; i++) {
      game.answers = Array.from(i.toString(3).padStart(rounds, '0'), Number)
      const {profile, tally} = evaluate(game)
      assert.equal(tally.reduce((a,b) => a + b), rounds)
      ids.add(profile.id)
      const history = decisions(game)
      assert.equal(new Set(history.map(row => row.title)).size, rounds)
      assert.ok(highlight(game).effect)
      for (const index of [3, 5]) {
        const scene = eventAt(game, index)
        assert.equal(history[scene.source].title, scene.follows)
        assert.equal(arcs[game.arcs[index === 3 ? 0 : 1]].branches[game.answers[scene.source]].title, scene.title)
      }
    }
    assert.equal(ids.size, profiles.length)
  }
})

test('no reusing the last two runs, even over long sessions', () => {
  const recent = []
  for (let j = 0; j < 500; j++) {
    const game = newGame(recent)
    recent.push(game)
    for (const field of ['arcs', 'singles']) {
      assert.equal(new Set(recent.flatMap(g => g[field])).size, 2 * recent.length)
    }
    for (const order of game.orders) assert.deepEqual(order.slice().sort(), [0,1,2])
    if (recent.length === 3) recent.shift()
  }
})
