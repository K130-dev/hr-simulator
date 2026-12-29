import { cleanName, escapeText, letters, nameLimit, nameScale, playerName } from './player.js'
import { titleScreen, guide } from './cover.js'
import { metrics, times, days, redLine, extraEffort, priorities, hints, profiles, coordinationCost, rounds, profileBadge, newGame, eventAt, decisions, evaluate, stats, dayReport, changes, answer, advance, live } from './engine.js'
import { team, portrait, sheet } from './team.js'
import { icon } from './icons.js'
import { makePoster, sceneCaptions, setHeroSheets, avatar, heroOf } from './poster.js'

const $ = q => document.querySelector(q)
document.documentElement.style.setProperty('--sheet', 'url("' + new URL(sheet, document.baseURI).href + '")')
setHeroSheets()
const modal = $('#dialog')
const wechat=/MicroMessenger/i.test(navigator.userAgent)
const key='orbit.hr.chat.v2'
const symbols=['heart','approval','energy']
const audio=new Audio()
audio.preload='none'
audio.loop=true
audio.src='assets/office.mp3'
let sound=false, timeout, animation, typing=false, mode='chats', query='', currentReport, poster, token=0
let store={version:6,archive:{},recent:[],favorites:[],fast:false}
try {
  const data=JSON.parse(localStorage.getItem(key))
  if(data?.game && data.archive) {
    store=data
    // Keep already-unlocked titles intact. An unfinished game uses the new scoring.
    if((store.version || 0)<6) {
      for (const saved of [store.game,...Object.values(store.archive)]) {
        if(saved?.sequence?.length!==rounds || saved.legacyAward || saved.demo4Award) continue
        if(!store.version) saved.legacyAward=true
        else if(store.version===5) saved.demo5Award=true
        else saved.demo4Award=true
      }
      store.version=6
    }
  }
} catch {}
let game=store.game
function save() {
  store.game=game
  try {localStorage.setItem(key,JSON.stringify(store))} catch {}
}
function toast(text) {
  clearTimeout(timeout)
  const el=$('#toast')
  el.textContent=text
  el.classList.add('show')
  timeout=setTimeout(()=>el.classList.remove('show'),2300)
}
const btn=(act,svg,label,more='')=>`<button class="iconbtn ${act==='hideInbox'?'mobileonly':''}" title="${label}" aria-label="${label}" data-act="${act}" ${more}>${icon(svg)}</button>`
const openIcon=(pid, klass='')=>`<button class="face ${klass}" data-act="bio" data-id="${pid}" aria-label="${pid?'查看 '+team[pid].name+' 的档案':'查看我的工牌'}">${portrait(pid)}</button>`
const active=()=>live(game).find(i=>eventAt(game,i).who===game.contact)
const pendingCount=()=>live(game).length
const lastIndex=()=>game.sequence[game.sequence.length-1]
const delivered=()=>[...game.sequence,...live(game)]
const threads=pid=>delivered().filter(i=>eventAt(game,i).who===pid)
const star=id=>store.favorites.includes(id)
// Keep old numeric keys for the original hero. Unlock progress is by title.
const awardKey=(id,hero)=>hero==='male'?'m'+id:String(id)
const count=()=>profiles.filter(p=>store.archive[p.id]||store.archive[awardKey(p.id,'male')]).length
const cover=$('#cover')

let switching=false
function home(newPlayer=false) {
  switching=newPlayer
  stopTimers()
  modal.close()
  hidePanel()
  $('#app').hidden=true
  document.documentElement.dataset.hero=heroOf(game)
  cover.innerHTML=titleScreen(game,count(),sound,switching)
  cover.hidden=false
  cover.scrollTop=0
}

function openDesk() {
  document.documentElement.dataset.hero=heroOf(game)
  cover.hidden=true
  cover.replaceChildren()
  $('#app').hidden=false
  // Earlier saves may have been left on a filler chat.
  switchTo(threads(game.contact).length ? game.contact : eventAt(game,live(game)[0]??lastIndex()).who)
  if(!live(game).length)scheduleRecap()
}

function start(name,hero) {
  game=newGame(store.recent)
  game.player=name
  game.hero=hero
  store.recent=[...store.recent.slice(-1),{arcs:game.arcs,singles:game.singles}]
  mode='chats'
  query=''
  openDesk()
}

function previewBadge(input, submit=false) {
  const name=cleanName(input.value)
  const parts=letters(name)
  const empty=!/[^\p{Cf}\p{M}\s]/u.test(name)
  const message=parts.length>nameLimit?'名字最多 12 个字':submit && empty?'请先填写名字或昵称':''
  const badge=$('#badge-name')
  const display=empty?'YOU':parts.slice(0,nameLimit).join('')
  badge.textContent=display
  badge.style.fontSize=nameScale(display)+'em'
  $('#letter-count').textContent=parts.length
  $('.name-error').textContent=message
  $('.name-error').hidden=!message
  input.setAttribute('aria-invalid',String(!!message))
  return message?'':name
}

