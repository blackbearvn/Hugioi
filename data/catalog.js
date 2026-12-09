// @ts-nocheck - bảng dữ liệu: kiểu hợp nhất do suy luận, không phải lỗi thật
/* Tra cứu vật phẩm và bản đồ; không giữ trạng thái người chơi. */
const root = typeof window !== 'undefined' ? window : globalThis;

import F from './formulas.js';
import S from './schema.js';
import BASE from './items.js';
import DESIGN from './design.js';
import ATLAS from './atlas-items.js';
import TAXONOMY from './item-taxonomy.js';
import SYS2 from './item-system-2.js';
import ITEM_RULES from './item-system-rules.js';
import COMBAT_ATTRIBUTES from './combat-attributes.js';
import STUDY from './study.js';
const EXTRA=[
 ['BT-900','BT900','BT','DAN','BT-004'],['BT-901','BT901','BT','DAN','BT-004'],
 ['BT-CP-900','CP900','BT','TOC','BT-001'],['BT-CP-901','CP901','BT','TOC','BT-001'],
 ['TAL-PL-001','PL001','TAL','STRIKE','TAL-002']
].map(([code,id,kind,effect,imageCode])=>{const d=DESIGN.byLegacy[code],tier=Math.max(0,['luyện khí','trúc cơ','kim đan','nguyên anh','hóa thần'].indexOf(d['yêu cầu']||d['yêu cầu học']));return {code,name:d['tên bí tịch']||d['tên công pháp']||d['tên phù'],
 category:kind==='BT'?(d.group==='bí tịch'?'Bí tịch':'Công pháp'):'Phù lục',kind,tier,sub:0,source:'Tàng Bảo Các',description:d['mô tả']||d['công dụng']||d['hiệu quả'],
 effect,map:'Hạ Giới',realm:F.REALMS[tier],quality:1,grade:d['độ hiếm']||'Linh',originalName:d['tên bí tịch']||d['tên công pháp']||d['tên phù'],
 design:d,designId:id,designOnly:true,imageCode};});
/* Chuẩn hóa `grade`: đan dùng thang 14 bậc phẩm chất, mọi loại khác dùng
   8 bậc độ hiếm. Dữ liệu cũ từng trộn tên cảnh giới và tên 8 bậc viết hoa,
   nên luôn suy lại từ độ hiếm thiết kế, grade gốc hoặc tier. */
const gradeOf=(x,d)=>{
 if(x.kind==='PILL')return S.gradeLabel(S.gradeIdFor(x.grade)||x.gradeId)||x.grade;
 const id=S.rarityIdFor(d?.['độ hiếm'])||S.rarityIdFor(x.grade)||S.rarityForTier(x.tier);
 return S.rarityLabel(id)||x.grade;
};
/* Hai trục mới, độc lập nhau: `rank` 1-7 suy từ cảnh giới yêu cầu (tier),
   `quality` 1-5 suy từ `sub` 0-4. `sub` vẫn giữ nguyên vai trò chỉ số phẩm
   chất trong inventory/giá/công thức để dữ liệu cũ không đổi hành vi. */
const rankOf=x=>S.rankForTier(x.tier)||1;
const qualityOf=x=>S.qualityOf(x)||S.qualityForSub(x.sub)||1;
const normalizeRanks=x=>{
 const quality=qualityOf(x);
 return {...x,rank:rankOf(x),quality,qualityLabel:S.qualityLabel(quality),sub:quality-1};
};
/* Vật phẩm Thể tu lấy từ bốn atlas 5x5 trong data/atlas-items.js.
   Mã BT-BODY-001..025, EQ-BODY-001..025; không còn danh sách cũ bảy món. */
/* Công thức rèn cho 25 món Thể tu, dùng chung bảng thiết kế với pháp bảo cũ.
   Vật liệu chọn trong nhóm linh thảo sẵn có để không sinh thêm mã dữ liệu. */
const BODY_FORGE={...ATLAS.forge};
if(DESIGN.forge)for(const [code,recipe] of Object.entries(BODY_FORGE)){
 DESIGN.forge[code]??=recipe;
 DESIGN.effects[code]??={'mã PB':code,'hiệu ứng':'giáp ảo','điều kiện kích hoạt':'khi kích hoạt','hồi chiêu (giây)':15,'tỉ lệ kích hoạt (%)':100,'thời gian (giây)':3,'lá chắn (% hp tối đa)':10,'hồi máu (hp)':null,'chu kỳ hồi (giây)':null,'độc (sát thương/giây)':null,'số lớp tối đa':null,'chảy máu (% hp hiện tại/giây)':null};
}
const drops=new Set((DESIGN.raw['vật phẩm rơi']||[]).map(x=>DESIGN.legacy(x['mã vật phẩm'])));
/* Hệ vật phẩm 2.0: 32 trang bị, 24 đan, 8 bí tịch nhánh, 4 nội kinh, 15 sách nghề.
   Dữ liệu sinh từ tools/build-runtime-item-system-2.mjs; không sửa tay tệp data/item-system-2.js. */
