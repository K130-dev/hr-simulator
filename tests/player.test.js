import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cleanName, letters, playerName, escapeText, nameScale } from '../src/player.js'
import { newGame, eventAt } from '../src/engine.js'

test('Names keep the spelling of a nickname and count whole characters',()=>{
  assert.equal(cleanName('  张  小满 \u200b'),'张 小满')
  assert.equal(cleanName('  \u200b  '),'')
  assert.equal(cleanName("  Mia   O’Neill "), "Mia O’Neill")
  assert.equal(letters('小满👋🏻').length,3)
  assert.ok(nameScale('张'.repeat(12))<nameScale('张小满'))
  assert.equal(escapeText('<i>Lee & 周</i>'),'&lt;i&gt;Lee &amp; 周&lt;/i&gt;')
})

test('Personalized greetings do not mutate other games or historical names',()=>{
  const original=newGame([],()=>.993)
  const a={...original,player:'安安'}
  const b={...original,player:'Alex $&'}
  assert.ok(eventAt(a,0).greeting.startsWith('安安，'))
  assert.ok(eventAt(b,0).greeting.startsWith('Alex $&，'))
  assert.ok(eventAt(original,0).greeting.startsWith('Jamie，'))
  assert.equal(playerName(original),'Jamie Lin')
  assert.equal(playerName(a),'安安')
})
