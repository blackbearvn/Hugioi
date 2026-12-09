/* HƯ GIỚI · SƠN HÀ ĐỒ
 * Một mặt địa lý, ba lớp thông tin. Camera/duyệt địa danh chỉ ở client;
 * di chuyển vẫn dùng zone và lệnh travel chính thức.
 */
const root = typeof window !== 'undefined' ? window : globalThis;

  const H=root.HU_GAME, UI=root.HU_UI, A=root.HU_ASSETS;
  let samplingHost=null,interactionUntil=0;
  function isSettled(){
    const raster=samplingHost&&elements(samplingHost).raster;
    return !!(samplingHost?.isConnected&&raster?.complete&&raster.naturalWidth>0&&Date.now()>interactionUntil);
  }
  const D=root.HU_WORLD_ATLAS, C=root.HU_ATLAS_CAMERA;
  const {esc}=UI.kit;
  const LAYERS={1:['Đại châu','Ranh giới các châu'],2:['Thế lực','Tông môn · gia tộc · bí cảnh'],3:['Địa điểm','Sơn môn · thành thị · sơn thủy · bí cảnh']};
  const KINDS={province:'Đại châu',sect:'Tông môn',clan:'Gia tộc',city:'Thành đô',dungeon:'Bí cảnh',gate:'Sơn môn',hall:'Điện đường',
    library:'Thư các',market:'Phường thị',forest:'Khu rừng',desert:'Sa mạc',river:'Sông',lake:'Hồ',field:'Linh điền',mine:'Mỏ quặng',ruins:'Di tích',peak:'Sơn phong',town:'Thôn trấn'};
  const ROUTES=Object.freeze({'quest:board':'Xem việc tại đây','combat':'Mở lịch luyện','world:dungeons':'Thám hiểm bí cảnh','world:shop':'Mở Tàng Bảo Các','world:auction':'Vào khu đấu giá',
    'sect:hub':'Vào sơn môn','sect:missions':'Mở ủy thác tông môn','sect:library':'Mở Tàng Kinh Các','sect:shop':'Mở kho tông môn',
    'sect:work':'Mở công trình','sect:factions':'Xem thế lực','craft:dan':'Mở Luyện đan','craft:khi':'Mở Luyện khí','craft:dien':'Mở Linh điền của bạn','character:roots':'Xem căn cơ'});
  const PROVINCE_TONES=['cyan','mint','gold','violet','pink'];
  const KIND_TONES={sect:'cyan',clan:'pink',city:'gold',dungeon:'violet',gate:'coral',hall:'cyan',library:'violet',market:'gold',
    forest:'mint',desert:'coral',river:'blue',lake:'cyan',field:'mint',mine:'blue',ruins:'pink',peak:'blue',town:'gold'};
  const ROUTE_ICONS={'sect:shop':'treasure','craft:dan':'alchemy','craft:khi':'forge','character:roots':'spirit_stone'};
  const SNOW_PEAKS=new Set(['peak-van-kiem','peak-bach-tuyet','peak-van-uyen','peak-kinh-thien','peak-thien-tru','peak-van-tuong','peak-thai-at','peak-tinh-la']);
  const state={player:'',current:-1,world:'',selected:'',panel:'',panelTrigger:'atlasPlaces',camera:{x:600,y:400,zoom:1},filter:'all',query:'',pending:null};
  const zoneById=new Map(H.ZONES.map(z=>[z.id,z])),dom=new WeakMap();
  let observer=null;
  const kind=p=>KINDS[p.kind]||'Địa danh';
  const tone=p=>p.kind==='province'?PROVINCE_TONES[p.zone%PROVINCE_TONES.length]:KIND_TONES[p.kind]||'cyan';
  const icon=p=>'<img class="atlas-landmark" src="media/assets/maps/icons/'+(ROUTE_ICONS[p.route]||(SNOW_PEAKS.has(p.id)?'snow_peak':Object.hasOwn(KINDS,p.kind)?p.kind:'hall'))+'.webp" width="64" height="64" alt="" aria-hidden="true" draggable="false" decoding="async" />';
  const province=p=>D.provinceOf(p.id);
  const zone=p=>zoneById.get(p.zone);
  const realm=p=>p.realm??zone(p).realm;
  const locked=p=>Math.max(realm(p),zone(p).realm)>UI.s().realm;
  const currentProvince=()=>D.get('province-'+UI.s().zone)||D.provinces[0];
  const selected=()=>{const p=D.get(state.selected);return p?.world===state.world?p:currentProvince();};
  const layer=()=>C.level(state.camera.zoom);
  const dungeonEntries=()=>D.entries(state.world,2).filter(p=>p.kind==='dungeon');
  const status=p=>p.level===1&&p.zone===UI.s().zone?'Địa vực hiện tại':locked(p)?'Địa vực chưa mở':kind(p);
  const owner=()=>[UI.session?.accountId||'',UI.session?.playerId||''].join(':');
  const context=()=>[owner(),UI.s().zone,UI.s().realm,UI.s().sect?.joined,UI.s().sect?.id].concat(UI.s().chain?[UI.s().stage,JSON.stringify(UI.s().chain)]:[]).join('|');
  const blocked=()=>UI.s().death?'Đạo thân đã tọa hóa.':UI.s().exploration?.active?'Chuyến lịch luyện chưa kết thúc. Trở về trước khi đổi địa điểm.':root.HU_COMMANDS?.activityConflict(UI.s(),'travel')||'';
  const signature=()=>context()+'|'+blocked();
  const remember=host=>{host.dataset.atlasContext=context();host.dataset.atlasSignature=signature();};
  function sync(){
    const s=UI.s(),player=owner();
    if(state.player!==player||state.current!==s.zone){
      state.player=player;state.current=s.zone;state.world=A.worldOf(s.zone);state.selected=currentProvince().id;state.panel='';
      const here=currentProvince();state.camera={x:here.x,y:here.y,zoom:1};
    }
  }
  function actionFor(p){
    if(p.route==='quest:board')return UI.questBoard?{route:p.route,label:'Việc tại đây'+(UI.questBoard.count(p.questLoc)?' ('+UI.questBoard.count(p.questLoc)+')':'')}:null;
    if(!p.route||!Object.hasOwn(ROUTES,p.route)||realm(p)>UI.s().realm)return null;
    if(['world:shop','world:auction','world:dungeons'].includes(p.route)&&p.zone!==UI.s().zone)return null;
    if(p.sectId&&(!UI.s().sect?.joined||UI.s().sect.id!==p.sectId))
      return p.kind==='sect'&&!UI.s().sect?.joined?{route:'sect:missions',label:'Tìm hiểu nhập môn'}:null;
    if(UI.release?.allowed&&!UI.release.allowed(p.route))return null;
    return {route:p.route,label:ROUTES[p.route]};
  }
  function detail(){
    const p=selected(),pr=province(p),z=zone(p),s=UI.s(),here=z.id===s.zone,closed=locked(p),reason=blocked(),action=actionFor(p);
    const parent=D.get(p.parent),canDrill=p.level<3;
    const travelNote=reason||(!here?(z.realm>s.realm?'Đạt '+H.F.REALMS[z.realm]+' để tới địa vực này.':'Di chuyển tới '+z.name+' để lịch luyện tại '+pr.name+'.'):'Đạo thân đang ở '+z.name+', thuộc '+pr.name+'.');
    return '<span class="atlas-kicker">'+esc(kind(p))+'</span><h3 id="atlasDetailTitle" tabindex="-1">'+esc(p.name)+'</h3>'+
      '<p class="atlas-detail-status'+(closed?' is-locked':'')+'">'+esc(status(p))+'</p><p class="atlas-description">'+esc(p.description)+'</p>'+
      '<dl><div><dt>Thuộc châu</dt><dd>'+esc(pr.name)+'</dd></div>'+
      (parent?.level===2?'<div><dt>Địa phận</dt><dd>'+esc(parent.name)+'</dd></div>':'')+
      (p.dungeonId?'<div><dt>Bí cảnh mở từ</dt><dd>'+esc(H.F.REALMS[realm(p)])+'</dd></div>':'')+
      '<div><dt>Điểm lịch luyện</dt><dd>'+esc(z.name)+'</dd></div><div><dt>Địa vực mở từ</dt><dd>'+esc(H.F.REALMS[z.realm])+'</dd></div></dl>'+
(action?.route==='quest:board'?'<button type="button" id="atlasRoute" class="atlas-primary atlas-quest-cta" data-atlas-route="'+esc(p.id)+'">'+esc(action.label)+' <span aria-hidden="true">→</span></button>':'')+
      (canDrill?'<button type="button" id="atlasDrill" class="atlas-primary" data-atlas-drill="'+esc(p.id)+'">'+(p.level===1?'Xem thế lực':'Xem địa phận')+' <span aria-hidden="true">↗</span></button>':'')+
(action&&action.route!=='quest:board'?'<button type="button" id="atlasRoute" class="atlas-shortcut" data-atlas-route="'+esc(p.id)+'">'+esc(action.label)+' <span aria-hidden="true">→</span></button>':'')+
      (p.sectId&&!action&&(!s.sect?.joined||s.sect.id!==p.sectId)?'<p class="atlas-access-note">Khu nội môn thuộc '+esc(H.SECTS.find(x=>x.id===p.sectId)?.name||'tông môn này')+'.</p>':'')+
      '<div class="atlas-travel-block"><p class="atlas-detail-note">'+esc(travelNote)+'</p><button type="button" id="atlasTravel" class="atlas-travel" data-act="travel" data-index="'+z.id+'"'+(z.realm>s.realm||here||reason?' disabled':'')+'>'+
      esc(here?'Đang ở '+z.name:z.realm>s.realm?'Chưa đủ cảnh giới':'Đến '+z.name)+'</button></div>'+
      (!canDrill&&!action?'<p class="atlas-geographic-note">Địa danh trên địa đồ · lịch luyện theo địa vực '+esc(z.name)+'.</p>':'');
  }
  /* Chạm địa điểm: vào thẳng màn của nó, không mở bảng thông tin. */
  function enter(p,action){
    (UI.safe||((fn)=>fn()))(()=>{
      if(['world:shop','world:auction','world:dungeons'].includes(action.route))
        UI.worldLocation=Object.freeze({id:p.id,name:p.name,world:p.world,zone:p.zone,route:action.route,dungeonId:p.dungeonId||'',player:owner()});
      else UI.worldLocation=null;
      if(action.route==='quest:board'){UI.questBoard.open(p.questLoc);return;}
      UI.store?.catchUp?.();UI.go(action.route);
    });
  }
  function whyNot(p){
    const z=zone(p),s=UI.s();
    if(z.realm>s.realm)return 'Đạt '+H.F.REALMS[z.realm]+' để tới '+z.name+'.';
    if(realm(p)>s.realm)return 'Đạt '+H.F.REALMS[realm(p)]+' để vào '+p.name+'.';
    if(z.id!==s.zone)return 'Di chuyển tới '+z.name+' (Lịch luyện) để vào '+p.name+'.';
    if(p.sectId&&(!s.sect?.joined||s.sect.id!==p.sectId))return 'Khu nội môn thuộc '+(H.SECTS.find(x=>x.id===p.sectId)?.name||'tông môn này')+'.';
    return '';
  }
  function breadcrumbs(){
    const p=selected(),pr=province(p),parent=D.get(p.parent);
    return '<button type="button" id="atlasOverview" data-atlas-level="1">'+esc(A.WORLD_NAME[state.world])+'</button><span aria-hidden="true">/</span>'+
      '<button type="button" id="atlasProvinceCrumb" data-atlas-parent="'+esc(pr.id)+'">'+esc(pr.name)+'</button>'+
      (parent?.level===2?'<span aria-hidden="true">/</span><button type="button" id="atlasParentCrumb" data-atlas-parent="'+esc(parent.id)+'">'+esc(parent.name)+'</button>':'')+
      '<span class="atlas-breadcrumb-scale">'+LAYERS[layer()][0]+'</span>';
  }
  const FILTERS=[['all','Tất cả'],['quest','Có việc'],['here','Châu này'],['sect','Thế lực'],['place','Địa điểm'],['dungeon','Bí cảnh']];
  const fold=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase();
  const hasQuest=p=>!!UI.questBoard&&(p.questLoc?UI.questBoard.count(p.questLoc)>0:false);
  function listEntries(){
    const here=province(selected()).zone,q=fold(state.query).trim();
    const items=[1,2,3].flatMap(n=>D.entries(state.world,n)).filter(p=>{
      if(state.filter==='quest'&&!hasQuest(p))return false;
      if(state.filter==='here'&&p.zone!==here)return false;
      if(state.filter==='sect'&&!['sect','clan'].includes(p.kind))return false;
      if(state.filter==='dungeon'&&p.kind!=='dungeon')return false;
      if(state.filter==='place'&&(p.level===1||['sect','clan','dungeon'].includes(p.kind)))return false;
      return !q||fold(p.name+' '+kind(p)).includes(q);
    });
    // Việc đang chờ lên đầu, rồi châu đang đứng, rồi theo thứ tự châu.
    return items.sort((a,b)=>hasQuest(b)-hasQuest(a)||(b.zone===here)-(a.zone===here)||a.zone-b.zone||a.level-b.level);
  }
  function listHTML(entries,p){
    if(!entries.length)return '<p class="atlas-empty">Không có địa danh phù hợp.</p>';
    let group='',out='';
    for(const item of entries){
      const name=province(item).name;
      if(name!==group){group=name;out+='<h5 class="atlas-group">'+esc(name)+'</h5>';}
      out+='<button type="button" id="atlas-list-'+esc(item.id)+'" class="atlas-place atlas-tone-'+tone(item)+(item.id===p.id?' is-selected':'')+(locked(item)?' is-locked':'')+(hasQuest(item)?' has-quest':'')+'" data-atlas-entry="'+esc(item.id)+'" data-atlas-center="true" aria-pressed="'+(item.id===p.id)+'">'+
        '<span class="atlas-place-icon">'+icon(item)+'</span><span><b>'+esc(item.name)+'</b><small>'+esc(hasQuest(item)?'Có việc đang chờ · '+kind(item):status(item))+'</small></span><span class="atlas-place-mark" aria-hidden="true">'+(hasQuest(item)?'!':locked(item)?'◇':'↗')+'</span></button>';
    }
    return out;
  }
  function directory(){
    const p=selected(),entries=listEntries();
    return '<header><h4>Địa danh</h4><span class="atlas-count">'+entries.length+' địa danh</span></header>'+
      '<div class="atlas-search"><input type="search" id="atlasSearch" placeholder="Tìm địa danh, thế lực…" value="'+esc(state.query)+'" autocomplete="off" enterkeyhint="search" aria-label="Tìm địa danh" /></div>'+
      '<div class="atlas-chips" role="group" aria-label="Lọc địa danh">'+FILTERS.map(([id,label])=>'<button type="button" class="atlas-chip'+(state.filter===id?' is-on':'')+'" data-atlas-filter="'+id+'" aria-pressed="'+(state.filter===id)+'">'+esc(label)+'</button>').join('')+'</div>'+
      '<div class="atlas-places">'+listHTML(entries,p)+'</div>';
  }
  function refreshList(host){
    const box=host.querySelector('.atlas-directory');if(!box)return;
    const entries=listEntries();
    box.querySelector('.atlas-places').innerHTML=listHTML(entries,selected());
    box.querySelector('.atlas-count').textContent=entries.length+' địa danh';
    for(const chip of box.querySelectorAll('[data-atlas-filter]')){const on=chip.dataset.atlasFilter===state.filter;chip.classList.toggle('is-on',on);chip.setAttribute('aria-pressed',String(on));}
  }
  /* Dấu việc đang chờ: điểm nhiệm vụ có việc, hoặc châu chứa ít nhất một điểm như vậy. */
  const questHere=p=>!!UI.questBoard&&(p.questLoc?UI.questBoard.count(p.questLoc)>0:p.level===1&&D.places.some(q=>q.zone===p.zone&&q.questLoc&&UI.questBoard.count(q.questLoc)>0));
  function marker(p){
    const here=p.level===1&&p.zone===UI.s().zone,chosen=p.id===state.selected;
    return '<button type="button" id="atlas-node-'+esc(p.id)+'" class="atlas-node atlas-kind-'+p.kind+' atlas-tone-'+tone(p)+(here?' is-current':'')+(chosen?' is-selected':'')+(locked(p)?' is-locked':'')+(questHere(p)?' has-quest':'')+'" data-atlas-entry="'+esc(p.id)+'"'+
      ' style="left:'+p.x+'px;top:'+p.y+'px" aria-pressed="'+chosen+'"'+(here?' aria-current="location"':'')+' aria-label="'+esc(p.name+'. '+status(p))+'">'+
      '<span class="atlas-node-icon">'+icon(p)+'</span><b>'+esc(p.name)+'</b><small>'+esc(p.level===1?(here?'Địa vực hiện tại':H.F.REALMS[zone(p).realm]):kind(p))+'</small></button>';
  }
  /* Nút nổi "Việc": số địa điểm đang có việc làm được; chạm để lọc nhanh danh mục theo việc. */
  const questSpots=()=>D.places.filter(p=>p.world===state.world&&hasQuest(p)).length;
  const questFab=()=>{const n=questSpots();return n?'<button type="button" id="atlasQuests" class="atlas-quests-fab" data-atlas-questfab aria-label="'+n+' địa điểm có việc đang chờ"><span aria-hidden="true">!</span><span>Việc ('+n+')</span></button>':'';};
  function content(){
    const level=layer(),here=currentProvince(),z=zone(here),name=A.WORLD_NAME[state.world],map=A.MAPS[state.world];
    const markers=[1,2,3].map(n=>'<div class="atlas-marker-layer" data-atlas-layer="'+n+'"'+(n>level?' hidden':'')+'>'+D.entries(state.world,n).filter(p=>n!==2||p.kind!=='dungeon').map(marker).join('')+'</div>').join('')+
      '<div class="atlas-marker-layer atlas-dungeon-layer"'+(level===1?' hidden':'')+'>'+dungeonEntries().map(marker).join('')+'</div>';
    return '<header class="atlas-heading"><button type="button" id="atlasBack" class="atlas-back" data-atlas-close aria-label="Đóng bản đồ, trở về tu luyện"><span aria-hidden="true">‹</span></button>'+
      '<div><span class="atlas-kicker">Sơn hà đồ</span><h2>'+esc(name)+'</h2></div></header>'+
      '<div class="atlas-controls"><button type="button" id="atlasHome" class="atlas-home" data-atlas-home aria-label="Định vị địa vực hiện tại: '+esc(z.name)+'"><span aria-hidden="true">⌖</span><span>'+esc(z.name)+'</span></button>'+
      '<button type="button" id="atlasPlaces" class="atlas-places-toggle" data-atlas-panel="directory" aria-label="Mở danh mục địa danh" aria-expanded="'+(state.panel==='directory')+'" aria-controls="atlasPanel"><span aria-hidden="true">☷</span><span>Địa danh</span></button>'+'</div>'+
      '<div class="atlas-body"><figure class="atlas-map"><div class="atlas-map-frame">'+
      '<div class="atlas-viewport" id="atlasViewport" tabindex="0" role="group" aria-label="Bản đồ '+esc(name)+'" aria-describedby="atlasMapHelp">'+
      '<div class="atlas-stage"><img class="atlas-map-raster" src="'+esc(map)+'" alt="" aria-hidden="true" draggable="false" fetchpriority="high" />'+markers+
      '<div class="atlas-current-pin" style="left:'+here.x+'px;top:'+here.y+'px" aria-hidden="true"><i></i></div></div></div>'+
      '<div class="atlas-toolbar" role="group" aria-label="Thu phóng bản đồ"><button type="button" id="atlasZoomIn" data-atlas-zoom="in" aria-label="Phóng to bản đồ">+</button>'+
      '<output class="atlas-zoom-value" aria-label="Tỷ lệ thu phóng">'+state.camera.zoom+'x</output><button type="button" id="atlasZoomOut" data-atlas-zoom="out" aria-label="Thu nhỏ bản đồ">−</button>'+
      '<button type="button" id="atlasZoomReset" data-atlas-zoom="reset" aria-label="Về toàn cảnh 1x">⟲</button></div>'+
      '<div class="atlas-compass" aria-hidden="true"><b>B</b><svg viewBox="0 0 40 48"><path d="m20 5 8 30-8-5-8 5 8-30Z"/><path d="M20 5v25"/></svg><span>N</span></div>'+
      '<div class="atlas-scale" aria-hidden="true"><i></i><span>Sơn hà · <b class="atlas-scale-label">'+LAYERS[level][0]+'</b></span></div>'+
      '</div><figcaption id="atlasMapHelp" class="sr-only">Kéo để di chuyển; cuộn chuột hoặc chụm hai ngón để thu phóng. Các tầng địa danh tự thay đổi theo mức zoom. Phím 1–3, + / −, mũi tên; 0 để về toàn cảnh.</figcaption></figure>'+
      '<aside class="atlas-panel" id="atlasPanel" aria-label="Địa danh trong '+esc(name)+'"'+(!state.panel?' hidden':'')+'><header class="atlas-panel-heading"><h2>Địa danh</h2><button type="button" id="atlasPanelClose" data-atlas-panel="close" aria-label="Đóng thông tin địa danh">×</button></header>'+
      '<nav class="atlas-breadcrumbs" aria-label="Phân cấp địa đồ">'+breadcrumbs()+'</nav><section class="atlas-detail" aria-labelledby="atlasDetailTitle"'+(state.panel!=='detail'?' hidden':'')+'>'+detail()+'</section>'+
      '<section class="atlas-directory" aria-label="Danh mục địa danh"'+(state.panel!=='directory'?' hidden':'')+'>'+directory()+'</section></aside></div><p class="atlas-live sr-only" role="status" aria-live="polite"></p>';
  }
  /* Mở bản đồ tại một địa điểm (từ danh sách nhiệm vụ): chọn, phóng tối đa và mở chi tiết. */
  function focus(id){
    const p=D.get(id);if(!p)return false;
    state.pending=id;return true;
  }
  function takePending(){
    const p=D.get(state.pending);state.pending=null;
    if(!p)return;
    state.world=p.world;state.selected=p.id;state.panel='detail';state.panelTrigger='atlasPlaces';
    state.camera={x:p.x,y:p.y,zoom:3};state.liftOnce=true;
  }
  function render(){
    sync();
    takePending();
    return '<section class="world-atlas" data-world="'+state.world+'" data-atlas-level="'+layer()+'">'+content()+'</section>';
  }
  const focusedId=host=>host.contains(root.document.activeElement)?root.document.activeElement?.id||'atlasViewport':'';
  function elements(host){
    let view=dom.get(host);
    if(!view){
      view={raster:host.querySelector('.atlas-map-raster'),viewport:host.querySelector('.atlas-viewport'),stage:host.querySelector('.atlas-stage'),layers:host.querySelectorAll('[data-atlas-layer]'),dungeons:host.querySelector('.atlas-dungeon-layer'),
        detail:host.querySelector('.atlas-detail'),directory:host.querySelector('.atlas-directory'),breadcrumbs:host.querySelector('.atlas-breadcrumbs'),
        zoomValue:host.querySelector('.atlas-zoom-value'),zoomOut:host.querySelector('[data-atlas-zoom="out"]'),zoomIn:host.querySelector('[data-atlas-zoom="in"]'),
        scaleLabel:host.querySelector('.atlas-scale-label'),pending:false};
      dom.set(host,view);
    }
    return view;
  }
  function restoreFocus(host,id){
    if(!id)return;
    const target=host.querySelector('#'+id);
    (target&&!target.disabled&&!target.closest('[hidden]')?target:host.querySelector('.atlas-viewport'))?.focus({preventScroll:true});
  }
  function updateInfo(host,includeDetail=true){
    const focus=focusedId(host),view=elements(host);
    if(includeDetail)view.detail.innerHTML=detail();
    view.directory.innerHTML=directory();view.breadcrumbs.innerHTML=breadcrumbs();
    restoreFocus(host,focus);
  }
  function showPanel(host,mode){
    const next=['detail','directory'].includes(mode)?mode:'';
    const changed=next!==state.panel;
    if(next&&!state.panel)state.panelTrigger=focusedId(host)||'atlasPlaces';
    state.panel=next;
    host.querySelector('.atlas-panel').hidden=!next;
    host.querySelector('.atlas-detail').hidden=next!=='detail';
    host.querySelector('.atlas-directory').hidden=next!=='directory';
    host.querySelector('#atlasPlaces').setAttribute('aria-expanded',String(next==='directory'));
    if(next){if(changed)host.querySelector('.atlas-panel').scrollTop=0;host.querySelector('#atlasPanelClose').focus({preventScroll:true});}
    else restoreFocus(host,state.panelTrigger);
  }
  /* Điện thoại: ngăn kéo che nửa dưới, đẩy địa danh được chọn lên khoảng trống phía trên. */
  const lift=(cam,w,h)=>w<=760?C.pan(cam,0,-h*.2,w,h):cam;
  function paint(host){
    const view=elements(host),viewport=view.viewport;if(!viewport)return;
    // Camera là nguồn dịch chuyển duy nhất, kể cả khi trình duyệt tự cuộn vì focus.
    viewport.scrollLeft=0;viewport.scrollTop=0;
    const width=viewport.clientWidth||600,height=viewport.clientHeight||400;
    state.camera=C.constrain(state.camera,width,height);
    if(state.liftOnce){state.liftOnce=false;state.camera=lift(state.camera,width,height);}
    const t=C.transform(state.camera,width,height),n=layer(),previous=Number(host.dataset.atlasLevel);
    const transform='translate('+t.x+'px,'+t.y+'px) scale('+t.scale+')',zoom=Math.round(state.camera.zoom*100)/100,zoomText=Number(state.camera.zoom.toFixed(1))+'x';
    if(view.transform!==transform){view.stage.style.transform=transform;view.transform=transform;}
    if(view.scale!==t.scale){view.stage.style.setProperty('--atlas-counter-scale',String(1/t.scale));view.scale=t.scale;}
    if(view.zoom!==zoom){host.dataset.atlasZoom=String(zoom);view.zoom=zoom;}
    if(view.zoomText!==zoomText){view.zoomValue.textContent=zoomText;view.zoomText=zoomText;}
    if(view.atMin!==(state.camera.zoom<=1)){view.atMin=state.camera.zoom<=1;view.zoomOut.disabled=view.atMin;}
    if(view.atMax!==(state.camera.zoom>=3)){view.atMax=state.camera.zoom>=3;view.zoomIn.disabled=view.atMax;}
    if(view.level!==n){
      host.dataset.atlasLevel=String(n);view.level=n;
      for(const el of view.layers)el.hidden=Number(el.dataset.atlasLayer)>n;
      view.dungeons.hidden=n===1;
      view.scaleLabel.textContent=LAYERS[n][0];
      if(previous!==n)updateInfo(host,false);
    }
  }
  function schedulePaint(host){
    const view=elements(host);if(view.pending)return;view.pending=true;
    root.requestAnimationFrame(()=>{view.pending=false;if(dom.get(host)===view&&host.isConnected!==false)paint(host);});
  }
  function announce(host,text){host.querySelector('.atlas-live').textContent=text;}
  function select(host,id,center=false){
    const p=D.get(id);if(!p||p.world!==state.world)return false;
    state.selected=id;
    for(const el of host.querySelectorAll('[data-atlas-entry]')){
      const chosen=el.dataset.atlasEntry===id;el.classList.toggle('is-selected',chosen);el.setAttribute('aria-pressed',String(chosen));
    }
    updateInfo(host);
    if(center){const vp=host.querySelector('.atlas-viewport');state.camera=lift(C.focus(p,state.camera.zoom,vp.clientWidth,vp.clientHeight),vp.clientWidth,vp.clientHeight);paint(host);}
    announce(host,p.name+'. '+status(p)+'.');
    return true;
  }
  function zoom(host,value,pointer,defer=false){
    const vp=elements(host).viewport;state.camera=C.zoomAt(state.camera,value,vp.clientWidth,vp.clientHeight,pointer);if(defer)schedulePaint(host);else paint(host);
  }
  function toLevel(host,n,point=selected()){
    if(![1,2,3].includes(n))return;
    const vp=host.querySelector('.atlas-viewport');state.camera=C.focus(n===1?currentProvince():point,n,vp.clientWidth,vp.clientHeight);paint(host);
    announce(host,n+'x. '+LAYERS[n][1]+'.');
  }
  function update(){
    const host=root.document.querySelector('.world-atlas');if(!host)return;
    const pending=!!state.pending;
    if(!pending&&host.dataset.atlasSignature===signature())return;
    const focus=focusedId(host);
    if(pending||host.dataset.atlasContext!==context()){
      sync();takePending();host.dataset.world=state.world;host.innerHTML=content();dom.delete(host);paint(host);
    }else elements(host).detail.innerHTML=detail();
    remember(host);restoreFocus(host,focus);
  }
  function mount(){
    const host=root.document.querySelector('.world-atlas');if(!host||host.dataset.mounted)return;
    host.dataset.mounted='true';remember(host);paint(host);
    samplingHost=host;interactionUntil=Date.now()+500;
    let gesture=null,dragEndedAt=0;
    host.addEventListener('click',event=>{
      if(Date.now()-dragEndedAt<350&&event.detail!==0&&event.target.closest('.atlas-viewport')){event.preventDefault();event.stopPropagation();return;}
      const control=event.target.closest('[data-atlas-entry],[data-atlas-filter],[data-atlas-level],[data-atlas-home],[data-atlas-zoom],[data-atlas-drill],[data-atlas-parent],[data-atlas-route],[data-atlas-panel],[data-atlas-close]');
      if(!control||control.disabled)return;
      interactionUntil=Date.now()+500;
      if(control.hasAttribute('data-atlas-close')){UI.worldLocation=null;UI.tabState.world='map';UI.go('idle');}
      else if(control.hasAttribute('data-atlas-filter')){state.filter=control.dataset.atlasFilter;refreshList(host);}
      else if(control.hasAttribute('data-atlas-panel'))showPanel(host,state.panel===control.dataset.atlasPanel?'':control.dataset.atlasPanel);
      else if(control.hasAttribute('data-atlas-entry')){
        if(!select(host,control.dataset.atlasEntry,control.dataset.atlasCenter==='true'))return;
        const p=D.get(control.dataset.atlasEntry),action=actionFor(p);
        showPanel(host,'');
        if(action)enter(p,action);
        else if(p.level<3){select(host,p.id);toLevel(host,Math.min(3,p.level+1),p);}
        else{const why=whyNot(p);if(why&&UI.toast)UI.toast(why,{type:'info',title:p.name});}
      }
      else if(control.hasAttribute('data-atlas-home')){select(host,currentProvince().id);toLevel(host,2,currentProvince());showPanel(host,'');}
      else if(control.hasAttribute('data-atlas-drill')){
        const p=D.get(control.dataset.atlasDrill);if(!p||p.world!==state.world)return;
        select(host,p.id);toLevel(host,Math.min(3,p.level+1),p);showPanel(host,'');restoreFocus(host,'atlasViewport');
      }else if(control.hasAttribute('data-atlas-parent')){
        const p=D.get(control.dataset.atlasParent);if(!p||p.world!==state.world)return;
        select(host,p.id);toLevel(host,p.level===1?2:3,p);showPanel(host,'');restoreFocus(host,'atlasViewport');
      }else if(control.hasAttribute('data-atlas-level'))toLevel(host,Number(control.dataset.atlasLevel));
      else if(control.hasAttribute('data-atlas-route')){
        const p=D.get(control.dataset.atlasRoute),action=p?.world===state.world?actionFor(p):null;
        if(action)(UI.safe||((fn)=>fn()))(()=>{
          if(['world:shop','world:auction','world:dungeons'].includes(action.route))
            UI.worldLocation=Object.freeze({id:p.id,name:p.name,world:p.world,zone:p.zone,route:action.route,dungeonId:p.dungeonId||'',player:owner()});
          else UI.worldLocation=null;
          if(action.route==='quest:board'){UI.questBoard.open(p.questLoc);return;}
          UI.store?.catchUp?.();UI.go(action.route);
        });
      }else if(control.hasAttribute('data-atlas-zoom')){
        const action=control.dataset.atlasZoom;
        if(action==='reset')toLevel(host,1);else if(['in','out'].includes(action))zoom(host,state.camera.zoom+(action==='in'?.25:-.25));
      }
    });
    host.addEventListener('input',event=>{
      if(event.target.id!=='atlasSearch')return;
      state.query=event.target.value;refreshList(host);
    });
    host.addEventListener('keydown',event=>{
      if(event.target.id==='atlasSearch'&&event.key!=='Escape')return;
      if(event.key==='Escape'&&state.panel){showPanel(host,'');event.preventDefault();event.stopPropagation();return;}
      if(!event.target.classList.contains('atlas-viewport')||event.ctrlKey||event.metaKey||event.altKey)return;
      if(['1','2','3'].includes(event.key))toLevel(host,Number(event.key));
      else if(['+','=','-','_','0'].includes(event.key))event.key==='0'?toLevel(host,1):zoom(host,state.camera.zoom+(['+','='].includes(event.key)?.25:-.25));
      else if(event.key==='Home'){select(host,currentProvince().id);toLevel(host,2,currentProvince());}
      else if(event.key==='Escape'&&layer()>1){const p=selected(),parent=D.get(p.parent);if(parent)select(host,parent.id);toLevel(host,layer()-1);}
      else if(event.key.startsWith('Arrow')){
        const vp=host.querySelector('.atlas-viewport');state.camera=C.pan(state.camera,event.key==='ArrowLeft'?64:event.key==='ArrowRight'?-64:0,event.key==='ArrowUp'?64:event.key==='ArrowDown'?-64:0,vp.clientWidth,vp.clientHeight);paint(host);
      }else return;
      interactionUntil=Date.now()+500;event.preventDefault();event.stopPropagation();
    });
    host.addEventListener('wheel',event=>{
      const vp=event.target.closest('.atlas-viewport');if(!vp)return;
      interactionUntil=Date.now()+500;
      event.preventDefault();const box=vp.getBoundingClientRect(),delta=Math.max(-240,Math.min(240,event.deltaY*(event.deltaMode===1?18:event.deltaMode===2?vp.clientHeight:1)));
      zoom(host,state.camera.zoom*Math.exp(-delta*.0022),{x:event.clientX-box.left,y:event.clientY-box.top},true);
    },{passive:false});
    host.addEventListener('dblclick',event=>{
      const vp=event.target.closest('.atlas-viewport');if(!vp)return;
      interactionUntil=Date.now()+500;
      event.preventDefault();const entry=event.target.closest('[data-atlas-entry]'),p=entry&&D.get(entry.dataset.atlasEntry),box=vp.getBoundingClientRect();
      if(p?.world===state.world&&p.level<3){select(host,p.id);toLevel(host,p.level+1,p);}
      else zoom(host,state.camera.zoom+.5,{x:event.clientX-box.left,y:event.clientY-box.top});
    });
    host.addEventListener('focusin',event=>{
      const entry=event.target.closest('.atlas-node'),p=entry&&D.get(entry.dataset.atlasEntry),vp=host.querySelector('.atlas-viewport');
      if(!p||p.world!==state.world)return;
      vp.scrollLeft=0;vp.scrollTop=0;
      const point=C.project(state.camera,p,vp.clientWidth,vp.clientHeight);
      if(point.x<35||point.x>vp.clientWidth-35||point.y<45||point.y>vp.clientHeight-45){state.camera=C.focus(p,state.camera.zoom,vp.clientWidth,vp.clientHeight);paint(host);}
    });
    const pointers=new Map();
    const resetGesture=vp=>{
      const points=[...pointers.values()],box=vp.getBoundingClientRect();
      const frame={width:vp.clientWidth,height:vp.clientHeight,left:box.left,top:box.top};
      if(points.length>1){const a=points[0],b=points[1];gesture={vp,...frame,view:{...state.camera},distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),x:(a.x+b.x)/2-box.left,y:(a.y+b.y)/2-box.top,pinch:true,moved:true};}
      else if(points.length){const a=points[0];gesture={vp,...frame,view:{...state.camera},x:a.x,y:a.y,pinch:false,moved:false};}
      else{vp.classList.remove('is-dragging');gesture=null;}
    };
    host.addEventListener('pointerdown',event=>{
      const vp=event.target.closest('.atlas-viewport');if(!vp||(event.pointerType==='mouse'&&event.button!==0))return;
      interactionUntil=Infinity;
      if(gesture&&gesture.vp!==vp){pointers.clear();gesture=null;}
      pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});resetGesture(vp);
      if(!event.target.closest('button')){vp.focus({preventScroll:true});if(event.pointerType==='mouse')event.preventDefault();}
    });
    host.addEventListener('pointermove',event=>{
      if(!gesture||!pointers.has(event.pointerId))return;
      if(!host.contains(gesture.vp)){pointers.clear();gesture=null;interactionUntil=Date.now()+500;return;}
      pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});const g=gesture,vp=g.vp;
      if(g.pinch){
        const [a,b]=pointers.values();if(!a||!b)return;
        const middle={x:(a.x+b.x)/2-g.left,y:(a.y+b.y)/2-g.top};
        const next=C.zoomAt(g.view,g.view.zoom*Math.hypot(a.x-b.x,a.y-b.y)/g.distance,g.width,g.height,{x:g.x,y:g.y});
        state.camera=C.pan(next,middle.x-g.x,middle.y-g.y,g.width,g.height);
      }else{
        const dx=event.clientX-g.x,dy=event.clientY-g.y;if(!g.moved&&Math.hypot(dx,dy)<6)return;
        g.moved=true;state.camera=C.pan(g.view,dx,dy,g.width,g.height);
      }
      vp.setPointerCapture?.(event.pointerId);vp.classList.add('is-dragging');event.preventDefault();schedulePaint(host);
    });
    const finish=event=>{
      if(!gesture||!pointers.has(event.pointerId))return;
      const vp=gesture.vp;
      // Chuyển capture ngầm từ địa hình/nút con lên viewport vẫn là cùng cử chỉ.
      if(event.type==='lostpointercapture'&&event.target!==vp)return;
      if(gesture.moved)dragEndedAt=Date.now();pointers.delete(event.pointerId);
      interactionUntil=pointers.size?Infinity:Date.now()+500;
      if(vp.hasPointerCapture?.(event.pointerId))vp.releasePointerCapture?.(event.pointerId);resetGesture(vp);
    };
    for(const type of ['pointerup','pointercancel','lostpointercapture'])host.addEventListener(type,finish);
    observer?.disconnect();
    if(typeof root.ResizeObserver==='function'){
      observer=new root.ResizeObserver(()=>{if(host.isConnected){paint(host);if(pointers.size)resetGesture(elements(host).viewport);}});observer.observe(host);
    }
  }
  UI.worldMap=Object.freeze({render,mount,update,focus,isSettled});
export {};
