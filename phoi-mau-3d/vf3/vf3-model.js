// Reference-only VF3 cabin. Proportions are inferred from supplied artwork, not OEM CAD.
function buildVF3(){
 const viewport=$('#viewport');renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;viewport.append(renderer.domElement);
 scene=new THREE.Scene();scene.background=new THREE.Color('#e4e8e7');camera=new THREE.PerspectiveCamera(40,1,.03,60);
 scene.add(new THREE.HemisphereLight(0xffffff,0x909794,2.5));const key=new THREE.DirectionalLight(0xfff5e7,3.0);key.position.set(-3,6,4);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4});key.shadow.normalBias=.015;key.shadow.bias=-.0002;key.shadow.radius=3;scene.add(key);const fill=new THREE.DirectionalLight(0xe8f2ff,1.5);fill.position.set(4,3,-3);scene.add(fill);
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(100,100),new THREE.ShadowMaterial({opacity:.14}));ground.rotation.x=-Math.PI/2;ground.position.y=-.06;ground.receiveShadow=true;scene.add(ground);model=new THREE.Group();scene.add(model);
 PARTS.forEach(([id])=>mats[id]=new THREE.MeshStandardMaterial({color:state.colors[id],roughness:['seat','insert'].includes(id)?.93:.66}));
 const black=material('#171d20',.95),silver=new THREE.MeshStandardMaterial({color:'#bac0c4',roughness:.26,metalness:.8}),dark=material('#30373c',.8),glass=material('#0c1421',.22);
 function rounded(w,h,d,r){r=Math.min(r,w/2,h/2,d/2);const g=new THREE.BoxGeometry(w,h,d,12,12,12),p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),cx=Math.max(-w/2+r,Math.min(w/2-r,x)),cy=Math.max(-h/2+r,Math.min(h/2-r,y)),cz=Math.max(-d/2+r,Math.min(d/2-r,z)),v=new THREE.Vector3(x-cx,y-cy,z-cz).normalize();p.setXYZ(i,cx+v.x*r,cy+v.y*r,cz+v.z*r);n.setXYZ(i,v.x,v.y,v.z)}return g}
 function mesh(geo,mat,x,y,z,id,parent=model){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;if(id){m.userData.part=id;pickables.push(m)}parent.add(m);return m}
 function box(w,h,d,x,y,z,mat,id,r=.035,parent=model){return mesh(rounded(w,h,d,r),mat,x,y,z,id,parent)}
 function cyl(r,h,x,y,z,mat,id,parent=model){const m=mesh(new THREE.CylinderGeometry(r,r,h,48),mat,x,y,z,id,parent);m.rotation.x=Math.PI/2;return m}
 function line(pts,mat,r=.004,parent=model){return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),32,r,8,false),mat,0,0,0,null,parent)}
 const components=[];function component(name,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);g.userData.origin=g.position.clone();g.name=name;model.add(g);components.push(g);return g}
 box(1.85,.10,2.75,0,.02,.45,black,null,.035);
 for(const x of [-.87,.87])box(.09,.13,2.65,x,.12,.46,mats.dash,'dash',.025);
 const dash=component('dashboard',0,0,0);
 box(1.75,.29,.40,0,1.06,-.75,mats.dash,'dash',.07,dash);
 box(1.74,.065,.40,0,1.22,-.81,mats.dash,'dash',.025,dash);
 box(1.52,.035,.05,0,1.258,-.94,black,null,.009,dash);
 box(1.63,.035,.10,0,1.07,-.51,mats.accent,'accent',.013,dash);
 box(1.55,.13,.09,0,.97,-.57,mats.dash,'dash',.028,dash);
 box(.68,.092,.055,.02,.986,-.49,black,null,.018,dash);
 for(let i=0;i<3;i++)box(.63,.009,.012,.02,.965+i*.025,-.451,dark,null,.003,dash);
 for(let i=0;i<6;i++)box(.008,.074,.014,-.25+i*.11,.99,-.442,dark,null,.003,dash);
 line([[-.38,1.035,-.445],[-.31,.925,-.445],[.31,.925,-.445],[.40,1.035,-.445]],mats.accent,.013,dash);
 for(const x of [-.78,.78]){box(.13,.30,.14,x,1.13,-.57,mats.accent,'accent',.045,dash);box(.087,.245,.03,x,1.13,-.484,black,null,.024,dash);for(let j=0;j<3;j++)box(.009,.22,.018,x-.025+j*.025,1.13,-.46,dark,null,.004,dash);cyl(.018,.018,x,1.12,-.449,silver,null,dash)}
 box(.35,.036,.037,0,.87,-.48,black,null,.008,dash);
 for(let x of [-.10,0,.10])box(.018,.012,.008,x,.87,-.456,x===0?material('#c91a2a'):silver,null,.003,dash);
 box(.46,.11,.10,0,.76,-.55,mats.dash,'dash',.025,dash);
 for(let i=0;i<3;i++){const x=-.14+i*.14;cyl(.046,.035,x,.77,-.484,silver,null,dash);cyl(.035,.04,x,.77,-.472,black,null,dash);line([[x,.78,-.449],[x,.795,-.449]],silver,.002,dash)}
 box(.63,.20,.025,.48,.77,-.557,mats.dash,'dash',.025,dash);box(.10,.018,.02,.48,.81,-.536,black,null,.006,dash);
 // Freestanding central screen with the owner's supplied REVOX display artwork.
 box(.46,.29,.04,0,1.28,-.48,black,null,.018,dash);
 const display=mesh(new THREE.PlaneGeometry(.424,.253),glass,0,1.28,-.456,null,dash);
 const url=typeof ASSETS==='undefined'?'assets/screen-revox.png':ASSETS['assets/screen-revox.png'];new THREE.TextureLoader().load(url,t=>{t.colorSpace=THREE.SRGBColorSpace;display.material=new THREE.MeshBasicMaterial({map:t});renderNow()});
 const steering=new THREE.Group();steering.position.set(-.47,1.02,-.26);steering.rotation.x=-.15;dash.add(steering);cyl(.075,.25,0,-.06,-.17,mats.dash,'dash',steering);
 const pts=[];for(let i=0;i<=100;i++){let a=i/100*Math.PI*2;pts.push(new THREE.Vector3(.255*Math.cos(a),Math.max(-.225,.255*Math.sin(a)),0))}const ring=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),100,.023,16,true),mats.wheel,0,0,0,'wheel',steering);
 box(.40,.085,.055,0,-.015,.005,mats.wheel,'wheel',.022,steering);box(.19,.145,.06,0,.005,.05,mats.wheel,'wheel',.025,steering);
 line([[-.028,.036,.087],[0,-.007,.087],[.029,.036,.087]],silver,.004,steering);
 line([[-.16,-.065,.012],[-.13,-.16,.01],[0,-.20,.01],[.13,-.16,.01],[.16,-.065,.012]],mats.accent,.012,steering);
 for(const x of [-.15,.15]){box(.075,.047,.014,x,-.01,.042,black,null,.01,steering);for(let j=0;j<3;j++)box(.009,.005,.003,x-.022+j*.022,-.008,.052,silver,null,.001,steering)}
 const doors=[];
 for(const side of [-1,1]){const g=component(side<0?'left-door':'right-door',side*.88,0,0);doors.push(g);box(.11,.68,1.60,0,.72,-.05,mats.doors,'doors',.055,g);box(.14,.14,1.68,0,1.10,-.08,mats.dash,'dash',.04,g);box(.038,.22,.62,-side*.068,.91,-.38,mats.accent,'accent',.022,g);box(.12,.10,.69,-side*.09,.66,.0,mats.doors,'doors',.028,g);box(.03,.055,.20,-side*.08,.96,.12,black,null,.01,g);box(.025,.018,.14,-side*.101,.96,.12,silver,null,.008,g);box(.12,.12,.73,-side*.07,.45,.10,black,null,.03,g);for(let i=0;i<4;i++)box(.04,.01,.025,-side*.13,.723,-.16+i*.038,black,null,.003,g);box(.025,.24,.25,-side*.065,.46,-.64,black,null,.025,g)}
 // Center tunnel, forward storage recess and cup holders.
 box(.28,.31,.37,0,.45,-.37,mats.dash,'dash',.034);box(.19,.17,.025,0,.46,-.164,black,null,.015);box(.22,.17,1.12,0,.20,.42,mats.dash,'dash',.034);
 for(const z of [.35,.68]){const c=cyl(.075,.03,0,.296,z,black);c.rotation.x=0}
 const dial=cyl(.050,.035,0,.314,.0,silver);dial.rotation.x=0;const dialtop=cyl(.041,.038,0,.325,.0,black);dialtop.rotation.x=0;
 box(.09,.12,.04,-.46,.23,-.57,black,null,.012).rotation.x=-.28;box(.055,.14,.04,-.28,.23,-.57,black,null,.01).rotation.x=-.28;
 seatGroup=new THREE.Group();model.add(seatGroup);
 const chairs=[];
 function chair(x,z){const g=new THREE.Group();g.position.set(x,0,z);seatGroup.add(g);chairs.push(g);box(.63,.13,.69,0,.31,0,mats.seat,'seat',.05,g);box(.61,.12,.62,0,.42,-.04,mats.seat,'seat',.05,g);box(.40,.035,.51,0,.493,-.05,mats.insert,'insert',.015,g);box(.045,.007,.50,0,.514,-.05,mats.accent,'accent',.003,g);
  const back=new THREE.Group();back.position.set(0,.44,.29);back.rotation.x=.13;g.add(back);box(.58,.69,.15,0,.35,0,mats.seat,'seat',.065,back);box(.37,.52,.026,0,.35,-.087,mats.insert,'insert',.012,back);box(.045,.51,.008,0,.35,-.107,mats.accent,'accent',.003,back);box(.34,.27,.16,0,.81,.015,mats.seat,'seat',.06,back);
  for(const sign of [-1,1]){line([[sign*.22,.10,-.084],[sign*.24,.37,-.084],[sign*.20,.62,-.084]],mats.accent,.0018,back);line([[sign*.15,.72,-.075],[sign*.14,.90,-.065]],mats.accent,.0018,back)}
  box(.05,.09,.06,x<0?.33:-.33,.46,.15,black,null,.01,g);box(.04,.012,.045,x<0?.33:-.33,.509,.15,material('#c91a2a'),null,.003,g);
 }
 chair(-.45,.33);chair(.45,.33);
 const rear=component('rear-seat',0,0,1.29);box(1.48,.15,.50,0,.40,0,mats.seat,'seat',.06,rear);box(1.43,.64,.15,0,.76,.22,mats.seat,'seat',.06,rear);
 for(const x of [-.42,.42]){box(.46,.026,.40,x,.489,-.015,mats.insert,'insert',.012,rear);box(.46,.43,.028,x,.76,.129,mats.insert,'insert',.012,rear);box(.045,.008,.39,x,.507,-.015,mats.accent,'accent',.003,rear);box(.045,.42,.009,x,.76,.108,mats.accent,'accent',.003,rear);box(.31,.23,.15,x,1.17,.21,mats.seat,'seat',.05,rear)}
 const target=new THREE.Vector3(0,.68,.25);let theta=1.02,phi=.77,radius=4.7;
 const views={overview:[1.02,.77,4.7,[0,.68,.25]],front:[0,1.38,1.93,[0,1.04,-.73]],driver:[-.67,1.10,2.3,[-.25,1,-.55]],seats:[2.30,.84,3.7,[0,.65,.6]],rear:[2.85,1.02,2.3,[0,.76,1.28]],top:[.01,.12,4.6,[0,.30,.4]],exploded:[.78,.92,5.9,[0,.82,.5]]};
 renderNow=()=>renderer.render(scene,camera);
 function updateCamera(){const r=radius*Math.max(1,1/Math.max(.5,camera.aspect));camera.position.set(target.x+r*Math.sin(phi)*Math.sin(theta),target.y+r*Math.cos(phi),target.z+r*Math.sin(phi)*Math.cos(theta));camera.lookAt(target);renderNow()}
 function resize(){const rect=viewport.getBoundingClientRect();renderer.setSize(rect.width,rect.height);camera.aspect=rect.width/rect.height;camera.updateProjectionMatrix();updateCamera()}new ResizeObserver(resize).observe(viewport);
 window.chooseView=name=>{const v=views[name];if(!v)return;[theta,phi,radius]=v;target.set(...v[3]);seatGroup.visible=!['front','driver'].includes(name);rear.visible=!['front','driver'].includes(name);components.forEach(g=>g.position.copy(g.userData.origin));chairs.forEach((g,i)=>g.position.set(i? .45:-.45,0,.33));if(name==='exploded'){doors[0].position.x=-1.42;doors[1].position.x=1.42;dash.position.y=.5;dash.position.z=-.15;rear.position.z=1.70;chairs.forEach((g,i)=>g.position.set(i?.55:-.55,.20,.5))}document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===name));updateCamera()};
 let drag;const raycaster=new THREE.Raycaster();viewport.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY};viewport.setPointerCapture(e.pointerId)});viewport.addEventListener('pointermove',e=>{if(!drag)return;theta-=(e.clientX-drag.x)*.006;phi=Math.max(.10,Math.min(1.5,phi+(e.clientY-drag.y)*.005));drag.x=e.clientX;drag.y=e.clientY;updateCamera()});viewport.addEventListener('pointerup',e=>{if(drag&&Math.hypot(e.clientX-drag.ox,e.clientY-drag.oy)<5){const r=viewport.getBoundingClientRect();raycaster.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);const hit=raycaster.intersectObjects(model.children,true).find(h=>{let m=h.object;while(m){if(!m.visible)return false;m=m.parent}return true});if(hit?.object.userData.part){state.part=hit.object.userData.part;updateUI()}}drag=null});viewport.addEventListener('pointercancel',()=>drag=null);viewport.addEventListener('wheel',e=>{e.preventDefault();radius=Math.max(1.2,Math.min(7,radius+e.deltaY*.003));updateCamera()},{passive:false});viewport.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','='].includes(e.key)){e.preventDefault();if(e.key==='ArrowLeft')theta+=.1;if(e.key==='ArrowRight')theta-=.1;if(e.key==='ArrowUp')phi=Math.max(.1,phi-.08);if(e.key==='ArrowDown')phi=Math.min(1.5,phi+.08);if(e.key==='+'||e.key==='=')radius=Math.max(1.2,radius-.15);if(e.key==='-')radius=Math.min(7,radius+.15);updateCamera()}});
 resize();$('#loading').hidden=true;
}
