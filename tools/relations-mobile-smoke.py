#!/usr/bin/env python3
"""Chơi hệ thống Quan hệ qua UI và API cục bộ, chụp hồ sơ trên Chromium/WebKit.

Build CI trước khi chạy; dùng --start-server để tự quản lý máy chủ in-memory.
python tools/relations-mobile-smoke.py --start-server --browser chromium --browser webkit
Không cần tài khoản thật; đăng nhập và chat dùng fixture của ui-proof.py.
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

ROOT = Path(__file__).resolve().parent.parent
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
    # Hội thoại mở đầu cuối cùng khởi chạy hướng dẫn Linh Hồ.
    guide = page.locator('#noviceGuideHide:visible')
    if guide.count():
        guide.click()


def tap(locator, touch):
    # Tap/click tự cuộn và tìm lại phần tử nếu nhịp cập nhật game thay DOM.
    locator.tap() if touch else locator.click()


def close_scene(page, touch):
    page.locator('.hu-scene').wait_for(state='visible')
    tap(page.locator('[data-scene="close"]'), touch)
    page.locator('.hu-scene').wait_for(state='hidden')


def choose_tab(page, name, touch):
    shell = page.locator('.relations-shell')
    item = shell.locator('[data-tab="' + name + '"]')
    if not item.is_visible():
        tap(shell.locator('.tabbar-toggle'), touch)
    tap(item, touch)


def select(page, who, touch):
    back = page.locator('[data-act="relationBack"]:visible')
    if back.count():
        tap(back, touch)
    tap(page.locator('.relation-person[data-id="' + who + '"]'), touch)
    page.locator('#relationDetail').wait_for(state='visible')


def equipment(page, who, weapon_name, touch, label, folder):
    panel = page.locator('.npc-loadout[data-npc="' + who + '"]')
    tap(panel.locator(':scope > summary'), touch)
    assert panel.get_attribute('open') is not None
    assert panel.locator(':scope > summary').evaluate('e => getComputedStyle(e).display') == 'flex'
    assert panel.locator('.npc-gear-piece').count() == 4
    for slot in ['weapon', 'armor', 'jewel', 'treasure']:
        assert panel.locator('.npc-gear-piece[data-slot="' + slot + '"]').count() == 1
    weapon = panel.locator('.npc-gear-piece[data-slot="weapon"]')
    assert weapon.locator(':scope > summary').evaluate('e => getComputedStyle(e).display') == 'flex'
    assert weapon_name in weapon.inner_text()
    tap(weapon.locator(':scope > summary'), touch)
    assert weapon.locator('.npc-gear-description').is_visible()
    assert weapon.locator('dd').count() > 0
    assert panel.locator('.npc-set-bonuses .is-active').count() == 2
    assert panel.locator('.npc-gear-total dd').count() == 4
    assert panel.locator('.npc-gear-piece summary').first.evaluate('e => e.getBoundingClientRect().height >= 48')
    # Nhịp vẽ lại giữ cả mục Trang bị lẫn món đang xem.
    page.evaluate('() => HU_UI.windows.render("relations")')
    assert panel.get_attribute('open') is not None
    assert weapon.get_attribute('open') is not None
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    panel.evaluate('e => e.scrollIntoView({block: "start", inline: "nearest"})')
    page.wait_for_timeout(200)
    page.screenshot(path=str(folder / (label + '-' + who + '-equipment.png')))
    panel.locator('.npc-set-bonuses').evaluate('e => e.scrollIntoView({block: "start", inline: "nearest"})')
    page.screenshot(path=str(folder / (label + '-' + who + '-equipment-bonuses.png')))


def run(browser, engine, width, height, folder):
    label = f'{engine}-{width}x{height}'
    touch = width < 1000
    context = browser.new_context(viewport={'width': width, 'height': height},
                                  has_touch=touch, is_mobile=touch, device_scale_factor=1)
    page = context.new_page()
    page.set_default_timeout(15000)
    errors, commands, social = [], [], []
    page.on('pageerror', lambda e: errors.append(str(e)))

    def request(req):
        if req.url.endswith('/commands'):
            commands.append(req.post_data_json)
        if '/social/friends' in req.url or '/social/partner' in req.url:
            social.append(req.url)

    page.on('request', request)
    local.proof.mock_ci_config(page, URL)
    local.proof.mock_supabase(page, 'relations_' + label + '_' + str(time.time_ns()))
    local.proof.mock_ci_chat(page, URL)
    try:
        # Các bài proof dùng chung API CI; Vân Lam đã được ui-proof.py tạo.
        name = {'chromium-390x844': 'Vân An', 'chromium-844x390': 'Vân Hà',
                'chromium-1440x900': 'Vân Chi', 'webkit-375x667': 'Duyên Lam'}[label]
        local.enter(page, name)
        ready(page)
        tap(page.locator('#moreMenuBtn'), touch)
        tap(page.locator('[data-more-go="relations:characters"]'), touch)
        page.locator('.relations-shell').wait_for(state='visible')
        assert page.locator('.relation-person').count() == 26
        page.evaluate('() => document.fonts.ready')
        page.wait_for_timeout(250)
        page.screenshot(path=str(folder / (label + '-list.png')))

        # Tìm không dấu, chọn hồ sơ bằng chạm, rồi quay về danh sách.
        page.locator('#relationSearch').fill('to van han')
        assert page.locator('.relation-person').count() == 1
        select(page, 'to_van_han', touch)
        assert 'Tiếp tục cốt truyện' in page.locator('#relationDetail').inner_text()
        assert page.locator('[data-kind="meet"]').is_disabled()
        assert page.locator('.relation-equipment-unknown').count() == 1
        assert page.locator('.npc-gear-piece').count() == 0
        back = page.locator('[data-act="relationBack"]:visible')
        if back.count():
            tap(back, touch)
        page.locator('#relationSearch').fill('')
        select(page, 'NPC001', touch)

        # Gặp, hỏi thăm và tặng đúng một vật phẩm qua PlayerService thật.
        tap(page.locator('[data-act="relationPin"]'), touch)
        page.wait_for_function('() => HU_UI.s().relations.contacts.NPC001?.pinned')
        tap(page.locator('[data-kind="meet"]'), touch)
        close_scene(page, touch)
        tap(page.locator('[data-kind="visit"]'), touch)
        close_scene(page, touch)
        assert page.locator('[data-kind="visit"]').is_disabled()
        page.locator('#relationGift').select_option('HERB-001')
        count_before = page.evaluate('() => HU_UI.g().count("HERB-001")')
        score_before = page.evaluate('() => HU_UI.s().npcAffinities.NPC001 || 0')
        tap(page.locator('[data-kind="gift"]'), touch)
        close_scene(page, touch)
        assert page.evaluate('() => HU_UI.g().count("HERB-001")') == count_before - 1
        assert page.evaluate('() => HU_UI.s().npcAffinities.NPC001 || 0') == score_before + 5
        assert page.evaluate('() => HU_UI.s().relations.contacts.NPC001.gifts') == 1
        assert page.locator('[data-act="relationPin"]').get_attribute('aria-pressed') == 'true'

        # Bộ lọc giữ lại đúng người đang theo dõi; chạm thẻ mở từ đầu hồ sơ.
        back = page.locator('[data-act="relationBack"]:visible')
        if back.count():
            tap(back, touch)
        tap(page.locator('[data-act="relationFilter"][data-filter="pinned"]'), touch)
        assert page.locator('.relation-person').count() == 1
        select(page, 'NPC001', touch)
        assert page.locator('.relation-profile').evaluate('e => e.getBoundingClientRect().top >= 0')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), 'Horizontal overflow'
        assert page.locator('[data-kind="visit"]').evaluate('e => e.getBoundingClientRect().height >= 44')
        page.screenshot(path=str(folder / (label + '-profile.png')))
        equipment(page, 'NPC001', 'Lạc Phong Đoản Cung', touch, label, folder)

        # Nhiệm vụ thật cập nhật người quen và ký ức trong sổ Quan hệ.
        page.evaluate('() => HU_UI.questBoard.open("loc_bach_thao_linh")')
        tap(page.locator('[data-qb="play"][data-id="mq_01_hon_dang_bach_thao"]'), touch)
        tap(page.locator('[data-scene="skip"]'), touch)
        tap(page.locator('.hu-scene-choice').first, touch)
        page.wait_for_function('() => HU_UI.s().chain.picks.mq_01_s1 === "A"')
        close_scene(page, touch)
        page.evaluate('() => HU_UI.questBoard.close()')
        guide = page.locator('#noviceGuideHide:visible')
        if guide.count():
            guide.click()
        back = page.locator('[data-act="relationBack"]:visible')
        if back.count():
            tap(back, touch)
        tap(page.locator('[data-act="relationFilter"][data-filter="all"]'), touch)
        select(page, 'to_van_han', touch)
        story_memory = page.evaluate('''() =>
          HU_GAME.RELATIONS.profiles.to_van_han.memories.find(m => m.id === 'khe-da').text
        ''')
        assert story_memory in page.locator('.relation-memory').all_inner_texts()
        assert page.locator('#relationScore').get_attribute('value') == '20'
        assert page.locator('.relation-quest').is_visible()
        page.screenshot(path=str(folder / (label + '-story.png')))
        equipment(page, 'to_van_han', 'Vân Hân Thanh Phong Kiếm', touch, label, folder)

        # Tab cộng đồng giữ điều kiện mở, không gọi API khi chưa đủ cảnh giới.
        choose_tab(page, 'online', touch)
        assert 'Luyện Khí' in page.locator('.relations-shell').inner_text()
        choose_tab(page, 'partner', touch)
        assert page.locator('.relations-shell').inner_text()
        assert not social, social
        choose_tab(page, 'characters', touch)

        # Tải lại trang, tiếp tục đạo thân: máy chủ giữ cả quà, lượt và ký ức.
        page.reload(wait_until='domcontentloaded')
        page.locator('#loading').wait_for(state='hidden', timeout=45000)
        page.locator('#menuStart').wait_for(state='visible', timeout=30000)
        tap(page.locator('#menuStart'), touch)
        ready(page)
        page.evaluate('() => HU_UI.go("relations:characters")')
        select(page, 'NPC001', touch)
        saved = page.evaluate('() => HU_UI.s().relations.contacts.NPC001')
        assert saved['pinned'] and saved['visits'] == 1 and saved['gifts'] == 1, saved
        assert page.evaluate('() => HU_UI.g().count("HERB-001")') == count_before - 1
        assert 'Hành Trang Lạc Phong' in page.locator('.npc-loadout').inner_text()
        select(page, 'to_van_han', touch)
        assert page.locator('#relationScore').get_attribute('value') == '20'
        assert story_memory in page.locator('.relation-memory').all_inner_texts()
        assert 'Vân Hân Thủ Ước' in page.locator('.npc-loadout').inner_text()
        assert not errors, errors
        return {'browser': engine, 'viewport': f'{width}x{height}', 'touch': touch,
                'characters': 26, 'real_commands_and_save': True, 'story_memory': True,
                'friend_partner_gates': True, 'npc_equipment': True, 'equipment_keeps_open': True, 'page_errors': errors}
    except Exception:
        page.screenshot(path=str(folder / (label + '-failure.png')))
        print(json.dumps({'failed': label, 'url': page.url, 'errors': errors,
                          'recent_commands': commands[-5:]}, ensure_ascii=False), flush=True)
        raise
    finally:
        context.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--browser', action='append', choices=['chromium', 'webkit'])
    parser.add_argument('--chromium-bin')
    parser.add_argument('--start-server', action='store_true')
    parser.add_argument('--output', default='/tmp/hugioi-relations-mobile-proof')
    args = parser.parse_args()
    folder = Path(args.output).resolve()
    folder.mkdir(parents=True, exist_ok=True)
    server = None
    log = (folder / 'server.log').open('w') if args.start_server else None
    try:
        if args.start_server:
            server = subprocess.Popen(['node', 'tools/online-ci-server.cjs'], cwd=ROOT,
                                      env={**os.environ, 'HU_CI_DIST': '1', 'PORT': '8001'},
                                      stdout=log, stderr=subprocess.STDOUT)
        for attempt in range(100):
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
        report = []
        with sync_playwright() as playwright:
            for name in args.browser or ['chromium']:
                options = {'headless': True}
                if name == 'chromium':
                    options['args'] = ['--no-sandbox']
                    if args.chromium_bin:
                        options['executable_path'] = args.chromium_bin
                browser = getattr(playwright, name).launch(**options)
                try:
                    sizes = [(375, 667)] if name == 'webkit' else [(390, 844), (844, 390), (1440, 900)]
                    for width, height in sizes:
                        row = run(browser, name, width, height, folder)
                        report.append(row)
                        print(json.dumps(row, ensure_ascii=False), flush=True)
                finally:
                    browser.close()
        (folder / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2))
    finally:
        if server:
            server.terminate()
            server.wait(timeout=10)
        if log:
            log.close()