cover.addEventListener('change',e=>{
  if(e.target.name==='hero') document.documentElement.dataset.hero=e.target.value
})
cover.addEventListener('input',e=>{
  if(e.target.id==='player-name' && !e.isComposing)previewBadge(e.target)
})
cover.addEventListener('compositionend',e=>{
  if(e.target.id==='player-name')previewBadge(e.target)
})
cover.addEventListener('submit',e=>{
  e.preventDefault()
  if(cover.hidden||modal.open)return
  const input=$('#player-name')
  if(!input)return openDesk()
  const name=previewBadge(input,true)
  if(!name)return input.focus()
  input.blur()
  const hero=e.target.elements.hero.value
  // A pre-check-in save can accept a name without replaying its decisions.
  if(!switching && game && game.sequence.length<6){
    game.player=name
    game.hero=hero
    openDesk()
  } else start(name,hero)
})

function statusbar() {
  const levels=stats(game)
  $('#bar').innerHTML=`<div class="brand"><img src="assets/mark.svg" alt="">HR SIMULATOR</div>
    <button class="meters" data-act="status" aria-label="查看本局状态">
    ${levels.map((n,i)=>`<span class="stat ${symbols[i]}${(i===2?n<=25:n<redLine)?' depleted':''}">${icon(symbols[i],26)}<span class="statbody">
        <span class="metric">${metrics[i]} <b>${n}</b></span>
        <span class="track"><i style="width:${n}%"></i></span></span></span>`).join('')}
    </button>
    <div class="tools">${btn('audio',sound?'speaker':'mute',sound?'关闭音乐':'开启音乐')}${btn('settings','settings','游戏设置')}</div>`
}

