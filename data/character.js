// @ts-nocheck - bảng dữ liệu: kiểu hợp nhất do suy luận, không phải lỗi thật
/* Hồ sơ khởi nguyên và Thiên mệnh. Các lần gieo nhận RNG từ bên gọi. */
const root = typeof window !== 'undefined' ? window : globalThis;

import F from './formulas.js';
import R from './roots.js';
function rootType(roots){const n=roots.filter(x=>x>=50).length;return n===0?'Vô':['Thiên','Thiên','Song','Tam hành','Tứ hành','Ngụy'][n]}
/* Không gieo Hỗn Độn; giữ tỷ lệ tương đối của các loại còn lại. */
function rollRoots(rng=Math.random){const raw=rng();if(raw<.02){return {roots:[0,1,2,3,4].map(()=>15+Math.floor(rng()*30)),rootType:'Vô',rootSub:''}}const v=.015+((raw-.02)/.98)*.985;let type=v<.075?'Dị':v<.225?'Thiên':v<.545?'Song':v<.795?'Tam hành':v<.945?'Tứ hành':'Ngụy';const count={Thiên:1,Song:2,'Tam hành':3,'Tứ hành':4,Ngụy:5,Dị:1}[type],order=[0,1,2,3,4];for(let i=4;i>0;i--){const j=Math.floor(rng()*(i+1));[order[i],order[j]]=[order[j],order[i]]}const roots=order.map(()=>15+Math.floor(rng()*30));let rootSub='';if(type==='Dị'){rootSub=R.DI_KEYS[Math.floor(rng()*R.DI_KEYS.length)];const from=R.DI_LINH_CAN[rootSub].from;roots[from[Math.floor(rng()*from.length)]]=65+Math.floor(rng()*36)}else order.slice(0,count).forEach(i=>roots[i]=65+Math.floor(rng()*36));return {roots,rootType:type,rootSub}}
/* Xuất thân: [id lưu nội bộ, tên hiển thị, tỷ lệ gieo %]. Giữ id `race` để tương thích bản lưu.
   Hỗn Độn Di Mạch tỷ lệ 0: chỉ dành cho nội dung Hỗn Độn, không gieo khởi nguyên. */
const RACES=[['pham','Phàm Nhân',52],['linh','Tu Tiên Thế Gia',28],['huyen','Cổ Tộc',13],['ba','Chiến Tộc',5],['thanh','Thánh Môn Đạo Tử',2],['hon_don','Hỗn Độn Di Mạch',0]];
/* Id chủng tộc cũ đều quy về xuất thân Phàm Nhân. */
const LEGACY_RACES={tien:'pham',tien_due:'pham',nhan:'pham',ma:'pham',yeu:'pham',thu:'pham'};
const NAME_MAX=8;
const TALENT_INFO=[
 {key:'tuongMao',name:'Tướng Mạo',icon:'bieu_tuong_03',desc:'Dung mạo xuất chúng, khởi đầu có thêm linh thạch.',effect:v=>`+${v*20} linh thạch khởi đầu`},
 {key:'phucDuyen',name:'Phúc Duyên',icon:'bieu_tuong_06',desc:'Duyên lành với thiên địa, tăng lợi tức khi lịch luyện.',effect:v=>`+${v*2}% linh thạch, +${v*1.5}% linh thảo`},
 {key:'canCot',name:'Căn Cốt',icon:'bieu_tuong_05',desc:'Thân thể cường kiện, tăng sinh lực và công kích.',effect:v=>`+${v*2}% sinh lực và công kích`},
 {key:'ngoTinh',name:'Ngộ Tính',icon:'bieu_tuong_01',desc:'Huệ căn thông tuệ, tăng tốc độ hấp thụ linh khí và học công pháp.',effect:v=>`+${v*1.5}% tốc độ hấp thụ linh khí và học công pháp`},
 {key:'vanKhi',name:'Vận Khí',icon:'bieu_tuong_07',desc:'Vận may hộ thân, tăng bạo kích và tỉ lệ đột phá.',effect:v=>`+${v*0.5}% bạo kích, +${v*0.3}% đột phá`}
];
const TALENT_MAX=8;
const META_UPGRADES={
 exp:{name:'Đạo Tâm',icon:'✧',desc:'+3% tốc độ hấp thụ linh khí trong kiếp hiện tại.',cost:[2,3,5,7,10],max:5},
 stone:{name:'Túi Càn Khôn',icon:'◈',desc:'+20 linh thạch khi tạo nhân vật trong kiếp này.',cost:[1,2,3,4,6],max:5},
 life:{name:'Trường Sinh',icon:'❋',desc:'+5 năm thọ nguyên trong kiếp hiện tại.',cost:[2,3,4,6,8],max:5},
 luck:{name:'Thiên Vận',icon:'✦',desc:'+0,5% bạo kích và +0,3% xác suất đột phá trong kiếp này.',cost:[3,5,8],max:3}
};
/* Thiên Mệnh Các: luật kinh tế cố định, dùng chung cho engine và máy chủ.
   Mỗi tầng 2,5%, tối đa 20 tầng = 50%; thưởng được nhận lại ở mỗi kiếp. */
