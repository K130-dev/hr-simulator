import { portrait, team } from './team.js'
import { icon } from './icons.js'
import { days, rounds } from './engine.js'

function cast(id, role) {
  const p=team[id]
  return `<div class="cast" style="--tile:${p.color}">
    ${portrait(id,'large')}
    <div class="cast-name"><strong>${p.name}</strong><span>${role}</span></div>
  </div>`
}

const spark = className => `<svg class="twinkle ${className}" viewBox="-30 -30 60 60">
  <path d="M0 -27Q2 -3 25 0Q3 3 0 27Q-3 3 -25 0Q-3 -3 0 -27Z" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>
</svg>`

export function titleScreen(game, unlocked, sound) {
  const done=game?.sequence.length || 0
  const complete=done===rounds
  const pending=done>0 && !complete
  return `
    <nav class="cover-nav" aria-label="游戏菜单">
      <button data-act="gallery">${icon('trophy',23)}结局图鉴<small>${unlocked} / 9</small></button>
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
          ${cast(1,'CEO')}${cast(8,'Product Manager')}${cast(0,'HRBP')}
        </div>
        <div class="teaser from-boss">裁员名单定了吗？</div>
        <div class="teaser from-staff">我的 A 怎么变 B 了？</div>
        ${spark('spark-a')}${spark('spark-b')}${spark('spark-c')}${spark('spark-d')}
        <svg class="speed-lines" viewBox="0 0 48 56"><path d="m40 11-22-7m17 22L4 29m33 12L18 51" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/></svg>
      </div>
      <div class="cover-actions">
        <button class="play-button" data-act="enter">${icon('play',24)}${complete?'开始新一周':pending?'继续本局':'开始上班'}</button>
        ${pending?`<div class="resume-line">${days[game.day]} · 已回复 ${done} / ${rounds}<button data-act="restart">重新开始</button></div>`:
          complete?`<button class="last-report" data-act="result">${icon('history',18)}查看上局画像</button>`:
          '<div class="game-length">6 次回复，解锁你的 HR 画像</div>'}
      </div>
    </div>`
}

export function guide() {
  return `<div class="guide-person">${portrait(0)}<div><b>Jamie Lin</b><p>你是上海办公室的 HRBP。</p></div></div>
    <p class="intro">周一、周三、周五，各有两位同事找你。先回谁由你决定。点开附件了解情况，再选一句你想回的话。</p>
    <p class="intro">今天回的消息，可能让另一位同事过两天来找你。留意员工信任、高层认可和自己的精力。</p>
    <p class="intro">回复 6 次就能拿到你的 HR 画像。共 9 种结局，其中 3 种隐藏在不同的选择里。</p>
    <button class="primary" data-act="close">知道了</button>`
}