const SYS2_ITEMS=[...SYS2.EQUIPMENT,...SYS2.PILLS,...SYS2.BRANCH_MANUALS,...SYS2.NOI_MANUALS,...SYS2.PROFESSION_BOOKS]
  .map(x=>({...x,source:x.source||'Hệ thống vật phẩm 2.0',system2:x.system2||null}));
const ITEMS=[...BASE.map(x=>{const d=DESIGN.byCode(x.code);const item=d?{...x,design:d,designId:d.designId}:{...x};item.grade=gradeOf(item,d);return normalizeRanks(item);}),...EXTRA.map(x=>normalizeRanks({...x,grade:gradeOf(x,x.design)})),...ATLAS.items.map(x=>normalizeRanks({...x,grade:gradeOf(x,x.design)})),...SYS2_ITEMS.map(x=>normalizeRanks({...x,grade:gradeOf(x,x.design)})),...STUDY.ITEMS.map(x=>normalizeRanks({...x,grade:gradeOf(x)}))]
 .map(x=>({...x,classification:TAXONOMY.classify(x,{design:DESIGN,drops})}));
const BY_ID=Object.fromEntries(ITEMS.map(x=>[x.code,x]));
const {ITEM_GROUPS,ITEM_CATEGORIES}=TAXONOMY;
const itemClassification=x=>typeof x?.code==='string'&&Object.hasOwn(BY_ID,x.code)?BY_ID[x.code].classification:null;
const selectItems=(filter={})=>ITEMS.filter(x=>TAXONOMY.matches(x.classification,filter));
/* Chỉ mục đan dựng một lần khi load, dùng cho tra cứu và lọc giao diện.
   PILLS xếp theo number để kết quả ổn định, không phụ thuộc thứ tự items.js. */
const PILLS=ITEMS.filter(x=>x.kind==='PILL').sort((a,b)=>(a.number??0)-(b.number??0));
const BY_TIER={},BY_EFFECT={},BY_TAG={};
for(const x of PILLS){
  (BY_TIER[x.tier]??=[]).push(x);
  if(x.effect)(BY_EFFECT[x.effect]??=[]).push(x);
  for(const tag of x.tags||[])(BY_TAG[tag]??=[]).push(x);
}
const pills=(filter={})=>{const {tier,effect,tag}=filter||{};return PILLS.filter(x=>(tier==null||x.tier===tier)&&(effect==null||x.effect===effect)&&(tag==null||(x.tags||[]).includes(tag)))};
const item=key=>{
 if(typeof key!=='string')return null;
 const [code,q,...rest]=key.split('@'),base=Object.hasOwn(BY_ID,code)?BY_ID[code]:null;
 const match=q===undefined?null:/^([0-4])(?:~([12]))?$/.exec(q);
 if(!base||rest.length||q!==undefined&&!match)return null;
 const sub=q===undefined?base.sub:Number(match[1]),affixIndex=Number(match?.[2]||0);
 if(affixIndex&&(!base.system2?.setId||base.kind!=='EQ'||sub<1))return null;
 const quality=S.qualityForSub(sub)??base.quality;
 return {...base,key,sub,quality,qualityLabel:S.qualityLabel(quality),affixIndex};
};
const keyFor=(code,sub,affixIndex=0)=>[1,2].includes(affixIndex)?code+'@'+sub+'~'+affixIndex:sub===BY_ID[code]?.sub?code:code+'@'+sub;
const pill=n=>ITEMS.find(x=>x.kind==='PILL'&&x.sourceNumber===n).code;
const ZONES=[
 ['Thanh Vân Sơn',0],['Trúc Ảnh Lâm',1],['Vạn Kiếm Phong',2],['Nguyên Anh Cốc',3],['Hóa Thần Đài',4],
 ['Hư Không Cảnh',5],['Hợp Thể Sơn',6],['Đại Thừa Thiên',7],['Cửu Cửu Kiếp Đài',8],
 ['Chân Tiên Điện',9],['Kim Tiên Hải',10],['Thái Ất Cung',11],['Đại La Thiên',12],['Hồng Mông Đạo Vực',13]
].map(([name,realm],i)=>({id:i,name,realm,tier:realm<5?0:realm<9?1:2,desc:F.REALMS[realm]+' · '+F.realm_map(realm)}));
const ENEMY_NAMES=['Hắc Phong Yêu Vương','Thượng Giao','Hỏa Nhãn Kim Sư','U Minh Quỷ Vương','Thiên Yêu Hoàng','Hỗn Độn Thú','Cửu U Huyết Ma','Huyết Hải Tu La','Thiên Kiếp Hóa Thân','Cửu U Minh Long','Kim Sí Đại Bàng','Không Gian Thử','Vô Thượng Kiếm Ma','Hỗn Độn Ma Thần'];
const QUESTS=[]; // Nhiệm vụ phụ đã gỡ để trùng tu lại.
// Các mục tiêu dùng tiến độ do máy chủ ghi nhận, có thể hoàn thành trước khi nhận bước.
const NOVICE_QUESTS=[]; // Tân thủ đã gỡ để trùng tu lại; noviceQuestInfo trả quest=null.
/* Mở khóa tính năng theo cảnh giới (chỉ số r của F.REALMS). Nguồn duy nhất cho engine và giao diện. */
const FEATURES={
 forge:{realm:2,label:'Rèn pháp bảo và vẽ phù'},
 social:{realm:3,label:'Đạo lữ và Sinh Tử Đài'}
};
/* Tên quái theo đúng ảnh đang dùng (client/assets/assets.js: MOBS/BOSSES/FINALS). Tên lấy từ danh sách
   quản lý asset; chọn tên khớp hình thể thấy trong ảnh. enemyArt() phản chiếu enemyDir() bên client. */