const PAVILION_STATS=Object.freeze({
 tuongMao:{name:'Tướng Mạo',desc:'Tăng thiện cảm khi tặng lễ',max:20},
 phucDuyen:{name:'Phúc Duyên',desc:'Tăng lợi tức chiến lợi phẩm',max:20},
 canCot:{name:'Căn Cốt',desc:'Tăng sinh lực và công kích',max:20},
 ngoTinh:{name:'Ngộ Tính',desc:'Tăng tốc độ tu luyện và học công pháp',max:20},
 vanKhi:{name:'Vận Khí',desc:'Tăng tương đối tỷ lệ bạo kích và đột phá',max:20},
 coDuyen:{name:'Cơ Duyên',desc:'Tăng cơ hội gặp kỳ ngộ',max:20}
});
const PAVILION_RELICS=Object.freeze({
 tuiLinhThach:{name:'Túi Linh Thạch',desc:'Kiếp sau nhận thêm 200 linh thạch',cost:20,maxStored:5},
 nguDaoNgoc:{name:'Ngộ Đạo Ngọc',desc:'Kiếp sau nhận 15% tu vi tầng đầu',cost:45,maxStored:5},
 truongSinhNgoc:{name:'Trường Sinh Ngọc',desc:'Kiếp sau tăng 1 năm thọ nguyên',cost:35,maxStored:5}
});
/* Quầy Khởi Nguyên của Thiên Mệnh Các: mua trước khi lập đạo thân.
   Chi phí cố định do server kiểm soát; vật phẩm được nhận đúng một lần lúc tạo.
   Tặng 10 Thiên Tinh cho tài khoản mới chỉ khi mua món starter đầu tiên. */
const STARTER_GRANT = 10;
const STARTER_TALENT_MAX = 4;
/* Dấu ấn Thiên Mệnh không còn miễn phí ở màn tạo. Mỗi dấu ấn là một món
   Khởi Nguyên mua bằng Thiên Tinh; chỉ được giữ một dấu ấn mỗi đạo thân. */
