import { playerName } from './player.js'
import { evaluate, profileType, two } from './engine.js'

const ink = '#1b1920'
const paper = '#fffdf5'
const font = '"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
export const heroSheets={female:'assets/endings.webp',male:'assets/endings-male.webp'}
export const heroOf=game=>game?.hero==='male'?'male':'female'
export function setHeroSheets() {
  for(const [hero,url] of Object.entries(heroSheets)){
    document.documentElement.style.setProperty('--endings-'+hero,'url("'+new URL(url,document.baseURI).href+'")')
  }
}

// Each picture is the visual identity of a role, independent of the chat cast.
export function avatar(p,hero='female') {
  return `<span aria-hidden="true" class="award-face" style="--art:var(--endings-${hero==='male'?'male':'female'});--color:${p.color};--col:${p.id%4};--row:${Math.floor(p.id/4)}"></span>`
}
function image(src) {
  return new Promise((resolve,reject)=>{
    const img=new Image()
    img.onload=()=>resolve(img)
    img.onerror=reject
    img.src=src
  })
}

// Original line emblems drawn in a 100 × 100 local coordinate system.
const emblems=[
 'M77 44 A32 32 0 1 1 56 23 M62 54 A16 16 0 1 1 46 38 M46 54 L83 17 M68 32 L68 18 L81 8 L81 20 L92 20 L82 32Z',
 'M50 12 Q68 23 83 23 Q83 70 50 87 Q17 70 17 23 Q32 23 50 12 Z M50 64 L36 50 C25 37 42 29 50 41 C58 29 75 37 64 50 Z',
 'M10 35 L50 13 L90 35 L50 57Z M13 51 L50 71 L87 51 M13 67 L50 87 L87 67',
 'M56 9 L20 56 H47 L41 92 L82 42 H54 Z',
 'M17 20 H83 V68 H49 L29 85 V68 H17 Z M30 44 H70 M39 33 V55 M51 29 V59 M62 37 V51',
 'M45 35 L53 27 Q73 7 87 29 Q95 41 80 55 L68 67 Q51 84 39 63 M55 65 L47 73 Q27 93 13 71 Q5 59 20 45 L32 33 Q49 16 61 37 M33 65 L67 35',
 'M16 73 Q47 73 79 23 M54 23 H79 V48 M16 48 L29 48 M22 31 L32 38 M40 17 V30 M17 86 H85',
 'M11 54 Q14 21 50 21 Q86 21 89 54 Q78 44 64 54 Q50 44 36 54 Q22 44 11 54 Z M50 21 V12 M50 51 V75 C50 90 71 90 71 74 M35 51 Q37 29 50 21 Q63 29 65 51',
 'M9 50 Q50 -4 91 50 Q50 104 9 50 Z M66 50 A16 16 0 1 1 34 50 A16 16 0 1 1 66 50 M50 41 V47 M50 7 V14 M50 86 V93',
 'M41 25 H78 Q84 25 84 31 V59 M62 72 H48 L30 87 V72 H18 V32 M15 13 L88 86',
 'M13 31 H39 L48 41 H87 V81 H13 Z M26 30 V19 H72 V40 M13 53 H87 M50 58 V66 M50 73 V74',
 'M9 30 H82 V70 H9 Z M90 44 V56 M21 41 V59 M44 10 L38 19 M63 10 L57 19'
]

