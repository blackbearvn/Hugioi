#!/usr/bin/env python3
"""Chơi linh khế qua UI + PlayerService local, kiểm tra ảnh và lưu/tải.

Build CI trước, dùng --start-server để tự quản lý máy chủ in-memory.
python3 tools/beasts-mobile-smoke.py --start-server --chromium-bin /usr/bin/chromium
Không gọi Supabase thật. Có thể dùng Python trong venv đã cài Playwright.
"""
import argparse
import importlib.util
import json
import os
import subprocess
import time
from pathlib import Path
from urllib.request import urlopen
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URL = 'http://127.0.0.1:8001'
spec = importlib.util.spec_from_file_location('local_play', ROOT / 'tools/local-play.py')
local = importlib.util.module_from_spec(spec)
spec.loader.exec_module(local)


def ready(page):
    page.wait_for_function('() => HU_UI.intro?.active || HU_UI.store.ready', timeout=45000)
    intro = page.locator('#storyIntro:visible')
    if intro.count():
        intro.focus()
        page.keyboard.press('Escape')
    page.wait_for_function('() => HU_UI.store.ready && !HU_UI.store.locked', timeout=45000)
    page.locator('#storyIntro').wait_for(state='hidden')
    guide = page.locator('#noviceGuideHide:visible')
    if guide.count():
        guide.click()
    for _ in range(20):
        if not page.locator('.hu-scene:visible').count():
            break
        page.keyboard.press('Escape')
        page.wait_for_timeout(100)
    page.wait_for_function('() => !HU_UI.store.locked')
    # Đóng mở đầu có thể vừa khởi chạy hướng dẫn Linh Hồ lần nữa.
    guide = page.locator('#noviceGuideHide:visible')
    if guide.count():
        guide.click()


def tap(locator, touch):
    locator.tap() if touch else locator.click()


def screenshot(page, folder, name):
    page.evaluate('() => document.fonts.ready')
    page.wait_for_timeout(150)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), 'Horizontal overflow'
    page.screenshot(path=str(folder / (name + '.png')))


def check_skill_atlas(page):
    page.evaluate('''async () => {
      const spec = HU_ASSETS.SKILL_ATLAS, size = spec.iconSize;
      const image = new Image(); image.src = HU_ASSETS.BASE + spec.file; await image.decode();
      if (size !== 32 || image.naturalWidth !== spec.columns * size || image.naturalHeight !== spec.rows * size)
        throw new Error('Sai kích thước atlas kỹ năng');
      const canvas = document.createElement('canvas'); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
      const ctx = canvas.getContext('2d', {willReadFrequently: true}); ctx.drawImage(image, 0, 0);
      for (let index = 0; index < spec.count; index++) {
        const tile = ctx.getImageData(index % spec.columns * size, Math.floor(index / spec.columns) * size, size, size).data;
        let filled = 0;
        for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
          const alpha = tile[(y * size + x) * 4 + 3];
          if (alpha) filled++;
          if ((x === 0 || x === size - 1 || y === 0 || y === size - 1) && alpha)
            throw new Error('Icon kỹ năng chạm mép ô atlas: ' + index);
        }
        if (!filled) throw new Error('Icon kỹ năng rỗng: ' + index);
      }
      for (const icon of document.querySelectorAll('.skill-art')) {
        const css = getComputedStyle(icon), index = Number(icon.dataset.skillIcon);
        if (css.width !== '32px' || css.height !== '32px') throw new Error('Icon hiển thị khác 32×32px');
        const expected = `${-(index % spec.columns) * size}px ${-Math.floor(index / spec.columns) * size}px`;
        if (css.backgroundPosition !== expected) throw new Error('Sai ô ảnh: ' + index);
        if (!css.backgroundImage.includes(spec.file)) throw new Error('Kỹ năng chưa dùng atlas chung');
      }
    }''')


