import { priorities, hints, profiles, two, newGame, eventAt, decisions, evaluate, rounds } from './engine.js'
import { icon } from './icons.js'
import { makePoster } from './poster.js'

const $ = selector => document.querySelector(selector)
const root = $('#game')
const modal = $('#dialog')
const top = $('#top')
// Older embedded browsers may implement <dialog> without the modal methods.
if (!modal.showModal) {
  modal.showModal = () => {
    modal.open = true
    modal.setAttribute('open', '')
    document.body.classList.add('dialog-open')
  }
  modal.close = () => {
    modal.open = false
    modal.removeAttribute('open')
    document.body.classList.remove('dialog-open')
    modal.dispatchEvent(new Event('close'))
  }
}
const key = 'hr-simulator:v1'
const music = new Audio()
music.loop = true
music.preload = 'none'
music.src = 'assets/office.mp3'
let sound = false
let poster, generation = 0
let page = 'home', current, toastTimer, returnFocus
let state = { unlocked: {}, recent: [], active: null }
try {
  const saved = JSON.parse(localStorage.getItem(key))
  if (saved?.unlocked && Array.isArray(saved.recent)) state = saved
} catch { /* In a private webview, keep playing in memory. */ }

function save() {
  try { localStorage.setItem(key, JSON.stringify(state)) }
  catch { toast('当前浏览器仅在本页保留进度') }
}

function toast(message) {
  clearTimeout(toastTimer)
  const messageBox = $('#toast')
  if (modal.open) modal.append(messageBox)
  messageBox.textContent = message
  $('#toast').classList.add('visible')
  toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 2700)
}

function soundButton() {
  const button = $('#audio')
  button.innerHTML = icon(sound ? 'audio' : 'muted', 19)
  button.setAttribute('aria-pressed', sound)
  button.setAttribute('aria-label', sound ? '关闭音乐' : '开启音乐')
  button.title = button.getAttribute('aria-label')
}

async function playMusic() {
  try { await music.play() }
  catch {
    if (!sound || document.hidden) return
    sound = false
    soundButton()
    toast('音乐加载失败，可再次点击开启')
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) music.pause()
  else if (sound) playMusic()
})

function header() {
  top.innerHTML = `
    ${page === 'home'
      ? '<div class="brand"><img width="40" height="40" src="assets/mark.svg" alt="">HR SIMULATOR</div>'
      : `<button data-act="home" class="back">${icon('home')} ${page === 'play' ? '退出模拟' : '返回首页'}</button>`}
    <nav>
      <button data-act="gallery" class="glass gallery-trigger">${icon('book',19)}结局图鉴</button>
      <button id="audio" class="glass circle" data-act="sound"></button>
    </nav>`
  soundButton()
}

function switchPage(next, content) {
  if (modal.open) modal.close()
  page = next
  document.body.dataset.page = next
  header()
  root.innerHTML = content
  window.scrollTo(0, 0)
  root.focus({ preventScroll:true })
}

function home() {
  generation++
  poster = null
  current = null
  switchPage('home', `
    <section class="intro">
      <div class="heading">
        <div class="eyebrow"><i></i>年终派对特别版</div>
        <h1><span>HR</span> 模拟器</h1>
        <p>在公司与员工之间，你会如何抉择？</p>
      </div>
      <div class="launch">
        <div class="meta">
          <span>${icon('timer')}约 2 分钟</span>
          <span>${icon('layers')}6 次决策</span>
          <span>${icon('gem')}9 种结局</span>
        </div>
        <div class="actions">
          <button class="primary begin" data-act="start">${icon('play',21)}${state.active ? '继续模拟' : '开始模拟'} </button>
          <button class="text-button help" data-act="help">${icon('help',19)} 玩法说明</button>
        </div>
      </div>
    </section>`)
}

function start() {
  if (!state.active) {
    const game = newGame(state.recent)
    state.active = game
    state.recent = [...state.recent.slice(-1), { arcs:game.arcs, singles:game.singles }]
    save()
  }
  current = state.active
  play()
}