function card(id) {
  const p=team[id]
  return `<div class="personcard" style="--tile:${p.color}">
    <div class="canvas"><i class="flare bigstar">✦</i><i class="flare littlestar">✦</i>
      <svg class="burst" viewBox="0 0 47 46"><path d="m1 4 24 14M27 1l7 13M4 30l17-1" stroke="#1a1917" fill="none" stroke-width="4" stroke-linecap="round"/></svg>
      ${portrait(id,'large')}
    </div>
    <div class="nameplate">${id?`<strong>${p.name}</strong>`:`<strong class="personal-name" dir="auto" style="font-size:${nameScale(playerName(game))}em">${escapeText(playerName(game))}</strong>`}<small>${p.role}</small></div>
    <div class="quote">${p.bio}</div>
  </div>`
}
function journalLinks() {
  return `<div class="journal">
    <button data-act="review">${icon('history',22)}决策记录 ${icon('next',17)}</button>
    <button data-act="gallery">${icon('trophy',23)}画像图鉴 <small>${count()} / ${profiles.length}</small>${icon('next',17)}</button>
  </div>`
}
function progress() {
  return `<div class="week"><div class="line"><strong>本周进度</strong><small>${game.sequence.length} / 6</small></div>
    <div class="blocks">${game.answers.map((c,i)=>`<i class="${c!==null?'done':Math.floor(i/2)===game.day?'today':''}"></i>`).join('')}</div>
    <div class="dates">${days.map((d,i)=>`<span class="${game.day===i?'here':''}">${d}</span>`).join('')}</div></div>`
}
function details() {
  const id=game.contact
  $('#desk').innerHTML=`<div class="desktitle">${icon('profile',23)}人物档案</div>
    <button class="focuscard" data-act="bio" data-id="${id}">${card(id)}</button>
    ${progress()}${journalLinks()}`
}
// One row per colleague who has actually written this week, even after a callback.
const subject=sc=>sc.follows ? '回访 · '+sc.topic : sc.title
function reminder(sc) {
  const origin=eventAt(game,sc.source)
  return `${days[Math.floor(sc.source/2)]}，你和 ${team[origin.who].first} 聊过${sc.topic}。`
}
function threadRow(i) {
  const sc=eventAt(game,i),pid=sc.who,p=team[pid]
  const pending=game.answers[i]===null
  const fresh=pending && !game.read.includes(i)
  const time=Math.floor(i/2)===game.day ? times[i] : days[Math.floor(i/2)]
  const chosen=pid===game.contact
  return `<button data-act="thread" data-id="${pid}" class="thread ${chosen?'current':''}" ${chosen?'aria-current="true"':''}>
    ${portrait(pid)}
    <span class="snippet"><span class="line"><strong>${p.name}${star(pid)?icon('star',14):''}</strong><time>${time}</time></span>
    <span class="line"><span class="preview">${subject(sc)}</span>
      ${fresh?'<i class="unread-dot" aria-label="未读"></i>':''}</span></span>
  </button>`
}
function sidebarRows() {
  const input=query.trim().toLowerCase()
  const match=fields=>fields.join(' ').toLowerCase().includes(input)
  const starredFirst=(a,b)=>Number(star(b))-Number(star(a))
  if(mode==='directory') {
    const people=team.slice(1).filter(p=>match([p.name,p.dept,p.role]))
      .sort((a,b)=>starredFirst(a.id,b.id)||a.name.localeCompare(b.name))
    if(!people.length) return '<p class="empty">没有找到匹配的同事</p>'
    return people.map(p=>`<button class="thread" data-act="bio" data-id="${p.id}">${portrait(p.id)}
      <span class="snippet"><strong>${p.name}${star(p.id)?icon('star',14):''}</strong>
      <span class="preview">${p.role}</span></span></button>`).join('')
  }
  const ids=[...new Set([...live(game),...game.sequence.slice().reverse()].map(i=>eventAt(game,i).who))]
  const pending=[],done=[]
  for(const pid of ids) {
    const p=team[pid],log=threads(pid)
    if(input && !match([p.name,p.role,p.dept]) && !log.some(i=>{
      const sc=eventAt(game,i),sent=sc.options[game.answers[i]]
      return match([sc.greeting,sc.title,sc.follows,sc.topic,sc.update,sc.situation,sc.ask,sc.ack,sent?.label,sent?.effect])
    }))continue
    const i=log[log.length-1]
    if(game.answers[i]===null)pending.push(i)
    else done.push(i)
  }
  if(!pending.length && !done.length) return '<p class="empty">本周没有匹配的消息</p>'
  const rows=items=>items.sort((a,b)=>starredFirst(eventAt(game,a).who,eventAt(game,b).who)).map(threadRow).join('')
  return `${pending.length?`<section class="todo"><h3>${icon('reply',16)}${days[game.day]}待回复 <b>${pending.length}</b></h3>${rows(pending)}</section>`:''}
    ${!input && !pending.length?`<div class="inbox-done">${icon('tick',17)}${days[game.day]}的消息都回完了</div>`:''}
    ${done.length?`<section class="answered"><h3>${icon('history',16)}已回复 <small>可回看</small></h3>${rows(done)}</section>`:''}`
}
function inbox() {
  const directory=mode==='directory'
  const previous=$('#threads')?.scrollTop || 0
  $('#inbox').innerHTML=`
    <div class="side-title">
      <h2>${directory?'通讯录':'消息'}</h2>
      <div>${btn('directory',directory?'messages':'people',directory?'返回消息':'通讯录')}${btn('hideInbox','close','关闭消息')}</div>
    </div>
    <label class="searchbox">${icon('search',18)}<input id="search" autocomplete="off" placeholder="${directory?'搜索同事或部门':'搜索本周消息'}" type="search"></label>
    <div id="threads">${sidebarRows()}</div>
    <button class="me" data-act="bio" data-id="0">${portrait(0)}<span><strong><bdi>${escapeText(playerName(game))}</bdi><em>我</em></strong><small>${team[0].role}</small></span>${icon('next',19)}</button>`
  $('#search').value=query
  $('#threads').scrollTop=previous
}
function contactHeader() {
  const p=team[game.contact],n=pendingCount()
  $('#contact').innerHTML=`
    <button data-act="inbox" class="mobileonly iconbtn inbox-toggle" aria-label="打开消息，${n} 条待回复">${icon('left',24)}${n?`<span class="badge">${n}</span>`:''}</button>
    <button data-act="bio" data-id="${p.id}" class="identity">${portrait(p.id)}
      <span><strong>${p.name}<i class="online"></i></strong><small>${p.role}</small></span></button>
    <div class="thread-tools">${btn('favorite','star',star(p.id)?'取消星标':'星标联系人',`aria-pressed="${star(p.id)}"`)}
      ${btn('menu','dot','会话与游戏菜单')}</div>`
}
function fileTile(file,index) {
  const pdf=file.filename.endsWith('pdf')
  return `<button data-act="file" data-id="${index}" class="attachment">
    <span class="sheet ${pdf?'pdf':''}">${pdf?'PDF':'X'}</span>
    <span><strong>${file.filename}</strong><small>${pdf?'PDF':'Excel'} · ${game.openedFiles.includes(index)?'已查看':'点击查看'}</small></span>
    ${icon('next',17)}</button>`
}
const bubble=(s,klass='')=>`<div class="bubble ${klass}">${s}</div>`
const row=(id,content)=>`<div class="message ${!id?'mine':''}">${openIcon(id)}<div class="stack">${content}</div></div>`
const writing=()=>bubble('<span class="typing"><i></i><i></i><i></i></span>')
function delta(index) {
  const effort=coordinationCost(game,index)
  const warning=effort?`<div class="workload">本次精力消耗含 ${effort} 点额外协调成本</div>`:''
  return `<div class="changes">${changes(game,index).map((n,i)=>`<span>${icon(symbols[i],17)} ${n>0?'+':''}${n}</span>`).join('')}</div>${warning}`
}

