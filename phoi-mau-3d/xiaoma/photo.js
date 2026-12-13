// Supplied photos have been cleaned of people and promotional overlays; originals are archived separately.
const photoCanvas=document.createElement('canvas');photoCanvas.id='photoCanvas';photoCanvas.setAttribute('aria-label','Bản phối màu trên ảnh nội thất');photoCanvas.tabIndex=0;
$('#photo').insertBefore(photoCanvas,$('#reference'));$('#reference').hidden=true;
const photoControls=document.createElement('div');photoControls.className='photo-controls';photoControls.innerHTML='<span>ẢNH NỘI THẤT</span><button id="photoCompare" aria-pressed="false">Trước phối màu</button>';
$('#photo').append(photoControls);
const cache=new Map();let photoIndex=2,photoToken=0;
const maskKeys=['dash','doors','accent','seat','insert','wheel'];const maskRGB=[[255,0,0],[0,255,0],[0,0,255],[255,0,255],[0,255,255],[255,255,0]];
const linear=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)};
const srgb=v=>Math.round(255*(v<=.0031308?12.92*v:1.055*Math.pow(Math.max(0,v),1/2.4)-.055));
function imgLoad(src){return new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=src})}
async function photoData(index){
 if(cache.has(index))return cache.get(index);
 const original=await imgLoad(`assets/reference-${index}.png`),c=document.createElement('canvas');c.width=original.naturalWidth;c.height=original.naturalHeight;let cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(original,0,0);const base=cx.getImageData(0,0,c.width,c.height);let classes=new Uint8Array(c.width*c.height),mean=new Array(6).fill(0),counts=new Array(6).fill(0),hasMask=true;
 try{const mask=await imgLoad(`assets/mask-${index}.png`);cx.drawImage(mask,0,0,c.width,c.height);const md=cx.getImageData(0,0,c.width,c.height).data;
 for(let j=0;j<classes.length;j++){const o=j*4,r=md[o],g=md[o+1],b=md[o+2];if(Math.max(r,g,b)<150)continue;let best=-1,min=1e9;maskRGB.forEach((rgb,k)=>{const d=(r-rgb[0])**2+(g-rgb[1])**2+(b-rgb[2])**2;if(d<min){min=d;best=k}});if(min<18000)classes[j]=best+1;}
 // Remove a thin edge to keep original outlines; segmentation is illustrative, not measured.
 const raw=classes.slice();for(let y=1;y<c.height-1;y++)for(let x=1;x<c.width-1;x++){let j=y*c.width+x,v=raw[j];if(v&&(raw[j-1]!==v||raw[j+1]!==v||raw[j-c.width]!==v||raw[j+c.width]!==v))classes[j]=0;}
 for(let j=0;j<classes.length;j++)if(classes[j]){let o=j*4,k=classes[j]-1;mean[k]+=.2126*linear(base.data[o])+.7152*linear(base.data[o+1])+.0722*linear(base.data[o+2]);counts[k]++;}mean=mean.map((v,i)=>Math.max(.02,v/(counts[i]||1)));
 }catch(e){hasMask=false;}
 const result={original,base,classes,mean,hasMask};cache.set(index,result);return result;
}
function paintPhoto(d,canvas,width=d.base.width){
 const{base,classes,mean}=d;canvas.width=width;canvas.height=Math.round(width*base.height/base.width);const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(d.original,0,0,canvas.width,canvas.height);const result=ctx.getImageData(0,0,canvas.width,canvas.height);
 if(!comparing&&state.preset!=='Nguyên bản'&&d.hasMask){
 const colors=maskKeys.map(k=>{const h=state.colors[k];return [1,3,5].map(p=>linear(parseInt(h.slice(p,p+2),16)))});
 for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){const src=Math.min(base.height-1,Math.floor(y*base.height/canvas.height))*base.width+Math.min(base.width-1,Math.floor(x*base.width/canvas.width)),k=classes[src]-1;if(k<0)continue;const o=(y*canvas.width+x)*4,lum=.2126*linear(result.data[o])+.7152*linear(result.data[o+1])+.0722*linear(result.data[o+2]);const lighting=Math.pow(lum/mean[k],.9);for(let p=0;p<3;p++){const value=colors[k][p]*lighting,highlight=Math.max(0,lum-mean[k]*1.8)*.18;result.data[o+p]=Math.min(255,Math.max(0,srgb(Math.min(1,value+highlight))));}}
 }
 ctx.putImageData(result,0,0);
}
let thumbToken=0,thumbTimer;
const syncStatus=document.createElement('p');syncStatus.id='syncStatus';syncStatus.setAttribute('role','status');$('#photoBar').after(syncStatus);
async function renderThumbnails(){
 const token=++thumbToken;syncStatus.textContent='Đang đồng bộ màu cho 7 góc…';let loaded=0;
 for(let i=1;i<=7;i++){
  try{const d=await photoData(i);if(token!==thumbToken)return;const c=document.createElement('canvas');paintPhoto(d,c,260);const img=document.querySelectorAll('#photoBar img')[i-1];img.src=c.toDataURL('image/png');img.dataset.palette=JSON.stringify(state.colors);loaded++;}catch(e){}
 }
 if(token===thumbToken)syncStatus.textContent=(loaded===7?'Đã đồng bộ 7 góc':'Đã tải '+loaded+'/7 góc')+' · '+(comparing||state.preset==='Nguyên bản'?'Trước phối màu':state.preset);
}
async function renderPhoto(){
 if(!photoMode)return;const token=++photoToken;$('#photocaption').textContent='Đang tải góc ảnh…';let d;
 try{d=await photoData(photoIndex)}catch(e){$('#photocaption').textContent='Không tải được ảnh. Bạn chọn lại góc ảnh nhé.';return}
 if(token!==photoToken)return;paintPhoto(d,photoCanvas);$('#photocaption').textContent=captions[photoIndex-1]+' · '+(comparing||state.preset==='Nguyên bản'?'Trước phối màu':d.hasMask?'Bản phối màu tham khảo · '+state.preset:'Ảnh gốc — chưa có vùng phối màu');
 $('#photoCompare').textContent=comparing?'Trở lại bản phối':'Trước phối màu';$('#photoCompare').setAttribute('aria-pressed',comparing);
}
const apply3D=applyColors;applyColors=function(){apply3D();renderPhoto();clearTimeout(thumbTimer);thumbToken++;if(photoMode)thumbTimer=setTimeout(renderThumbnails,120)};
$('#photoCompare').onclick=()=>{comparing=!comparing;applyColors();updateUI()};
document.querySelectorAll('#photoBar button').forEach((b,i)=>{b.onclick=()=>{photoIndex=i+1;document.querySelectorAll('#photoBar button').forEach(x=>x.classList.toggle('active',x===b));renderPhoto()};b.classList.toggle('active',i===1)});
photoCanvas.addEventListener('click',e=>{const d=cache.get(photoIndex);if(!d?.hasMask)return;const r=photoCanvas.getBoundingClientRect();const scale=Math.min(r.width/d.base.width,r.height/d.base.height),x=Math.floor((e.clientX-r.left-(r.width-d.base.width*scale)/2)/scale),y=Math.floor((e.clientY-r.top-(r.height-d.base.height*scale)/2)/scale);if(x<0||y<0||x>=d.base.width||y>=d.base.height)return;const k=d.classes[y*d.base.width+x];if(k){state.part=maskKeys[k-1];updateUI();toast('Đang chọn: '+PARTS.find(p=>p[0]===state.part)[1])}});
const oldMode=mode;mode=function(photo){oldMode(photo);$('#export').disabled=false;$('#export').title='';$('#stage').classList.toggle('real-photo',photo);syncStatus.hidden=!photo;clearTimeout(thumbTimer);thumbToken++;if(photo){renderThumbnails();$('#viewnote').textContent='Phối màu trực tiếp trên ảnh xe. Vùng màu được tách tự động nên mép nhỏ có thể cần chỉnh thêm. Đây là minh họa màu, không xác nhận khả năng thi công trên từng vật liệu.';renderPhoto()}};
$('#mode3d').onclick=()=>mode(false);$('#modephoto').onclick=()=>mode(true);
const export3D=$('#export').onclick;
$('#export').onclick=async()=>{if(!photoMode)return export3D();await renderPhoto();const c=document.createElement('canvas');c.width=1600;const h=Math.round(1600*photoCanvas.height/photoCanvas.width);c.height=h+255;const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#19262d';ctx.font='600 30px Be,Arial';ctx.fillText('REVOX / BESTUNE XIAOMA',35,50);ctx.font='20px Be,Arial';ctx.fillText(comparing?'Trước phối màu':state.preset,35,85);ctx.drawImage(photoCanvas,0,110,1600,h);if(!comparing && state.preset!=='Nguyên bản') PARTS.forEach(([k,n],i)=>{let x=35+i*260,y=h+140;ctx.fillStyle=state.colors[k];ctx.fillRect(x,y,24,24);ctx.fillStyle='#19262d';ctx.font='14px Be,Arial';ctx.fillText(n,x+33,y+11);ctx.fillText(state.colors[k].toUpperCase(),x+33,y+34)});if(comparing || state.preset==='Nguyên bản'){ctx.fillStyle='#19262d';ctx.font='20px Be,Arial';ctx.fillText('Ảnh trước phối màu — chưa áp dụng bảng màu tùy chỉnh.',35,h+160);}ctx.fillStyle='#657178';ctx.font='15px Be,Arial';ctx.fillText('Minh họa phối màu trên ảnh gốc · Màu thực tế cần đối chiếu mẫu thi công.',35,c.height-20);download(c.toDataURL('image/png'),`REVOX-Xiaoma-goc-${photoIndex}-ban-phoi.png`);toast('Đã tạo ảnh bản phối từ ảnh xe.')};
// Keep the 3D view first and load the photo assets only on demand.
const available3D=!!renderer && $('#loading').hidden;
$('#mode3d').disabled=!available3D;
if(!available3D)$('#mode3d').title='Thiết bị chưa hỗ trợ WebGL. Có thể phối màu trên ảnh.';
mode(!available3D);
