// @ts-nocheck - bảng dữ liệu: kiểu hợp nhất do suy luận, không phải lỗi thật
/* Pure numerical model. Mô hình số học thuần; các stage đánh số từ 0. */
const root = typeof window !== 'undefined' ? window : globalThis;

import D from './balance.js';
import S from './schema.js';
import B from './body.js';
const {P,REALMS,STAGES}=D;
/* Trúc Cơ → Kết Đan có lôi kiếp theo đặc tả mới. */
const BOLTS=D.BOLTS.map((n,i)=>i===1?3:n);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const sum=xs=>xs.reduce((a,b)=>a+b,0);
const range=n=>Array.from({length:n},(_,i)=>i);
const F={...D,BOLTS};
/* Ba loại tiền theo đại giới. Giá và số dư vẫn lưu bằng đơn vị hạ phẩm để
   giữ nguyên giá trị bản lưu cũ. Giữ mã lệnh hấp thu 0/3/4, tránh đổi giá
   của một lệnh đã gửi từ client cũ khi bỏ các bậc tiền trung gian. */
F.CURRENCIES=Object.freeze(D.COINS.map(([name,value],i)=>Object.freeze({
  name,value,index:[0,3,4][i],icon:['low','high','jade'][i],world:['Hạ Giới','Linh Giới','Tiên Giới'][i]
})));
F.currency=(realm=0)=>F.CURRENCIES[D.COIN_OF_REALM[realm]??0];
F.ABSORB_COUNTS=Object.freeze([1,100,1e4,1e8]);
/* Hệ số tốc tu mới. */
F.LINH_CAN_RATE={...D.LINH_CAN_RATE,'Vô':.35,'Ngụy':.6,'Tứ hành':.8,'Tam hành':1,'Song':1.2,'Thiên':1.5,'Dị':2,'Hỗn Độn':3};
F.LINH_CAN_COMBAT={...D.LINH_CAN_COMBAT,'Dị':1,'Hỗn Độn':1};
F.stage_time=(r,s)=>P.T0*(1+r)**P.T_POW*(P.W_MIN+(P.W_MAX-P.W_MIN)*(STAGES[r]>1?s/(STAGES[r]-1):.5));
F.base_rate=r=>P.R0*P.K_RATE**r;
F.ref_rate=(r,s)=>F.base_rate(r)*P.U**(s/STAGES[r]);
F.exp_need=(r,s)=>F.stage_time(r,s)*F.ref_rate(r,s);
F.cultivation_rate=(r,add=0,mults=[],rootType='Song',prestige=1)=>F.base_rate(r)*(1+add)*mults.reduce((a,b)=>a*(1+b),1)*(F.LINH_CAN_RATE[rootType]||1)*prestige;
F.time_to_goal=(need,have,rate)=>rate>0?Math.max(0,(need-have)/rate):Infinity;
F.stat_scale=(r,s)=>P.K_STAT**r*P.K_STAGE**(s/STAGES[r]);
F.stats=(r,s,rootType=null)=>{const k=F.stat_scale(r,s),c=F.LINH_CAN_COMBAT[rootType]||1;return {HP:P.HP0*k*c,ATK:P.ATK0*k*c,DEF:P.DEF0*k,SPD:P.SPD0*P.K_SPD**(r+s/STAGES[r])}};
/* ---- Thể tu: 9 đại cảnh giới × 3 tiểu cảnh giới ----
   Chỉ số sức mạnh dùng bậc chung (content tier) để mở nội dung; nhãn, tu vi,
   xác suất và hình phạt dùng dữ liệu riêng của Thể tu. */