function block(i,stage) {
  const sc=eventAt(game,i),who=sc.who
  const choice=game.answers[i]
  const pending=choice===null
  const latest=lastIndex()===i
  const history=sc.follows && !pending ? contextCard(sc) : ''
  const group=(stage>=1?bubble(sc.situation):'')+(stage>=2 && sc.file ? fileTile(sc.file,i):'')+(stage>=3?bubble(sc.ask):writing())
  return `<section id="block${i}">
    <div class="timestamp">${days[Math.floor(i/2)]} ${times[i]} <b>${sc.title}</b></div>
    ${history}
    ${row(who,bubble(escapeText(sc.greeting)))}
    ${row(0,bubble(sc.ack))}
    ${row(who,group)}
    ${pending?'':row(0,bubble(sc.options[choice].label,'sent')) + (typing && latest?row(who,writing()):row(who,bubble(sc.options[choice].effect,'feedback'))+delta(i))}
  </section>`
}

// Keep the earlier decision visible while the player chooses, even when
// automatic scrolling moves the start of the current conversation offscreen.
function contextCard(sc) {
  const i=sc.source,origin=eventAt(game,i),sent=origin.options[game.answers[i]]
  return `<button data-act="linked" data-id="${i}" class="linked" aria-haspopup="dialog">
    <span class="context-body"><span class="context-line">
      <strong>${icon('history',15)}${reminder(sc)}</strong>
    </span><span class="last-choice">你当时回复「${sent.label}」</span></span>${icon('next',17)}</button>`
}
function messages(stage=3,scroll=true) {
  const pid=game.contact
  const indices=threads(pid)
  const html=indices.map(i=>block(i,i===active()?stage:3)).join('')
  const i=active(),sc=i===undefined ? null : eventAt(game,i)
  $('#context').innerHTML=sc?.follows ? contextCard(sc) : ''
  $('#conversation').innerHTML=html
  if(scroll) bottom()
}
function bottom() {
  const box=$('#scroll')
  following=true
  box.scrollTop=box.scrollHeight
}
// Re-pin after the viewport or font metrics change, unless the reader scrolled back.
let following=true
$('#scroll').addEventListener('scroll',()=>{
  const el=$('#scroll')
  following=el.scrollHeight-el.scrollTop-el.clientHeight<18
  if(!following)cancelRecap()
})
if ('ResizeObserver' in window) {
  const observer=new ResizeObserver(()=>{ if(following) bottom() })
  observer.observe($('#scroll'))
  observer.observe($('#conversation'))
}
function replies(stage=3) {
  const i=active()
  let html
  if (typing || stage<3) {
    html=`<div class="waiting">${portrait(game.contact)}${team[game.contact].first} 正在输入… <button data-act="skip">跳过</button></div>`
  } else if (i!==undefined) {
    const sc=eventAt(game,i)
    html=`<div class="reply-title"><strong>${icon('reply',18)}选择回复</strong><span>决策 ${game.sequence.length+1} / 6</span></div>
      <div class="options">${game.orders[i].map((choice,pos)=>`
        <button class="option" data-act="answer" data-id="${choice}"><b>${'ABC'[pos]}</b><span>${sc.options[choice].label}</span>${icon('send',18)}</button>`).join('')}</div>`
  } else if(live(game).length) {
    const index=live(game)[0],sc=eventAt(game,index)
    html=`<button class="incoming" data-act="thread" data-id="${sc.who}">${portrait(sc.who)}
      <span class="snippet"><strong>${team[sc.who].name} <em>待回复</em></strong><span class="preview">${subject(sc)}</span></span>${icon('arrow')}</button>`
  } else {
    html=`<button data-act="recap-day" class="primary next-day">${icon('calendar')}查看${days[game.day]}小结${icon('next',18)}</button>`
  }
  $('#composer').className=i!==undefined&&stage===3&&!typing?'deciding':''
  $('#composer').innerHTML=html
}

