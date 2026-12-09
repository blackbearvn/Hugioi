/* HƯ GIỚI · Hội thoại thị trấn và lời dẫn tự sự.
   Topic/choice ID là khóa lưu. replyId chỉ định dòng gọi lại ngay sau lựa chọn.
   Quan hệ mở chủ đề, không chứng nhận người chơi đã đi qua một biến cố chính tuyến. */
const root = typeof window !== 'undefined' ? window : globalThis;

function topic(id, title, rows, choices) {
  const scene = { id, title, lines: rows.map(([who, text], i) => ({
    id: id + '.l' + String(i + 1).padStart(2, '0'), who, text
  })) };
  if (choices) scene.choices = choices.map(([choiceId, label, reply]) => ({
    id: choiceId, label, reply, replyId: id + '.reply.' + choiceId
  }));
  return scene;
}

const NPCS = {
  /* Trần Minh: người quen đường, ấm áp; nhớ người qua tên thôn và địa chỉ. */
  NPC001: {
    stranger: topic('npc-NPC001-xa-la', 'Tấm biển nghiêng', [
      ['narrator', 'Người đàn ông bên vệ đường kê vai đỡ tấm biển. Một chiếc đinh cong nằm giữa hai ngón tay ông.'],
      ['npc', 'Giữ cột hộ ta! Mũi tên quay nữa là khách tới trấn xuống tắm suối hết.'],
      ['player', 'Ta giữ rồi. Lạc Phong đi bên nào?'],
      ['npc', 'Hàng tùng, qua miếu rẽ đông. Trần Minh, chuyên chỉ đường. Giá linh thảo thì chịu, đừng hỏi luôn nhé.'],
      ['player', 'Ta từ Lạc Hà xuống, quả thật suýt hỏi tiếp. Đa tạ đạo hữu.'],
      ['npc', 'Lúc về nhớ mái miếu. Trời tối còn thấy mái, chữ trên biển thì chưa chắc.']
    ]),
    familiar: topic('npc-NPC001-quen-biet', 'Một dòng báo bình an', [
      ['narrator', 'Trên bàn Trần Minh có những phong thư buộc theo từng thôn. Ông đang dò một địa chỉ bị nhòe mực.'],
      ['npc', '“Gửi song thân”... Song thân ở đâu mới được chứ? Người đưa thư đâu có người nhà chung với hắn!'],
      ['player', 'Ta cũng chưa viết lá nào. Cầm bút rồi chẳng biết bắt đầu từ đâu.'],
      ['npc', 'Đã ăn, ngủ được, chân tay còn đủ. Ta áp tải bao năm vẫn viết mấy câu ấy.'],
      ['player', 'Chuyến chẳng kiếm được tiền cũng viết thế à?'],
      ['npc', 'Càng phải viết! Tiền không có, tin cũng không, ngươi muốn người ở nhà thức tới sáng sao?']
    ]),
    confidant: topic('npc-NPC001-tri-ky', 'Dấu cho đường về', [
      ['narrator', 'Trần Minh dùng than tô lại mũi tên trên tấm biển cũ. Ông chừa bên dưới một khoảng cho người chưa biết chữ.'],
      ['npc', 'Mưa là mất hết nét rồi. Người khắc biển này hẳn chỉ chọn hôm nắng để đi đường.'],
      ['player', 'Có khi ta mệt quá, nhìn hai gốc tùng cũng nhận không ra. Đừng nói chữ mờ trong mưa.'],
      ['npc', 'Nên ta vẽ mái miếu đây. Người đi xa bao năm còn quay lại hỏi, cái mái này phải rõ một chút.'],
      ['player', 'Ta chỉ mong lần về sau không phải cùng song thân tránh mặt chủ nợ nữa.'],
      ['npc', 'Mong được vậy. Chưa được thì cũng cứ về, tấm biển của ta đâu hỏi ngươi mang bao nhiêu linh thạch.']
    ], [
      ['de-dau', 'Ta sẽ để dấu chỉ đường cho người đi sau.', 'Trần Minh chấm than lên viên đá: “Chọn mặt khuất mưa thế này. Dấu ngươi để lại, người sau còn phải nhìn thấy.”'],
      ['n001-tim-ve', 'Ta sẽ thu xếp trở về thăm song thân.', 'Trần Minh cười: “Vậy nhớ đường qua mái miếu. Về tới nhà thì ngồi ăn cho hết bát cơm, đừng vừa ngồi đã tính đi.”']
    ])
  },
  /* Tô Nhược Vân: kiếm tu Thanh Vân, ít lời; kiểm tra sai số trước khi hành động. */
  NPC002: {
    stranger: topic('npc-NPC002-xa-la', 'Một nét còn thiếu', [
      ['narrator', 'Nữ kiếm tu giữ vỏ kiếm cách vách đá một tấc, lần theo nét trận văn dưới lớp rêu.'],
      ['npc', 'Ngoài vạch trắng! Trận thạch còn sáng, đừng bước vào.'],
      ['player', 'Ta đứng đây xem được không? Đạo hữu đang sửa nét khắc ấy à?'],
      ['npc', 'Tô Nhược Vân, Thanh Vân. Ta đối bản khắc. Nét cuối khuất mất rồi, điền bừa là mở cửa ngược đấy.'],
      ['player', 'Ta không tu kiếm, xem có hiểu không?'],
      ['npc', 'Cứ nhìn đường sáng từ đâu tới. Nó có đòi xem kiếm của ngươi đâu.']
    ]),
    familiar: topic('npc-NPC002-quen-biet', 'Lượt tuần thứ hai', [
      ['narrator', 'Tô Nhược Vân gạch một ô trên thẻ tuần tra rồi quay lại nhìn con đường vừa qua.'],
      ['player', 'Vừa đi hết một vòng rồi, đạo hữu còn tìm gì?'],
      ['npc', 'Lối ra. Ban sáng ta đi xuôi, giờ đi ngược. Hòn đá này chỉ đứng phía kia mới thấy nó che cửa.'],
      ['player', 'Trên đài Lạc Hà, người ta chỉ nhìn đối thủ. Có ai chịu quay lại xem lối ra thế này đâu.'],
      ['npc', 'Trên đài còn người phân xử. Ra ngoài ai thổi còi cho ngươi? Quay lại xem đi.'],
      ['player', 'Được, ta thử từ đầu bên kia.']
    ]),
    confidant: topic('npc-NPC002-tri-ky', 'Chỗ đứng ngoài trận', [
      ['narrator', 'Nàng đặt ba viên đá quanh trận thạch, để trống phía hướng xuống đường dân đi.'],
      ['npc', 'Lối này phải chừa. Khóa được đối thủ mà giữ luôn khách qua đường trong trận, ai đưa họ ra?'],
      ['player', 'Nhưng đối thủ cũng chạy qua được.'],
      ['npc', 'Thì đặt người giữ lối. Thêm ám hiệu ngừng trận. Đừng đợi nhốt cả hai rồi mới bảo không còn cách.'],
      ['player', 'Vậy người gác cửa còn phải biết lúc nào mở cửa.'],
      ['npc', 'Đúng. Bao giờ cùng giữ trận, nghe ta gọi rồi mới động tay nhé.']
    ], [
      ['ho-tran', 'Nếu trận pháp cần người, ta sẽ trở lại góp sức.', 'Tô Nhược Vân chỉ khoảng trống giữa ba viên đá: “Ta nhớ lời ngươi. Khi cùng giữ trận, hãy nhận rõ lối rút này trước.”'],
      ['len-duong', 'Chuyện sau này khó đoán, ta chưa thể hứa trước.', 'Tô Nhược Vân thu ba viên đá: “Được. Một người nói rõ chưa thể đến vẫn hơn một vị trí bỏ trống khi trận đã mở.”']
    ])
  },
  /* Diệp Hồng Y: Huyết Sát Môn; hiếu thắng, trực tiếp, tôn trọng người nhận thua. */
  NPC003: {
    stranger: topic('npc-NPC003-xa-la', 'Vạch trên lôi đài', [
      ['narrator', 'Nữ tu áo đỏ dùng mũi giày kẻ lại vạch sân. Thanh kiếm của nàng còn nằm nguyên trong vỏ.'],
      ['npc', 'Muốn thử thì vào! Diệp Hồng Y, Huyết Sát Môn. Còn ngươi? Báo tên trước đã.'],
      ['player', 'Khoan, ta hỏi lệ trước. Đánh tới lúc nào thì dừng?'],
      ['npc', 'Ra vạch, hoặc nhận thua. Đang múa chiêu đẹp cũng phải thu, ở đây không chấm phần ấy.'],
      ['player', 'Không dùng kiếm cũng lên được chứ?'],
      ['npc', 'Cứ đem sở trường ra! Chẳng lẽ đổi binh khí là ta không biết đánh nữa?']
    ]),
    familiar: topic('npc-NPC003-quen-biet', 'Mất nửa bước', [
      ['narrator', 'Hồng Y xếp hai hòn đá cách nhau một bước chân, rồi bất ngờ đá một hòn sang bên.'],
      ['npc', 'Nhìn chân ta! Mũi kiếm đang ở kia, nhưng ta đâu định đứng yên cho ngươi tính.'],
      ['player', 'Ta nhìn theo tay, chậm mất nửa bước rồi.'],
      ['npc', 'Biết thì sửa. Ta từng nhìn chiêu đẹp tới mức lĩnh nguyên một cước.'],
      ['player', 'Ngươi còn tự kể chuyện ấy à?'],
      ['npc', 'Không kể, chờ kẻ đá ta kể chắc? Hắn còn khoe tới giờ đấy!']
    ]),
    confidant: topic('npc-NPC003-tri-ky', 'Sau tiếng nhận thua', [
      ['narrator', 'Hồng Y ngồi trên mép đài, quấn lại dải vải đỏ ở cổ tay.'],
      ['npc', 'Nghe nhận thua thì thu tay. Muốn đánh tiếp, tìm người chịu đánh với ngươi.'],
      ['player', 'Hắn vừa chọc giận ngươi như thế mà cũng tha?'],
      ['npc', 'Ta thắng rồi. Đánh thêm để hắn bảo ta vừa điếc vừa không hiểu lệ à?'],
      ['player', 'Hóa ra lên đài với ngươi, biết dừng cũng khó bằng thắng.'],
      ['npc', 'Khó thì tập! Dọa người ta sợ hết, lần sau ai lên đánh với ta?']
    ], [
      ['ke-chuyen', 'Ta sẽ kể cho nàng những chiêu thức học được.', 'Hồng Y kéo thẳng dải vải đỏ: “Ta chờ. Kiếm pháp hay quyền pháp đều được, nhưng nhớ chỉ luôn chỗ ngươi từng bị bắt bài!”'],
      ['ti-thi', 'Lần sau gặp, chúng ta lại tỉ thí.', 'Hồng Y gõ lên vạch sân: “Một lời đã định. Vẫn quy củ cũ: ra vạch hoặc nhận thua thì dừng.”']
    ])
  },
  /* Bạch Tử Yên: dược sư nhẹ giọng, hỏi cụ thể, không chẩn đoán bằng cảm tính. */
  NPC004: {
    stranger: topic('npc-NPC004-xa-la', 'Chừa lối cho rễ', [
      ['narrator', 'Nữ tu áo trắng đang nhấc một mầm cây khỏi khe gạch. Nàng chỉ chiếc giỏ cạnh chân ngươi.'],
      ['npc', 'Giỏ sang trái một chút, phiền đạo hữu. Rễ Thanh Tâm Thảo chạm đáy giỏ rồi.'],
      ['player', 'Chỗ này cũng là thuốc ư? Ta tưởng cỏ.'],
      ['npc', 'Bạch Tử Yên. Cây còn non, gân lá chưa rõ nên dễ nhầm. Cho nó lớn thêm đã.'],
      ['player', 'Ta từng nhổ cỏ ở Lạc Hà... Mong hồi ấy không có cây này.'],
      ['npc', 'Lần sau nhìn rễ trước nhé. Dược viên không phạt người nhìn chậm đâu.']
    ]),
    familiar: topic('npc-NPC004-quen-biet', 'Hai lọ cùng màu', [
      ['narrator', 'Bạch Tử Yên đặt hai lọ sứ giống nhau lên bàn, xoay mặt nhãn về phía ngươi.'],
      ['npc', 'Lọ này rửa vết thương, lọ kia dùng cho linh thú. Đừng ngửi rồi đổi, mùi chúng gần giống nhau lắm.'],
      ['player', 'Nhãn gặp mưa nhòe hết thì sao?'],
      ['npc', 'Niêm lại, đem về cho ta. Người bị thương đâu phải để thử xem lọ nào đúng.'],
      ['player', 'Nhưng đang cần gấp, họ sẽ giục đấy.'],
      ['npc', 'Thì cứ để họ giục ta. Viết lại nhãn dễ hơn chữa thêm một vết bỏng thuốc nhiều.']
    ]),
    confidant: topic('npc-NPC004-tri-ky', 'Trang để trống', [
      ['narrator', 'Trong sổ dược của Bạch Tử Yên, dưới một mẫu lá khô còn để trống nửa trang.'],
      ['npc', 'Dược tính chưa rõ, dòng này để trống. Giấy thiếu một chữ không sao, toa thuốc sai một chữ thì có đấy.'],
      ['player', 'Cạnh mẫu lá còn ghi cả tên làng à?'],
      ['npc', 'Cùng tên mà mọc khác đất, vị đã khác rồi. Dưới chân Lạc Hà có cây gì? Kể ta nghe được không?'],
      ['player', 'Song thân ta có dùng vài cây, nhưng ta chỉ nhớ tên gọi trong thôn.'],
      ['npc', 'Thì ghi tên trong thôn. Chỗ nào không tiện kể cứ bỏ qua, ta đâu bắt ngươi khai cả gia phả.']
    ], [
      ['ke-que', 'Ta sẽ kể những vị thuốc thường mọc ở quê.', 'Bạch Tử Yên mở sang trang mới: “Bắt đầu bằng nơi mọc và hình lá nhé. Công dụng còn cần đối chiếu, ta chưa vội chép thành phương thuốc.”'],
      ['giu-rieng', 'Có vài chuyện trong nhà, ta muốn giữ riêng.', 'Bạch Tử Yên khép sổ: “Được. Trang ấy cứ để trống. Chúng ta xem hai mẫu lá trên bàn cũng đủ cả buổi rồi.”']
    ])
  },
  /* Tạ Thiên Cơ: ham khảo cứu, nói nhanh rồi tự sửa khi chứng cứ chưa đủ. */
  NPC005: {
    stranger: topic('npc-NPC005-xa-la', 'Mực trên lưng quy', [
      ['narrator', 'Một tờ bản dập hình mai rùa được chặn bằng bốn viên sỏi. Người chép sử đang cuống quýt đuổi ruồi khỏi mực.'],
      ['npc', 'Viên phải, đừng nhấc! Mực ướt... À, tại hạ Tạ Thiên Cơ, đang dập bia Huyền Quy. Suýt nữa chưa chào đã đuổi khách.'],
      ['player', 'Nét chỗ này là chữ hay đá nứt?'],
      ['npc', 'Đạo hữu cũng thấy thế à! Bản cũ chép thành chữ, bia thật lại nứt ngay dưới nét này.'],
      ['player', 'Có bản dập khác để so không?'],
      ['npc', 'Có! Đợi ta lấy. Suýt nữa ta ngồi tô vết nứt hết buổi, còn khen người xưa viết khỏe.']
    ]),
    familiar: topic('npc-NPC005-quen-biet', 'Hai bản không khớp', [
      ['narrator', 'Tạ Thiên Cơ kéo hai bản dập tới gần cửa sổ. Một chấm mực chỉ hiện rõ khi ánh nắng rọi nghiêng.'],
      ['npc', 'Khớp rồi! À, khoan... nửa trên thôi. Nửa dưới hình như người sau thêm vào.'],
      ['player', 'Vậy có đúng chuyện sáu Đại Đế dựng trận không?'],
      ['npc', 'Mới thấy giống chữ “lục”. Muốn đọc “Lục Đế” quá, tay ta cứ chực chép thêm chữ sau.'],
      ['player', 'Tay để yên đã. Cần thêm gì mới đọc được?'],
      ['npc', 'Thêm chứng tích khác dẫn cùng chỗ. Nếu nó dẫn chỗ khác... ta đành gạch chữ “lục” này vậy.']
    ]),
    confidant: topic('npc-NPC005-tri-ky', 'Dấu hỏi còn nguyên', [
      ['narrator', 'Bên lề sổ của Tạ Thiên Cơ có nhiều dấu hỏi hơn chữ. Một kết luận cũ đã được gạch rất ngay ngắn.'],
      ['npc', 'Trang này dựa bản nào, phải ghi vào. Lỡ đọc sai còn biết kéo theo mấy trang để sửa.'],
      ['player', 'Nghiên cứu bao năm, đạo hữu gạch được thật sao?'],
      ['npc', 'Gạch mà đau chứ! Nhưng để người sau mất thêm mười năm vì ta tiếc tay thì đau hơn.'],
      ['player', 'Chuyện Hư Kiếp cũng vụn từng mảnh. Chắc còn phải gạch nhiều lắm.'],
      ['npc', 'Vậy giữ cả dấu hỏi. Người viết chưa biết, đừng để sách tự biết hộ!']
    ], [
      ['noi-that', 'Ta sẽ lần từng mắt xích, không vội kết luận.', 'Tạ Thiên Cơ xoay sổ sang phía ngươi: “Vậy ghi rõ nơi tìm thấy. Lần tới có chứng tích mới, chúng ta so từ trang này.”'],
      ['can-than', 'Điều chưa xác minh, ta sẽ giữ là suy đoán.', 'Tạ Thiên Cơ khoanh dấu hỏi bên lề: “Cứ để dấu này. Ta thích một dấu hỏi đúng chỗ hơn một trang kết luận không có gốc.”']
    ])
  },
  /* Vũ Tiểu Thanh: người dẫn rừng nhanh miệng; kiến thức gắn với đồ dùng và dấu cây. */
  NPC010: {
    stranger: topic('npc-NPC010-xa-la', 'Rừng không theo người', [
      ['narrator', 'Một thiếu nữ ngồi buộc lại quai giỏ dưới bìa Hắc Lâm. Hai đầu dây được giấu gọn vào trong.'],
      ['npc', 'Đạo hữu giấu dây áo đi đã. Gai trong rừng không nhường người tu pháp, cũng chẳng sợ người luyện thân đâu.'],
      ['player', 'Đạo hữu đi đường này thường lắm à?'],
      ['npc', 'Vũ Tiểu Thanh, hái thuốc. Hôm nào thuốc ít thì nhặt thêm người lạc mang về.'],
      ['player', 'Vậy ta nhận dấu gì để khỏi bị nhặt?'],
      ['npc', 'Mặt đá trắng ở cửa rừng. Đừng bẻ cành! Sáng bẻ một cành, tối gió cho ngươi cả rừng dấu giống nhau.']
    ]),
    familiar: topic('npc-NPC010-quen-biet', 'Gói xanh, gói đỏ', [
      ['narrator', 'Tiểu Thanh bày hai gói thuốc cạnh chiếc giỏ, buộc thêm một nút dây vào gói đỏ.'],
      ['npc', 'Đỏ xua thú, xanh cầm máu. Tối không thấy màu thì sờ nút, hai kiểu khác nhau đây.'],
      ['player', 'Rơi xuống suối, cả hai cùng ướt thì sao?'],
      ['npc', 'Nên ta mới bọc hai lớp lá dầu! Đừng chờ rơi rồi mới hỏi mượn lá nhé.'],
      ['player', 'Ngươi tính cả lúc không thấy đường rồi.'],
      ['npc', 'Ta còn muốn về ăn cơm tối. Không tính trước thì chỉ còn ngồi trong rừng tính đói.']
    ]),
    confidant: topic('npc-NPC010-tri-ky', 'Chiếc túi dưới gốc cây', [
      ['narrator', 'Tiểu Thanh vạch một sơ đồ nhỏ trên đất. Cạnh hình ba gốc cây là dấu một chiếc túi.'],
      ['npc', 'Lạc nhau thì nhớ chỗ cuối còn thấy bạn đồng hành. Đừng cả hai cùng chạy đi tìm, rồi ta phải nhặt hai người.'],
      ['player', 'Trên bản đồ đánh dấu một chiếc túi, của ai thế?'],
      ['npc', 'Người hái thuốc làm rơi. Người ta đưa ra rồi, túi còn quanh ba gốc cây ấy, tìm mãi chưa thấy.'],
      ['player', 'Có dịp ta xem lại. Nhưng chưa hẹn được ngày vào rừng.'],
      ['npc', 'Ừ, nói thế ta còn nhờ người khác. Chủ túi đang đợi, không thể bảo hắn đợi mãi một chữ “sẽ”.']
    ], [
      ['hen-gap', 'Ta sẽ giúp tìm lại những vật dụng thất lạc.', 'Tiểu Thanh vạch thêm mặt đá trắng: “Ta nhớ ngươi nhận việc. Quanh ba gốc này; chưa thấy túi thì báo chưa thấy, đừng tự đi sâu hơn.”'],
      ['chua-biet', 'Ta chưa dám hứa ngày nào trở lại.', 'Tiểu Thanh xóa vòng khoanh tên người nhận: “Được, ta hỏi chuyến hái thuốc kế tiếp. Dấu cửa rừng thì cứ nhớ lấy, dùng lúc nào cũng được.”']
    ])
  },
  /* Lâm Thiết Sinh: thợ rèn cộc, xét nhiệt và độ bền, ghét che vết nứt. */
  NPC011: {
    stranger: topic('npc-NPC011-xa-la', 'Đừng thử bằng tay', [
      ['narrator', 'Tiếng búa ngừng đúng lúc ngươi bước tới. Người thợ dùng kìm gạt một mẩu sắt đen khỏi mép bàn.'],
      ['npc', 'Lùi ra! Sắt hết đỏ vẫn làm bỏng tay được đấy.'],
      ['player', 'Ta tới tìm Lâm Thiết Sinh. Thợ rèn ở đây phải không?'],
      ['npc', 'Đúng người rồi. Xem hàng đứng bên phải, bên trái còn nóng hơn tính ta đấy.'],
      ['player', 'Nhờ đạo hữu xem món pháp khí này còn bền được bao lâu.'],
      ['npc', 'Đặt xuống đã. Chưa xem mối nối, vết rạn mà hứa bền thì ta thành thầy bói mất.']
    ]),
    familiar: topic('npc-NPC011-quen-biet', 'Nghe tiếng thép', [
      ['narrator', 'Lâm Thiết Sinh gõ hai phôi thép lên đe. Một tiếng ngân dài, một tiếng đục ngắn.'],
      ['npc', 'Phôi này sáng hơn đúng không? Gõ thử... Rỗng ruột đấy, phôi thứ hai.'],
      ['player', 'Mài lại có cứu được không?'],
      ['npc', 'Mài cho sáng chỗ rỗng à? Nấu lại. Ta không bán thứ đợi tới tay khách mới gãy.'],
      ['player', 'Nấu lại cả mẻ, lò chịu lỗ lớn chứ?'],
      ['npc', 'Biển lò mang tên ai? Đồ gãy, người ta chửi đúng tên ấy. Ta chịu nấu lại còn hơn.']
    ]),
    confidant: topic('npc-NPC011-tri-ky', 'Giữ hay nấu lại', [
      ['narrator', 'Trên vách lò treo một cây búa cũ. Cán búa được thay, đầu búa vẫn sứt một góc.'],
      ['npc', 'Đi xa về thì xem đồ một lượt. Quý nó mấy, vết rạn cũng chẳng vì thế tự liền đâu.'],
      ['player', 'Thế cây búa cũ trên kia, ngươi không sửa à?'],
      ['npc', 'Của cha ta. Ta để ngắm, đâu lấy xuống đóng đinh. Già rồi còn bắt làm mãi sao được.'],
      ['player', 'Ta cũng muốn giữ vài món cũ. Có lẽ phải học xem lúc nào nên để chúng nghỉ.'],
      ['npc', 'Đem tới đây, ta chỉ cho nhìn vết nứt. Đợi gãy rồi thì chỉ còn học cách nhặt thôi.']
    ], [
      ['giu-ky-vat', 'Ta sẽ giữ pháp khí cũ và kiểm tra sau mỗi trận.', 'Lâm Thiết Sinh gõ lên mối nối của phôi mẫu: “Nhớ nhìn chỗ chịu lực này. Giữ đồ cũ thì càng không được giấu chỗ yếu của nó.”'],
      ['n011-giu-loi', 'Ta muốn học thêm cách rèn và sửa pháp khí.', 'Lâm Thiết Sinh hất cằm về phía đe: “Muốn học thì bắt đầu bằng phân loại phôi. Chưa biết miếng nào rỗng, chưa được cầm búa.”']
    ])
  },
  /* Tống Hữu Tài: vui vẻ, nói bằng giá và sổ nợ; tránh hứa lãi hoặc vật phẩm ngoài runtime. */
  NPC012: {
    stranger: topic('npc-NPC012-xa-la', 'Hỏi giá không mất tiền', [
      ['narrator', 'Chủ quầy đang kê lại bàn cân. Một bên có quả cân, bên kia đặt đúng một hạt đậu.'],
      ['npc', 'Cứ xem đi đạo hữu! Tống Hữu Tài ta chưa thu linh thạch bằng mắt bao giờ.'],
      ['player', 'Cả hạt đậu ấy cũng đem cân bán sao?'],
      ['npc', 'Thử cân thôi! Lệch một hạt ở đây, cân cả bó linh thảo là khách mất nguyên nắm linh thạch đấy.'],
      ['player', 'Vậy cho ta hỏi giá, hôm nay ta chưa mua đâu.'],
      ['npc', 'Hỏi đi! Không biết giá, ngày mai đạo hữu nhớ đường nào quay lại quầy ta?']
    ]),
    familiar: topic('npc-NPC012-quen-biet', 'Khoản cước bên lề', [
      ['narrator', 'Tống Hữu Tài dùng móng tay đè một hóa đơn bị gió cuốn. Khoản cước được ghi riêng bằng mực đỏ.'],
      ['npc', 'Quên cước qua đèo! Bán một món hụt một ít, mở cuối sổ mới biết ta chăm chỉ lỗ thế nào.'],
      ['player', 'Người mua còn đó, đòi bù được không?'],
      ['npc', 'Đầu ta quên, túi khách chịu à? Giá đã nhận rồi, không đòi thêm.'],
      ['player', 'Vậy bù khoản thiếu này ở đâu?'],
      ['npc', 'Trong lãi của ta chứ đâu. Còn chữ “cước”, viết to lên đây! Xem lần sau mắt ta lướt qua kiểu gì.']
    ]),
    confidant: topic('npc-NPC012-tri-ky', 'Món nợ có tên', [
      ['narrator', 'Cuốn sổ dày của Tống Hữu Tài có một trang ghi tên người đưa hàng, người nhận và ngày hẹn.'],
      ['npc', 'Nhận món nào ghi món ấy. Có thiếu còn biết trả ai, đỡ đứng cãi cả buổi bên cái quầy trống.'],
      ['player', 'Nợ lớn quá, ghi rồi vẫn chưa trả được thì sao?'],
      ['npc', 'Trả trước bao nhiêu, còn lại hẹn ngày nào? Nói cho rõ. Người cho nợ cũng phải mua gạo chứ.'],
      ['player', 'Song thân ta từng đứng trước cửa nhà xin khất. Ta hiểu khó nói tới mức nào.'],
      ['npc', 'Vậy cứ nói số thật. Hẹn một tháng thì người ta còn tính được; hẹn ngày vẻ vang, ai biết đợi tới mùa nào?']
    ], [
      ['ke-cho', 'Ta sẽ ghi rõ việc đã nhận, đã làm và gây ra.', 'Tống Hữu Tài vuốt phẳng trang sổ: “Ghi cả ngày nữa. Việc nào đã nhận thì ghi tên vào, khỏi quên còn nợ ai.”'],
      ['khong-hen', 'Không sửa hết được, ta vẫn tìm cách giảm bớt hậu quả.', 'Tống Hữu Tài gật đầu: “Vậy nói rõ phần có thể làm. Ta tính sổ bằng phần đã trả, không tính bằng tiếng thở dài.”']
    ])
  },
  /* Hứa Mặc: ít lời, điềm tĩnh; suy nghĩ bằng vạch nước và phép đo. */
  NPC013: {
    stranger: topic('npc-NPC013-xa-la', 'Chờ cát lắng', [
      ['narrator', 'Người bên Suối Địa Mạch đặt một lá trúc lên nước. Đầu bút của hắn dừng giữa trang sổ.'],
      ['npc', 'Đợi đã. Cát còn đục.'],
      ['player', 'Ta ở trên bờ thôi, được không?'],
      ['npc', 'Được. Ta là Hứa Mặc. Cái cần kia đo dòng ngầm, đừng hỏi hôm nay được mấy con.'],
      ['player', 'Sao lá trúc lại ngược dòng?'],
      ['npc', 'Có xoáy dưới đá. Chờ nó hết vòng sẽ thấy, mặt nước che chỗ ấy rồi.']
    ]),
    familiar: topic('npc-NPC013-quen-biet', 'Vạch nước cũ', [
      ['narrator', 'Hứa Mặc so vệt nước trên đá với một vạch mực đã phai. Hắn ghi thêm thời điểm bên dưới.'],
      ['player', 'Nước xuống thêm rồi à?'],
      ['npc', 'Dưới vạch cũ rồi. Ít mưa hay đổi địa mạch, chưa rõ.'],
      ['player', 'Làm sao biết là chuyện nào?'],
      ['npc', 'Sang nhánh kia đo. Cả hai thấp thì xem mưa. Chỉ một nhánh, lần ngược lên đó.'],
      ['player', 'Vậy ta đợi trên bờ, khỏi khuấy thêm cát.']
    ]),
    confidant: topic('npc-NPC013-tri-ky', 'Hòn đá chắn dòng', [
      ['narrator', 'Một hòn đá nhỏ nằm ngang lạch. Hứa Mặc nhấc nó lên, chờ nước chảy rồi đặt lại.'],
      ['npc', 'Lần lên chỗ nước vừa đổi. Đứng nơi đục nhất, ngươi chỉ thấy cát từ trên trôi tới.'],
      ['player', 'Chỉ hòn đá này thôi mà chặn cả nhánh ư?'],
      ['npc', 'Chỗ hẹp. Đặt ngay đây là đủ. Người đặt chắc cũng chưa nhìn xuống dưới.'],
      ['player', 'Không biết mà gây ra thì có phải chịu không?'],
      ['npc', 'Giờ biết rồi. Hòn đá còn để đây hay nhấc đi? Ta hỏi câu ấy trước.']
    ], [
      ['tim-nguon', 'Ta sẽ tìm nguyên nhân trước khi phán đoán.', 'Hứa Mặc chỉ nhánh suối phía trên: “Bắt đầu ở chỗ nước còn trong. So từng đoạn, đừng chỉ chọn đoạn hợp điều ngươi nghĩ.”'],
      ['giu-hua', 'Việc do ta lựa chọn, ta sẽ nhận phần trách nhiệm.', 'Hứa Mặc đặt hòn đá sang bờ khô: “Vậy sau khi nhận, làm phần sửa được. Nước không đổi chỉ vì người đặt đá đã nhận lỗi.”']
    ])
  },
  /* Tàng Phong: người thầy khó tính, thử bằng việc nhỏ; không ép MC dùng kiếm. */
  NPC014: {
    stranger: topic('npc-NPC014-xa-la', 'Chiếc chổi đầu hiên', [
      ['narrator', 'Lão nhân ở Kiếm Cốt Lâm không rời mắt khỏi ấm nước. Cây chổi dựa ngay chỗ ngươi định đứng.'],
      ['npc', 'Thỉnh giáo à? Chổi kia, cầm lấy. Quét cho lão phu thấy bậc thềm đã.'],
      ['player', 'Vãn bối từng quét sân ở Lạc Hà. Chổi thì còn biết cầm.'],
      ['npc', 'Vậy cầm lên! Lá ướt để riêng, lão phu không định ngồi uống trà trong khói.'],
      ['player', 'Khách tới học công pháp đều quét sân sao, tiền bối?'],
      ['npc', 'Không quét, đứng học trượt chân thì trách công pháp lão phu à? Làm xong rồi nói.']
    ]),
    familiar: topic('npc-NPC014-quen-biet', 'Nửa hơi cuối', [
      ['narrator', 'Lão nhân gõ ngón tay lên bàn, chậm hơn nhịp hô hấp của ngươi một chút.'],
      ['npc', 'Thu công! Nửa hơi cuối đâu, ngươi bỏ lại chỗ nào rồi?'],
      ['player', 'Vãn bối muốn thêm một vòng, trước khi khí tán hết.'],
      ['npc', 'Chén đầy kia. Ngươi rót thêm thử, xem có giữ được hai chén trong một chén không.'],
      ['player', 'Ướt bàn rồi... Vãn bối xin lau.'],
      ['npc', 'Lau xong hãy vận lại. Lần này giữ hết hơi, đừng tranh thêm vòng với cái chén.']
    ]),
    confidant: topic('npc-NPC014-tri-ky', 'Việc còn ở trong tay', [
      ['narrator', 'Tàng Phong đặt chén trà cạnh mảnh trận thạch. Ông xoay mặt khắc về phía ngươi.'],
      ['npc', 'Chiêu nào chưa tập nổi thì cất. Gặp nạn rồi, miệng đọc tên chiêu không đỡ đòn thay tay được đâu.'],
      ['player', 'Vãn bối cứ nghĩ tới song thân, lại muốn học nhanh thêm một chút.'],
      ['npc', 'Lão phu biết. Nhưng họ muốn mở cửa đón ngươi, đâu muốn khiêng ngươi vào vì luyện quá sức.'],
      ['player', 'Còn mảnh trận văn này, vãn bối tìm tiếp chứ ạ?'],
      ['npc', 'Tìm cho rõ thì tìm. Trước mắt rót thêm trà đã, ấm này không tự đầy vì ngươi đang lo đại sự đâu.']
    ], [
      ['tim-van', 'Vãn bối sẽ tìm rõ nguồn gốc trận văn.', 'Tàng Phong xoay mảnh đá: “Nhìn cả mặt sau. Nét trận cho biết cách vận hành; vết đục có khi cho biết bàn tay nào đã sửa nó.”'],
      ['giu-dao', 'Vãn bối sẽ ghi nhớ lời dạy và trở lại thăm tiền bối.', 'Lão nhân nhìn ra sân: “Lão phu nhớ lời ấy. Khi về, mang người nguyên vẹn là được. Chổi vẫn để đầu hiên.”']
    ])
  }
};

