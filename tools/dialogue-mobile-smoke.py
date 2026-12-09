#!/usr/bin/env python3
"""Kiểm tra chạm hội thoại bằng Chromium/WebKit, dùng mã UI và CSS thật.

Không cần tài khoản hay máy chủ: Playwright phục vụ các tệp local qua route.
python tools/dialogue-mobile-smoke.py --browser chromium --chromium-bin /usr/bin/chromium
python tools/dialogue-mobile-smoke.py --browser webkit
"""
import argparse
import json
import mimetypes
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
ORIGIN = 'http://127.0.0.1:8001'
BOOT = """
import story from '/data/story.js';
import chain from '/data/quest-chain.js';
import questRules from '/engine/rules/quest-chain.js';
const questAPI = {Game: class {}};
questRules.install(questAPI);
const s = {name: 'Vân Tịch', gender: 'nam', realm: 0, path: 'phap', zone: 0, npcAffinities: {NPC001: 100}, story: {read: {}, flags: {}}};
const f = window.dialogueTest = {s, story, chain, calls: [], errors: [], reduced: true, mode: 'success'};
f.result = value => {
  if (f.mode === 'pending') return new Promise((resolve, reject) => {
    f.resolve = () => resolve(value); f.reject = () => reject(Error('Thử lại lựa chọn'));
  });
  if (f.mode === 'reject') return Promise.reject(Error('Thử lại lựa chọn'));
  return Promise.resolve(value);
};
window.HU_GAME = {
  STORY: story, QUEST_CHAIN: chain,
  DESIGN: {npc: {NPC001: {'tên NPC': 'Trần Minh', 'bối cảnh': 'Người dẫn đường ở Lạc Phong.',
    'ảnh': '/media/assets/characters/npcs/ha_gioi/tran_minh.webp'}}},
  chainStatus: () => 'ready', chainStage: (_, id) => chain.QUESTS[id].first, chainLines: questAPI.chainLines,
  F: {REALMS: ['Luyện Khí']}
};
window.HU_UI = {
  kit: {esc: v => String(v ?? '').replace(/[&<>"']/g, c =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))},
  s: () => s, isReduced: () => f.reduced, action() {},
  safe: fn => {try {return Promise.resolve(fn()).catch(e => f.errors.push(e.message));}
    catch(e) {f.errors.push(e.message);}},
  command: async (type, payload) => {
    f.calls.push({type, payload});
    const value = await f.result(null);
    s.story.read[payload.id] = true;
    if (payload.option) s.story.flags[payload.id] = payload.option;
    return value;
  }
};
await import('/client/ui/dialogue.js');
await import('/client/ui/quest-board.js');
f.open = (id = 'mq_01_s1', count = 0) => {
  f.calls = []; f.errors = []; f.mode = 'success';
  const stage = chain.STAGES[id];
  const choices = count ? Array.from({length: count}, (_, i) =>
    ({id: 'option-' + i, text: stage.choices[i % stage.choices.length].text.repeat(3)})) : stage.choices;
  HU_UI.dialogue.openScene({
    scene: {bg: stage.bg, lines: stage.lines}, choices,
    onChoose: option => {f.calls.push(option); return f.result({
      lines: [{who: 'narrator', text: 'Ngươi đã chọn lời đáp.'}], choices: null
    });}
  });
};
f.speakers = () => HU_UI.dialogue.openScene({ title: 'Hẹn dưới sơn môn', place: 'Thanh Vân Sơn Môn',
  scene: { bg: 'duong_nui', lines: [
    {who: 'player', text: 'Ta vừa đi qua khe đá. Tô đạo hữu, nàng đã tìm được tin tức của sư đệ chưa?'},
    {who: 'Tô Vân Hân', text: 'Chưa. Nhưng ngươi quay lại là tốt rồi. Cùng ta xuống dưới xem một lần nữa nhé.'},
    {who: 'narrator', text: 'Gió từ khe núi đưa hơi lạnh qua bậc đá. Hai người thu lại tay áo rồi cùng bước xuống.'}
  ] }
});
f.ready = true;
"""