function paint(stage=3) {
  statusbar()
  inbox()
  contactHeader()
  details()
  replies(stage)
  messages(stage)
}
// Start the reading interval only after the reply and score badges have appeared.
// The player can open the recap earlier or stay in the chat by scrolling back.
let recapFrame, recapTimer
function cancelRecap() {
  cancelAnimationFrame(recapFrame)
  clearTimeout(recapTimer)
  recapFrame=recapTimer=undefined
}
function scheduleRecap() {
  cancelRecap()
  const block=$('#block'+lastIndex())
  const reply=block?.querySelector('.feedback')
  if(!reply || modal.open || document.body.className)return
  const delay=Math.min(5000,Math.max(2500,1000+letters(reply.textContent).length*130))
  function waitForReply() {
    if(!reply.isConnected || !following || modal.open)return cancelRecap()
    if(document.hidden || block.getAnimations?.({subtree:true}).some(a=>a.playState==='running')) {
      recapFrame=requestAnimationFrame(waitForReply)
      return
    }
    recapFrame=undefined
    recapTimer=setTimeout(()=>{
      recapTimer=undefined
      if(reply.isConnected && following && !document.hidden && !modal.open && !document.body.className)endDay()
    },delay)
  }
  recapFrame=requestAnimationFrame(waitForReply)
}
function stopTimers(){
  cancelRecap()
  clearTimeout(animation)
  typing=false
}
const slow=()=>!store.fast && !matchMedia('(prefers-reduced-motion: reduce)').matches
function switchTo(pid) {
  stopTimers()
  modal.close()
  hidePanel()
  game.contact=pid
  const i=active()
  const fresh=i!==undefined && !game.read.includes(i)
  if(fresh)game.read.push(i)
  save()
  mode='chats'
  query=''
  let stage=fresh&&slow()?0:3
  paint(stage)
  $('#threads .current')?.scrollIntoView({block:'nearest'})
  function step() {
    stage++
    if(stage===2&&!eventAt(game,i).file)stage++
    replies(stage)
    messages(stage)
    if(stage<3) animation=setTimeout(step,430)
  }
  if(stage<3) animation=setTimeout(step,410)
}
function respond(choice) {
  const i=active()
  if(i===undefined||typing||!answer(game,i,choice)) return
  const complete=game.sequence.length===rounds
  if(complete) {
    const {profile}=evaluate(game)
    game.awardId=profile.id
    store.archive[awardKey(profile.id,heroOf(game))]=JSON.parse(JSON.stringify(game))
  }
  save()
  typing=slow()
  replies()
  messages()
  if(typing) animation=setTimeout(finish,800)
  else finish()
}
function finish() {
  stopTimers()
  paint()
  if(!live(game).length)scheduleRecap()
}

function endDay() {
  const {after,delta,summary}=dayReport(game)
  const today=days[game.day]
  const i=lastIndex(), last=eventAt(game,i)
  const nextIndex=(game.day+1)*2
  const next=nextIndex<rounds?eventAt(game,nextIndex):null
  const nextDay=days[game.day+1]
  show(today+'收工啦',`
    <div class="day-note">${portrait(last.who)}<div><strong>${team[last.who].first}</strong>
      <p>${last.options[game.answers[i]].effect}</p></div></div>
    <div class="day-stats">${metrics.map((label,k)=>`<div>
      <span>${icon(symbols[k],17)}${label}</span>
      <b>${after[k]}</b><small class="${delta[k]>0?'gain':delta[k]<0?'loss':''}">${delta[k]>0?'+':''}${delta[k]}</small>
    </div>`).join('')}</div>
    <p class="day-summary">${summary}</p>
    ${next?`<div class="day-news">${portrait(next.who)}<div>
      <span>${nextDay} ${times[nextIndex]} · ${next.follows?'新进展':'新消息'}</span>
      ${next.follows?`<p>${reminder(next)}</p><strong>${team[next.who].first} ${next.update}</strong>`:
        `<strong>${team[next.who].first} 发来消息，想和你聊聊${next.title}。</strong>`}
    </div></div>
    <button data-act="advance" class="primary">查看${nextDay}的消息 ${icon('arrow')}</button>`:
    `<button data-act="result" class="primary">${icon('trophy')}查看我的 HR 终局</button>`}
    `, 'day-end')
}