F.BODY=B;
F.body_index=r=>B.SLOTS.indexOf(r);
F.body_of=r=>{const i=B.SLOTS.indexOf(r);return i<0?null:B.REALMS[i]};
/* Cảnh giới Thể tu đạt yêu cầu tối thiểu cho một bậc nội dung chung. */
F.body_for_requirement=r=>{let i=B.SLOTS.findIndex(s=>s>=r);if(i<0)i=B.REALMS.length-1;return B.REALMS[i]};
F.body_next_slot=r=>{const i=B.SLOTS.indexOf(r);return i>=0&&i<B.REALMS.length-1?B.SLOTS[i+1]:null};
F.body_common_stage=(r,s0)=>{const n=STAGES[r],i=B.SLOTS.indexOf(r);return i<0?0:Math.min(n-1,Math.round(s0*(n-1)/(B.STAGES-1)))};
/* Ba tiểu cảnh chia ngân sách tới bậc nội dung kế tiếp, gồm cả các bậc bị nhảy qua.
   Mốc tham chiếu Song linh căn; hệ số rèn thân riêng vẫn tăng tốc ở các cảnh giới sau. */
F.body_realm_seconds=r=>{const next=F.body_next_slot(r)??r+1;return sum(range(next-r).map(i=>
  sum(range(STAGES[r+i]).map(s=>F.exp_need(r+i,s)/F.base_rate(r+i))))) * 1.15/F.LINH_CAN_RATE.Song};
F.body_exp_need=(r,s0)=>{const weights=range(B.STAGES).map(s=>F.exp_need(r,F.body_common_stage(r,s)));
  return F.body_realm_seconds(r)*F.base_rate(r)*weights[clamp(s0,0,B.STAGES-1)]/sum(weights)};
F.body_stage_time=(r,s0)=>F.body_exp_need(r,s0)/F.ref_rate(r,F.body_common_stage(r,s0));
F.body_rate=(r,add=0,mults=[],prestige=1)=>{const b=F.body_of(r);return F.base_rate(r)*(1+add)*mults.reduce((a,x)=>a*(1+x),1)*(b?b.rate:1)*prestige};
F.body_stats=(r,s0)=>{const b=F.body_of(r)||B.REALMS[0],common=F.body_common_stage(r,s0),k=F.stat_scale(r,common);
  return {HP:P.HP0*k*b.hp,ATK:P.ATK0*k*b.atk,DEF:P.DEF0*k*b.def,SPD:P.SPD0*P.K_SPD**(r+common/STAGES[r])*b.spd}};
F.body_chance=(r,bonus=0,pity=0)=>{const b=F.body_of(r)||B.REALMS[0];return Math.max(0,Math.min(.95,b.chance+F.diminishing(bonus,P.BONUS_MAX,P.BONUS_K)+Math.min(pity,P.PITY_MAX)*P.PITY_STEP))};
F.body_fail_tier=(realm,miss,maxMiss)=>{const u=maxMiss>0?clamp(miss/maxMiss,0,1):0;return u<.72?'light':u<.93?'heavy':'critical'};
F.body_ascension=r=>{const i=F.body_index(r);return i<0?null:B.ASCENSION.find(a=>a.at===i+1)||null};
F.body_ascension_bolts=(r)=>{const a=F.body_ascension(r);if(!a)return [];const total=F.body_stats(r,B.STAGES-1).HP*a.mult;return range(a.bolts).map(k=>total/a.bolts*(.5+k/a.bolts))};
F.body_survive_ascension=(r,hp,shield=0,red=0,heal=0)=>{const bolts=F.body_ascension_bolts(r);return survive(bolts,hp,shield,red,heal,bolts.length)};
/* Thọ nguyên Thể tu dùng bảng riêng: thân thể cường đại sống lâu hơn cùng bậc.
   Tổng thọ là tổng từng bậc; tốc độ già suy từ chính bảng này, không dùng bảng Pháp tu. */
