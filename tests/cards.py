"""Check all 24 real PNG exports with the development server running."""
from pathlib import Path
import base64, shutil, struct
from playwright.sync_api import sync_playwright

qa=Path(__file__).resolve().parents[1]/'qa'
qa.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),headless=True)
    p=browser.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto('http://127.0.0.1:3000/')
    p.evaluate("""async()=>{
      const {profiles,evaluate,newGame}=await import('/src/engine.js')
      const cases=['000001','111110','222220','000112','110102','000111','102120','021012','012012','000000','111111','222222']
      const archive=cases.map((code,id)=>{
        const game={...newGame([],()=>.999),layout:'aXAbBY',answers:Array.from(code,Number),sequence:[0,1,2,3,4,5],player:'陈小满',day:2}
        if(evaluate({...game,demo4Award:true}).profile.id!==id) throw Error('example '+code)
        return game
      })
      localStorage.setItem('orbit.hr.chat.v2',JSON.stringify({version:4,game:archive[11],archive:{...archive},recent:[],favorites:[]}))
    }""")
    p.reload()
    p.locator('#cover [data-act=gallery]').click()
    assert p.locator('.award-face').count()==12
    assert not p.locator('.collection b').count()
    assert '结局' not in p.locator('#dialog').inner_text()
    p.screenshot(path=qa/'collection-all.png')
    # Demo 4's five-organization route is now severe, but this earned title must survive.
    p.locator('[data-act=archive][data-id="0"]').click()
    p.wait_for_function("document.querySelector('#poster')?.naturalHeight===1512")
    assert p.locator('.report h2').text_content()=='经营领航者'
    assert p.locator('#modal-title').inner_text()=='陈小满 的 HR 画像'
    p.locator('#dialog [data-act=close]').click()
    p.locator('#cover [data-act=gallery]').click()
    p.locator('[data-act=archive][data-id="11"]').click()
    p.wait_for_function("document.querySelector('#poster')?.naturalHeight===1512")
    assert p.locator('.report h2').text_content()=='最后关灯人'
    assert p.locator('#modal-title').inner_text()=='陈小满 的 HR 画像'
    for w,h in [(390,844),(320,568),(1280,800)]:
        p.set_viewport_size({'width':w,'height':h})
        p.wait_for_timeout(150)
        p.screenshot(path=qa/f'burnout-{w}.png')
        assert p.evaluate("document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth+1")
    p.locator('#dialog [data-act=close]').click()
    p.evaluate("""async()=>{
      const {profiles,evaluate}=await import('/src/engine.js')
      const {makePoster}=await import('/src/poster.js')
      const {game}=JSON.parse(localStorage.getItem('orbit.hr.chat.v2'))
      // Pick a fresh route for every current title, independent of the migration fixtures.
      const samples=[]
      for(let i=0;i<729;i++){
        const answers=Array.from(i.toString(3).padStart(6,'0'),Number)
        const current={...game,answers}
        samples[evaluate(current).profile.id]=current
      }
      const ctx=CanvasRenderingContext2D.prototype
      let copy=[],faces=[]
      const draw=ctx.drawImage,write=ctx.fillText
      ctx.drawImage=function(...a){if(a.length===9)faces.push(a[0].src+'-'+a[1]+'-'+a[2]);return draw.apply(this,a)}
      ctx.fillText=function(...a){copy.push(a[0]);return write.apply(this,a)}
      window.cards=[]
      for(const hero of ['female','male'])for(const p of profiles){
        copy=[]
        const g={...samples[p.id],hero}
        const card=await makePoster(g)
        const expected=[g.player+'的 HR 终局',p.name,p.quote]
        if(p.hidden)expected.unshift('隐藏画像')
        if(JSON.stringify(copy)!==JSON.stringify(expected))throw Error(JSON.stringify(copy))
        cards.push(card.url)
      }
      if(new Set(faces).size!==profiles.length*2||new Set(cards).size!==24)throw Error('duplicate portrait')
    }""")
    for i in range(24):
        data=base64.b64decode(p.evaluate('i=>cards[i].split(",")[1]',i))
        assert struct.unpack('!II',data[16:24])==(1080,1512)
        hero='female' if i<12 else 'male'
        (qa/f'{hero}-{i%12+1:02d}.png').write_bytes(data)
    # Completed games from before this release must keep their old titles.
    p.evaluate("""()=>{
      const key='orbit.hr.chat.v2',v=JSON.parse(localStorage.getItem(key))
      delete v.version
      v.archive={2:v.game}
      localStorage.setItem(key,JSON.stringify(v))
    }""")
    p.reload()
    p.locator('#cover [data-act=result]').click()
    p.wait_for_function("document.querySelector('#poster')?.naturalHeight===1512")
    assert p.locator('.report h2').text_content()=='机制设计师'
    # Demo 5's 012012 profile would now resolve to 逆风撑伞人.
    p.evaluate("""()=>{
      const key='orbit.hr.chat.v2',v=JSON.parse(localStorage.getItem(key))
      v.version=5
      v.game.answers=[0,1,2,0,1,2]
      v.archive={8:v.game}
      localStorage.setItem(key,JSON.stringify(v))
    }""")
    p.reload()
    p.locator('#cover [data-act=result]').click()
    p.wait_for_function("document.querySelector('#poster')?.naturalHeight===1512")
    assert p.locator('.report h2').text_content()=='全景决策者'
    p.locator('#dialog [data-act=close]').click()
    p.locator('#cover [data-act=gallery]').click()
    p.locator('[data-act=archive][data-id="8"]').click()
    assert p.locator('.report h2').text_content()=='全景决策者'
    assert not errors,errors
    print('24 distinct portraits, all card text and 1080 × 1512 files, mobile rendering and old awards verified')
    browser.close()
