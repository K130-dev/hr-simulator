"""Check the packaged HTML without a web server or external connections."""
import base64
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

base = Path(__file__).resolve().parent.parent
content = (base / 'dist/index.html').read_text('utf-8')
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which('chromium'))
    for width, height in [(390, 844), (1280, 800)]:
        page = browser.new_page(offline=True, viewport={'width': width, 'height': height},
                                has_touch=width == 390, reduced_motion='reduce')
        page.set_default_timeout(5000)
        requests, errors = [], []
        page.on('request', lambda req: requests.append(req.url.split(':')[0]))
        page.on('pageerror', lambda error: errors.append(str(error)))
        # Load the full HTML in a blank document, including the storage-disabled path.
        page.set_content(content, wait_until='load')
        page.locator('.begin').click()
        for i in range(6):
            assert page.locator('.round b').inner_text() == f'0{i+1}'
            page.locator('.option').nth(i % 3).click()
            assert page.locator('.picked').is_visible()
            page.locator('.advance').click()
        page.wait_for_function("document.querySelector('#poster')?.naturalHeight === 1512")
        page.locator('.result-actions [data-act=save]').click()
        png = page.locator('a[download]').get_attribute('href')
        assert png.startswith('data:image/png;base64,')
        assert base64.b64decode(png.split(',')[1])[:8] == b'\x89PNG\r\n\x1a\n'
        page.locator('[data-act=close]').click()
        page.locator('[data-act=replay]').click()
        assert page.locator('.round b').inner_text() == '01'
        print(width, '6 choices, poster and replay OK, remote requests:',requests, 'errors:',errors)
        assert not set(requests).intersection({'http','https'}) and not errors
        page.close()
    browser.close()
