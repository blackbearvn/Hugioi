/* Sáu cảnh khởi nguyên, một cảnh Phàm Nhân theo giới tính và một cảnh châm ngôn.
   Các đoạn dài được chia theo câu để vừa màn hình intro trên điện thoại. */
const HISTORY_SCENES = [
  /* Cảnh 1. Thuở Hỗn Độn */
  { focus: '50% 38%', parts: [
    'Tương truyền, thuở trời đất chưa phân, vạn vật còn chìm trong Hỗn Độn. Trải qua vạn cổ, giữa cõi mịt mờ tĩnh lặng ấy, Thái Cực dần sinh khởi, rồi phân hóa thành Lưỡng Nghi.',
    'Âm Dương giao hòa, thanh khí thăng lên, trọc khí lắng xuống. Trời đất thành hình, nhật nguyệt vận hành, sông núi trải dài muôn dặm. Cõi ấy, người đời sau gọi là Hư Giới.',
    'Bấy giờ, linh khí tràn đầy thiên địa, đạo vận lưu chuyển không ngừng. Dưới những dãy núi quanh năm mây phủ, linh mạch nối liền ngàn vạn dặm; cỏ cây chim thú đều thấm nhuần tinh hoa nhật nguyệt.',
    'Đó là thuở vạn vật sinh sôi, thiên địa thái hòa, cũng là thời đại huy hoàng nhất kể từ khi Hư Giới thành hình.'
  ] },
  /* Cảnh 2. Thịnh Thế Khai Nguyên */
  { focus: '34% 46%', parts: [
    'Đến thời Khai Nguyên, các bậc tiên hiền ngộ ra pháp môn dẫn khí nhập thể, luyện tinh hóa khí, lấy thân làm lò, lấy thần làm lửa. Người phàm từ đó bước lên con đường tu hành, cầu trường sinh, tìm kiếm đại đạo.',
    'Công pháp truyền qua nhiều thế hệ, dần hình thành trăm nhà đạo thống. Có người tu kiếm, lấy kiếm chứng đạo; có người luyện đan, lấy dược dưỡng thân; cũng có kẻ lấy văn tải đạo, nuôi dưỡng một thân hạo nhiên chính khí.',
    'Nơi linh mạch hội tụ, tông môn nối nhau dựng lên; đệ tử khắp bốn phương tìm đến, tiên đạo ngày một hưng thịnh.',
    'Tiếng chuông sớm từ sơn môn vọng xuống những thôn làng dưới núi. Người tu hành chuyên tâm cầu đạo, người phàm an cư lạc nghiệp. Các phương giao thương, vạn tộc cùng sinh sống, thiên hạ thái bình qua nhiều thế hệ.',
    'Cổ tịch gọi những năm tháng ấy là thịnh thế Khai Nguyên.'
  ] },
  /* Cảnh 3. Hư Kiếp Giáng Thế */
  { focus: '50% 35%', parts: [
    'Thế nhưng, thái bình chẳng kéo dài mãi mãi.',
    'Một ngày nọ, nơi tận cùng tinh không bỗng xuất hiện một vết nứt. Không ai biết phía bên kia là chốn nào, chỉ thấy hắc ám từ đó tràn ra, che lấp tinh hà, nuốt chửng nhật nguyệt.',
    'Cùng với bóng tối là một loại khí tức quỷ dị chưa từng xuất hiện trong trời đất. Nơi nó đi qua, sinh linh héo tàn, vạn vật hóa thành tro bụi, những linh mạch tồn tại từ thuở khai thiên cũng dần khô kiệt.',
    'Tu sĩ khắp nơi xuất động, mang theo pháp bảo và thần thông nghênh chiến. Thế nhưng, họ kinh hãi nhận ra sức mạnh ấy không thuộc Ngũ Hành, cũng chẳng chịu sự ràng buộc của thiên đạo. Ngay cả những trận pháp hộ sơn từ thời thượng cổ cũng lần lượt sụp đổ.',
    'Người đời sau gọi tai kiếp ấy là Hư Kiếp.'
  ] },
  /* Cảnh 4. Đại Chiến Hư Giới */
  { focus: '48% 38%', parts: [
    'Tin dữ truyền khắp Hư Giới. Tông môn lớn nhỏ lần lượt xuất thế, vạn tộc liên minh, cùng nhau dựng lên phòng tuyến cuối cùng chống lại bóng tối.',
    'Những người từng vì một quyển đạo kinh mà tranh đấu, nay cùng giữ một tòa thành. Những kẻ từng xem nhau là tử địch, nay phải kề vai sát cánh giữa chiến trường.',
    'Kiếm tu trấn thủ tiền tuyến, đan sư ngày đêm luyện dược, trận pháp sư dựng lên từng tầng kết giới. Các đại năng lần lượt xuất thủ, đem hết sở học một đời chống đỡ tai kiếp.',
    'Cuộc chiến kéo dài suốt một nghìn năm.',
    'Có những tông môn bị xóa tên khỏi thế gian. Có những cổ tộc truyền thừa vạn năm chỉ còn lại phế tích. Có những pháp bảo truyền từ tay thầy sang tay trò, trải qua vô số chủ nhân, vẫn chưa một lần rời khỏi chiến trường.',
    'Máu nhuộm đỏ đại địa, tiếng than khóc vang vọng khắp núi sông. Hư Giới từng bước đi tới bờ vực diệt vong.'
  ] },
  /* Cảnh 5. Sáu Vị Đại Đế */
  { focus: '50% 38%', parts: [
    'Kiếm khí xé toạc tinh hà, thần thông va chạm khiến nhật nguyệt lu mờ. Dư ba quét qua đâu, tiên sơn đổ nát tới đó. Không gian vỡ vụn, thiên địa đảo lộn, vô số cường giả ngã xuống giữa chiến trường.',
    'Dẫu các bậc đại năng đã dốc cạn tinh huyết, Hư Giới vẫn không thể ngăn cản bước tiến của hắc ám. Linh mạch cạn dần, phòng tuyến liên tiếp thất thủ, còn vết nứt nơi tận cùng tinh không vẫn không ngừng mở rộng.',
    'Khi thiên địa gần như không còn đường lui, sáu vị Đại Đế đương thời cuối cùng cũng xuất thế.',
    'Sáu người liên thủ, lấy đạo cơ làm dẫn, lấy tinh huyết làm môi, lấy bản thân làm trận nhãn, bày xuống tuyệt thế đại trận Tứ Tượng Âm Dương.',
    'Thanh Long trấn phương Đông, Bạch Hổ giữ phương Tây, Chu Tước ngự phương Nam, Huyền Vũ trấn phương Bắc. Bốn phương quy vị, Âm Dương nghịch chuyển, uy năng đại trận lay động cả tinh hà.',
    'Đó là hy vọng cuối cùng của Hư Giới, cũng là trận chiến quyết định vận mệnh vạn linh.'
  ] },
  /* Cảnh 6. Đại Lục Tan Vỡ */
  { focus: '51% 38%', parts: [
    'Trận chiến cuối cùng nổ ra nơi tận cùng tinh không.',
    'Sáu vị Đại Đế đồng thời thi triển cấm thuật, tự hiến tế đạo cơ, tinh huyết và đạo quả suốt một đời tu hành. Vô thượng thần lực hội tụ, hàng tỷ đạo trận văn sáng rực khắp thiên địa. Âm Dương giao thoa, Tứ Tượng quy vị, uy năng đại trận vượt khỏi giới hạn mà thế gian có thể dung chứa.',
    'Cuối cùng, hắc triều bị đẩy lùi, vết nứt phương bắc cũng dần khép lại.',
    'Thế nhưng, cái giá phải trả quá đỗi thảm khốc.',
    'Sáu vị Đại Đế thần hình câu diệt, đại trận phát sinh biến cố, khiến toàn bộ đại lục nứt vỡ thành nhiều mảnh thiên địa.',
    'Địa mạch đứt đoạn, núi biển đảo lộn. Vô số mảnh đất lớn nhỏ trôi dạt giữa hư không. Có nơi vẫn giữ được linh khí dồi dào, có nơi hóa thành hoang vực cằn cỗi, cũng có những vùng đất bị hắc khí ăn mòn, trở thành tử địa vạn cổ.',
    'Trải qua vô số năm tháng, những mảnh thiên địa ấy dần hình thành các giới vực riêng biệt. Trong đó, Hạ Giới, Linh Giới và Tiên Giới là ba hệ giới vực rộng lớn nhất mà hậu thế biết đến.',
    'Ngoài ra, giữa hư không vẫn tồn tại vô số bí cảnh, tiểu thế giới và những vùng đất bị phong ấn từ thời thượng cổ.',
    'Đại kiếp cuối cùng cũng lùi xa. Thế nhưng, những bí mật về sáu vị Đại Đế và đại trận Tứ Tượng dần bị chôn vùi trong dòng chảy lịch sử.',
    'Không ai biết rằng, tai ách năm xưa chưa từng thực sự biến mất. Vết nứt nơi tận cùng tinh không chỉ tạm thời khép lại, còn bóng tối vẫn âm thầm chờ đợi ngày tái lâm.'
  ] }
];