const starterDestinyProduct = (key, cost) => ({
  name: 'Dấu Ấn · ' + META_UPGRADES[key].name,
  desc: META_UPGRADES[key].desc,
  cost, max: 1, destiny: key, group: 'destiny'
});
const PAVILION_STARTER=Object.freeze({
  destinyExp:starterDestinyProduct('exp',4),
  destinyStone:starterDestinyProduct('stone',3),
  destinyLife:starterDestinyProduct('life',4),
  destinyLuck:starterDestinyProduct('luck',5),
  talentPoint:{name:'Điểm Thiên Phú',desc:'+1 điểm phân bổ lúc tạo đạo thân (tối đa 4).',cost:4,max:STARTER_TALENT_MAX},
  linhThach:{name:'Linh Thạch Nhập Thế',desc:'+200 linh thạch khởi đầu.',cost:2,max:2},
  tuKhiDan:{name:'Kim Nguyên Đan',desc:'+2 Kim Nguyên Đan trong hành trang khi lập đạo thân.',cost:3,max:2},
  boiNguyenDan:{name:'Huyết Châu Đan',desc:'+2 Huyết Châu Đan hồi phục khi lập đạo thân.',cost:2,max:2}
});
/* Chỉ một Dấu ấn Thiên Mệnh được mua cho mỗi đạo thân. */
const starterConflict=(relics,key)=>{
  const product=PAVILION_STARTER[key];
  if(!product?.group)return false;
  return Object.entries(PAVILION_STARTER).some(([other,item])=>
    other!==key&&item.group===product.group&&Number(relics?.[other])>0);
};
/* Dấu ấn đã mua là nguồn duy nhất sinh ra destiny lúc tạo đạo thân. */
const starterDestiny=relics=>{
  for(const [key,item] of Object.entries(PAVILION_STARTER))
    if(item.destiny&&Number(relics?.[key])>0)return item.destiny;
  return 'none';
};
const pavilionBonus=level=>Math.min(20,Math.max(0,Math.floor(Number(level)||0)))*.025;
const pavilionUpgradeCost=level=>level>=20?null:level<5?2:level<10?4:level<15?8:12;
const pavilionRealmReward=realm=>Number.isInteger(realm)&&realm>0&&realm<=13?realm*5:0;
const PAVILION=Object.freeze({stats:PAVILION_STATS,relics:PAVILION_RELICS,starter:PAVILION_STARTER,starterGrant:STARTER_GRANT,starterTalentMax:STARTER_TALENT_MAX,starterConflict,starterDestiny,bonus:pavilionBonus,upgradeCost:pavilionUpgradeCost,realmReward:pavilionRealmReward});
const META_ACHIEVEMENTS=[
 {id:'first_break',name:'Phá vỡ tầng đầu',desc:'Đột phá thành công lần đầu.',points:1,check:s=>s.stage>1||s.realm>0},
 {id:'kim_dan',name:'Kết Đan',desc:'Bước vào cảnh giới Kết Đan.',points:2,check:s=>s.realm>=2},
 {id:'nguyen_anh',name:'Nguyên Anh',desc:'Bước vào cảnh giới Nguyên Anh.',points:3,check:s=>s.realm>=3},
 {id:'hoa_than',name:'Hóa Thần',desc:'Bước vào cảnh giới Hóa Thần.',points:3,check:s=>s.realm>=4},
 {id:'luyen_hu',name:'Luyện Hư',desc:'Bước vào cảnh giới Luyện Hư.',points:4,check:s=>s.realm>=5},
 {id:'dao_to',name:'Đạo Tổ',desc:'Chứng đạo, hợp nhất cùng Thiên đạo.',points:6,check:s=>s.realm>=13},
 {id:'kills_100',name:'Trừ yêu trăm trận',desc:'Hạ 100 yêu thú.',points:2,check:s=>(s.progress?.kill||0)>=100},
 {id:'kills_1000',name:'Sát khí ngút trời',desc:'Hạ 1.000 yêu thú.',points:4,check:s=>(s.progress?.kill||0)>=1000},
 {id:'meditate_1h',name:'Nhất tâm bất loạn',desc:'Nhập định 1 giờ.',points:2,check:s=>(s.progress?.meditate||0)>=3600},
 {id:'meditate_10h',name:'Tọa vọng thiên thu',desc:'Nhập định 10 giờ.',points:4,check:s=>(s.progress?.meditate||0)>=36000},
 {id:'alchemy_10',name:'Lò lửa tinh thông',desc:'Luyện thành 10 mẻ đan.',points:2,check:s=>(s.progress?.alchemy||0)>=10},
 {id:'breaks_10',name:'Mười lần phá cảnh',desc:'Đột phá thành công 10 lần.',points:2,check:s=>(s.progress?.breaks||0)>=10},
 {id:'pvp_10',name:'Luận kiếm thập thắng',desc:'Thắng 10 trận luận kiếm.',points:3,check:s=>(s.social?.pvp?.wins||0)>=10},
 {id:'friends_3',name:'Tri kỷ tứ phương',desc:'Kết giao 3 vị đạo hữu.',points:3,check:s=>Object.values(s.social?.friends||{}).filter(f=>f?.metAt>0).length>=3}
];
const NAME_FAMILY=['Hàn','Lục','Tô','Mạc','Vũ','Diệp','Bạch','Tạ','Lăng','Âu Dương','Thượng Quan','Tiêu','Lý','Phong','Mộ Dung','Đoàn'];
const NAME_MALE=['Thiên Sơn','Vô Kỵ','Chấn Phong','Hạo Nhiên','Nghịch Thiên','Thanh Vân','Kiếm Tâm','Tử Hiên','Minh Triết','Trường Không','Dạ Lan','Khải Lăng'];
const NAME_FEMALE=['Nhược Vân','Tuyết Nhi','Linh Âm','Thanh Ngọc','Hồng Y','Yên Hà','Mộng Điệp','Tử Yên','Băng Tâm','Thu Thủy','Lam Nguyệt','Dao Quang'];
const originName=id=>(RACES.find(r=>r[0]===(LEGACY_RACES[id]||id))||RACES[0])[1];
const raceName=originName;
const RACE_LIFE={pham:.9,linh:1,huyen:1.1,ba:1.2,thanh:1.4,hon_don:1.6};
/* hp/def/atk nhân vào chỉ số, rate nhân vào tốc độ hấp thụ linh khí, luck cộng vào cơ duyên lịch luyện. */
const RACE_BONUS={pham:{hp:.03,def:.03},linh:{hp:.06,def:.06,rate:.03},huyen:{hp:.10,def:.10,rate:.05},ba:{hp:.18,def:.15,atk:.05,rate:.05},thanh:{hp:.25,def:.25,atk:.10,rate:.10,luck:.03},hon_don:{hp:.40,def:.40,atk:.20,rate:.15,luck:.05}};
const raceLife=(race,realm=0)=>Math.round(F.lifespan(realm)*(RACE_LIFE[race]||1));
const raceBonus=race=>RACE_BONUS[race]||{};
/* Thời gian thực để tiêu hết thọ nguyên khi tu luyện liên tục (suy từ F.aging_speed, không hard-code). */
const lifePace=(race,realm=0,age=0)=>{const pace=F.aging_speed(realm),life=raceLife(race,realm);return {secondsPerYear:pace>0?1/pace:Infinity,lifeSeconds:pace>0?life/pace:Infinity,leftSeconds:pace>0?Math.max(0,life-age)/pace:Infinity}};
const startStone=(talent,meta)=>380+(talent?.tuongMao||0)*20+(meta?.upgrades?.stone||0)*20;
function rollRace(rng=Math.random){let r=rng()*100,acc=0;for(const [id,,w] of RACES){acc+=w;if(r<acc)return id}return 'pham'}
const oneOf=(a,rng)=>a[Math.floor(rng()*a.length)];
function randomName(gender='nam',rng=Math.random){const given=gender==='nu'?NAME_FEMALE:NAME_MALE,fit=[];for(const f of NAME_FAMILY)for(const g of given)if(f.length+1+g.length<=NAME_MAX)fit.push(f+' '+g);for(const g of given)if(g.length<=NAME_MAX)fit.push(g);return fit.length?oneOf(fit,rng):oneOf(given,rng).slice(0,NAME_MAX).trim()}
/* Chỉ chữ cái ASCII, chữ tiếng Việt (NFC) và chữ số; giữa các từ cho phép đúng 1 dấu cách. */
const TEXT_CHARS='0-9A-Za-zÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝàáâãèéêìíòóôõùúýĂăĐđĨĩŨũƠơƯư\\u1EA0-\\u1EF9';
const TEXT_OK=new RegExp('^['+TEXT_CHARS+']+(?: ['+TEXT_CHARS+']+)*$');
const TEXT_BAD=new RegExp('[^'+TEXT_CHARS+' ]','g');
/* Lọc khi gõ: bỏ ký tự không hợp lệ, gộp dấu cách; giữ 1 dấu cách cuối để còn gõ tiếp từ sau. */
const sanitizeText=raw=>String(raw??'').normalize('NFC').replace(TEXT_BAD,'').replace(/ {2,}/g,' ').replace(/^ /,'');
function cleanName(raw){const c=String(raw??'').normalize('NFC').replace(/\s+/g,' ').trim();return c.length>=2&&c.length<=NAME_MAX&&TEXT_OK.test(c)?c:null}
/* Hai đạo lộ gốc cố định cả kiếp: Thể và Pháp. Kiếm/Đan thuộc nhánh Pháp;
   các mục đóng giữ nhãn/công pháp để đọc dữ liệu cũ và gợi ý vật phẩm. */
