import { playerName } from './player.js'
import { evaluate, highlight, two } from './engine.js'
import { sheet, team } from './team.js'

const ink = '#19181b'
const font = '"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
const colors = ['#57b8f4','#ed7975','#56d3ba','#f6a438','#ff97bd','#a491ff','#3ccac9','#f7bd37','#ab94ff']
function image(src) {
  return new Promise((resolve,reject)=>{
    const img=new Image()
    img.onload=()=>resolve(img)
    img.onerror=reject
    img.src=src
  })
}

// Compose at print resolution, independently of the size of the phone.
export async function makePoster(game) {
  const {profile:p}=evaluate(game)
  const memory=highlight(game)
  const [faces, mark]=await Promise.all([
    image(sheet), image('assets/mark.svg'), document.fonts?.load('900 50px Display')
  ])
  const canvas=document.createElement('canvas')
  const W=canvas.width=1080, H=canvas.height=1512
  const c=canvas.getContext('2d')
  const color=colors[p.id]
  c.strokeStyle=ink
  c.lineJoin=c.lineCap='round'
  c.imageSmoothingQuality='high'

  function text(s,x,y,size,align='left',family=font,weight=800,width=970) {
    c.font=weight+' '+size+'px '+family
    c.fillStyle=ink
    c.textAlign=align
    c.fillText(s,x,y,width)
  }
  function fill(path,bg,stroke=7) {
    c.lineWidth=stroke
    c.fillStyle=bg
    c.fill(path)
    c.stroke(path)
  }
  function sparkle(x,y,r,shade) {
    c.save()
    c.translate(x,y)
    c.rotate(.23)
    c.scale(r/50,r/50)
    fill(new Path2D('M0 -53 Q4 -5 47 0 Q5 5 0 53 Q-5 5 -47 0 Q-4 -5 0 -53Z'),shade,420/r)
    c.restore()
  }

  c.fillStyle=color
  c.fillRect(0,0,W,H)
  c.fillStyle='rgba(255,255,255,.56)'
  c.fillRect(0,825,W,H)
  c.fillStyle='rgba(36,17,14,.22)'
  for(let y=150;y<805;y+=19) for(let x=12;x<W;x+=19) {
    const radius=4.5*Math.max(0,(y-190)/625)*Math.abs(x-540)/540
    c.beginPath()
    c.arc(x,y,radius,0,Math.PI*2)
    c.fill()
  }
  // The same mark, portrait, angled white strip and black keyline as in the directory.
  c.drawImage(mark,52,47,91,88)
  text('HR SIMULATOR',161,112,65,'left','Display',900,420)
  c.save()
  c.translate(866,94)
  c.rotate(-.055)
  c.fillStyle=ink
  c.fillRect(-142,-36,306,88)
  c.fillStyle=p.hidden?'#ffdf55':'#fffdf6'
  c.fillRect(-151,-46,306,88)
  c.lineWidth=6
  c.strokeRect(-151,-46,306,88)
  text((p.hidden?'隐藏结局':'职业画像')+'  #'+two(p.id+1),2,13,38,'center',font,900,267)
  c.restore()

  const tile=faces.naturalWidth/4
  c.drawImage(faces,2,3,tile-4,tile-13,142,123,796,775)
  sparkle(171,294,69,'#ffed83')
  sparkle(245,376,35,'#fffcf3')
  c.save()
  c.translate(889,327)
  c.lineWidth=12
  c.stroke(new Path2D('M-6 -12 L23 -79 M24 10 L108 -38 M41 45 L94 53'))
  c.restore()

  c.save()
  c.translate(W/2,885)
  c.rotate(-.064)
  c.fillStyle='#fffef9'
  c.fillRect(-600,-143,1200,286)
  c.lineWidth=12
  c.strokeRect(-600,-143,1200,286)
  // Print the original player's name on the card, including when viewed in the gallery.
  const owner=playerName(game)
  c.font='900 62px '+font
  const nameWidth=Math.min(660,Math.ceil(c.measureText(owner).width))
  const sticker=nameWidth+274
  c.fillStyle=ink
  c.fillRect(-467,-194,sticker,112)
  c.fillStyle='#ffdf55'
  c.fillRect(-476,-203,sticker,112)
  c.lineWidth=7
  c.strokeRect(-476,-203,sticker,112)
  text(owner,-443,-126,62,'left',font,900,nameWidth)
  text('的 HR 画像',-426+nameWidth,-129,39,'left',font,800,190)
  text(p.name,470,42,130,'right',font,900,827)
  text(p.english,470,115,67,'right','Display',900,815)
  c.restore()

  text(p.quote,540,1154,47,'center',font,800,962)
  text('聊到「'+memory.title+'」时，我这样回复 '+team[memory.who].first,62,1251,35,'left',font,600,940)
  c.save()
  c.translate(0,1291)
  const bubble=new Path2D('M96 0H961 Q988 0 988 28 V34 L1023 10 L988 93 V127 Q988 154 961 154 H96 Q65 154 65 124 V30 Q65 0 96 0Z')
  c.translate(7,8)
  fill(bubble,ink)
  c.translate(-7,-8)
  fill(bubble,'#fffef9')
  c.font='700 43px '+font
  const s=memory.label
  if(c.measureText(s).width<=852) text(s,528,92,43,'center',font,700,852)
  else {
    // Keep the idiomatic break at a comma where possible.
    let cut=Math.ceil(s.length/2)
    for(let j=0;j<=6;j++) {
      const i=[cut+j,cut-j].find(k=>k>=s.length-19 && k<=19 && '，。？、！'.includes(s[k-1]))
      if(i){ cut=i; break }
    }
    text(s.slice(0,cut),528,65,43,'center',font,700,852)
    text(s.slice(cut),528,124,43,'center',font,700,852)
  }
  c.restore()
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
