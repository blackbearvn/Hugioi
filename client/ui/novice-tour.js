/* Các điểm dừng chỉ giới thiệu giao diện; không tự nhận thưởng, tiêu vật phẩm hay khởi hành. */
export function tourStops(s) {
  const body = s.path === 'the';
  return [
    {
      id: 'cultivation', title: 'Tu luyện', page: 'idle', target: '.status-progress',
      text: 'Theo bổn hồ nào: ở Tu luyện, ngươi ' + (body ? 'tích khí huyết để rèn thân.' : 'tích tu vi để nâng cảnh giới.') + ' Giữ Hư Giới mở và có kết nối, rời game thì tu luyện dừng; chạm lời hướng dẫn để đi tiếp.'
    },
    {
      id: 'inventory', title: 'Nhân vật & hành trang', page: 'character:bag', target: '.gear-stage-heading',
      text: 'Tay nải đâu? Ở mục Nhân vật này, cùng thuộc tính và trang bị. Chạm từng món xem công dụng rồi hãy dùng, bổn hồ không nếm đan hộ đâu.'
    },
    {
      id: 'manuals', title: 'Công pháp', page: 'character:skills', target: '.manual-gear-panel',
      text: 'Công pháp đây. Nội tu bồi dưỡng căn cơ, ngoại tu cho chiêu thức giao chiến. Học rồi nhớ chọn vào ô vận hành nhé; sách cất kỹ quá thì lúc đánh vẫn chỉ biết nhìn bìa.'
    },
    {
      id: 'roots', title: 'Căn cơ tu hành', page: 'character:roots', target: '.path-cultivation',
      text: body ? 'Theo Thể tu thì xem Linh Cốt ở đây, rồi bồi dưỡng đạo thân. Các hướng tu luyện mở dần theo cảnh giới; chưa mở thì khoan, bổn hồ gõ cửa cũng vô ích.' : 'Căn cơ theo đạo lộ ở đây này. Mở từng tầng xem cần nguyên liệu gì, được lợi ích gì đã nhé. Đừng trút cả tay nải rồi mới hỏi thiếu món nào.'
    },
    {
      id: 'beasts', title: 'Linh thú', page: 'character:beasts', target: '.beast-heading',
      text: 'Muốn có linh thú trợ chiến à? Kết khế, nuôi dưỡng rồi chọn ở đây. Linh khế khởi đầu miễn phí, nhưng xem kỹ năng từng con đã... nhìn bổn hồ làm gì? Bổn hồ đang dẫn đường mà.'
    },
    {
      id: 'sect', title: 'Tông môn', page: 'sect:missions', target: '[data-act="sectMeasure"], .sect-missions',
      text: s.sect?.joined ? 'Bảng ủy thác đây. Chọn việc vừa sức để kiếm điểm lịch luyện với cống hiến; hết giờ thì quay lại nhận kết quả. Nhận việc xong đừng quên cả đường về nhé.' : 'Ba thế lực bảo trợ ở mục Tông môn này. Kiểm tra căn cơ rồi chọn nơi ứng tuyển; nhập môn mới nhận được ủy thác và mượn kinh thư. Chọn theo công pháp hợp căn cơ nhé, khoan nhìn cảnh sơn môn.'
    },
    {
      id: 'library', title: 'Tàng Kinh Các', page: 'sect:library', target: '[data-act="borrowSectBook"]',
      text: 'Ngửi thấy mùi giấy không? Tàng Kinh Các đấy. Nhập môn rồi thì dùng điểm lịch luyện mượn sách đan, sách rèn hoặc sách phù để mở công thức nghề phụ; đứng ngoài ngửi như bổn hồ thì chưa học được đâu.'
    },
    {
      id: 'exploration', title: 'Lịch luyện', page: 'sect:exploration', target: '.lt-dest',
      text: 'Muốn xuống núi tìm tài nguyên, kỳ ngộ thì đến Lịch luyện. Mỗi chuyến mười phút, gặp người hay yêu thú còn tùy chuyến đi. Hồi sinh lực, chọn nơi vừa sức đã; bổn hồ có đợi cũng được.'
    },
    {
      id: 'garden', title: 'Linh điền', page: 'craft:dien', target: '.workshop-banner',
      text: 'Linh điền đây. Ô trống thì gieo hạt, rồi tưới nước, bắt sâu, đợi thu hoạch làm nguyên liệu luyện đan. Đừng nhìn bổn hồ, bắt sâu ở ruộng vẫn là việc của ngươi nhé.'
    },
    {
      id: 'alchemy', title: 'Luyện đan', page: 'craft:dan', target: '.workshop-banner',
      text: 'Khoan nhóm lò! Mượn sách ở Tàng Kinh Các trước đã, rồi chọn công thức đủ dược liệu để xếp mẻ. Rời game thì mẻ đan tạm dừng; bổn hồ nằm cạnh lò cũng không luyện tiếp hộ được.'
    },
    {
      id: 'forge', title: 'Luyện pháp bảo', page: 'craft:khi', target: '.workshop-banner',
      text: 'Lò rèn pháp bảo đây, dùng linh tài để chế tạo. Nghề mở từ Kết Đan; đủ cảnh giới rồi thì mượn sách rèn, học công thức và gom nguyên liệu. Giờ chỉ xem thôi, đuôi bổn hồ còn sát lò quá.'
    },
    {
      id: 'talismans', title: 'Vẽ phù', page: 'craft:phu', target: '.workshop-banner',
      text: 'Bút mực trên phù án để vẽ phù lục, còn cần linh tài nữa. Đạt Kết Đan rồi mượn sách phù để mở công thức nhé. Khoan chấm mực, học xong hãy vẽ lên giấy.'
    },
    {
      id: 'map', title: 'Bản đồ thế giới', page: 'world:map', target: '.atlas-viewport',
      text: 'Sơn Hà Đồ đây! Phóng to sẽ thấy tông môn, phường thị với bí cảnh. Chạm địa danh xem công dụng, điều kiện mở hay đường vào; bản đồ rộng, ngón tay không cần đi thay chân đâu.'
    },
    {
      id: 'market', title: 'Phường thị & Tàng Bảo Các', page: 'world:map', placeRoute: 'world:shop', target: '#atlasDetailTitle',
      text: 'Thấy phường thị đang chỉ không? Vào Tàng Bảo Các mua hạt giống, dược liệu và vật phẩm ở đó. Phải tới đúng địa vực mới giao dịch được nhé; gọi chủ quán qua cả Sơn Hà Đồ thì hắn chưa nghe đâu.'
    },
    {
      id: 'dungeons', title: 'Bí cảnh', page: 'world:map', placeRoute: 'world:dungeons', target: '#atlasDetailTitle',
      text: 'Bí cảnh có chiến lợi phẩm, cũng có thứ giữ chiến lợi phẩm đấy. Xem cảnh giới yêu cầu với lối vào trước, chuẩn bị sinh lực và công pháp rồi hãy thử. Khoan bước, bổn hồ chưa nói hết mà!'
    },
    {
      id: 'quests', title: 'Nhiệm vụ', page: 'quests:story', target: '[data-act="claimQuest"], .quest-list',
      text: 'Sổ Nhiệm vụ ở đây, có mục tiêu, tiến độ với phần thưởng. Mở từng tuyến xem việc đang làm nhé. Xong mục tiêu còn phải chạm Nhận; nhìn phần thưởng mãi thì nó chưa vào tay nải đâu.'
    },
    {
      id: 'checkin', title: 'Điểm danh & việc hằng ngày', page: 'quests:checkin', target: '[data-window="quests"] .screen-body',
      text: 'Hôm nay điểm danh chưa? Nhận quà ở đây nhé. Thẻ Hằng ngày bên cạnh có mục tiêu với phần thưởng riêng, làm đủ rồi quay lại nhận, đừng gộp hai trang sổ làm một.'
    },
    {
      id: 'mail', title: 'Hộp thư', page: 'quests:mail', target: '[data-window="quests"] .screen-body',
      text: 'Có thư thì mở ở đây. Đọc thông báo, xem quà đính kèm rồi nhận trước khi hết hạn nhé. Đừng cất nguyên phong thư rồi tưởng đã cất luôn quà.'
    },
    {
      id: 'relations', title: 'Quan hệ', page: 'relations:characters', target: '.relation-heading',
      text: 'Sổ Quan hệ ghi người đã gặp cùng thiện cảm của họ. Còn Hảo hữu, Đạo lữ là chỗ kết giao với người chơi khác khi đủ điều kiện. Bổn hồ chỉ chỉ đường, chuyện kết giao ngươi tự tính nhé.'
    },
    {
      id: 'retreat', title: 'Bế quan', page: 'retreat', target: '[data-window="retreat"] h3',
      text: 'Muốn yên tĩnh một phiên thì vào Bế quan. Chọn thời lượng cho hợp, nhớ xem thọ nguyên; xuất quan rồi đọc ghi chép kết quả. Bổn hồ sẽ chờ ngoài cửa, không gõ đâu.'
    },
    {
      id: 'breakthrough', title: body ? 'Rèn thân & phá cảnh' : 'Độ kiếp & phá cảnh', page: 'idle', target: '.status-progress',
      text: body ? 'Khí huyết đầy rồi à? Đến Độ kiếp đài xem điều kiện rèn thân. Thể tu có quy tắc phá cảnh riêng; xác suất thế nào, phản phệ ra sao, đọc kỹ rồi hãy thử nhé.' : 'Đỉnh đại cảnh, tu vi đầy rồi mới đến Độ kiếp đài nhé. Hồi sinh lực, chuẩn bị hộ kiếp trước khi dẫn lôi. Không chịu nổi thiên kiếp có thể mất đạo thân, chuyện này bổn hồ không đùa đâu.'
    },
    {
      id: 'settings', title: 'Gọi Linh Hồ khi cần', page: 'settings:guide', target: '.settings-guide-start',
      text: 'Hết một vòng rồi! Cần xem lại thì mở Cài đặt → Hướng dẫn, hoặc chạm vào bổn hồ, nói “hướng dẫn tân thủ”. Giờ muốn làm gì trước? Ngươi chọn đi, bổn hồ theo.'
    }
  ];
}
