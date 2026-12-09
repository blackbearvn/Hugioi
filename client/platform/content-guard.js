import { createDevtoolsProbe, isGuardExemptHost } from './devtools-signal.js';

/* Hạn chế sao chép qua giao diện; quyền điều khiển trình duyệt vẫn thuộc người dùng. */

const root = typeof window !== 'undefined' ? window : globalThis;
const doc = root.document;
const securityDialog = doc?.getElementById('securityLock');
const probe = createDevtoolsProbe();
let armed = false, locked = false, timer = null;

const securityError = () => Object.assign(Error('Phiên chơi tạm khóa.'), { code: 'SECURITY_LOCKED', permanent: true });
const assertPlayable = () => { if (locked) throw securityError(); };
const stopProbe = () => { if (timer !== null) root.clearInterval(timer); timer = null; probe.reset(); };
const focusables = () => [...securityDialog?.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])') || []]
  .filter(el => !el.disabled && el.offsetParent !== null);

function setBackgroundInert(value) {
  if (!doc?.body) return;
  for (const child of doc.body.children) if (child !== securityDialog) {
    if (value) child.setAttribute('inert', '');
    else child.removeAttribute('inert');
  }
}

function lock() {
  if (locked) return;
  locked = true;
  stopProbe();
  setBackgroundInert(true);
  securityDialog?.removeAttribute('hidden');
  if (securityDialog && !securityDialog.open) {
    try { securityDialog.showModal(); } catch { securityDialog.setAttribute('open', ''); }
  }
  focusables()[0]?.focus({ preventScroll: true });
  const event = typeof root.CustomEvent === 'function' ? new root.CustomEvent('hu:security-locked') : new Event('hu:security-locked');
  root.dispatchEvent?.(event);
}

function frame() {
  const coarse = !!root.matchMedia?.('(pointer: coarse)')?.matches && Number(root.navigator?.maxTouchPoints) > 0;
  return {
    active: armed,
    visible: !doc?.hidden,
    coarse,
    outerWidth: root.outerWidth,
    outerHeight: root.outerHeight,
    innerWidth: root.innerWidth,
    innerHeight: root.innerHeight,
    dpr: root.devicePixelRatio,
    scale: root.visualViewport?.scale || 1
  };
}

function sample() {
  if (!armed || locked || isGuardExemptHost(root.location?.hostname)) return;
  if (probe.sample(frame())) lock();
}

function arm() {
  if (locked) return;
  armed = true;
  if (!isGuardExemptHost(root.location?.hostname) && timer === null) timer = root.setInterval(sample, 750);
}

function disarm() {
  armed = false;
  stopProbe();
}

root.HU_SECURITY = { get locked() { return locked; }, arm, disarm, lock, assertPlayable };
root.addEventListener?.('resize', () => { if (armed && !locked) probe.reset(); }, { passive: true });
root.addEventListener?.('visibilitychange', () => { if (!doc?.hidden && armed && !locked) probe.reset(); });
securityDialog?.addEventListener('cancel', event => event.preventDefault());
securityDialog?.addEventListener('keydown', event => {
  if (event.key === 'Escape') { event.preventDefault(); event.stopImmediatePropagation(); return; }
  if (event.key !== 'Tab') return;
  const items = focusables(); if (!items.length) return;
  const index = items.indexOf(doc.activeElement);
  const next = items[(index + (event.shiftKey ? -1 : 1) + items.length) % items.length];
  event.preventDefault(); next.focus();
});
securityDialog?.querySelector('[data-security-reload]')?.addEventListener('click', () => root.location.reload());

  document.documentElement.classList.add('content-protected');

  const editable = target => {
    const el = target instanceof Element ? target : target?.parentElement;
    return !!el && (el.matches('textarea, input:not([type]), input[type="text"], input[type="search"], input[type="email"], input[type="password"], input[type="url"], input[type="tel"]') || el.isContentEditable);
  };
  const stop = event => {
    event.preventDefault();
    event.stopImmediatePropagation();
  };

  // Form nhập đạo hiệu, tìm vật phẩm và dữ liệu do người chơi nhập vẫn dùng clipboard.
  for (const type of ['contextmenu', 'selectstart', 'copy', 'cut', 'dragstart']) {
    document.addEventListener(type, event => {
      if (!editable(event.target)) stop(event);
    }, true);
  }

  document.addEventListener('keydown', event => {
    if (event.isComposing) return;
    const key = event.key.toLowerCase(), command = event.ctrlKey || event.metaKey;
    const inspector = key === 'f12' ||
      (event.ctrlKey && event.shiftKey && ['i', 'j', 'c', 'k'].includes(key)) ||
      (event.metaKey && event.altKey && ['i', 'j', 'c', 'k', 'u'].includes(key));
    const pageAction = command && ['u', 's', 'p'].includes(key);
    const copyAction = !editable(event.target) &&
      ((command && ['a', 'c', 'x'].includes(key)) || (event.ctrlKey && key === 'insert') || (event.shiftKey && key === 'delete'));
    if (inspector || pageAction || copyAction) stop(event);
  }, true);

export {};