function play() {
  const { answers, pending, orders } = current
  const index = answers.length - Number(!!pending)
  const scene = eventAt(current, index)
  const chosen = scene.options[answers[index]]
  const abcs = orders[index]
  // Move the four photographic quadrants as one sheet to avoid network requests between turns.
  let photo = -1
  for (let n = 0; n <= index; n++) {
    const requested = eventAt(current, n).photo
    photo = photo === requested ? (photo + 1 + n % 3) % 4 : requested
  }
  $('#scenery').dataset.scene = photo
  const follow = scene.follows ? `<span class="follow">${icon('history',15)} 第 ${two(scene.source+1)} 幕后续</span>` : ''
  const content = `
    <article class="case">
      <div class="round">
        <span><b>${two(index+1)}</b> / 06</span>
        <div class="segments">${Array.from({length:rounds},(_, n)=>`<i class="${n <= index ? 'lit' : ''}"></i>`).join('')}</div>
      </div>
      <div class="topic">${scene.topic} ${follow}</div>
      <h2>${scene.title}</h2>
      <p class="prompt">${scene.text}</p>
      ${chosen ? `
        <section class="feedback">
          <div class="picked">${icon('tick',20)}${chosen.label}</div>
          <p>${chosen.effect}</p>
          <button class="primary advance" data-act="advance">${index === rounds - 1 ? '查看我的结局' : '下一幕'} </button>
        </section>`
        : `<div class="options">${abcs.map((order, i) => `
          <button class="option" data-act="choose" data-index="${order}">
            <span>${'ABC'[i]}</span><b>${scene.options[order].label}</b>
          </button>`).join('')}</div>`}
    </article>`
  if (page === 'play' && pending) {
    root.innerHTML = content
    root.focus({preventScroll: true})
    const btn = $('.advance')
    if (btn.getBoundingClientRect().bottom > window.innerHeight) btn.scrollIntoView({block:'end'})
  } else switchPage('play', content)
}

function advance() {
  current.pending = false
  if (current.answers.length === rounds) {
    const { profile } = evaluate(current)
    state.unlocked[profile.id] = current
    state.active = null
    save()
    result(current)
  } else {
    save()
    play()
  }
}

function show(title, content, type = '') {
  if (!modal.open) returnFocus = document.activeElement
  if (modal.contains($('#toast'))) document.body.append($('#toast'))
  modal.className = type
  modal.innerHTML = `
    <div class="dialog-head">
      <h2 id="modal-title">${title}</h2>
      <button data-act="close" class="circle" aria-label="关闭">${icon('close',22)}</button>
    </div>${content}`
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
}
modal.addEventListener('close', () => {
  if (modal.contains($('#toast'))) document.body.append($('#toast'))
  if (returnFocus?.isConnected) returnFocus.focus({preventScroll:true})
})
modal.addEventListener('click', e => {
  if (e.target !== modal) return
  const rect = modal.getBoundingClientRect()
  if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) modal.close()
})

function instructions() {
  show('玩法说明', `
    <div class="instructions">
      <p>年终将至，你是这家公司的 HR。每一幕都要在三种做法中选一种，做出的决定将影响后续剧情。</p>
      <ol>
        <li><strong>六次选择，约两分钟</strong>每局随机抽取职场事件，部分事件会带着上次决定的影响再次出现。</li>
        <li><strong>看见你的决策倾向</strong>组织目标、员工感受、双方共益，没有标准答案。完成后可查看回顾，保存个人画像。</li>
        <li><strong>收集九种结局</strong>包含三个隐藏结局。进度和图鉴保存在当前浏览器，返回首页可继续。</li>
      </ol>
      <small>情景均为虚构，结果仅供交流，不作为专业测评或用工建议。</small>
      <button class="primary" data-act="start">${state.active ? '继续模拟' : '开始模拟'} </button>
    </div>`)
}

function gallery() {
  const count = Object.keys(state.unlocked).length
  show('结局图鉴', `
    <p class="sub">已解锁 ${count} / ${profiles.length} · 每种画像保留最近一局</p>
    <div class="collection">${profiles.map(({id,hidden,name,english}) => {
      const done = !!state.unlocked[id]
      return `<button class="collect ${done?'earned':''}" data-act="archive" data-id="${id}" ${done?'':'disabled'}>
        <span>${hidden?'隐藏':'结局'} ${two(id+1)}</span>
        <b>${done || !hidden ? name : '待揭晓'}</b>
        <small>${done ? english : hidden ? hints[id-6] : '尚未解锁'}</small>
        ${icon(done?'tick':'lock',17)}
      </button>`
    }).join('')}</div>
    <button class="primary wide" data-act="${page === 'play' ? 'close' : 'start'}">${state.active ? '继续模拟' : count ? '再玩一局' : '开始模拟'}</button>`, 'gallery')
}

