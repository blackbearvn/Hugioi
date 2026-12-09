/* Bộ não của Linh Hồ ("Bổn hệ thống"): thuần luật, không gọi mạng, không AI.
   - Nhận biết tình huống thật của đạo thân (sinh lực, thọ nguyên, đột phá, linh điền, lò chế tạo, tông môn, nhiệm vụ),
     xếp theo độ gấp; càng bỏ mặc càng nhắc gắt, tình huống hết thì quên.
   - Nhớ đã nói gì để không lặp, nhớ chủ đề đang trò chuyện ("còn gì nữa", hỏi lặp bị trêu).
   - Hiểu ý người chơi qua nhiều cách hỏi, gõ không dấu cũng được, và trả lời bằng số liệu thật.
   Module không chạm DOM: nhận "facts" do companion.js dựng từ trạng thái, nên kiểm thử được độc lập. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const COOL = 60000, RECENT = 6;
  const fold = text => String(text).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  const fill = (text, vars) => text.replace(/\{(\w+)\}/g, (_, key) => vars[key] ?? '');
  const pct = x => Math.max(0, Math.min(100, Math.round((Number(x) || 0) * 100)));
  const years = n => Math.max(0, Math.ceil(n));
  const qiLabel = f => f.qiLabel || 'Tu vi';
  const realmLabel = f => f.realmLabel || f.realmName + ' tầng ' + f.stage;

  /* ---------- Kho lời thoại ---------- */
  const chatLines = [
    'Lại ngắm ngã ba à? Mở Sơn Hà Đồ xem thử. Bổn hồ biết đợi, chân ngươi thì không nên đi oan.',
    'Chia đôi chiếu nhé. Ngươi nhập định bên ấy, bổn hồ nằm bên này... chân nhấc lên, đuôi ở dưới!',
    'Khoan ngồi! Bồ đoàn bên kia, cái mềm này là đuôi bổn hồ!',
    'Gió tới rồi. Bổn hồ giữ chỗ mát này nhé? Có việc cứ gọi, tai chưa ngủ đâu.',
    'Đan hộ kiếp đâu? Xem lại sinh lực nữa. Dẫn lôi rồi mới lục tay nải, bổn hồ tìm hộ cũng không kịp!',
    'Nhìn đuôi bổn hồ có học được chiêu nào không? Bí kíp ở mục Công pháp kia kìa.',
    'Định tới đâu? Xem cảnh giới nơi ấy trước. Đường đi nhầm còn quay lại, yêu thú chưa chắc chịu chờ ngươi quay đâu.',
    'Chín đám mây... lại tan rồi! Linh thạch dễ đếm hơn, ít ra không bị gió thổi mất trước mắt bổn hồ.',
    'Tê chân chưa? Đổi thế ngồi thử đi. Ngươi nhìn cả buổi cũng không khiến tảng đá ấy mềm hơn được.',
    'Hỏi từng chuyện thôi! Bổn hồ xem được việc tu luyện trước mắt, ngày mai ai nhặt được túi linh thạch thì chịu.',
    'Ghé phường thị thì nhìn hàng trà hộ nhé. Mua hay không tùy ngươi... Bổn hồ ngửi cũng được mà.',
    'Chừa chỗ cạnh ấm trà cho bổn hồ. Bánh nướng ấy thơm... khoan, vừa rồi bổn hồ định nhắc ngươi chuyện gì nhỉ?'
  ];
  /* Lời phiếm có điều kiện: chỉ nói khi đúng tình huống nên nghe như "biết chuyện". */
  const contextChat = [
    { when: f => f.maxHp > 0 && f.hpPct >= 0.95, text: 'Sinh lực đầy rồi đấy. Muốn đi đâu? Chọn chỗ vừa sức, bổn hồ còn muốn thấy ngươi về uống trà.' },
    { when: f => !f.completed && f.need > 0 && f.qiPct >= 0.5 && f.qiPct < 1, text: '{qiLabel} được {qi}% rồi. Ừ, cứ nhịp ấy. Đừng vì bổn hồ nói mà vội thu công.' },
    { when: f => !f.completed && f.need > 0 && f.qiPct < 0.15, text: 'Mới {qi}% {qiLabel} thôi, ngươi nhìn thêm cũng chưa đầy ngay đâu. Cứ tu luyện, bổn hồ canh giúp.' },
    { when: f => f.realm === 0, text: '{realmName} rồi nhỉ. Căn cơ ra sao, đang vận hành sách nào? Xem hai thứ ấy trước chuyến đi xa đã.' },
    { when: f => f.realm >= 2, text: 'Tới {realmName}, lại có nơi mới để đi. Nhưng khoan khởi hành, cửa mở không có nghĩa yêu thú bên trong yếu đâu.' },
    { when: f => f.sectJoined, text: 'Đã có tông môn rồi, ngươi xem bảng ủy thác chưa? Cả kinh thư nữa, đừng chỉ thuộc đường tới sơn môn.' },
    { when: f => f.lifeLeft !== Infinity && f.lifeLeft > 0 && f.maxLife > 0 && f.lifeLeft / f.maxLife < 0.5, text: 'Thọ nguyên qua nửa rồi. Ngươi định tìm đan tăng thọ hay chuẩn bị đột phá? Chuyện này nên tính sớm.' }
  ];
  const urgeLines = [
    'Rảnh tay chưa? Bổn hồ có thử thách đây. Muốn nhận thì hỏi, chưa muốn cũng chẳng ai giục.',
    'Nhập môn rồi thì ghé bảng ủy thác thử xem. Đọc điều kiện đã, đừng thấy thưởng sáng mắt là nhận hết!',
    'Muốn xuống núi à? Chọn nơi lịch luyện vừa sức nhé. Chưa chuẩn bị xong thì bổn hồ nằm đợi được.'
  ];
  const nagLines = [
    '“{name}” còn {left} {unit} nữa. Bổn hồ nhắc thôi, xong việc trước mắt rồi làm nốt nhé.',
    'Lại hỏi “{name}” à? Sổ còn đây: thiếu {left} {unit}. Chưa quên đâu.',
    'Lần thứ {times} nhé: “{name}”, còn {left} {unit}. Chán việc này rồi thì hủy trước, bổn hồ mới ghi việc khác được.',
    'Thiếu {left} {unit} cho “{name}”. Sắp xong cũng đừng liều, bổn hồ không lấy thử thách đổi người đâu.'
  ];
  const hintLines = [
    'Linh điền thế nào rồi? Chín thì hái, chưa chín thì xem nước với sâu. Đứng nhìn lá không thay tưới nước được đâu.',
    'Đọc công thức chưa? Xem cả công dụng thành phẩm nữa. Đừng nhóm lò rồi mới hỏi đang luyện thứ gì!',
    'Muốn tìm đồng đạo? Ghé Truyền âm thử xem. Hỏi mãi bổn hồ thì vẫn chỉ có một con hồ đáp thôi.',
    'Nhập môn xong nhớ ghé Tàng Kinh Các mượn sách. Ủy thác cũng mở rồi, nhưng đọc điều kiện từng việc trước nhé.',
    'Khoan chọc yêu thú. Sinh lực còn bao nhiêu? Đang bị thương thì uống đan hoặc điều tức trước đã.',
    'Căn cơ đủ rồi à? Xem điều kiện phá cảnh đã. Có lôi kiếp thì đem đan, đem phù; cái đuôi này không che lôi được đâu.'
  ];
  const jokes = [
    'Có tu sĩ hỏi nhập định sao khỏi tê chân. Bổn hồ bảo: đổi sang bốn chân thử xem. Hắn nhìn một lúc, chẳng cảm tạ mà đi mất.',
    'Hai tu sĩ cãi suốt đêm xem ai nhập định giỏi. Bổn hồ nghe bên cạnh, ngủ thẳng tới sáng. Vậy phần thắng tính cho ai?',
    'Đi mua trà, sao mang bánh về à? Chủ quán bảo trà chưa tới. Bổn hồ thấy bánh vừa ra lò, đành... khỏi để hắn buồn.',
    'Bổn hồ ngồi bên lò không phải để ngộ đan đạo. Bên ấy ấm. Ngươi ngộ xong nhớ đừng đuổi bổn hồ đi nhé.'
  ];
  const sadLines = [
    'Mệt rồi à? Nghỉ chút đi. Việc chưa gấp để lát nữa, bổn hồ ngồi với ngươi.',
    'Trà đây. Muốn kể thì kể, bổn hồ nghe. Chưa muốn nói... vậy ngồi thêm một lát nhé.'
  ];

  /* ---------- Quét tình huống ---------- */
  /* Mỗi tình huống: id ổn định, kind (warn/hint/nag), p = độ gấp, lines[] = từ nhẹ đến gắt, brief = tóm tắt một vế câu. */
  function scan(f) {
    const out = [], v = { hp: pct(f.hpPct), qi: pct(f.qiPct), realmName: f.realmName, stage: f.stage, qiLabel: qiLabel(f) };
    if (f.maxHp > 0 && f.hpPct < 0.3) out.push({ id: 'hp', kind: 'warn', p: 100, vars: v, brief: 'hồi sinh lực (chỉ còn ' + v.hp + '%)', lines: [
      'Còn {hp}% sinh lực thôi! Hồi phục đã rồi hẵng đánh!',
      'Vẫn {hp}% à? Đan đâu? Không có thì ngồi điều tức, đừng bước tiếp!',
      '{hp}% sinh lực mà còn muốn đánh? Dưỡng thương đã! Bổn hồ nhắc mấy lần rồi đấy!'] });
    if (!f.completed && f.lifeLeft !== Infinity && f.maxLife > 0 && f.lifeLeft <= Math.max(3, f.maxLife * 0.1))
      out.push({ id: 'life', kind: 'warn', p: 90, vars: { n: years(f.lifeLeft) }, brief: 'cứu thọ nguyên (còn khoảng ' + years(f.lifeLeft) + ' năm)', lines: [
        'Còn khoảng {n} năm thọ nguyên. Tính chuyện tăng thọ hoặc phá cảnh đi, việc này đừng gác lại nữa.',
        'Chừng {n} năm nữa thôi! Đan tăng thọ, đường phá cảnh... ngươi đã chọn cách nào chưa?'] });
    if (!f.completed && f.need > 0 && f.qi >= f.need) out.push({ id: 'break', kind: 'hint', p: 80, vars: v, brief: 'đột phá (' + qiLabel(f).toLowerCase() + ' đã đầy)', lines: [
      '{qiLabel} đầy rồi! Xem điều kiện phá cảnh nhé. Nếu phải độ kiếp thì tìm hộ kiếp trước, đừng bấm vội.',
      'Đủ {qiLabel} rồi, bổn hồ thấy mà. Chuẩn bị chu toàn trước đã, phá cảnh không phải thi ai nhanh tay.',
      'Lại hỏi nữa à? {qiLabel} đủ rồi. Còn thử phá cảnh hay chờ, xem sức ngươi rồi quyết nhé.'] });
    if (f.gardenReady > 0) out.push({ id: 'garden', kind: 'hint', p: 60, vars: { n: f.gardenReady }, brief: 'thu hoạch ' + f.gardenReady + ' cây ở Linh điền', lines: [
      '{n} cây chín rồi! Ghé Linh điền hái nhé, bổn hồ chỉ biết nhắc, không hái hộ đâu.',
      'Lá chín vẫn còn ngoài ruộng kìa. Hái xong nhớ gieo tiếp, đừng để đất nằm nghỉ lâu hơn bổn hồ.'] });
    if (f.craftReady > 0) out.push({ id: 'craft', kind: 'hint', p: 55, vars: { n: f.craftReady }, brief: 'xem ' + f.craftReady + ' món vừa luyện xong', lines: [
      'Lò xong {n} món rồi. Qua xem nào, bổn hồ không đoán thành phẩm qua mùi được đâu.',
      '{n} món ở lò vẫn chờ đấy. Nhận xong rồi ngươi hãy quay lại nhìn mây với bổn hồ.' ] });
    if (f.mission) out.push({ id: 'mission', kind: 'nag', p: 50, vars: { name: f.mission.name, left: f.mission.left, unit: f.mission.unit },
      brief: 'làm nốt ủy thác “' + f.mission.name + '” (còn thiếu ' + f.mission.left + ' ' + f.mission.unit + ')', lines: nagLines });
    else if (!f.hasMission || f.missionDone) out.push({ id: 'nomission', kind: 'nag', p: 20, vars: {}, brief: 'nhận một thử thách của Linh Hồ', lines: urgeLines });
    if (!f.sectJoined && f.realm >= 1) out.push({ id: 'sect', kind: 'hint', p: 30, vars: v, brief: 'tìm một tông môn để nương tựa', lines: [
      '{realmName} rồi nhỉ. Muốn có chỗ nương tựa thì xem thử các tông môn, chọn nơi hợp ý ngươi.'] });
    return out.sort((a, b) => b.p - a.p);
  }

  function create(options = {}) {
    const random = options.random || (() => Math.random());
    let mem = Object.create(null), recent = [], seen = { key: null, half: '' };
    let talk = { last: '', repeats: 0, at: 0, idx: 0 };

    const pick = list => {
      const pool = list.filter(x => !recent.includes(x)), choices = pool.length ? pool : list;
      const chosen = choices[Math.floor(random() * choices.length)];
      recent.push(chosen); if (recent.length > RECENT) recent.shift();
      return chosen;
    };
    /* Quên mọi tình huống đã hết: lần sau xuất hiện lại sẽ nhắc nhẹ từ đầu. */
    const sync = list => { const ids = new Set(list.map(x => x.id)); for (const id of Object.keys(mem)) if (!ids.has(id)) delete mem[id]; };
    const say = (sit, count) => fill(sit.lines[Math.min(count, sit.lines.length - 1)], { ...sit.vars, times: count + 1 });
    const speak = sit => {
      const m = mem[sit.id] || (mem[sit.id] = { count: 0, at: -Infinity });
      const text = say(sit, m.count);
      m.count++; m.at = Date.now();
      return { id: sit.id, kind: sit.kind, text };
    };

    /* Việc gấp (cảnh báo/nhắc việc): có hồi chiêu theo từng việc, mỗi lần nhắc lại gắt hơn. */
    function urgent(f) {
      const list = scan(f); sync(list);
      const top = list.find(x => x.p >= 55 && Date.now() - (mem[x.id]?.at ?? -Infinity) >= COOL);
      return top ? speak(top) : null;
    }
    /* Lời tự lên tiếng: giục nhiệm vụ, phiếm theo bối cảnh, gợi ý mềm. */
    function chatter(f) {
      const list = scan(f); sync(list);
      const mission = list.find(x => x.id === 'mission'), roll = random();
      if (mission ? roll < 0.5 : roll < 0.35) return mission ? speak(mission) : { id: 'nomission', kind: 'nag', text: pick(urgeLines) };
      if (roll < 0.85) {
        const ctx = contextChat.filter(x => x.when(f)).map(x => x.text);
        const vars = { qi: pct(f.qiPct), realmName: f.realmName, qiLabel: qiLabel(f) };
        return { id: 'chat', kind: 'chat', text: fill(ctx.length && random() < 0.4 ? pick(ctx) : pick(chatLines), vars) };
      }
      const soft = list.find(x => x.id === 'sect');
      return { id: 'hint', kind: 'hint', text: soft && random() < 0.5 ? say(soft, 0) : pick(hintLines) };
    }
    /* Sự kiện một lần: đột phá thành công, nhiệm vụ đi được nửa đường. */
    function observe(f) {
      const key = f.realm * 1000 + f.stage, prev = seen.key; seen.key = key;
      if (prev !== null && key > prev) {
        const realmUp = Math.floor(key / 1000) > Math.floor(prev / 1000);
        return { kind: 'praise', always: true, text: realmUp
          ? 'Đã tới ' + f.realmName + ' rồi! Khoan chạy đi khoe, xem lại căn cơ và những việc vừa mở đã.'
          : 'Thêm một tầng rồi: ' + realmLabel(f) + '. Bổn hồ thấy mà! Mở thuộc tính xem tiến bộ bao nhiêu nào.' };
      }
      const m = f.mission;
      if (m && m.count >= 4 && m.progress * 2 >= m.count && m.progress < m.count && seen.half !== m.name) {
        seen.half = m.name;
        return { kind: 'praise', always: false, text: 'Ủy thác “' + m.name + '” qua nửa rồi đấy. Còn ' + m.left + ' ' + m.unit + ' nữa. Làm thong thả, đừng vì sắp xong mà liều nhé.' };
      }
      return null;
    }
    function welcome(f, awayMs) {
      if (!(awayMs >= 5 * 60000)) return null;
      const top = scan(f).find(x => x.p >= 30);
      return { kind: 'hint', text: 'Về rồi à? Chỗ bên này còn trống. Khoan ngồi, bổn hồ xem có việc gấp không đã.' + (top ? ' Trước hết, ' + top.brief + '.' : '') };
    }

    const suggestions = f => scan(f).map(x => x.brief);
    function status(f) {
      let text = (f.name ? f.name + ': ' : '') + realmLabel(f) + '; ' + qiLabel(f) + ' ' + pct(f.qiPct) + '%, sinh lực ' + pct(f.hpPct) + '%. ';
      if (!f.completed && f.lifeLeft !== Infinity) text += ' Thọ nguyên còn khoảng ' + years(f.lifeLeft) + ' năm.';
      const todo = suggestions(f).slice(0, 2);
      return text + (todo.length ? ' Bổn hồ còn ghi việc này: ' + todo.join('; ') + '.' : ' Chưa có gì gấp. Ngươi tu luyện đi, bổn hồ ngồi đây.');
    }
    function suggest(f, step) {
      const list = suggestions(f);
      if (!list.length) return 'Chưa có việc gấp đâu. Ngươi tĩnh tu đi, bổn hồ đâu có giục.';
      const start = step ? talk.idx : 0, part = list.slice(start, start + 2);
      if (!part.length) { talk.idx = 0; return 'Hết rồi. Ngươi hỏi nữa, bổn hồ cũng chỉ đọc lại sổ thôi. Lo từng việc đã nhé.'; }
      talk.idx = start + part.length;
      return (start ? 'Còn việc này nữa: ' : 'Trước hết cứ ') + part.join('. Xong rồi hãy ') + '.';
    }

    /* ---------- Hiểu ý người chơi (đã bỏ dấu) ---------- */
    const INTENTS = [
      ['tutorial', /\b(huong dan tan thu|huong dan choi|huong dan game|tham quan|dan duong|chi duong|gioi thieu cac noi)\b|^\s*huong dan\s*$/],
      ['more', /^\s*(nua|tiep|tiep di|nua di|con gi nua|con gi khac|con nua khong|roi sao)\b/],
      ['cancel', /\b(huy|bo|thoi)\b.*\bnhiem vu\b/],
      ['mission_progress', /\bnhiem vu\b.*\b(toi dau|tien do|con thieu|xong chua|the nao)\b|\b(toi dau|tien do)\b.*\bnhiem vu\b/],
      ['mission', /\b(nhiem vu|thu thach|quest)\b/],
      ['insult', /\b(ngu|ngoc|vo dung|cut|im di|im mom|ghet|ngu ngoc)\b/],
      ['bye', /\b(tam biet|bye|di ngu|ngu day|off|thoat|hen gap lai)\b/],
      ['thanks', /\b(cam on|thanks|thank|tks)\b/],
      ['who', /\b(la ai|ten gi|la gi vay)\b/],
      ['help', /\b(giup|lam duoc gi|biet lam gi|huong dan|help|co gi hay|chuc nang)\b/],
      ['status', /\b(tinh hinh|trang thai|ra sao|the nao roi|bao cao|chi so|status)\b/],
      ['breakthrough', /\b(dot pha|len cap|len canh|tang tiep|bao gio len|bao lau nua)\b/],
      ['life', /\b(tho nguyen|bao nhieu tuoi|con song|sap chet|tuoi tho)\b/],
      ['hp', /\b(mau|sinh luc|hp|hoi phuc|bi thuong|yeu qua|dan duoc)\b/],
      ['garden', /\b(linh dien|trong cay|thao duoc|thu hoach|duoc lieu|hai thuoc|linh thao)\b/],
      ['craft', /\b(che tao|lo luyen|luyen khi|luyen dan|craft)\b/],
      ['sect', /\b(tong mon|mon phai|bang phai|gia nhap)\b/],
      ['suggest', /\b(goi y|nhac|canh bao|lam gi|nen lam|tiep theo|khuyen|viec gi|viec can|lam sao)\b/],
      ['sad', /\b(chan|met|buon|nan|stress|kho qua|muon bo|chan qua)\b/],
      ['joke', /\b(ke chuyen|chuyen cuoi|joke|dua|cuoi di|hai huoc)\b/],
      ['greet', /^\s*(xin chao|chao|hello|hi|alo|hey|chao ban)\b/],
      ['praise', /\b(gioi|xinh|de thuong|dang yeu|thong minh|tuyet|hay qua)\b/]
    ];
    const understand = text => { const t = fold(text); const hit = INTENTS.find(([, re]) => re.test(t)); return hit ? hit[0] : 'unknown'; };

    function answer(intent, f, prev) {
      switch (intent) {
        case 'tutorial': return { action: 'tutorial' };
        case 'mission': return { action: 'mission' };
        case 'cancel': return { action: 'cancel' };
        case 'mission_progress': return { text: f.mission
          ? 'Ủy thác “' + f.mission.name + '”: ' + f.mission.progress + '/' + f.mission.count + ', còn ' + f.mission.left + ' ' + f.mission.unit + '.'
          : f.missionDone ? 'Xong rồi, bổn hồ đã gạch trong sổ. Muốn thử việc khác thì nói “nhiệm vụ” nhé.' : 'Sổ còn trống này. Muốn bổn hồ chọn một việc thì nói “nhiệm vụ”.' };
        case 'status': return { text: status(f) };
        case 'suggest': return { text: suggest(f, false) };
        case 'more': return { text: prev === 'suggest' || prev === 'more' ? suggest(f, true) : 'Tiếp chuyện nào cơ? Hỏi “gợi ý” hay “tình hình”, bổn hồ mới biết lật trang nào chứ.' };
        case 'greet': { const top = suggestions(f)[0]; return { text: 'Đây đây, bổn hồ nghe. ' + (top ? 'Trước hết cứ ' + top + '.' : 'Hôm nay đi đâu hay ở lại tu luyện? Bổn hồ còn biết chọn chỗ nằm.') }; }
        case 'thanks': return { text: pick(['Được rồi, bổn hồ nhận lời cảm tạ. Còn chuyện gì thì hỏi tiếp nhé.', 'Ừ, nghe rồi. Lo xong việc hãy cảm tạ tiếp, bổn hồ còn ở đây mà.']) };
        case 'praise': return { text: pick(['Nói cũng đúng... À, bổn hồ nghe rõ rồi. Có trà thì đặt bên cạnh nhé.', 'Khen thế cũng không khiến bổn hồ biết hết đâu. Chỗ chưa rõ vẫn phải xem lại sổ.']) };
        case 'who': return { text: 'Linh Hồ đây, kẻ đang ngồi trên vai ngươi đấy. Bổn hồ nhắc việc tu hành, dẫn đường, rảnh thì kể chuyện. Ngươi cần hỏi việc nào trước?' };
        case 'help': return { text: 'Muốn đi xem các nơi thì nói “hướng dẫn tân thủ”, bổn hồ dẫn đường. Còn “tình hình”, “gợi ý”, “nhiệm vụ”, “đột phá bao giờ”, “sinh lực”... hỏi từng chuyện thôi nhé, bổn hồ chỉ có một miệng.' };
        case 'insult': return { text: pick(['Tai bổn hồ thính, không cần mắng to thế. Có việc gì thì nói thẳng xem nào.', 'Giận chuyện gì? Kể rõ đi. Bổn hồ xem được sinh lực, chưa học phép đoán cơn giận đâu.']) };
        case 'bye': return { text: 'Ừ, đi thong thả. Khi về gọi bổn hồ nhé, chỗ cạnh ấm trà còn để ngươi đấy.' };
        case 'sad': return { text: pick(sadLines) };
        case 'joke': return { text: pick(jokes) };
        case 'breakthrough':
          if (f.completed) return { text: 'Viên mãn rồi, ngươi còn hỏi bao giờ đột phá nữa à? Ngồi xuống một lát đi. Đường dài thế, cuối cùng cũng đi hết rồi.' };
          if (f.need > 0 && f.qi >= f.need) return { text: qiLabel(f) + ' đầy rồi! Còn điều kiện phá cảnh với hộ kiếp, ngươi xem hết chưa? Đủ cả hãy thử nhé.' };
          return { text: qiLabel(f) + ' mới ' + pct(f.qiPct) + '%, còn chừng ' + (100 - pct(f.qiPct)) + '% nữa. Nhìn bổn hồ cũng không đầy nhanh hơn đâu, cứ tích lũy cho vững nhé.' };
        case 'hp':
          return { text: f.hpPct < 0.3 ? 'Chỉ còn ' + pct(f.hpPct) + '% sinh lực thôi! Có đan thì dùng, không thì điều tức. Dừng tay đã, nghe chưa?'
            : f.hpPct < 0.7 ? 'Sinh lực còn ' + pct(f.hpPct) + '%. Vết thương còn đó kìa, hồi phục thêm rồi hãy đi.' : 'Sinh lực còn ' + pct(f.hpPct) + '%. Muốn ra ngoài à? Chọn nơi vừa sức nhé, đầy sinh lực cũng phải xem đối thủ.' };
        case 'life':
          return { text: f.completed || f.lifeLeft === Infinity ? 'Còn lo thọ nguyên à? Ngươi đã vượt vòng sinh tử rồi. Bổn hồ cất trang sổ tuổi ấy đi nhé.'
            : 'Thọ nguyên còn khoảng ' + years(f.lifeLeft) + ' năm (đã ' + Math.floor(f.age) + '/' + Math.floor(f.maxLife) + '). ' + (f.lifeLeft <= Math.max(3, f.maxLife * 0.1) ? 'Sắp cạn rồi! Tìm đan tăng thọ hay chuẩn bị phá cảnh? Chuyện này phải lo ngay.' : 'Còn thời gian đấy, cứ tu luyện cho vững. Bổn hồ nhắc để ngươi biết mà tính đường dài.') };
        case 'garden': return { text: f.gardenReady > 0 ? 'Có ' + f.gardenReady + ' cây chín rồi! Đến Linh điền hái nhé. Nhìn bổn hồ làm gì, có bàn tay đâu mà hái hộ?' : 'Chưa chín đâu, đừng vặt lá! Gieo rồi thì xem nước với sâu trước nhé.' };
        case 'craft': return { text: f.craftReady > 0 ? 'Có ' + f.craftReady + ' món vừa xong ở lò. Qua nhận nào, bổn hồ chỉ canh miệng lò chứ không cầm hộ được.' : 'Lò chưa xong đâu. Đang luyện đan thì ghé xem thử, đừng hỏi mỗi bổn hồ rồi quên cả đan phòng.' };
        case 'sect': return { text: f.sectJoined ? 'Có tông môn bảo trợ rồi mà. Xem bảng ủy thác chưa? Còn kinh thư nữa, đừng chỉ nhớ đường tới cổng nhé.' : 'Chưa có nơi bảo trợ đâu. Đọc điều kiện thử tuyển từng tông rồi chọn nhé; thấy sơn môn đẹp vẫn chưa đủ.' };
        default: { const top = suggestions(f)[0]; return { text: pick([
          'Khoan, chuyện ấy là sao? Bổn hồ chưa hiểu. ' + (top ? 'Trước mắt, ' + top + '.' : 'Hỏi “gợi ý” hay “tình hình” trước thử xem.'),
          'Từng chuyện thôi nhé: “tình hình”, “gợi ý” hay “nhiệm vụ”? Ngươi chọn một chuyện, bổn hồ đáp ngay.']) }; }
      }
    }
    /* Trả lời tin nhắn: nhớ chủ đề trước đó, hỏi lặp quá nhiều bị trêu. */
    function reply(text, f) {
      const now = Date.now(); let intent = understand(text);
      const sameTopic = intent === talk.last && now - talk.at < 30000;
      talk.repeats = sameTopic ? talk.repeats + 1 : 0;
      const prev = talk.last; talk.last = intent; talk.at = now;
      if (intent !== 'more' && intent !== 'suggest') talk.idx = 0;
      if (talk.repeats >= 2 && !['tutorial', 'mission', 'cancel', 'more', 'suggest', 'unknown'].includes(intent))
        return { text: 'Lại chuyện ấy à? Được rồi, bổn hồ đọc lại sổ nhé: ' + (answer(intent, f, prev).text || '') };
      return answer(intent, f, prev);
    }
    function reset() { mem = Object.create(null); recent = []; seen = { key: null, half: '' }; talk = { last: '', repeats: 0, at: 0, idx: 0 }; }
    function resetMission() { delete mem.mission; delete mem.nomission; seen.half = ''; }
    return { urgent, chatter, observe, welcome, reply, understand, status, suggestions, scan, reset, resetMission };
  }

  root.HU_COMPANION_BRAIN = { create, fold, scan, nagLines };
export {};