const PATHS=Object.freeze({
 kiem:{name:'Kiếm tu',role:'Nhánh Pháp tu',desc:'Nhánh Pháp tu thiên về kiếm: công kích +14%; sinh lực −8%, phòng thủ −6%, linh lực −10%.',open:false,starter:['BT-038'],combat:{hp:.92,atk:1.14,def:.94,mp:.90,manualCost:1}},
 the:{name:'Thể tu',role:'Rèn luyện nhục thân',desc:'Lấy khí huyết rèn thân; chọn Kim Thân, Bá Thể, Huyễn Ảnh hoặc Cuồng Bạo Chiến Thể, cùng rèn thân và khai khiếu.',open:true,starter:['BT-002','BT-003']},
 phap:{name:'Pháp tu',role:'Tu luyện linh lực',desc:'Luyện tu vi theo linh căn; chọn Nho tu, Kiếm tu, Đan tu hoặc Cầm tu. Nho tu (nhánh gốc) có linh lực +15% và công pháp tốn ít hơn 12% linh lực.',open:true,starter:['BT-006'],combat:{hp:1,atk:1,def:1,mp:1.15,manualCost:.88}},
 ma:{name:'Ma tu',role:'Lấy huyết dưỡng chiến',desc:'Vận ma công đoạt sinh cơ của địch, đổi sự an ổn của đạo tâm lấy uy lực.',open:false,starter:[]},
 dan:{name:'Đan tu',role:'Nhánh Pháp tu',desc:'Lấy đan đạo dưỡng sinh, sở trường luyện đan và hồi phục; thuộc nhánh Pháp tu.',open:false,starter:['BT-002','BT-CP-900']}
});
/* Nhánh chọn lúc khởi nguyên hoặc chuyển từ Trúc Cơ. Combat của nhánh thay thế
   hồ sơ Nho tu gốc, không cộng chồng hai bộ ưu thế. Ma là trạng thái Nhập Ma. */
