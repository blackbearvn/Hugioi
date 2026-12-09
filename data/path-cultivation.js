/* Hệ bồi dưỡng riêng của từng đạo lộ. Dữ liệu dùng chung cho máy chủ và giao diện. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const MAX_LEVEL = 20;
  /** @param {{mode?: 'temper'|'inscribe'|'refine', glyph?: string, part?: string}} [metadata] */
  const track = (id, name, description, bonus, perLevel, effectName, points = false, metadata = {}) =>
    Object.freeze({ id, name, description, bonus, perLevel, effectName, points, mode: 'temper', ...metadata });
  const system = (id, name, verb, description, tracks) =>
    Object.freeze({ id, name, verb, description, tracks: Object.freeze(tracks) });
  const systems = Object.freeze({
    dan: system('dan', 'Linh Hỏa', 'Tôi luyện',
      'Tôi luyện hỏa chủng, điều khiển hỏa hầu và giữ sinh cơ trong đan lô.', [
        track('fire', 'Hỏa Chủng', 'Tôi luyện hỏa chủng thuần tịnh, tăng cơ hội thành đan.', 'alchemyChance', .0025, 'Tỉ lệ thành đan', true, { glyph: '火' }),
        track('control', 'Khống Hỏa', 'Điều hòa linh hỏa để bồi dưỡng căn cơ khi tu luyện.', 'rate', .005, 'Tốc độ tu luyện', false, { glyph: '控' }),
        track('nurture', 'Ôn Dưỡng', 'Ôn dưỡng sinh cơ, tăng hiệu quả các phép và vật phẩm hồi phục.', 'heal', .005, 'Hiệu quả hồi phục', false, { glyph: '養' })
      ]),
    kiem: system('kiem', 'Kiếm Linh', 'Tôi luyện',
      'Lấy tâm tôi luyện kiếm linh, khắc kiếm văn để tăng cường từng đường kiếm.', [
        track('edge', 'Kiếm Phong', 'Mài giũa kiếm phong, tăng uy lực công kích.', 'attack', .01, 'Công kích', false, { glyph: '鋒' }),
        track('heart', 'Kiếm Tâm', 'Giữ kiếm tâm sáng tỏ, tăng cơ hội xuất kiếm bạo kích.', 'crit', .002, 'Bạo kích', true, { glyph: '心' }),
        track('resonance', 'Cộng Minh', 'Tâm và kiếm cùng nhịp, giúp căn cơ tăng trưởng nhanh hơn.', 'rate', .005, 'Tốc độ tu luyện', false, { glyph: '鳴' }),
        track('rune_phong', 'Phong', 'Khắc Phong văn lên kiếm linh, tăng uy lực công kích.', 'attack', .004, 'Công kích', false, { mode: 'inscribe', glyph: '鋒' }),
        track('rune_pha', 'Phá', 'Khắc Phá văn lên kiếm linh, bỏ qua một phần phòng thủ của đối thủ.', 'penetration', .003, 'Xuyên phòng thủ', true, { mode: 'inscribe', glyph: '破' }),
        track('rune_tat', 'Tật', 'Khắc Tật văn lên kiếm linh, giúp thân pháp linh hoạt và tăng khả năng né tránh.', 'dodge', .0015, 'Né tránh', true, { mode: 'inscribe', glyph: '疾' }),
        track('rune_tram', 'Trảm', 'Khắc Trảm văn lên kiếm linh, tăng sát thương khi bạo kích.', 'critDamage', .005, 'Sát thương bạo kích', true, { mode: 'inscribe', glyph: '斬' }),
        track('rune_sat', 'Sát', 'Khắc Sát văn lên kiếm linh, tăng cơ hội xuất kiếm bạo kích.', 'crit', .001, 'Bạo kích', true, { mode: 'inscribe', glyph: '殺' })
      ]),
    phap: system('phap', 'Đạo Ấn', 'Độ tinh xảo',
      'Tinh luyện đạo văn, ngưng linh lực thành ấn, lấy ấn tâm điều khiển thuật pháp.', [
        track('script', 'Đạo Văn', 'Tinh luyện đạo văn để tăng uy lực công kích.', 'attack', .01, 'Công kích', false, { mode: 'refine', glyph: '紋' }),
        track('power', 'Linh Ấn', 'Ngưng tụ linh lực trong đạo ấn, tăng linh lực tối đa.', 'mp', .01, 'Linh lực tối đa', false, { mode: 'refine', glyph: '印' }),
        track('focus', 'Ấn Tâm', 'Tĩnh tâm luyện ấn, tăng tốc độ hấp thụ linh khí.', 'rate', .005, 'Tốc độ tu luyện', false, { mode: 'refine', glyph: '定' })
      ]),
    the: system('the', 'Linh Cốt', 'Tôi cốt',
      'Tôi luyện sáu vị trí linh cốt và khắc cốt văn để củng cố nhục thân.', [
        track('head', 'Đầu Cốt', 'Tôi luyện Đầu Cốt vững chắc để tăng sức phòng thủ.', 'guard', .003, 'Phòng thủ', false, { glyph: '首', part: 'head' }),
        track('blood', 'Thân Cốt', 'Tôi luyện Thân Cốt, tăng sinh lực tối đa.', 'hp', .01, 'Sinh lực tối đa', false, { glyph: '身', part: 'torso' }),
        track('guard', 'Tả Tí Cốt', 'Tôi luyện Tả Tí Cốt để tăng sức phòng thủ.', 'guard', .01, 'Phòng thủ', false, { glyph: '左', part: 'left_arm' }),
        track('right_arm', 'Hữu Tí Cốt', 'Tôi luyện Hữu Tí Cốt để tăng uy lực công kích.', 'attack', .005, 'Công kích', false, { glyph: '右', part: 'right_arm' }),
        track('left_leg', 'Tả Thối Cốt', 'Tôi luyện Tả Thối Cốt, tăng khả năng né tránh.', 'dodge', .0015, 'Né tránh', true, { glyph: '足', part: 'left_leg' }),
        track('circulation', 'Hữu Thối Cốt', 'Tôi luyện Hữu Thối Cốt, dẫn khí huyết tuần hoàn để tăng tốc độ rèn thân.', 'rate', .005, 'Tốc độ rèn thân', false, { glyph: '行', part: 'right_leg' }),
        track('rune_head', 'Trấn', 'Khắc Trấn văn lên Đầu Cốt, củng cố căn cơ và tăng sinh lực tối đa.', 'hp', .002, 'Sinh lực tối đa', false, { mode: 'inscribe', glyph: '鎮', part: 'head' }),
        track('rune_torso', 'Sinh', 'Khắc Sinh văn lên Thân Cốt, tăng hiệu quả hồi phục.', 'heal', .005, 'Hiệu quả hồi phục', false, { mode: 'inscribe', glyph: '生', part: 'torso' }),
        track('rune_left_arm', 'Kiên', 'Khắc Kiên văn lên Tả Tí Cốt, tăng sức phòng thủ.', 'guard', .004, 'Phòng thủ', false, { mode: 'inscribe', glyph: '堅', part: 'left_arm' }),
        track('rune_right_arm', 'Cương', 'Khắc Cương văn lên Hữu Tí Cốt, tăng uy lực công kích.', 'attack', .004, 'Công kích', false, { mode: 'inscribe', glyph: '剛', part: 'right_arm' }),
        track('rune_left_leg', 'Hộ', 'Khắc Hộ văn lên Tả Thối Cốt, tăng khả năng né tránh.', 'dodge', .001, 'Né tránh', true, { mode: 'inscribe', glyph: '護', part: 'left_leg' }),
        track('rune_right_leg', 'Tật', 'Khắc Tật văn lên Hữu Thối Cốt, giúp thân pháp linh hoạt và tăng khả năng né tránh.', 'dodge', .0015, 'Né tránh', true, { mode: 'inscribe', glyph: '疾', part: 'right_leg' })
      ])
  });
  const object = value => !!value && typeof value === 'object' && !Array.isArray(value);
  const levelOf = (table, key) => {
    const value = object(table) && Object.hasOwn(table, key) ? table[key] : 0;
    return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.min(MAX_LEVEL, Math.floor(value))) : 0;
  };
  function normalize(raw) {
    return Object.fromEntries(Object.values(systems).map(def => {
      const table = object(raw) && Object.hasOwn(raw, def.id) ? raw[def.id] : null;
      return [def.id, Object.fromEntries(def.tracks.map(t => [t.id, levelOf(table, t.id)]))];
    }));
  }
  function systemId(state) {
    if (!state) return '';
    if (state.path === 'the') return 'the';
    if (state.path === 'kiem' || state.path === 'dan') return state.path;
    if (state.path === 'phap') return ['kiem', 'dan'].includes(state.branch) ? state.branch : 'phap';
    return '';
  }
  const capFor = realm => Math.min(MAX_LEVEL, 2 * (Math.max(0, Math.floor(Number(realm) || 0)) + 1));
  const effectText = (def, level) => level <= 0 ? 'Chưa tăng cường' : def.effectName + ' +' +
    (Math.round(def.perLevel * level * 10000) / 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) +
    (def.points ? ' điểm phần trăm' : '%');
  const API = Object.freeze({ MAX_LEVEL, systems, systemId, normalize, levelOf, capFor, effectText });
  root.HU_PATH_CULTIVATION = API;
  export default API;
export { API as 'module.exports' };