// Compose at print resolution, independently of the phone's screen size.
export async function makePoster(game) {
  const { profile:p }=evaluate(game)
  const [faces,mark]=await Promise.all([
    image(heroSheets[heroOf(game)]),image('assets/mark.svg'),document.fonts?.load('900 50px Display')
  ])
  const canvas=document.createElement('canvas')
  const W=canvas.width=1080,H=canvas.height=1512
  const c=canvas.getContext('2d')
  c.strokeStyle=ink
  c.lineJoin=c.lineCap='round'
  c.imageSmoothingQuality='high'
  const accent=p.extreme?'#ff6a51':'#ffdf55'
  function text(s,x,y,size,align='left',family=font,weight=800,width=965,color=ink) {
    c.font=weight+' '+size+'px '+family
    c.fillStyle=color
    c.textAlign=align
    c.fillText(s,x,y,width)
  }
  function circle(x,y,r,color,stroke=0) {
    c.beginPath()
    c.arc(x,y,r,0,2*Math.PI)
    c.fillStyle=color
    c.fill()
    if(stroke){c.lineWidth=stroke;c.stroke()}
  }
  function sticker(x,y,w,h,color) {
    c.fillStyle=ink
    c.fillRect(x+9,y+9,w,h)
    c.fillStyle=color
    c.fillRect(x,y,w,h)
    c.lineWidth=7
    c.strokeRect(x,y,w,h)
  }
  c.fillStyle=p.color
  c.fillRect(0,0,W,H)
  for(let y=168;y<836;y+=21)for(let x=8;x<W;x+=21) {
    circle(x,y,4.6*(y-145)/700,'rgba(29,19,42,.21)')
  }
  c.drawImage(mark,50,42,92,88)
  text('HR SIMULATOR',157,110,65,'left','Display',900,415)
  c.save()
  c.translate(862,91)
  c.rotate(-.052)
  sticker(-151,-46,306,88,p.extreme?ink:p.hidden?accent:paper)
  text(profileType(p)+'  #'+two(p.id+1),2,13,39,'center',font,900,267,p.extreme?'#fff2c8':ink)
  c.restore()

  // A circular matte keeps the cutout inside its own square, including the shoulders.
  const tile=faces.naturalWidth/4
  circle(540,553,404,'rgba(255,255,255,.34)',6)
  c.save()
  c.clip()
  c.drawImage(faces,p.id%4*tile+4,Math.floor(p.id/4)*tile+5,tile-8,tile-11,129,147,822,815)
  c.restore()
  if(p.extreme) {
    c.lineWidth=14
    c.stroke(new Path2D('M98 261 l-17 52 34 -5 -15 51 M975 454 l-17 52 34 -5 -15 51'))
  } else {
    c.save()
    c.translate(176,310)
    c.rotate(.21)
    c.fillStyle=accent
    const star=new Path2D('M0 -68 Q6 -7 60 0 Q6 7 0 68 Q-6 7 -60 0 Q-6 -7 0 -68Z')
    c.lineWidth=8
    c.fill(star)
    c.stroke(star)
    c.restore()
    c.lineWidth=12
    c.stroke(new Path2D('M883 277 L901 218 M916 301 L970 256 M944 337 L1006 322'))
  }

  const dark=p.extreme
  c.fillStyle=dark?'#252330':paper
  c.fillRect(0,830,W,H)
  c.save()
  c.translate(W/2,897)
  c.rotate(-.058)
  c.fillStyle='#fffefa'
  c.fillRect(-600,-144,1200,288)
  c.lineWidth=12
  c.strokeRect(-600,-144,1200,288)
  const owner=playerName(game)
  c.font='900 60px '+font
  const nameWidth=Math.min(656,Math.ceil(c.measureText(owner).width))
  sticker(-474,-218,nameWidth+267,108,p.extreme?'#ffb69a':accent)
  text(owner,-445,-145,60,'left',font,900,nameWidth)
  text('的 HR 画像',-427+nameWidth,-149,38,'left',font,800,190)
  circle(-362,20,94,ink)
  circle(-370,12,94,p.color,8)
  c.save()
  c.translate(-443,-61)
  c.scale(1.46,1.46)
  c.lineWidth=5.5
  c.stroke(new Path2D(emblems[p.id]))
  c.restore()
  text(p.name,465,35,130,'right',font,900,684)
  text(p.english,461,111,67,'right','Display',900,686)
  c.restore()

  const foreground=dark?paper:ink
  text(p.quote,540,1189,54,'center',font,900,961,foreground)
  c.fillStyle=dark?accent:p.color
  c.fillRect(493,1240,94,11)
  p.lines.forEach((s,i)=>text(s,540,1342+i*73,46,'center',font,500,955,foreground))
  c.lineWidth=17
  c.strokeRect(0,0,W,H)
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