const PHAP_BRANCHES=Object.freeze({
 kiem:{name:'Kiếm tu',role:'Công phạt bằng kiếm',desc:'Công kích +14%; sinh lực −8%, phòng thủ −6%, linh lực −10%. Chuyên tu kiếm pháp, đổi ưu thế linh lực của Nho tu gốc lấy sức công phạt.',starter:PATHS.kiem.starter,combat:PATHS.kiem.combat},
 dan:{name:'Đan tu',role:'Hồi phục và hộ thuẫn',desc:'Tay nghề luyện đan +0,2, hiệu lực hồi phục +15%, sinh lực +5%; công kích −6%. Vẫn dùng pháp bảo của Pháp tu.',alchemy:.20,heal:.15,hp:.05,attack:-.06},
 cam_tu:{name:'Cầm tu',role:'Âm luật, thân pháp và trợ lực',desc:'Thân pháp +10%, né tránh +4%, hiệu lực hồi phục +12%, linh lực +10% và công pháp tốn ít hơn 10% linh lực; công kích −6%. Lấy tiếng đàn điều tức, hợp lối đánh linh hoạt và nâng đỡ.',starter:PATHS.phap.starter,combat:{hp:1,atk:.94,def:1,mp:1.10,spd:1.10,manualCost:.90},heal:.12,dodge:.04}
});
const BODY_BRANCHES=Object.freeze({
 kim_than:{name:'Kim Thân',role:'Phòng ngự',style:'Trấn thủ · Thân vững như núi',desc:'Khí huyết +18%, phòng thủ +28%, giảm 8% sát thương nhận vào; công kích và thân pháp −10%, có 30% cơ hội kháng choáng hoặc đóng băng.',starter:PATHS.the.starter,combat:{hp:1.18,atk:.90,def:1.28,spd:.90},traits:{reduction:.08,resist:.30}},
 ba_the:{name:'Bá Thể',role:'Sức mạnh',style:'Công phạt · Cận chiến áp đảo',desc:'Công kích +22%, xuyên 18% phòng thủ, sát thương bạo kích +0,20 lần; phòng thủ −10%, thân pháp −4%.',starter:PATHS.the.starter,combat:{hp:1,atk:1.22,def:.90,spd:.96},critDmg:.20,traits:{penetration:.18}},
 huyen_anh:{name:'Huyễn Ảnh',role:'Tốc độ',style:'Thân pháp · Né tránh và liên kích',desc:'Thân pháp +24%, công kích +4%, né tránh +10 điểm phần trăm; khí huyết và phòng thủ −8%. Đòn đánh có 22% cơ hội tạo ảnh thân đánh bồi với 45% uy lực.',starter:PATHS.the.starter,combat:{hp:.92,atk:1.04,def:.92,spd:1.24},dodge:.10,traits:{comboChance:.22,comboMultiplier:.45}},
 cuong_bao_chien_the:{name:'Cuồng Bạo Chiến Thể',role:'Bộc phát',style:'Cuồng chiến · Càng nguy cấp càng mạnh',desc:'Khí huyết +15%, công kích +10%; khi khí huyết suy giảm, sát thương tăng dần đến 28%. Đòn đánh hồi 7% sát thương đã gây, tối đa 2% khí huyết tối đa mỗi hành động.',starter:PATHS.the.starter,combat:{hp:1.15,atk:1.10,def:.95,spd:1},heal:.10,traits:{rage:.28,lifesteal:.07,healCap:.02}}
});
/* Tương thích bản lưu cũ: các nhánh đã rút gọn được quy về hướng gần nhất. */
const LEGACY_BODY_BRANCHES=Object.freeze({du_than:'huyen_anh',huyet_the:'cuong_bao_chien_the',linh_the:'huyen_anh'});
const normalizeBodyBranch=branch=>Object.hasOwn(BODY_BRANCHES,branch)?branch:Object.hasOwn(LEGACY_BODY_BRANCHES,branch)?LEGACY_BODY_BRANCHES[branch]:'';
const NO_BRANCHES=Object.freeze(Object.create(null));
const branchesFor=path=>path==='the'?BODY_BRANCHES:path==='phap'?PHAP_BRANCHES:NO_BRANCHES;
/* Nhập Ma V1: một trạng thái, giữ nguyên đạo lộ gốc; mỗi đạo lộ có một Ma kỹ.
   Ma kỹ dùng linh lực và hồi chiêu, đồng thời làm Tâm Ma tăng. */
