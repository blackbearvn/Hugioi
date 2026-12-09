/* Các đạo hữu và đối thủ mô phỏng của chế độ hiện tại. */
const root = typeof window !== 'undefined' ? window : globalThis;

const PVP_CD=25000,DISCUSS_CD=120000;
const FRIENDS=[
 {id:'trieu-nguyet',name:'Triệu Nguyệt',gender:'nu',realm:2,title:'Thanh Vân kiếm tu',lineId:'social.friend.trieu-nguyet.greeting',line:'Đạo hữu tìm ai? À, luận kiếm? Được, đợi ta cất cái chén khỏi sân đã.'},
 {id:'ho-thanh',name:'Hồ Thanh',gender:'nam',realm:4,title:'Tán tu dược sư',lineId:'social.friend.ho-thanh.greeting',line:'Qua bên này! Khói lò hun cả áo rồi. Kể ta nghe ngoài núi có gì mới, tay ta phân thuốc, tai vẫn nghe được.'},
 {id:'bach-tuyet',name:'Bạch Tuyết',gender:'nu',realm:6,title:'Băng cốc truyền nhân',lineId:'social.friend.bach-tuyet.greeting',line:'Uống nhanh nhé. Ta vừa để chén cạnh băng thạch một lát, trà đã lạnh hơn tuyết ngoài cửa.'},
 {id:'mac-kiem',name:'Mạc Kiếm',gender:'nam',realm:8,title:'Kiếm si tán nhân',lineId:'social.friend.mac-kiem.greeting',line:'Khoan rút kiếm. Có cách nào gỡ nhựa tùng không? Ta chém cành mất một nhát, lau từ sáng chưa xong.'}
];
const DAO=[
 {id:'ly-van-du',name:'Lý Vân Du',gender:'nam',realm:1,school:'Kiếm đạo',lineId:'social.dao.ly-van-du.greeting',line:'Vai lệch rồi. Chưa rút kiếm mà cát dưới chân đã tố cáo đạo hữu. Đứng lại thử xem?'},
 {id:'to-mong',name:'Tô Mộng',gender:'nu',realm:3,school:'Đan đạo',lineId:'social.dao.to-mong.greeting',line:'Cũng phương thuốc ấy, sao mẻ này ta bớt một vị? Đừng nhìn tên người bệnh, xem mạch tượng trước.'},
 {id:'han-tu',name:'Hàn Tử',gender:'nam',realm:5,school:'Trận pháp',lineId:'social.dao.han-tu.greeting',line:'Viên thứ tư để xuống. Ba viên đầu còn chưa nghe lời, đạo hữu định gọi thêm viện binh cho chúng sao?'},
 {id:'diep-lan',name:'Diệp Lan',gender:'nu',realm:7,school:'Âm dương',lineId:'social.dao.diep-lan.greeting',line:'Đứng đây với ta một lát. Thấy bóng cây chạm vạch chưa? Trận đồ ấy, qua một khắc sẽ khác.'},
 {id:'van-thuong',name:'Vân Thương',gender:'nam',realm:9,school:'Lôi pháp',lineId:'social.dao.van-thuong.greeting',line:'Vết lôi rẽ ở đây. Đá còn ướt đấy, đạo hữu sờ thử... khoan, chỗ ấy vẫn nóng!'},
 {id:'dao-quang',name:'Dao Quang',gender:'nu',realm:11,school:'Tinh tú',lineId:'social.dao.dao-quang.greeting',line:'Hàng này sao để trống à? Đêm qua mây kín. Ta vẽ sao, đâu có vẽ xuyên được mây.'}
];
const RIVALS=[
 {id:'hanh-chu',name:'Hành Chu',gender:'nam',realm:2,power:.78,rating:960,school:'Quyền pháp'},
 {id:'lieu-yen',name:'Liễu Yên',gender:'nu',realm:4,power:.96,rating:1010,school:'Phiêu vân kiếm'},
 {id:'thach-cuong',name:'Thạch Cương',gender:'nam',realm:6,power:1.12,rating:1060,school:'Kim cương thể'},
 {id:'tich-da',name:'Tịch Dạ',gender:'nam',realm:8,power:1.28,rating:1120,school:'Ám ảnh đạo'}
];
const giftCost=f=>120+f.realm*90;
/* Mốc tình nghĩa của tri kỷ: đạt mốc thì nhận thưởng một lần cho mỗi vị. stone = đơn vị thu nhập `seconds` giây, exp = % tu vi cần. */
const BOND_MILESTONES=[
 {at:25,name:'Tương tri',reward:{stone:900}},
 {at:50,name:'Tri kỷ',reward:{exp:.03}},
 {at:75,name:'Tâm giao',reward:{stone:2400,exp:.02}},
 {at:100,name:'Sinh tử chi giao',reward:{exp:.06}}
];
/* Đạo lữ: kết duyên với một tri kỷ đã đủ tình nghĩa. Bonus tốc độ tu theo tình nghĩa; song tu có hồi chiêu; ly duyên phải chờ mới kết lại. */
const PARTNER={minAffinity:80,bindMult:6,songTuCd:600000,songTuMult:3,rateBase:.03,rateAffinity:.05,breakAffinity:30,rebindCd:864e5};
/* Chuỗi nhiệm vụ riêng của NPC Hạ Giới: mỗi vai trò có 3 bước, mở dần theo thiện cảm.
   need.type: kill (hạ yêu thú kể từ lúc nhận việc) | gift (nộp món NPC thích) | stone (nộp linh thạch, đơn vị = thu nhập `seconds` giây).
   reward: affinity (thiện cảm), stone (thu nhập `seconds` giây), exp (% tu vi cần), item (xem engine/rules/social.js). */