const DUNGEONS = {
  moc: {
    intro: 'Thanh Mộc Lâm khép tán trên đầu. Rễ cây che lối cũ; dưới một thân gãy, dấu chân mới còn đọng nước.',
    boss: 'Rễ cây siết quanh bãi trống. Cổ Mộc Yêu Vương đứng dậy, lá sắc xoay thành từng vòng quanh thân.'
  },
  thuy: {
    intro: 'Huyền Thủy Đàm không gợn sóng. Một chuỗi bọt khí đang đi ngược dòng, từ đáy sâu tới ngay dưới bờ.',
    boss: 'Mặt đầm dựng lên thành vách nước. Huyền Thủy Giao trồi khỏi đáy, lớp vảy lạnh cọ vào thềm đá.'
  },
  hoa: {
    intro: 'Trong Xích Viêm Động, nham lưu soi rõ những dấu búa trên vách. Cầu đá phía trước đã đỏ lên vì nhiệt.',
    boss: 'Xích Viêm Ma Sư bước qua dòng nham. Tro bám trên bờm bùng cháy khi nó cúi đầu gầm.'
  },
  kim: {
    intro: 'Gió Kim Phong Cốc rít qua những lưỡi kiếm gãy. Trên nền đá, từng vết chém đều hướng về cùng một chỗ.',
    boss: 'Kim Giáp Kiếm Linh đứng ở giao điểm các vết chém. Trường kiếm vừa nâng, gió trong cốc lập tức đổi hướng.'
  },
  tho: {
    intro: 'Hậu Thổ Thiên Cung nghiêng dưới tầng đất hóa đá. Bụi rơi đều từ một cột trụ dù chẳng có bước chân nào phía trước.',
    boss: 'Hậu Thổ Khôi Vương nhấc tay khỏi bệ. Các khối đá trên thân khép vào nhau, chặn kín đường qua nội điện.'
  },
  ma: {
    intro: 'Sương đen trong Cửu U Ma Uyên phủ mất mép vực. Tiếng đá rơi vọng lại từ hai hướng khác nhau.',
    boss: 'Sương cuộn khỏi một ngai đá. Cửu U Ma Chủ bước xuống, bóng của nó đi trước cả thân hình.'
  },
  loi: {
    intro: 'Lôi Đình Cổ Điện mất nửa mái. Chớp nối những nét trận văn đứt gãy; nền đá chỉ im trong khoảng ngắn giữa hai tiếng sấm.',
    boss: 'Lôi Đình Cổ Thú mở mắt dưới mái điện. Sừng nó chạm luồng chớp, thắp sáng cả dãy trụ đã cháy đen.'
  },
  tien: {
    intro: 'Thái Cổ Tiên Phủ còn nguyên các giá sách, nhưng bóng chúng trên nền lại thiếu một hàng. Cánh cửa cuối hành lang vẫn đóng.',
    boss: 'Thủ Hộ Tiên Linh hiện trước bậc thềm. Nó giơ tay, từng đạo văn trên cửa nội phủ sáng lên.'
  },
  kiephai: {
    intro: 'Thiên Môn Kiếp Hải không có bến. Những cột đá giữa sóng lôi mang vết tay của người từng dừng lại trước đây.',
    boss: 'Trước cửa thiên môn, Thiên Môn Kiếp Chủ đợi giữa hai đợt sóng. Lôi đình trên mặt biển cùng hướng về nó.'
  }
};