function hidePanel() {
  document.body.classList.remove('show-inbox','show-desk')
}
function show(title,body,kind='') {
  cancelRecap()
  hidePanel()
  modal.className=kind
  modal.innerHTML=`<div class="modal-title"><h2 id="modal-title">${title}</h2>${btn('close','close','关闭')}</div>${body}`
  if(!modal.open) modal.showModal()
  modal.scrollTop=0
}
function bio(id) {
  const p=team[id]
  const action=threads(id).length
    ? `<button class="primary" data-act="thread" data-id="${id}">${icon('messages')}查看会话</button>`
    : '<p class="muted no-chat">这位同事本周还没有发来消息</p><button class="secondary" data-act="back-directory">返回通讯录</button>'
  show(id?'同事档案':'我的工牌',`${card(id)}
    <div class="dept">${p.dept}　·　Shanghai</div>
    ${id?action:journalLinks()}`, 'identity-modal')
}
function info() {
  show('本周状态',`<div class="intro">${escapeText(playerName(game))}，你是上海办公室的 HR。周一、周三、周五，每天依次处理两条消息。周三和周五，先看看上一件事有了什么进展。</div>
    ${metrics.map((s,i)=>`<div class="info-row">${icon(symbols[i],26)}<div><b>${s}　${stats(game)[i]}</b>
      <p>${['同事是否相信你会听取他们的意见。','管理层是否信任你推进业务的能力。',`协调双方最费精力。第 3 次起，每次共益会额外消耗 ${extraEffort.slice(2).join('、')} 点精力。`][i]}</p></div></div>`).join('')}
    <p class="intro">周五揭晓画像时，会先看精力是否耗尽，再看信任或认可是否低于 ${redLine} 分。故事与角色均属虚构。</p>
    ${progress()}${journalLinks()}`)
}
function settings() {
  show('游戏设置',`<div class="settinglist">
    <button data-act="music">背景音乐 <span>${sound?'已开启':'已关闭'}</span></button>
    <button data-act="speed">消息速度 <span>${store.fast?'立即显示':'模拟打字'}</span></button>
    <button data-act="status">玩法与状态 ${icon('next')}</button>
    <button data-act="home">返回封面 ${icon('home')}</button>
    <button data-act="restart">重新开始 ${icon('repeat')}</button></div>
    <p class="muted">进度与画像只保存在当前浏览器。键盘 A / B / C 可快捷回复。</p>`)
}
function gallery() {
  show('画像图鉴',`<div class="muted">已解锁 ${count()} / ${profiles.length}　·　两位主角分别保留最近一张卡</div>
    <div class="collection">${profiles.map(p=>{
      const records=['female','male'].map(hero=>store.archive[awardKey(p.id,hero)]).filter(Boolean)
      const label=profileBadge(p) || (p.extreme?'尚未解锁':p.name)
      if(!records.length)return `<button disabled><span>${label}<small>${(p.hidden||p.extreme)?hints[p.id-6]:'尚未解锁'}</small></span>${icon('lock',20)}</button>`
      return records.map(record=>`<button class="earned${p.extreme?' rare':''}" data-act="archive" data-id="${p.id}" data-hero="${heroOf(record)}">
        ${avatar(p,heroOf(record))}
        <span>${p.name}<small>${escapeText(playerName(record))} · ${heroOf(record)==='male'?'男主角':'女主角'}</small></span>
        ${icon('trophy',20)}</button>`).join('')
    }).join('')}</div>`, 'gallery')
}
function review(target=game, only=null) {
  const history=decisions(target).filter(row=>only===null||row.index===only)
  show(only===null?'决策记录':'前情回顾',history.length?`<div class="recap">${history.map(row=>
    `<article>${portrait(row.who)}<div><strong>${team[row.who].name} · ${row.title}</strong>
      ${only===null?'':`<p>${escapeText(eventAt(target,row.index).greeting)}<br>我　${eventAt(target,row.index).ack}</p><p>${eventAt(target,row.index).situation}</p><p>${eventAt(target,row.index).ask}</p>`}
      <p class="recap-sent">你回复「${row.label}」</p><small>${priorities[row.choice]}　·　${days[Math.floor(row.index/2)]}</small>
      <p class="response">${team[row.who].first}　${row.effect}</p></div></article>`).join('')}</div>
      ${only===null?'':'<button class="primary" data-act="close">返回当前对话</button>'}`:
    '<p class="intro">还没有做出决定。选择一条回复后，这里会记录同事的反馈。</p>')
}
function readFile(i) {
  const {file,who,title}=eventAt(game,i)
  if(!game.openedFiles.includes(i))game.openedFiles.push(i)
  save()
  show(file.filename,`<div class="memo"><span>${team[who].name}　·　内部资料</span><h3>${title}</h3><ul>${file.detail.split(';').map(s=>`<li>${s}</li>`).join('')}</ul></div>
    <button class="primary" data-act="close">回到对话</button>`)
  if($('#composer').className==='deciding') messages(3,false)
}

