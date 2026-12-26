import {makePoster,avatar as award,setHeroSheets} from '../src/poster.js'
import {changes} from '../src/engine.js'
setHeroSheets()
const coverage=__COVERAGE__
let hero='female',allDecks=true
import {arcs,singles,team,newGame,evaluate,stats,eventAt,profiles,priorities,two,days,short,byId,code,rule,labels,topic,concern,sideFocus,pct,sample,counts,groups,costInfo,orderEffect,deckCount,pairCount,arcKey,subKey,endKey,branchKey,scenes,lookup,desc,choiceDelta,exampleText,review,mark,avatar,kind,idTag,mini,matrix,metricTable} from './data.mjs'
import {book} from './print.mjs'
const $=s=>document.querySelector(s)
const tabs=['本周推演','主线分支','独立事件','结局判定','抽取与评分','评审笔记']
let tab=location.hash==='#endings'?3:0,game=sample(),swaps=[false,false,false],recent=[game],notes={},noteId='',noteBack=null
let focusChoice, toast, temporary=false
const key='hr.story.notes.13d323f'
try{notes=JSON.parse(localStorage.getItem(key)||'{}')}catch{temporary=true}
const list=(a,f)=>a.map(f).join('')
const esc=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function note(k){return `<button class="nb" data-note="${k}">${notes[k]?'已批注':'写批注'}</button>`}
function heading(t,s,cta=''){return `<div class="heading"><div><h1>${t}</h1><p>${s}</p></div>${cta}</div>`}
function notify(t){
 $('#toast').textContent=t
 $('#toast').hidden=false
 clearTimeout(toast)
 toast=setTimeout(()=>$('#toast').hidden=true,2500)
}
function paintNav(){
 $('#tabs').innerHTML=list(tabs,(t,i)=>`<button data-tab="${i}" aria-current="${tab===i?'page':'false'}">${t}${i===5&&Object.keys(notes).length?' · '+Object.keys(notes).length:''}</button>`)
}
function paint(same=false){
 paintNav()
 $('#content').innerHTML=[week,flow,extras,endings,rules,comments][tab]()
 if(!same){window.scrollTo(0,0);$('#tabs [aria-current=page]').scrollIntoView({block:'nearest',inline:'nearest'})}
}
const credits=i=>`<div class="credit">${idTag('E'+two(i+1))} ${profiles[i].extreme?'极端':profiles[i].hidden?'隐藏':'普通'}</div>`
function slot(i){
 const s=eventAt(game,i),v=game.answers[i],k=lookup(s)
 const parent=s.follows && eventAt(game,s.source)
 return `<article class="event slot${i}"><div class="row"><em>${labels[i]}</em><button class="link" data-info="${k}" data-pos="${i}">查看对话 ↗</button></div>
 <div class="eventface">${avatar(s.who)}<div><b>${s.title}</b><small>${team[s.who].name} · ${k}</small></div></div>
 ${parent?`<button class="previous" data-info="${lookup(parent)}" data-pos="${s.source}">${days[s.source>>1]} · ${team[parent.who].first}　${parent.title} ↗</button>`:''}
 <div class="picker" role="group" aria-label="${s.title}的选择">${list(short,(t,j)=>`<button class="k${j}" aria-pressed="${j===v}" data-pick="${i}-${j}">${j===v?'✓ ':''}${t}</button>`)}</div>
 <p>${s.options[v].label}</p></article>`
}
function week(){
 game.sequence=[0,1,2,3,4,5].map(k=>k^Number(swaps[k>>1]))
 const {profile:p,tally,lean}=evaluate(game),vals=stats(game)
 return `${heading('一周的六次回复','改选周一主线的回复，看看周三谁会来找你。重抽故事会保留六次取向。','<button class="primary" data-shuffle>↻　重抽本周事件</button>')}
 <button class="mobile-result" data-result><span><small>当前画像　</small>${p.name}</span><span>查看结果 ↓</span></button>
 <div class="weekwrap">${list(days,(d,i)=>`<section class="day"><div class="daytop"><b>${d}</b>
 <button data-swap="${i}" title="切换当天的回复顺序">⇅　先回 ${team[eventAt(game,2*i+Number(swaps[i])).who].first}</button></div>${slot(i*2)}${slot(i*2+1)}</section>`)}</div>
 <div class="legend">紫色标记主线一，蓝色标记主线二。开场决定后续回访，其他四次回复不再分支。下方按实际回复顺序计分。</div>
 <div class="outcome" aria-live="polite">
  <section>${credits(p.id)}<h2>${p.name}</h2><p>${rule[p.id]}。</p>
  <div class="row" style="justify-content:flex-start;flex-wrap:wrap">${list(tally,(n,i)=>`<span class="kind k${i}">${short[i]} ${n}</span>`)}</div>
  <strong>${lean}</strong></section>
  <section><h3>本周状态</h3><div class="vals">${list(['员工信任','高层认可','个人精力'],(s,i)=>`<div>${s}<b>${vals[i]}</b></div>`)}</div><p>${p.note}</p></section>
  <section><h3>分享卡评价</h3><blockquote>“${p.quote}”</blockquote><p>${p.lines.join('')}</p><button class="link" data-profile="${p.id}">查看男女主角卡片 ↗</button></section>
 </div>
 <div class="teststrip"><b>试试极端结局</b>${list([9,10,11],i=>`<button data-load="${i}">${profiles[i].name}</button>`)}</div>
 <div class="teststrip"><b>对照每种取向各选两次的三种结局</b>${list([6,7,8],i=>`<button data-load="${i}">${profiles[i].name}</button>`)}${note('WEEK')}</div>
 <p class="footnote">推演专用，不读取或改写玩家的存档。主线开场变化后，回访的回复会换成新情景下相同取向的台词。图中按故事线排版，点每天的“先回”可交换处理顺序。</p>`
}
function flow(){
 return `${heading('8 条主线，24 种回访','对比同一次开场的三种后果。点事件名可以逐字核对回复、反馈和数值。游戏里的 A、B、C 每题都会打乱。')}
 <div class="map"> <div class="maphead"><b>开场</b>${list(priorities,(t,i)=>`<b class="k${i}">先选${t}</b>`)}</div>
 ${list(arcs,(a,i)=>`<div class="maprow"><button data-info="${arcKey(i)}" class="origin">${avatar(a.opening.who)}<span><small>${arcKey(i)} · ${team[a.opening.who].first}</small><b>${a.opening.title}</b></span></button>
 ${list(a.branches,(b,j)=>`<button data-info="${branchKey(i,j)}" class="path"><small>${kind(j)} ${team[b.who].first}</small><b>${b.title}</b></button>`)}</div>`)}
 </div><p class="legend">回访只由这条主线的第一句话决定。同一发件人也可能带来不同问题，例如 Ryan 会谈项目奖的归属，也会谈销冠收到的猎头邮件。</p>`
}
function extras(){
 return `${heading('12 件独立事件','周一和周五各抽一件。没有后续分叉，仍然影响状态、画像和分享卡。点开查看三种处理方式。')}
 <div class="extras">${list(singles,(s,i)=>`<button data-info="${subKey(i)}" class="sidebox"><div class="row">${mini(s.who)}${idTag(subKey(i))}</div><h3>${s.title}</h3><p>${s.situation}</p><div class="sideask">${s.ask}</div></button>`)}</div>`
}
function endings(){
 const values=allDecks?coverage.totals:counts,total=allDecks?coverage.combinations:729
 const format=n=>n.toLocaleString('en-US')
 return `${heading('12 个结局，两位主角各一套卡片','按表格顺序判定，命中即停止。点画像查看分享卡，点「载入推演」试走对应路线。',note('RULE'))}
 <div class="scope" role="group" aria-label="统计范围">
   <button data-scope="all" aria-pressed="${allDecks}">全部开局</button><button data-scope="sample" aria-pressed="${!allDecks}">示例周</button>
 </div>
 <div class="distribution" aria-live="polite">${list(groups(values),([title,n])=>`<div><strong>${title}结局</strong><b>${pct(n,total)}</b><small>${format(n)} 种</small></div>`)}</div>
 <p class="legend">${allDecks?`每种开局等权统计，${format(coverage.decks)} 种开局 × 729 种回复，共 ${format(total)} 条路线。`:'固定「十二个岗位」「AI 接手夜班」「倒挂的工资条」「空白的请假单」，共 729 种回复。'}占比按路线数计算，实际玩家的选择会有差异。</p>
 <div class="endtable">${list(byId,i=>`<section>
 <button data-profile="${i}" class="endname">${award(profiles[i],hero)}<div>${credits(i)}<strong>${profiles[i].name} ↗</strong></div></button>
 <p>${rule[i]}</p><div class="dist"><b>${format(values[i])} 种　${pct(values[i],total)}</b><span><i style="width:${values[i]/total/.15*100}%;background:${i>8?'#ca533b':i>5?'#9166c8':'#388478'}"></i></span></div>
 <button data-load="${i}">载入推演</button></section>`)}</div>
 <p class="legend">每行横条满格为 15%。同一组回复在不同事件中消耗的精力不同，结局占比也会随开局变化。</p>`
}
function rules(){
 return `${heading('随机发生在哪一步？','游戏开局时先定四个题材。玩家之后的回复决定两个回访分支，系统不再为结局掷骰子。',note('RULE'))}
 <section class="paperblock"><h2>先抽两条主线，再配两件独立事件</h2>
 <p>同一浏览器中，开新局会排除最近两次开局用过的题材，即使上局只玩了一半。每题的三个选项分别打乱，续玩保持原顺序。当天两位发件人不同，同一天先回谁都可以。</p>
 <p>在没有历史记录时，第一条从 8 条中等概率抽取。第二条避开第一条及其所有潜在回访人，下面每行是一种第一条主线。✓ 表示可以配对，× 表示会被排除。</p>
 <div class="matrixbox">${matrix()}</div>
 <p><b>${pairCount} 对主线，${deckCount.toLocaleString('en-US')} 种起始搭配。</b>周一独立事件避开主线一的开场人。周五独立事件避开周一独立事件的发件人和主线二的所有潜在回访人。搭配按位置区分，不计回复顺序与按钮排列，出现机会不完全相同。</p></section>
 <section class="paperblock"><h2>个人精力为何会耗尽</h2>
 <p>先看极端结局，再判断两条主线的搭配和六次回复的取向。每局仍然完成六次回复。打开附件本身不改变数值。</p>
 ${metricTable()}
 <p>每次回复后数值限制在 0 至 100。8 个主线开场自带附件，额外消耗 2 精力，组织选项多加 2 认可，员工选项多加 2 信任。每个选项另有 0 至 4 点精力成本。对话详情显示合计变化，尚未考虑上下限。</p>
 <p>${costInfo} 同一天内交换回复顺序，累计协调成本不变。</p>
 <p>每种开局有 ${coverage.minExtreme} 至 ${coverage.maxExtreme} 条路线会触发极端结局，占 ${pct(coverage.minExtreme)} 至 ${pct(coverage.maxExtreme)}。同一取向累计四次，周五结算时必得对应的极端结局。六次回复后先看精力是否归零，再看信任或认可是否低于 60。</p></section>
 <section class="paperblock"><h2>怎样解释立场标签</h2><p>三项各两次显示“多方平衡”。其余情况下，共益并列或单独最高、或组织与员工次数相等，都显示“倾向兼顾双方”。剩下的比较组织和员工次数，显示更多的一方。</p><p>每次加分最多加到 100。交换当天两条消息的处理顺序，示例周的 729 种组合中有 ${orderEffect} 种的最终信任或认可可能变化，画像都保持不变。</p></section>`
}
function comments(){
 return `${heading('评审笔记','汇总你的批注和四个讨论题。建议仅供评审，游戏规则保持原样。','<button class="primary" data-export>导出笔记</button>')}
 <div class="teststrip">${note('ALL')}<span>${temporary?'浏览器不支持存储，请及时导出。':'笔记仅保存在当前浏览器，换设备前请导出。'}</span></div>
 ${list(Object.entries(notes),([id,t])=>`<article class="paperblock saved"><div class="row"><b>${id}　${desc(id)}</b>${note(id)}</div><p>${esc(t)}</p></article>`)}
 ${list(review,([h,t,q],i)=>`<article class="paperblock"><h3>${two(i+1)}　${h}</h3><p>${t}</p><div class="callout">${q}</div></article>`)}`
}
function show(html){
 $('#inside').innerHTML=html
 if(!$('#detail').open)$('#detail').showModal()
 $('#detail').scrollTop=0
}
function info(k,pos){
 const sc=scenes[k],root=k.slice(0,3),isOpening=!!sc.file,arc=arcs[Number(k.slice(1,3))-1]
 const parent=k.includes('-')
 focusChoice={k,pos}
 show(`<div class="row">${mini(sc.who,true)}${idTag(k)}</div><h2>${sc.title}</h2>
 ${parent?`<button class="link" data-info="${root}">← 回到「${arc.opening.title}」</button><p class="prev">前情　${arc.opening.options[Number(k[4])-1].label}</p>`:''}
 <div class="script"><p>${sc.greeting}</p><p class="mine">${sc.ack}</p><p>${sc.situation}</p>
 ${sc.file?`<details><summary>附件　${sc.file.filename}</summary>${list(sc.file.detail.split(';'),t=>`<div>${t}</div>`)}</details>`:''}<p>${sc.ask}</p></div>
 <div class="row"><h3>三种回复与反馈</h3>${note(k)}</div><p class="footnote">数值按信任、认可、精力排列，已含题目与附件成本。${Number.isInteger(pos)?'按本周顺序计入累计协调成本。':'不含本周累计协调成本。'}</p>
 ${list(sc.options,(o,i)=>`<article class="opt k${i}"><div class="row"><strong>${priorities[i]}</strong><small>${(Number.isInteger(pos)?changes({...game,answers:game.answers.map((v,n)=>n===pos?i:v)},pos):choiceDelta(k,i)).map(n=>n>0?'+'+n:n).join(' ／ ')}</small></div><p><b>你　</b>${o.label}</p><p>${team[sc.who].first}　${o.effect}</p>
 <div class="row">${isOpening?`<button class="link" data-info="${branchKey(Number(k.slice(1,3))-1,i)}">回访 → ${arc.branches[i].title}</button>`:'<small>本事件收束</small>'}
 ${Number.isInteger(pos)?`<button data-choose="${pos}-${i}">${game.answers[pos]===i?'当前已选':'改选这句'}</button>`:''}</div></article>`)}
 <p class="footnote">对话中的 Jamie 代表打卡时填写的名字。</p>`)
}
function profile(i){
 const p=profiles[i]
 focusChoice={profile:i}
 show(`${credits(i)}<h2>${p.name}</h2><p>${p.english}</p><div class="callout"><strong>${rule[i]}。</strong> 全部开局占 ${pct(coverage.totals[i],coverage.combinations)}，示例周命中 ${counts[i]} / 729 种组合。若同时满足多项条件，以判定表中先出现的为准。</div>
 <div class="heroSwitch"><button data-hero="female">女主角</button><button data-hero="male">男主角</button><a id="cardSave" hidden>下载示例卡</a></div>
 <img id="cardPreview" alt="${p.name} · 分享卡"><h3>结算页评价</h3><p>${p.note}</p>
 <h3>一条示例路线</h3><p>周一看开场一和独立事件，周三看回访一和开场二，周五看回访二和独立事件。</p>
 <p>${exampleText(i)}</p><div class="row"><button class="primary" data-load="${i}">载入这条路线</button>${note(endKey(i))}</div>`)
 previewCard(i)
}
async function previewCard(i){
 const view=$('#cardPreview'),save=$('#cardSave'),role=hero
 save.hidden=true
 view.removeAttribute('src')
 document.querySelectorAll('[data-hero]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.hero===hero))
 const name=role==='male'?'Alex':'陈小满'
 const data=await makePoster({...sample(i),player:name,hero:role})
 if(view!==$('#cardPreview')||hero!==role)return
 view.src=save.href=data.url
 save.download=name+'-'+data.filename
 save.hidden=false
}
function edit(id){
 noteId=id
 noteBack=$('#detail').open?focusChoice:null
 show(`${idTag(id)}<h2>${desc(id)}</h2><p>记录要改的台词、判断条件或希望追问的问题。</p>
 <textarea aria-label="评审笔记" id="remark" rows="7" placeholder="在这里写下意见"></textarea>
 <div class="row"><button data-save>保存批注</button><small>清空后保存可删除。</small></div>`)
 $('#remark').value=notes[id]||''
 $('#remark').focus()
}
function pick(v){
 const [pos,j]=v.split('-').map(Number)
 game.answers[pos]=j
 $('#detail').close()
 paint(true)
 if(pos===0||pos===3){
  const next=eventAt(game,pos===0?2:4)
  notify((pos===0?'周三':'周五')+'回访　'+team[next.who].first+' · '+next.title)
 }
 $('[data-pick="'+v+'"]').focus({preventScroll:true})
}
function exportNotes(){
 const content=['# HR 模拟器 · 评审笔记','v2.0.0-demo.6',...Object.entries(notes).map(([k,t])=>'## '+k+'　'+desc(k)+'\n\n'+t)]
 if(!Object.keys(notes).length)content.push('尚无批注。')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([content.join('\n\n')],{type:'text/markdown;charset=utf-8'}))
 a.download='HR-评审笔记.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button')
 if(!el)return
 const d=el.dataset
 if('scope'in d){allDecks=d.scope==='all';paint(true);$('[data-scope="'+d.scope+'"]').focus({preventScroll:true})}
 if('tab'in d){tab=+d.tab;paint()}
 if('close'in d)$('#detail').close()
 if('print'in d)window.print()
 if('shuffle'in d){
  const next=newGame(recent)
  recent=[...recent.slice(-1),next]
  game={...next,answers:game.answers.slice(),day:2}
  swaps=[false,false,false];paint(true)
  notify('故事已更新，六次取向不变')
 }
 if('swap'in d){swaps[+d.swap]=!swaps[+d.swap];paint(true);notify(days[+d.swap]+'已改为先回复 '+team[eventAt(game,2*d.swap+Number(swaps[+d.swap])).who].first)}
 if('result'in d)$('.outcome').scrollIntoView({block:'start'})
 if('pick'in d)pick(d.pick)
 if('choose'in d)pick(d.choose)
 if('hero'in d){hero=d.hero;previewCard(focusChoice.profile)}
 if('profile'in d)profile(+d.profile)
 if('info'in d)info(d.info,d.pos===undefined?undefined:+d.pos)
 if('load'in d){
   $('#detail').close()
   game.answers=Array.from(code[+d.load],Number)
   if(evaluate(game).profile.id!==+d.load){game=sample(+d.load);swaps=[false,false,false];recent=[game]}
   tab=0;paint();notify('已载入「'+profiles[+d.load].name+'」')
 }
 if('note'in d)edit(d.note)
 if('save'in d){
  const v=$('#remark').value.trim()
  if(v)notes[noteId]=v;else delete notes[noteId]
  try{localStorage.setItem(key,JSON.stringify(notes))}catch{temporary=true}
  $('#detail').close();paint(true)
  if(noteBack?.k)info(noteBack.k,noteBack.pos)
  else if(noteBack?.profile!==undefined)profile(noteBack.profile)
  notify(temporary?'仅本次打开有效，请导出笔记':'笔记已更新')
 }
 if('export'in d)exportNotes()
})
document.title='HR 模拟器 · 剧情地图与结局判定'
$('#brand').innerHTML=mark+'<b>HR SIMULATOR</b><span>剧情评审</span>'
paint()
$('#paper').innerHTML=book(coverage)