const CLOSING_COLUMNS = [
  'Rượu ngon dễ tìm,',
  'tri kỷ khó gặp;',
  'núi cao sông dài,',
  'người cùng đi mới là',
  'phong cảnh đẹp nhất'
];

function build(profile = {}) {
  const youth = profile?.gender === 'nu' ? 'thiếu nữ' : profile?.gender === 'nam' ? 'thiếu niên' : 'người trẻ';
  const Youth = youth[0].toUpperCase() + youth.slice(1);
  return [
    ...HISTORY_SCENES.map(scene => ({ ...scene, parts: [...scene.parts] })),
    /* Cảnh 7. Phàm Nhân */
    { kind: 'character', focus: '55% 40%', parts: [
      'Vô số năm tháng trôi qua, chuyện đại kiếp năm xưa chỉ còn lưu lại trong những trang cổ tịch và lời kể của người đời.',
      'Tại một thôn nhỏ dưới chân núi, có một ' + youth + ' sinh ra trong gia đình nông hộ bình thường. Từ thuở nhỏ, người ấy đã quen với cuộc sống đồng áng, ngày ngày theo cha mẹ làm việc. Cuộc sống tuy đạm bạc, nhưng cũng bình yên qua từng mùa mưa nắng.',
      Youth + ' ấy không có xuất thân hiển hách, cũng chẳng mang trong mình chí lớn kinh thiên động địa. So với con đường trường sinh xa vời, cuộc sống bình dị nơi thôn dã vốn đã là điều đáng quý.',
      'Cho đến một ngày, một sự việc tình cờ xảy ra trong thôn, khiến cuộc sống vốn bình lặng của ' + youth + ' ấy bắt đầu có những đổi thay.',
      'Một đoạn nhân duyên mới, từ đây bắt đầu.'
    ] },
    { kind: 'quote', focus: '55% 40%', columns: [...CLOSING_COLUMNS], attribution: '',
      parts: [CLOSING_COLUMNS.join(' ')] }
  ];
}

/* Bản mặc định cho các công cụ kiểm truyện; giao diện luôn dựng lại theo hồ sơ mới. */
const SCENES = build();
export default SCENES;
export { build, SCENES as 'module.exports' };
