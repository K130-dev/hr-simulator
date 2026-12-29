"""Play the single-file build without storage, a server, or network."""
import base64
from pathlib import Path
import shutil
import struct
from playwright.sync_api import sync_playwright

base = Path(__file__).resolve().parent.parent
content = (base / 'dist/index.html').read_text('utf-8')
qa = base / 'qa'
qa.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which('chromium'))
    for width, height in [(390, 844), (1280, 800)]:
        page = browser.new_page(offline=True, viewport={'width': width, 'height': height},
                                has_touch=width == 390, reduced_motion='reduce')
        page.set_default_timeout(6500)
        requests, errors = [], []
        page.on('request', lambda req: requests.append(req.url.split(':')[0]))
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.on('console', lambda msg: print(msg.text[:120]) if msg.type == 'error' else None)
        page.evaluate('Math.random=()=>.993')
        page.set_content(content, wait_until='load')
        def click(sel):
            page.locator(sel).first.click()
        def snap(name):
            page.screenshot(path=qa / f'chat-{width}-{name}.png')
        assert page.locator('#cover').is_visible()
        assert not page.locator('#app').is_visible()
        name='陈小满' if width==390 else "O'Neil & Co"
        if width==1280:click('.hero-option input[value=male]')
        page.fill('#player-name',name)
        assert page.locator('#badge-name').text_content()==name
        click('[data-act=enter]')
        assert page.locator('.bubble').first.inner_text().startswith(name+'，')
        assert page.locator('.me bdi').text_content()==name
        click('.identity')
        snap('bio')
        click('#dialog [data-act=close]')
        for i in range(6):
            assert page.locator('.reply-title span').inner_text() == f'决策 {i+1} / 6'
            if i == 2:
                snap('callback')
            choice = (2, 0, 1, 0, 1, 2)[i] if width==390 else 1
            option=page.locator(f'.option[data-id="{choice}"]')
            label=option.locator('span').inner_text()
            option.click()
            assert not page.locator('dialog.day-end[open]').is_visible()
            if i % 2:
                reply = page.locator(f'#block{i} .feedback')
                assert reply.is_visible()
                if width == 390:
                    page.locator('dialog.day-end[open]').wait_for()
                else:
                    click('[data-act=recap-day]')
                assert page.locator('.day-note p').inner_text()==reply.inner_text()
                assert page.locator('.day-stats b').count() == 3
                assert '精力' in page.locator('.day-summary').inner_text()
                assert page.locator('.day-news').count() == int(i<5)
                snap(f'day-{i//2}')
                if i == 5:
                    click('.day-end [data-act=result]')
            assert page.locator('.sent').last.inner_text()==label
            assert page.locator('.changes').last.is_visible()
            if i==0:
                snap('feedback')
            if i<5: click('.incoming' if i%2==0 else '[data-act=advance]')
        page.wait_for_function("document.querySelector('#poster')?.naturalHeight === 1512")
        assert page.locator('.report h2').text_content()==('逆风撑伞人' if width==390 else '兜底专业户')
        expected_title=name+(' 解锁了隐藏画像！' if width==390 else ' 的 HR 画像')
        assert page.locator('#modal-title').inner_text()==expected_title
        snap('result')
        click('[data-act=share]')
        snap('share')
        png = page.locator('a[download]').get_attribute('href')
        assert png.startswith('data:image/png;base64,')
        data=base64.b64decode(png.split(',')[1])
        assert data[:8] == b'\x89PNG\r\n\x1a\n' and struct.unpack('!II',data[16:24])==(1080,1512)
        with page.expect_download() as pending:
            click('a[download]')
        download = pending.value
        assert download.suggested_filename.endswith('.png')
        assert download.path().read_bytes() == data
        (qa/f'poster-{width}.png').write_bytes(data)
        click('[data-act=back-result]')
        assert not page.locator('.tally, [data-act=report-log], .report .recap').count()
        click('#dialog [data-act=close]')
        assert page.locator('.sent').last.inner_text()==label
        assert page.locator('.changes').last.is_visible()
        assert page.locator('#composer [data-act=recap-day]').is_visible()
        click('[data-act=menu]')
        click('#dialog [data-act=home]')
        assert '打卡上班' in page.locator('.play-button').inner_text()
        assert page.input_value('#player-name')==''
        click('#cover [data-act=result]')
        page.wait_for_function("document.querySelector('#poster')?.naturalHeight === 1512")
        click('[data-act=new]')
        assert page.input_value('#player-name')==''
        click('.hero-option input[value=female]' if width==1280 else '.hero-option input[value=male]')
        page.fill('#player-name','换位玩家')
        click('[data-act=enter]')
        assert page.locator('.me bdi').text_content()=='换位玩家'
        assert page.locator('.reply-title span').inner_text() == '决策 1 / 6'
        click('[data-act=menu]')
        click('#dialog [data-act=gallery]')
        assert page.locator('.earned').count()==1
        assert name in page.locator('.earned').inner_text()
        snap('collection')
        click('.earned')
        page.wait_for_function("document.querySelector('#poster')?.naturalHeight === 1512")
        assert page.locator('#dialog .secondary').text_content()=='继续本局'
        assert name in page.locator('#modal-title').inner_text()
        assert page.locator('#poster').get_attribute('src')==png
        print(width, '6 choices, poster and replay OK, requests:',requests, 'errors:',errors,flush=True)
        assert not set(requests).intersection({'http','https'}) and not errors
        page.close()
    browser.close()