const ENCOUNTERS = {
  suoi: 'Nước suối làm lộ một túi linh thạch kẹt dưới gốc cây. Nút buộc đã mục; ngươi gom những viên còn mắc trong kẽ đá.',
  nong: 'Lão nông chống cuốc nhìn ngươi điều tức: “Đừng đuổi theo hơi thở.” Ngươi thử theo nhịp ông gõ, chỗ khí ứ dần thông.',
  qua: 'Quả rừng chín tách vỏ ngay trên cành. Vị ngọt mát làm dịu cổ họng; đau nhức sau chuyến đi cũng nhẹ bớt.',
  quynhan: 'Khách áo xám đặt túi linh thạch xuống phiến đá: “Ta từng được giúp ở đoạn đường này.” Nói xong, người ấy tiếp tục lên dốc.',
  duoc: 'Trong khe đá, linh thảo đã đủ tuổi mọc lẫn cây non. Ngươi chỉ hái phần trưởng thành, lấp đất lại quanh những rễ còn nhỏ.',
  thien: 'Mưa giữ ngươi dưới mái hiên có người giảng đạo. Nghe cách vận khí quen thuộc được giải từ một hướng khác, ngươi nhận ra chỗ trước đây đã hiểu thiếu.',
  hat: 'Linh điểu làm rơi một hạt giống cứng cạnh lối đi. Ngươi nhặt lên, gói riêng khỏi lớp đất ướt trong hành trang.',
  lua: 'Về tới góc phố, ngươi mở gói hàng mới mua. Dưới lớp linh thảo phủ mặt chỉ có đá cuội; người bán đã rời quầy.',
  chuong: 'Chướng khí bất ngờ tràn xuống lối mòn. Ngươi thoát ra ở phía đầu gió, nhưng lồng ngực còn đau khi hít sâu.',
  ditich: 'Trên thềm di tích, một dấu tay còn lưu nhịp vận công. Ngươi điều tức theo phần đạo niệm sót lại, hiểu thêm một chỗ khí mạch.',
  mach: 'Mưa cuốn lớp đất ở chân dốc, để lộ vỉa linh thạch mỏng. Ngươi tách những viên rời trước khi sườn đất lại sạt xuống.',
  dong: 'Cửa động phủ phủ bụi dày, hộp đan trên kệ vẫn nguyên niêm. Bên cạnh chỉ còn một bếp lò đã nguội từ lâu.',
  caonhan: 'Người qua đường nghe một nhịp thở rồi chỉ vào chỗ khí nghẽn: “Dẫn qua đây, chậm thôi.” Ngươi làm theo; lúc ngẩng lên tạ ơn, người ấy đã đi xa.',
  tuyen: 'Linh tuyền len qua đá mát lạnh. Ngươi ngâm những chỗ bầm, chờ hơi thở đều lại trước khi tiếp tục lên đường.',
  conghuong: 'Linh căn khẽ rung khi ngươi qua khe núi. Ngồi lại thuận theo luồng khí tụ về, ngươi giữ được một lượt vận công trọn vẹn.',
  thuongnhan: 'Thương nhân dọn gánh đặt ít linh tài cạnh ngươi: “Hàng lẻ, ta không mang qua đèo nữa.” Chưa hỏi được tên, gánh đã khuất sau dốc.',
  thienthu: 'Dưới bia đổ còn một trang Thiên Thư. Ngươi giữ phẳng mép rách, đọc phần đạo văn chưa bị nước xóa rồi cất kỹ.',
  tho: 'Trường Thọ Quả rụng xuống lớp lá khô. Sau khi dùng, ngươi cảm thấy sinh khí lan chậm từ ngực tới đầu ngón tay.',
  phacanh: 'Trong hốc đá có hộp đan vẫn kín sáp. Dược hương trợ phá cảnh thoảng qua khi ngươi mở nắp kiểm tra rồi cất lại.',
  trieu: 'Linh khí dâng dọc thung lũng, cỏ nghiêng cùng một phía. Ngươi tìm chỗ đứng vững rồi vận công trước khi đợt linh triều qua đi.',
  tinhhoa: 'Ngũ Hành tụ thành một quầng sáng giữa hai phiến đá. Ngươi dẫn luồng tinh hoa tản ra vào kinh mạch, không để khí va ngược.',
  tayan: 'Linh dịch ngưng chậm trên thạch nhũ. Ngươi hứng phần đã đọng, dùng từng ngụm rồi ngồi vận công tới khi khí tức lắng xuống.',
  tiennhan: 'Hư ảnh tiên nhân hiện giữa mây, một chỉ chạm tới mi tâm. Khi mây tan, ý niệm chưa thành lời còn ở lại; sinh cơ trong thân đã khác trước.'
};

