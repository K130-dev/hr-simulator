"""Run after npm run build. Local H5 acceptance checks. Needs Python Playwright + Chromium."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

base = Path(__file__).resolve().parents[1] / 'dist'
url = 'http://localhost:3000/offline-test'
evidence = base.parent / 'qa'
evidence.mkdir(exist_ok=True)

with sync_playwright() as player:
    browser = player.chromium.launch(executable_path=shutil.which('chromium'), headless=True)
    for width, height in [(1440,900),(390,844),(360,740),(320,568),(430,932),(375,667),(768,1024),(1024,768),(1280,720),(844,390)]:
        device=f'{width}x{height}'
        page=browser.new_page(viewport={'width':width,'height':height}, reduced_motion='reduce',
                              is_mobile=width<900,has_touch=width<900,locale='zh-CN',accept_downloads=True)
        page.set_default_timeout(4200)
        errors=[]
        page.on('pageerror',lambda e: errors.append(e))
        page.route(url,lambda route: route.fulfill(content_type='text/html',body=(base/'index.html').read_text()))
        page.goto(url)
        def capture(state):
            overflow=page.evaluate("[document.documentElement.scrollWidth-window.innerWidth,document.documentElement.scrollHeight-window.innerHeight]")
            print(device,state,overflow,errors,flush=True)
            assert not errors
            assert overflow[0]==0
            if width in [320,390,1440] or state=='home':
                page.screenshot(path=evidence/f'{device}-{state}.png',full_page=True)
        def act(action):
            page.locator('[data-act='+action+']:visible').last.click()
        capture('home')
        act('help')
        assert page.get_by_text("六次选择，约两分钟").is_visible()
        act('close')
        act('gallery')
        assert page.locator('.collect').count()==9
        capture('gallery')
        act('start')
        for i in range(6):
            assert page.locator('.option').count()==3
            assert page.locator('.round b').inner_text()==f'0{i+1}'
            if i in [0,3]: capture(f'case{i}')
            page.locator('.option').nth(i%3).click()
            if i==0:
                capture('feedback')
                choice=page.locator('.picked').inner_text()
                act('home')
                page.reload()
                act('start')
                assert page.locator('.picked').inner_text()==choice
            act('advance')
        page.wait_for_function("document.querySelector('#poster')?.naturalWidth===1080")
        capture('result')
        act('review')
        assert page.locator('.review li').count()==6
        act('close')
        act('save')
        capture('save')
        with page.expect_download() as download:
            page.locator('a[download]').click()
        d=download.value
        d.save_as(evidence/f'{device}.png')
        assert (evidence/f'{device}.png').read_bytes().startswith(b'\x89PNG')
        act('close')
        act('replay')
        act('gallery')
        assert page.locator('.earned').count()==1
        page.locator('.earned').click()
        act('replay')
        assert page.locator('.round b').inner_text()=='01'
        assert not errors
        page.close()
    browser.close()
