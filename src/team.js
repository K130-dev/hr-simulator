// Portrait index matches the illustrator's 4 × 4 sheet.
export const sheet = 'assets/team.webp'
const rows = [
  ['Jamie Lin','HR Business Partner','人力资源部','每次谈完绩效，我都需要一杯冰美式。','#af92ff','冰美式到了吗？'],
  ['Ethan Miller','CEO','总裁办','喜欢听坏消息，前提是别在最后一分钟。','#ffae39','今天管理会改到大会议室，别跑错了。'],
  ['Vivian Wu','CFO','财务部','每个数字背后都有个人。所以我会再算一次。','#f36b6a','预算表我更新了，黄色的格子先别填。'],
  ['Kevin Xu','Engineering Lead','研发部','能用代码解决的事，我尽量不开会。','#55cbb1','工单系统恢复了，有报错直接截给我。'],
  ['Ryan Scott','Sales Director','销售部','客户没签字之前，香槟就先放冰箱吧。','#72b8ef','上次的培训不错，销售组想加一场。'],
  ['Mia Chen','People Ops','人力资源部','每一张请假单背后，都有一段不必解释的生活。','#fbb95e','你的咖啡在前台。老规矩，少冰！'],
  ['Eric Zhang','VP of Operations','运营部','客户没发现我们换了班，才是交接得好。','#609fef','值班表已经发群里了，辛苦你核一下。'],
  ['Priya Shah','Talent Lead','招聘部','最怕周五发出 offer，周一发现工位没了。','#ac97fd','候选人到了，面试间在 7 楼。'],
  ['Jason Lu','Product Manager','产品部','用户没说出口的那半句，通常才是需求。','#44bdcb','下周的产品内测，帮我们留个位置？'],
  ['Grace Wang','HR Director','人力资源部','HR 也是员工。别把自己的休假排在最后。','#f692a8','不用事事都自己扛，拿不准的随时找我。'],
  ['Marcus Lee','Client Partner','客户成功部','工作是马拉松，周末才是我的冲刺赛。','#efa83c','客户的感谢信发你啦，能放到月报里吗？'],
  ['Ivy Sun','UX Designer','设计部','把每一版都叫 final，是我的一点乐观。','#7ec9ff','年会的海报出了两版，晚点发你。'],
  ['Derek Liu','Senior Engineer','研发部','上线前最爱听的四个字是“需求冻结”。','#ff8e73','刚看到你的消息。今天我在客户那边。'],
  ['Rachel Green','Regional Counsel','法务部','出事之前打给我，大家就能早点回家。','#48cca3','保密条款我看过了，修订版在邮箱。'],
  ['George Li','Delivery Lead','交付部','带了十年团队，记得每个人的第一天。','#8cacf9','还有两份交接文档，我下午一起给你。'],
  ['Nicole He','Brand Manager','市场部','好品牌从员工愿意说实话开始。','#e892d3','年会场地订好了，周五一起去踩点？']
]
export const team = rows.map(([name, role, dept, bio, color, last], id) => ({
  id, name, role, dept, bio, color, last, first:name.split(' ')[0]
}))
export function portrait(id, extra = '') {
  const person = team[id]
  return `<span class="portrait ${extra}${id===0?' player-face':''}" role="img" aria-label="${id?person.name:'我的头像'}" style="--tile:${person.color};--cx:${id%4};--cy:${Math.floor(id/4)}"><i></i></span>`
}
