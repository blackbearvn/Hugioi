/* HƯ GIỚI · Lạc Hà là nơi học đạo thuở thiếu thời; ba tông hiện có là nơi bảo trợ.
   Tiêu Ngọc là người đồng hành thuở nhỏ của mọi giới tính. Dữ liệu không thay kết quả đo linh căn.
   ID dòng dùng cho biên tập/callback; tên kind, faction và API cũ được giữ để tương thích. */
const root = typeof window !== 'undefined' ? window : globalThis;
const freeze = Object.freeze;
const NPC = 'npcs/';
const CAST = freeze({
  'Tiêu Ngọc': NPC + 'linh_gioi/ninh_lac_thuy.webp',
  /* Bí danh hình ảnh/API cũ; không còn là nhân vật trong cảnh đường lên núi. */
  'Tiểu Thủy': NPC + 'linh_gioi/ninh_lac_thuy.webp',
  'A Liễu': NPC + 'linh_gioi/lieu_van_dao.webp',
  'Lăng Vân Phi': NPC + 'linh_gioi/tham_hoai_son.webp',
  'Hồng Liên': NPC + 'ha_gioi/diep_hong_y.webp',
  'Mộc Thanh Hoa': NPC + 'tien_gioi/do_thanh_hoa.webp',
  'Linh Hồ': 'companions/linh_ho.gif'
});
const HERO_FACE = freeze({ nam: NPC + 'linh_gioi/co_vo_ngon.webp', nu: NPC + 'linh_gioi/luc_thanh_chi.webp' });
const heroFace = gender => HERO_FACE[gender === 'nu' ? 'nu' : 'nam'];
const SECT_HOST = freeze({
  thanhvan: { who: 'Lăng Vân Phi', title: 'sư huynh', bg: 'quang_truong', place: 'Quảng trường Thanh Vân Tông' },
  huyetsat: { who: 'Hồng Liên', title: 'sư tỷ', bg: 'dai_dien', place: 'Đại điện Huyết Sát Môn' },
  vanduoc: { who: 'Mộc Thanh Hoa', title: 'sư tỷ', bg: 'duoc_vien', place: 'Dược viên Vạn Dược Cốc' }
});
/* Hàm cũ vẫn phục vụ nơi gọi đã có. Nhân vật cảnh road được ghi tường minh là Tiêu Ngọc. */
const companionOf = gender => gender === 'nu'
  ? { who: 'A Liễu', call: 'tỷ', kin: 'đệ', self: 'đệ' }
  : { who: 'Tiểu Thủy', call: 'huynh', kin: 'muội', self: 'muội' };

const ROAD_LINES_PHAP = [
  ['narrator', 'Sương sớm còn đọng trên bậc đá. Ngươi chỉnh lại chiếc tay nải song thân vá đêm trước; Tiêu Ngọc chạy theo, hai tay ôm một gói giấy dầu.'],
  ['Tiêu Ngọc', '{ten}, bánh đây. Còn ấm đấy! Đói bụng thì đến một chữ trong kinh thư cũng khó nuốt.'],
  ['player', 'Sơn môn đã mở, sao ngươi còn chạy xuống dốc?'],
  ['Tiêu Ngọc', 'Ta nghe tiếng chân ngươi trước. Ăn đi; chờ ngươi kể hết chuyện cũ, bánh đã nguội mất.'],
  ['narrator', 'Bên dưới lớp giấy là hai chiếc bánh nhỏ. Một chiếc đã vỡ mép; nàng để nguyên chiếc lành vào tay ngươi.'],
  ['player', 'Ta muốn trả món nợ của song thân. Chỉ sợ qua bao năm, vẫn chẳng đủ tư cách bước vào cửa đạo.'],
  ['Tiêu Ngọc', 'Phụ mẫu chỉ mong thư bình an. Có linh thạch thì tốt; không có, tin gửi về vẫn là tin.'],
  ['player', 'Làm tạp dịch ở Lạc Hà, ta quét sân xong chỉ dám nhìn cửa thư các. Hôm nay, cuối cùng cũng được thử sức.'],
  ['Tiêu Ngọc', 'Cáo thị đã mở phép khảo hạch. Gói bánh cầm chắc, đừng nhìn cửa thư các đến quên cả đường đi.'],
  ['player', 'Trước hết phải trắc linh căn. Ta muốn biết tư chất, rồi tự chọn công pháp và tông môn cho hợp đạo.'],
  ['narrator', 'Qua khúc quanh cuối, ba lá cờ hiện ra trên quảng trường tuyển chọn: Thanh Vân Tông, Huyết Sát Môn và Vạn Dược Cốc.'],
  ['Tiêu Ngọc', 'Thanh Vân trọng kiếm pháp, Huyết Sát trọng thực chiến, Vạn Dược trọng đan thuật. Xem môn quy và điều kiện trước, đừng chọn chỉ vì áo đẹp.'],
  ['player', 'Ta đang xem điều kiện, có nhìn áo đâu.'],
  ['Tiêu Ngọc', 'Được, đạo hữu cứ xem bảng. Ta ghi danh bên kia; khảo hạch xong, gặp nhau dưới gốc tùng. Nửa chiếc bánh này ta giữ hộ.'],
  ['player', 'Ngươi cứ lo phần ngươi. Đừng giữ bánh rồi giữ luôn cả cơ duyên của ta.'],
  ['Tiêu Ngọc', 'Cơ duyên của ngươi, tự ngươi bước qua cửa mà lấy. Nhớ tìm ta dưới gốc tùng sau khi định xong đường đi.'],
  ['narrator', 'Tiếng chuông vang. Ngươi cất gói giấy dầu, đứng trước Vấn Linh bia; tay còn chưa chạm đá, hai lối cầu đạo đã chờ một quyết định.']
];

