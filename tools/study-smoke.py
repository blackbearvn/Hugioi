#!/usr/bin/env python3
"""Playtest Tham ngộ against tools/study-fixture.cjs, with real API commands.

Auth/chat are local CI fixtures. Only the local fixture adjusts time and places a
book near 100%; every purchase, use, lecture, retreat and transmission uses UI.
Requires Playwright Python and Chromium; no production account is accessed.
"""
import argparse
import importlib.util
import json
import traceback
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('ui_proof', Path(__file__).with_name('ui-proof.py'))
proof = importlib.util.module_from_spec(spec)
spec.loader.exec_module(proof)


def enter(page, url, touch, resume=False):
    page.goto(url, wait_until='domcontentloaded')
    page.locator('#loading').wait_for(state='hidden', timeout=45000)
    if not resume and page.locator('#authGate').is_visible():
        page.locator('[data-auth-view="login"]').click()
        page.locator('#authEmail').fill('ci@example.invalid')
        page.locator('#authPassword').fill('ci-test-password-1234')
        page.locator('#authSubmit').tap() if touch else page.locator('#authSubmit').click()
    page.locator('#mainMenu').wait_for(state='visible', timeout=20000)
    page.locator('#menuStart').tap() if touch else page.locator('#menuStart').click()
    page.locator('#gameLoading').wait_for(state='hidden', timeout=45000)
    page.locator('#menu button').first.wait_for(state='visible', timeout=25000)
    if page.locator('#noviceGuideHide:visible').count():
        page.locator('#noviceGuideHide').click()


