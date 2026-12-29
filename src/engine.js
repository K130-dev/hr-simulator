import { arcs, singles } from './stories.js'

export const priorities = ['组织目标', '员工感受', '双方共益']

// The gallery persists these IDs. Each pair occupies one illustration sheet.
// Each card uses only the title's copy. No chat text or case details are exported.
export const profiles = [
  ['经营领航者','THE STRATEGIST','#66bffe','你擅长在取舍中指出方向。',
    ['你知道有限的资源该留给谁，','也愿意为必要的取舍承担责任。'],
    '你对经营压力很敏锐，也敢决定哪些事可以先放下。把取舍的理由说透，团队才更愿意跟你走。'],
  ['员工守护者','THE ADVOCATE','#fa9288','你让人有底气说出难处。',
    ['你会替不善表达的人争取机会，','也懂得把最后的决定权交还给他。'],
    '你能看见制度落在每个具体的人身上有多重。有人敢开口提出异议，常常因为知道你会认真听。'],
  ['机制设计师','THE ARCHITECT','#52d8bd','你让公平少靠一点运气。',
    ['你能把说不清的惯例变成清楚的约定，','让后来的人也有据可依。'],
    '你在意的是，同样的事换个人来处理，结果还能不能一样公平。清晰的规则让人安心，也要为例外留一扇门。'],
  ['变革推动者','THE CATALYST','#ffac51','你能让改变真正开始。',
    ['你看得清哪些事值得坚持，','也能找到让大家迈出第一步的办法。'],
    '你习惯把远处的目标变成今天就能开始的行动。走得快是你的长处，偶尔也值得停下来听听落在后面的人。'],
  ['职场倾听者','THE LISTENER','#ffabc6','你听得出一句「没事」有多重。',
    ['你给沉默留出时间，让人敢讲真话。','很多误解，从这里开始松动。'],
    '你不急着给答案，总能听出对方真正担心的事。记得也给对方一个明确的答复时间，让等待有个着落。'],
  ['共识搭建者','THE CONNECTOR','#bba4ff','你能让分歧谈得下去。',
    ['你说得清彼此的底线，','也找得到双方都愿意兑现的承诺。'],
    '你有耐心听完相反的意见，也敢把谈不拢的地方挑明。大家信服你，因为你不会把沉默当成同意。'],
  ['制度革新者','THE REFORMER','#42c7cd','你会追问，下一位怎么办？',
    ['你从个人遭遇里发现制度的盲点，','让改变惠及更多还没开口的人。'],
    '你在意一个人遇到的难处，也在意它会不会反复出现。你愿意推动旧规则改变，即使这比批一次特例费劲得多。'],
  ['逆风撑伞人','THE PROTECTOR','#f7c449','压力再大，你也记得为人留余地。',
    ['你不轻易许诺，却肯在关键时刻，','为别人多争取一点时间和选择。'],
    '你扛得住业务压力，也愿意在听见新的困难时重新考虑。能让人安心的，是你有勇气为调整后的决定负责。'],
  ['全景决策者','THE VISIONARY','#a08bed','你能看见一项决定的不同代价。',
    ['你会换个位置想问题，','把目标、人情和长远影响放在一起看。'],
    '你习惯同时考虑公司要去哪里、同事会失去什么，以及以后能否照样执行。复杂的选择到了你这里，会多几分清晰。'],
  ['孤岛指挥官','THE ISOLATED LEADER','#ef7868','目标达成了，真话却越来越少。',
    ['你能让指令迅速落地，','但团队渐渐只向你汇报好消息。'],
    '你擅长交付，却容易把没有异议当作全员认同。最危险的代价是，等到坏消息传到你这里，已经来不及补救。'],
  ['兜底专业户','OVERCOMMITTED','#ee9762','人人都等你兑现承诺。',
    ['你总想替人多争取一点，','可你答应的事，已经超出能调动的资源。'],
    '你让同事看到了希望，却很难为每份承诺争取到支持。越是习惯替所有人兜底，你的下一句保证就越难让人相信。'],
  ['最后关灯人','THE LAST ONE OUT','#868ab9','你照顾了所有人，唯独漏了自己。',
    ['你把每一方的难处都揽在身上，','留给自己的精力，已经见底。'],
    '你太擅长替双方找出路，连休息都成了可以让步的条件。你也有权暂停、拒绝，或者让别人接手。']
].map(([name,english,color,quote,lines,note],id)=>({
  id,name,english,color,quote,lines,note,hidden:id>=6 && id<9,extreme:id>=9
}))