def run(browser, width, height, folder, collection_only=False):
    label = f'chromium-{width}x{height}'
    touch = width < 1000
    context = browser.new_context(viewport={'width': width, 'height': height}, has_touch=touch,
                                  is_mobile=touch, reduced_motion='reduce', device_scale_factor=1)
    page = context.new_page()
    page.set_default_timeout(20000)
    errors, commands, failed_assets, skill_commands, skill_assets = [], [], [], [], set()
    page.on('pageerror', lambda error: errors.append(str(error)))
    def command_request(req):
        if '/ui/skills/' in req.url:
            skill_assets.add(req.url)
        if not req.url.endswith('/commands'):
            return
        body = req.post_data_json
        commands.append(body['type'])
        if body['type'] == 'dungeonAct':
            skill_commands.append(body)
    page.on('request', command_request)
    page.on('response', lambda response: failed_assets.append(response.url) if response.status >= 400 and
            any(part in response.url for part in ['/linh_thu/', '/ui/skills/', '/characters/npcs/', '/items/cong_phap/']) else None)
    local.proof.mock_ci_config(page, URL)
    local.proof.mock_supabase(page, 'beasts_' + label + '_' + str(time.time_ns()))
    local.proof.mock_ci_chat(page, URL)
    try:
        local.enter(page, {375: 'Linh Vân', 844: 'Linh Hà', 1440: 'Linh An'}[width])
        ready(page)
        tap(page.locator('.status-avatar[data-window="character"]'), touch)
        page.locator('.win.page').wait_for(state='visible')
        tab_toggle = page.locator('.win.page .tabbar-toggle')
        if tab_toggle.is_visible():
            tap(tab_toggle, touch)
        tap(page.locator('[data-tab="beasts"]'), touch)
        page.locator('.beast-panel').wait_for(state='visible')
        assert page.locator('.beast-tile').count() == 25
        page.wait_for_function('() => document.querySelector(".beast-profile img")?.naturalWidth === 128')
        cropped_assets = page.evaluate('''async () => {
          const canvas = document.createElement('canvas'); canvas.width = canvas.height = 128;
          const ctx = canvas.getContext('2d', {willReadFrequently: true});
          for (const beast of HU_GAME.BEASTS.ALL) {
            const image = new Image(); image.src = HU_ASSETS.beastIcon(beast.icon); await image.decode();
            if (image.naturalWidth !== 128 || image.naturalHeight !== 128) throw new Error('Sai kích thước ảnh: ' + beast.id);
            ctx.clearRect(0, 0, 128, 128); ctx.drawImage(image, 0, 0);
            const pixels = ctx.getImageData(0, 0, 128, 128).data; let filled = 0;
            for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
              const alpha = pixels[(y * 128 + x) * 4 + 3];
              if (alpha) filled++;
              if (alpha && (x < 4 || y < 4 || x >= 124 || y >= 124)) throw new Error('Ảnh chạm mép cắt: ' + beast.id);
            }
            if (filled < 1000) throw new Error('Ảnh linh thú rỗng: ' + beast.id);
          }
          return HU_GAME.BEASTS.ALL.length;
        }''')
        assert page.locator('[data-act="beastTame"]').inner_text() == 'Kết linh khế miễn phí'
        screenshot(page, folder, label + '-first-contract')

        # Hợp đồng đầu tiên miễn phí, dưỡng thành tới trần cảnh giới đầu.
        tap(page.locator('[data-act="beastTame"]'), touch)
        page.wait_for_function('() => HU_UI.s().beasts?.active === "ngoc_tho"')
        for level in [2, 3]:
            tap(page.locator('[data-act="beastTrain"]'), touch)
            page.wait_for_function('(level) => HU_UI.s().beasts.owned.ngoc_tho.level === level', arg=level)
        assert page.locator('[data-act="beastTrain"]').is_disabled()
        assert 'đại cảnh giới' in page.locator('.beast-reason').inner_text()
        screenshot(page, folder, label + '-trained')

        # Có thể xem con bị khóa, nhưng không thể kết khế hoặc tiêu tiền.
        tap(page.locator('.beast-tile[data-id="phuong_hoang"]'), touch)
        assert page.locator('[data-act="beastTame"]').is_disabled()
        assert 'Cần đạt' in page.locator('.beast-reason').inner_text()

        # Con thứ hai phải trả giá, xuất chiến chỉ thay một con.
        tap(page.locator('.beast-tile[data-id="bach_ho"]'), touch)
        assert 'miễn phí' not in page.locator('[data-act="beastTame"]').inner_text()
        tap(page.locator('[data-act="beastTame"]'), touch)
        page.wait_for_function('() => !!HU_UI.s().beasts.owned.bach_ho')
        assert page.evaluate('() => HU_UI.s().beasts.active') == 'ngoc_tho'
        tap(page.locator('[data-act="beastDeploy"]'), touch)
        page.wait_for_function('() => HU_UI.s().beasts.active === "bach_ho"')
        tap(page.locator('[data-act="beastRecall"]'), touch)
        page.wait_for_function('() => !HU_UI.s().beasts.active')
        tap(page.locator('[data-act="beastDeploy"]'), touch)
        page.wait_for_function('() => HU_UI.s().beasts.active === "bach_ho"')
        tap(page.locator('[data-act="beastFilter"][data-filter="owned"]'), touch)
        assert page.locator('.beast-tile').count() == 2
        screenshot(page, folder, label + '-collection')

        # Tải lại từ máy chủ; không sửa state trong trình duyệt.
        page.reload(wait_until='domcontentloaded')
        page.locator('#loading').wait_for(state='hidden', timeout=45000)
        page.locator('#menuStart').wait_for(state='visible', timeout=30000)
        tap(page.locator('#menuStart'), touch)
        ready(page)
        assert page.evaluate('() => HU_UI.s().beasts.active') == 'bach_ho'
        assert page.evaluate('() => HU_UI.s().beasts.owned.ngoc_tho.level') == 3
        if collection_only:
            assert not errors, errors
            assert not failed_assets, failed_assets
            return {'viewport': f'{width}x{height}', 'touch': touch, 'beasts': 25,
                    'cropped_assets': cropped_assets, 'character_menu': True,
                    'contract_train_deploy_recall': True, 'saved_after_reload': True,
                    'page_errors': errors, 'failed_assets': failed_assets}

        # Công pháp dùng ảnh sách, từng chiêu có icon riêng; vào bí cảnh thật
        # để xem thanh chiêu và linh thú trợ chiến qua sân khấu dùng chung.
        manual = page.evaluate('''async () => {
          await HU_UI.command('sell', {code: HU_GAME.pill(7)});
          const H = HU_GAME, g = HU_UI.g();
          // Kệ hàng xoay theo đạo hữu và giờ: mua sách thực sự đang bán.
          const codes = g.shopStock(g.s.lastUpdate).filter(code => {
            const x = H.item(code);
            return x.kind === 'BT' && H.MANUALS.school(x) === 'ngoai' && !x.system2
              && !g.s.learned[code] && H.F.shop_buy_price(g.price(code)) <= g.s.stone;
          }).sort((a, b) => H.MANUALS.skillCount(H.item(b)) - H.MANUALS.skillCount(H.item(a)));
          const code = codes[0];
          if (!code) throw Error('Kệ hàng thiếu công pháp ngoại tu phù hợp để kiểm thử');
          await HU_UI.command('buy', {code});
          await HU_UI.command('learn', {code});
          if (!HU_UI.s().activeManuals.includes(code)) {
            if (HU_UI.g().manualRoom('ngoai') <= 0) {
              const old = HU_UI.s().activeManuals.find(k => H.MANUALS.school(H.item(k)) === 'ngoai');
              await HU_UI.command('activate', {code: old});
            }
            await HU_UI.command('activate', {code});
          }
          HU_UI.go('character:skills');
          const count = H.MANUALS.skillCount(H.item(code)), index = count - 1;
          return {code, count, index, cooldown: 'm:' + H.MANUALS.cooldownKey(code, index)};
        }''')
        tap(page.locator('#manual-tab-ngoai'), touch)
        book = page.locator(f'.manual-book[data-select="{manual["code"]}"]')
        book.wait_for(state='visible')
        book_icons = page.locator('.manual-book > img, .manual-equipped-slot > img')
        assert book_icons.count() >= 3
        for icon in book_icons.all():
            assert '/cong_phap/' in ((icon.get_attribute('src') or '') + (icon.get_attribute('style') or ''))
            assert 'skill-art' not in (icon.get_attribute('class') or '')
        tap(book, touch)
        tip = page.locator('#itemTip.manual-tip')
        tip.wait_for(state='visible')
        skills = tip.locator(f'.manual-skill-set[data-manual-skills="{manual["code"]}"]')
        assert skills.count() == 1
        assert 1 <= manual['count'] <= 5
        assert skills.locator('.manual-skill-preview').count() == manual['count']
        assert len(set(skills.locator('.manual-skill-preview .skill-art').evaluate_all('icons => icons.map(i => i.dataset.skillIcon)'))) == manual['count']
        tap(skills.locator('summary'), touch)
        assert skills.locator('.manual-skill-entry:visible').count() == manual['count']
        check_skill_atlas(page)
        screenshot(page, folder, label + '-skills')
        tap(tip.locator('[data-act="itemTipClose"]'), touch)
        tip.wait_for(state='hidden')
        page.evaluate('''async () => {
          await HU_UI.command('enterDungeon', {id: 'moc'});
          HU_UI.battlePage.resume();
        }''')
        page.locator('#battlePage .battle-pet').wait_for(state='visible')
        assert 'Cửu Vĩ Bạch Hồ' in page.locator('#battlePage .battle-pet').inner_text()
        assert page.locator('#battlePage .battle-manual .skill-art').count() >= 1
        assert page.locator(f'#battlePage .battle-technique-group[data-manual="{manual["code"]}"] .battle-manual').count() == manual['count']
        page.wait_for_function('() => [...document.querySelectorAll("#battlePage .battle-pet img")].every(i => i.complete && i.naturalWidth > 0)')
        check_skill_atlas(page)
        page.wait_for_function('() => [...document.querySelectorAll("#battlePage .battle-sprite")].every(i => i.complete && i.naturalWidth >= 32)')
        assert page.evaluate('''() => {
          const stage = document.querySelector('#battlePage .battle-stage').getBoundingClientRect();
          return [...document.querySelectorAll('#battlePage .battle-pet, #battlePage .battle-sprite')].every(e => {
            const r = e.getBoundingClientRect();
            return r.height > 0 && r.top >= stage.top && r.bottom <= stage.bottom;
          });
        }'''), 'Linh thú hoặc nhân vật bị cắt khỏi sân chiến đấu'
        screenshot(page, folder, label + '-battle')
        tap(page.locator(f'#battlePage .battle-manual[data-code="{manual["code"]}"][data-skill-index="{manual["index"]}"]'), touch)
        page.wait_for_function('(key) => HU_UI.s().dungeon.run.cd[key] > 0', arg=manual['cooldown'])
        assert skill_commands[-1]['payload']['code'] == manual['code']
        assert skill_commands[-1]['payload']['skillIndex'] == manual['index']
        page.evaluate('() => HU_UI.go("character:beasts")')
        page.locator('.beast-panel').wait_for(state='visible')
        assert page.locator('[data-act="beastRecall"]').is_disabled()
        assert page.locator('[data-act="beastTrain"]').is_disabled()
        assert 'kết thúc giao chiến' in page.locator('.beast-reason').inner_text()
        assert not errors, errors
        assert not failed_assets, failed_assets
        assert skill_assets == {URL + '/media/assets/ui/skills/skill_atlas.webp'}, skill_assets
        for name in ['tameBeast', 'trainBeast', 'deployBeast', 'recallBeast']:
            assert name in commands
        return {'viewport': f'{width}x{height}', 'touch': touch, 'reduced_motion': True, 'beasts': 25,
                'contract_train_deploy_recall': True, 'saved_after_reload': True, 'battle_pet_and_skill_icons': True,
                'manual_skills_match_quality': manual,
                'manual_book_icons': True,
                'skill_atlas_32px': True,
                'skill_atlas_requests': len(skill_assets),
                'page_errors': errors, 'failed_assets': failed_assets}
    except Exception:
        page.screenshot(path=str(folder / (label + '-FAILED.png')))
        (folder / (label + '-FAILED.txt')).write_text(page.locator('body').inner_text())
        debug = page.evaluate('''() => ({
          sprites: [...document.querySelectorAll('#battlePage .battle-sprite')].map(i => ({id: i.id, src: i.getAttribute('src'), width: i.naturalWidth, height: i.naturalHeight, complete: i.complete})),
          hero: window.HU_UI?.s ? {gender: HU_UI.s().gender, path: HU_UI.s().path, src: HU_ASSETS.heroSrc(HU_UI.s().gender, HU_UI.s().realm, 'dung_chien', 0, HU_UI.s().path)} : null,
          packs: (window.HU_PACKS || []).map(p => ({file: p.file, prefix: p.prefix})),
          requests: performance.getEntriesByType('resource').filter(e => /\\.bin|dung_chien/.test(e.name)).map(e => ({name: e.name, size: e.transferSize}))
        })''')
        (folder / (label + '-FAILED.json')).write_text(json.dumps(debug, ensure_ascii=False, indent=2))
        raise
    finally:
        context.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--chromium-bin', help='Đường dẫn Chromium hệ thống; mặc định dùng bản của Playwright')
    parser.add_argument('--output', default='/tmp/hugioi-beasts-proof')
    parser.add_argument('--start-server', action='store_true')
    parser.add_argument('--collection-only', action='store_true', help='Chỉ kiểm tra ảnh, menu và dưỡng thành linh thú')
    parser.add_argument('--width', type=int)
    parser.add_argument('--height', type=int)
    args = parser.parse_args()
    folder = Path(args.output).resolve()
    folder.mkdir(parents=True, exist_ok=True)
    report, server = [], None
    with (folder / 'server.log').open('w') as log:
        try:
            if args.start_server:
                server = subprocess.Popen(['node', 'tools/online-ci-server.cjs'], cwd=ROOT,
                                          env={**os.environ, 'HU_CI_DIST': '1', 'PORT': '8001'},
                                          stdout=log, stderr=subprocess.STDOUT)
            for attempt in range(60):
                if server and server.poll() is not None:
                    raise RuntimeError('CI server failed to start; see server.log')
                try:
                    with urlopen(URL + '/index.html', timeout=1) as response:
                        assert response.status == 200
                    break
                except OSError:
                    time.sleep(.1)
            else:
                raise RuntimeError('CI server unavailable at ' + URL)
            with sync_playwright() as playwright:
                options = {'args': ['--no-sandbox']}
                if args.chromium_bin:
                    options['executable_path'] = args.chromium_bin
                browser = playwright.chromium.launch(**options)
                try:
                    sizes = [(args.width, args.height)] if args.width and args.height else [(375, 667), (844, 390), (1440, 900)]
                    for width, height in sizes:
                        result = run(browser, width, height, folder, args.collection_only)
                        report.append(result)
                        (folder / (f'chromium-{width}x{height}-report.json')).write_text(json.dumps(result, ensure_ascii=False, indent=2))
                        (folder / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2))
                        print(json.dumps(result, ensure_ascii=False), flush=True)
                finally:
                    browser.close()
            (folder / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2))
        finally:
            if server:
                server.terminate()
                server.wait(timeout=10)
