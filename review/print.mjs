import {avatar as face} from '../src/poster.js'
import {arcs,singles,team,evaluate,stats,eventAt,profiles,priorities,two,days,short,byId,code,rule,labels,topic,concern,sideFocus,pct,sample,counts,groups,costInfo,leanCounts,orderEffect,deckCount,pairCount,arcKey,subKey,endKey,branchKey,lookup,choiceDelta,exampleText,review,mark,avatar,kind,idTag,mini,matrix,metricTable} from './data.mjs'
const list=(a,f)=>a.map(f).join('')
const link=(n,name)=>`<a href="#p${n}">${name}</a>`
const subtitle=t=>`<div class="sub">${t}</div>`
const chapter=(t,q='')=>`<div class="ch"><h3>${t}</h3><small>${q}</small></div>`
const page=(n,label,title,body,cls='')=>`<article id="p${n}" class="page ${cls}"><div class="ph">${mark}<b>HR SIMULATOR</b><span>剧情评审　/　${label}</span><small>v2.0.0-demo.6</small></div>
 <h1>${title}</h1>${body}
 <div class="pf"><span>${link(1,'总览')}　　 ${link(2,'事件索引')}　　 ${link(4,'结局判定')}　　 ${link(5,'评审问题')}</span><span><b>${two(n)} / 20</b></span></div></article>`
