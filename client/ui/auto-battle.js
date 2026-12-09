/* HƯ GIỚI · TỰ ĐỘNG GIAO CHIẾN
 * Chính sách chọn hành động cho từng lượt, thuần hàm: không đọc DOM, không đọc trạng thái toàn cục.
 * Giao diện dựng ngữ cảnh (ctx) từ state rồi gọi choose(); mỗi lượt vẫn là một lệnh gửi lên máy chủ,
 * nên máy chủ luôn kiểm tra lại cooldown, linh lực và vật phẩm.
 *
 * ctx.mode  'explore' (Lịch luyện, có công pháp, pháp bảo, đan phù) | 'dungeon' (Bí cảnh: công pháp ngoại tu, pháp bảo, đan hồi phục; thêm sta, run.attack)
 * Không còn chiêu cơ bản (tấn công, trọng kích, thủ thế, hồi phục): chỉ có công pháp, pháp bảo và đan dược.
 * Ưu tiên mỗi lượt: sắp gục thì hồi phục (đan, công pháp, pháp bảo); linh lực thấp thì đan hồi linh;
 * địch dồn đòn nặng thì phòng ngự; còn lại công pháp công kích mạnh nhất, thân pháp, pháp bảo, công pháp khác.
 * Chiêu tấn công chỉ đang chờ (hồi chiêu, hoặc ở Bí cảnh là thiếu thể lực) thì chờ bằng "Thủ thế":
 * engine không tốn gì, qua một lượt (hồi chiêu giảm, Bí cảnh còn hồi thể lực). Không chờ khi sinh lực dưới ngưỡng
 * hpLow để người chơi tự quyết (rút lui), vì chờ lúc đó có thể mất mạng.
 * Hết lựa chọn thật sự (không còn gì để chờ) thì trả về null (giao diện dừng tự động).
 * Không bao giờ trả về công pháp, pháp bảo hay đan mà ctx cho biết đang bị khóa (hồi chiêu, thiếu linh lực, thiếu thể lực). */
const root = typeof window !== 'undefined' ? window : globalThis;

  const DEFAULTS = Object.freeze({ skills: true, items: true, hpLow: .4, hpGuard: .65, mpLow: .15 });
  const ratio = (v, max) => max > 0 ? Math.max(0, Math.min(1, v / max)) : 0;
  const options = o => ({ ...DEFAULTS, ...(o || {}) });
  const manual = (skill, why) => ({ action: 'manual', code: skill.code,
    ...(Number.isInteger(skill.skillIndex) ? { skillIndex: skill.skillIndex } : {}), why });

  /* Không còn chiêu cơ bản: mọi hành động đều là công pháp, pháp bảo hoặc đan dược.
     Hàm trả về null khi không còn lựa chọn hợp lệ, giao diện sẽ dừng tự động. */
  /* Bí cảnh dùng chung chính sách với Lịch luyện (đan hồi phục, công pháp, pháp bảo), thêm điều kiện thể lực
     cho công pháp tấn công; sinh lực, linh lực không tự hồi nên đan hồi linh dùng sớm hơn. */
  function chooseDungeon(c, o) {
    const gated = { ...c, manuals: (c.manuals || []).filter(x => !(x.kind === 'attack' && c.sta < c.run.attack)) };
    return chooseExplore(gated, o);
  }

  function chooseExplore(c, o) {
    const hp = ratio(c.hp, c.maxHp), mp = ratio(c.mp, c.maxMp);
    const items = o.items ? (c.items || []).filter(x => x.n > 0) : [];
    const pillHp = items.find(x => x.restores === 'hp'), pillMp = items.find(x => x.restores === 'mp');
    const skills = o.skills ? (c.manuals || []).filter(x => !(x.cd > 0) && c.mp >= x.mpCost) : [];
    const artifacts = o.skills ? (c.artifacts || []).filter(x => !(x.cd > 0)) : [];

    if (hp < o.hpLow) {
      if (pillHp) return { action: 'item', code: pillHp.code, why: 'đan hồi phục' };
      const healSkill = skills.find(x => x.kind === 'heal');
      if (healSkill) return manual(healSkill, 'công pháp hồi phục');
      const healArt = artifacts.find(x => x.kind === 'heal');
      if (healArt) return { action: 'artifact', code: healArt.code, why: 'pháp bảo hồi phục' };
    }
    if (mp < o.mpLow && pillMp) return { action: 'item', code: pillMp.code, why: 'đan hồi linh lực' };
    if (c.heavy && hp < o.hpGuard) {
      const guardSkill = skills.find(x => x.kind === 'guard');
      if (guardSkill) return manual(guardSkill, 'công pháp phòng ngự');
      const guardArt = artifacts.find(x => x.kind === 'guard');
      if (guardArt) return { action: 'artifact', code: guardArt.code, why: 'pháp bảo phòng ngự' };
    }
    const attackSkill = skills.filter(x => x.kind === 'attack').sort((a, b) => (b.damage || 0) - (a.damage || 0))[0];
    if (attackSkill) return manual(attackSkill, 'công pháp công kích');
    const evadeSkill = c.heavy ? skills.find(x => x.kind === 'evade') : null;
    if (evadeSkill) return manual(evadeSkill, 'thân pháp');
    const artifact = artifacts.find(x => x.kind !== 'heal' || hp < .7);
    if (artifact) return { action: 'artifact', code: artifact.code, why: 'pháp bảo kích hoạt' };
    const other = skills[0];
    return other ? manual(other, 'công pháp hỗ trợ') : null;
  }

  /* Có chiêu tấn công đủ linh lực mà chỉ đang chờ: hồi chiêu, hoặc (Bí cảnh) chưa đủ thể lực.
     Linh lực không tự hồi trong trận nên thiếu linh lực không phải là "chờ được". */
  function waitingForAttack(c, o) {
    if (!o.skills) return false;
    const needSta = c.mode === 'dungeon' ? c.run?.attack || 0 : 0;
    return (c.manuals || []).some(x => x.kind === 'attack' && c.mp >= x.mpCost && (x.cd > 0 || (needSta > 0 && c.sta < needSta)));
  }
  const WAIT = Object.freeze({ action: 'guard', why: 'thủ thế chờ hồi chiêu' });

  /* Trả về { action, code?, why } hoặc null khi không có lựa chọn hợp lệ. */
  function choose(ctx, opts) {
    if (!ctx || ctx.over) return null;
    const o = options(opts);
    const pick = ctx.mode === 'dungeon' ? chooseDungeon(ctx, o) : chooseExplore(ctx, o);
    if (pick) return pick;
    return ratio(ctx.hp, ctx.maxHp) >= o.hpLow && waitingForAttack(ctx, o) ? WAIT : null;
  }

  const API = Object.freeze({ DEFAULTS, choose });
  root.HU_AUTO_BATTLE = API;
export default API;
export { API as 'module.exports' };
