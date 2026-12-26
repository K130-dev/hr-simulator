import { cleanName, escapeText, letters, nameLimit, nameScale, playerName } from './player.js'
import { titleScreen, guide } from './cover.js'
import { metrics, times, days, priorities, hints, profiles, coordinationCost, rounds, two, newGame, eventAt, decisions, evaluate, stats, changes, answer, advance, live } from './engine.js'
import { team, portrait, sheet } from './team.js'
import { icon } from './icons.js'
import { makePoster, setHeroSheets, avatar, heroOf } from './poster.js'

const $ = q => document.querySelector(q)
document.documentElement.style.setProperty('--sheet', 'url("' + new URL(sheet, document.baseURI).href + '")')
setHeroSheets()
const modal = $('#dialog')
const key='orbit.hr.chat.v2'
const symbols=['heart','approval','energy']
const audio=new Audio()
audio.preload='none'
audio.loop=true
audio.src='assets/office.mp3'
let sound=false, timeout, animation, typing=false, mode='chats', query='', currentReport, poster, token=0
let store={version:4,archive:{},recent:[],favorites:[],fast:false}
try {
  const data=JSON.parse(localStorage.getItem(key))
  if(data?.game && data.archive) {
    store=data
    // Keep already-unlocked titles intact. An unfinished game uses the new scoring.
    if(!store.version) {
      for (const saved of [store.game,...Object.values(store.archive)]) {
        if(saved?.sequence?.length===rounds) saved.legacyAward=true
      }
      store.version=4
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
const unread=()=>live(game).filter(i=>!game.read.includes(i)).length
const lastIndex=()=>game.sequence[game.sequence.length-1]
const delivered=()=>Array.from({length:(game.day+1)*2},(_,i)=>i)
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
  switchTo(game.contact)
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
    ${levels.map((n,i)=>`<span class="stat ${symbols[i]}${i===2&&n<=25?' depleted':''}">${icon(symbols[i],26)}<span class="statbody">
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
    <button data-act="gallery">${icon('trophy',23)}结局图鉴 <small>${count()} / ${profiles.length}</small>${icon('next',17)}</button>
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
function threadRow(pid) {
  const p=team[pid], indexes=threads(pid)
  const i=indexes[indexes.length-1], sc=i!==undefined && eventAt(game,i)
  const pending=!!sc && game.answers[i]===null
  const fresh=pending && !game.read.includes(i)
  const preview=sc?(pending?(fresh?sc.greeting:sc.ask):sc.options[game.answers[i]].effect):p.last
  const time=sc?(Math.floor(i/2)===game.day?times[i]:days[Math.floor(i/2)]):'上周五'
  const chosen=pid===game.contact
  return `<button data-act="thread" data-id="${pid}" class="thread ${chosen?'current':''}" ${chosen?'aria-current="true"':''}>
    ${portrait(pid)}
    <span class="snippet"><span class="line"><strong>${p.name}${star(pid)?icon('star',14):''}</strong><time>${time}</time></span>
    <span class="line"><span class="preview">${escapeText(preview)}</span>
      ${fresh?'<span class="badge">1</span>':pending&&!chosen?'<span class="pending">待回</span>':''}</span></span>
  </button>`
}
function conversationIds() {
  const current=[game.day*2,game.day*2+1]
  const activeIds=current.map(i=>eventAt(game,i).who)
  const older=game.sequence.slice().reverse().map(i=>eventAt(game,i).who)
  const other=[5,9,3,4,2,11,1,7,8,13,10,15]
  const ids=[...new Set([...activeIds,...store.favorites,...older,...other])]
  const listed=ids.slice(0,Math.max(8,new Set([...activeIds,...store.favorites,...older]).size))
  if (!listed.includes(game.contact)) listed.splice(2,0,game.contact)
  return listed
}
function sidebarRows() {
  const input=query.trim().toLowerCase()
  const list = mode==='directory'||input ? team.slice(1).sort((a,b)=>a.name.localeCompare(b.name)).map(p=>p.id) : conversationIds()
  const matches=list.filter(id=>{
    const p=team[id]
    const log=threads(id).map(i=>{
      const sc=eventAt(game,i)
      return [sc.greeting,sc.title,sc.situation,sc.ask,sc.options[game.answers[i]]?.label,sc.options[game.answers[i]]?.effect].join(' ')
    }).join(' ')
    return [p.dept,p.role,p.name,p.last,log].join(' ').toLowerCase().includes(input)
  })
  if (!matches.length) return '<p class="empty">没有找到匹配的会话</p>'
  return matches.map(id=>mode==='directory'?`
    <button class="thread" data-act="bio" data-id="${id}">${portrait(id)}<span class="snippet"><strong>${team[id].name}</strong><span class="preview">${team[id].role}</span></span></button>`:threadRow(id)).join('')
}
function inbox() {
  const directory=mode==='directory', n=unread()
  const previous=$('#threads')?.scrollTop || 0
  $('#inbox').innerHTML=`
    <div class="side-title">
      <h2>${directory?'通讯录':'消息'} ${n&&!directory?`<span class="badge">${n}</span>`:''}</h2>
      <div>${btn('directory',directory?'messages':'people',directory?'返回消息':'通讯录')}${btn('hideInbox','close','关闭消息')}</div>
    </div>
    <label class="searchbox">${icon('search',18)}<input id="search" autocomplete="off" placeholder="${directory?'搜索同事或部门':'搜索联系人或消息'}" type="search"></label>
    <div id="threads">${sidebarRows()}</div>
    <button class="me" data-act="bio" data-id="0">${portrait(0)}<span><strong><bdi>${escapeText(playerName(game))}</bdi><em>我</em></strong><small>HR Business Partner</small></span>${icon('next',19)}</button>`
  $('#search').value=query
  $('#threads').scrollTop=previous
}
function contactHeader() {
  const p=team[game.contact],n=unread()
  $('#contact').innerHTML=`
    <button data-act="inbox" class="mobileonly iconbtn inbox-toggle" aria-label="打开消息">${icon('left',24)}${n?`<span class="badge">${n}</span>`:''}</button>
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
  const history=sc.follows?`<button data-act="linked" data-id="${sc.source}" class="linked">${icon('history',14)}关联对话 · ${sc.follows}</button>`:''
  const group=(stage>=1?bubble(sc.situation):'')+(stage>=2 && sc.file ? fileTile(sc.file,i):'')+(stage>=3?bubble(sc.ask):writing())
  return `<section id="block${i}">
    <div class="timestamp">${days[Math.floor(i/2)]}　${times[i]}</div>
    ${history}
    ${row(who,bubble(escapeText(sc.greeting)))}
    ${row(0,bubble(sc.ack))}
    ${row(who,group)}
    ${pending?'':row(0,bubble(sc.options[choice].label,'sent')) + (typing && latest?row(who,writing()):row(who,bubble(sc.options[choice].effect))+delta(i))}
  </section>`
}

function messages(stage=3,scroll=true) {
  const pid=game.contact
  const indices=threads(pid)
  const html=indices.map(i=>block(i,i===active()?stage:3)).join('')
  $('#conversation').innerHTML=html || `<div class="timestamp">上周五</div>${row(pid,bubble(team[pid].last))}`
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
      <span class="snippet"><strong>${team[sc.who].name} <em>待回复</em></strong><span class="preview">${escapeText(sc.greeting)}</span></span>${icon('arrow')}</button>`
  } else {
    html=game.day<2?`<button data-act="advance" class="primary">${icon('calendar')}进入${days[game.day+1]} · 查看新消息 ${icon('arrow')}</button>`:
    `<button data-act="result" class="primary">${icon('trophy',24)}查看我的 HR 画像</button>`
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
function stopTimers(){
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
  if(game.sequence.length===6) {
    const {profile}=evaluate(game)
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
}

function hidePanel() {
  document.body.classList.remove('show-inbox','show-desk')
}
function show(title,body,kind='') {
  hidePanel()
  modal.className=kind
  modal.innerHTML=`<div class="modal-title"><h2 id="modal-title">${title}</h2>${btn('close','close','关闭')}</div>${body}`
  if(!modal.open) modal.showModal()
  modal.scrollTop=0
}
function bio(id) {
  const p=team[id]
  show(id?'同事档案':'我的工牌',`${card(id)}
    <div class="dept">${p.dept}　·　Shanghai</div>
    ${id?`<button class="primary" data-act="thread" data-id="${id}">${icon('messages')}查看会话</button>`:journalLinks()}`, 'identity-modal')
}
function info() {
  show('本周状态',`<div class="intro">${escapeText(playerName(game))}，你是上海办公室的 HRBP。周一、周三、周五，每天有两段对话等你回复，先回谁由你决定。</div>
    ${metrics.map((s,i)=>`<div class="info-row">${icon(symbols[i],26)}<div><b>${s}　${stats(game)[i]}</b>
      <p>${['同事是否相信你会听取他们的意见。','管理层是否信任你推进业务的能力。','同时照顾双方更费精力。第 4、5、6 次选共益时，额外消耗 3、6、9 点精力。'][i]}</p></div></div>`).join('')}
    <p class="intro">信任或认可过低、精力耗尽，都可能带来极端结局。故事与角色均属虚构。</p>
    ${progress()}${journalLinks()}`)
}
function settings() {
  show('游戏设置',`<div class="settinglist">
    <button data-act="music">背景音乐 <span>${sound?'已开启':'已关闭'}</span></button>
    <button data-act="speed">消息速度 <span>${store.fast?'立即显示':'模拟打字'}</span></button>
    <button data-act="status">玩法与状态 ${icon('next')}</button>
    <button data-act="home">返回封面 ${icon('home')}</button>
    <button data-act="restart">重新开始 ${icon('repeat')}</button></div>
    <p class="muted">进度与结局只保存在当前浏览器。键盘 A / B / C 可快捷回复。</p>`)
}
function gallery() {
  show('结局图鉴',`<div class="muted">已解锁 ${count()} / ${profiles.length}　·　两位主角分别保留最近一张卡</div>
    <div class="collection">${profiles.map(p=>{
      const records=['female','male'].map(hero=>store.archive[awardKey(p.id,hero)]).filter(Boolean)
      const label=p.extreme?'极端结局':p.hidden?'隐藏结局':p.name
      if(!records.length)return `<button disabled><b>${two(p.id+1)}</b><span>${label}<small>${p.hidden?hints[p.id-6]:'尚未解锁'}</small></span>${icon('lock',20)}</button>`
      return records.map(record=>`<button class="earned${p.extreme?' rare':''}" data-act="archive" data-id="${p.id}" data-hero="${heroOf(record)}"><b>${two(p.id+1)}</b>
        ${avatar(p,heroOf(record))}
        <span>${p.name}<small>${escapeText(playerName(record))} · ${heroOf(record)==='male'?'男主角':'女主角'}</small></span>
        ${icon('trophy',20)}</button>`).join('')
    }).join('')}</div>`, 'gallery')
}
function review(target=game, only=null) {
  const history=decisions(target).filter(row=>only===null||row.index===only)
  show(only===null?'决策记录':'关联对话',history.length?`<div class="recap">${history.map(row=>
    `<article>${portrait(row.who)}<div><strong>${team[row.who].name} · ${row.title}</strong>
      <p>${row.label}</p><small>${priorities[row.choice]}　·　${days[Math.floor(row.index/2)]}</small>
      <p class="response">${row.effect}</p></div></article>`).join('')}</div>`:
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
  const title=p.extreme?`${owner} 的极端结局`:p.hidden?`${owner} 解锁了隐藏结局！`:`${owner} 的 HR 画像`
  show(title,`<div class="report${p.extreme?' severe':''}">
    <div class="poster-slot"><img id="poster" alt="${owner} 的职业画像卡 · ${p.name}。${p.quote}${p.lines.join('')}"></div>
    <div class="report-body"><div class="lean">${lean}</div><h2>${p.name}</h2>
    <p>${p.note}</p>
    <button class="primary" data-act="share">${icon('share',19)}保存分享卡</button>
    <button class="secondary" data-act="${game.sequence.length===6?'new':'close'}">${game.sequence.length===6?'再玩一局':cover.hidden?'继续本局':'返回封面'}</button></div></div>`, 'result')
  preparePoster()
}
async function preparePoster() {
  const check=++token
  poster=null
  try {
    const data=await makePoster(currentReport)
    if(check!==token || !$('#poster'))return
    poster=data
    $('#poster').src=poster.url
    if($('#download'))shareCard()
  } catch { if($('#poster')) $('#poster').alt='请点保存分享卡重试' }
}
function shareCard() {
  const canShare=poster?.file && navigator.share && navigator.canShare?.({files:[poster.file]})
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
  if(document.hidden)audio.pause()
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
    case 'inbox':document.body.classList.add('show-inbox');break
    case 'hideInbox':hidePanel();break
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
      toast(star(pid)?'已星标，置于待办会话之后':'已取消星标')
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
    case 'native':try{await navigator.share({files:[poster.file]})}catch(error){if(error.name!=='AbortError')toast('请长按图片保存')};break
    case 'restart':show('重新开始？','<p class="intro">重新打卡后将开始新的一局，已解锁的结局会保留。</p><button class="primary" data-act="new">返回封面打卡</button><button class="secondary" data-act="close">取消</button>');break
    case 'new':home(true);break
  }
})
home()
