import UI from './core.js';
/* HƯ GIỚI · KHỞI ĐỘNG
 * Màn tạo nhân vật, nạp bản lưu, hộp thoại bế quan, sự kiện vòng đời trang. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const H = root.HU_GAME, F = H.F, A = root.HU_ASSETS;
  const L = root.HU_LABELS;
  const { $, $$, esc, num, money, moneyHTML, tokenHTML, pct, duration } = UI.kit;
  const { ELEMENTS } = UI.data;
  const store = UI.store;

  const TALENTS = H.TALENT_INFO;
  const TALENT_KEYS = TALENTS.map(t => t.key);
  const TALENT_MAX = H.TALENT_MAX;
  const PM = d => 'media/assets/ui/buttons/' + (d < 0 ? 'minus/' : 'plus/');

  const ELEM_DESC = {
    Kim: 'sắc bén, thiên về công phạt; kim khí tụ nơi đan điền.',
    Mộc: 'sinh cơ bừng bừng, thiên về sinh lực và hồi phục.',
    Thủy: 'uyển chuyển, thiên về linh khí và né tránh.',
    Hỏa: 'bùng nổ, thiên về bạo kích và uy lực.',
    Thổ: 'vững chãi, thiên về phòng ngự và thọ nguyên.'
  };

  const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const blankTalent = () => Object.fromEntries(TALENT_KEYS.map(k => [k, 0]));
  const rootLabel = (type, sub) => H.rootLabel(type, sub);
  const rootLabelHtml = (type, sub, { variant = 'text' } = {}) => {
    const text = H.rootLabel(type, sub);
    if (!L) return esc(text);
    return type === 'Dị' && H.DI_LINH_CAN[sub]
      ? L.span(text, 'element', sub, { variant })
      : L.span(text, 'root', type, { variant });
  };
  const pctText = v => (v > 0 ? '+' : '') + Math.round(v * 100) + '%';

  const freshCreation = () => ({
    name: H.randomName('nam'), nameAuto: true, gender: 'nam',
    age: randInt(14, 30), race: H.rollRace(),
    points: TALENT_MAX, talent: blankTalent(), path: H.DEFAULT_PATH, branch: '', branchByPath: {}
  });
  let creation = freshCreation();
  let rolling = '', entering = false, shopping = false;
  let accountId = null, rebirth = false;

  const ownsSession = () => !!accountId && UI.session.accountId === accountId;
  const canCreate = () => ownsSession() && !UI.session.playerId && !!UI.session.ticket?.preview;
  const hasSave = () => ownsSession() && !!UI.session.playerId && store.load()?.created === true;

  function syncCreationNavigation() {
    $('switchAccount').disabled = entering || shopping || !!rolling;
  }

  function nameError() {
    const value = $('nameInput').value;
    if (!value.length || H.cleanName(value)) return '';
    return 'Đạo hiệu cần 2–' + H.NAME_MAX + ' ký tự, chỉ gồm chữ và số (có dấu tiếng Việt), không ký tự đặc biệt.';
  }

  function syncName() {
    const err = nameError(), note = $('nameNote');
    note.hidden = !err;
    note.textContent = err;
    $('nameInput').setAttribute('aria-invalid', String(!!err));
    const start = $('startNew');
    const missingBodyBranch = creation.path === 'the' && !Object.hasOwn(H.BODY_BRANCHES, creation.branch);
    syncCreationNavigation();
    start.disabled = !canCreate() || !H.READY || entering || creation.points !== 0 || missingBodyBranch || !H.cleanName($('nameInput').value);
    start.title = creation.points > 0 ? 'Phân bổ hết ' + creation.points + ' điểm thiên phú còn lại để bắt đầu.'
      : missingBodyBranch ? 'Chọn một trong bốn nhánh Thể tu để bắt đầu.' : '';
  }

  const raceBonusText = race => {
    const b = H.raceBonus(race), out = [];
    if (b.hp) out.push(UI.resourceLabels(creation.path).hp.toLowerCase() + ' ' + pctText(b.hp));
    if (b.def) out.push('phòng thủ ' + pctText(b.def));
    if (b.atk) out.push('công kích ' + pctText(b.atk));
    if (b.rate) out.push('tốc độ hấp thụ linh khí ' + pctText(b.rate));
    if (b.luck) out.push('cơ duyên ' + pctText(b.luck));
    return out.length ? out.join(' · ') : 'cân bằng, không thiên lệch';
  };

  /* Thọ nguyên quy ra thời gian thực (tính từ F.aging_speed qua H.lifePace), nói thẳng sự khắc nghiệt của Luyện Khí. */
  function lifePaceText(race, age) {
    const p = H.lifePace(race, 0, age);
    return 'Một năm thọ nguyên ≈ ' + duration(p.secondsPerYear) + ' tu luyện liên tục; thọ nguyên Luyện Khí tính từ lúc sinh chỉ ≈ ' + duration(p.lifeSeconds) + ', nhập đạo ở tuổi ' + age + ' thì còn ≈ ' + duration(p.leftSeconds) + '. Đạo hữu cần đột phá hoặc dùng đan dược tăng thọ trước khi thọ nguyên cạn.';
  }

  /* Xuất thân: giữ mã lưu cũ, trình bày thành dòng dõi và hoàn cảnh khởi nguyên. */
  function originInfoHtml() {
    const cur = creation.race;
    const rows = H.RACES.map(([id, name, weight]) =>
      '<div class="race-row' + (id === cur ? ' is-current' : '') + '"><div class="race-head"><b>' + esc(name) + '</b><span>~' + H.raceLife(id, 0) + ' năm · ' + (weight > 0 ? 'gặp ' + weight + '%' : 'không xuất hiện khi khởi nguyên') + '</span></div>' +
      '<div class="race-fx">' + esc(raceBonusText(id)) + '</div></div>').join('');
    return '<div class="info-title">Xuất thân · ' + esc(H.originName(cur)) + '</div>' +
      '<div class="small">Thọ nguyên nền ~<b class="gold">' + H.raceLife(cur, 0) + '</b> năm.</div>' +
      '<div class="small danger">' + esc(lifePaceText(cur, creation.age)) + '</div>' +
      '<div class="race-list">' + rows + '</div>' +
      '<div class="dim small">Gieo lại thiên cơ để đổi xuất thân. Mỗi xuất thân có xác suất xuất hiện riêng.</div>';
  }

  /* Quy tắc linh căn theo root.txt: tốc độ hấp thụ linh khí theo số hệ, tương sinh/khắc, nguồn biến dị Dị linh căn, Hỗn Độn. */
  function rootRulesHtml() {
    const M = root.HU_MERIDIANS;
    if (!M) return '';
    const cnt = [1, 2, 3, 4, 5].map(n => '<i><b>' + M.COUNT_NAME[n].replace(' linh căn', '').replace(' (tạp)', '') + '</b> ×' + M.COUNT_RATE[n] + '</i>').join('');
    const chain = ['Mộc', 'Hỏa', 'Thổ', 'Kim', 'Thủy'].map(h => '<b style="color:' + M.HE_COLOR[h] + '">' + h + '</b>').join(' → ');
    const khac = ['Mộc', 'Thổ', 'Thủy', 'Hỏa', 'Kim'].map(h => '<b style="color:' + M.HE_COLOR[h] + '">' + h + '</b>').join(' → ');
    const di = Object.entries(M.DI_SOURCE).map(([k, from]) => '<b style="color:' + M.HE_COLOR[M.DI_HE[k]] + '">' + M.DI_HE[k] + '</b> ← ' +
      from.map(h => '<span style="color:' + M.HE_COLOR[h] + '">' + h + '</span>').join(' + ')).join(' · ');
    return '<div class="root-rules"><div class="root-elem-title">Theo thiên thư</div>' +
      '<div class="rule-line"><span>Tốc độ hấp thụ linh khí theo số hệ</span><span class="rule-chips">' + cnt + '</span></div>' +
      '<div class="rule-line"><span>Tương sinh</span><span>' + chain + ' → Mộc</span></div>' +
      '<div class="rule-line"><span>Tương khắc (+20% / −20% sát thương)</span><span>' + khac + ' → Mộc</span></div>' +
      '<div class="rule-line"><span>Nguồn biến dị Dị linh căn (×2.0)</span><span>' + di + '</span></div>' +
      '</div>';
  }

  /* Độ tinh khiết linh căn (điểm trung bình các hệ chính) lấy từ data/meridians.js. */
  function meridianPreview() {
    const M = root.HU_MERIDIANS;
    return M ? M.preview(creation.roots, creation.rootType, creation.rootSub) : null;
  }

  function syncPurchasedPoints() {
    const bought = Math.max(0, Math.min(H.PAVILION.starterTalentMax, Number(UI.session?.pavilion?.relics?.talentPoint) || 0));
    const distributed = TALENT_KEYS.reduce((sum, key) => sum + (creation.talent[key] || 0), 0);
    creation.points = Math.max(0, TALENT_MAX + bought - distributed);
    return TALENT_MAX + bought;
  }

  function renderShop() {
    const host = $('creationShop');
    if (!host) return;
    const pavilion = UI.session?.pavilion || { balance: 0, totalEarned: 0, version: 0, relics: {}, upgrades: {} };
    const firstPurchase = pavilion.version === 0 && pavilion.balance === 0 && pavilion.totalEarned === 0 &&
      !Object.keys(pavilion.relics || {}).length && !Object.keys(pavilion.upgrades || {}).length;
    const balance = Number(pavilion.balance || 0) + (firstPurchase ? H.PAVILION.starterGrant : 0);
    const entries = Object.entries(H.PAVILION.starter);
    const chosen = entries.find(([key, item]) => item.destiny && Number(pavilion.relics?.[key]) > 0);
    const summary = $('creationShopSummary');
    if (summary) summary.innerHTML = tokenHTML(balance);
    const trigger = $('creationShopOpen');
    if (trigger) trigger.setAttribute('aria-label',
      'Thiên Mệnh Các · Quầy Khởi Nguyên · ' + num(balance) + ' Thiên Tinh' +
      (chosen ? ' · Dấu ấn ' + H.META_UPGRADES[chosen[1].destiny].name : '') +
      (firstPurchase ? ' · tặng ' + H.PAVILION.starterGrant + ' khi đổi món đầu tiên' : ''));
    const renderItem = ([key, item]) => {
      const count = Number(pavilion.relics?.[key]) || 0;
      const sold = count >= item.max;
      const blocked = !!item.destiny && !!chosen && chosen[0] !== key;
      const disabled = shopping || entering || !UI.session?.accountId || !!UI.session?.playerId ||
        sold || blocked || balance < item.cost;
      const label = sold ? (item.destiny ? 'Đã chọn' : 'Đã đủ') : tokenHTML(item.cost);
      return '<article class="creation-shop-item' + (sold ? ' is-owned' : '') + '"><div><strong>' + esc(item.name) +
        '</strong><p>' + esc(item.desc) + '</p><small>' + (item.destiny ? 'Dấu ấn Thiên Mệnh' : 'Đã đổi ' + count + '/' + item.max) +
        '</small></div><button type="button" class="btn btn-outline" data-starter="' + key + '" ' +
        (disabled ? 'disabled ' : '') + (blocked ? 'title="Chỉ được chọn một Dấu Ấn Thiên Mệnh" ' : '') +
        'aria-label="Đổi ' + esc(item.name) + '">' + label + '</button></article>';
    };
    const grid = list => '<div class="creation-shop-grid">' + list.map(renderItem).join('') + '</div>';
    const destinies = entries.filter(([, item]) => item.destiny);
    const starters = entries.filter(([, item]) => !item.destiny);
    host.innerHTML = '<div class="creation-shop-wallet"><strong>' + tokenHTML(balance) + '</strong>' +
      (firstPurchase ? '<small>Tặng ' + tokenHTML(H.PAVILION.starterGrant) + ' khi đổi món đầu tiên trong quầy Khởi Nguyên.</small>' :
        '<small>Còn ' + tokenHTML(Number(pavilion.balance || 0)) + ' · hàng đã mua chờ nhận khi nhập thế.</small>') + '</div>' +
      '<section class="creation-shop-section"><h3>Dấu Ấn Thiên Mệnh</h3>' +
        '<p>Chọn một dấu ấn Thiên Mệnh để nhận trợ lực khi lập đạo thân.</p>' + grid(destinies) + '</section>' +
      '<section class="creation-shop-section"><h3>Hành Trang Khởi Nguyên</h3>' + grid(starters) + '</section>' +
      '<section class="creation-shop-section"><h3>Nâng Cấp Vĩnh Viễn</h3>' +
        '<p>Thuộc tính nâng bằng Thiên Tinh thuộc về tài khoản, giữ nguyên qua mọi đạo thân. Mỗi thuộc tính tối đa 20 cấp.</p>' +
        '<div class="creation-shop-grid">' + Object.entries(H.PAVILION.stats).map(([key, item]) => {
          const lvl = Math.min(20, Number(pavilion.upgrades?.[key]) || 0), cost = H.PAVILION.upgradeCost(lvl);
          const off = shopping || entering || !UI.session?.accountId || !!UI.session?.playerId || cost === null || Number(pavilion.balance || 0) < cost;
          return '<article class="creation-shop-item' + (cost === null ? ' is-owned' : '') + '"><div><strong>' + esc(item.name) + '</strong><p>' + esc(item.desc) +
            '</p><small>Cấp ' + lvl + '/20 · +' + (H.PAVILION.bonus(lvl) * 100).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + '%</small></div>' +
            '<button type="button" class="btn btn-outline" data-upgrade="' + key + '" ' + (off ? 'disabled ' : '') + 'aria-label="Nâng cấp ' + esc(item.name) + '">' +
            (cost === null ? 'Viên mãn' : tokenHTML(cost)) + '</button></article>';
        }).join('') + '</div></section>';
  }

  function renderStats() {
    const total = syncPurchasedPoints();
    const points = $('pointsValue');
    if (points) {
      const complete = creation.points === 0;
      points.textContent = complete
        ? 'Đã phân bổ đủ ' + total + '/' + total + ' điểm thiên phú.'
        : 'Còn ' + creation.points + '/' + total + ' điểm — cần phân bổ hết để bắt đầu.';
      points.classList.toggle('points-complete', complete);
      points.classList.toggle('points-pending', !complete);
    }
    for (const t of TALENTS) {
      const v = creation.talent[t.key] || 0;
      const val = document.querySelector('[data-stat-val="' + t.key + '"]');
      if (val) val.textContent = v;
      for (const d of [-1, 1]) {
        const b = document.querySelector('[data-stat="' + t.key + '"][data-delta="' + d + '"]');
        if (!b) continue;
        const off = d > 0 ? creation.points <= 0 || v >= TALENT_MAX : v <= 0;
        b.disabled = off;
        const img = b.querySelector('img');
        if (img) img.src = PM(d) + (off ? 'vo_hieu' : 'mac_dinh') + '.webp';
      }
    }
  }

  const pathSummaryFor = path => path === 'the' ? 'Rèn thân, khí huyết và khai khiếu.' : 'Tu vi, linh căn và công pháp.';
  const CREATION_BRANCH_INTROS = {
    the: {
      // Nhất Niệm Vĩnh Hằng: giữ mệnh, cầu trường sinh.
      kim_than: 'Lấy nhục thân làm thành lũy, lấy kiếp nạn đúc kim thân. Dẫu thiên lôi giáng thế, vẫn sừng sững bất diệt giữa trời cao.',
      // Thế Giới Hoàn Mỹ: khí phách đại hoang, lấy thân mở đường.
      ba_the: 'Khí huyết cuồn cuộn như long tượng, lấy nhục thân gánh cả càn khôn. Một quyền phá vạn cổ, một bước chấn sơn hà.',
      // Phàm Nhân Tu Tiên: giấu mũi nhọn, thận trọng tìm thời cơ.
      huyen_anh: 'Thân như huyễn ảnh, tung hoành giữa hư thực. Một niệm vượt nghìn trùng, một đòn định sinh tử giữa bóng tối.',
      // Tiên Nghịch: ý chí không khuất phục trước nghịch cảnh.
      cuong_bao_chien_the: 'Lấy máu lửa tôi thân, lấy nghịch cảnh dưỡng chiến ý. Dẫu chư thiên áp đỉnh, vẫn cuồng chiến không lui, tự tay xé nát xiềng xích số mệnh.'
    },
    phap: {
      // Kiếm Lai: đọc sách, dưỡng khí, giữ đạo lý và chính tâm.
      '': 'Đọc sách dưỡng hạo nhiên khí, lấy đạo lý dựng càn khôn. Một lời dẹp sóng gió nhân gian, một thân chính khí khiến thần ma cúi đầu.',
      // Mãng Hoang Kỷ: một lòng cầu kiếm đạo.
      kiem: 'Một đời vấn kiếm, một lòng cầu kiếm đạo. Một kiếm phá vạn pháp, chém đứt tầng mây, mở lối lên cửu thiên.',
      // Đấu Phá Thương Khung: luyện đan, giữ lửa, bền chí tu hành.
      dan: 'Lấy càn khôn làm lò, dẫn linh hỏa luyện đan. Một đan đoạt tạo hóa, một niệm xoay chuyển sinh tử.',
      // Cầm Đế: gửi tâm ý vào âm luật.
      cam_tu: 'Gửi đạo tâm vào tiếng đàn, lấy trời đất làm tri âm. Một khúc trấn vạn quân, một tiếng ngân khiến sơn hà chuyển động.'
    }
  };
  const branchIntroFor = (path, branch) => {
    const intros = CREATION_BRANCH_INTROS[path];
    return intros && Object.hasOwn(intros, branch) ? intros[branch] : pathSummaryFor(path);
  };
  const creationBranchLabel = (key, name) => key === 'cuong_bao_chien_the' ? 'Cuồng bạo' : name;

  /* Hai đạo lộ gốc dùng chung bộ chọn nhánh và định nghĩa với engine. */
  function renderPaths() {
    const grid = $('pathGrid');
    if (!grid) return;
    grid.innerHTML = Object.entries(H.PATHS).filter(([, p]) => p.open).map(([key, p]) => {
      const on = creation.path === key;
      return '<button type="button" class="path-card' + (on ? ' on' : '') + (p.open ? '' : ' locked') + '" role="radio" aria-checked="' + on + '"' +
        ' tabindex="' + (on ? '0' : '-1') + '"' + (p.open ? '' : ' aria-disabled="true"') + ' data-path="' + key + '"><b>' + esc(p.name) + '</b></button>';
    }).join('');
    const cur = Object.hasOwn(H.PATHS, creation.path) ? H.PATHS[creation.path] : null;
    const branches = H.branchesFor(creation.path);
    if (creation.path === 'the' && Object.hasOwn(H.LEGACY_BODY_BRANCHES, creation.branch))
      creation.branch = H.normalizeBodyBranch(creation.branch);
    if (creation.path === 'the' && !creation.branch) creation.branch = Object.keys(branches)[0] || '';
    creation.branchByPath[creation.path] = creation.branch;
    const branch = Object.hasOwn(branches, creation.branch) ? branches[creation.branch] : null;
    const baseName = creation.path === 'the' ? 'Chọn nhánh Thể tu' : 'Nho tu';
    const picker = $('branchPicker');
    if (picker) {
      picker.hidden = !cur?.open || !Object.keys(branches).length;
      picker.setAttribute('role', 'group');
      picker.setAttribute('aria-label', 'Nhánh ' + (cur?.name || 'tu'));
      picker.setAttribute('data-path', creation.path);
      const choices = creation.path === 'the' ? Object.entries(branches)
        : [['', { name: baseName, role: cur?.role, desc: cur?.desc }], ...Object.entries(branches)];
      picker.innerHTML = '<div class="branch-options" role="radiogroup" aria-label="Nhánh ' + esc(cur?.name || 'tu') + '">' +
        '<span class="branch-picker-label">Nhánh ' + esc(cur?.name || 'tu') + '</span>' +
        choices.map(([key, def], index) =>
          '<button type="button" class="branch-choice" data-branch="' + esc(key) + '" role="radio" aria-checked="' +
          (key === (creation.branch || '')) + '" tabindex="' + (key === (creation.branch || '') || (!creation.branch && index === 0) ? 0 : -1) + '" aria-label="' + esc(def.name) + '" title="' + esc(def.name + ' · ' + branchIntroFor(creation.path, key)) + '">' + esc(creationBranchLabel(key, def.name)) +
          '</button>').join('') + '</div>';
    }
    if ($('creationPathName')) $('creationPathName').textContent = cur?.name || '';
    const branchHeading = $('creationBranchName');
    if (branchHeading) {
      branchHeading.textContent = creationBranchLabel(creation.branch, branch?.name || baseName);
      branchHeading.setAttribute('aria-label', branch?.name || baseName);
    }
    $('welcome').setAttribute('data-path', creation.path);
    $('welcome').setAttribute('data-branch', A.artBranch(creation.path, creation.branch));
    const hint = $('pathHint');
    if (hint) hint.textContent = cur ? branchIntroFor(creation.path, creation.branch) : '';
    renderCreationArt();
  }

  function buildStats() {
    const grid = $('statGrid');
    if (!grid) return;
    grid.innerHTML = TALENTS.map(t =>
      '<div class="stat-row">' +
        '<button type="button" class="stat-name" data-stat-hint="' + t.key + '">' + esc(t.name) + ':</button>' +
        '<span class="stat-val" data-stat-val="' + t.key + '">0</span>' +
        '<button type="button" class="stat-pm" data-stat="' + t.key + '" data-delta="-1" aria-label="Giảm ' + esc(t.name) + '"><img src="' + PM(-1) + 'mac_dinh.webp" alt="" decoding="async"></button>' +
        '<button type="button" class="stat-pm" data-stat="' + t.key + '" data-delta="1" aria-label="Tăng ' + esc(t.name) + '"><img src="' + PM(1) + 'mac_dinh.webp" alt="" decoding="async"></button>' +
        UI.kit.icon(t.icon) +
      '</div>'
    ).join('');
  }

  function showStatHint(key) {
    const t = TALENTS.find(x => x.key === key);
    if (!t) return;
    const v = creation.talent[key] || 0;
    $('statHint').textContent = t.name + ': ' + t.desc + ' Hiện tại: ' + t.effect(v) + '.';
  }

  function renderCreation() {
    const input = $('nameInput');
    if (input && input.value !== creation.name) input.value = creation.name;
    $$('[data-gender]').forEach(b => {
      const on = b.dataset.gender === creation.gender;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    $('ageValue').textContent = creation.age + ' tuổi';
    $('raceValue').innerHTML = '<span class="field-main">' + esc(H.originName(creation.race)) + '</span>';
    $('raceValue').setAttribute('aria-label', 'Xuất thân ' + H.originName(creation.race) + ' · xem thông tin');
    const baseLife = H.raceLife(creation.race, 0);
    $('creationLife').innerHTML = '<span class="field-main">~' + baseLife + ' năm · còn ' + Math.max(0, baseLife - creation.age) + '</span>';
    $('creationLife').setAttribute('aria-label', 'Thọ nguyên nền ' + baseLife + ' năm, còn ' + Math.max(0, baseLife - creation.age) + ' năm · xem thông tin');
    renderShop();
    renderPaths();
    renderStats();
    syncName();
  }

  /* Chỉ một tranh toàn thân dùng chung cả ba bước; hai chân dung giới tính nhỏ
   * được tái sử dụng theo đạo lộ, không tải thêm tranh toàn thân khi đổi giới tính. */
  function renderCreationArt() {
    const src = A.classArt('body', creation.gender, A.artBranch(creation.path, creation.branch));
    for (const img of document.querySelectorAll('.cs-art-img')) {
      img.hidden = !src;
      if (!src) { delete img.dataset.artSrc; img.removeAttribute('src'); continue; }
      if (img.dataset.artSrc === src) continue;
      img.dataset.artSrc = src;
      img.src = src;
    }
    for (const button of $$('[data-gender]')) {
      const image = button.querySelector?.('.creation-gender-img');
      if (!image) continue;
      const portrait = A.heroPortrait(button.dataset.gender, 0, creation.path);
      if (image.dataset.artSrc === portrait) continue;
      image.dataset.artSrc = portrait;
      image.src = portrait;
    }
  }

  async function roll(kind) {
    if (rolling || entering) return;
    if (kind === 'name') {
      creation.name = H.randomName(creation.gender); creation.nameAuto = true;
      renderCreation(); return;
    }
    rolling = kind;
    syncCreationNavigation();
    const btnId = { age: 'rollAge', race: 'rollRace' }[kind];
    const btn = $(btnId);
    btn?.classList.add('rolling');
    try {
      // Một ticket máy chủ chứa đồng thời tuổi, xuất thân và linh căn.
      // Mỗi nút chỉ đổi ô của nó. Máy chủ cũ chưa hiểu `reroll` thì gieo lại cả bộ như trước.
      let preview;
      try { preview = await UI.session.previewCreation({ fresh: true, reroll: kind }); }
      catch (error) {
        if (error.code !== 'INVALID_REQUEST') throw error;
        preview = await UI.session.previewCreation({ fresh: true });
      }
      Object.assign(creation, preview);
      renderCreation();
      const left = UI.session.ticket?.rollsLeft;
      UI.toast('Đã gieo lại thiên cơ' +
        (Number.isInteger(left) ? ' (còn ' + left + ' lượt/24 giờ)' : '') + '.', { type: 'info' });
    } catch (error) {
      UI.toast(error.code === 'RATE_LIMITED'
        ? 'Đã dùng hết lượt gieo mới trong 24 giờ. Thiên cơ hiện tại vẫn dùng được để tạo đạo thân.'
        : 'Không thể gieo lại: ' + error.message, { type: error.code === 'RATE_LIMITED' ? 'info' : 'danger' });
    } finally {
      rolling = '';
      syncCreationNavigation();
      btn?.classList.remove('rolling');
    }
  }

  /* Không có catch-up/báo cáo bế quan: offline đóng băng toàn bộ tiến trình. */
  let deathOpen = false;
  UI.onDeath = function (r) {
    if (deathOpen || !store.ready) return;
    if (UI.tribulation?.pageOpen) { UI.pendingDeathReport = r || {}; return; }
    /* Trận đấu vừa kết thúc: để hoạt ảnh đạo thân gục ngã chạy xong rồi mới
       phủ hộp thoại tọa hóa lên, tránh cắt ngang đòn quyết định. */
    if (UI.battleFx?.busy?.()) {
      deathOpen = true;
      const wait = () => {
        if (!store.ready) { deathOpen = false; return; }
        if (UI.battleFx?.busy?.()) { root.setTimeout(wait, 180); return; }
        deathOpen = false;
        UI.onDeath(r);
      };
      root.setTimeout(wait, 240);
      return;
    }
    UI.tutorial?.close();
    const s = UI.s(), g = UI.g();
    deathOpen = true;
    const why = { tribulation: 'Thiên kiếp giáng xuống, đạo thân đã tọa hóa.', body: 'Rèn thân đại bại, nhục thân đã sụp đổ.', pvp: 'Bại trận trên Sinh Tử Đài, đạo thân đã tọa hóa.', combat: 'Sinh lực cạn trong giao chiến, đạo thân đã tọa hóa.', lifespan: 'Thọ nguyên đã cạn, đạo thân đã tọa hóa.' };
    const lead = why[s.death?.cause] || 'Đạo thân đã tọa hóa. Không còn cơ hội hồi sinh.';
    const body = s.path === 'the';
    UI.modal('Tọa hóa',
      '<p>' + lead + '</p>' +
      '<div class="offline-list">' +
        '<div><span>Hưởng thọ</span><b>' + num(Math.floor(s.age)) + ' tuổi</b></div>' +
        '<div><span>Cảnh giới cuối cùng</span><b>' + esc(g.realmLabel()) + '</b></div>' +
        '<div><span>' + (body ? 'Tổng khí huyết hành trình' : 'Tổng tu vi hành trình') + '</span><b>' + num(s.totalRunExp) + '</b></div>' +
      '</div>' +
      '<p class="info-note">Đạo hữu có thể lập đạo thân mới từ Khởi Nguyên. Cảnh giới, chiến lực và hành trang kiếp này không được chuyển sang; Thiên Tinh và nâng cấp Thiên Mệnh Các vẫn được giữ.</p>' +
      '<div class="death-actions"><button type="button" class="btn btn-gold btn-wide" data-act="resetAfterDeath">Bắt đầu lại từ đầu</button></div>',
      null, 'Đóng', 'Thiên mệnh', { type: 'danger', symbol: '✝', vfx: ['loi_kiep', 'ha_gioi'], dismissible: false });
  };


  UI.resetAfterDeath = async function () {
    if (!deathOpen || store.locked) return;
    store.ready = false;
    try {
      const preview = await store.resetAfterDeath();
      creation = { ...freshCreation(), ...preview };
    } catch (error) {
      store.ready = true;
      UI.toast('Không thể bắt đầu lại: ' + error.message, { type: 'danger' });
      return;
    }
    UI.closeModal(true); deathOpen = false;
    closeCreationShop();
    UI.windows?.closeAll();
    UI.tabState = {};
    UI.view = { category: 'Tất cả', query: '', page: 0, quality: 0, selected: '', onlyReady: false };
    UI.current = 'idle'; rolling = '';
    rebirth = true;
    try { root.history?.replaceState(null, '', root.location.pathname + root.location.search); } catch {}
    showCreation();
  };


  function closeCreationShop() {
    const dialog = $('creationShopDialog');
    if (dialog?.open) dialog.close();
  }

  function start({ holdForOpening = false } = {}) {
    closeCreationShop();
    const s = UI.s();
    $('mainMenu').hidden = true;
    $('welcome').hidden = true;
    $('game').hidden = false;
    document.body.classList.add('in-game');
    root.HU_ROUTE?.go('game');
    store.ready = true;
    // Snapshot đã được backend xác minh; không tính tiến trình khi quay lại.
    const r = null;
    const wasExploring = !!s.exploration?.active;
    UI.applySettings();
    const avatar = $('avatar');
    if (avatar) avatar.src = A.heroPortrait(s.gender, s.realm, s.path);
    UI.windows?.closeAll();
    UI.buildShell?.();
    const hash = String(root.location && root.location.hash || '').replace(/^#\/?/, '').split('/');
    // Khôi phục trang người chơi đã chọn, kể cả khi đang lịch luyện.
    // Nếu chuyến cũ đã kết thúc và trang trước là Lịch luyện thì về đài.
    const requested = UI.screens[hash[0]] ? hash.filter(Boolean).join(':') : '';
    const target = wasExploring && !s.exploration?.active && (!requested || requested === 'combat')
      ? 'idle' : requested || (s.exploration?.active ? 'combat' : 'idle');
    UI.go(target, { silent: true });
    if (UI.g().isDead()) UI.onDeath?.(r);
    if (wasExploring) {
      try { root.history?.replaceState(null, '', '#' + target); } catch { /* file:// */ }
    }
    store.write();
    UI.session.loadCheckin().catch(error => console.warn('Không tải được điểm danh:', error.message));
    UI.tutorial?.resume();
  }

  function bindCreation() {
    const shopDialog = $('creationShopDialog');
    $('creationShopOpen')?.addEventListener('click', () => {
      if (entering || store.ready || !shopDialog) return;
      renderShop();
      if (!shopDialog.open) shopDialog.showModal();
      $('creationShopClose')?.focus({ preventScroll: true });
    });
    $('creationShopClose')?.addEventListener('click', () => closeCreationShop());
    shopDialog?.addEventListener('click', event => {
      if (event.target !== shopDialog) return;
      const rect = shopDialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) closeCreationShop();
    });
    shopDialog?.addEventListener('close', () => {
      if ($('welcome').hidden) return;
      $('creationShopOpen')?.focus({ preventScroll: true });
    });
    $('creationShop')?.addEventListener('click', async event => {
      const button = event.target.closest('button[data-starter], button[data-upgrade]');
      if (!button || button.disabled || shopping || entering || store.ready) return;
      const upgrade = button.dataset.upgrade !== undefined;
      const key = upgrade ? button.dataset.upgrade : button.dataset.starter;
      if (!Object.hasOwn(upgrade ? H.PAVILION.stats : H.PAVILION.starter, key)) return;
      shopping = true; syncCreationNavigation(); renderShop();
      try {
        await UI.session.pavilionPurchase(upgrade ? 'upgrade' : 'starter', key);
        renderCreation();
        UI.toast(upgrade ? 'Đã nâng cấp ' + H.PAVILION.stats[key].name + '. Áp dụng cho mọi đạo thân.' : 'Đã đổi ' + H.PAVILION.starter[key].name + '. Sẽ nhận khi tạo đạo thân.', { type: 'success' });
      } catch (err) {
        UI.toast('Thiên Mệnh Các: ' + err.message, { type: 'danger' });
      } finally {
        shopping = false;
        renderCreation();
        if ($('creationShopDialog')?.open) {
          const again = $('creationShop')?.querySelector('[data-' + (upgrade ? 'upgrade' : 'starter') + '="' + key + '"]:not([disabled])');
          (again || $('creationShopClose'))?.focus({ preventScroll: true });
        }
      }
    });
    $('createForm').addEventListener('submit', async e => {
      e.preventDefault();
      if ($('welcome').hidden || !canCreate() || !H.READY || entering || shopping || rolling || store.ready) return;
      if (store.locked) { UI.toast('Hư Giới đang mở ở thẻ khác. Hãy đóng thẻ đó rồi tải lại trang.'); return; }
      const name = H.cleanName($('nameInput').value);
      if (!name) {
        syncName();
        UI.createSlides?.go(2, true);
        $('nameInput').focus({ preventScroll: true });
        return;
      }
      if (creation.points !== 0) {
        renderStats();
        syncName();
        $('pointsValue')?.focus({ preventScroll: true });
        return;
      }
      const branches = H.branchesFor(creation.path), branch = creation.branch;
      if (creation.path === 'the' && !Object.hasOwn(branches, branch)) {
        UI.createSlides?.go(1, true);
        UI.toast('Hãy chọn một trong bốn nhánh Thể tu trước khi nhập thế.', { type: 'danger' });
        return;
      }
      if (typeof creation.path !== 'string' || !Object.hasOwn(H.PATHS, creation.path) || !H.PATHS[creation.path].open ||
          typeof branch !== 'string' || (branch && !Object.hasOwn(branches, branch))) {
        UI.createSlides?.go(1, true);
        UI.toast('Đạo lộ hoặc nhánh tu không hợp lệ. Hãy chọn lại trước khi nhập thế.', { type: 'danger' });
        return;
      }
      const profile = {
        name, gender: creation.gender, race: creation.race,
        age: creation.age, talent: { ...creation.talent }, path: creation.path, branch
      };
      entering = true;
      const button = $('startNew'), label = button.textContent;
      button.textContent = 'Đang vào Hư Giới…';
      $('createForm').setAttribute('aria-busy', 'true');
      syncName();
      try {
        // Không chặn nút Bắt đầu trên điện thoại để tải cả bộ hoạt ảnh chưa dùng.
        // Intro tự tải cảnh kế tiếp khi chuyển; những khung di chuyển/đánh tự tải khi chơi.
        const compactEntry = typeof root.matchMedia === 'function'
          ? root.matchMedia('(max-width: 900px), (pointer: coarse)').matches
          : Number(root.innerWidth) > 0 && root.innerWidth <= 900;
        const images = compactEntry
          ? [A.INTRO[0], A.zoneBg(0), A.heroPortrait(profile.gender, 0, profile.path), A.heroSrc(profile.gender, 0, 'dung_yen', 0, profile.path)]
          : [...A.INTRO, A.zoneBg(0), A.heroPortrait(profile.gender, 0, profile.path)];
        if (!compactEntry) {
          for (const action of ['dung_yen', 'di_chuyen', 'tan_cong']) {
            for (let i = 0; i < A.heroFrames(action, profile.path, profile.gender); i++) images.push(A.heroSrc(profile.gender, 0, action, i, profile.path));
          }
        }
        await root.HU_LOADER.enter(images, () => {
          if (!H.READY) throw new Error('Trò chơi chưa sẵn sàng. Vui lòng tải lại trang.');
        });
        const introDone = UI.intro.play(profile);
        UI.intro.focus();
        await introDone;
        if (store.locked) throw Error('Hư Giới đang mở ở thẻ khác. Hãy đóng thẻ đó rồi tải lại trang.');
        if (!canCreate()) throw Error('Không thể tạo đạo thân cho phiên hiện tại.');
        await UI.session.create(profile);
        start({ holdForOpening: true });
        await UI.intro.close();
        $('stage')?.focus({ preventScroll: true });
        UI.tutorial.start();
      } catch (error) {
        await UI.intro.close();
        UI.toast('Chưa thể bước lên tiên lộ: ' + error.message, { type: 'danger', title: 'Lập đạo thân' });
      } finally {
        entering = false;
        button.textContent = label;
        $('createForm').removeAttribute('aria-busy');
        syncName();
        if (!$('welcome').hidden) button.focus({ preventScroll: true });
      }
    });

    $('nameInput').addEventListener('input', e => {
      const clean = H.sanitizeText(e.target.value);
      if (clean !== e.target.value) e.target.value = clean;
      creation.name = clean;
      creation.nameAuto = false;
      syncName();
    });
    $('randomName').addEventListener('click', () => roll('name'));
    $('rollAge').addEventListener('click', () => roll('age'));
    $('rollRace').addEventListener('click', () => roll('race'));
    const showCreationInfo = type => {
      $('creationInfoTitle').textContent = 'Thông tin xuất thân';
      $('creationInfoContent').innerHTML = originInfoHtml();
      $('creationInfoDialog').showModal();
    };
    $('raceValue').addEventListener('click', () => showCreationInfo('race'));
    $('creationLife').addEventListener('click', () => showCreationInfo('race'));
    $('creationInfoClose').addEventListener('click', () => $('creationInfoDialog').close());
    $$('[data-gender]').forEach(b => b.addEventListener('click', () => {
      creation.gender = b.dataset.gender;
      if (creation.nameAuto || !creation.name) {
        creation.name = H.randomName(creation.gender);
        creation.nameAuto = true;
      }
      renderCreation();
    }));

    $('pathGrid').addEventListener('click', e => {
      const b = e.target.closest('[data-path]');
      if (!b) return;
      const key = b.dataset.path;
      if (!Object.hasOwn(H.PATHS, key)) return;
      if (!H.PATHS[key]?.open) { const hint = $('pathHint'); if (hint) hint.textContent = H.PATHS[key].name + ' chưa khai mở. Đạo hữu hãy chọn đạo lộ khác để nhập thế.'; return; }
      if (key !== creation.path) {
        creation.branchByPath[creation.path] = creation.branch;
        creation.branch = creation.branchByPath[key] ?? '';
      }
      creation.path = key;
      renderPaths();
      syncName();
      $('pathGrid').querySelector('[data-path="' + key + '"]')?.focus({ preventScroll: true });
    });
    $('pathGrid').addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
      const button = e.target.closest('[data-path]');
      if (!button || button.disabled) return;
      const choices = [...$('pathGrid').querySelectorAll('[data-path]')].filter(choice => !choice.disabled);
      const index = choices.indexOf(button);
      if (index < 0) return;
      const next = e.key === 'Home' ? 0 : e.key === 'End' ? choices.length - 1
        : (index + (['ArrowRight', 'ArrowDown'].includes(e.key) ? 1 : -1) + choices.length) % choices.length;
      e.preventDefault();
      choices[next].click();
    });
    $('branchPicker').addEventListener('click', e => {
      const b = e.target.closest('[data-branch]');
      if (!b || !['the', 'phap'].includes(creation.path)) return;
      const key = b.dataset.branch;
      if (typeof key !== 'string' || (key && !Object.hasOwn(H.branchesFor(creation.path), key))) return;
      creation.branch = key;
      renderPaths();
      syncName();
      $('branchPicker').querySelector('[data-branch="' + key + '"]')?.focus({ preventScroll: true });
    });
    $('branchPicker').addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
      const button = e.target.closest('[data-branch]');
      if (!button || button.disabled) return;
      const choices = [...$('branchPicker').querySelectorAll('[data-branch]')].filter(choice => !choice.disabled);
      const index = choices.indexOf(button);
      if (index < 0) return;
      const next = e.key === 'Home' ? 0 : e.key === 'End' ? choices.length - 1
        : (index + (['ArrowRight', 'ArrowDown'].includes(e.key) ? 1 : -1) + choices.length) % choices.length;
      e.preventDefault();
      choices[next].click();
    });
    $('statGrid').addEventListener('click', e => {
      const hint = e.target.closest('.stat-name');
      if (hint) { showStatHint(hint.dataset.statHint); return; }
      const b = e.target.closest('[data-stat]');
      if (!b || b.disabled) return;
      const key = b.dataset.stat, delta = Number(b.dataset.delta);
      if (delta > 0 && creation.points > 0) { creation.talent[key]++; creation.points--; }
      else if (delta < 0 && creation.talent[key] > 0) { creation.talent[key]--; creation.points++; }
      else return;
      renderStats();
      syncName();
      showStatHint(key);
    });
    $('statGrid').addEventListener('pointerover', e => {
      const b = e.target.closest('.stat-name');
      if (b) showStatHint(b.dataset.statHint);
    });
    $('statGrid').addEventListener('focusin', e => {
      const b = e.target.closest('.stat-name');
      if (b) showStatHint(b.dataset.statHint);
    });
  }

  function bindSettings() {
    document.addEventListener('change', e => {
      if (UI.tribulation.active) return;
      const t = e.target;
      const save = (key, value) => { UI.savePreference(key, value); };
      if (t.id === 'seasonSetting') save('season', t.value);
      else if (t.id === 'seasonEffectsSetting') save('seasonEffects', t.checked);
      else if (t.id === 'cultivationEffectsSetting') save('cultivationEffects', t.checked);
      else if (t.id === 'combatEffectsSetting') save('combatEffects', t.checked);
      else if (t.id === 'motionSetting') save('motionMode', t.value);
      else if (t.id === 'importSaveInput' || t.id === 'importFile') {
        if (!store.ready || store.locked) return;
        const file = t.files && t.files[0];
        t.value = '';
        if (file) importSave(file);
      }
    });
  }

  async function importSave(file) {
    try {
      const value = await store.readImport(file);
      if (!value) return;
      UI.modal('Khôi phục hành trình', '<p>Thay nhân vật hiện tại bằng <b>' + esc(value.name) + '</b> · ' + H.realmName(value.realm, value.path) + '.</p><p>Bản hiện tại được giữ trong ô dự phòng trước khi thay.</p>', () => {
        store.keepBeforeImport();
        store.replace(value);
        start();
        UI.toast('Đã khôi phục hành trình · ' + value.name + '.', { type: 'success', title: 'Hành trình' });
        UI.vfx?.stage({ kind: 'chien_dau', variant: 'phi_thang', fps: 14, size: 'clamp(120px,19vw,200px)', style: { left: '50%', bottom: '22%', transform: 'translateX(-50%)' } });
      }, 'Khôi phục hành trình', 'Thiên mệnh', { type: 'gold', symbol: '⛁', vfx: ['chien_dau', 'linh_phu'] });
    } catch (e) {
      UI.toast('Chưa thể khôi phục hành trình: ' + e.message, { type: 'danger', title: 'Khôi phục thất bại' });
    }
  }

  function bindLifecycle() {
    document.addEventListener('visibilitychange', () => {
      UI.updateSceneEffects();
      if (!store.ready || store.locked) return;
      if (document.hidden) {
        UI.session.pause().catch(error => console.warn('Không gửi được tín hiệu dừng:', error.message));
        return;
      }
      UI.session.synchronize(true).then(() => UI.refresh()).catch(error => UI.toast('Không đồng bộ được tiến trình: ' + error.message, { type: 'danger' }));
    });
    root.addEventListener('pagehide', () => {
      if (store.ready && !store.locked) UI.session.pause().catch(() => { /* lease server tự kết thúc */ });
    });
    root.addEventListener('pageshow', e => { if (e.persisted) root.location.reload(); });
    UI.session.subscribe(event => {
      if (event.type === 'death' && store.ready) UI.onDeath(event.report);
    });

    if (root.navigator && root.navigator.locks) {
      store.locked = true;
      try {
        root.navigator.locks.request('hu-gioi-workspace-session', { ifAvailable: true }, async lock => {
          if (!lock) { UI.toast('Hư Giới đang mở ở thẻ khác. Hãy đóng thẻ đó rồi tải lại trang.'); return; }
          store.locked = false;
          await new Promise(resolve => root.addEventListener('pagehide', resolve, { once: true }));
        });
      } catch (e) {
        store.locked = false;
      }
    }
  }

  function showCreation() {
    if (!canCreate()) return;
    $('welcomeRebirth').textContent = rebirth
      ? 'Đạo thân mới · giữ lại Thiên Tinh và nâng cấp Thiên Mệnh Các.'
      : 'Khai mở một đạo thân · đổi Thiên Tinh tại Thiên Mệnh Các trước khi nhập thế.';
    renderCreation();
    $('mainMenu').hidden = true;
    $('game').hidden = true;
    document.body.classList.remove('in-game');
    $('welcome').hidden = false;
    root.HU_ROUTE?.go('create');
    if (UI.createSlides?.enabled) {
      document.querySelector?.('[data-path][aria-checked="true"]')?.focus?.({ preventScroll: true });
    } else $('nameInput').focus({ preventScroll: true });
  }

  function showMenu() {
    closeCreationShop();
    $('menuStart').disabled = !hasSave() && !canCreate();
    $('menuStart').textContent = hasSave() ? 'Tiếp tục hành trình' : 'Bước vào Hư Giới';
    const saved = hasSave() ? store.load() : null;
    $('menuAccount').textContent = saved?.name ? `Đạo hữu ${saved.name}` : '';
    $('menuStatus').textContent = '';
    $('welcome').hidden = true;
    $('game').hidden = true;
    $('authGate').hidden = true;
    $('mainMenu').hidden = false;
    root.HU_ROUTE?.go('menu');
    $('menuTitle').focus({ preventScroll: true });
  }

  /* Thoát gameplay → menu chính (đăng xuất chỉ ở menu chính). */
  async function exitToMenu() {
    if ($('game').hidden || entering || !ownsSession()) return;
    entering = true;
    try {
      UI.windows?.closeAll();
      if (!$('modalLayer').hidden) UI.closeModal(true);
      if (store.ready && !store.locked) {
        try { await UI.session.pause(); } catch { /* server tự đóng băng sau heartbeat timeout */ }
      }
      store.ready = false;
      $('game').hidden = true;
      document.body.classList.remove('in-game');
      showMenu();
    } finally {
      entering = false;
    }
  }

  function bindMenu() {
    const dialog = $('menuSettingsDialog');
    const motion = $('menuReduceMotion');
    const settings = $('menuSettings');
    const motionKey = 'hu-device-reduce-motion';
    try { motion.checked = root.localStorage.getItem(motionKey) === '1'; } catch { /* storage unavailable */ }
    const applyMotion = () => document.body.classList.toggle('device-reduced-motion', motion.checked);
    applyMotion();
    motion.addEventListener('change', () => {
      applyMotion();
      try { root.localStorage.setItem(motionKey, motion.checked ? '1' : '0'); } catch { /* applies for this page */ }
    });
    settings.addEventListener('click', () => {
      if (!$('mainMenu').hidden && !entering && !dialog.open) dialog.showModal();
    });
    $('menuSettingsBack').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      if (!$('mainMenu').hidden) settings.focus();
    });
    const backFromCreation = () => {
      if (!$('welcome').hidden && ownsSession() && !entering && !shopping && !rolling) showMenu();
    };
    $('switchAccount').addEventListener('click', backFromCreation);
    $('accountExit').addEventListener('click', exitToMenu);
    $('menuExit').addEventListener('click', () => root.HU_AUTH.logout());
    $('menuStart').addEventListener('click', async () => {
      if ($('mainMenu').hidden || entering || dialog.open) return;
      if (!hasSave()) return showCreation();
      const button = $('menuStart');
      entering = true;
      button.disabled = true;
      $('menuExit').disabled = true;
      settings.disabled = true;
      $('menuStatus').textContent = 'Đang tải tiến trình…';
      try {
        if (store.locked) throw Error('Hư Giới đang mở ở thẻ khác. Hãy đóng thẻ đó rồi tải lại trang.');
        const load = async (_r, report) => {
          report?.(0.3, 'Đang tải tiến trình từ máy chủ');
          await store.synchronize();
          if (!hasSave()) throw Error('Không tìm thấy tiến trình hợp lệ.');
          report?.(0.9, 'Đang bước vào Hư Giới');
          start();
        };
        if (root.HU_LOADER?.run) await root.HU_LOADER.run({ label: 'Đang tải tiến trình' }, load);
        else await load();
        $('stage')?.focus({ preventScroll: true });
      } catch (error) {
        $('menuStatus').textContent = error.message;
      } finally {
        entering = false;
        button.disabled = !hasSave() && !canCreate();
        $('menuExit').disabled = false;
        settings.disabled = false;
        if (!$('mainMenu').hidden) (button.disabled ? $('menuExit') : button).focus();
      }
    });
  }

  async function showForAccount(account) {
    if (!account?.id) throw Error('Vui lòng đăng nhập để tiếp tục hành trình.');
    creation = freshCreation();
    rebirth = false;
    rolling = '';
    await store.setAccount(account.id, account);
    accountId = account.id;
    if (!hasSave() && !canCreate()) throw Error('Chưa thể tải tiến trình. Vui lòng thử lại.');
    if (canCreate()) Object.assign(creation, UI.session.ticket.preview);
    $('accountLabel').textContent = account.email || 'Tài khoản';
    $('accountExit').textContent = 'Về menu chính';
    showMenu();
  }
  async function leaveAccount() {
    accountId = null;
    deathOpen = false;
    $('mainMenu').hidden = true;
    if ($('menuSettingsDialog').open) $('menuSettingsDialog').close();
    if (store.ready && !store.locked) {
      try { await UI.session.pause(); } catch { /* server tự đóng băng sau heartbeat timeout */ }
    }
    store.ready = false;
    UI.tutorial?.close();
    closeCreationShop();
    UI.windows?.closeAll();
    if (!$('modalLayer').hidden) UI.closeModal(true);
    UI.session.disconnect();
    $('accountLabel').textContent = 'Tài khoản';
    $('nameInput').value = '';
    $('game').hidden = true;
    $('welcome').hidden = true;
    document.body.classList.remove('in-game');
  }
  function boot() {
    buildStats();
    bindCreation();
    bindMenu();
    bindSettings();
    bindLifecycle();
    UI.booted = true;
    root.HU_AUTH?.boot({ onEnter: showForAccount, onExit: leaveAccount });
    if (!root.HU_AUTH) showForAccount(null);
  }

  UI.boot = boot;
  /* Xem trước các lựa chọn thuần dữ liệu, không mở phiên hay đọc/ghi bản lưu. */
  UI.bootPreview = function () {
    buildStats();
    bindCreation();
    renderCreation();
    UI.mainPreview?.bind();
    root.HU_AUTH?.boot({ onEnter: () => { $('authGate').hidden = true; $('welcome').hidden = false; }, onExit: () => { $('welcome').hidden = true; $('game').hidden = true; } });
    if (!root.HU_AUTH) $('welcome').hidden = false;
  };
  UI.renderCreation = renderCreation;
  UI.creation = () => creation;
export {};