function review() {
  const rows = decisions(current)
  show('决策回顾', `
    <p class="sub">回看六次选择，以及它们带来的变化。</p>
    <ol class="review">${rows.map((row, i) => `
      <li><span>${priorities[row.choice]}</span><h3>${two(i+1)}　${row.title}</h3>
        <strong>${row.label}</strong><p>${row.effect}</p>
      </li>`).join('')}</ol>`)
}

function result(game) {
  current = game
  const { profile, lean, tally } = evaluate(game)
  switchPage('ending', `
    <section class="result">
      <div class="poster-wrap">
        <div class="poster-slot"><img id="poster" alt="我的 HR 画像 · ${profile.name}"></div>
        <button class="zoom" data-act="save">${icon('save',16)} <span>查看与保存原图</span></button>
      </div>
      <div class="summary">
        <div class="eyebrow"><i></i>${profile.hidden?'隐藏结局':'职业画像'} · ${two(profile.id+1)} / 09</div>
        <h2>${profile.name}</h2>
        <p class="note">${profile.note}</p>
        <div class="analysis">
          <div class="row"><strong>${lean}</strong><button data-act="review">${icon('history',16)}决策回顾</button></div>
          <div class="meter">${tally.map((n, i)=> n ? `<i class="tone-${i}" style="flex:${n}"></i>` : '').join('')}</div>
          <div class="legend">${tally.map((n, i)=> `<span><i class="tone-${i}"></i>${priorities[i]} ${n}</span>`).join('')}</div>
        </div>
        <div class="result-actions">
          <button class="primary" data-act="save">${icon('share')}保存分享卡</button>
          <button class="secondary" data-act="replay">${icon('repeat',18)}${state.active?'继续模拟':'再玩一局'}</button>
        </div>
      </div>
    </section>`)
  createCard()
}

async function createCard() {
  const token = ++generation
  poster = null
  try {
    const data = await makePoster(current)
    if (token !== generation) return
    poster = data
    $('#poster').src = poster.url
    const full = $('#full')
    if (full) {
      full.src = poster.url
      shareTools()
    }
  } catch {
    if (token !== generation) return
    toast('卡片生成失败，请点击保存分享卡重试')
  }
}

function shareTools() {
  const file = poster?.file
  const native = file && navigator.share && navigator.canShare?.({files:[file]})
  const controls = $('#share-tools')
  controls.innerHTML = poster ? `
    <a class="primary" download="${poster.filename}" href="${poster.url}">${icon('save',18)}下载图片</a>
    ${native ? `<button class="secondary" data-act="share">${icon('share',17)}系统分享</button>` : ''}` : '<span>正在生成分享卡…</span>'
}

function openCard() {
  show('保存分享卡', `
    <img id="full" alt="职业画像分享卡" ${poster ? `src="${poster.url}"` : ''}>
    <p class="sub">长按保存图片，再分享到朋友圈</p>
    <div id="share-tools"></div>`, 'share-modal')
  if (!poster) createCard()
  shareTools()
}

document.addEventListener('click', async e => {
  const btn = e.target.closest('[data-act]')
  if (!btn || btn.disabled) return
  switch (btn.dataset.act) {
    case 'start':
    case 'replay': start(); break
    case 'home':
      home()
      if (state.active) toast('已保留本局进度')
      break
    case 'sound':
      sound = !sound
      soundButton()
      if (sound) playMusic()
      else music.pause()
      break
    case 'help': instructions(); break
    case 'gallery': gallery(); break
    case 'archive': result(state.unlocked[btn.dataset.id]); break
    case 'close': modal.close(); break
    case 'review': review(); break
    case 'choose':
      if (current.pending) break
      current.answers.push(Number(btn.dataset.index))
      current.pending = true
      save()
      play()
      break
    case 'advance': if (current.pending) advance(); break
    case 'save': openCard(); break
    case 'share':
      try { await navigator.share({files:[poster.file], title:'我的 HR 画像'}) }
      catch (error) { if (error.name !== 'AbortError') toast('请长按图片保存后分享') }
      break
  }
})
home()
