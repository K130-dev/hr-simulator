"""Measure reply visibility with normal motion and verify safe recap cancellation."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent.parent
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page(is_mobile=True, has_touch=True, viewport={'width':390,'height':844})
    page.set_default_timeout(8500)
    errors = []
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('https://game.test/',lambda route:route.fulfill(path=root/'dist/index.html',content_type='text/html'))
    page.add_init_script('''Math.random=()=>.993
        window.Audio = class extends Audio {
          constructor(){super();window.music=this}
        }
        document.addEventListener('animationend',e=>{
          if(e.target.matches('.feedback') && e.target===document.querySelector('#conversation section:last-child .feedback')) window.replyTime=performance.now()
        })
    ''')
    page.goto('https://game.test/')

    def tap(selector):
        page.locator(selector).first.tap()

    tap('#cover [data-act=audio]')
    page.wait_for_function('music.currentTime>0 && music.loop')
    assert 57 < page.evaluate('music.duration') < 58
    page.evaluate('music.currentTime=music.duration-0.4')
    page.wait_for_function('music.currentTime<2 && !music.paused')
    tap('#cover [data-act=audio]')
    assert page.evaluate('music.paused')
    page.fill('#player-name','小满')
    tap('#cover [data-act=enter]')
    for day in range(3):
        tap('.option')
        tap('.incoming')
        if day==2:
            page.set_viewport_size({'width':320,'height':530})
        page.evaluate('window.replyTime=null')
        tap('.option')
        assert page.locator('.typing').count()
        if day==1:
            tap('[data-act=skip]')
        page.wait_for_function('window.replyTime!==null')
        reply=page.locator(f'#block{day*2+1} .feedback')
        assert reply.is_visible()
        assert not page.locator('dialog[open]').count(),day
        if day==0:
            page.wait_for_timeout(1600)
            assert not page.locator('dialog[open]').count(),day
            page.locator('.day-end[open]').wait_for()
            elapsed=page.evaluate('performance.now()-replyTime')
            assert elapsed>=2400,elapsed
            assert page.locator('.day-note p').inner_text()==reply.inner_text()
            print('Visible after bubble animation for',round(elapsed),'ms')
        else:
            if day==1:
                tap('[data-act=menu]')
                tap('#dialog [data-act=close]')
            else:
                assert page.locator('#scroll').evaluate('el=>el.scrollTop>18')
                page.locator('#scroll').evaluate('el=>el.scrollTop=0')
            page.wait_for_timeout(5300)
            assert not page.locator('dialog[open]').count(),day
            tap('[data-act=recap-day]')
        if day<2:
            tap('[data-act=advance]')
        else:
            tap('.day-end [data-act=result]')
    page.locator('.report').wait_for()
    assert not errors,errors
    print('Music, loop, typing, skip, reading, menu and scroll OK')
    browser.close()
