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


        def respond(route):
            request = route.request
            urls.append(request.url)
            assert request.method == 'GET'
            if request.url == 'https://game.test/':
                route.fulfill(path=out / 'index.html', content_type='text/html')
            elif request.url.startswith('https://game.test/cards/'):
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
        page.add_init_script('''
            Math.random=()=>.993
            const draw=CanvasRenderingContext2D.prototype.fillText
            window.labels=[]
            CanvasRenderingContext2D.prototype.fillText=function(...args){
                labels.push(args[0])
                return draw.apply(this,args)
            }
            window.shared=[]
            window.copy=[]
            navigator.share=async ({files})=>{
                const [file]=files
                shared.push([file.name,file.type,file.size,navigator.userActivation.isActive])
            }
            navigator.canShare=()=>true
            Object.defineProperty(navigator,'clipboard',{value:{
                write:async items=>copy.push((await items[0].getType('image/png')).size),
                writeText:async text=>copy.push(text)
            }})
        ''')
        page.goto('https://game.test/')
        assert page.locator('#badge-name + span').inner_text()=='HR'
        tap(f'.hero-option input[value={hero}]')
        page.fill('#player-name','微信测试用户')
        tap('[data-act=enter]')
        for i, choice in enumerate([2,0,1,0,1,2]):
            tap(f'.option[data-id="{choice}"]')
            if i%2==0:
                tap('.incoming')
                continue
            assert page.locator(f'#block{i} .feedback').is_visible()
            assert not page.locator('dialog.day-end[open]').is_visible()
            tap('[data-act=recap-day]')
            if i<5:
                assert ('周三 10:24' if i==1 else '周五 15:37') in page.locator('.day-news').inner_text()
                if i==1:
                    tap('dialog [data-act=close]')
                    tap('[data-act=recap-day]')
                    page.reload()
                    tap('[data-act=enter]')
                    assert not page.locator('dialog.day-end[open]').is_visible()
                    page.locator('dialog.day-end[open]').wait_for()
                tap('[data-act=advance]')
            else:
                tap('dialog [data-act=result]')
        page.wait_for_function("document.querySelector('#poster')?.naturalHeight===1512")
        named = page.locator('#poster').get_attribute('src')
        assert named.startswith('data:image/png;base64,' if device=='iPhone' else 'blob:')
        assert page.evaluate('labels.slice(-4)')==['微信测试用户的 HR 终局','逆风撑伞人','压力再大，你也记得为人留余地。','扫码玩一局']
        tap('[data-act=share]')
        assert wait_card()==named
        assert page.locator('.wx-tools button').all_text_contents()==['保存','转发']
        assert page.locator('#modal-title').inner_text()=='分享我的 HR 终局'
        for w,h in [(320,568),(375,667),(430,932),(390,844)]:
            page.set_viewport_size({'width':w,'height':h})
            assert page.locator('#dialog').evaluate('d=>d.scrollWidth<=d.clientWidth+1 && d.scrollHeight<=d.clientHeight+1'), (w,h)
            if w in (320,390):
                page.screenshot(path=qa/f'wechat-{hero}-{w}.png')
        if device=='iPhone':
            for w,h in [(320,568),(390,844)]:
                page.set_viewport_size({'width':w,'height':h})
                tap('[data-act=wx-save]')
                assert wait_card()==named
                assert '保存图片' in page.locator('.wx-tip').inner_text()
                assert page.evaluate('shared.length+copy.length')==0
                assert page.locator('#dialog').evaluate('d=>d.scrollHeight<=d.clientHeight+1')
                tap('[data-act=wx-back]')
            tap('[data-act=wx-send]')
            page.wait_for_function('copy.length===1')
            assert page.evaluate('copy[0]')==page.evaluate("atob(document.querySelector('#poster').src.split(',')[1]).length")
            assert '粘贴并发送' in page.locator('.wx-tip').inner_text()
            tap('[data-act=wx-back]')
            page.evaluate("() => { navigator.clipboard.write=async()=>{throw new DOMException('blocked','NotAllowedError')} }")
            tap('[data-act=wx-send]')
            assert '发送给朋友' in page.locator('.wx-tip').inner_text()
            assert page.evaluate('shared.length')==0 and page.evaluate('copy.length')==1
            tap('[data-act=wx-text]')
        else:
            tap('[data-act=wx-send]')
            shared = page.evaluate('shared[0]')
            assert shared[1]=='image/png' and shared[2]>10000 and shared[3]
            with page.expect_download() as download:
                tap('[data-act=wx-save]')
            assert download.value.path().stat().st_size==shared[2]
            page.evaluate("() => { navigator.share=async()=>{throw new DOMException('cancel','AbortError')} }")
            tap('[data-act=wx-send]')
            assert '已取消' in page.locator('.wx-tip').inner_text()
            assert page.evaluate('copy.length')==0
            page.evaluate('() => { navigator.canShare=()=>false }')
            tap('[data-act=wx-send]')
            page.wait_for_function('copy.length===1')
            assert page.evaluate('copy[0]')==shared[2]
            page.evaluate('navigator.clipboard.write=undefined')
            tap('[data-act=wx-send]')
        assert '逆风撑伞人' in page.evaluate('copy[1]')
        page.evaluate('() => { navigator.clipboard.writeText=undefined; document.execCommand=()=>false }')
        tap('[data-act=wx-text]' if device=='iPhone' else '[data-act=wx-send]')
        assert '微信测试用户' in page.locator('.wx-tip textarea').input_value()
        if device=='iPhone':tap('[data-act=wx-back]')
        tap('[data-act=back-result]')
        assert page.locator('.report h2').text_content()=='逆风撑伞人'
        assert set(urls)=={'https://game.test/'},urls
        # A failed encoder can still use the static, anonymous fallback.
        page.evaluate('() => { HTMLCanvasElement.prototype.toBlob=cb=>cb(null) }')
        page.wait_for_function("document.querySelector('#poster')?.naturalHeight===1512")
        tap('[data-act=share]')
        tap('[data-act=back-result]')
        page.wait_for_function("document.querySelector('#poster')?.src.includes('/cards/')")
        tap('[data-act=share]')
        assert wait_card().endswith(f'/cards/{hero}-7.jpg')
        assert not errors, errors
        print(device,'OK: daily recap, name, native file, cancellation, clipboard and static fallback')
        page.close()
    browser.close()