function result(target) {
  currentReport=target
  const {profile:p,lean}=evaluate(target)
  const owner=escapeText(playerName(target))
  const title=p.hidden?`${owner} 解锁了${profileBadge(p)}！`:`${owner} 的 HR 画像`
  show(title,`<div class="report${p.extreme?' severe':''}">
    <div class="poster-slot"><canvas width="1080" height="1512" aria-hidden="true"></canvas><img id="poster" alt="${owner} 的 HR 画像 · ${p.name}，${sceneCaptions[p.id]}。${p.quote}"></div>
    <div class="report-body"><div class="lean">${lean}</div><h2>${p.name}</h2>
    <p>${p.note}</p>
    <button class="primary" data-act="share">${icon('share',19)}${wechat?'保存 / 转发':'保存分享卡'}</button>
    <button class="secondary" data-act="${game.sequence.length===6?'new':'close'}">${game.sequence.length===6?'再玩一局':cover.hidden?'继续本局':'返回封面'}</button></div></div>`, 'result')
  preparePoster()
}
function releasePoster(data) {
  if(data?.url.startsWith('blob:'))URL.revokeObjectURL(data.url)
}
async function preparePoster() {
  const check=++token
  const preview=$('.poster-slot canvas')
  const img=$('#poster')
  releasePoster(poster)
  poster=null
  try {
    const data=await makePoster(currentReport,preview,wechat)
    if(check!==token || !img.isConnected)return releasePoster(data)
    poster=data
    if(preview) img.onload=()=>preview.remove()
    img.src=poster.url
    if($('#download'))shareCard()
  } catch {
    preview?.remove()
    if(!img.isConnected)return
    if(wechat && import.meta.env?.WECHAT_CARDS) {
      const {profile}=evaluate(currentReport)
      img.src=`cards/${heroOf(currentReport)}-${profile.id}.jpg`
      poster={url:img.src,filename:'HR模拟器-'+profile.name+'.jpg'}
      if($('#download'))shareCard()
    } else img.alt='生成失败，请返回画像重试'
  }
}
function wechatCard() {
  const {profile}=evaluate(currentReport)
  show('分享我的 HR 终局',`
    <div class="wx-card" id="download">
      <div class="wx-frame"><img id="poster" alt="${profile.name} · ${profile.quote}" ${poster?`src="${poster.url}"`:''}></div>
      <p class="wx-tip" role="status">${!poster?'正在准备分享卡…':poster.blob?'朋友识别卡片上的二维码，就能来玩。':'署名卡生成失败，已切换到无署名卡。'}</p>
      <div class="wx-tools">
        <button class="secondary" data-act="wx-save" ${poster?'':'disabled'}>${icon('save',19)}保存</button>
        <button class="primary" data-act="wx-send" ${poster?'':'disabled'}>${icon('share',19)}转发</button>
      </div>
      <button class="details-link" data-act="back-result">返回画像</button>
    </div>`,'wx-share')
  if(!poster)preparePoster()
}

function canShareImage(card) {
  try {
    return !!(card?.file && navigator.share && (!navigator.canShare || navigator.canShare({files:[card.file]})))
  } catch {return false}
}

// Invoke the native sheet directly during the tap, before user activation expires.
async function sendCard(saveImage) {
  const card=poster, tip=$('.wx-tip')
  if(!card || !tip)return
  const apple=/iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1)
  if(canShareImage(card) && (!saveImage || apple)) {
    tip.textContent=saveImage?'在系统菜单里选择「存储图像」。':'在系统菜单里选择微信和收件人。'
    try {
      await navigator.share({files:[card.file]})
      return
    } catch(error) {
      if(error.name==='AbortError') {
        tip.textContent=saveImage?'已取消保存。':'已取消转发。'
        return
      }
      if(!tip.isConnected)return
    }
  }
  if(saveImage) {
    const link=document.createElement('a')
    link.href=card.url
    link.download=card.filename
    tip.after(link)
    link.click()
    link.remove()
    tip.textContent='请查看相册或「下载」。若微信拦截了下载，可直接截屏保存。'
    return
  }
  // Some WeChat webviews support image paste but do not expose Web Share.
  if(card.blob && window.ClipboardItem && navigator.clipboard?.write) {
    try {
      await navigator.clipboard.write([new ClipboardItem({'image/png':card.blob})])
      tip.textContent='图片已复制，去微信聊天框粘贴发送。'
      return
    } catch {if(!tip.isConnected)return}
  }
  const {profile}=evaluate(currentReport)
  const intro=card.blob?playerName(currentReport)+'的 HR 终局':'我的 HR 终局'
  const text=`${intro} · ${profile.name}\n${profile.quote}\n来测测你的 HR 终局 https://hr-simulator-play.xhpakashi.chatgpt.site`
  try {
    await navigator.clipboard.writeText(text)
    tip.textContent='微信不支持直接发图，已复制终局文字和试玩链接，可粘贴发送。'
  } catch {
    if(!tip.isConnected)return
    tip.textContent='微信限制了直接转发。可截图发给朋友，或复制下方文字。'
    const field=document.createElement('textarea')
    field.readOnly=true
    field.value=text
    field.setAttribute('aria-label','终局文字和试玩链接')
    tip.append(field)
    field.select()
    // Older webviews may only expose the legacy user-initiated copy action.
    try {
      if(document.execCommand('copy'))tip.textContent='已复制终局文字和试玩链接，可粘贴到微信发送。'
    } catch { /* Leave the selected text available for manual copy. */ }
  }
}

