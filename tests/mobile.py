"""Check layout and real interactions against npm start with Chromium."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

qa=Path(__file__).resolve().parent.parent/'qa'
qa.mkdir(exist_ok=True)
sizes=[(1440,900),(1280,720),(1130,768),(1024,768),(768,1024),(430,932),(390,844),(375,667),(320,568),(844,390)]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),headless=True)
    p=browser.new_page(has_touch=True, reduced_motion='reduce')
    p.set_default_timeout(8000)
    errors=[]
    p.on('pageerror',lambda error:errors.append(str(error)))
    p.on('response',lambda r:errors.append([r.status,r.url]) if r.status>=400 else None)
    p.add_init_script('Math.random=()=>.993')
    p.goto('http://127.0.0.1:3000/')
    p.evaluate('document.fonts.ready')
    def tap(q):
        p.locator(q).first.tap()
    def close():
        tap('#dialog [data-act=close]')
    def snap(name):
        p.screenshot(path=qa/f'{name}.png')
    for w,h in sizes:
        p.set_viewport_size({'width':w,'height':h})
        p.wait_for_timeout(120)
        dims=p.evaluate("""() => {
          const cover=document.querySelector('#cover')
          const rect=sel=>document.querySelector(sel).getBoundingClientRect()
          return [cover.scrollHeight,cover.scrollWidth, rect('.cover-actions').bottom,
                  rect('.play-button').bottom, rect('#game-title img').top]
        }""")
        print('cover',w,h,dims,flush=True)
        assert dims[1]<=w and dims[2]<=h and dims[4]>=0, (w,h,dims)
        if w in (1440,390,320,844,768): snap(f'cover-{w}')
    assert p.title() == '人事之间 · HR 人格图鉴'
    assert p.locator('#game-title img').evaluate('img => img.alt === document.title && img.naturalWidth > 0')
    assert not p.locator('#app').is_visible()
    assert not p.evaluate("localStorage.getItem('orbit.hr.chat.v2')")
    tap('#cover [data-act=guide]')
    assert p.locator('.guide-person').is_visible()
    close()
    tap('#cover [data-act=gallery]')
    assert p.locator('.collection button').count()==12
    close()
    p.set_viewport_size({'width':390,'height':844})
    tap('.hero-option input[value=male]')
    assert p.locator('html').get_attribute('data-hero')=='male'
    snap('cover-male')
    p.fill('#player-name','   ')
    tap('[data-act=enter]')
    assert p.locator('.name-error').is_visible()
    assert not p.evaluate("localStorage.getItem('orbit.hr.chat.v2')")
    p.fill('#player-name','1234567890abc')
    tap('[data-act=enter]')
    assert p.locator('.name-error').is_visible()
    p.fill('#player-name','  陈小满  ')
    assert p.locator('#badge-name').inner_text()=='陈小满'
    p.locator('#player-name').press('Enter')
    assert p.locator('.option').count()==3
    assert '陈小满' in p.locator('.bubble').first.inner_text()
    tap('.mine .face')
    assert p.locator('.personal-name').inner_text()=='陈小满'
    close()
    for w,h in sizes:
        p.set_viewport_size({'width':w,'height':h})
        p.wait_for_timeout(200)
        dim=p.evaluate("""() => {
           const el=selector=>document.querySelector(selector)
           return [document.documentElement.scrollWidth,el('#scroll').scrollWidth-el('#scroll').clientWidth,
                   el('#composer').getBoundingClientRect().bottom, el('#scroll').getBoundingClientRect().bottom,
                   el('.stack .bubble:last-child:last-of-type').getBoundingClientRect().bottom,
                   [...document.querySelectorAll('.message')].at(-1).getBoundingClientRect().bottom,
                   [...document.querySelectorAll('.option')].some(e=>e.scrollWidth>e.clientWidth+1)]
        }""")
        assert dim[0]<=w and dim[1]<=1 and not dim[6], (w,h,dim)
        if h>320:
            assert dim[2]<=h+1 and dim[5]<=dim[3], (w,h,dim)
        if w in (390,1440,320,768,844,1024): snap(f'workplace-{w}')
        print('layout',w,h,dim,flush=True)
    p.set_viewport_size({'width':390,'height':844})
    tap('[data-act=favorite]')
    assert p.locator('[data-act=favorite]').get_attribute('aria-pressed')=='true'
    tap('[data-act=inbox]')
    snap('mobile-inbox')
    assert p.locator('.todo .thread').count()==1 and p.locator('.answered').count()==0
    assert p.locator('.todo h3 b').inner_text()=='1'
    p.fill('#search','Kevin')
    assert not p.locator('#threads .thread').count()
    tap('[data-act=directory]')
    assert p.locator('.thread').count()==15
    p.locator('#search').fill('研发部')
    assert p.locator('.thread').count()==2
    tap('.thread[data-id="3"]')
    assert 'Kevin' in p.locator('#dialog .nameplate').text_content()
    assert not p.locator('#dialog [data-act=thread]').count()
    assert '本周还没有发来消息' in p.locator('#dialog').inner_text()
    tap('[data-act=back-directory]')
    tap('[data-act=directory]')
    assert 'Ivy' in p.locator('.identity').inner_text()
    assert p.locator('.todo .thread').count()==1
    tap('.thread[data-id="11"]')
    tap('[data-act=answer][data-id="2"]')
    assert p.locator('.answered .thread').count()==1 and p.locator('.todo .thread').count()==1
    saved=p.evaluate("localStorage.getItem('orbit.hr.chat.v2')")
    p.reload()
    assert '继续本局' in p.locator('#cover [data-act=enter]').inner_text()
    assert p.locator('#badge-name').inner_text()=='陈小满'
    assert p.locator('html').get_attribute('data-hero')=='male'
    assert not p.locator('.hero-picker').count()
    snap('cover-resume')
    p.keyboard.press('b')
    tap('#cover [data-act=restart]')
    tap('#dialog .secondary')
    assert p.evaluate("localStorage.getItem('orbit.hr.chat.v2')")==saved
    tap('#cover [data-act=enter]')
    assert p.locator('.changes').count()==1
    tap('[data-act=menu]')
    tap('#dialog [data-act=home]')
    assert p.locator('#cover').is_visible()
    p.keyboard.press('a')
    assert p.evaluate("localStorage.getItem('orbit.hr.chat.v2')")==saved
    tap('#cover [data-act=enter]')
    assert p.locator('.changes').count()==1
    tap('.incoming')
    tap('.attachment')
    assert p.locator('.memo li').count()==3
    close()
    assert '已查看' in p.locator('.attachment').inner_text()
    original=p.locator('.option span').first.inner_text()
    p.keyboard.press('a')
    assert not p.locator('.todo').count() and p.locator('.inbox-done').count()==1
    assert p.locator('#block1 .feedback').is_visible() and not p.locator('dialog[open]').count()
    p.locator('dialog.day-end[open]').wait_for()
    original_topic='周一，你和 Ethan 聊过华东交付组裁撤 12 个岗位的事。'
    assert original_topic==p.locator('.day-news p').inner_text()
    assert 'George 收到了撤岗协商方案' in p.locator('.day-news strong').inner_text()
    snap('mobile-day-news')
    tap('[data-act=advance]')
    assert 'George' in p.locator('.identity').inner_text()
    assert not p.locator('#context, .linked').count()
    assert '回访' in p.locator('.todo .current').inner_text()
    for w,h in sizes:
        p.set_viewport_size({'width':w,'height':h})
        p.wait_for_timeout(90)
        assert p.evaluate('''() => {
            const get=s=>document.querySelector(s).getBoundingClientRect()
            const box=get('#scroll'),header=get('#contact')
            const gap=parseFloat(getComputedStyle(document.querySelector('#contact')).marginBottom)
            return Math.abs(box.top-header.bottom-gap)<1 && box.height>100 &&
                get('.option:last-child').bottom<=innerHeight+1 && document.documentElement.scrollWidth<=innerWidth
        }'''),(w,h)
    p.set_viewport_size({'width':390,'height':844})
    snap('mobile-callback')
    tap('[data-act=menu]')
    tap('#dialog [data-act=review]')
    assert 'Ethan' in p.locator('.recap').inner_text()
    assert original in p.locator('.recap').inner_text()
    close()
    p.reload()
    tap('#cover [data-act=enter]')
    assert not p.locator('#context, .linked').count()
    assert 'George' in p.locator('.identity').inner_text()
    tap('.option')
    tap('.incoming')
    assert not p.locator('#context, .linked').count()
    second=p.locator('.option[data-id="1"] span').inner_text()
    tap('.option[data-id="1"]')
    tap('[data-act=recap-day]')
    original_topic='周三，你和 Kevin 聊过客服引入 AI 后的夜班安排。'
    assert original_topic==p.locator('.day-news p').inner_text()
    assert 'Kevin 带来了第一批夜班同事' in p.locator('.day-news strong').inner_text()
    tap('[data-act=advance]')
    assert not p.locator('#context, .linked').count()
    assert second in p.locator('#conversation').inner_text()
    assert 'Kevin' in p.locator('.identity').inner_text()
    tap('.meters')
    assert p.locator('.info-row').count()==3
    close()
    p.emulate_media(reduced_motion='no-preference')
    tap('[data-act=settings]')
    tap('#dialog [data-act=restart]')
    tap('#dialog [data-act=new]')
    p.fill('#player-name','<em>Lee</em>')
    tap('[data-act=enter]')
    p.locator('.option').first.wait_for()
    assert p.locator('.me bdi').text_content()=='<em>Lee</em>'
    assert p.locator('.me bdi em,.bubble em').count()==0
    tap('.option')
    p.locator('.incoming').wait_for()
    tap('.incoming')
    tap('[data-act=skip]')
    assert p.locator('.option').count()==3
    tap('[data-act=menu]')
    tap('#dialog [data-act=settings]')
    tap('[data-act=speed]')
    assert '立即显示' in p.locator('[data-act=speed]').inner_text()
    close()
    p.reload()
    p.keyboard.press('Enter')
    assert p.locator('.option').count()==3
    assert not errors,errors
    print('Attachments, starring, directory, search, day order, resume, keyboard, callback, replay, motion and timing OK')
    browser.close()