def run_case(browser, args, name, width, height, touch, body=False):
    context = browser.new_context(viewport={'width': width, 'height': height}, has_touch=touch,
                                  is_mobile=touch, reduced_motion='reduce')
    page = context.new_page()
    page.set_default_timeout(12000)
    record = {'case': name, 'viewport': [width, height], 'touch': touch, 'path': 'the' if body else 'phap',
              'checks': [], 'commands': [], 'pageErrors': [], 'consoleErrors': [], 'httpErrors': [], 'screenshots': []}
    page.on('pageerror', lambda error: record['pageErrors'].append(str(error)))
    page.on('console', lambda message: record['consoleErrors'].append(message.text) if message.type == 'error' else None)
    page.on('response', lambda response: record['httpErrors'].append({'url': response.url, 'status': response.status})
            if response.status >= 400 else None)
    proof.mock_ci_config(page, args.url)
    proof.mock_supabase(page, name)
    proof.mock_ci_chat(page, args.url)
    endpoint = args.url + '/__study/ci-access-token-' + name

    def check(label, condition, evidence=None):
        record['checks'].append({'name': label, 'passed': bool(condition), 'evidence': evidence})
        assert condition, label + ': ' + str(evidence)
        print(name + ': ' + label, flush=True)

    def state():
        return page.evaluate('()=>HU_UI.s()')

    def click(selector):
        node = page.locator(selector).first
        node.scroll_into_view_if_needed()
        node.tap() if touch else node.click()

    def command(selector, condition):
        with page.expect_response(lambda r: r.url.endswith('/commands')) as pending:
            click(selector)
        response = pending.value
        payload = response.request.post_data_json
        record['commands'].append({'type': payload['type'], 'payload': payload['payload'], 'status': response.status})
        assert response.status == 200, response.text()
        page.wait_for_function(condition)

    def fixture(payload):
        response = page.request.post(endpoint, data=payload)
        assert response.ok, response.text()
        page.evaluate('async()=>{await HU_UI.session.synchronize(true);HU_UI.refresh()}')
        return response.json()['snapshot']['state']

    def details(group, opened=True):
        node = page.locator('[data-study-details="' + group + '"]')
        if (node.get_attribute('open') is not None) != opened:
            click('[data-study-details="' + group + '"] > summary')
        page.wait_for_function('(v)=>!!document.querySelector(`[data-study-details="${v[0]}"]`)?.open===v[1]', arg=[group, opened])

    def snap(label):
        # Let transient purchase/retreat notifications finish, then capture the
        # heading and selected book rather than the last scrolled action button.
        page.mouse.move(1, 1)
        page.wait_for_function('()=>!document.querySelector("#toast .toast-item")')
        page.evaluate('''()=>{
          const win=[...document.querySelectorAll('.win[data-window="retreat"]')]
            .find(e=>e.getClientRects().length);
          win?.querySelector('.win-body')?.scrollTo(0,0);
          win?.scrollTo(0,0);
          document.scrollingElement?.scrollTo(0,0);
        }''')
        path = args.out / (name + '-' + label + '.png')
        page.screenshot(path=str(path), animations='disabled')
        record['screenshots'].append(path.name)

    def probe(label):
        data = page.evaluate('''()=>{
          const win=[...document.querySelectorAll('.win[data-window="retreat"]')]
            .find(e=>e.getClientRects().length);
          if(!win) throw Error('Visible retreat pane missing');
          const nodes=[...win.querySelectorAll('.study-mode button,.study-actions button,[data-study-book],.study-details summary')]
            .filter(e=>e.getClientRects().length);
          return {document:[document.documentElement.scrollWidth,innerWidth],
            pane:[win.scrollWidth,win.clientWidth],
            targets:nodes.map(e=>({text:e.textContent.trim(),height:e.getBoundingClientRect().height,width:e.getBoundingClientRect().width})),
            broken:[...win.querySelectorAll('img')].filter(e=>e.complete&&!e.naturalWidth).map(e=>e.src)};
        }''')
        check(label + ' layout/assets/44px', data['document'][0] <= data['document'][1] + 1
              and data['pane'][1] > 0 and data['pane'][0] <= data['pane'][1] + 1 and not data['broken']
              and len(data['targets']) > 0
              and all(n['height'] >= 43.9 and n['width'] >= 43.9 for n in data['targets']), data)

    try:
        seed_response = page.request.get(endpoint)
        assert seed_response.ok, seed_response.text()
        seeded = seed_response.json()
        key = seeded['code']
        enter(page, args.url, touch)
        proof.open_page(page, 'character')
        proof.set_tab(page, 'character', 'skills')
        # Locate either Ngoại tu or Nội tu without changing the learned/equipped state.
        for school in ['ngoai', 'noi']:
            click('[data-act="manualSchool"][data-school="' + school + '"]')
            if page.locator('.manual-book[data-select="' + key + '"]').count():
                break
        click('.manual-book[data-select="' + key + '"]')
        click('[data-act="retreatStudy"]')
        page.locator('[data-study-book]').wait_for()
        check('book tooltip opens preparation for selected book', page.locator('[data-study-book]').input_value() == key)
        check('full cultivation resource permits study', state()['qi'] > 0 and page.locator('[data-act="retreatStart"]').first.is_enabled())
        if not body:
            check('unequipped book remains eligible', key not in state()['activeManuals'])
            select = page.locator('[data-study-book]')
            select.focus(); select.press('ArrowDown'); select.press('Enter')
            select = page.locator('[data-study-book]')
            select.select_option(key)
            check('book picker preserves keyboard focus', page.locator('[data-study-book]').evaluate('(e)=>e===document.activeElement'))
        details('sources')
        probe('preparation')
        check('high tier source visibly locked', page.locator('[data-act="studyBuy"][data-code="GFT-STUDY-006"]').is_disabled())
        for code in ['PILL-STUDY-001', 'GFT-STUDY-001']:
            command('[data-act="studyBuy"][data-code="' + code + '"]', '()=>HU_UI.g().count("' + code + '")===1')
            command('[data-act="consume"][data-code="' + code + '"]', '()=>HU_UI.g().count("' + code + '")===0')
        check('pill and acquired insight applied', state()['study']['pill']['remaining'] == 7200
              and state()['study']['families']['minh_tam'] == 1)
        details('sources', False); details('mentors')
        command('[data-act="studyMentor"][data-action="lecture"]', '()=>!!HU_UI.s().study.lecture')
        check('duplicate lecture locked', page.locator('[data-act="studyMentor"][data-action="lecture"]').is_disabled())
        check('transmission requires mastery', page.locator('[data-act="studyMentor"][data-action="transmission"]').is_disabled())
        page.evaluate('async()=>{await HU_UI.session.synchronize(true);HU_UI.refresh()}')
        check('expanded mentor details survive sync', page.locator('[data-study-details="mentors"]').get_attribute('open') is not None)
        probe('mentors'); snap('preparation')
        before = state()
        command('[data-act="retreatStart"][data-duration="7200"]', '()=>HU_UI.s().retreat.active?.mode==="study"')
        fixture({'action': 'advance', 'seconds': 20})
        after = state()
        check('online learns selected book and spends support time', after['learned'][key] > before['learned'][key]
              and after['study']['pill']['remaining'] == 7180 and after['study']['lecture']['remaining'] == 7180)
        if not body:
            check('other active book gains no mastery during focus', after['learned']['BT-013'] == before['learned']['BT-013'])
        snap('active')
        enter(page, args.url, touch, resume=True)
        proof.open_page(page, 'retreat')
        loaded = state()
        check('reload preserves focus/progress/support', loaded['retreat']['active']['code'] == key
              and loaded['learned'][key] == after['learned'][key] and loaded['study'] == after['study'])
        fixture({'action': 'advance', 'seconds': 3600})
        paused = state()
        check('offline freezes mastery, age and supports; moves session end', paused['learned'][key] == loaded['learned'][key]
              and paused['age'] == loaded['age'] and paused['study'] == loaded['study']
              and paused['retreat']['active']['end'] == loaded['retreat']['active']['end'] + 3600000)
        command('[data-act="retreatStop"]', '()=>HU_UI.s().retreat.report?.reason==="manual"')
        check('early exit keeps mastery', state()['learned'][key] == paused['learned'][key])
        snap('report')
        command('[data-act="retreatAcknowledge"]', '()=>!HU_UI.s().retreat.report')
        fixture({'action': 'near'})
        # UI view is transient after reload; choose Tham ngộ through its mode control.
        click('[data-act="retreatMode"][data-mode="study"]')
        page.locator('[data-study-book]').select_option(key)
        command('[data-act="retreatStart"][data-duration="1800"]', '()=>HU_UI.s().retreat.active?.mode==="study"')
        fixture({'action': 'advance', 'seconds': 20})
        mastered = state()
        check('100% automatically ends session and clears bound lecture', mastered['learned'][key] == 1
              and mastered['retreat']['active'] is None and mastered['retreat']['report']['reason'] == 'mastered'
              and mastered['study']['lecture'] is None and mastered['study']['pill']['remaining'] > 0)
        check('existing enlightenment path remains accessible', page.locator('[data-go="character:skills"]').is_visible())
        command('[data-act="retreatAcknowledge"]', '()=>!HU_UI.s().retreat.report')
        # The picker defaults to another unfinished book when present: select the completed one.
        page.locator('[data-study-book]').select_option(key)
        details('mentors')
        check('completed book cannot buy a lecture', page.locator('[data-act="studyMentor"][data-action="lecture"]').is_disabled())
        command('[data-act="studyMentor"][data-action="transmission"]', '()=>HU_UI.g().insightInfo().acquired===2')
        check('one transmission per mentor', page.locator('[data-act="studyMentor"][data-action="transmission"]').is_disabled())
        probe('after completion')
        check('no runtime, console or HTTP errors', not record['pageErrors'] and not record['consoleErrors']
              and not record['httpErrors'], {'page': record['pageErrors'], 'console': record['consoleErrors'],
                                           'http': record['httpErrors']})
        record['passed'] = True
    except Exception as error:
        record['passed'] = False; record['error'] = str(error); record['traceback'] = traceback.format_exc()
        snap('failure')
        print(record['traceback'], flush=True)
    finally:
        context.close()
    return record


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--url', default='http://127.0.0.1:8001')
    parser.add_argument('--chromium-bin', default='/usr/bin/chromium')
    parser.add_argument('--out', type=Path, default=Path('docs/reviews/evidence/2026-12-07-tham-ngo'))
    parser.add_argument('--case', choices=['desktop', 'mobile', 'narrow', 'body'])
    args = parser.parse_args()
    assert urlsplit(args.url).hostname == '127.0.0.1' and urlsplit(args.url).port == 8001
    args.out.mkdir(parents=True, exist_ok=True)
    cases = [('desktop', 1366, 900, False, False), ('mobile', 390, 844, True, False),
             ('narrow', 320, 700, True, False), ('body', 844, 390, True, True)]
    results = []
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=args.chromium_bin, args=['--no-sandbox'])
        for name, w, h, touch, body in cases:
            if args.case and name != args.case:
                continue
            results.append(run_case(browser, args, 'study_' + name, w, h, touch, body))
        browser.close()
    target = args.out / ((args.case + '.json') if args.case else 'browser.json')
    target.write_text(json.dumps(results, indent=2, ensure_ascii=False))
    print(f'{sum(len(r["checks"]) for r in results)} checks / {sum(len(r["commands"]) for r in results)} commands; evidence {target}')
    assert all(r['passed'] for r in results), 'Playtest failed; see JSON/screenshots'


if __name__ == '__main__':
    main()