const ROAD_LINES_THE = [
  ['narrator', 'Sương sớm còn đọng trên bậc đá. Ngươi chỉnh lại chiếc tay nải song thân vá đêm trước; Tiêu Ngọc chạy theo, hai tay ôm một gói giấy dầu.'],
  ['Tiêu Ngọc', '{ten}, bánh đây. Còn ấm đấy! Đường lên núi dài, bụng rỗng thì khí huyết cũng chẳng nghe lời.'],
  ['player', 'Sơn môn đã mở, sao ngươi còn chạy xuống dốc?'],
  ['Tiêu Ngọc', 'Ta nghe tiếng chân ngươi trước. Ăn đi; chờ ngươi kể hết chuyện cũ, bánh đã nguội mất.'],
  ['narrator', 'Bên dưới lớp giấy là hai chiếc bánh nhỏ. Một chiếc đã vỡ mép; nàng để nguyên chiếc lành vào tay ngươi.'],
  ['player', 'Ta muốn trả món nợ của song thân. Muốn đi xa, trước hết phải dựng thân này cho đủ sức chịu đường tu.'],
  ['Tiêu Ngọc', 'Phụ mẫu chỉ mong thư bình an. Có linh thạch thì tốt; không có, tin gửi về vẫn là tin.'],
  ['player', 'Làm tạp dịch ở Lạc Hà, ta quét sân xong chỉ dám nhìn người luyện quyền. Hôm nay, cuối cùng cũng được thử sức.'],
  ['Tiêu Ngọc', 'Cáo thị đã mở phép khảo hạch. Gói bánh cầm chắc, đừng mải nhìn diễn võ trường đến quên cả đường đi.'],
  ['player', 'Trước hết phải thử khí huyết và cốt cách. Ta muốn biết thân này chịu được pháp môn nào rồi mới chọn đường.'],
  ['narrator', 'Qua khúc quanh cuối, ba lá cờ hiện ra trên quảng trường tuyển chọn: Thanh Vân Tông, Huyết Sát Môn và Vạn Dược Cốc.'],
  ['Tiêu Ngọc', 'Thanh Vân có kiếm pháp, Huyết Sát có chiến pháp rèn thân, Vạn Dược có đan thuật dưỡng thể. Xem môn quy và điều kiện trước, đừng chọn chỉ vì áo đẹp.'],
  ['player', 'Ta đang xem điều kiện, có nhìn áo đâu.'],
  ['Tiêu Ngọc', 'Được, đạo hữu cứ xem bảng. Ta ghi danh bên kia; khảo hạch xong, gặp nhau dưới gốc tùng. Nửa chiếc bánh này ta giữ hộ.'],
  ['player', 'Ngươi cứ lo phần ngươi. Đừng giữ bánh rồi giữ luôn cả cơ duyên của ta.'],
  ['Tiêu Ngọc', 'Cơ duyên của ngươi, tự ngươi bước qua cửa mà lấy. Nhớ tìm ta dưới gốc tùng sau khi định xong đường đi.'],
  ['narrator', 'Tiếng chuông vang. Ngươi cất gói giấy dầu, đứng trước đài Thử Thể; tay còn chưa chạm bia, hai lối cầu đạo đã chờ một quyết định.']
];