const ENEMY_ART_NAMES={mon_001:'U Minh Lang',mon_002:'Cổ Mộc Thạch Quy',mon_003:'Hồ Ly Bạch Vĩ',mon_004:'Bích Hải Long Xà',mon_005:'Tử Tinh Ma Chu',
mon_006:'Tử Giáp Thiên Hạt',mon_007:'Tử Lân Ma Xà',mon_008:'Liên Hoa Kim Thiềm',mon_009:'U Minh Quỷ Tướng',mon_010:'Bạch Y Tiên Tôn',mon_011:'Nham Sơn Cự Nhân',
mon_012:'Hắc Giáp Ma Tê',mon_013:'Tử Vụ Quỷ Vương',mon_014:'Bạch Giác Thần Thú',mon_015:'Xích Vũ Phượng Điểu',
final_boss_01:'Cửu Vĩ Thiên Hồ',boss_1:'Hàn Băng Cự Lang',boss_2:'Băng Hải Long Hoàng',final_boss_2:'Huyền Vũ Thần Quy',
boss_3:'Thiên Khuyết Kiếm Tôn',boss_4:'Cửu Nhật Phượng Hoàng',final_boss_3:'Liệt Diễm Ma Quân',final_boss_4:'Tử Vụ Quỷ Đế'};
const ENEMY_ART={MOBS:{ha:['mon_001','mon_002','mon_003','mon_004','mon_005'],linh:['mon_006','mon_007','mon_008','mon_009','mon_010','mon_011'],tien:['mon_012','mon_013','mon_014','mon_015']},
BOSSES:{ha:['final_boss_01'],linh:['boss_1','boss_2'],tien:['boss_3','boss_4']},FINALS:{ha:'final_boss_01',linh:'final_boss_2',tien:'final_boss_3'},FIRST:{ha:0,linh:5,tien:9}};
function enemyArt(zone,kind='thường'){const w=zone<5?'ha':zone<9?'linh':'tien',E=ENEMY_ART,list=E.MOBS[w],i=Math.max(0,zone-E.FIRST[w]);
if(zone>=13&&kind==='boss kiếp')return 'final_boss_4';if(kind==='boss kiếp')return E.FINALS[w];if(kind==='boss')return E.BOSSES[w][i%E.BOSSES[w].length];
return kind==='tinh anh'?list[(i+1)%list.length]:list[i%list.length];}
const enemyArtName=(zone,kind)=>ENEMY_ART_NAMES[enemyArt(zone,kind)]||ENEMY_NAMES[zone];
const API={ITEMS,BY_ID,item,keyFor,pill,ZONES,ENEMY_NAMES,ENEMY_ART_NAMES,enemyArt,enemyArtName,QUESTS,NOVICE_QUESTS,DESIGN,FEATURES,BY_TIER,BY_EFFECT,BY_TAG,pills,ITEM_GROUPS,ITEM_CATEGORIES,itemClassification,selectItems,ITEM_SYSTEM2:SYS2,ITEM_SYSTEM2_RULES:ITEM_RULES,COMBAT_ATTRIBUTES};
root.HU_CATALOG=API;export default API;
export { API as 'module.exports' };