F.body_lifespan=r=>sum(range(r+1).map(i=>B.LIFE_BASE*B.LIFE_GROWTH**i));
F.body_aging_speed=r=>B.LIFE_BASE*B.LIFE_GROWTH**r*B.LIFE_USE/(F.body_realm_seconds(r)/(F.body_of(r)?.rate||1));
F.item_flat_bonus=(r,sub)=>F.stat_scale(r,0)*.05*2**sub;
F.diminishing=(x,max,k)=>x>0?max*x/(x+k):0;
F.crit_rate=x=>Math.min(.75,.05+F.diminishing(x,.70,1));
F.dodge_rate=x=>Math.min(.60,F.diminishing(x,.60,1));
F.damage=(atk,def,skill=1,pen=0,crit=false,critDmg=1.5)=>Math.max(1,skill*atk*atk/Math.max(Number.MIN_VALUE,atk+def*(1-clamp(pen,0,1)))*(crit?critDmg:1));
F.combat_power=(hp,atk,def,cr=.05,cd=1.5)=>Math.sqrt(hp*(1+def/Math.max(Number.MIN_VALUE,atk))*atk*(1+cr*(cd-1)));
F.win_probability=(player,enemy,k=3)=>player>0?1/(1+(enemy/player)**k):0;
F.monster_cp=(r,s,kind='thường')=>{const x=F.stats(r,s);return F.combat_power(x.HP,x.ATK,x.DEF)*D.MONSTER_MULT[kind]};
F.p_base=r=>Math.max(P.P_FLOOR,P.P_START-P.P_DROP*r);
F.p_breakthrough=(r,s,bonus=0,pity=0,rootBonus=0)=>Math.min(P.P_CAP,(s===STAGES[r]-1?F.p_base(r)*P.P_REALM_FACTOR:Math.min(.99,F.p_base(r)+P.P_STAGE_BONUS))+F.diminishing(bonus,P.BONUS_MAX,P.BONUS_K)+rootBonus+Math.min(pity,P.PITY_MAX)*P.PITY_STEP);
F.on_breakthrough_fail=exp=>exp*(1-P.FAIL_EXP_LOSS);
F.tribulation_total=(r,rootType=null,mult=P.TRIB_MULT)=>F.stats(r,STAGES[r]-1).HP*mult*(D.LINH_CAN_TRIB[rootType]||1);
F.tribulation_bolts=(r,rootType=null)=>{const n=Math.min(BOLTS[r],999);return range(n).map(k=>F.tribulation_total(r,rootType)/n*(.5+k/n))};
function survive(bolts,hp,shield,red,heal,reported){let cur=hp+shield;for(let i=0;i<bolts.length;i++){cur-=bolts[i]*(1-red);if(cur<=0)return [false,i];cur=Math.min(cur+heal,hp+shield)}return [true,reported]}
F.survive_tribulation=(r,hp,shield=0,red=0,heal=0,rootType=null)=>survive(F.tribulation_bolts(r,rootType),hp,shield,red,heal,BOLTS[r]);
F.realm_map=r=>r<5?'Hạ Giới':r<9?'Linh Giới':'Tiên Giới';
F.bolts_of=(r,alt=false)=>alt&&r===8?D.DO_KIEP_ALT:BOLTS[r];
F.bolts_by_map=(name,alt=false,ascend=false,daoTo=false)=>sum(range(14).filter(r=>F.realm_map(r)===name&&(r!==13||daoTo)).map(r=>F.bolts_of(r,alt)+(ascend?(D.ASCEND_BOLTS[r]||0):0)));
F.tribulation_avg_bolt=(r,rootType=null)=>BOLTS[r]?F.tribulation_total(r,rootType)/Math.min(BOLTS[r],999):0;
F.upgrade_base_cost=(r,effect,payback=P.PAYBACK0)=>F.base_rate(r)*effect*payback;
F.cost=(base,growth,owned)=>base*growth**owned;
F.bulk_cost=(base,growth,owned,k)=>growth===1?base*k:base*growth**owned*Math.expm1(k*Math.log(growth))/(growth-1);
F.max_buy=(money,base,growth,owned)=>{if(base<=0||money<F.cost(base,growth,owned))return 0;if(growth===1)return Math.floor(money/base);let k=Math.max(0,Math.floor(Math.log1p(money*(growth-1)/F.cost(base,growth,owned))/Math.log(growth)));while(k>0&&F.bulk_cost(base,growth,owned,k)>money)k--;while(F.bulk_cost(base,growth,owned,k+1)<=money)k++;return k};
F.offline_cap=(level=0)=>Math.min(P.OFF_CAP_MAX,P.OFF_CAP+7200*level);
F.offline_efficiency=(level=0)=>Math.min(1,P.OFF_EFF+.05*level);
F.offline_gain=(rate,elapsed,cap=0,eff=0)=>elapsed<=0?0:rate*Math.min(elapsed,F.offline_cap(cap))*F.offline_efficiency(eff);
F.prestige_k=()=>F.exp_need(P.PRESTIGE_K_REALM,0);
F.dao_van=exp=>Math.floor((Math.max(0,exp)/F.prestige_k())**P.PRESTIGE_POW);
F.prestige_mult=points=>1+P.PRESTIGE_COEF*points;
F.exp_for_dao_van=target=>F.prestige_k()*target**(1/P.PRESTIGE_POW);
F.price_ha=(tier,sub=0)=>P.PRICE0*P.PRICE_STEP**tier*2**sub;
F.craft_time=tier=>30*2.2**tier;
F.craft_success=(tier,skill)=>clamp(.90-.12*(tier-skill),.05,.95);
F.craft_quality=(tier,skill,rng=Math.random)=>{const u=Math.max(Number.MIN_VALUE,rng()),v=rng();const q=clamp(.5+.15*(skill-tier)+Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)*.15,0,1);return S.subForQuality(S.qualityForRoll(q))};
F.lifespan=r=>sum(range(r+1).map(i=>P.LIFE_BASE*P.LIFE_GROWTH**i));
F.realm_time=r=>sum(range(STAGES[r]).map(s=>F.stage_time(r,s)));
F.aging_speed=r=>P.LIFE_BASE*P.LIFE_GROWTH**r*P.LIFE_USE/F.realm_time(r);
F.congphap_bonus=(sub,diff=0,mastery=1)=>P.CP_B0*2**sub*P.CP_MISMATCH**diff*(P.CP_MIN_MASTERY+(1-P.CP_MIN_MASTERY)*mastery);
F.congphap_total=items=>sum(items.map(x=>F.congphap_bonus(...x)).sort((a,b)=>b-a).slice(0,P.CP_SLOTS));
F.dan_exp_gain=(r,s,sub,used=0,diff=0)=>F.exp_need(r,s)*P.DAN_F0*2**sub*P.DAN_MISMATCH**diff/(1+used/P.DAN_DECAY_N);
F.dan_buff=x=>F.diminishing(x,P.BUFF_MAX,P.BUFF_K);
F.dan_buff_extra_exp=(rate,x,time)=>rate*F.dan_buff(x)*Math.max(0,time);
F.budget_multiplier=(cp,up=P.BUDGET_UP,dan=1)=>(1+cp)*up*(1+F.dan_buff(dan));
F.avg_stage_time=r=>F.realm_time(r)/STAGES[r];
F.income_rate=r=>P.INC_DAN_PER_STAGE*F.price_ha(r)/F.avg_stage_time(r);
F.income_by_source=r=>Object.fromEntries(Object.entries(D.INCOME_SHARE).map(([k,v])=>[k,F.income_rate(r)*v]));
F.kill_time=r=>F.avg_stage_time(r)/P.KILLS_PER_STAGE;
F.loot_ev=(r,kind='thường')=>F.income_rate(r)*D.INCOME_SHARE['quái']*F.kill_time(r)*D.LOOT_MULT[kind];
F.loot_linh_thach=(r,kind='thường')=>(1-P.YD_SHARE)*F.loot_ev(r,kind);
F.yeu_dan_value=(r,kind='thường')=>F.price_ha(r,D.YAO_SUB[kind]);
F.yeu_dan_drop_chance=(r,kind='thường')=>Math.min(1,P.YD_SHARE*F.loot_ev(r,kind)/F.yeu_dan_value(r,kind));
F.shop_buy_price=value=>value*P.SHOP_BUY_MARKUP;
F.shop_sell_price=value=>value*P.SHOP_SELL_RATIO;
F.auction_net=(value,factor=1)=>value*factor*(1-P.AUCTION_FEE);
F.barter_value=(value,kind)=>value*D.BARTER_LIQ[kind];
F.exp_per_ha=r=>F.ref_rate(r,0)/F.income_rate(r);
F.absorb_exp=(r,coin,count=1)=>{
  const currency=F.CURRENCIES.find(c=>c.index===coin);
  return currency?count*P.ABSORB_EFF*currency.value*F.exp_per_ha(r):0;
};
F.herb_price=(h,sub=0,age=null)=>{let p=P.BATCH_YIELD/(P.HERBS_PER_BATCH*P.DAN_MARGIN)*F.price_ha(h,sub);if(age&&D.HERB_AGE[h]){const [lo,hi]=D.HERB_AGE[h];p*=.7+.6*clamp(Math.log(age/lo)/Math.log(hi/lo),0,1)}return p};
F.dan_by_loai=type=>D.DAN_TABLE.filter(d=>d[3]===type);
F.dan_effect=(type,r,s,sub=0,used=0,diff=0)=>{const m=P.DAN_MISMATCH**diff,q=2**sub*m;switch(type){
case 'TU_VI':return {exp:F.dan_exp_gain(r,s,sub,used,diff)};
case 'BUFF_TOC':return {diem:P.DAN_BUFF_PT*q,buff_neu_mot_minh:F.dan_buff(P.DAN_BUFF_PT*q),thoi_luong:Math.max(60,P.DAN_BUFF_DUR*F.avg_stage_time(r))};
case 'DOT_PHA':return {diem:P.DOTPHA_PT*q,cong_xac_suat:F.diminishing(P.DOTPHA_PT*q,P.BONUS_MAX,P.BONUS_K)};
/* Hộ kiếp chỉ phụ thuộc phẩm chất đan/phù, không bị giảm vì lệch cảnh giới:
   đan hộ kiếp cấp thấp vẫn là vật phẩm dự phòng hợp lệ khi lên cao. */
case 'KIEP':{const k=2**sub;return {khien_theo_HP:P.KIEP_SHIELD*k,giam_sat_thuong:Math.min(P.KIEP_RED_MAX,P.KIEP_RED*k)}};
case 'HOI_PHUC':{const v=Math.min(1,P.HOIPHUC*q);return {hoi_phan_tram_HP:v,hoi_phan_tram_MP:v}};
case 'HOI_HP':return {hoi_phan_tram_HP:Math.min(1,P.HOIPHUC*q)};
case 'HOI_MP':return {hoi_phan_tram_MP:Math.min(1,P.HOIPHUC*q)};
/* Kháng hiệu ứng xấu là vật phẩm phòng thân: giống hộ kiếp, không giảm theo
   cảnh giới lệch để đan cấp thấp vẫn dùng được như phương án dự phòng. */
case 'KHANG_HIEU_UNG':{const k=2**sub;return {giam_thoi_gian:Math.min(P.WARD_RED_MAX,P.WARD_RED*k),thoi_luong:Math.max(8,P.WARD_DUR*(1+.25*sub))}}
case 'THO_NGUYEN':return {nam:P.THONGUYEN*P.LIFE_BASE*P.LIFE_GROWTH**r*q};
case 'CUNG_CO':return {cong_gop:P.CUNGCO*q,tran_moi_canh_gioi:P.CUNGCO_CAP};
case 'GIAI_DOC':return {giai_hieu_ung_xau:true};
case 'CHIEN_DAU':return {tang_ATK:P.CHIENDAU*q,thoi_luong:P.CHIENDAU_DUR};
case 'TRONG_SINH':return {giu_tien_do:Math.min(.8,P.TRONGSINH_KEEP*(sub+1)*m)};
default:throw Error('Unknown pill type: '+type)}};
F.realm_exp_total=r=>sum(range(STAGES[r]).map(s=>F.exp_need(r,s)));
F.dan_exp_gain_capped=(r,s,sub,used=0,fromPills=0,diff=0)=>Math.min(Math.max(0,P.DAN_REALM_CAP*F.realm_exp_total(r)-fromPills),F.dan_exp_gain(r,s,sub,used,diff));
F.cong_phap_realm=(pham,sub=0)=>D.PHAM_TIER[pham]+([4,5].includes(pham)?sub:0);
F.cong_phap_effect=(type,sub,diff=0,mastery=1)=>{const mm=P.CP_MIN_MASTERY+(1-P.CP_MIN_MASTERY)*mastery,q=2**sub*P.CP_MISMATCH**diff*mm;switch(type){case 'TOC':return {cong_gop_toc_do:P.CP_B0*q};case 'SAT':return {tang_ATK:P.CP_ATK*q};case 'PHONG':return {tang_HP_DEF:P.CP_DEFHP*q};case 'DAN':return {ky_nang_luyen_dan:P.CP_DAN_SKILL*(sub+1)*P.CP_MISMATCH**diff*mm};default:throw Error(type)}};
F.ascension_bolts=(r=4,rootType=null)=>{const n=D.ASCEND_BOLTS[r]||0,total=F.tribulation_total(r,rootType,P.ASCEND_TRIB_MULT);return range(n).map(k=>total/n*(.5+k/n))};
F.survive_ascension=(r,hp,shield=0,red=0,heal=0,rootType=null)=>{const bolts=F.ascension_bolts(r,rootType);return survive(bolts,hp,shield,red,heal,bolts.length)};
F.tribulation_events=r=>[...(BOLTS[r]?[[`Lôi kiếp ${REALMS[r]}`,BOLTS[r]]]:[]),...(D.ASCEND_BOLTS[r]?[['Phi Thăng Lôi Kiếp',D.ASCEND_BOLTS[r]]]:[])];
F.fmt=x=>{if(!Number.isFinite(x))return '—';const sign=x<0?'-':'';x=Math.abs(x);if(x>=1e36)return sign+x.toExponential(2);for(const [v,n] of [[1e32,'Câu'],[1e28,'Nhưỡng'],[1e24,'Tỷ'],[1e20,'Cai'],[1e16,'Kinh'],[1e12,'Triệu'],[1e8,'Ức'],[1e4,'Vạn']])if(x>=v)return sign+(x/v).toLocaleString('vi-VN',{maximumFractionDigits:2})+' '+n;return sign+x.toLocaleString('vi-VN',{maximumFractionDigits:1})};
F.money_amount=(x,realm=0,compact=true)=>{
  if(!Number.isFinite(x))return '—';
  const amount=x/F.currency(realm).value;
  if(!compact)return amount.toLocaleString('vi-VN',{maximumFractionDigits:20});
  if(amount!==0&&Math.abs(amount)<.01)return (amount<0?'-':'')+'<0,01';
  return Math.abs(amount)>=1e4?F.fmt(amount).toLocaleLowerCase('vi-VN')
    :amount.toLocaleString('vi-VN',{maximumFractionDigits:2});
};
F.format_linh_thach=(x,realm=0,compact=true)=>F.money_amount(x,realm,compact)+' '+F.currency(realm).name.toLocaleLowerCase('vi-VN');
root.HU_FORMULAS=Object.freeze(F);
export default F;
export { F as 'module.exports' };
