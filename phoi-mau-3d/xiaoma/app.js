'use strict';
const $=s=>document.querySelector(s);
const PARTS=[['dash','Táp-lô & khung nhựa'],['doors','Ốp cửa'],['accent','Dải trang trí'],['seat','Viền ghế'],['insert','Lòng ghế'],['wheel','Vành vô-lăng']];
const BASE={dash:'#586675',doors:'#586675',accent:'#e2dfca',seat:'#657382',insert:'#e2dfca',wheel:'#586675'};
const PRESETS=[
 {name:'Kem & Cognac',colors:{dash:'#3c3835',doors:'#a2613b',accent:'#dfd3bc',seat:'#8a4b2d',insert:'#d7c6a7',wheel:'#3c3835'}},
 {name:'Nguyên bản',colors:BASE},
 {name:'Sage & Ivory',colors:{dash:'#465951',doors:'#738779',accent:'#ddd9c8',seat:'#5c7366',insert:'#ddd9c8',wheel:'#465951'}},
 {name:'Đỏ Bordeaux',colors:{dash:'#292e31',doors:'#69313e',accent:'#9b4b58',seat:'#492a33',insert:'#923d4d',wheel:'#292e31'}},
 {name:'Hồng phấn',colors:{dash:'#686b72',doors:'#b3999c',accent:'#d8afb2',seat:'#a17e83',insert:'#e7d5cb',wheel:'#686b72'}},
 {name:'Đen & Kem',colors:{dash:'#292e31',doors:'#393d3e',accent:'#cbbfa8',seat:'#303435',insert:'#d8ccb6',wheel:'#292e31'}}
];
const COLORS=[['Đen than','#292e31'],['Xám khói','#686b72'],['Xanh nguyên bản','#586675'],['Trắng ngà','#e6e0d3'],['Kem','#dfd3bc'],['Cognac','#a2613b'],['Nâu đậm','#603e2b'],['Đỏ rượu','#69313e'],['Hồng phấn','#d8afb2'],['Hồng đất','#a17e83'],['Xanh sage','#738779'],['Xanh rêu','#465951'],['Xanh biển','#375773'],['Xanh ngọc','#60958e'],['Vàng cát','#bda372'],['Cam đất','#ba673f']];
let state={colors:{...PRESETS[0].colors},preset:PRESETS[0].name,part:'dash',finish:'matte'},comparing=false,photoMode=false;
try{let v=JSON.parse(localStorage.getItem('revox-xiaoma-v1'));if(v&&PARTS.every(([k])=>/^#[0-9a-f]{6}$/i.test(v.colors?.[k]))){state={...state,...v};if(!PARTS.some(([k])=>k===state.part))state.part='dash';if(!['matte','satin'].includes(state.finish))state.finish='matte';state.preset=String(state.preset||'Đã lưu').slice(0,60)}}catch(e){}
let timer;function toast(t){$('#toast').textContent=t;$('#toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('show'),3200)}
function download(data,name){const a=document.createElement('a');a.href=data;a.download=name;a.click()}
const mats={},pickables=[];let renderer,scene,camera,model,seatGroup,renderNow=()=>{};
function material(color,roughness=.8){return new THREE.MeshStandardMaterial({color,roughness,metalness:0})}
function createModel(){
 const viewport=$('#viewport');
 renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor('#e4e8e7');renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;viewport.appendChild(renderer.domElement);
 scene=new THREE.Scene();scene.background=new THREE.Color('#e4e8e7');camera=new THREE.PerspectiveCamera(40,1,.03,60);
 scene.add(new THREE.HemisphereLight(0xffffff,0x8a9294,2.5));
 const key=new THREE.DirectionalLight(0xfff4df,3.4);key.position.set(-3,6,4);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4});key.shadow.bias=-.0004;key.shadow.normalBias=.025;scene.add(key);
 const fill=new THREE.DirectionalLight(0xd6e6ff,1.7);fill.position.set(4,3,-3);scene.add(fill);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.ShadowMaterial({opacity:.15}));floor.rotation.x=-Math.PI/2;floor.position.y=-.055;floor.receiveShadow=true;scene.add(floor);
 model=new THREE.Group();scene.add(model);
 // Separate materials make every finish independently editable.
 PARTS.forEach(([id])=>mats[id]=material(state.colors[id],id==='seat'||id==='insert'?.93:.72));
 const black=material('#1c242b'),rubber=material('#171d20',.98),silver=new THREE.MeshStandardMaterial({color:'#c4cbcd',metalness:.72,roughness:.32}),ivory=material('#e3e0d4',.5),glass=new THREE.MeshStandardMaterial({color:'#152731',roughness:.23,metalness:.2});
 function tag(mesh,id){if(id){mesh.userData.part=id;pickables.push(mesh)}mesh.castShadow=true;mesh.receiveShadow=true;return mesh}
 function rounded(w,h,d,r=.06){r=Math.min(r,w/2-.001,h/2-.001,d/2-.001);let s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);let g=new THREE.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r*.65,bevelSegments:3,steps:1,curveSegments:10});g.translate(0,0,-d/2+r);g.computeVertexNormals();return g}
 function box(w,h,d,x,y,z,mat,id,r=.035,parent=model){let m=tag(new THREE.Mesh(rounded(w,h,d,r),mat),id);m.position.set(x,y,z);parent.add(m);return m}
 function cyl(radius,depth,x,y,z,mat,id,parent=model){let m=tag(new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,depth,40),mat),id);m.rotation.x=Math.PI/2;m.position.set(x,y,z);parent.add(m);return m}
 function line(points,mat,r=.008,parent=model){const c=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const m=new THREE.Mesh(new THREE.TubeGeometry(c,40,r,7,false),mat);parent.add(m);return m}
 function label(text,w,h,x,y,z,size=40,parent=model){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#b7d7dd';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`500 ${size}px Arial`;ctx.fillText(text,256,64);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true}));m.position.set(x,y,z);parent.add(m);return m}
 // Low floor and sills, open roof for interior inspection.
 box(1.64,.12,2.12,0,.04,.12,rubber,null,.04);
 for(const side of [-1,1]){
   box(.10,.13,1.94,side*.83,.14,.18,mats.dash,'dash');
   box(.095,.64,1.55,side*.83,.67,.0,mats.doors,'doors',.04);
   box(.07,.16,1.68,side*.82,1.01,-.04,mats.dash,'dash');
   box(.13,.29,1.13,side*.775,.59,.04,mats.doors,'doors',.06);
   const handle=box(.045,.065,.49,side*.705,.70,.04,mats.insert,'insert',.016);handle.rotation.x=.03;
   box(.055,.028,.38,side*.68,.76,.02,black,null,.01);
   box(.03,.12,.18,side*.765,.90,-.47,silver,null,.02);
   box(.035,.07,.12,side*.745,.90,-.46,mats.accent,'accent',.015);
   box(.045,.12,.65,side*.72,.39,.04,black,null,.025);
   // door speaker perforations
   for(let i=0;i<6;i++)for(let j=0;j<6;j++){let m=new THREE.Mesh(new THREE.SphereGeometry(.008,6,6),black);m.position.set(side*.772,.42+i*.019,.48+j*.019);model.add(m)}
 }
 // Broad simple Xiaoma dashboard with a continuous horizontal control strip.
 box(1.58,.38,.39,0,.91,-.79,mats.dash,'dash',.08);
 box(1.56,.10,.43,0,1.12,-.86,mats.dash,'dash',.035);
 box(1.46,.025,.06,0,1.184,-1.00,black,null,.007);
 for(let i=0;i<7;i++)box(.15,.016,.025,-.62+i*.20,1.194,-.99,mats.dash,'dash',.005);
 box(1.43,.075,.24,0,1.10,-.72,mats.insert,'insert',.025);
 box(1.46,.18,.09,0,.99,-.555,mats.accent,'accent',.038);
 box(.63,.18,.035,.39,.76,-.574,mats.dash,'dash',.02);
 box(.12,.014,.015,.39,.81,-.55,black,null,.005);
 // Fine texture grille on upper tray
 for(let i=0;i<30;i++)for(let j=0;j<4;j++){let dot=new THREE.Mesh(new THREE.SphereGeometry(.004,5,4),black);dot.position.set(-.1+i*.023,1.143,-.79+j*.026);model.add(dot)}
 // Round controls, selector and radio, preserve original controls rather than colour them.
 [-.17,.02,.21,.40].forEach((x,i)=>{cyl(.052,.035,x,.99,-.487,silver);cyl(.042,.041,x,.99,-.477,ivory);line([[x,.999,-.451],[x,.102e1,-.451]],black,.002);if(i===0)label('N',.03,.022,x,.98,-.452,48)});
 box(.025,.07,.02,-.29,.99,-.495,ivory,null,.008);
 box(.025,.07,.02,-.34,.99,-.495,ivory,null,.008);
 box(.16,.06,.018,.57,1.005,-.496,black,null,.008);
 label('FM  98.0',.135,.032,.57,1.008,-.484,32);
 for(let i=0;i<3;i++)cyl(.009,.018,.52+i*.045,.96,-.49,ivory);
 // Driver display and binnacle.
 box(.36,.23,.14,-.44,1.18,-.74,mats.dash,'dash',.023);
 box(.305,.176,.018,-.44,1.185,-.655,glass,null,.006);
 label('0',.13,.095,-.45,1.21,-.643,82);label('P     100%     08:00',.26,.035,-.44,1.145,-.643,30);
 // Steering column and wheel. Group tilted gently toward the driver.
 const sw=new THREE.Group();sw.position.set(-.44,1.03,-.30);sw.rotation.x=-.20;model.add(sw);
 cyl(.075,.28,0,-.06,-.18,mats.dash,'dash',sw);
 const torus=tag(new THREE.Mesh(new THREE.TorusGeometry(.255,.023,16,80),mats.wheel),'wheel');sw.add(torus);
 box(.42,.055,.05,0,-.015,0,mats.wheel,'wheel',.018,sw);
 box(.052,.19,.05,0,-.12,0,mats.wheel,'wheel',.015,sw);
 cyl(.105,.065,0,0,.025,mats.wheel,'wheel',sw);
 box(.075,.037,.016,-.16,-.01,.029,mats.accent,'accent',.009,sw);
 box(.075,.037,.016,.16,-.01,.029,mats.accent,'accent',.009,sw);
 line([[-.037,.008,.065],[-.037,.045,.065],[.037,.045,.065],[.037,.008,.065],[-.037,.008,.065]],silver,.003,sw);
 label('AIRBAG',.06,.012,0,-.054,.064,36,sw);
 box(.13,.026,.03,-.71,.98,-.37,black,null,.01);
 // Pedals and handbrake.
 box(.09,.10,.035,-.50,.27,-.55,black,null,.009).rotation.x=-.25;
 box(.06,.11,.035,-.31,.26,-.55,black,null,.009).rotation.x=-.25;
 box(.16,.13,.42,0,.22,.40,mats.dash,'dash',.04);
 box(.045,.04,.31,0,.33,.38,black,null,.012).rotation.x=.15;
 // Integrated headrest seats with rounded upper shoulders and oval inserts.
 seatGroup=new THREE.Group();model.add(seatGroup);
 for(const sx of [-.43,.43]){
   box(.60,.13,.66,sx,.28,.49,mats.seat,'seat',.055,seatGroup);
   const cushion=box(.58,.12,.59,sx,.39,.43,mats.seat,'seat',.045,seatGroup);cushion.rotation.x=-.05;
   const inset=box(.40,.035,.46,sx,.489,.405,mats.insert,'insert',.014,seatGroup);inset.rotation.x=-.05;
   const back=new THREE.Group();back.position.set(sx,.48,.77);back.rotation.x=.10;seatGroup.add(back);
   // Silhouette tapers into a tall integrated headrest, following the source photographs.
   let shape=new THREE.Shape();shape.moveTo(-.28,0);shape.quadraticCurveTo(-.33,.24,-.27,.53);shape.lineTo(-.20,.91);shape.quadraticCurveTo(-.18,1.04,0,1.04);shape.quadraticCurveTo(.18,1.04,.20,.91);shape.lineTo(.27,.53);shape.quadraticCurveTo(.33,.24,.28,0);shape.closePath();
   let hole=new THREE.Path();hole.moveTo(-.085,.78);hole.lineTo(-.085,.84);hole.quadraticCurveTo(0,.90,.085,.84);hole.lineTo(.085,.78);hole.quadraticCurveTo(0,.74,-.085,.78);shape.holes.push(hole);
   const geo=new THREE.ExtrudeGeometry(shape,{depth:.095,bevelEnabled:true,bevelSize:.018,bevelThickness:.025,bevelSegments:3,curveSegments:20});geo.translate(0,0,-.045);
   const bm=tag(new THREE.Mesh(geo,mats.seat),'seat');back.add(bm);
   let panel=box(.35,.54,.028,0,.37,-.078,mats.insert,'insert',.012,back);
   // Stitch lines on the front face follow the seat contours.
   const stitch=new THREE.MeshStandardMaterial({color:'#a09b90',roughness:1});
   line([[-.22,.06,-.076],[-.23,.30,-.08],[-.20,.55,-.08],[-.145,.74,-.078]],stitch,.0018,back);
   line([[.22,.06,-.076],[.23,.30,-.08],[.20,.55,-.08],[.145,.74,-.078]],stitch,.0018,back);
   box(.053,.09,.07,sx+(sx<0?.31:-.31),.44,.61,black,null,.012,seatGroup);
   box(.04,.014,.048,sx+(sx<0?.31:-.31),.491,.61,material('#c91a2a'),null,.005,seatGroup);
   const adjust=cyl(.065,.05,sx+(sx<0?-.31:.31),.29,.74,mats.dash,'dash',seatGroup);adjust.rotation.z=Math.PI/2;
 }
 // Soft wheel-arch bulges under the dashboard.
 box(.28,.32,.46,-.66,.25,-.60,mats.dash,'dash',.06);box(.28,.32,.46,.66,.25,-.60,mats.dash,'dash',.06);
 const target=new THREE.Vector3(0,.72,0);let theta=1.10,phi=.93,radius=3.65;
 const views={overview:[1.10,.93,3.65,[0,.72,0]],front:[0,1.35,1.85,[0,1,-.7]],driver:[-.75,1.10,2.12,[-.3,.98,-.55]],seats:[2.35,.88,2.8,[0,.72,.52]],top:[.01,.10,3.8,[0,.35,0]]};
 function updateCamera(){const distance=radius*Math.max(1,1/Math.max(.5,camera.aspect));camera.position.set(target.x+distance*Math.sin(phi)*Math.sin(theta),target.y+distance*Math.cos(phi),target.z+distance*Math.sin(phi)*Math.cos(theta));camera.lookAt(target);renderNow()}
 renderNow=()=>renderer.render(scene,camera);
 function resize(){const rect=viewport.getBoundingClientRect();renderer.setSize(rect.width,rect.height);camera.aspect=rect.width/rect.height;camera.updateProjectionMatrix();updateCamera()}
 new ResizeObserver(resize).observe(viewport);
 window.chooseView=name=>{const v=views[name];[theta,phi,radius]=v;target.set(...v[3]);seatGroup.visible=!['front','driver'].includes(name);document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===name));updateCamera()};
 let drag=null;const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
 viewport.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY};viewport.setPointerCapture(e.pointerId)});
 viewport.addEventListener('pointermove',e=>{if(!drag)return;theta-=(e.clientX-drag.x)*.007;phi=Math.max(.10,Math.min(1.5,phi+(e.clientY-drag.y)*.005));drag.x=e.clientX;drag.y=e.clientY;updateCamera()});
 viewport.addEventListener('pointerup',e=>{if(drag&&Math.hypot(e.clientX-drag.ox,e.clientY-drag.oy)<5){const r=viewport.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(model.children,true).find(h=>{let o=h.object;while(o){if(!o.visible)return false;o=o.parent}return true});if(hit?.object.userData.part){state.part=hit.object.userData.part;updateUI()}}drag=null});
 viewport.addEventListener('pointercancel',()=>drag=null);
 viewport.addEventListener('wheel',e=>{e.preventDefault();radius=Math.max(1.1,Math.min(6,radius+e.deltaY*.003));updateCamera()},{passive:false});
 viewport.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','='].includes(e.key)){e.preventDefault();if(e.key==='ArrowLeft')theta+=.1;if(e.key==='ArrowRight')theta-=.1;if(e.key==='ArrowUp')phi=Math.max(.1,phi-.08);if(e.key==='ArrowDown')phi=Math.min(1.5,phi+.08);if(e.key==='+'||e.key==='=')radius=Math.max(1.1,radius-.15);if(e.key==='-')radius=Math.min(6,radius+.15);updateCamera()}});
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();$('#loading').hidden=false;$('#loading').textContent='Trình duyệt tạm dừng 3D. Tải lại trang để tiếp tục.'});
 resize();updateCamera();$('#loading').hidden=true;
}
function applyColors(){const cs=comparing?BASE:state.colors;for(const [id,mat]of Object.entries(mats)){mat.color.set(cs[id]);mat.roughness=['seat','insert'].includes(id)?.93:state.finish==='matte'?.78:.38}renderNow()}
function setColor(hex){if(!/^#[0-9a-f]{6}$/i.test(hex))return;state.colors[state.part]=hex.toLowerCase();state.preset='Tùy chỉnh';comparing=false;applyColors();updateUI()}
function updateUI(){
 $('#presetname').textContent=comparing?'Màu ban đầu':state.preset;$('#partname').textContent=PARTS.find(p=>p[0]===state.part)[1];$('#color').value=state.colors[state.part];$('#hex').value=state.colors[state.part].toUpperCase();$('#hexerror').textContent='';
 document.querySelectorAll('#parts button').forEach(b=>{b.classList.toggle('active',b.dataset.part===state.part);b.setAttribute('aria-pressed',b.dataset.part===state.part);b.querySelector('i').style.background=state.colors[b.dataset.part]});
 document.querySelectorAll('#presets button').forEach(b=>{b.classList.toggle('active',PRESETS[+b.dataset.preset].name===state.preset);b.setAttribute('aria-pressed',b.classList.contains('active'))});
 document.querySelectorAll('#swatches button').forEach(b=>{b.classList.toggle('active',b.dataset.color===state.colors[state.part]);b.setAttribute('aria-pressed',b.classList.contains('active'))});
 document.querySelectorAll('[data-finish]').forEach(b=>{b.classList.toggle('active',b.dataset.finish===state.finish);b.setAttribute('aria-pressed',b.classList.contains('active'))});
 $('#compare').textContent=comparing?'Trở lại bản phối':'Xem màu ban đầu';$('#compare').setAttribute('aria-pressed',comparing);
}
PARTS.forEach(([id,name])=>{const b=document.createElement('button');b.dataset.part=id;b.innerHTML='<i aria-hidden="true"></i><span></span>';b.querySelector('span').textContent=name;b.onclick=()=>{state.part=id;updateUI()};$('#parts').append(b)});
PRESETS.forEach((p,i)=>{const b=document.createElement('button');b.dataset.preset=i;b.innerHTML='<span class="palette" aria-hidden="true">'+['dash','doors','accent','insert'].map(k=>`<i style="background:${p.colors[k]}"></i>`).join('')+'</span><span>'+p.name+'</span>';b.onclick=()=>{state.colors={...p.colors};state.preset=p.name;comparing=false;applyColors();updateUI()};$('#presets').append(b)});
COLORS.forEach(([name,color])=>{const b=document.createElement('button');b.style.background=color;b.dataset.color=color;b.title=name+' · '+color.toUpperCase();b.setAttribute('aria-label',b.title);b.onclick=()=>setColor(color);$('#swatches').append(b)});
$('#color').addEventListener('input',e=>setColor(e.target.value));$('#hex').addEventListener('change',e=>{const v=e.target.value.startsWith('#')?e.target.value:'#'+e.target.value;if(/^#[0-9a-f]{6}$/i.test(v))setColor(v);else $('#hexerror').textContent='Nhập 6 ký tự, ví dụ #A2613B.'});
document.querySelectorAll('[data-finish]').forEach(b=>b.onclick=()=>{state.finish=b.dataset.finish;applyColors();updateUI()});
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>window.chooseView?.(b.dataset.view));
$('#resetview').onclick=()=>window.chooseView?.('overview');
$('#compare').onclick=()=>{comparing=!comparing;applyColors();updateUI()};
$('#reset').onclick=()=>{state={colors:{...PRESETS[0].colors},preset:PRESETS[0].name,part:'dash',finish:'matte'};comparing=false;applyColors();updateUI();toast('Đã trở lại bản phối Kem & Cognac.')};
$('#save').onclick=()=>{try{localStorage.setItem('revox-xiaoma-v1',JSON.stringify(state));toast('Đã lưu trên trình duyệt này. Mở lại trang để tiếp tục.')}catch(e){toast('Không lưu được trên trình duyệt. Bạn có thể tải cấu hình.')}};
$('#download').onclick=()=>{const data={vehicle:'Bestune Xiaoma',scope:'Phối màu nội thất tham khảo',...state,parts:Object.fromEntries(PARTS),note:'Mô hình dựng tham khảo từ ảnh; mã HEX không phải mã sơn.'};const u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));download(u,'REVOX-Xiaoma-ban-phoi.json');setTimeout(()=>URL.revokeObjectURL(u),1000)};
const captions=['Tổng thể khoang lái','Góc từ cửa bên phụ','Góc chính diện táp-lô','Ghế trước và ốp cửa','Góc lái và vô-lăng','Biến thể có màn hình trung tâm — chỉ dùng đối chiếu','Góc cửa bên phụ tại khu trưng bày'];
captions.forEach((caption,i)=>{const b=document.createElement('button');b.className=i===0?'active':'';b.innerHTML=`<img alt=""><span>Góc ${i+1}</span>`;b.setAttribute('aria-label',caption);b.onclick=()=>{$('#reference').src=`assets/reference-${i+1}.png`;$('#reference').alt=caption;$('#photocaption').textContent=caption+' · Ảnh gốc, chưa áp dụng màu phối.';document.querySelectorAll('#photoBar button').forEach(x=>x.classList.toggle('active',x===b))};$('#photoBar').append(b)});
$('#photocaption').textContent=captions[0]+' · Ảnh gốc, chưa áp dụng màu phối.';
function mode(photo){photoMode=photo;$('#photo').hidden=!photo;$('#cameraBar').hidden=photo;$('#photoBar').hidden=!photo;$('#stage').classList.toggle('photo-mode',photo);$('#mode3d').classList.toggle('active',!photo);$('#modephoto').classList.toggle('active',photo);$('#mode3d').setAttribute('aria-pressed',!photo);$('#modephoto').setAttribute('aria-pressed',photo);$('#export').disabled=photo;$('#export').title=photo?'Chuyển sang Phối 3D để tải bản phối':'';$('#viewnote').textContent=photo?'Ảnh gốc tham khảo. Các ảnh có khác biệt về màn hình và cụm nút; mô hình lấy khoang xe có dãy nút tròn làm tham chiếu chính.':'Mô hình minh họa, chưa có số đo xác nhận từ hãng. Màu trên màn hình cần đối chiếu mẫu thật trước khi thi công.'}
$('#mode3d').onclick=()=>mode(false);$('#modephoto').onclick=()=>mode(true);
$('#export').onclick=()=>{if(!renderer||photoMode)return;renderNow();const c=document.createElement('canvas');c.width=1800;c.height=1320;const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#19262d';ctx.font='600 35px Be,Arial';ctx.fillText('REVOX / BESTUNE XIAOMA',55,65);ctx.font='23px Be,Arial';ctx.fillText(comparing?'Màu ban đầu':state.preset,55,108);const source=renderer.domElement,ratio=Math.min(1690/source.width,920/source.height),w=source.width*ratio,h=source.height*ratio;ctx.drawImage(source,(1800-w)/2,145+(920-h)/2,w,h);PARTS.forEach(([k,n],i)=>{let x=55+(i%3)*575,y=1110+Math.floor(i/3)*75;ctx.fillStyle=(comparing?BASE:state.colors)[k];ctx.fillRect(x,y,38,38);ctx.fillStyle='#19262d';ctx.font='20px Be,Arial';ctx.fillText(n,x+52,y+16);ctx.font='17px Be,Arial';ctx.fillText((comparing?BASE:state.colors)[k].toUpperCase(),x+52,y+40)});ctx.font='17px Be,Arial';ctx.fillStyle='#59686f';ctx.fillText('Phối màu tham khảo · Mô hình dựng từ ảnh · Màu thực tế cần đối chiếu mẫu thi công.',55,1290);download(c.toDataURL('image/png'),'REVOX-Bestune-Xiaoma-ban-phoi.png');toast('Đã tạo ảnh bản phối kèm bảng màu.')};
try{createModel();applyColors()}catch(e){console.error(e);$('#loading').textContent='Trình duyệt chưa chạy được 3D. Bạn vẫn xem được 7 ảnh tham chiếu.';$('#export').disabled=true;toast('Cần trình duyệt hỗ trợ WebGL để phối màu 3D.')}
updateUI();