def run(browser, label, folder):
    index = (ROOT / 'index.html').read_text()
    css = '\n'.join((ROOT / path).read_text() for path in re.findall(r'href="(css/[^"?]+)', index))
    html = ('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            '<style>' + css + '</style><button id="returnFocus">Trở về</button>'
            '<script type="module" src="/__dialogue-test.js"></script>')
    context = browser.new_context(viewport={'width': 390, 'height': 844}, has_touch=True,
                                  is_mobile=True, device_scale_factor=1)
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))

    def route(request):
        url = request.request.url
        path = url.split('?', 1)[0].removeprefix(ORIGIN)
        if path == '/__dialogue-test':
            return request.fulfill(content_type='text/html', body=html)
        if path == '/__dialogue-test.js':
            return request.fulfill(content_type='text/javascript', body=BOOT)
        file = (ROOT / path.lstrip('/')).resolve()
        if file.is_relative_to(ROOT) and file.is_file() and path.startswith(('/client/ui/', '/engine/', '/data/', '/media/')):
            mime = 'text/javascript' if file.suffix == '.js' else mimetypes.guess_type(file)[0]
            return request.fulfill(content_type=mime or 'application/octet-stream', body=file.read_bytes())
        request.abort()

    context.route('**/*', route)
    page.goto(ORIGIN + '/__dialogue-test')
    try:
        page.wait_for_function('() => window.dialogueTest?.ready', timeout=10000)
    except Exception:
        print(json.dumps({'browser': label, 'boot_errors': errors}, ensure_ascii=False))
        raise
    report = []
    for width, height in [(320, 568), (375, 667), (390, 844), (844, 390), (1440, 900)]:
        page.set_viewport_size({'width': width, 'height': height})
        page.evaluate('() => dialogueTest.speakers()')
        for speaker in ['player', 'npc']:
            assert page.locator('.hu-scene').get_attribute('data-speaker') == speaker
            assert page.locator('.hu-scene-face').is_visible()
            geometry = page.locator('.hu-scene-face').evaluate('''e => {
              const f=e.getBoundingClientRect(), b=document.querySelector('.hu-scene-box').getBoundingClientRect();
              return {left:f.left, right:f.right, top:f.top, bottom:f.bottom, boxLeft:b.left, boxRight:b.right, boxTop:b.top};
            }''')
            assert geometry['top'] < geometry['boxTop'] < geometry['bottom'], geometry
            assert geometry['left'] < geometry['boxLeft'] if speaker == 'player' else geometry['right'] > geometry['boxRight']
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.evaluate('() => document.fonts.ready')
            page.wait_for_timeout(100)
            page.screenshot(path=str(folder / f'{label}-{width}x{height}-{speaker}.png'))
            page.locator('.hu-scene-box').tap()
        assert page.locator('.hu-scene').get_attribute('data-speaker') == 'narrator'
        assert page.locator('.hu-scene-face').is_hidden()
        for option in range(3):
            page.evaluate("() => dialogueTest.open()")
            page.locator('[data-scene="skip"]').tap()
            assert page.locator('.hu-scene-choices').is_visible()
            assert page.evaluate("getComputedStyle(document.querySelector('.hu-scene')).position") == 'fixed'
            assert page.evaluate('''() => {
              const face=document.querySelector('.hu-scene-face'), choices=document.querySelector('.hu-scene-choices');
              if(face.hidden) return true;
              const f=face.getBoundingClientRect(),c=choices.getBoundingClientRect();
              return f.right<=c.left || c.right<=f.left || f.bottom<=c.top || c.bottom<=f.top;
            }'''), 'Portrait overlaps answer text'
            page.locator('.hu-scene-choice').nth(option).scroll_into_view_if_needed()
            hit = page.locator('.hu-scene-choice').nth(option).evaluate("""e => {
              const r=e.getBoundingClientRect(), hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
              return r.height >= 48 && e.contains(hit);
            }""")
            assert hit, f'{label} {width}x{height}: choice {option} is clipped or covered'
            if option == 0:
                page.screenshot(path=str(folder / f'{label}-{width}x{height}-choices.png'))
            page.locator('.hu-scene-choice').nth(option).tap()
            page.wait_for_function('() => dialogueTest.calls.length === 1')
            assert page.evaluate('dialogueTest.calls[0]') == ['A', 'B', 'C'][option]
        report.append({'viewport': f'{width}x{height}', 'single_tap_all_choices': True, 'alternating_portraits': True, 'portrait_above_box': True})

    # Cả khung trò chuyện NPC cũng đổi bên và lấy chân dung đạo thân hiện tại.
    page.evaluate('() => HU_UI.dialogue.closeScene()')
    for width, height in [(375, 667), (1440, 900)]:
        page.set_viewport_size({'width': width, 'height': height})
        page.evaluate('() => HU_UI.dialogue.openNpc("NPC001")')
        page.locator('[data-dialogue="topic"][data-id="npc-NPC001-tri-ky"]').tap()
        host = page.locator('.hu-dialogue.is-conversation')
        for speaker in ['narrator', 'npc', 'player']:
            assert host.get_attribute('data-speaker') == speaker
            face = host.locator('.hu-dialogue-face')
            if speaker == 'narrator':
                assert face.is_hidden()
            else:
                assert face.is_visible()
                assert face.evaluate('''e => {
                  const f=e.getBoundingClientRect(), b=document.querySelector('.hu-dialogue.is-conversation .hu-dialogue-frame').getBoundingClientRect();
                  const player=e.closest('.hu-dialogue').dataset.speaker==='player';
                  return f.top<b.top && f.bottom>b.top && (player ? f.left<b.left : f.right>b.right);
                }''')
            page.screenshot(path=str(folder / f'{label}-{width}x{height}-conversation-{speaker}.png'))
            host.locator('button[data-dialogue="next"]').tap()
        page.evaluate('() => HU_UI.dialogue.close()')

    # Hiện chữ: một lần chạm đầu chỉ hiện hết, lần sau mới đổi người nói.
    page.evaluate('() => {dialogueTest.reduced=false;dialogueTest.speakers()}')
    page.locator('.hu-scene-box').tap()
    assert page.locator('.hu-scene').get_attribute('data-speaker') == 'player'
    assert page.locator('.hu-typewriter-ink').count() == 0
    page.locator('.hu-scene-box').tap()
    assert page.locator('.hu-scene').get_attribute('data-speaker') == 'npc'
    page.evaluate('() => {dialogueTest.reduced=true;HU_UI.dialogue.closeScene()}')

    # Chạm cuộn bằng ngón tay; chuyển lượt phải trở về đầu danh sách.
    page.set_viewport_size({'width': 375, 'height': 667})
    page.evaluate('() => dialogueTest.open("mq_01_s1", 12)')
    page.locator('[data-scene="skip"]').tap()
    box = page.locator('.hu-scene-choices').bounding_box()
    for _ in range(5):
        x, y = box['x'] + box['width']/2, box['y'] + box['height'] - 25
        session = context.new_cdp_session(page) if label == 'chromium' else None
        if session:
            session.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]})
            for step in range(1, 7):
                session.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x, 'y': y-step*30}]})
            session.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
            session.detach()
        else:
            # WebKit không có CDP; xác nhận cuộn và hit testing bằng scrollTop rồi tap thật.
            page.locator('.hu-scene-choices').evaluate('e => {e.scrollTop += 220}')
    assert page.locator('.hu-scene-choices').evaluate('e => e.scrollTop > 0')
    assert page.evaluate('dialogueTest.calls.length') == 0, 'Swiping must not choose an answer'
    page.locator('.hu-scene-choices').evaluate('e => {e.scrollTop = e.scrollHeight}')
    page.locator('.hu-scene-choice').last.tap()
    page.wait_for_function('() => dialogueTest.calls.length === 1')
    page.evaluate('() => dialogueTest.open("mq_01_s1", 12)')
    page.locator('[data-scene="skip"]').tap()
    assert page.locator('.hu-scene-choices').evaluate('e => e.scrollTop') == 0

    # Phản hồi chậm, gửi trùng, lỗi thử lại và đóng/mở cảnh trong lúc chờ.
    page.evaluate('() => {dialogueTest.open(); dialogueTest.mode = "pending"}')
    page.locator('[data-scene="skip"]').tap()
    page.locator('.hu-scene-choice').first.tap()
    assert page.locator('.hu-scene-choice:disabled').count() == 3
    assert page.locator('.hu-scene-choices').get_attribute('aria-busy') == 'true'
    page.locator('.hu-scene-choice').first.dispatch_event('click')
    assert page.evaluate('dialogueTest.calls.length') == 1
    page.evaluate('() => dialogueTest.reject()')
    page.wait_for_function('() => !document.querySelector(".hu-scene-choice").disabled')
    assert page.evaluate('dialogueTest.errors.length') == 1
    page.evaluate('() => {dialogueTest.mode = "success"}')
    page.locator('.hu-scene-choice').last.tap()
    page.wait_for_function('() => dialogueTest.calls.length === 2')
    page.evaluate('() => {dialogueTest.open(); dialogueTest.mode = "pending"}')
    page.locator('[data-scene="skip"]').tap()
    page.locator('.hu-scene-choice').first.tap()
    new_scene_text = page.evaluate('''() => {
      const resolveOld = dialogueTest.resolve;
      HU_UI.dialogue.closeScene();
      dialogueTest.open('mq_03_s1');
      const text = document.querySelector('.hu-scene-text').innerText;
      resolveOld();
      return text;
    }''')
    assert new_scene_text == page.evaluate('dialogueTest.chain.STAGES.mq_03_s1.lines[0].text')
    page.wait_for_timeout(100)
    assert page.locator('.hu-scene-text').inner_text() == new_scene_text, 'Late reply replaced the new scene'

    # Khóa cuộn khi đóng bảng nhiệm vụ phía dưới; tiêu điểm vẫn ở cảnh mới.
    page.evaluate("() => {HU_UI.dialogue.closeScene(); HU_UI.questBoard.open('loc_bach_thao_linh')}")
    page.locator('[data-qb="play"][data-id="mq_01_hon_dang_bach_thao"]').tap()
    assert page.evaluate("document.body.classList.contains('hu-dialogue-open')")
    assert page.evaluate("!!document.activeElement.closest('.hu-scene')")
    page.locator('[data-scene="close"]').tap()

    # NPC: chạm lời đáp chỉ gửi một lần, giữ được khả năng thử lại.
    page.evaluate('() => {HU_UI.questBoard.close(); HU_UI.dialogue.openNpc("NPC001"); dialogueTest.calls = []}')
    page.locator('[data-dialogue="topic"][data-id="npc-NPC001-tri-ky"]').tap()
    for _ in range(page.evaluate('dialogueTest.story.NPCS.NPC001.confidant.lines.length')):
        page.locator('button[data-dialogue="next"]').tap()
    page.locator('[data-dialogue="answer"]').first.wait_for(state='visible')
    page.evaluate('() => {dialogueTest.mode = "pending"}')
    page.locator('[data-dialogue="answer"]').first.tap()
    assert page.locator('[data-dialogue="answer"]:disabled').count() == 2
    page.locator('[data-dialogue="answer"]').first.dispatch_event('click')
    assert page.evaluate('dialogueTest.calls.filter(c => c.payload?.option).length') == 1
    page.evaluate('() => dialogueTest.reject()')
    page.wait_for_function('() => !document.querySelector("[data-dialogue=answer]").disabled')
    page.evaluate('() => {dialogueTest.mode = "success"}')
    page.locator('[data-dialogue="answer"]').last.tap()
    page.locator('.hu-dialogue-reply').wait_for(state='visible')
    assert page.evaluate('dialogueTest.s.story.flags["npc-NPC001-tri-ky"]') == 'n001-tim-ve'

    assert not errors, errors
    context.close()
    return {'browser': label, 'cases': report, 'scroll_and_retry': True, 'async_scene_isolation': True,
            'quest_board_lock_and_focus': True, 'npc_choice': True, 'page_errors': errors}


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--browser', action='append', choices=['chromium', 'webkit'])
    parser.add_argument('--chromium-bin')
    parser.add_argument('--output', default='/tmp/hugioi-dialogue-mobile-proof')
    args = parser.parse_args()
    folder = Path(args.output)
    folder.mkdir(parents=True, exist_ok=True)
    report = []
    with sync_playwright() as playwright:
        for name in args.browser or ['chromium']:
            options = {'headless': True}
            if name == 'chromium':
                options.update(args=['--no-sandbox'])
                if args.chromium_bin:
                    options['executable_path'] = args.chromium_bin
            browser = getattr(playwright, name).launch(**options)
            try:
                report.append(run(browser, name, folder))
            finally:
                browser.close()
    (folder / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2))
    print(json.dumps(report, ensure_ascii=False, indent=2))
