import { evaluate, highlight, two } from './engine.js'

const W = 1080, H = 1512
const sans = 'Arial, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif'
const serif = '"Songti SC", "Noto Serif CJK SC", "STSong", serif'
const gold = '#f1d4a3'
const themes = [
  ['#0a1c35', '#345885', 5], ['#112344', '#7c5552', 4], ['#051929', '#215f70', 6],
  ['#0c1933', '#545581', 3], ['#142341', '#765375', 7], ['#071d30', '#276364', 2],
  ['#101630', '#4b5688', 8], ['#141938', '#894747', 3], ['#111e32', '#796039', 5]
]

function gradient(g, ...colors) {
  colors.forEach((color,i) => g.addColorStop(i/(colors.length-1),color))
  return g
}

function star(c, x, y, r) {
  c.beginPath()
  c.moveTo(x,y-r)
  c.quadraticCurveTo(x,y,x+r*.77,y)
  c.quadraticCurveTo(x,y,x,y+r)
  c.quadraticCurveTo(x,y,x-r*.77,y)
  c.quadraticCurveTo(x,y,x,y-r)
  c.fill()
}

// Each profile has its own engraved pattern, built from a family of tilted ellipses.
function emblem(c, id, folds) {
  const tau = Math.PI*2
  const radius = 191
  c.save()
  c.translate(W/2,400)
  const metal = gradient(c.createLinearGradient(-205,-180,160,200),
    '#cd8a49','#ffe7b0','#ffdfa3','#ab693c','#ffedb9','#d99d5a','#fffacd')
  c.strokeStyle = metal
  c.lineWidth = 1.65
  const count = 146
  c.globalAlpha = .78
  for(let i=0;i<count;i++) {
    const a=i/count * tau, t=a*folds
    const x = Math.cos(a) * (radius*.52 + 12*Math.sin(t))
    const y = Math.sin(a) * (radius*.52 + 12*Math.sin(t))
    c.beginPath()
    c.ellipse(x, y, 122+15*Math.cos(t), 45+12*Math.sin(t), a + .78 + (id === 8 ? .8 : .52)*Math.sin(t), 0, tau)
    c.stroke()
  }
  c.globalAlpha = 1
  c.strokeStyle = '#ffdda666'
  c.lineWidth = 1.5
  for (const r of [255, 74]) {
    c.beginPath()
    c.arc(0,0,r,0,tau)
    c.stroke()
  }
  for(let i=0;i<120;i++){
    c.rotate(tau/120)
    c.fillStyle = '#f9d89a99'
    if(i%30===29) star(c,0,255,17)
    else c.fillRect(0,248,2,i%5===4?10:3)
  }
  c.fillStyle = gradient(c.createRadialGradient(0,0,1,0,0,115),'#ffce81a6','#ffbe580d','#ffbe5800')
  c.fillRect(-120,-120,240,240)
  c.fillStyle = '#fff0c1'
  star(c,0,0,49)
  c.restore()
}

function wordmark(c) {
  c.fillStyle=gold
  c.save()
  c.translate(75,73)
  c.scale(1.08,1.08)
  const parts = ['M2 10 11 5v29l-9 5z','M15 13 24 8v11l-9 5z','M28 5 37 0v29l-9 5z','M15 28 24 23v11l-9 5z']
  for(const path of parts) c.fill(new Path2D(path))
  c.restore()
  c.font='600 28px '+sans
  c.fillText('HR SIMULATOR',133,104)
}

function centered(c, text, y, {size, color = gold, weight = 400, font = sans, space = 0}) {
  c.save()
  c.font=weight+' '+size+'px '+font
  c.fillStyle=color
  const glyphs=Array.from(text)
  const widths=glyphs.map(char=>c.measureText(char).width)
  const total=widths.reduce((sum,n)=>sum+n,0)+space*(glyphs.length-1)
  c.translate(W/2,y)
  if(total>W-134) c.scale((W-134)/total,(W-134)/total)
  let x=-total/2
  glyphs.forEach((char,i)=>{
    c.fillText(char,x,0)
    x+=widths[i]+space
  })
  c.restore()
}

function evening(c, photo, hue) {
  c.fillStyle=hue
  c.fillRect(0,0,W,H)
  if(photo.naturalWidth) {
    c.drawImage(photo,432,130,666,476,0,749,W,772)
    c.fillStyle=gradient(c.createLinearGradient(0,749,0,H),hue,hue,hue+'f5',hue+'b8',hue+'24',hue+'8c')
    c.fillRect(0,749,W,780)
  }
}

// The poster is a real PNG so WeChat can offer its native image menu on long press.
export async function makePoster(game) {
  const {profile} = evaluate(game)
  const {id, hidden, quote, name, english} = profile
  const memory = highlight(game)
  const [hue, light, folds] = themes[id]
  const canvas = document.createElement('canvas')
  canvas.width=W
  canvas.height=H
  const c=canvas.getContext('2d')
  const photo = new Image()
  photo.src='assets/skyline.webp'
  await photo.decode().catch(()=>{})
  evening(c, photo, hue)
  c.fillStyle=gradient(c.createRadialGradient(525,397,5,525,397,735),light+'e0',light+'44',light+'00')
  c.fillRect(0,0,W,1250)
  // Stable specks of warm foil, independent of the random scenario generator.
  for(let i=0; i<310; i++) {
    const x=535 + Math.sin(3.14*i*i)*482
    const y=418 + Math.cos(i*17)*Math.sin(i*23)*302
    c.fillStyle=i%4 ? '#ffdc9066' : '#ffe6bc33'
    c.beginPath(); c.arc(x,y,i%7*.39,0,2*Math.PI); c.fill()
  }
  c.strokeStyle='#f2d19880'
  c.lineWidth=2
  c.strokeRect(32,32,W-64,H-64)
  wordmark(c)
  c.textAlign='right'
  c.font='30px '+sans
  c.fillText((hidden?'隐藏结局':'职业画像')+'    '+two(id+1)+' / 09',W-74,104)
  c.textAlign='left'
  emblem(c,id,folds)
  centered(c,english,752,{size:32,space:8})
  centered(c,name,902,{size:111,weight:700,font:serif,space:12,color:'#fffaf0'})
  centered(c,quote,1000,{size:42,space:1,color:'#fff6e8'})
  c.fillStyle=gold
  c.fillRect(336,1070,171,2)
  c.fillRect(573,1070,171,2)
  star(c,W/2,1070,15)
  centered(c,'我的选择  ·  '+memory.title,1148,{size:32,space:3})
  centered(c,memory.label,1224,{size:39,color:'#fff'})
  const blob = await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
  if (!blob) throw new Error('无法生成图片')
  const filename='HR模拟器-'+name+'.png'
  return {
    url:canvas.toDataURL('image/png'), filename,
    file: typeof File === 'function' ? new File([blob],filename,{type:'image/png'}) : null
  }
}