const NPC_QUESTS={
 'giao nhiệm vụ':[
  {name:'Một chuyến tuần sơn',desc:'Nhận việc từ {npc}, hạ yêu thú trong các chuyến lịch luyện rồi trở lại báo kết quả.',need:{type:'kill',count:25},minAffinity:0,reward:{affinity:10,stone:600}},
  {name:'Phần lễ gửi người quen',desc:'Mang ba phần {likes} tới {npc}. Người nhận nhớ món ấy hơn những lời khách sáo.',need:{type:'gift',count:3},minAffinity:20,reward:{affinity:15,stone:1200,exp:.03}},
  {name:'Chuyến tuần dài ngày',desc:'Nhận đợt trừ yêu dài hơn từ {npc}. Hoàn tất rồi trở lại lĩnh linh thạch và đan dược đã ghi.',need:{type:'kill',count:120},minAffinity:55,reward:{affinity:20,stone:3600,exp:.06,item:{pill:2,count:3}}}
 ],
 'dạy công pháp':[
  {name:'Thử nền căn cơ',desc:'Nhận lời thử sức của {npc}, dùng sở trường hạ yêu thú trong lịch luyện rồi trở lại.',need:{type:'kill',count:30},minAffinity:0,reward:{affinity:10,stone:600}},
  {name:'Lễ trước buổi học',desc:'Dâng {npc} ba phần {likes}, rồi thỉnh giáo cách vận công.',need:{type:'gift',count:3},minAffinity:20,reward:{affinity:15,exp:.04}},
  {name:'Một buổi truyền công',desc:'Nộp linh thạch cho buổi chỉ điểm của {npc}; công pháp chưa học nhận thành sách, đã học thì tăng lĩnh ngộ.',need:{type:'stone',seconds:900},minAffinity:55,reward:{affinity:20,exp:.06,item:{mastery:.3}}}
 ],
 'dạy bí tịch':[
  {name:'Kiểm lại điều đã học',desc:'Nhận việc hạ yêu thú từ {npc}, đem điều đã học ra thử trước khi đọc thêm bí tịch.',need:{type:'kill',count:30},minAffinity:0,reward:{affinity:10,stone:600}},
  {name:'Lễ bên án sách',desc:'Mang ba phần {likes} tới {npc}, cùng đối chiếu những chỗ khó trong phép tu hành.',need:{type:'gift',count:3},minAffinity:20,reward:{affinity:15,exp:.04}},
  {name:'Chú giải bí tịch',desc:'Nộp linh thạch để {npc} truyền giải bí tịch; chưa học thì nhận sách, đã học thì tăng lĩnh ngộ.',need:{type:'stone',seconds:900},minAffinity:55,reward:{affinity:20,exp:.06,item:{mastery:.3}}}
 ],
 'bán đồ':[
  {name:'Chuyến hàng chờ đường',desc:'Nhận việc từ {npc}, hạ yêu thú trên các chuyến lịch luyện rồi lĩnh tiền công.',need:{type:'kill',count:25},minAffinity:0,reward:{affinity:10,stone:600}},
  {name:'Món quà đúng ý',desc:'Biếu {npc} ba phần {likes}. Chọn đúng thứ người nhận thích, khỏi gói ghém cầu kỳ.',need:{type:'gift',count:3},minAffinity:20,reward:{affinity:15,stone:1000}},
  {name:'Phần hàng đã hẹn',desc:'Góp linh thạch với {npc} để nhận phần hàng đang bán tại quầy; xem mặt hàng trước khi nhận việc.',need:{type:'stone',seconds:900},minAffinity:55,reward:{affinity:20,exp:.03,item:{offer:5}}}
 ],
 'luyện đan thuê':[
  {name:'Trừ yêu trước chuyến hái thuốc',desc:'Nhận việc từ {npc}, hạ yêu thú trong lịch luyện để lĩnh tiền công chuẩn bị chuyến hái thuốc.',need:{type:'kill',count:25},minAffinity:0,reward:{affinity:10,stone:600}},
  {name:'Mẫu thuốc cho người quen',desc:'Đem ba phần {likes} tới {npc}, cùng xem cách nhận và giữ thuốc.',need:{type:'gift',count:3},minAffinity:20,reward:{affinity:15,exp:.03}},
  {name:'Phần đan riêng',desc:'Nộp linh thạch để {npc} chuẩn bị phần đan đang cung ứng; kiểm tra công dụng trước khi dùng.',need:{type:'stone',seconds:900},minAffinity:55,reward:{affinity:20,exp:.05,item:{offer:3}}}
 ]
};
const NPC_DISCOUNT_MAX=.3;
const API={BOND_MILESTONES,PARTNER,PVP_CD,DISCUSS_CD,FRIENDS,DAO,RIVALS,giftCost,NPC_QUESTS,NPC_DISCOUNT_MAX};
root.HU_SOCIAL_DATA=API;export default API;
export { API as 'module.exports' };