const ROUTE_CHOICE_ROWS = [
  { id: 'seek_sect', text: 'Xin tông môn bảo trợ, dự khảo hạch', rows: [
    ['Tiêu Ngọc', 'Nếu chọn tông môn, cứ xem điều kiện rồi nhận khảo hạch. Ta sẽ ghi danh xong và chờ ngươi dưới gốc tùng.']
  ] },
  { id: 'tan_tu', text: 'Tự lập làm tán tu, tự tìm cơ duyên', rows: [
    ['Tiêu Ngọc', 'Nếu chọn tự lập, vậy giữ lấy đạo tâm. Ta vẫn chờ dưới gốc tùng; sau này đổi ý, cửa khảo hạch còn đó.']
  ] }
];

const PINE_LINES = {
  sect: [
    ['narrator', 'Sau khi nhận môn bài, ngươi gặp Tiêu Ngọc dưới gốc tùng bên lối núi. Gói giấy dầu đã nhẹ đi một nửa.'],
    ['Tiêu Ngọc', '{ten}, vậy là ngươi đã có chỗ nương thân. Môn bài chỉ mở cửa; đường tu vẫn phải tự mình giữ.'],
    ['player', 'Ta nhớ. Còn nửa chiếc bánh kia, ngươi giữ đến giờ thật sao?'],
    ['Tiêu Ngọc', 'Giữ lời hẹn thì khó hơn giữ bánh. Cầm lấy, kẻo vào tông rồi chỉ còn biết nhìn người khác dùng bữa.'],
    ['narrator', 'Tiêu Ngọc đặt nửa chiếc bánh vào tay ngươi, rồi quay về phía bàn ghi danh. Lời hẹn dưới gốc tùng đã thành một mốc đầu tiên trên đường tu.']
  ],
  tantu: [
    ['narrator', 'Rời quảng trường tuyển chọn, ngươi gặp Tiêu Ngọc dưới gốc tùng bên lối núi. Gói giấy dầu vẫn còn nửa phần.'],
    ['Tiêu Ngọc', '{ten}, ngươi thật sự chọn tự lập? Không có môn bài, mỗi bước đều phải tự dò đường đấy.'],
    ['player', 'Tán tu cũng có thể cầu đạo. Ta tự gánh cơ duyên của ta, không để song thân phải đợi một lời hứa suông.'],
    ['Tiêu Ngọc', 'Được. Cầm nửa chiếc bánh này; giữ lấy sức mà tìm đường. Nếu sau này muốn nhận bảo trợ, cứ quay lại quảng trường.'],
    ['narrator', 'Tiêu Ngọc trở về bàn ghi danh, còn ngươi bước khỏi gốc tùng với phần bánh trong tay và một con đường chưa có tên.']
  ]
};