const TRIBULATION = {
  ha: 'Kiếp vân Hạ Giới tan. Ngươi sửa lại hành trang, nhìn lần cuối những mái nhà dưới chân núi. Đường lên giới mới đã mở; đường về vẫn cần ghi nhớ.',
  linh: 'Lôi đình Linh Giới lắng xuống, quang môn hiện giữa không trung. Ngươi kiểm lại những ghi chép mang theo rồi bước tới ngưỡng cửa chưa có trong bản đồ.',
  tien: 'Kiếp vân Tiên Giới rút khỏi tinh hà. Trên trang Thiên Thư, dấu trận Tứ Tượng vẫn còn một khoảng thiếu. Qua thêm một cánh cửa, câu hỏi về Hư Kiếp vẫn theo cùng.'
};
  /* Chân dung người nói trong cảnh hội thoại: tên → tệp trong media/assets/characters/npcs/ha_gioi. */
  const PORTRAITS = {
    'Tô Nhược Vân': 'to_nhuoc_van', 'Tống Hữu Tài': 'tong_huu_tai', 'Diệp Hồng Y': 'diep_hong_y',
    'Vũ Tiểu Thanh': 'vu_tieu_thanh', 'Bạch Tử Yên': 'bach_tu_yen', 'Trần Minh': 'tran_minh',
    'Hứa Mặc': 'hua_mac', 'Tạ Thiên Cơ': 'ta_thien_co', 'Cố Nghiêm': 'co_nghiem', 'Triệu Hàn Phong': 'trieu_han_phong',
    /* Nhân vật chuỗi nhiệm vụ Hạ Giới: ảnh chép từ kho npcs/reserve, chọn theo ngoại hình trong hồ sơ. */
    'Tô Vân Hân': 'to_van_han', 'Trần Mặc Tiêu': 'tran_mac_tieu', 'Hoàng Phong Tử': 'hoang_phong_tu',
    'Lục Dược Trần': 'luc_duoc_tran', 'Bạch Vô Thường': 'bach_vo_thuong', 'Tạ Phù Sinh': 'ta_phu_sinh',
    'Huyền Tịch': 'huyen_tich', 'Mạc Trường Canh': 'mac_truong_canh', 'Hách Liên Như': 'hach_lien_nhu',
    'Hách Liên Cốt': 'hach_lien_cot', 'Thẩm Thanh Xuyên': 'tham_thanh_xuyen', 'Thẩm Mặc': 'tham_mac',
    'Lam Nguyệt Nhi': 'lam_nguyet_nhi', 'Triệu Thiết Sơn': 'trieu_thiet_son', 'Diệp Thanh Linh': 'diep_thanh_linh',
    'Huyết Lệ Tử': 'huyet_le_tu', 'Lý Thanh Phong': 'ly_thanh_phong', 'Lam Trạch Uyên': 'lam_trach_uyen',
    'Lầu Chủ Thiên Cơ (Huyền Tịch)': 'huyen_tich', 'Huyết Sứ': 'huyet_su', 'Âm Sát Tử': 'huyet_su',
    'Tần Phong': 'tan_phong', 'Hộ Vệ Chi Thứ': 'ho_ve_lam_gia'
  };
const data = { NPCS, DUNGEONS, ENCOUNTERS, TRIBULATION, PORTRAITS };
root.HU_STORY_DATA = data;
export default data;
export { data as 'module.exports' };
