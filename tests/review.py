"""Exercise both hero previews, the burnout route, and saved cards against npm start."""
import shutil
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'),headless=True)
    p=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
    p.set_default_timeout(45000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto('http://127.0.0.1:3000/src/review.html#endings')
    assert p.locator('.endname').count()==12
    assert p.locator('.distribution b').all_inner_texts()==['58.15%','11.80%','30.06%']
    p.locator('[data-scope=sample]').click()
    assert '222 种' in p.locator('.distribution').inner_text()
    p.locator('[data-scope=all]').click()
    assert '3,871,719' in p.locator('.legend').first.inner_text()
    for i in range(12):
        name=p.locator(f'.endname[data-profile="{i}"] strong').inner_text().split()[0]
        p.locator(f'.endtable [data-load="{i}"]').click()
        assert name==p.locator('.outcome h2').inner_text()
        assert p.locator('.previous').count()==2
        p.locator('[data-tab="3"]').click()
    p.locator('.endname[data-profile="11"]').click()
    p.wait_for_function("document.querySelector('#cardPreview')?.naturalHeight===1512")
    p.locator('[data-hero=male]').click()
    p.wait_for_function("document.querySelector('#cardPreview')?.naturalHeight===1512 && document.querySelector('#cardSave').download.startsWith('Alex-')")
    p.locator('#inside [data-load]').click()
    assert '最后关灯人' in p.locator('.outcome h2').inner_text()
    assert p.locator('.vals b').last.inner_text()=='0'
    p.locator('[data-tab="1"]').click()
    p.locator('[data-info="M01"]').click()
    assert p.locator('.opt').count()==3
    print('Review ok, 12 endings incl male / female, Burnout, story tree',errors,flush=True)
    assert not errors
    p.goto('http://127.0.0.1:3000/')
    p.evaluate("Math.random=()=>.999")
    for gender in ['male','female']:
        p.locator('[value='+gender+']').check()
        p.fill('#player-name',gender)
        p.locator('.play-button').click()
        for i in range(6):
            p.locator('.option[data-id="2"]').click()
            if i>1:assert f'含 {[4,10,16,22][i-2]} 点' in p.locator('.workload').last.inner_text()
            if i<5: p.locator('.incoming' if i%2==0 else '[data-act=advance]').click()
        p.locator('.day-end [data-act=result]').click()
        p.wait_for_function("document.querySelector('#poster')?.naturalHeight===1512")
        assert p.locator('.report h2').text_content()=='最后关灯人'
        p.locator('#dialog [data-act=new]').click()
    p.reload()
    p.locator('#cover [data-act=gallery]').click()
    assert '1 / 12' in p.locator('#dialog .muted').text_content()
    assert p.locator('.collection .earned').count()==2
    for gender in ['male','female']:
        p.locator('.earned[data-hero='+gender+']').click()
        p.wait_for_function("document.querySelector('#poster')?.naturalHeight===1512")
        assert p.locator('#modal-title').inner_text().startswith(gender+' ')
        p.locator('#dialog [data-act=close]').click()
        p.locator('#cover [data-act=gallery]').click()
    assert not errors,errors
    print('2 actual all-shared games, 0 energy, same-title mixed archive retained across reload, 1/12 verified')
    b.close()
