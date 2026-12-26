import { arcs, singles } from './stories.js'

export const priorities = ['组织目标', '员工感受', '双方共益']

// The copy on the share card is deliberately shorter than the private debrief.
export const profiles = [
  ['经营领航者', 'THE STRATEGIST', '你能在不确定里，给团队一个清晰的方向。', '资源吃紧时，你先辨认哪些承诺必须兑现。你的果断让团队有了行动的方向。下次拍板前，也给还没说话的人留一分钟。'],
  ['员工守护者', 'THE ADVOCATE', '你让每个工号背后的人，都有机会被看见。', '你总会先想，这项决定落到一个人身上，会改变什么。你给出的安全感很珍贵。别忘了为自己也留一份支持。'],
  ['机制设计师', 'THE ARCHITECT', '你把一次善意，变成人人都能依靠的规则。', '遇到分歧，你会把模糊的承诺变成可执行的约定。很多人在你看不到的地方受益。偶尔也回头问问，规则之外还有谁需要帮助。'],
  ['变革推动者', 'THE CATALYST', '你能把棘手的变化，拆成走得通的下一步。', '你愿意为业务进度承担压力，也知道在关键处调整节奏。那些被你说清楚的下一步，让焦虑中的同事找回了主动权。'],
  ['职场倾听者', 'THE LISTENER', '你愿意多听一句，让沉默也有了回音。', '你能听见正式说辞背后的难处，再为它找到合适的出口。那句“我来问问”常常比你想象得更有分量。'],
  ['共识搭建者', 'THE CONNECTOR', '你让意见不同的人，有机会做成同一件事。', '你能在两种立场之间来回看，找到彼此愿意往前走的一步。让人坐回同一张桌子，本身就是很难得的能力。'],
  ['制度革新者', 'THE REFORMER', '你从一个人的困境里，看见一群人的需要。', '两次回访，你都把起初对个体的支持变成了双方能延续的安排。有人下一次再遇到这件事，会比今天更从容。'],
  ['逆风撑伞人', 'THE PROTECTOR', '你扛得住目标，也记得回头看看身边的人。', '两次先稳住业务，两次又在后续为具体的人争取空间。愿意听见新消息并改变决定，也是一种难得的担当。'],
  ['全景决策者', 'THE VISIONARY', '你在目标、人心和共识之间，找到了节奏。', '六次选择，三种出发点恰好各占两次。你愿意换位，也不害怕取舍。请相信，这份灵活本身就是你的专业判断。']
].map(([name, english, quote, note], id) => ({id, name, english, quote, note, hidden: id >= 6}))

export const hints = ['从个人到制度', '先经营，再关怀', '三方均衡']
export const rounds = 6
export const two = n => String(n).padStart(2, '0')

function shuffle(values, random) {
  const result = [...values]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export const times = ['09:12', '09:10', '10:24', '10:21', '15:40', '15:37']
export const days = ['周一','周三','周五']
export const metrics = ['员工信任','高层认可','个人精力']
export const start = [64, 65, 86]

export function newGame(recent = [], random = Math.random) {
  const candidates = (items, field) => {
    const old = new Set(recent.slice(-2).flatMap(x=>x[field]))
    return shuffle(items.map((_,i)=>i).filter(i=>!old.has(i)), random)
  }
  const pool = candidates(arcs,'arcs')
  const a = pool[0]
  // Both incoming chats for the same day must belong to separate people.
  const b = pool.find(n=> n !== a && !arcs[a].branches.some(x=>x.who === arcs[n].opening.who))
  const extras = candidates(singles,'singles')
  const x = extras.find(n=>singles[n].who !== arcs[a].opening.who)
  const y = extras.find(n=>n !== x && singles[n].who!==singles[x].who && !arcs[b].branches.some(v=>v.who===singles[n].who))
  return {
    arcs:[a,b], singles:[x,y], layout:'aXAbBY',
    orders:Array.from({length:rounds},()=>shuffle([0,1,2],random)),
    answers:Array(rounds).fill(null), sequence:[], read:[], openedFiles:[],
    contact:arcs[a].opening.who, day:0
  }
}

export function eventAt(game, index) {
  const scene=sceneAt(game,index)
  if (!game.player || !scene.greeting.includes('Jamie')) return scene
  return {...scene, greeting:scene.greeting.replace('Jamie',()=>game.player)}
}

function sceneAt(game, index) {
  const key = game.layout[index]
  if (key === 'X' || key === 'Y') return singles[game.singles[Number(key === 'Y')]]
  const letter = key.toLowerCase()
  const story = arcs[game.arcs[Number(letter === 'b')]]
  if (key === letter) return story.opening
  const source = game.layout.indexOf(letter)
  return { ...story.branches[game.answers[source]], follows: story.opening.title, source }
}

export function evaluate(game) {
  const { answers, layout } = game
  if (answers.length !== rounds || answers.includes(null)) throw new Error('请先完成所有决策')
  const tally = priorities.map((_, i) => answers.filter(v => v === i).length)
  const [org, people, shared] = tally
  const bothArcs = (from, to) => ['a', 'b'].every(k =>
    answers[layout.indexOf(k)] === from && answers[layout.indexOf(k.toUpperCase())] === to)
  let id
  if (bothArcs(1, 2)) id = 6
  else if (bothArcs(0, 1)) id = 7
  else if (tally.every(x => x === 2)) id = 8
  else if (Math.max(...tally) >= 4) id = tally.findIndex(x => x >= 4)
  else id = org === people ? 5 : org > people ? 3 : 4
  const lean = org === people && shared === org ? '多方平衡'
    : shared >= Math.max(org, people) || org === people ? '倾向兼顾双方'
      : org > people ? '倾向组织目标' : '倾向员工感受'
  return { profile: profiles[id], tally, lean }
}

export function decisions(game) {
  return game.sequence.map(index => {
    const choice=game.answers[index]
    const scene=eventAt(game,index)
    return { index, who:scene.who, title:scene.title, choice, ...scene.options[choice] }
  })
}

export function highlight(game) {
  const {tally,profile}=evaluate(game)
  const log=decisions(game).reverse()
  // A story-driven ending should quote the follow-up that earned it.
  const linked=row=>game.layout[row.index]==='B'||game.layout[row.index]==='A'
  if(profile.id===6||profile.id===7) return log.find(linked)
  const relevant=log.filter(row=>tally[row.choice]===Math.max(...tally))
  return relevant.find(linked) || relevant[0]
}

// Initiative has a cost. Complex cases consume more energy, even for the same priority.
export function changes(game,index) {
  const scene=eventAt(game,index)
  const choice=game.answers[index]
  const [trust,approval,effort]=[[ -5,9,3 ],[10,-4,7],[5,4,11]][choice]
  const strain=scene.options[choice].cost
  const weight=scene.file?2:0
  return [trust+(choice===1?weight:0), approval+(choice===0?weight:0), -effort-strain-weight]
}

export function stats(game) {
  return game.sequence.reduce((values,index)=>{
    const delta=changes(game,index)
    return values.map((v,k)=>Math.max(0,Math.min(100,v+delta[k])))
  },start)
}

export function answer(game,index,choice) {
  if (![0,1,2].includes(choice) || Math.floor(index/2)!==game.day ||
    game.answers[index]!==null || eventAt(game,index).who!==game.contact) return false
  game.answers[index]=choice
  game.sequence.push(index)
  return true
}

export function live(game) {
  return [game.day*2,game.day*2+1].filter(i=>game.answers[i]===null)
}

export function advance(game) {
  if(live(game).length || game.day===2) return false
  game.day+=1
  game.contact=eventAt(game,game.day*2).who
  return true
}