const DEMON=Object.freeze({
 threshold:30, gain:6, mpPct:.2, cooldown:4,
 origins:Object.freeze({
  heart_demon:{name:'Tâm Ma',desc:'Tâm cảnh rạn nứt, Tâm Ma đã đủ mạnh để chen vào đan điền.'},
  demonic_manual:{name:'Ma công tàn quyển',desc:'Một trang công pháp Ma đạo còn sót lại, đủ để dẫn lối nhưng không đủ để thoát ra.'}
 }),
 skills:Object.freeze({
  the:{name:'Huyết Ma Quyền',desc:'Dồn ma khí vào một quyền, đoạt sinh cơ của địch để hồi phục; Tâm Ma theo đó tăng lên.',mult:2.6,mpPct:.22,cooldown:4,tamMa:6,heal:.12},
  phap:{name:'Phần Thiên Ma Hỏa',desc:'Dồn linh lực thành ma hỏa, sát thương mạnh nhưng làm Tâm Ma tăng.',mult:2.7,mpPct:.2,cooldown:3,tamMa:7},
  kiem:{name:'Ma Kiếm Trảm Hồn',desc:'Một kiếm chém thẳng thần hồn, sát thương cao nhưng dễ lộ ma khí.',mult:2.9,mpPct:.18,cooldown:4,tamMa:8}
 })
});
const DEFAULT_PATH='phap';
const API={PATHS,PHAP_BRANCHES,BODY_BRANCHES,LEGACY_BODY_BRANCHES,normalizeBodyBranch,branchesFor,DEMON,DEFAULT_PATH,PAVILION,rootType,rollRoots,DI_LINH_CAN:R.DI_LINH_CAN,ROOT_GROUPS:R.GROUPS,ROOT_TYPES:R.TYPES,rootLabel:R.label,DI_KEYS:R.DI_KEYS,CHAOS:R.CHAOS,diFromRoots:R.diFromRoots,RACES,LEGACY_RACES,NAME_MAX,TALENT_INFO,TALENT_MAX,META_UPGRADES,META_ACHIEVEMENTS,RACE_LIFE,RACE_BONUS,raceName,originName,raceLife,lifePace,raceBonus,startStone,rollRace,randomName,cleanName,sanitizeText,TEXT_OK};
root.HU_CHARACTER=API;export default API;
export { API as 'module.exports' };
