import { escapeText, nameLimit, nameScale, playerName } from './player.js'
import { portrait, team } from './team.js'
import {heroOf} from './poster.js'
import { icon } from './icons.js'
import { days, rounds, profiles } from './engine.js'

function cast(id, name) {
  const p=team[id]
  return `<div class="cast" style="--tile:${p.color}">
    ${portrait(id,'large')}
    <div class="cast-name"><strong${id===0?` id="badge-name" dir="auto" style="font-size:${nameScale(name)}em"`:''}>${id===0?escapeText(name):p.name}</strong><span>${p.role}</span></div>
  </div>`
}

const spark = className => `<svg class="twinkle ${className}" viewBox="-30 -30 60 60">
  <path d="M0 -27Q2 -3 25 0Q3 3 0 27Q-3 3 -25 0Q-3 -3 0 -27Z" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>
</svg>`

function characterPicker(current) {
  return `<div class="hero-picker" role="radiogroup" aria-label="选择主角">
    ${['female','male'].map(hero=>`<label class="hero-option">
      <input type="radio" name="hero" value="${hero}" ${current===hero?'checked':''}>
      <span class="hero-portrait ${hero}" aria-hidden="true"></span>
      <span>${hero==='male'?'男主角':'女主角'}</span>
    </label>`).join('')}
  </div>`
}

export function titleScreen(game, unlocked, sound, switching) {
  const done=game?.sequence.length || 0
  const complete=done===rounds
  const pending=game && !complete && !switching && (game.player || done>0)
  const resume=pending && game.player
  return `
    <nav class="cover-nav" aria-label="游戏菜单">
      <button data-act="gallery">${icon('trophy',23)}画像图鉴<small>${unlocked} / ${profiles.length}</small></button>
      <button data-act="guide">${icon('book',20)}玩法</button>
      <button data-act="audio" aria-label="${sound?'关闭音乐':'开启音乐'}" aria-pressed="${sound}">${icon(sound?'speaker':'mute',21)}</button>
    </nav>
    <div class="splash">
      <div class="mast">
        <h1 id="game-title" aria-label="HR 模拟器">
          <span class="hr-word">HR</span><span>模拟器</span>
          <img src="assets/mark.svg" alt="">
        </h1>
        <p>这一周，你会怎么回？</p>
      </div>
      <div class="cast-scene" aria-hidden="true">
        <div class="hand">
          ${cast(1)}${cast(8)}${cast(0,resume?playerName(game):'YOU')}
        </div>
        <div class="teaser from-boss">裁员名单定了吗？</div>
        <div class="teaser from-staff">我的 A 怎么变 B 了？</div>
        ${spark('spark-a')}${spark('spark-b')}${spark('spark-c')}${spark('spark-d')}
        <svg class="speed-lines" viewBox="0 0 48 56"><path d="m40 11-22-7m17 22L4 29m33 12L18 51" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/></svg>
      </div>
      <form class="cover-actions" id="check-in" novalidate>
        <div class="punch">
          ${resume?'':`${characterPicker(heroOf(game))}<label class="name-field">
            ${icon('profile',23)}
            <input id="player-name" type="text" placeholder="输入你的名字或昵称" autocomplete="off" enterkeyhint="go"
              aria-label="你的名字或昵称" aria-describedby="name-hint" spellcheck="false" maxlength="128" required>
            <small aria-hidden="true"><span id="letter-count">0</span>/${nameLimit}</small>
          </label>`}
          <button type="submit" class="play-button" data-act="enter">${icon(resume?'play':'clock',24)}${resume?'继续本局':'打卡上班'}</button>
        </div>
        <div id="name-hint" aria-live="polite">
          <div class="name-error" hidden></div>
          ${pending?`<div class="resume-line">${days[game.day]} · 已回复 ${done} / ${rounds}<button type="button" data-act="restart">重新开始</button></div>`:
            complete?`<button type="button" class="last-report" data-act="result">${icon('history',18)}查看上局画像</button>`:
            switching?`<button type="button" class="last-report" data-act="home">返回原来的进度</button>`:
            '<div class="game-length">6 次回复，解锁你的专属 HR 画像</div>'}
        </div>
      </form>
    </div>`
}

export function guide(name) {
  return `<div class="guide-person">${portrait(0)}<div><b>${escapeText(name||"你的工牌")}</b><p>你是上海办公室的 HR。</p></div></div>
    <p class="intro">选一位主角，输入名字或昵称，打卡上班。周一、周三、周五，各有两位同事找你。可以点开附件了解情况。回复后，下一条消息就会送达。已回复的消息可以随时回看。</p>
    <p class="intro">周三和周五的第一条消息会接着上次的事聊。想回看之前的回复，可以在聊天菜单里打开「决策记录」。留意员工信任、高层认可和自己的精力。反复协调双方会越来越累。</p>
    <p class="intro">每天收工时可以查看状态变化。周五收工后，点「查看我的 HR 终局」揭晓画像。共 ${profiles.length} 种画像，其中有 ${profiles.filter(p=>p.hidden).length} 种隐藏画像。</p>
    <p class="intro">两位主角都能解锁全部画像，选择角色不影响判定。分享卡会印上你的名字，建议使用昵称。存档只留在当前浏览器，同一设备上的玩家可以在图鉴里看到之前的名字。</p>
    <button class="primary" data-act="close">知道了</button>`
}