const SECT_LINES = {
  thanhvan: [
    ['narrator', 'Một đệ tử áo xanh đối chiếu thư giới thiệu từ Lạc Hà, rồi xoay tấm môn bài cho dòng tên hướng về phía ngươi.'],
    ['Lăng Vân Phi', '{ten}? Khớp thư Lạc Hà rồi. Ta là Lăng Vân Phi, dẫn người mới ở Thanh Vân Tông. Môn bài đây.'],
    ['player', 'Tại hạ xin nhận. Thưa sư huynh, trước hết phải làm gì?'],
    ['Lăng Vân Phi', 'Danh phận của ngươi là {danhphan}, được trợ tu {buff}. Đúng cả chứ? Sai thì nói ngay, đừng lĩnh việc rồi mới tìm ta.'],
    ['player', 'Xin sư huynh chỉ chỗ môn quy và bảng ủy thác.'],
    ['Lăng Vân Phi', 'Ngay bên kia. Nhận việc vừa sức, làm xong nhớ lĩnh kết quả. Điểm lịch luyện mượn sách; cống hiến đổi đồ theo bảng riêng.'],
    ['player', 'Ở đây có người đưa thư về Lạc Hà không?'],
    ['Lăng Vân Phi', 'Có, nhớ ghi rõ nơi nhận. Còn lạ đường cứ hỏi ta. Ngày đầu ta cũng đứng đây, cầm môn bài ngược mất nửa buổi.']
  ],
  huyetsat: [
    ['narrator', 'Tiếng tập quyền vọng vào đại điện. Hồng Liên gạt một chồng võ phổ sang bên, dành chỗ đặt hồ sơ của ngươi.'],
    ['Hồng Liên', '{ten}, ra đây nhận môn bài. Ta là Hồng Liên. Cột ấy không nhận người nhập môn thay ta đâu.'],
    ['player', 'Thưa sư tỷ, muốn lên diễn võ trường thì theo lệ nào?'],
    ['Hồng Liên', 'Hai bên cùng thuận mới đấu. Nhận thua là dừng. Ai ép ngươi chịu đòn thì báo chấp sự, đừng đứng đó nghe hắn giảng rèn luyện!'],
    ['player', 'Xin ghi nhớ. Môn bài này xem danh phận ở đâu?'],
    ['Hồng Liên', 'Đây: {danhphan}, trợ tu: {buff}. Học sát khí thì học, môn quy vẫn phải giữ. Thắng rồi hại đồng môn, ta vẫn bắt.'],
    ['player', 'Vậy ta nhận ủy thác vừa sức trước, đi cho quen đường.'],
    ['Hồng Liên', 'Bảng ngoài sân. Đủ điểm lịch luyện thì mượn sách ở Tàng Kinh Các. Bao giờ muốn luận bàn, tự tới gọi ta!']
  ],
  vanduoc: [
    ['narrator', 'Mộc Thanh Hoa đặt thẻ tên cạnh một chậu cây giống. Nàng lau đất trên ngón tay rồi mới cầm hồ sơ của ngươi.'],
    ['Mộc Thanh Hoa', '{ten}, ta là Mộc Thanh Hoa. Đứng bên này nhé, cây dưới chân ngươi chưa phải cỏ dại đâu.'],
    ['player', 'Tại hạ từng phụ vườn ở Lạc Hà... Cây này quả thật chưa nhận ra. Xin sư tỷ chỉ giáo.'],
    ['Mộc Thanh Hoa', 'Đi một vòng rồi sẽ nhớ. Môn bài ghi {danhphan}; trợ tu: {buff}. Cất chỗ khô nhé, túi thuốc kia đang rỉ nước đấy.'],
    ['player', 'Muốn học luyện đan, ta phải tìm sách ở đâu?'],
    ['Mộc Thanh Hoa', 'Làm ủy thác lấy điểm lịch luyện, tới Tàng Kinh Các mượn sách. Đọc công thức, kiếm đủ nguyên liệu rồi hãy xếp mẻ ở Đan phòng.'],
    ['player', 'Còn cây nào không biết thì ta để nguyên, hỏi người trực vườn?'],
    ['Mộc Thanh Hoa', 'Đúng rồi. Ghi cả nơi mọc. Cây đợi được; nhổ nhầm làm thuốc mới khiến người bệnh phải đợi lâu.']
  ]
};

const FOX_LINES = [
  ['narrator', '{fox_entry} Ngươi nghe tiếng sột soạt trong tay nải. Một chiếc đuôi trắng thò qua nút buộc.'],
  ['Linh Hồ', '{ten}, khoan siết dây! Đuôi bổn hồ còn ở trong!'],
  ['player', 'Vậy chân trước của ngươi ở trong làm gì? Trả tay nải đây. Chủ ngươi đâu?'],
  ['Linh Hồ', 'Bổn hồ là Linh Hồ, đường nào cũng biết. Cho ngồi nhờ vai, bổn hồ dẫn ngươi về phòng. Được chứ?'],
  ['player', 'Được. Nhưng chỉ ta chỗ tu luyện trước.'],
  ['Linh Hồ', 'Vào Tu luyện. Tích đủ tu vi hoặc khí huyết rồi xem điều kiện phá cảnh. Nhìn chằm chằm không làm nó đầy nhanh hơn đâu.'],
  ['player', 'Còn thiên kiếp? Cứ đầy là lên đài sao?'],
  ['Linh Hồ', 'Khoan! Tới Độ kiếp đài đọc điều kiện, hồi sinh lực, chuẩn bị hộ kiếp đã. Pháp tu với Thể tu khác đường, đừng nhắm mắt thử!'],
  ['player', 'Vậy bế quan được không? Ở ngoài dễ phân tâm quá.'],
  ['Linh Hồ', 'Được, chọn phiên dài ngắn, xem cả thọ nguyên rồi hãy vào. Xuất quan đọc ghi chép nữa. Bổn hồ không ngồi kể hộ cả phiên đâu.'],
  ['player', 'Thuốc với linh thạch thì tìm đâu?'],
  ['Linh Hồ', '{fox_work} Gặp yêu thú quá sức nhớ chạy! Sách thì tới Tàng Kinh Các, đủ điểm và điều kiện mới mượn được.'],
  ['player', 'Còn đồ dùng cứ nhét cả vào đây à?'],
  ['Linh Hồ', 'Mở Đạo thân ra xem hành trang, thuộc tính, trang bị. Thuốc nhớ đọc công dụng! Lúc đánh nhau mới lục túi, bổn hồ không tìm hộ đâu.'],
  ['player', 'Lạc đường thì gọi ngươi thế nào?'],
  ['Linh Hồ', 'Chạm vào bổn hồ, hỏi “hướng dẫn tân thủ” hay “tình hình”. Cửa nào chưa mở thì tu tiếp, đừng bắt bổn hồ chạy vòng núi tìm!'],
  ['player', 'Vậy tìm chỗ nhập định thôi. Ngươi bám chắc.'],
  ['Linh Hồ', 'Vai chắc đấy. Ngươi nhìn đường, bổn hồ trông túi cho. Nửa chiếc bánh này... vẫn có người giữ phần à?'],
  ['narrator', 'Ngươi buộc lại gói giấy dầu. Linh Hồ thôi thò chân vào túi, vươn tai nghe tiếng chuông từ sơn môn.']
];

