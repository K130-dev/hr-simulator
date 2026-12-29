import { playerName } from './player.js'
import { evaluate, profileBadge } from './engine.js'

const ink = '#1b1920'
const paper = '#fffdf5'
const font = '"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
const scenes=[
  'assets/scene-0.webp','assets/scene-1.webp','assets/scene-2.webp',
  'assets/scene-3.webp','assets/scene-4.webp','assets/scene-5.webp'
]
export const sceneCaptions=[
  '握紧船舵，朝灯塔驶去','举起盾牌保护身后的同事',
  '在设计图上组装齿轮','推倒第一块多米诺骨牌',
  '倾听同事的心声','在桥畔促成双方握手',
  '新芽破开旧规章上的锁链','举起黄伞替同事遮雨',
  '从发光的地球仪俯瞰整座城市','被峡谷隔在团队对面',
  '抱着成堆的文件，新的任务还在涌来','深夜独守工位，电量耗尽'
]
export const heroOf=game=>game?.hero==='male'?'male':'female'
export function setHeroSheets() {
  const css=document.documentElement.style
  const url=path=>'url("'+new URL(path,document.baseURI).href+'")'
  css.setProperty('--endings-male',url('assets/endings-male.webp'))
  scenes.forEach((path,i)=>css.setProperty('--scene-'+i,url(path)))
}

// Each sheet has two profiles across, with female and male variants down.
export function avatar(p,hero='female') {
  return `<span aria-hidden="true" class="award-face" style="--art:var(--scene-${p.id>>1});--color:${p.color};--col:${p.id%2};--row:${Number(hero==='male')}"></span>`
}
function image(src) {
  return new Promise((resolve,reject)=>{
    const img=new Image()
    img.onload=()=>resolve(img)
    img.onerror=reject
    img.src=src
  })
}

// Export just the illustration and its label. All interpretation stays in the UI.
export async function drawPoster(canvas,p,hero,name,wechat=false) {
  const [sheet,mark,qr]=await Promise.all([
    image(scenes[p.id>>1]),image('assets/mark.svg'),wechat && image('assets/play-qr.png'),
    document.fonts?.load('900 50px Display')
  ])
  const W=canvas.width=1080,H=canvas.height=1512
  const c=canvas.getContext('2d')
  c.imageSmoothingQuality='high'
  c.lineJoin='round'
  const bg=p.extreme?ink:paper,fg=p.extreme?paper:ink
  const accent=p.hidden?'#ffd34e':p.color
  const text=(s,x,y,size,width,color=fg,align='left',family=font)=>{
    c.font='900 '+size+'px '+family
    c.textAlign=align
    c.fillStyle=color
    c.fillText(s,x,y,width)
  }
  c.fillStyle=bg
  c.fillRect(0,0,W,H)
  const w=sheet.naturalWidth/2,h=sheet.naturalHeight/2
  const x=(p.id%2)*w,y=hero==='male'?h:0
  // Inset a few pixels so that the other panels cannot bleed into this one.
  c.drawImage(sheet,x+4,y+4,w-8,h-8,0,0,W,W)

  // Only hidden profiles get a badge. Keep the artwork clear on all other cards.
  c.save()
  c.translate(0,1066)
  c.rotate(-.044)
  c.fillStyle=bg
  c.fillRect(-15,0,1140,540)
  c.fillStyle=ink
  c.fillRect(-15,-11,1140,13)
  c.fillStyle=accent
  c.fillRect(-15,0,1140,18)
  const badge=profileBadge(p)
  if(badge) {
    c.fillStyle=ink
    c.fillRect(54,-51,267,103)
    c.fillStyle=accent
    c.fillRect(54,-60,256,93)
    c.strokeStyle=ink
    c.lineWidth=8
    c.strokeRect(54,-60,256,93)
    text(badge,182,3,49,222,ink,'center')
  }
  c.restore()

  const titleSize=qr?132:p.name.length===4?178:169
  const center=qr?386:540, width=qr?660:966
  c.font='900 '+titleSize+'px '+font
  c.textAlign='center'
  c.strokeStyle=fg
  c.lineWidth=4
  c.strokeText(p.name,center,1282,width)
  text(p.name,center,1282,titleSize,width,fg,'center')
  c.fillStyle=fg
  c.fillRect(60,1341,qr?650:960,5)
  c.drawImage(mark,56,1382,83,76)
  if(qr) {
    text(name || '长按识别，测测你的 HR 画像',155,1437,45,556)
    c.drawImage(qr,746,1150,287,287)
  } else {
    text('HR SIMULATOR',155,1443,56,336,fg,'left','Display')
    text(name,1018,1441,57,492,fg,'right')
  }
  c.strokeStyle=ink
  c.lineWidth=24
  c.strokeRect(0,0,W,H)
}

export async function makePoster(game,preview,wechat=false) {
  const {profile:p}=evaluate(game)
  const canvas=preview ?? document.createElement('canvas')
  await drawPoster(canvas,p,heroOf(game),playerName(game),wechat)
  // WeChat's named card stays on the device. Keep the data URL small.
  if(wechat) return {url:canvas.toDataURL('image/jpeg',.93)}
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
  if(!blob)throw new Error('无法生成图片')
  const url=await new Promise((resolve,reject)=>{
    const reader=new FileReader()
    reader.onload=()=>resolve(reader.result)
    reader.onerror=reject
    reader.readAsDataURL(blob)
  })
  const filename='HR模拟器-'+p.name+'.png'
  return {url,filename,file:typeof File==='function'?new File([blob],filename,{type:'image/png'}):null}
}
