/* HƯ GIỚI · RemoteSession v1.
   Gameplay qua cấu hình /api/v1 (Node) hoặc Supabase Edge; trình duyệt giữ snapshot
   CHỈ ĐỌC để hiển thị. Mọi thay đổi kinh tế/thời gian/RNG do máy chủ quyết định. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const H = root.HU_GAME, C = root.HU_COMMANDS;
  const API = String(root.HU_API_BASE || '/api/v1').replace(/\/+$/, '');

  const assertSecurity = () => root.HU_SECURITY?.assertPlayable?.();
  const securityLocked = () => root.HU_SECURITY?.locked === true;

  function endpoint() { return API; }

  /* Phân biệt client cũ với máy chủ chưa được deploy lại. Trước đây cả hai
     trường hợp đều báo "tải lại trang", khiến người chơi reload vô ích khi
     Edge API vẫn đang chạy bundle cũ. */
  function versionError(info) {
    const serverProtocol = Number(info?.protocolVersion);
    const serverSchema = Number(info?.schemaVersion);
    const clientOutdated = (Number.isFinite(serverProtocol) && serverProtocol > C.VERSION) ||
      (Number.isFinite(serverSchema) && serverSchema > H.VERSION);
    const error = Error(clientOutdated
      ? 'Trò chơi đã được cập nhật. Vui lòng tải lại trang để tiếp tục.'
      : 'Máy chủ game đang được cập nhật. Vui lòng thử lại sau ít phút.');
    error.code = clientOutdated ? 'CLIENT_OUTDATED' : 'SERVER_OUTDATED';
    error.details = {
      client: { protocolVersion: C.VERSION, schemaVersion: H.VERSION },
      server: { protocolVersion: serverProtocol, schemaVersion: serverSchema }
    };
    return error;
  }
  function assertVersions(info) {
    const protocolVersion = Number(info?.protocolVersion);
    const schemaVersion = Number(info?.schemaVersion);
    if (protocolVersion !== C.VERSION || schemaVersion !== H.VERSION)
      throw versionError({ protocolVersion, schemaVersion });
  }

  // Safari cũ không có crypto.randomUUID() nhưng vẫn có getRandomValues().
  // Giữ UUID v4 theo CSPRNG; tuyệt đối không dùng Math.random cho idempotency.
  function secureRequestId() {
    const secure = root.crypto;
    if (typeof secure?.randomUUID === 'function') return secure.randomUUID();
    if (typeof secure?.getRandomValues !== 'function') throw Error('Trình duyệt không hỗ trợ mã giao dịch an toàn.');
    const bytes = new Uint8Array(16);
    secure.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
    return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
  }

  /* Edge Function mặc định chạy ở vùng gần người gọi (Seoul/HK) còn database ở Singapore: mỗi truy vấn
     phải vượt vùng. Ghim hàm chạy cùng vùng với database để mỗi lệnh nhanh hơn nhiều. */
  const DB_REGION = 'ap-southeast-1';
  const regionHeader = url => /\.supabase\.co\//.test(String(url)) ? { 'x-region': DB_REGION } : {};
  class RemoteSession {
    constructor({ fetchImpl = (...args) => root.fetch(...args), auth = root.HU_SUPABASE, clock = Date.now } = {}) {
      this.fetch = fetchImpl;
      this.auth = auth;
      this.clock = clock;
      this.game = new H.Game(H.create(clock()));
      this.accountId = null;
      this.playerId = null;
      this.revision = 0;
      this.ticket = null;
      this.pavilion = { version: 0, balance: 0, totalEarned: 0, rebirths: 0, upgrades: {}, relics: {} };
      this.serverContentVersion = '';
      this.listeners = new Set();
      this.achievements = [];
      this.pending = Promise.resolve();
      this.lastSyncAttempt = 0;
      this.lastSuccessfulCommandAt = 0;
      this.nextSyncInMs = Number.POSITIVE_INFINITY;
      this.syncInFlight = null;
      this.resumeTimer = null;
      this.serverOffset = 0; this.predictable = false; this.forcedRevision = -1;
      this.daily = null;
      this.mail = null;
      this.mailClaimable = 0;
      this.mailUnread = 0;
      this.dailyLoadedAt = 0;
      this.mailLoadedAt = 0;
      this.dailyResetAt = 0;
      this.dailyPending = null;
      this.mailPending = null;
      this.auction = null;
      this.auctionLoadedAt = 0;
      this.auctionPending = null;
      this.resetSocial();
      root.addEventListener?.('hu:security-locked', () => {
        this.paused = true;
        this.predictable = false;
        if (this.resumeTimer !== null) root.clearTimeout(this.resumeTimer);
        this.resumeTimer = null;
      });
    }
    get ready() { return !!this.accountId && !!this.playerId && !!this.game.s.created; }
    subscribe(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
    emit(event) { this.listeners.forEach(fn => fn(event)); }

    async request(path, method = 'GET', body, options = {}) {
      assertSecurity();
      if (!this.auth?.accessToken) throw Error('Vui lòng đăng nhập để tiếp tục hành trình.');
      const accessToken = await this.auth.accessToken();
      assertSecurity();
      if (typeof options.isCurrent === 'function' && !options.isCurrent())
        throw Object.assign(Error('Phiên chơi đã thay đổi. Hãy mở lại Giao du.'), { code: 'SESSION_CHANGED' });
      if (!accessToken) throw Error('Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.');
      // AbortSignal.timeout() không tồn tại trên Safari/iOS cũ: fallback
      // AbortController đảm bảo request vẫn chạy và có giới hạn thời gian.
      const timeoutSignal = root.AbortSignal;
      const controller = typeof timeoutSignal?.timeout === 'function' ? null
        : typeof root.AbortController === 'function' ? new root.AbortController() : null;
      const signal = controller?.signal || timeoutSignal?.timeout?.(20000);
      if (!signal) throw Error('Trình duyệt này chưa hỗ trợ trò chơi. Vui lòng cập nhật trình duyệt và thử lại.');
      const deadline = controller ? root.setTimeout(() => controller.abort(), 20000) : null;
      let response;
      try {
        response = await this.fetch(endpoint() + path, {
          method, headers: {
            Authorization: 'Bearer ' + accessToken,
            ...(this.auth.publishableKey ? { apikey: this.auth.publishableKey } : {}),
            'Content-Type': 'application/json', Accept: 'application/json',
            'X-HU-Client': '1', // giao thức giao diện; máy chủ có thể yêu cầu bản mới hơn
            ...(body?.requestId ? { 'X-Request-Id': body.requestId } : {}),
            ...regionHeader(endpoint())
          },
          body: body === undefined ? undefined : JSON.stringify(body),
          cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer',
          keepalive: options.keepalive === true,
          signal
        });
      } catch {
        throw Object.assign(Error('Không thể kết nối với trò chơi. Hãy kiểm tra mạng rồi thử lại.'), { code: 'NETWORK_UNAVAILABLE' });
      } finally {
        if (deadline !== null) root.clearTimeout(deadline);
      }
      let data;
      try { data = await response.json(); }
      catch { throw Object.assign(Error('Đã xảy ra sự cố kết nối. Vui lòng thử lại.'), { code: 'INVALID_RESPONSE' }); }
      if (!response.ok) {
        const info = data?.error || {};
        const error = Error(typeof info.message === 'string' ? info.message : 'Máy chủ game tạm thời không xử lý được yêu cầu.');
        error.code = info.code || 'HTTP_' + response.status;
        error.status = response.status;
        error.details = info.details;
        const rawRetry = response.headers?.get?.('retry-after') || '';
        const seconds = Number(rawRetry);
        const retryMs = Number.isFinite(seconds) ? seconds * 1000 : Date.parse(rawRetry) - this.clock();
        error.retryAfterMs = Number.isFinite(retryMs) && retryMs > 0 ? Math.min(60000, retryMs) : 0;
        if (error.code === 'CLIENT_OUTDATED' && typeof root.CustomEvent === 'function') root.dispatchEvent?.(new root.CustomEvent('hu:client-outdated'));
        if (response.status === 401) error.message = 'Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.';
        else if (response.status === 429 && !info.message) error.message = 'Thao tác quá nhanh. Hãy thử lại sau.';
        else if (response.status >= 500) error.message = 'Máy chủ game tạm thời không khả dụng. Hãy thử lại sau.';
        throw error;
      }
      return data;
    }

    // Chỉ retry lỗi mạng/5xx/429 có giới hạn; body/requestId không đổi để
    // receipt server bảo đảm idempotency. Không retry intent khi 409 conflict.
    async requestWithRetry(path, method, body, options = {}) {
      let last;
      for (let attempt = 0; attempt < 3; attempt++) {
        try { return await this.request(path, method, body, options); }
        catch (error) {
          last = error;
          if (!['NETWORK_UNAVAILABLE', 'INVALID_RESPONSE', 'RATE_LIMITED'].includes(error.code) &&
              !(error.status >= 500) && error.status !== 429) throw error;
          if (attempt === 2) break;
          const delay = Math.max(error.retryAfterMs || 0, 250 * 2 ** attempt);
          await new Promise(resolve => root.setTimeout(resolve, delay));
        }
      }
      throw last;
    }
    run(work) {
      const next = this.pending.catch(() => {}).then(work);
      this.pending = next.catch(() => {});
      return next;
    }
    disconnect() {
      this.resetSocial();
      if (this.resumeTimer !== null) root.clearTimeout(this.resumeTimer);
      this.resumeTimer = null;
      this.predictable = false; this.serverOffset = 0; this.forcedRevision = -1;
      this.accountId = null; this.playerId = null; this.ticket = null;
      this.revision = 0; this.serverContentVersion = ''; this.achievements = [];
      this.pavilion = { version: 0, balance: 0, totalEarned: 0, rebirths: 0, upgrades: {}, relics: {} };
      this.lastSyncAttempt = 0;
      this.lastSuccessfulCommandAt = 0;
      this.nextSyncInMs = Number.POSITIVE_INFINITY;
      this.paused = false;
      this.deathNotified = false;
      this.daily = null;
      this.mail = null;
      this.mailClaimable = 0;
      this.mailUnread = 0;
      this.dailyLoadedAt = 0;
      this.mailLoadedAt = 0;
      this.dailyResetAt = 0;
      this.dailyPending = null;
      this.mailPending = null;
      this.auction = null;
      this.auctionLoadedAt = 0;
      this.auctionPending = null;
      this.game = new H.Game(H.create(this.clock()));
    }
    async connect(account) {
      if (!account?.id) throw Error('Vui lòng đăng nhập và đồng ý với các điều khoản để tiếp tục.');
      this.disconnect();
      this.accountId = account.id;
      const info = await this.request('/bootstrap');
      assertVersions(info);
      this.serverContentVersion = info.contentVersion;
      if (Number.isFinite(Number(info.nextSyncInMs)) && Number(info.nextSyncInMs) >= 3000)
        this.nextSyncInMs = Number(info.nextSyncInMs);
      if (info.pavilion) this.pavilion = info.pavilion;
      if (info.player?.id) {
        this.playerId = info.player.id;
        if (info.snapshot?.state) {
          this.apply(info.snapshot);
          this.lastSyncAttempt = this.clock();
        } else {
          await this.synchronize(true);
        }
      } else {
        await this.previewCreation();
      }
      return this.game.s.created ? this.game.s : null;
    }
    async previewCreation({ fresh = false, reroll = '' } = {}) {
      if (this.playerId) throw Error('Tài khoản đã có nhân vật.');
      const ticket = await this.request('/creation/preview', 'POST', fresh ? (reroll ? { fresh: true, reroll } : { fresh: true }) : {});
      if (!ticket.ticketId || !ticket.preview) throw Error('Máy chủ chưa cấp được phiếu khởi nguyên.');
      this.ticket = ticket;
      return ticket.preview;
    }
    apply(response) {
      assertVersions(response);
      if (response.contentVersion !== this.serverContentVersion) {
        const error = Error('Trò chơi vừa được cập nhật. Vui lòng tải lại trang để tiếp tục.');
        error.code = 'CONTENT_VERSION_MISMATCH';
        throw error;
      }
      if (!response.state || !response.state.created) throw Error('Chưa thể tải tiến trình. Vui lòng thử lại.');
      if (!Number.isSafeInteger(response.revision) || response.revision < 0) throw Error('Chưa thể tải tiến trình. Vui lòng thử lại.');
      if (response.revision < this.revision) return; // Phản hồi cũ không ghi đè snapshot mới.
      this.revision = response.revision;
      if (response.pavilion) this.pavilion = response.pavilion;
      if (Number.isFinite(Number(response.nextSyncInMs)) && Number(response.nextSyncInMs) >= 3000)
        this.nextSyncInMs = Number(response.nextSyncInMs);
      const serverTime = Number(response.serverTime);
      const windowMs = (Number.isFinite(this.nextSyncInMs) ? this.nextSyncInMs : 20000) * 1.5;
      this.predictable = !securityLocked() && Number.isFinite(serverTime) && Number.isFinite(response.state.lastUpdate) && !response.state.presencePaused && Math.abs(serverTime - response.state.lastUpdate) <= windowMs;
      if (Number.isFinite(serverTime)) this.serverOffset = serverTime - this.clock();
      const before = this.game.s;
      this.game = new H.Game(response.state);
      if (before?.created && before.realm === response.state.realm && response.state.stage > before.stage && !response.died)
        this.emit({ type: 'minorBreakthrough', realm: response.state.realm, stage: response.state.stage });
      if (Array.isArray(response.achievements)) this.achievements.push(...response.achievements);
      for (const message of response.logs || []) if (typeof message === 'string') this.emit({ type: 'log', message });
      if (response.died && !this.deathNotified) {
        this.deathNotified = true;
        this.emit({ type: 'death', report: response.report });
      }
      if (!response.died) this.deathNotified = false;
      this.emit({ type: 'state', revision: this.revision, report: response.report });
    }
    async create(profile) {
      return this.run(async () => {
        if (!this.accountId || this.playerId || !this.ticket) throw Error('Chưa có phiếu khởi nguyên từ máy chủ.');
        const result = await this.request('/players', 'POST', {
          ticketId: this.ticket.ticketId, name: profile.name, gender: profile.gender, talent: profile.talent, path: profile.path, branch: profile.branch
        });
        if (!result.playerId) throw Error('Phản hồi tạo đạo thân không hợp lệ.');
        this.playerId = result.playerId;
        this.ticket = null;
        this.apply(result);
        return this.game;
      });
    }
    async synchronize(force = false) {
      assertSecurity();
      if (!this.playerId || !this.accountId || root.document?.hidden || (this.paused && !force)) return null;
      if (!force && this.lastSuccessfulCommandAt && this.clock() - this.lastSuccessfulCommandAt < this.nextSyncInMs) return null;
      if (!force && this.clock() - this.lastSyncAttempt < this.nextSyncInMs) return null;
      this.lastSyncAttempt = this.clock();
      return this.run(async () => {
        assertSecurity();
        if (!force && this.lastSuccessfulCommandAt && this.clock() - this.lastSuccessfulCommandAt < this.nextSyncInMs) return null;
        let result;
        try { result = await this.request('/players/' + this.playerId + '/sync', 'POST', { lastRevision: this.revision }); }
        catch (error) {
          if (error.status === 429 && Number.isFinite(error.retryAfterMs) && error.retryAfterMs > 0) {
            this.lastSyncAttempt = this.clock();
            this.nextSyncInMs = Math.max(this.nextSyncInMs, error.retryAfterMs);
          }
          if (this.paused && !root.document?.hidden && (error.status === 429 || error.code === 'RATE_LIMITED' || error.code === 'NETWORK_UNAVAILABLE' || error.status >= 500))
            this.scheduleResume(error.retryAfterMs);
          throw error;
        }
        this.apply(result);
        if (securityLocked()) {
          // A request sent before the lock may finish and refresh the snapshot,
          // but it must never resume client-side progress afterward.
          this.paused = true;
          this.predictable = false;
        } else this.paused = false;
        return result.report || null;
      });
    }
    scheduleResume(delayMs) {
      if (this.resumeTimer !== null) return;
      const delay = Math.min(15000, Math.max(1500, Number(delayMs) || 3000));
      this.resumeTimer = root.setTimeout(() => {
        this.resumeTimer = null;
        if (this.paused && this.ready && !root.document?.hidden) this.synchronize(true).catch(() => {});
      }, delay);
    }
    serverNow() { return this.clock() + this.serverOffset; }
    syncOnce() {
      if (this.forcedRevision === this.revision || this.clock() - this.lastSyncAttempt < 2000) return null;
      const revision = this.revision; this.forcedRevision = revision;
      return this.synchronize(true).catch(error => { if (this.forcedRevision === revision) this.forcedRevision = -1; throw error; });
    }
    displayQi() {
      const g = this.game, s = g.s;
      if (!this.ready || !this.predictable || this.paused || root.document?.hidden || s.completed || s.exploration?.active || s.dungeon?.active || s.dungeon?.run || s.craftQueue?.length || g.isDead()) return s.qi;
      const windowMs = (Number.isFinite(this.nextSyncInMs) ? this.nextSyncInMs : 20000) * 1.5;
      const life = g.lifeInfo().seconds;
      const end = Math.min(this.serverNow(), s.lastUpdate + windowMs, s.lastUpdate + (Number.isFinite(life) ? life * 1000 : Infinity));
      return end > s.lastUpdate ? Math.max(s.qi, Math.min(g.need(), s.qi + g.integrateRate(s.lastUpdate, end))) : s.qi;
    }
    advance() { return this.synchronize(); }
    dispatch(type, payload = {}) {
      const command = C.validate({ type, payload });
      return this.run(async () => {
        assertSecurity();
        if (!this.ready || this.paused || root.document?.hidden) throw Error('Bạn cần mở lại tab Hư Giới để tiếp tục tu luyện.');
        const requestId = secureRequestId();
        const body = { protocolVersion: C.VERSION, requestId, expectedRevision: this.revision, ...command };
        let result;
        try { result = await this.requestWithRetry('/players/' + this.playerId + '/commands', 'POST', body); }
        catch (error) {
          if (error.code === 'REVISION_CONFLICT' || Number.isSafeInteger(error.details?.currentRevision)) {
            // Một lệnh bị từ chối vẫn có thể lưu heartbeat online ở server.
            // Đọc revision mới, tuyệt đối không tự động gửi lại intent cũ.
            const fresh = await this.request('/players/' + this.playerId + '/state');
            this.apply(fresh);
          }
          throw error;
        }
        this.apply(result);
        this.lastSuccessfulCommandAt = this.clock();
        return result.result;
      });
    }
    pause() {
      if (!this.ready || this.paused) return Promise.resolve();
      const playerId = this.playerId, accountId = this.accountId;
      this.paused = true;
      // Bảo vệ khỏi race khi người chơi đổi tài khoản lúc request đang xếp hàng.
      return this.run(async () => {
        if (this.playerId !== playerId || this.accountId !== accountId) return;
        const response = await this.request('/players/' + playerId + '/pause', 'POST', {}, { keepalive: true });
        if (this.playerId === playerId && this.accountId === accountId) this.apply(response);
      });
    }
    /* Mọi giao dịch Thiên Tinh đi qua một hàng đợi chung với sync/commands.
       Khi mất phản hồi sau commit, gửi lại cùng requestId để nhận receipt. */
    pavilionPurchase(kind, key) {
      return this.run(async () => {
        if (!this.accountId || !['upgrade', 'starter'].includes(kind)) throw Error('Chưa thể mở Thiên Mệnh Các.');
        const requestId = secureRequestId();
        const body = { requestId, expectedVersion: this.pavilion.version, kind, key };
        let response;
        for (let attempt = 0; attempt < 5; attempt++) {
          try { response = await this.request('/pavilion/purchase', 'POST', body); break; }
          catch (error) {
            if (error.code === 'PAVILION_CONFLICT') {
              const info = await this.request('/bootstrap');
              if (info.pavilion) this.pavilion = info.pavilion;
              this.emit({ type: 'conflict' });
              throw Error('Thiên Mệnh Các đã thay đổi ở phiên khác. Hãy xem lại số dư và thử thao tác mới.');
            }
            if (!['NETWORK_UNAVAILABLE', 'INVALID_RESPONSE', 'RATE_LIMITED'].includes(error.code) && !(error.status >= 500)) throw error;
            if (attempt === 4) throw error;
            await new Promise(resolve => root.setTimeout(resolve, Math.max(error.retryAfterMs || 0, Math.min(4000, 350 * 2 ** attempt) + Math.floor(Math.random() * 250))));
          }
        }
        if (!response) throw Error('Thiên Mệnh Các chưa xác nhận giao dịch.');
        if (response.state) this.apply(response);
        else if (response.pavilion) this.pavilion = response.pavilion;
        this.emit({ type: 'pavilion', pavilion: this.pavilion });
        return response.result;
      });
    }
    /* Nhiệm vụ ngày/điểm danh/hộp thư là dữ liệu cấp tài khoản, tải riêng để
       không phình snapshot gameplay. Claim vẫn đi qua hàng đợi chung và receipt. */
    loadDaily(force = false) {
      if (!this.accountId) return Promise.resolve(null);
      if (this.dailyPending) return this.dailyPending;
      if (!force && this.daily && this.clock() - this.dailyLoadedAt < 30000) return Promise.resolve(this.daily);
      const accountId = this.accountId;
      const task = this.run(async () => {
        const result = await this.request('/daily');
        if (this.accountId !== accountId) return null;
        this.acceptDaily(result);
        this.dailyLoadedAt = this.clock();
        return this.daily;
      }).finally(() => { if (this.dailyPending === task) this.dailyPending = null; });
      this.dailyPending = task;
      return task;
    }
    loadMail(force = false) {
      if (!this.accountId) return Promise.resolve(null);
      if (this.mailPending) return this.mailPending;
      if (!force && this.mail && this.clock() - this.mailLoadedAt < 30000) return Promise.resolve(this.mail);
      const accountId = this.accountId;
      const task = this.run(async () => {
        const result = await this.request('/mail');
        if (this.accountId !== accountId) return null;
        this.acceptDaily(result);
        this.mailLoadedAt = this.clock();
        return this.mail;
      }).finally(() => { if (this.mailPending === task) this.mailPending = null; });
      this.mailPending = task;
      return task;
    }
    acceptDaily(result) {
      if (result.state) this.apply(result);
      if (Object.hasOwn(result, 'daily')) this.daily = result.daily;
      if (Number.isFinite(Number(result.resetAt))) this.dailyResetAt = Number(result.resetAt);
      if (result.mail) {
        if (Array.isArray(result.mail.items)) this.mail = result.mail;
        this.mailClaimable = Number(result.mail.claimable) || 0;
        this.mailUnread = Number(result.mail.unread) || 0;
      }
      this.dailyLoadedAt = this.clock();
      this.emit({ type: 'daily', daily: this.daily, mail: result.mail || null });
    }
    resetSocial() {
      this.socialGeneration = (this.socialGeneration || 0) + 1;
      this.multiplayer = {}; this.socialLoadedAt = {}; this.socialPending = {}; this.socialErrors = {};
    }
    acceptSocial(domain, response) {
      if (response.domain !== domain || response.playerId !== this.playerId || !response.data)
        throw Error('Dữ liệu giao du không hợp lệ.');
      this.apply(response);
      this.multiplayer[domain] = response.data;
      this.socialLoadedAt[domain] = this.clock();
      this.socialErrors[domain] = '';
      this.emit({ type: 'social', domain });
      return response.data;
    }
    loadSocial(domain, force = false) {
      if (!this.ready || !['partner', 'arena', 'sect', 'sect-work'].includes(domain)) return Promise.resolve(null);
      if (this.socialPending[domain]) return this.socialPending[domain];
      if (!force && this.socialLoadedAt[domain] && this.clock() - this.socialLoadedAt[domain] < 15000)
        return Promise.resolve(this.multiplayer[domain] || null);
      const generation = this.socialGeneration, playerId = this.playerId;
      const task = this.run(async () => {
        if (generation !== this.socialGeneration || playerId !== this.playerId) return null;
        try {
          const response = await this.request('/social/' + domain, 'GET', undefined, {
            isCurrent: () => generation === this.socialGeneration && playerId === this.playerId
          });
          if (generation !== this.socialGeneration || playerId !== this.playerId) return null;
          return this.acceptSocial(domain, response);
        } catch (error) {
          if (generation === this.socialGeneration && playerId === this.playerId) {
            this.socialErrors[domain] = error.message;
            this.socialLoadedAt[domain] = this.clock();
            this.emit({ type: 'social', domain });
          }
          throw error;
        }
      }).finally(() => { if (this.socialPending[domain] === task) delete this.socialPending[domain]; });
      this.socialPending[domain] = task;
      return task;
    }
    socialAct(domain, action, values = {}) {
      const generation = this.socialGeneration, playerId = this.playerId;
      const other = this.multiplayer[domain]?.[domain === 'arena' ? 'opponents' : 'contacts']?.find(p => p.id === values.id);
      const partner = this.game.s.social.partner;
      const targetPlayerId = values.targetPlayerId || other?.playerId || (partner?.id === values.id ? partner.playerId : null);
      return this.run(async () => {
        if (!this.ready || generation !== this.socialGeneration || playerId !== this.playerId || values.playerId && values.playerId !== playerId)
          throw Error('Phiên chơi đã thay đổi, hãy mở lại Giao du.');
        if (!targetPlayerId) throw Error('Danh sách đạo hữu đã thay đổi. Hãy làm mới.');
        const body = { ...values, targetPlayerId, playerId, action, requestId: secureRequestId() };
        const response = await this.requestWithRetry('/social/' + domain, 'POST', body, {
          isCurrent: () => generation === this.socialGeneration && playerId === this.playerId
        });
        if (generation !== this.socialGeneration || playerId !== this.playerId) return null;
        this.acceptSocial(domain, response);
        return response.result;
      });
    }
    sectWorkAct(action, values = {}) {
      const generation = this.socialGeneration, playerId = values.playerId || this.playerId;
      const body = { action, playerId, projectId: values.projectId, requestId: secureRequestId(),
        ...(action === 'supply' ? { code: values.code, quantity: values.quantity } : {}) };
      return this.run(async () => {
        if (!this.ready || generation !== this.socialGeneration || playerId !== this.playerId)
          throw Error('Đạo thân đã thay đổi. Hãy mở lại Công trình.');
        if (!['supply', 'claim'].includes(action)) throw Error('Thao tác công trình không hợp lệ.');
        const response = await this.requestWithRetry('/social/sect-work', 'POST', body, {
          isCurrent: () => generation === this.socialGeneration && playerId === this.playerId
        });
        if (generation !== this.socialGeneration || playerId !== this.playerId) return null;
        this.acceptSocial('sect-work', response);
        return response.result;
      });
    }
    loadAuction(force = false) {
      if (!this.accountId) return Promise.resolve(null);
      if (this.auctionPending) return this.auctionPending;
      if (!force && this.auction && this.clock() - this.auctionLoadedAt < 10000)
        return Promise.resolve(this.auction);
      const accountId = this.accountId;
      const task = this.run(async () => {
        const result = await this.request('/social/auction');
        if (this.accountId !== accountId) return null;
        assertVersions(result);
        if (result.contentVersion !== this.serverContentVersion)
          throw Object.assign(Error('Trò chơi vừa được cập nhật. Vui lòng tải lại trang để tiếp tục.'), { code: 'CONTENT_VERSION_MISMATCH' });
        if (!Array.isArray(result.lots)) throw Error('Dữ liệu sàn đấu giá không hợp lệ.');
        if (result.state) this.apply(result);
        this.auction = { lots: result.lots, serverTime: Number(result.serverTime) || this.clock() };
        this.auctionLoadedAt = this.clock();
        this.emit({ type: 'auction', auction: this.auction });
        return this.auction;
      }).finally(() => { if (this.auctionPending === task) this.auctionPending = null; });
      this.auctionPending = task;
      return task;
    }
    auctionAct(action, values = {}) {
      return this.run(async () => {
        if (!this.ready || !['create', 'bid', 'cancel'].includes(action))
          throw Error('Chưa thể thao tác trên sàn đấu giá.');
        const accountId = this.accountId;
        const requestId = secureRequestId();
        const body = { action, requestId, ...values };
        const result = await this.requestWithRetry('/social/auction', 'POST', body);
        if (this.accountId !== accountId) return null;
        assertVersions(result);
        if (result.contentVersion !== this.serverContentVersion)
          throw Object.assign(Error('Trò chơi vừa được cập nhật. Vui lòng tải lại trang để tiếp tục.'), { code: 'CONTENT_VERSION_MISMATCH' });
        if (!Array.isArray(result.lots)) throw Error('Dữ liệu sàn đấu giá không hợp lệ.');
        if (result.state) this.apply(result);
        this.auction = { lots: result.lots, serverTime: Number(result.serverTime) || this.clock() };
        this.auctionLoadedAt = this.clock();
        this.emit({ type: 'auction', auction: this.auction });
        return result.result;
      });
    }
    claimDailyQuest(questId) {
      return this.run(async () => {
        if (!this.ready) throw Error('Bạn cần mở lại tab Hư Giới để tiếp tục tu luyện.');
        const accountId = this.accountId, requestId = secureRequestId();
        const result = await this.requestWithRetry('/daily/claim', 'POST', { requestId, questId });
        if (this.accountId !== accountId) return null;
        this.acceptDaily(result);
        return result.result;
      });
    }
    checkIn() {
      return this.run(async () => {
        if (!this.ready) throw Error('Bạn cần mở lại tab Hư Giới để tiếp tục tu luyện.');
        const accountId = this.accountId, requestId = secureRequestId();
        const result = await this.requestWithRetry('/daily/checkin', 'POST', { requestId });
        if (this.accountId !== accountId) return null;
        this.acceptDaily(result);
        return result.result;
      });
    }
    claimMail(mailId) {
      return this.run(async () => {
        if (!this.accountId) throw Error('Vui lòng đăng nhập để nhận thư.');
        const accountId = this.accountId, requestId = secureRequestId();
        const result = await this.requestWithRetry('/mail/claim', 'POST', { requestId, mailId });
        if (this.accountId !== accountId) return null;
        this.acceptDaily(result);
        return result.result;
      });
    }
    drainAchievements() { return this.achievements.splice(0); }
    async deleteAccount() {
      return this.run(async () => {
        if (!this.accountId) throw Error('Chưa đăng nhập tài khoản.');
        await this.request('/me/delete-account', 'POST', { confirm: 'delete-my-account' });
        this.disconnect();
        // Auth đã xóa user nên logout có thể trả 401; adapter vẫn xóa token trong finally.
        try { await this.auth.logout(); } catch (_) { /* tài khoản đã xóa */ }
        this.emit({ type: 'reset' });
        return true;
      });
    }
    /* Bắt đầu lại sau tử vong: số dư/cấp/kho và bảng xếp hạng reset tại server. */
    async resetAfterDeath() {
      return this.run(async () => {
        if (!this.playerId) throw Error('Không có đạo thân để bắt đầu lại.');
        const reset = await this.request('/players/' + this.playerId + '/reset-after-death', 'POST', {});
        this.playerId = null; this.revision = 0; this.ticket = null; this.resetSocial();
        this.pavilion = reset.pavilion || { version: 0, balance: 0, totalEarned: 0, rebirths: 0, upgrades: {}, relics: {} };
        this.game = new H.Game(H.create(this.clock()));
        this.achievements = []; this.deathNotified = false; this.paused = false;
        this.emit({ type: 'reset' });
        return this.previewCreation();
      });
    }


  }
  root.HU_REMOTE_SESSION = { RemoteSession, secureRequestId };
