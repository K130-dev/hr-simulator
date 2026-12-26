import {arcs,singles} from '../src/stories.js'
import {team} from '../src/team.js'
import {newGame, evaluate, stats,  eventAt, changes, decisions, profiles, priorities, two, days} from '../src/engine.js'
export {arcs,singles,team,newGame,evaluate,stats,eventAt,changes,decisions,profiles,priorities,two,days}
export const short=['组织','员工','共益']
export const byId=[11,9,10,6,7,8,0,1,2,3,4,5]
export const code=['000001','111110','222220','000112','110102','000111','102120','021012','012012','000000','111111','222222']
export const rule=[
 '组织目标至少 4 次','员工感受至少 4 次','双方共益至少 4 次',
 '均未到 4 次，组织次数多于员工','均未到 4 次，员工次数多于组织',
 '组织与员工各 3 次、共益 0 次',
 '两条主线都先选员工，回访都选共益','两条主线都先选组织，回访都选员工',
 '三种取向各 2 次，未命中 E07 或 E08',
 '员工信任低于 40','高层认可低于 45','个人精力降至 0'
]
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
export const pct=n=>(100*n/729).toFixed(2)+'%'
export const sample=(preset=7)=>({...newGame([],()=>.999),answers:Array.from(code[preset],Number),sequence:[0,1,2,3,4,5],day:2})
export const counts=profiles.map(()=>0)
export const equal=profiles.map(()=>0)
export const leanCounts=profiles.map(()=>({}))
export const examples=sample()
let orderEffect=0, fallback=0
for(let i=0;i<729;i++){
 const answers=Array.from(i.toString(3).padStart(6,'0'),Number)
 const g={...examples,answers}
 const {profile:p,tally,lean}=evaluate(g)
 counts[p.id]++
 if(tally.every(n=>n===2))equal[p.id]++
 const t=leanCounts[p.id];t[lean]=(t[lean]||0)+1
 const set=new Set()
 for(let o=0;o<8;o++){
   g.sequence=[0,1,2,3,4,5].map(k=>k^((o>>(k>>1))&1))
   const [a,b]=stats(g)
   set.add([a,b].join('-'))
   if(a<=78&&b<=78)fallback++
 }
 if(set.size>1)orderEffect++
}
export {orderEffect,fallback}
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
 ['两条线索决定后续','周一和周三各有一个开场，能改变下一次的来信。两次回访和两次独立事件到此收束，仍计入画像。','如果希望周五有更强的收尾，可以让主线一的当事人再发一句近况。'],
 ['极端结局的代价是否清楚？','第 4 次选择共益开始，玩家能看见额外协调成本，精力归零会触发「职场燃尽」。','精力接近耗尽时，除了状态条变红，是否还需要同事提醒一句？'],
 ['同样的画像可以有不同立场','组织 2、员工 1、共益 3 会得到「变革推动者」，立场却是「倾向兼顾双方」。两处使用不同判定。','结算时可解释为“你通常兼顾双方，必须二选一时偏向业务”，帮助玩家理解两种标签。'],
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
 return '<table class="mt"><thead><tr><th>基础变化</th><th>员工信任</th><th>高层认可</th><th>个人精力</th></tr></thead><tbody><tr><th>初始值</th><td>64</td><td>65</td><td>86</td></tr>'+list([['−5','+9','−3'],['+10','−4','−7'],['+5','+4','−11']],(r,i)=>`<tr><th>${kind(i)}</th>${list(r,x=>`<td>${x}</td>`)}</tr>`)+'</tbody></table>'
}
