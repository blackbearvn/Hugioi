#!/usr/bin/env python3
"""Chơi/chụp ảnh game THẬT hoàn toàn local, không cần Supabase/online.

Dùng máy chủ CI in-memory (tools/online-ci-server.cjs) + mock đăng nhập của tools/ui-proof.py.
Chuẩn bị (một lần mỗi khi sửa code):
  VITE_SUPABASE_URL=https://ci-fixture.supabase.co VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_ci_fixture_only_0000 npx vite build --mode ci
  HU_CI_DIST=1 PORT=8001 node tools/online-ci-server.cjs &     # khởi động lại sau mỗi lần build
Chạy:  python3 tools/local-play.py OUT_DIR 1280 720 "Vân Tiêu" [file.js]
  -> OUT_DIR/X_1280x720.png ; file.js (tuỳ chọn) là hàm () => ... chạy trong trang, kết quả in ra JSON.
Chỉ chấp nhận máy chủ 127.0.0.1:8001; không bao giờ gọi Supabase thật.
"""
import sys, importlib.util
from playwright.sync_api import sync_playwright
spec=importlib.util.spec_from_file_location('proof',__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'ui-proof.py')); proof=importlib.util.module_from_spec(spec); spec.loader.exec_module(proof)
URL='http://127.0.0.1:8001'; S=sys.argv[1] if len(sys.argv)>1 else '.'
def enter(page, name):
    page.goto(URL, wait_until='domcontentloaded', timeout=60000)
    page.locator('#loading').wait_for(state='hidden', timeout=45000)
    if page.locator('#authGate').count() and page.locator('#authGate').is_visible():
        page.locator('[data-auth-view="login"]').click()
        page.locator('#authEmail').fill('ci@example.invalid'); page.locator('#authPassword').fill('ci-test-password-1234')
        page.locator('#authSubmit').click()
        
        page.wait_for_timeout(5000)
        page.wait_for_function("()=>{const v=id=>{const e=document.getElementById(id);return e&&!e.hidden&&e.offsetParent!==null};return v('mainMenu')||v('welcome')||v('game')}", timeout=30000)
        if page.locator('#mainMenu').is_visible(): page.locator('#menuStart').click()
        page.locator('#welcome').wait_for(state='visible', timeout=20000)
    page.locator('#nameInput').fill(name)
    # Điện thoại: màn tạo là các trang trượt, sang trang thiên phú trước khi phân bổ điểm.
    if page.evaluate("()=>!!(window.HU_UI&&HU_UI.createSlides&&HU_UI.createSlides.enabled)"):
        page.evaluate("()=>HU_UI.createSlides.go(3,true)"); page.wait_for_timeout(800)
    for _ in range(8): page.locator('#statGrid .stat-pm[data-delta="1"]:not([disabled])').first.click()
    page.locator('#startNew').click()
    page.locator('#gameLoading').wait_for(state='hidden', timeout=45000)
def skip_intro(pg):
    for _ in range(128):
        if not pg.locator('#storyIntro').count(): break
        b=pg.locator('#storyIntro button').last
        try: b.click(timeout=1500)
        except Exception: pass
        pg.wait_for_timeout(300)
    g=pg.locator('#noviceGuideHide')
    if g.count():
        try: g.click(timeout=3000)
        except Exception: pass
    # Luồng mở đầu (đường lên tông môn → sư huynh → Linh Hồ) là hội thoại toàn màn hình: Esc để bỏ qua.
    for _ in range(60):
        if not pg.locator('.hu-scene:visible').count(): break
        pg.keyboard.press('Escape'); pg.wait_for_timeout(250)
    if not pg.locator('#menu button:not(.menu-toggle)').first.is_visible() and pg.locator('#menu .menu-toggle').count():
        pg.locator('#menu .menu-toggle').click(); pg.wait_for_timeout(400)  # Esc có thể đã thu gọn menu
    pg.locator('#menu button').first.wait_for(state='visible', timeout=25000)
import json
def session(w,h,name,cb):
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--no-sandbox'])
        ctx=b.new_context(viewport={'width':w,'height':h}); pg=ctx.new_page()
        proof.mock_ci_config(pg,URL); proof.mock_supabase(pg,'s%d_%d_%d'%(w,h,abs(hash(name))%9999)); proof.mock_ci_chat(pg,URL)
        enter(pg,name); skip_intro(pg); pg.wait_for_timeout(2000); cb(pg)
if __name__=='__main__':
    W,H=int(sys.argv[2]),int(sys.argv[3]); N=sys.argv[4]
    JS=open(sys.argv[5]).read() if len(sys.argv)>5 else None
    def cb(pg):
        pg.screenshot(path='%s/X_%dx%d.png'%(S,W,H))
        if JS: print(json.dumps(pg.evaluate(JS),ensure_ascii=False,indent=0))
    session(W,H,N,cb)