const first=(x)=>team[x.who].first
const sampleGame=sample()
function sampleAt(i){
 const s=eventAt(sampleGame,i),j=sampleGame.answers[i]
 return `<div class="exslot n${i}"><div>${avatar(s.who)}<div><small>${labels[i]} · ${first(s)}</small><b>${s.title}</b></div></div><p>${kind(j)} ${s.options[j].label}</p></div>`
}
function overview(){
 return page(1,'总览','六次回复，哪两次会改变剧情？',`
 <p class="intro">每局抽两条主线、两件独立事件。<b>周一和周三的主线开场</b>决定下次谁会来、会问什么。两次回访和两件独立事件在当次结束。六次决定都会影响最终的 HR 画像。</p>
 ${chapter('以「逆风撑伞人」的一周为例','紫色为主线一　蓝色为主线二　灰色为独立事件')}
 <div class="exweek">${list(days,(d,i)=>`<div><strong>${d}</strong>${sampleAt(i===2?5:i*2)}${sampleAt(i===2?4:i*2+1)}</div>`)}</div>
 <div class="resultbox"><div>${idTag('E08')}　隐藏结局<h2>逆风撑伞人</h2><b>组织 2　员工 2　共益 2</b></div><div>两条主线都先顾组织，回访时又都选了员工。这张卡给出的评价是<strong>“${profiles[7].quote}”</strong></div></div>
 ${chapter('次数完全一样，结局可以不同','以下每一行的三种取向都各出现两次')}
 <table class="contrast"><thead><tr><th>主线一　开场 → 回访</th><th>主线二　开场 → 回访</th><th>两件独立事件</th><th>优先命中的画像</th></tr></thead><tbody>
 ${list([6,7,8],i=>`<tr>${list([[0,2],[3,4],[1,5]],([a,b])=>`<td>${kind(code[i][a])} ${a===1?'＋':'→'} ${kind(code[i][b])}</td>`)}<th>${link(i===8?20:19,endKey(i)+'　'+profiles[i].name)}</th></tr>`)}</tbody></table>
 <p class="smallprint">E07、E08 只需一次回访转向，全周三种取向都要用到。E09 要求各选两次，且开场、回访或独立事件中有一组取向相同。</p>
 ${chapter('评审路线','点击页码或标题可跳转')}
 <div class="toc">${list([[2,'查看 44 个事件','8 个开场、24 个回访、12 件独立事件'],[3,'核对抽取与评分','哪些主线能在同一周出现？'],[4,'复核 12 个结局','逐一计算全部 729 种取向组合'],[5,'讨论四个问题','待办、前情、代价、人物衔接'],[6,'逐句看剧本','第 6–17 页，含 132 组回复与反馈'],[18,'看玩家拿到的画像','第 18–20 页，个人解读与分享寄语']],([n,t,r])=>link(n,`<b>${two(n)}</b><span>${t}<small>${r}</small></span>`))}</div>`,'cover')
}
function overviewMap(){
 return page(2,'事件索引','一条主线有三种后续',`${subtitle('从左到右读。第一列是开场发件人和事件，后面三列按第一次回复的取向列出回访。点开场可跳到对应剧本。')}
 <div class="pmap"><div class="prhead"><b>主线开场</b>${list(priorities,(t,j)=>`<b class="k${j}">先选${t}</b>`)}</div>
 ${list(arcs,(a,i)=>`<div class="prline">${link(i+6,avatar(a.opening.who)+`<span><small>${arcKey(i)} · ${first(a.opening)}</small><b>${a.opening.title}</b></span>`)}${list(a.branches,(s,j)=>link(i+6,`<span><small>${branchKey(i,j)} · ${first(s)}</small><b>${s.title}</b></span>`))}</div>`)}</div>
 ${chapter('12 件独立事件','周一、周五各一件。点击事件可跳转。')}
 <div class="indexgrid">${list(singles,(s,i)=>link(14+Math.floor(i/3),`${avatar(s.who)}<span><b>${subKey(i)}　${s.title}</b><small>${first(s)} · ${sideFocus[i]}</small></span>`))}</div>
 <p class="smallprint">M 为主线，后缀 1、2、3 依次表示开场选了组织、员工、共益。S 为独立事件，E 为结局。这些编号用于评审。游戏中的 A、B、C 会打乱，不能按字母推断取向。</p>`)
}
function drawRules(){
 return page(3,'机制','开局抽什么，回复又改变什么？',`
 <div class="drawsteps">${list([['抽主线一','从 8 条中随机选一条。'],['配主线二','不能重复，开场人也不能是主线一的潜在回访人。'],['配周一独立事件','避开主线一的开场人。'],['配周五独立事件','避开周一独立事件发件人及主线二的全部潜在回访人。']],([t,s],i)=>`<div><b>${i+1}　${t}</b>${s}</div>`)}</div>
 <p>每次新开局，先从两类候选池中排除同一浏览器最近两次开局用过的题材，包括中途退出的局。六题分别打乱按钮顺序，续玩时保留原排序。同一天的两位发件人一定不同。</p>
 ${chapter('首局可抽到的主线搭配','✓ 可配对　 × 已排除　｜　行是第一条，列是第二条')}
 ${matrix()}
 <p class="after">首局从 8 × 7 种主线顺序中排除 6 对发件人冲突，剩 <b>${pairCount} 对</b>。每对再逐一检查两件独立事件，合计 <b>${deckCount.toLocaleString('en-US')} 种</b>开局搭配。按位置区分，不计回复、答题先后或按钮排列。各搭配并非等概率。</p>
 ${chapter('状态分怎样触发极端结局','三项状态每次更新后都限制在 0 至 100')}
 ${metricTable()}
 <p class="after">8 个主线开场都带附件。这些回复额外扣 2 点精力，选组织再加 2 点认可，选员工再加 2 点信任。只要是该题就生效，与点没点附件无关。每句选项另扣 0 至 4 点精力。</p>
 <p class="after">同一天谁先回由玩家决定。由于有数值上限，示例周的 729 种取向组合里有 ${orderEffect} 种可能因处理顺序改变最终的信任或认可。画像和立场不受先后影响，个人精力降到 0 也能完成本周。</p>
 <div class="promptbox">${costInfo}</div>`,'mechanics')
}
function endings({totals,combinations,minExtreme,maxExtreme}){
 return page(4,'结局判定','先看极端状态，再看主线和取向',`
 ${subtitle('从上往下匹配，命中即停止。表中 5,311 种开局等权，每组 729 条路线，横条满格为 15%。')}
 <div class="ptotal"><b>${combinations.toLocaleString('en-US')} <small>条路线</small></b>${list(groups(totals),([title,n])=>`<span>${title}　${pct(n,combinations)}</span>`)}</div>
 <div class="pends"><div class="pendhead"><b>判定顺序 / 画像</b><b>在前面都未命中时</b><b>组合数与占比</b></div>
 ${list(byId,(i,j)=>`<div class="pendline ${i>5?'special':''}">${link(i>7?20:i>3?19:18,`<small>${two(j+1)}　${i>8?'极端':i>5?'隐藏':'普通'} · ${endKey(i)}</small><b>${profiles[i].name}</b>`)}<span>${rule[i]}</span><div class="dist"><b>${totals[i].toLocaleString('en-US')}　${pct(totals[i],combinations)}</b><span><i style="width:${totals[i]/combinations/.15*100}%;background:${i>8?'#ca533b':i>5?'#9166c8':'#388478'}"></i></span></div></div>`)}</div>
 <p class="smallprint">每题有三个取向，六次回复共有 729 种组合。占比反映路线分布，实际结果取决于玩家偏好和开局抽取。</p>
 ${chapter('换一组开局，极端结局有多难？')}
 <p>每组开局有 ${minExtreme} 至 ${maxExtreme} 种组合触发极端结局，占 ${pct(minExtreme)} 至 ${pct(maxExtreme)}。同一取向累计四次，周五结算时必得对应的极端结局。</p>
 <p class="smallprint">三种取向各选两次有 90 种组合，其中 42 种触发隐藏结局，其余 48 种得到「共识搭建者」。</p>`,'pEnd')
}
function questions(){
 return page(5,'讨论稿','四个值得一起评审的问题',`
 ${subtitle('每条先写当前版本的行为，彩色区域是可讨论的方向。这里的建议没有改动游戏。')}
 ${list(review,([t,s,q],i)=>`<div class="rq"><div><b>${two(i+1)}</b><h3>${t}</h3></div><p>${s}</p><div class="promptbox">${q}</div></div>`)}
 ${chapter('判定补充','站在哪一边，和得到什么称号，是两个问题')}
 <p>组织、员工、共益各两次时，立场为「多方平衡」。其余组合中，共益次数最高（含并列），或者组织和员工次数相同，显示「倾向兼顾双方」。其他组合取组织和员工中次数较多的一方。</p>
 <p class="after">示例周「变革推动者」有 ${counts[3]} 种路线，其中 ${leanCounts[3]['倾向组织目标']} 种显示「倾向组织目标」，${leanCounts[3]['倾向兼顾双方']} 种显示「倾向兼顾双方」。</p>
 <div class="source">核对版本　v2.0.0-demo.6<br>题库与角色　src/stories.js、src/team.js　　抽取、评分及画像　src/engine.js<br>最近两局、结算寄语与分享卡　src/app.js、src/poster.js</div>`,'qpage')
}

