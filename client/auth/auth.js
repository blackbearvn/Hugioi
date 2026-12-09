/* Supabase Auth online-only: không cho vào game khi backend hoặc policy consent chưa xác minh. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const $ = id => document.getElementById(id);
  const SB = root.HU_SUPABASE;
  let account = null, pending = null, enterGame = null, exitGame = () => {}, prepareGame = () => {};
  let bound = false, busy = false, mode = 'login';
  const entryControls = ['authLoginTab', 'authSignupTab', 'authGoogle', 'authForgot'];

  function lockEntryControls(locked) {
    for (const id of entryControls) $(id).disabled = locked;
  }
  function placeCaptcha(form) {
    const captcha = $('authCaptcha');
    const message = form.querySelector?.('.auth-message');
    if (message && typeof form.insertBefore === 'function') form.insertBefore(captcha, message);
    else form.appendChild?.(captcha);
  }

  function notice(text, good = false) {
    const consentVisible = !$('authConsentGate').hidden;
    for (const id of ['authMessage', 'authConsentMessage']) {
      const el = $(id), active = (id === 'authConsentMessage') === consentVisible;
      el.textContent = active ? text || '' : '';
      el.dataset.kind = good ? 'success' : 'error';
    }
  }
  function errorText(error, fallback) {
    if (error instanceof TypeError)
      return 'Không thể kết nối dịch vụ tài khoản. Hãy kiểm tra kết nối và thử lại.';
    return typeof error?.message === 'string' && error.message ? error.message : fallback;
  }
  function prepareCaptcha() {
    if (!root.HU_CAPTCHA?.enabled || $('authGate').hidden) return;
    return root.HU_CAPTCHA.mount($('authCaptcha')).catch(() => {
      const recoveryError = !$('authRecoveryPanel').hidden
        ? $('authRecoveryResetForm').hidden ? 'authRecoveryMessage' : 'authRecoveryResetMessage'
        : '';
      if (recoveryError) recoveryNotice(recoveryError, 'Không tải được CAPTCHA. Hãy tải lại trang.');
      else notice('Không tải được CAPTCHA. Hãy tải lại trang.');
    });
  }
  function selectMode(next) {
    mode = next === 'signup' ? 'signup' : 'login';
    $('authConfirmWrap').hidden = mode !== 'signup';
    $('authLegalWrap').hidden = mode !== 'signup';
    $('authConfirm').required = mode === 'signup';
    $('authPrivacy').required = mode === 'signup';
    $('authRelease').required = mode === 'signup';
    $('authForgot').hidden = mode !== 'login';
    $('authSubmit').textContent = mode === 'signup' ? 'Tạo tài khoản' : 'Bước vào Hư Giới';
    $('authTitle').textContent = mode === 'signup' ? 'Ghi danh tiên tịch' : 'Trở lại tiên lộ';
    $('authSubtitle').hidden = false;
    $('authSubtitle').textContent = mode === 'signup' ? 'Đọc và xác nhận riêng hai văn bản để tạo tài khoản.' : 'Đăng nhập để tiếp tục hành trình.';
    $('authPasswordHint').hidden = mode !== 'signup';
    document.querySelectorAll('[data-auth-view]').forEach(b => {
      const chosen = b.dataset.authView === mode;
      b.classList.toggle('active', chosen);
      b.setAttribute('aria-selected', String(chosen));
      b.tabIndex = chosen ? 0 : -1;
      if (chosen) $('authTabPanel').setAttribute('aria-labelledby', b.id);
    });
    $('authPassword').setAttribute('autocomplete', mode === 'signup' ? 'new-password' : 'current-password');
    notice('');
  }
  function showForm() {
    pending = null;
    $('authTabPanel').hidden = false;
    $('authConsentGate').hidden = true;
    $('authTabs').hidden = false;
    $('authRecoveryPanel').hidden = true;
    $('authRecoveryRequestForm').hidden = false;
    $('authRecoveryResetForm').hidden = true;
    $('authRecoverySent').hidden = true;
    $('authRecoveryIntro').hidden = false;
    placeCaptcha($('authForm'));
    $('authStatus').textContent = '';
    selectMode('login');
  }
  function recoveryNotice(id, text, good = false) {
    const el = $(id);
    el.textContent = text || '';
    el.dataset.kind = good ? 'success' : 'error';
  }
  function showRecoveryRequest(email = '') {
    pending = null;
    $('authTabs').hidden = true;
    $('authTabPanel').hidden = true;
    $('authConsentGate').hidden = true;
    $('authRecoveryPanel').hidden = false;
    $('authRecoveryRequestForm').hidden = false;
    placeCaptcha($('authRecoveryRequestForm'));
    $('authRecoveryResetForm').hidden = true;
    $('authRecoverySent').hidden = true;
    $('authRecoveryIntro').hidden = false;
    $('authRecoveryIntro').textContent = 'Nhập email đã đăng ký. Nếu tìm thấy tài khoản, chúng tôi sẽ gửi liên kết đặt lại mật khẩu.';
    $('authTitle').textContent = 'Khôi phục mật khẩu';
    $('authSubtitle').hidden = true;
    $('authRecoveryEmail').value = email;
    recoveryNotice('authRecoveryMessage', '');
    recoveryNotice('authRecoveryResetMessage', '');
    $('authRecoveryEmail').focus();
  }
  function showRecoverySent() {
    $('authRecoveryRequestForm').hidden = true;
    $('authRecoveryResetForm').hidden = true;
    $('authRecoverySent').hidden = false;
    $('authRecoveryIntro').hidden = true;
    $('authRecoverySent').textContent = 'Yêu cầu khôi phục đã được tiếp nhận. Hãy kiểm tra hộp thư nếu email đã đăng ký. Liên kết có thời hạn và chỉ dùng được một lần.';
    $('authRecoveryBack').focus();
  }
  function showRecoveryReset() {
    pending = null;
    $('authTabs').hidden = true;
    $('authTabPanel').hidden = true;
    $('authConsentGate').hidden = true;
    $('authRecoveryPanel').hidden = false;
    $('authRecoveryRequestForm').hidden = true;
    $('authRecoveryResetForm').hidden = false;
    $('authRecoverySent').hidden = true;
    placeCaptcha($('authForm'));
    $('authRecoveryIntro').hidden = false;
    $('authRecoveryIntro').textContent = 'Nhập mật khẩu mới rồi xác nhận để đăng nhập lại.';
    $('authTitle').textContent = 'Đặt lại mật khẩu';
    $('authSubtitle').hidden = true;
    recoveryNotice('authRecoveryResetMessage', '');
    $('authRecoveryPassword').value = '';
    $('authRecoveryConfirm').value = '';
    $('authRecoveryPassword').focus();
  }
  /* Có phiên (tab hiện tại hoặc đã ghi nhớ 30 ngày): đang xác minh, đừng chớp trang đăng nhập. */
  function resuming(on) {
    document.body.toggleAttribute('data-resume', on);
    $('authResume').hidden = !on;
  }
  function present() {
    root.HU_SECURITY?.disarm?.();
    root.HU_ROUTE?.go('login');
    account = null;
    $('authGate').hidden = false;
    $('welcome').hidden = true;
    $('game').hidden = true;
    document.body.classList.remove('in-game');
    $('authForm').reset();
    showForm();
    $('authRemember').checked = SB?.isRemembered?.() === true;
  }
  async function enter(next) {
    if (!next?.id) throw Error('Vui lòng đăng nhập để tiếp tục hành trình.');
    pending = null;
    account = next;
    root.HU_SECURITY?.arm?.();
    /* Director: trang tải tiến trình riêng (route loading) thay vì để người chơi nhìn form đăng nhập. */
    const work = async report => {
      report?.(0.15, 'Đang tải trò chơi');
      await prepareGame();
      if (typeof enterGame !== 'function') throw Error('Trò chơi chưa sẵn sàng. Hãy tải lại trang.');
      report?.(0.6, 'Đang tải tiến trình từ máy chủ');
      await enterGame(account);
    };
    try {
      if (root.HU_LOADER?.run) await root.HU_LOADER.run({ label: 'Đang bước vào Hư Giới' }, (_result, report) => work(report));
      else { notice('Đang tải tiến trình từ máy chủ…', true); await work(); }
      resuming(false);
      $('authGate').hidden = true;
      $('authForm').reset();
      notice('');
      if (!$('welcome').hidden) $('nameInput')?.focus({ preventScroll: true });
      else if (!$('game').hidden) $('stage')?.focus?.({ preventScroll: true });
    } catch (error) {
      root.HU_SECURITY?.disarm?.();
      account = null;
      try { await exitGame(); } catch { /* lease server tự đóng khi mất kết nối */ }
      present();
      throw error;
    }
  }
  function requireConsent(next) {
    pending = next;
    $('authTabPanel').hidden = true;
    $('authTabs').hidden = true;
    $('authConsentGate').hidden = false;
    $('authConsentPrivacy').checked = false;
    $('authConsentRelease').checked = false;
    $('authTitle').textContent = 'Xác nhận chính sách';
    $('authSubtitle').textContent = 'Vui lòng đọc và đồng ý với từng văn bản dưới đây trước khi tiếp tục.';
    notice('');
    $('authConsentPrivacy').focus();
  }
  async function finish(next) {
    if (!next?.id) throw Error('Chưa thể xác minh tài khoản. Vui lòng đăng nhập lại.');
    const consent = await SB.accepted();
    if (consent.has('privacy') && consent.has('release_terms')) await enter(next);
    else if (next.consented) {
      /* Đã tích hai ô chính sách lúc đăng ký (email xác nhận nên chưa ghi được): ghi lại ngay, không hỏi lại. */
      await SB.accept(next);
      await enter(next);
    } else requireConsent(next);
  }
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const email = $('authEmail').value.trim();
    const password = $('authPassword').value;
    if (!SB.validEmail(email)) { notice('Email không hợp lệ. Ví dụ: ten@example.com.'); $('authEmail').focus(); return; }
    if (mode === 'signup') {
      const mailErr = SB.signupEmailError?.(email);
      if (mailErr) { notice(mailErr); $('authEmail').focus(); return; }
      if (password !== $('authConfirm').value) {
        $('authConfirm').setAttribute('aria-invalid', 'true');
        notice('Hai mật khẩu chưa khớp. Hãy nhập lại.');
        $('authConfirm').focus();
        return;
      }
      $('authConfirm').removeAttribute('aria-invalid');
      if (!$('authPrivacy').checked || !$('authRelease').checked) {
        notice('Vui lòng xác nhận cả Chính sách quyền riêng tư và Điều khoản sử dụng để đăng ký.'); return;
      }
    }
    const captcha = root.HU_CAPTCHA;
    const captchaToken = captcha?.enabled ? captcha.token() : '';
    if (captcha?.enabled && !captchaToken) { void prepareCaptcha(); notice('Vui lòng hoàn tất xác minh CAPTCHA.'); return; }
    busy = true;
    $('authForm').setAttribute('aria-busy', 'true');
    $('authSubmit').disabled = true;
    lockEntryControls(true);
    notice('');
    $('authStatus').textContent = mode === 'signup' ? 'Đang tạo tài khoản…' : 'Đang đăng nhập…';
    try {
      SB.rememberOnThisDevice?.($('authRemember').checked);
      if (mode === 'signup') {
        const data = await SB.signup(email, password, { captchaToken });
        if (data?.access_token) {
          await SB.accept({ id: data.user.id });
          await finish({ id: data.user.id, email: data.user.email });
        } else {
          notice('Vui lòng kiểm tra email và xác nhận địa chỉ trước khi đăng nhập.', true);
        }
      } else {
        await finish(await SB.login(email, password, { captchaToken }));
      }
    } catch (error) {
      notice(errorText(error, 'Không thể hoàn tất đăng nhập. Vui lòng thử lại.'));
    } finally {
      root.HU_CAPTCHA?.reset?.();
      busy = false;
      $('authSubmit').disabled = false;
      $('authForm').setAttribute('aria-busy', 'false');
      lockEntryControls(false);
      $('authStatus').textContent = '';
    }
  }
  /* Google đi qua trang của Google nên Supabase không kiểm hCaptcha được; vẫn bắt xác minh ở trình duyệt trước khi chuyển đi.
     Nếu chưa xác minh: hiện widget, tự tiếp tục ngay khi người chơi giải xong. */
  let googleWaiting = false;
  async function loginGoogle() {
    if (busy) return;
    const captcha = root.HU_CAPTCHA;
    if (captcha?.enabled && !captcha.token()) {
      googleWaiting = true;
      void prepareCaptcha();
      notice('Hoàn tất xác minh CAPTCHA để tiếp tục đăng nhập bằng Google.');
      return;
    }
    googleWaiting = false;
    busy = true;
    $('authGoogle').disabled = true;
    lockEntryControls(true);
    notice('');
    $('authStatus').textContent = 'Đang mở đăng nhập Google…';
    try {
      SB.rememberOnThisDevice?.($('authRemember').checked);
      await SB.loginGoogle();
    }
    catch (error) {
      busy = false;
      $('authGoogle').disabled = false;
      lockEntryControls(false);
      $('authStatus').textContent = '';
      notice(errorText(error, 'Không thể bắt đầu đăng nhập Google. Vui lòng thử lại.'));
    }
  }
  async function submitRecoveryRequest(event) {
    event.preventDefault();
    if (busy) return;
    const email = $('authRecoveryEmail').value.trim();
    if (!SB.validEmail(email)) {
      recoveryNotice('authRecoveryMessage', 'Email không hợp lệ. Ví dụ: ten@example.com.');
      $('authRecoveryEmail').focus();
      return;
    }
    const captcha = root.HU_CAPTCHA;
    const captchaToken = captcha?.enabled ? captcha.token() : '';
    if (captcha?.enabled && !captchaToken) {
      void prepareCaptcha();
      recoveryNotice('authRecoveryMessage', 'Vui lòng hoàn tất xác minh CAPTCHA.');
      return;
    }
    busy = true;
    $('authRecoveryRequestForm').setAttribute('aria-busy', 'true');
    $('authRecoverySubmit').disabled = true;
    $('authStatus').textContent = 'Đang gửi yêu cầu khôi phục…';
    recoveryNotice('authRecoveryMessage', '');
    try {
      await SB.requestPasswordReset(email, { captchaToken });
      showRecoverySent();
    } catch (error) {
      recoveryNotice('authRecoveryMessage', errorText(error, 'Không thể gửi liên kết khôi phục. Vui lòng thử lại.'));
    } finally {
      root.HU_CAPTCHA?.reset?.();
      busy = false;
      $('authRecoverySubmit').disabled = false;
      $('authRecoveryRequestForm').setAttribute('aria-busy', 'false');
      $('authStatus').textContent = '';
    }
  }
  async function submitRecoveryReset(event) {
    event.preventDefault();
    if (busy) return;
    const password = $('authRecoveryPassword').value;
    const confirm = $('authRecoveryConfirm').value;
    if (password.length < 10) {
      recoveryNotice('authRecoveryResetMessage', 'Mật khẩu mới cần ít nhất 10 ký tự.');
      $('authRecoveryPassword').focus();
      return;
    }
    if (password !== confirm) {
      recoveryNotice('authRecoveryResetMessage', 'Hai mật khẩu chưa khớp. Hãy nhập lại.');
      $('authRecoveryConfirm').focus();
      return;
    }
    if (!SB.isPasswordRecovery?.()) {
      recoveryNotice('authRecoveryResetMessage', 'Liên kết khôi phục đã hết hạn. Vui lòng yêu cầu liên kết mới.');
      return;
    }
    busy = true;
    $('authRecoveryResetForm').setAttribute('aria-busy', 'true');
    $('authRecoveryResetSubmit').disabled = true;
    $('authStatus').textContent = 'Đang cập nhật mật khẩu…';
    recoveryNotice('authRecoveryResetMessage', '');
    try {
      await SB.updatePassword(password);
      const email = $('authRecoveryEmail').value.trim();
      present();
      $('authEmail').value = email;
      notice('Mật khẩu đã được cập nhật. Hãy đăng nhập lại để tiếp tục.', true);
      $('authEmail').focus();
    } catch (error) {
      recoveryNotice('authRecoveryResetMessage', errorText(error, 'Không thể cập nhật mật khẩu. Vui lòng yêu cầu liên kết mới.'));
    } finally {
      busy = false;
      $('authRecoveryResetSubmit').disabled = false;
      $('authRecoveryResetForm').setAttribute('aria-busy', 'false');
      $('authStatus').textContent = '';
    }
  }
  async function backFromRecovery() {
    if (busy) return;
    if (SB.isPasswordRecovery?.()) {
      busy = true;
      try { await SB.logout(); } catch { /* adapter always clears the local recovery session */ }
      finally { busy = false; }
    }
    showForm();
    $('authEmail').focus({ preventScroll: true });
  }
  async function acceptPending() {
    if (busy || !pending) return;
    if (!$('authConsentPrivacy').checked || !$('authConsentRelease').checked) {
      notice('Vui lòng đọc và xác nhận cả hai văn bản để tiếp tục.'); return;
    }
    busy = true;
    $('authConsentContinue').disabled = true;
    notice('');
    $('authStatus').textContent = 'Đang lưu xác nhận…';
    try {
      await SB.accept(pending);
      await enter(pending);
    } catch (error) { notice(errorText(error, 'Không thể lưu xác nhận. Vui lòng thử lại.')); }
    finally {
      busy = false;
      $('authConsentContinue').disabled = false;
      $('authStatus').textContent = '';
    }
  }
  async function logout() {
    if (busy) return;
    busy = true;
    // Thông báo tạm dừng khi JWT Supabase vẫn còn hiệu lực.
    try { await exitGame(); } catch { /* lease server tự đóng khi mất kết nối */ }
    try {
      if (account || pending || SB.hasSession?.() || SB.isPasswordRecovery?.()) await SB.logout();
    } catch { /* adapter luôn xóa token cục bộ trong finally */ }
    finally { busy = false; }
    pending = null;
    account = null;
    present();
    $('authEmail').focus({ preventScroll: true });
  }
  function boot({ onEnter, onExit, prepareGame: prepare } = {}) {
    enterGame = onEnter || enterGame;
    exitGame = onExit || exitGame;
    prepareGame = prepare || prepareGame;
    if (bound) return;
    bound = true;
    $('authForm').addEventListener('submit', submit);
    $('authGoogle').addEventListener('click', loginGoogle);
    root.HU_CAPTCHA?.onToken?.(() => { if (googleWaiting && !busy) { notice(''); void loginGoogle(); } });
    $('authForgot').addEventListener('click', () => {
      if (!busy) showRecoveryRequest($('authEmail').value.trim());
    });
    $('authRecoveryRequestForm').addEventListener('submit', submitRecoveryRequest);
    $('authRecoveryResetForm').addEventListener('submit', submitRecoveryReset);
    $('authRecoveryBack').addEventListener('click', backFromRecovery);
    const tabs = [...$('authTabs').querySelectorAll('[data-auth-view]')];
    for (const tab of tabs) tab.addEventListener('click', () => {
      if (!busy) selectMode(tab.dataset.authView);
    });
    $('authTabs').addEventListener('keydown', event => {
      const current = tabs.indexOf(event.target);
      if (current === -1) return;
      const next = {
        ArrowLeft: tabs[(current + tabs.length - 1) % tabs.length],
        ArrowRight: tabs[(current + 1) % tabs.length],
        Home: tabs[0],
        End: tabs[tabs.length - 1]
      }[event.key];
      if (!next) return;
      event.preventDefault();
      if (busy) return;
      selectMode(next.dataset.authView);
      next.focus();
    });
    $('authConsentContinue').addEventListener('click', acceptPending);
    $('authConsentLogout').addEventListener('click', logout);
    $('authRetry').addEventListener('click', () => root.location.reload());
    present();
    if (root.location.protocol === 'file:' || typeof root.fetch !== 'function' || !SB) {
      notice('Vui lòng mở Hư Giới bằng địa chỉ website chính thức có kết nối bảo mật.'); return;
    }
    if (typeof SB.isConfigured === 'function' && !SB.isConfigured()) {
      resuming(false);
      $('authTabs').hidden = true;
      $('authTabPanel').hidden = true;
      $('authRememberWrap').hidden = true;
      $('authUnavailable').hidden = false;
      return;
    }
    // Chuẩn bị khi người chơi bắt đầu nhập; không chạy bên thứ ba khi chỉ xem trang.
    for (const type of ['pointerdown', 'focusin']) $('authGate').addEventListener(type, event => {
      if (event.target.closest?.('#authForm, #authRecoveryRequestForm')) void prepareCaptcha();
    }, { passive: true });
    if (SB?.hasSession?.()) resuming(true);
    SB.user().then(next => {
      if (account || pending || $('authGate').hidden) return resuming(false);
      if (SB.isPasswordRecovery?.()) {
        resuming(false);
        showRecoveryReset();
        return;
      }
      if (next) return finish(next).finally(() => resuming(false));
      resuming(false);
      if (root.HU_SUPABASE_EMAIL_CONFIRMED) notice('Email đã được xác nhận. Hãy đăng nhập để tiếp tục.', true);
    }).catch(error => { resuming(false); notice(errorText(error, 'Không thể xác minh tài khoản. Vui lòng tải lại trang và thử lại.')); });
  }
  root.HU_AUTH = { boot, logout, get account() { return account; } };
