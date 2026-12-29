"""Render the same card design as the game, without uploading user data."""
from base64 import b64decode
from pathlib import Path
import shutil
import sys

from playwright.sync_api import sync_playwright

out = Path('dist/cards')
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page(offline=True)
    page.set_content(sys.stdin.read())
    count = page.evaluate('window.cardCount')
    for hero in ('female', 'male'):
        for index in range(count):
            url = page.evaluate('args => window.drawCard(...args)', [hero, index])
            assert url.startswith('data:image/jpeg;base64,')
            (out / f'{hero}-{index}.jpg').write_bytes(b64decode(url.split(',')[1]))
    browser.close()
    print(f'{count * 2} WeChat cards in {out}')