function shareCard() {
  if(wechat)return wechatCard()
  const canShare=canShareImage(poster)
  show('保存分享卡',`<div class="share" id="download">${poster?`
    <img id="poster" alt="分享卡" src="${poster.url}">
    <p>长按图片保存到相册，即可分享到朋友圈。</p>
    <div class="sharetools"><a class="primary" download="${poster.filename}" href="${poster.url}">${icon('save')}下载图片</a>
    ${canShare?'<button class="secondary" data-act="native">系统分享</button>':''}</div>`:
    '<img id="poster" alt="准备图片中…">'}<button class="details-link" data-act="back-result">返回画像</button></div>`,'share-page')
  if(!poster) preparePoster()
}
function audioState(){
  if(cover.hidden) statusbar()
  else {
    const toggle=cover.querySelector('[data-act=audio]')
    toggle.innerHTML=icon(sound?'speaker':'mute')
    toggle.setAttribute('aria-label',sound?'关闭音乐':'开启音乐')
    toggle.setAttribute('aria-pressed',String(sound))
  }
}
function soundToggle(){
  sound=!sound
  if(sound)audio.play().catch(()=>{sound=false;audioState();toast('音乐暂时无法播放')})
  else audio.pause()
  audioState()
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    audio.pause()
    if(recapTimer!==undefined || recapFrame!==undefined)scheduleRecap()
  }
  else if(sound)audio.play().catch(()=>{})
})
document.addEventListener('input',e=>{
  if(e.target.id==='search') {
    query=e.target.value
    $('#threads').innerHTML=sidebarRows()
  }
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')hidePanel()
  if(!cover.hidden && !modal.open && e.target===document.body && e.key==='Enter' && !e.repeat) {
    cover.querySelector('[data-act=enter]').click()
    return
  }
  if(!cover.hidden || modal.open || e.target.matches('input') || e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.body.className)return
  const pos='abc'.indexOf(e.key.toLowerCase())
  if(pos!==-1)document.querySelectorAll('.option')[pos]?.click()
})
modal.addEventListener('click',e=>{
  if(e.target!==modal)return
  const r=modal.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
})
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act]')
  if(!b || b.disabled)return
  const id=Number(b.dataset.id)
  switch(b.dataset.act){
    case 'home':home();break
    case 'guide':show('怎么玩',guide($('#player-name')?cleanName($('#player-name').value):playerName(game)));break
    case 'answer':respond(id);break
    case 'skip':finish();break
    case 'thread':switchTo(id);break
    case 'directory':mode=mode==='directory'?'chats':'directory';query='';inbox();$('#threads').scrollTop=0;break
    case 'back-directory':
      modal.close()
      if($('.inbox-toggle').offsetWidth)document.body.classList.add('show-inbox')
      break
    case 'inbox':cancelRecap();document.body.classList.add('show-inbox');break
    case 'hideInbox':hidePanel();break
    case 'recap-day':endDay();break
    case 'advance':if(advance(game))switchTo(game.contact);break
    case 'settings':settings();break
    case 'menu':show('工作台',`${progress()}${journalLinks()}
      <div class="settinglist"><button data-act="bio" data-id="${game.contact}">${team[game.contact].name} 的档案${icon('profile')}</button>
      <button data-act="status">玩法与状态 ${icon('next')}</button><button data-act="settings">游戏设置 ${icon('settings')}</button>
      <button data-act="home">返回封面 ${icon('home')}</button></div>`);break
    case 'speed':store.fast=!store.fast;save();if(store.fast)finish();settings();break
    case 'audio':soundToggle();break
    case 'music':soundToggle();settings();break
    case 'favorite':{
      const pid=game.contact
      store.favorites=star(pid)?store.favorites.filter(i=>i!==pid):[pid,...store.favorites]
      toast(star(pid)?'已星标，在各分组内置顶':'已取消星标')
      save();contactHeader();inbox();break
    }
    case 'close':modal.close();break
    case 'status':info();break
    case 'bio':bio(id);break
    case 'file':readFile(id);break
    case 'linked':review(game,id);break
    case 'review':review();break
    case 'gallery':gallery();break
    case 'result':result(game);break
    case 'archive':result(store.archive[awardKey(id,b.dataset.hero)]);break
    case 'back-result':result(currentReport);break
    case 'share':shareCard();break
    case 'wx-save':await sendCard(true);break
    case 'wx-send':await sendCard(false);break
    case 'native':try{await navigator.share({files:[poster.file]})}catch(error){if(error.name!=='AbortError')toast('请长按图片保存')};break
    case 'restart':show('重新开始？','<p class="intro">重新打卡后将开始新的一局，已解锁的画像会保留。</p><button class="primary" data-act="new">返回封面打卡</button><button class="secondary" data-act="close">取消</button>');break
    case 'new':home(true);break
  }
})
home()