const conv=s=>`<div class="talk"><div class="salute"><b>${first(s)}</b>　${s.greeting}　 <b>你</b>　${s.ack}</div><div>${s.situation}${s.ask}</div></div>`
const replies=s=>`<div class="replies">${list(s.options,(o,j)=>`<div class="reply">${kind(j)}<span>${o.label}</span><span>${o.effect}</span></div>`)}</div>`
function story(a,i){
 const s=a.opening
 return page(i+6,`主线剧本　/　${topic[i]}`,`${idTag(arcKey(i))} ${s.title} <span class="actor">${avatar(s.who)} ${team[s.who].name} · ${team[s.who].role}</span>`,`
 ${conv(s)}
 <div class="attach"><b>附件　${s.file.filename}</b>　　 ${s.file.detail.split(';').join(' ')}</div>
 <div class="directions">先读色条里的开场选择与即时反馈，再读对应回访。每一行左边是你的回复，右边是对方的反馈。</div>
 ${list(a.branches,(b,j)=>`<div class="route k${j}">
 <div class="firstline"><b>选${short[j]}</b><span>${s.options[j].label}</span><span>${s.options[j].effect}</span></div>
 <div class="branchhead">${avatar(b.who)}<b>${branchKey(i,j)}　${b.title}</b><span>${team[b.who].name} · ${team[b.who].role}</span></div>
 ${conv(b)}${replies(b)}</div>`)}
 <div class="askreview"><b>讨论</b>　${concern[i]}</div>`,'story')
}
function sides(n){
 return page(14+n,'独立事件　/　'+two(n+1)+' of 04',`${subKey(n*3)} – ${subKey(n*3+2)}　${['薪酬、请假与返岗','消息、年会与晋升','荣誉、机会与隐私','合并、离职与表演'][n]}`,`
 ${subtitle('独立事件不会派生回访。每行左边是玩家的可选回复，右边是对方的即时反馈。Jamie 代表打卡时填写的名字。')}
 ${list(singles.slice(n*3,n*3+3),(s,j)=>`<div class="oneside"><div class="row"><div>${avatar(s.who)}<section><small>${subKey(n*3+j)}　${sideFocus[n*3+j]}</small><h2>${s.title}</h2></section></div><span>${team[s.who].name} · ${team[s.who].role}</span></div>
 ${conv(s)}${replies(s)}</div>`)}
 <p class="smallprint">每道题在游戏中都会打乱三个选项。这里为便于比对，统一按组织目标、员工感受、双方共益排列。详见第 3 页的状态分表。</p>`,'sidepage')
}
function portraits(n,{totals,combinations}){
 const subset=[0,1,2,3].map(k=>n*4+k)
 return page(18+n,'玩家结算　/　'+(n+1)+' of 03',['从经营判断到推动改变','从倾听到撑伞','全景决策与三个极端结局'][n],`
 ${subtitle('男女主角共享判定和评价。每个称号有两幅对应造型。粗体为分享卡文字，正文为结算页解读，示例仅供评审。')}
 ${list(subset,i=>`<section class="por"><div class="porname">${face(profiles[i])}${face(profiles[i],'male')}${idTag(endKey(i))}<b>${profiles[i].name}</b><small>${profiles[i].english}</small><em>${i>8?'极端':i>5?'隐藏':'普通'}　·　${pct(totals[i],combinations)}</em></div>
 <strong>${profiles[i].quote}${profiles[i].lines.join('')}</strong>
 <p>${profiles[i].note}</p>
 <div class="egline">示例　${exampleText(i)}　 <span>${evaluate(sample(i)).lean}</span></div></section>`)}
 <div class="promptbox">${['路线按周一、周三、周五分组。周一是开场一与独立事件，周三是回访一与开场二，周五是回访二与独立事件。三天都能自由选择先回谁。','分享卡只保留打卡姓名、结局称号、人物造型和整体评价。玩家如需查看历史记录，可以在聊天菜单中自行打开。图鉴会分开保存同一称号的两位主角。','占比采用第 4 页的全部开局。连续协调双方会消耗更多精力，四次共益在所有开局都会触发 E12。'][n]}</div>`,'porpage')
}
export function book(coverage){
 return overview()+overviewMap()+drawRules()+endings(coverage)+questions()+list(arcs,story)+[0,1,2,3].map(sides).join('')+list([0,1,2],n=>portraits(n,coverage))
}