export const hints = ['从个人到制度，兼顾经营','先经营，再关怀，也找共益','三方均衡，成对呼应','当团队不再说真话','承诺超过了资源','谁来照顾你的精力？']
export const profileBadge = p=>p.hidden?'隐藏画像':''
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

export const times = ['09:10', '11:20', '10:24', '14:15', '15:37', '17:40']
export const days = ['周一','周三','周五']
export const metrics = ['员工信任','高层认可','个人精力']
export const start = [64, 65, 86]
export const redLine = 60
export const baseChanges = [[-7,8,-4],[8,-7,-6],[6,6,-15]]
const demo5Changes = [[-6,8,-3],[10,-5,-7],[5,4,-15]]
export const extraEffort = [0,0,4,10,16,22]
const oldChanges = [[-5,9,-3],[10,-4,-7],[5,4,-11]]

// End the day with an opening and resume with its consequence.
const week = 'XaAbBY'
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
    arcs:[a,b], singles:[x,y], layout:week,
    orders:Array.from({length:rounds},()=>shuffle([0,1,2],random)),
    answers:Array(rounds).fill(null), sequence:[], read:[], openedFiles:[],
    contact:singles[x].who, day:0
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
  return { ...story.branches[game.answers[source]], follows: story.opening.title, topic: story.opening.topic, source }
}