const fill = (text, vars) => text.replace(/\{(\w+)\}/g, (all, key) => Object.hasOwn(vars, key) ? vars[key] : all);
function dress(rows, vars, gender, prefix) {
  return rows.map(([who, text], i) => {
    const face = who === 'player' ? heroFace(gender) : (Object.hasOwn(CAST, who) ? CAST[who] : '');
    return { id: prefix + '.l' + String(i + 1).padStart(2, '0'), who, text: fill(text, vars), ...(face ? { face } : {}) };
  });
}

function routeChoices(vars, gender, path) {
  return ROUTE_CHOICE_ROWS.map(choice => {
    const lines = dress(choice.rows, vars, gender, 'opening.road.choice.' + choice.id);
    return { id: choice.id, text: choice.text, callback: lines[0].id, lines };
  });
}

function openingVars(ctx) {
  const affiliation = ctx.affiliation === 'tantu' ? 'tantu' : 'sect';
  return {
    ten: String(ctx.name || 'Đạo hữu'),
    danhphan: ctx.rank || 'đệ tử mới',
    buff: ctx.bonus || 'theo môn bài',
    fox_entry: affiliation === 'tantu'
      ? 'Vừa rời quảng trường tuyển chọn, chưa nhận môn bài,'
      : 'Vừa ra khỏi chỗ nhận môn bài,',
    fox_work: affiliation === 'tantu'
      ? 'Tạm xem Lịch luyện để tìm việc ngoài sơn môn; ngày sau nhận bảo trợ, bảng Ủy thác sẽ mở thêm việc.'
      : 'Xem Ủy thác tông môn, rồi lịch luyện xuống núi.'
  };
}

/* ctx: { name, gender, sectId, rank, bonus, path, affiliation } -> { bg, place, lines } */
function build(kind, ctx = {}) {
  ctx ||= {};
  const vars = openingVars(ctx);
  const path = ctx.path === 'the' ? 'the' : 'phap';
  if (kind === 'road') {
    const rows = path === 'the' ? ROAD_LINES_THE : ROAD_LINES_PHAP;
    return {
      bg: 'duong_nui',
      place: path === 'the' ? 'Đường từ Lạc Hà · Kỳ tuyển chọn Thể tu' : 'Đường từ Lạc Hà · Kỳ tuyển chọn Pháp tu',
      lines: dress(rows, vars, ctx.gender, path === 'the' ? 'opening.road.the' : 'opening.road'),
      choices: routeChoices(vars, ctx.gender, path)
    };
  }
  if (kind === 'sect') {
    if (!Object.hasOwn(SECT_HOST, ctx.sectId)) return null;
    const host = SECT_HOST[ctx.sectId];
    return { bg: host.bg, place: host.place, lines: dress(SECT_LINES[ctx.sectId], vars, ctx.gender, 'opening.sect.' + ctx.sectId) };
  }
  if (kind === 'pine') {
    const affiliation = ctx.affiliation === 'tantu' ? 'tantu' : 'sect';
    return { bg: 'goc_tung', place: 'Gốc tùng bên lối núi', lines: dress(PINE_LINES[affiliation], vars, ctx.gender, 'opening.pine.' + affiliation) };
  }
  if (kind === 'fox') return {
    bg: 'quang_truong',
    place: ctx.affiliation === 'tantu' ? 'Lối tìm đường của tán tu' : 'Lối về nơi ở',
    lines: dress(FOX_LINES, vars, ctx.gender, ctx.affiliation === 'tantu' ? 'opening.fox.tantu' : 'opening.fox')
  };
  return null;
}

const API = freeze({ CAST, HERO_FACE, SECT_HOST, companionOf, build, KINDS: freeze(['road', 'sect', 'pine', 'fox']) });
root.HU_OPENING = API;
export default API;
export { API as 'module.exports' };
