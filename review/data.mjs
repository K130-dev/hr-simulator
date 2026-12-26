import {arcs,singles} from '../src/stories.js'
import {team} from '../src/team.js'
import {newGame, evaluate, stats, start, baseChanges, extraEffort, redLine, eventAt, changes, decisions, profiles, priorities, two, days} from '../src/engine.js'
export {arcs,singles,team,newGame,evaluate,stats,eventAt,changes,decisions,profiles,priorities,two,days}
export const short=['组织','员工','共益']
export const byId=[11,9,10,6,7,8,5,0,1,2,3,4]
export const code=['000112','111022','201221','102020','221210','000111','102120','021012','201210','000000','111111','222222']
const focusRule=label=>label+'恰好 3 次，主线开场和回访都曾选过'
export const rule=[
 ...short.map(focusRule),'组织次数多于员工','员工次数多于组织','组织与员工次数相同',
 '两次开场都选员工，回访选过共益，本周也选过组织',
 '两次开场都选组织，回访选过员工，本周也选过共益',
 '三种取向各 2 次，开场、回访、独立事件中至少一组两次取向相同',
 `员工信任低于 ${redLine}`,`高层认可低于 ${redLine}`,'个人精力降至 0'
]
export const costInfo=`第 3 至 6 次共益分别多消耗 ${extraEffort.slice(2).join('、')} 点精力。四次共益必在周五结算时触发燃尽。少数高消耗事件中，三次共益加三次员工也会耗尽精力。`
export function groups(values) {
 const sum=check=>profiles.filter(check).reduce((n,p)=>n+values[p.id],0)
 return [['普通',sum(p=>!p.extreme && !p.hidden)],['隐藏',sum(p=>p.hidden)],['极端',sum(p=>p.extreme)]]
}
export const labels=['主线一','独立事件','回访一','主线二','回访二','独立事件']
export const topic=['组织裁撤','奖金分配','AI 与用工','绩效申诉','招聘冻结','加班管理','人才保留','员工关系']
export const concern=[
 '转岗窗口有十份简历，最终只有两个空缺。落选的同事会得到什么？',
 '销售和交付都出了力。若从个人奖里分一部分，谁来征得当事人的同意？',
 '简单问题交给 AI 后，剩下的工单更难。还应沿用原来的绩效指标吗？',
 '主管提前承诺了评级。玩家能否同时看到员工的申诉权和评委的保密责任？',
 '公司冻结招聘时，候选人已经离职。协商补偿、兑现录用、转去别组各要谁点头？',
 '把值班改成自愿报名后，为什么还是原来那几个人举手？',
 'Maggie 需要的是照护时间。把工作交给第二联系人时，提成和工作量有没有一起调整？',
 '匿名举报启动调查后，哪些信息可以转交，哪些线索可能意外暴露身份？'
]
export const sideFocus=['薪酬倒挂与带教价值','休假隐私与交接','返岗与通勤','非工作时间的边界','年会预算与投票','产假期间的晋升','跨团队的荣誉归属','稀缺培训的公平性','远程监控与隐私','合并后的指挥权','离职反馈与匿名','试用期与自愿表演']
export const pct=(n,total=729)=>(100*n/total).toFixed(2)+'%'
export const sample=(preset=7)=>({...newGame([],()=>.999),answers:Array.from(code[preset],Number),sequence:[0,1,2,3,4,5],day:2})
export const counts=profiles.map(()=>0)
export const leanCounts=profiles.map(()=>({}))
export const examples=sample()
let orderEffect=0
for(let i=0;i<729;i++){
 const answers=Array.from(i.toString(3).padStart(6,'0'),Number)
 const g={...examples,answers}
 const {profile:p,lean}=evaluate(g)
 counts[p.id]++
 const t=leanCounts[p.id];t[lean]=(t[lean]||0)+1
 const set=new Set()
 for(let o=0;o<8;o++){
   g.sequence=[0,1,2,3,4,5].map(k=>k^((o>>(k>>1))&1))
   const [a,b]=stats(g)
   set.add([a,b].join('-'))
 }
 if(set.size>1)orderEffect++
}
export {orderEffect}
export const combinations=arcs.map((a,i)=>arcs.map((b,j)=>{
 if(i===j||a.branches.some(u=>u.who===b.opening.who))return 0
 let n=0
 for(const x of singles)for(const y of singles)if(x.who!==a.opening.who&&x.who!==y.who&&!b.branches.some(v=>v.who===y.who))n++
 return n
}))
export const deckCount=combinations.flat().reduce((n,i)=>n+i,0)
export const pairCount=combinations.flat().filter(Boolean).length
export const arcKey=i=>'M'+two(i+1)
export const subKey=i=>'S'+two(i+1)
export const endKey=i=>'E'+two(i+1)
export const branchKey=(i,j)=>arcKey(i)+'-'+(j+1)
export const scenes={}
arcs.forEach((a,i)=>{
 scenes[arcKey(i)]=a.opening
 a.branches.forEach((s,j)=>scenes[branchKey(i,j)]=s)
})
singles.forEach((x,i)=>scenes[subKey(i)]=x)
export const keys=new Map(Object.keys(scenes).map(k=>[scenes[k].title,k]))
export const lookup=s=>keys.get(s.title)
export function desc(id){
 return scenes[id]?.title || profiles.find(p=>endKey(p.id)===id)?.name || ({RULE:'抽取与判定规则',WEEK:'一周推演',ALL:'整体评审'})[id]
}
export const choiceDelta=(key,j)=>{
 const isSide=key.startsWith('S')
 const i=Number(key.slice(1,3))-1
 const pos=isSide?1:key.length>3?2:0
 const ng={...examples,arcs:[i,0],singles:[i,0],answers:[Number(key[4]||1)-1,0,0,0,0,0]}
 ng.answers[pos]=j
 return changes(ng,pos)
}
export const exampleText=i=>[0,1,2].map(d=>code[i].slice(d*2,d*2+2).split('').map(n=>short[n]).join('、')).join(' / ')
export const review=[
 ['玩家能找到下一条消息吗？','消息列表只收本周真实来信。待回复排在上面，已回复的会话可以回看，通讯录保留全员档案。','先点开两条消息再回复其中一条，另一条还有明确的待回复提示吗？'],
 ['换人回访时，能想起前因吗？','周三和周五的回访会固定显示原事件、前一位同事和玩家当时的原话。点开可查看最初的问题和反馈。','从 Ethan 的裁岗决定走到 George 的离职日期，玩家还需要补充哪些前情？'],
 ['极端结局的代价是否清楚？','信任或认可低于 60 分时会标红，精力归零会触发「职场燃尽」。六次回复完成后才结算。','回看自己的决策时，能找到哪次回复让局面发生变化吗？'],
 ['两件独立事件可能提到同一位同事','S01 里 Ivy 来谈工资倒挂，S06 里 Grace 提到 Ivy 正在休产假。两件事可以在同一周出现。','同一位 Ivy 在休假时也可能咨询薪资。是否补一句背景，或改用不同名字？']
]
export const mark='<img class="mark" src="assets/mark.svg" alt="">'
export const avatar=id=>`<span aria-hidden="true" class="face" style="--bg:${team[id].color};--x:${id%4};--y:${Math.floor(id/4)}"></span>`
export const kind=i=>`<span class="kind k${i}">${short[i]}</span>`
export const idTag=key=>`<span class="idtag">${key}</span>`
export const mini=(i,role=false)=>`<span class="person">${avatar(i)}<span><b>${role?team[i].name:team[i].first}</b>${role?`<small>${team[i].role}</small>`:''}</span></span>`
export const qr=s=>s.replaceAll('Jamie','你').replaceAll('早啊 你','早啊')
export function matrix(css=''){
 return `<table class="matrix ${css}"><thead><tr><th>第一条 ↓　第二条 →</th>${arcs.map((_,i)=>`<th>${arcKey(i)}</th>`).join('')}<th>可选</th></tr></thead><tbody>${combinations.map((row,i)=>`<tr><th>${arcKey(i)}<span>　${arcs[i].opening.title}</span></th>${row.map(n=>`<td class="${n?'yes':'no'}">${n?'✓':'×'}</td>`).join('')}<th>${row.filter(Boolean).length}</th></tr>`).join('')}</tbody></table>`
}


const list=(a,f)=>a.map(f).join('')
export function metricTable(){
 const cells=values=>list(values,x=>`<td>${x}</td>`)
 return `<table class="mt"><thead><tr><th>基础变化</th><th>员工信任</th><th>高层认可</th><th>个人精力</th></tr></thead>
 <tbody><tr><th>初始值</th>${cells(start)}</tr>${list(baseChanges,(row,i)=>`<tr><th>${kind(i)}</th>${cells(row.map(n=>n>0?'+'+n:n))}</tr>`)}</tbody></table>`
}
