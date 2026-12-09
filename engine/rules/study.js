/* Học công pháp, Ngộ Tính hậu thiên và chuẩn bị Tham ngộ. */
const domain = 'study';
const commands = Object.freeze(['buyStudyItem', 'studyMentor']);
function install(H) {
  const D = H.STUDY, F = H.F;
  Object.assign(H.Game.prototype, /** @type {ThisType<GameHost>} */ ({
    insightInfo() {
      const study = this.s.study || D.defaults();
      const innate = Math.max(0, Math.min(8, this.s.talent?.ngoTinh || 0));
      const acquired = Math.min(D.MAX_ACQUIRED, D.FAMILIES.reduce((n, k) => n + Math.max(0, Math.min(2, study.families[k] || 0)), 0)
        + D.MENTORS.filter(m => study.transmissions[m.id] === true).length);
      const pavilion = H.PAVILION.bonus(this.s.pavilion?.ngoTinh || 0);
      return { innate, acquired, pavilion, permanent: Math.min(D.MAX_PERMANENT, (innate + acquired) * D.POINT_BONUS + pavilion) };
    },
    studyBookReason(code) {
      const x = H.item(code), s = this.s;
      if (!x || x.kind !== 'BT' || !(s.learned[code] > 0)) return 'Chưa lĩnh ngộ công pháp này.';
      if (H.MANUALS.school(x) === 'nghe') return 'Bí tịch nghề được rèn luyện qua chế tác.';
      if (x.tier > s.realm + 1) return 'Công pháp vượt quá một bậc cảnh giới.';
      const path = x.system2?.path || (x.bodyOnly ? 'the' : 'phap');
      if (path !== (this.isBody() ? 'the' : 'phap')) return 'Công pháp không cùng đạo lộ.';
      if (x.system2?.branchId && !H.ITEM_SYSTEM2_RULES.matchesBranch(s, x.system2.branchId)) return 'Công pháp không cùng nhánh tu luyện.';
      return '';
    },
    studySupportBonus(code, elapsed = 0) {
      const st = this.s.study;
      return Math.min(D.MAX_TEMPORARY, (st?.pill?.remaining > elapsed ? D.PILL_BONUS : 0)
        + (st?.lecture?.code === code && st.lecture.remaining > elapsed ? D.LECTURE_BONUS : 0));
    },
    studyInfo(code, focus = true) {
      const x = H.item(code), mastery = Math.max(0, Math.min(1, this.s.learned[code] || 0));
      const reason = this.studyBookReason(code) || (mastery >= 1 ? 'Công pháp đã thuần thục 100%.' : '');
      const baseRate = x?.kind === 'BT' ? 1 / (F.realm_time(x.tier) * .5) : 0;
      const catchup = x ? 1 + .25 * Math.min(4, Math.max(0, this.s.realm - x.tier)) : 1;
      const permanent = this.insightInfo().permanent, temporary = focus ? this.studySupportBonus(code) : 0;
      const basis = baseRate * catchup * (focus ? 2 : 1), multiplier = 1 + permanent + temporary;
      let left = 1 - mastery, elapsed = 0;
      const ends = focus ? [this.s.study?.pill?.remaining, this.s.study?.lecture?.code === code ? this.s.study.lecture.remaining : 0].filter(n => n > 0).sort((a, b) => a - b) : [];
      for (const end of [...new Set(ends), Infinity]) {
        const rate = basis * (1 + permanent + (focus ? this.studySupportBonus(code, elapsed) : 0));
        if (!rate) { elapsed = Infinity; break; }
        const part = Math.min(end - elapsed, left / rate);
        left = Math.max(0, left - part * rate); elapsed += part;
        if (left < 1e-12) break;
      }
      return { code, mastery, eligible: !reason, reason, baseRate, catchup, permanent, temporary, multiplier, rate: basis * multiplier, seconds: elapsed };
    },
    advanceMastery(seconds) {
      if (!(seconds > 0)) return;
      const focus = this.s.retreat?.active?.mode === 'study', key = this.s.retreat?.active?.code;
      const codes = focus ? [key] : this.s.activeManuals;
      for (const code of codes) {
        const info = this.studyInfo(code, focus);
        if (!info.eligible) continue;
        this.s.learned[code] = Math.min(1, info.mastery + info.rate * seconds);
        if (this.s.learned[code] >= 1 && this.s.study.lecture?.code === code) this.s.study.lecture = null;
      }
      if (focus) {
        const st = this.s.study;
        if (st.pill) { st.pill.remaining = Math.max(0, st.pill.remaining - seconds); if (!st.pill.remaining) st.pill = null; }
        if (st.lecture?.code === key) { st.lecture.remaining = Math.max(0, st.lecture.remaining - seconds); if (!st.lecture.remaining) st.lecture = null; }
      }
    },
    assertStudyPreparation() {
      const s = this.s;
      if (!s.created || this.isDead() || s.completed) throw Error('Đạo thân hiện không thể chuẩn bị Tham ngộ.');
      if (s.retreat?.active || s.exploration?.active || s.dungeon?.active || s.dungeon?.run || s.sect?.mission || s.craftQueue?.length)
        throw Error('Hãy kết thúc hoạt động hoặc ủy thác trước khi chuẩn bị Tham ngộ.');
    },
    buyStudyItem({ code }) {
      this.assertStudyPreparation();
      const x = H.item(code);
      if (!x?.study || code !== x.code) throw Error('Kỳ trân không có trong danh mục Tham ngộ.');
      if (this.s.realm < x.tier) throw Error('Cảnh giới chưa đủ để dùng kỳ trân này.');
      const cost = F.shop_buy_price(this.price(code));
      this.spend(cost); this.add(code);
      this.log('Đã đổi ' + x.name + ' để chuẩn bị Tham ngộ.');
      return cost;
    },
    useStudyItem(x) {
      this.assertStudyPreparation();
      if (!this.count(x.key)) throw Error('Vật phẩm không có trong túi.');
      if (this.s.realm < x.tier) throw Error('Cảnh giới chưa đủ để dùng kỳ trân này.');
      const st = this.s.study, d = x.study;
      if (d.type === 'pill') {
        if (st.pill?.remaining > 0) throw Error('Đan Tham ngộ đang còn hiệu lực.');
        this.take(x.key); st.pill = { code: x.code, remaining: D.SUPPORT_SECONDS };
      } else {
        if (this.insightInfo().acquired >= D.MAX_ACQUIRED) throw Error('Ngộ Tính hậu thiên đã đạt tối đa 10 điểm trong kiếp này.');
        if ((st.families[d.family] || 0) >= d.points) throw Error('Đã lĩnh ngộ mốc này hoặc mốc cao hơn của cùng họ kỳ trân.');
        this.take(x.key); st.families[d.family] = d.points;
      }
      const message = d.type === 'pill' ? 'Đã dùng ' + x.name + ': hỗ trợ 120 phút thực sự Tham ngộ.' : 'Đã lĩnh ngộ ' + x.name + '. Ngộ Tính hậu thiên: ' + this.insightInfo().acquired + '/10.';
      this.log(message); return message;
    },
    studyMentors(code) {
      const x = H.item(code), bookReason = this.studyBookReason(code), s = this.s;
      const path = this.isBody() ? 'the' : 'phap';
      return D.MENTORS.map(m => {
        const reason = bookReason || (m.path !== path || x.tier < m.minTier || x.tier > m.maxTier || m.realm <= x.tier ? 'Cao nhân không đúng đạo lộ hoặc phạm vi cảnh giới của sách.' : '');
        return { ...m, eligible: !reason, reason, cost: F.price_ha(x?.tier || 0) * 4,
          transmissionCost: F.price_ha(x?.tier || 0) * 20, transmitted: s.study?.transmissions[m.id] === true };
      });
    },
    studyMentor({ id, code, action }) {
      this.assertStudyPreparation();
      const m = this.studyMentors(code).find(m => m.id === id);
      if (!m?.eligible) throw Error(m?.reason || 'Không có cao nhân này.');
      const st = this.s.study;
      if (action === 'lecture') {
        if ((this.s.learned[code] || 0) >= 1) throw Error('Công pháp đã thuần thục 100%; hãy chọn sách khác để thỉnh giảng.');
        if (st.lecture?.remaining > 0) throw Error('Lời giảng đạo trước vẫn còn hiệu lực; hãy tham ngộ hết trước.');
        this.spend(m.cost); st.lecture = { id, code, remaining: D.SUPPORT_SECONDS };
        this.log(m.name + ' đã giảng giải ' + H.item(code).name + ': hỗ trợ 30% trong 120 phút thực sự Tham ngộ.');
        return m.cost;
      }
      if (action !== 'transmission') throw Error('Cách thỉnh giáo không hợp lệ.');
      if ((this.s.learned[code] || 0) < 1) throw Error('Cần thuần thục công pháp 100% trước khi nhận truyền dạy.');
      if (st.transmissions[id]) throw Error('Mỗi cao nhân chỉ truyền dạy Ngộ Tính một lần mỗi kiếp.');
      if (this.insightInfo().acquired >= D.MAX_ACQUIRED) throw Error('Ngộ Tính hậu thiên đã đạt tối đa 10 điểm trong kiếp này.');
      this.spend(m.transmissionCost); st.transmissions[id] = true;
      this.log('Nhận truyền dạy từ ' + m.name + ': tăng 1 Ngộ Tính hậu thiên.');
      return m.transmissionCost;
    }
  }));
}
export default { domain, commands, install };