export function evaluate(game) {
  const { answers, layout } = game
  if (answers.length !== rounds || answers.includes(null)) throw new Error('请先完成所有决策')
  const tally = priorities.map((_, i) => answers.filter(v => v === i).length)
  const [org, people, shared] = tally
  const openings = ['a','b'].map(k=>answers[layout.indexOf(k)])
  const callbacks = ['A','B'].map(k=>answers[layout.indexOf(k)])
  const bothArcs = (from, to) => openings.every(x=>x===from) && callbacks.every(x=>x===to)
  const [trust,approval,energy] = stats(game)
  let id
  if (Number.isInteger(game.awardId) && profiles[game.awardId]) id=game.awardId
  else if (game.legacyAward || game.demo4Award) {
    // Completed saves retain the rules in force when their cards were earned.
    if (!game.legacyAward && energy===0) id=11
    else if (!game.legacyAward && trust<40) id=9
    else if (!game.legacyAward && approval<45) id=10
    else if (bothArcs(1,2)) id=6
    else if (bothArcs(0,1)) id=7
    else if (tally.every(x=>x===2)) id=8
    else if (Math.max(...tally)>=4) id=tally.findIndex(x=>x>=4)
    else id=org===people ? 5 : org>people ? 3 : 4
  } else if (energy===0) id=11
  else if (trust<redLine) id=9
  else if (approval<redLine) id=10
  else {
    const shifts=(from,to)=>openings.every(x=>x===from) &&
      (game.demo5Award ? callbacks.every(x=>x===to) : callbacks.includes(to))
    const sameOpening=openings[0]===openings[1], sameCallback=callbacks[0]===callbacks[1]
    const sameSingle=answers[layout.indexOf('X')]===answers[layout.indexOf('Y')]
    const paired=game.demo5Award ? sameOpening && !sameCallback : sameOpening || sameCallback || sameSingle
    if (shifts(1,2) && org>0) id=6
    else if (shifts(0,1) && shared>0) id=7
    else if (tally.every(x=>x===2) && paired) id=8
    else if (org===people) id=5
    else {
      // A recurring priority needs evidence at both the opening and follow-up stage.
      const focus=tally.findIndex((n,k)=>(game.demo5Award && n>=4) || (n===3 && openings.includes(k) && callbacks.includes(k)))
      id=focus>=0 ? focus : org>people ? 3 : 4
    }
  }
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

// Count only earlier replies in the real handling order. Reopening an old
// conversation must not apply today's extra coordination cost retroactively.
function orderOf(game) {
  return game.sequence?.length===rounds || game.answers.includes(null)
    ? game.sequence : game.answers.map((_,i)=>i)
}
export function coordinationCost(game,index) {
  if(game.legacyAward || game.answers[index]!==2) return 0
  const order=orderOf(game)
  const pos=order.indexOf(index)
  const earlier=order.slice(0,pos<0?order.length:pos).filter(i=>game.answers[i]===2).length
  if(game.demo4Award) return Math.max(0,earlier-2)*3
  if(game.demo5Award) return Math.max(0,earlier-1)*4
  return extraEffort[earlier]
}

// Initiative has a cost. Complex cases consume more energy, even for the same priority.
export function changes(game,index) {
  const scene=eventAt(game,index)
  const choice=game.answers[index]
  const values=game.legacyAward || game.demo4Award ? oldChanges : game.demo5Award ? demo5Changes : baseChanges
  const [trust,approval,energy]=values[choice]
  const strain=scene.options[choice].cost
  const weight=scene.file?2:0
  return [trust+(choice===1?weight:0), approval+(choice===0?weight:0), energy-strain-weight-coordinationCost(game,index)]
}

export function stats(game,order=orderOf(game)) {
  return order.reduce((values,index)=>{
    const delta=changes(game,index)
    return values.map((v,k)=>Math.max(0,Math.min(100,v+delta[k])))
  },start)
}

// Compare actual scores at the two day boundaries. Raw deltas may hit 0 or 100.
export function dayReport(game) {
  const order=orderOf(game)
  const before=stats(game,order.slice(0,game.day*2))
  const after=stats(game)
  const delta=after.map((value,i)=>value-before[i])
  const [trust,approval,energy]=delta
  let outcome
  if(trust>0 && approval>0) outcome='员工更信任你了，高层也更认可你的判断。'
  else if(trust<0 && approval<0) outcome='两边都还有顾虑，员工信任和高层认可都下降了。'
  else if(trust>0) outcome='你赢得了更多员工的信任，'+(approval<0?'但高层对你的决定有些保留。':'高层的态度没变。')
  else if(approval>0) outcome='高层更认可你的决定了，'+(trust<0?'但员工对你的信任少了几分。':'员工信任保持不变。')
  else if(trust<0) outcome='高层的态度没变，员工的信任却少了几分。'
  else if(approval<0) outcome='员工信任保持不变，高层认可有所下降。'
  else outcome='员工信任和高层认可都没有变化。'
  const effort=after[2]===0?'你的精力已经耗尽，今晚好好休息吧。':
    after[2]<=25?`精力只剩 ${after[2]} 点，记得给自己留点时间。`:
    `处理完这两件事，你消耗了 ${-energy} 点精力。`
  return {before,after,delta,summary:outcome+effort}
}

export function answer(game,index,choice) {
  if (![0,1,2].includes(choice) || !live(game).includes(index) ||
    eventAt(game,index).who!==game.contact) return false
  game.answers[index]=choice
  game.sequence.push(index)
  return true
}

export function live(game) {
  const pending=[game.day*2,game.day*2+1].filter(i=>game.answers[i]===null)
  // Earlier saves may already have opened both conversations in either order.
  return game.layout===week ? pending.slice(0,1) : pending
}

export function advance(game) {
  if(live(game).length || game.day===2) return false
  game.day+=1
  game.contact=eventAt(game,game.day*2).who
  return true
}
