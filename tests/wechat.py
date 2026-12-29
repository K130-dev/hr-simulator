"""Exercise the actual hosted build with simulated WeChat UAs and local HTTP fixtures."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
out = root / 'dist'
qa = root / 'qa'
qa.mkdir(exist_ok=True)
assert len(list((out / 'cards').glob('*.jpg'))) == 24
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    for device, hero in [('iPhone', 'female'), ('Android', 'male')]:
        page = browser.new_page(viewport={'width':390, 'height':844}, is_mobile=True,
                                user_agent=f'Mozilla/5.0 ({device}) MicroMessenger/8.0.50',
                                has_touch=True, reduced_motion='reduce')
        page.set_default_timeout(8000)
        errors, urls = [], []
        page.on('pageerror', lambda e: errors.append(str(e)))
        fail = False

        def respond(route):
            request = route.request
            urls.append(request.url)
            assert request.method == 'GET'
            if request.url == 'https://game.test/':
                route.fulfill(path=out / 'index.html', content_type='text/html')
            elif request.url.startswith('https://game.test/cards/') and not fail:
                route.fulfill(path=out / 'cards' / request.url.split('/')[-1], content_type='image/jpeg')
            else:
                route.abort()

        def tap(selector):
            page.locator(selector).first.tap()

        def wait_card():
            page.wait_for_function("document.querySelector('.wx-frame img')?.naturalHeight===1512")
            assert page.locator('.wx-frame img').evaluate('img=>img.naturalWidth') == 1080
            assert page.locator('a[download],[data-act=native]').count() == 0
            return page.locator('.wx-frame img').get_attribute('src')

        page.route('**/*', respond)
        page.add_init_script('Math.random=()=>.993; navigator.share=()=>{}; navigator.canShare=()=>true')
        page.goto('https://game.test/')
        tap(f'.hero-option input[value={hero}]')
        page.fill('#player-name','微信测试用户')
        tap('[data-act=enter]')
        for i, choice in enumerate([2,0,1,0,1,2]):
            tap(f'.option[data-id="{choice}"]')
            if i < 5:
                tap('.incoming' if i%2==0 else '[data-act=advance]')
        page.wait_for_function("document.querySelector('#poster')?.naturalHeight === 1512")
        named = page.locator('#poster').get_attribute('src')
        assert named.startswith('data:image/jpeg;')
        tap('[data-act=share]')
        path = f'https://game.test/cards/{hero}-7.jpg'
        assert wait_card() == path
        for w,h in [(320,568),(375,667),(430,932),(390,844)]:
            page.set_viewport_size({'width':w,'height':h})
            assert page.locator('#dialog').evaluate('d=>d.scrollWidth<=d.clientWidth+1 && d.scrollHeight<=d.clientHeight+1'), (w,h)
            assert page.locator('.wx-frame img').evaluate('''img=>{
              const r=img.getBoundingClientRect()
              return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===img
            }''')
            if w in (320,390):
                page.screenshot(path=qa/f'wechat-{hero}-{w}.png')
            tap('[data-act=wx-zoom]')
            assert page.locator('.wx-full img').is_visible()
            assert page.locator('#dialog').evaluate('d=>d.scrollHeight<=d.clientHeight+1')
            if w in (320,390):
                page.screenshot(path=qa/f'wechat-full-{hero}-{w}.png')
            tap('[data-act=wx-zoom]')
        tap('[data-act=wx-name]')
        assert wait_card() == named
        tap('[data-act=wx-name]')
        assert wait_card() == path
        tap('[data-act=back-result]')
        fail = True
        page.reload()
        tap('#cover [data-act=result]')
        tap('[data-act=share]')
        fallback = wait_card()
        assert fallback.startswith('data:image/jpeg;') and fallback != named
        tap('[data-act=wx-zoom]')
        tap('[data-act=wx-zoom]')
        tap('[data-act=back-result]')
        assert page.locator('.report h2').text_content()=='逆风撑伞人'
        assert set(urls)=={'https://game.test/',path}, urls
        assert not errors, errors
        print(device, 'OK', path, 'layout, name, full screen, offline fallback')
        page.close()
    browser.close()
