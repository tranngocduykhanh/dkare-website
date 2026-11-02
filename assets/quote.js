(() => {
  'use strict';
  const base=new URL('../',document.currentScript.src);
  const href=path=>new URL(path,base).href;
  const key='revox-quote-cart-v1';
  const escape=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  let catalog=[];
  const read=()=>{try{const value=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(value)?value.slice(0,30):[];}catch{return [];}};
  function write(items){try{localStorage.setItem(key,JSON.stringify(items));updateCount();return true;}catch{return false;}}
  function updateCount(){const total=read().reduce((sum,x)=>sum+(Number.isSafeInteger(x.quantity)&&x.quantity>0?x.quantity:0),0);document.querySelectorAll('.dk-quote-count').forEach(node=>{node.textContent=String(total);node.parentElement.setAttribute('aria-label','Danh sách báo giá, '+total+' sản phẩm');});}
  function add(product,variant='',color='',size='',quantity=1){
    if(!product.quote_available)return false;
    if(!Number.isSafeInteger(quantity)||quantity<1||quantity>999)return false;
    const items=read(),found=items.find(x=>x.product_id===product.id&&x.variant===variant&&x.color===color&&x.size===size);
    if(found){if((Number(found.quantity)||0)+quantity>999)return false;found.quantity=(Number(found.quantity)||0)+quantity;}
    else if(items.length<30)items.push({product_id:product.id,variant,color,size,quantity});
    else return false;
    return write(items);
  }
  function addButton(parent,product,variant=''){
    if(!product.quote_available || !parent || parent.querySelector('.dk-quote-add'))return;
    const wrap=document.createElement('div'),button=document.createElement('button'),notice=document.createElement('p');
    button.type='button';button.className='dk-quote-add';button.textContent='Thêm vào danh sách báo giá';
    notice.className='dk-quote-notice';notice.setAttribute('role','status');notice.hidden=true;
    button.addEventListener('click',()=>{
      notice.hidden=false;
      if(add(product,variant)){notice.replaceChildren(document.createTextNode('Đã thêm. '));const link=document.createElement('a');link.href=href('bao-gia.html');link.textContent='Xem danh sách báo giá';notice.append(link);}
      else notice.textContent='Chưa lưu được danh sách. Vui lòng kiểm tra quyền lưu của trình duyệt hoặc gọi REVOX.';
    });
    wrap.append(button,notice);parent.append(wrap);
  }
  function vplSelector(parent,product){
    if(!parent||!product.price_info||parent.querySelector('.vpl-buy'))return;
    const root=document.createElement('section');root.className='vpl-buy';root.setAttribute('aria-label','Chọn sản phẩm VPL');
    const preview=new Map([...document.querySelectorAll('#bang-mau-vpl .vpl-color')].map(figure=>[figure.querySelector('strong')?.textContent.trim(),figure.querySelector('i')?.style.getPropertyValue('--color').trim()]));
    const colors=product.colors.map(c=>{const hex=preview.get(c.code);return {...c,preview:/^#[0-9a-f]{6}$/i.test(hex||'')?hex:'#dddddd'};});
    const chips=list=>list.map(c=>`<button class="vpl-option vpl-color-option" type="button" data-color="${escape(c.code)}" aria-pressed="false"><span class="vpl-color-dot" style="background:${c.preview}" aria-hidden="true"></span><span>${escape(c.name)} <small>${escape(c.code)}</small></span></button>`).join('');
    const first=colors.slice(0,12),more=colors.slice(12),packages=product.price_info.packages;
    root.innerHTML=`<div class="vpl-buy-price" aria-live="polite"></div><p class="vpl-price-note">Giá tạm tính · REVOX sẽ xác nhận giá và vận chuyển khi báo giá.</p><div class="vpl-choice"><div class="vpl-choice-label">Màu sắc <span class="vpl-selected-color">Chưa chọn</span></div><div class="vpl-options">${chips(first)}</div>${more.length?`<details class="vpl-more-colors"><summary>Xem thêm ${more.length} màu</summary><div class="vpl-options">${chips(more)}</div></details>`:''}<p class="vpl-color-caption">Màu hiển thị chỉ để tham khảo.</p></div><div class="vpl-choice"><div class="vpl-choice-label">Quy cách</div><div class="vpl-options">${packages.map((p,i)=>`<button class="vpl-option vpl-size-option" type="button" data-size="${escape(p.size)}" aria-pressed="${i===0}">${escape(p.size)}</button>`).join('')}</div></div><div class="vpl-choice vpl-quantity-row"><label for="vpl-quantity">Số lượng</label><div class="vpl-quantity"><button type="button" data-step="-1" aria-label="Giảm số lượng">−</button><input id="vpl-quantity" type="number" min="1" max="999" step="1" inputmode="numeric" value="1"><button type="button" data-step="1" aria-label="Tăng số lượng">+</button></div></div><button type="button" class="dk-quote-add vpl-add">Thêm vào danh sách báo giá</button><p class="dk-quote-notice" role="status" aria-live="polite" hidden></p>`;
    parent.querySelector('.actions')?.before(root);
    let selectedColor='',selectedSize=packages[0]?.size||'';
    const price=root.querySelector('.vpl-buy-price'),quantity=root.querySelector('#vpl-quantity'),notice=root.querySelector('.dk-quote-notice');
    function updatePrice(){const pack=packages.find(p=>p.size===selectedSize);price.textContent=pack?`${pack.price_vnd.toLocaleString('vi-VN')} đ / ${pack.size}`:'Liên hệ báo giá';}
    root.addEventListener('click',event=>{
      const color=event.target.closest('[data-color]'),size=event.target.closest('[data-size]'),step=event.target.closest('[data-step]');
      if(color){selectedColor=color.dataset.color;root.querySelectorAll('[data-color]').forEach(b=>b.setAttribute('aria-pressed',String(b===color)));const found=colors.find(c=>c.code===selectedColor);root.querySelector('.vpl-selected-color').textContent=found.name+' · '+found.code;notice.hidden=true;}
      if(size){selectedSize=size.dataset.size;root.querySelectorAll('[data-size]').forEach(b=>b.setAttribute('aria-pressed',String(b===size)));updatePrice();}
      if(step)quantity.value=String(Math.max(1,Math.min(999,(Number(quantity.value)||1)+Number(step.dataset.step))));
    });
    root.querySelector('.vpl-add').addEventListener('click',()=>{
      notice.hidden=false;
      if(!selectedColor){notice.textContent='Vui lòng chọn màu sơn trước khi thêm.';root.querySelector('[data-color]')?.focus();return;}
      const count=Number(quantity.value);
      if(!Number.isSafeInteger(count)||count<1||count>999){notice.textContent='Vui lòng nhập số lượng từ 1 đến 999.';quantity.focus();return;}
      if(add(product,'',selectedColor,selectedSize,count)){notice.replaceChildren(document.createTextNode('Đã thêm '+selectedColor+' · '+selectedSize+' · '+count+' lon. '));const link=document.createElement('a');link.href=href('bao-gia.html');link.textContent='Xem danh sách báo giá';notice.append(link);}
      else notice.textContent='Chưa thêm được. Vui lòng kiểm tra số lượng trong danh sách hoặc liên hệ REVOX.';
    });
    updatePrice();
  }
  function productSelector(parent,product,variant=''){
    if(!parent||parent.querySelector('.product-buy'))return;
    const root=document.createElement('section');root.className='vpl-buy product-buy';root.setAttribute('aria-label','Chọn sản phẩm');
    const packages=product.price_info?.packages||[];
    const variants=product.variants||[];
    const currentVariant=variants.find(v=>v.id===variant);
    const variantButtons=list=>list.map(v=>`<button type="button" class="vpl-option product-variant-option" data-variant="${escape(v.id)}" aria-pressed="${v.id===variant}">${escape(v.name)}</button>`).join('');
    const variantControls=variants.length?`<div class="vpl-choice"><div class="vpl-choice-label">Màu và quy cách <span class="vpl-selected-color">${escape(currentVariant?.name||'Chưa chọn')}</span></div><div class="vpl-options">${variantButtons(variants.slice(0,10))}</div>${variants.length>10?`<details class="vpl-more-colors" ${variants.findIndex(v=>v.id===variant)>=10?'open':''}><summary>Xem thêm ${variants.length-10} lựa chọn</summary><div class="vpl-options">${variantButtons(variants.slice(10))}</div></details>`:''}</div>`:'';
    const sizeControls=packages.length?`<div class="vpl-choice"><div class="vpl-choice-label">Quy cách</div><div class="vpl-options">${packages.map((p,i)=>`<button class="vpl-option vpl-size-option" type="button" data-size="${escape(p.size)}" aria-pressed="${i===0}">${escape(p.size)}</button>`).join('')}</div></div>`:(!variants.length?'<p class="product-size-pending">Quy cách: Liên hệ để xác nhận.</p>':'');
    const ready=product.quote_available;
    root.innerHTML=`<div class="vpl-buy-price" aria-live="polite"></div><p class="vpl-price-note">${product.price_info?`Đơn giá tạm tính: ${product.price_info.unit_price_vnd_per_kg.toLocaleString('vi-VN')} đ/kg · REVOX sẽ xác nhận giá và vận chuyển khi báo giá.`:'Liên hệ REVOX để xác nhận giá và thông tin sản phẩm.'}</p>${ready?`${variantControls}${sizeControls}<div class="vpl-choice vpl-quantity-row"><label for="product-quantity">Số lượng</label><div class="vpl-quantity"><button type="button" data-step="-1" aria-label="Giảm số lượng">−</button><input id="product-quantity" type="number" min="1" max="999" step="1" inputmode="numeric" value="1"><button type="button" data-step="1" aria-label="Tăng số lượng">+</button></div></div><button type="button" class="dk-quote-add product-add">Thêm vào danh sách báo giá</button><p class="dk-quote-notice" role="status" aria-live="polite" hidden></p>`:'<p class="product-pending">Thông tin sản phẩm đang được xác nhận. Vui lòng liên hệ REVOX để được tư vấn.</p>'}`;
    const actions=parent.querySelector('.actions');if(actions)actions.before(root);else parent.append(root);
    parent.querySelectorAll('.price,.price-note').forEach(el=>{el.hidden=true;});
    if(product.price_info)parent.querySelectorAll('p').forEach(el=>{if(!root.contains(el)&&el.textContent.trim().startsWith('Giá tạm tính:'))el.hidden=true;});
    let selectedSize=packages[0]?.size||'';
    const price=root.querySelector('.vpl-buy-price');
    function updatePrice(){const pack=packages.find(p=>p.size===selectedSize);price.textContent=pack?`${pack.price_vnd.toLocaleString('vi-VN')} đ / ${pack.size}`:'Liên hệ báo giá';}
    updatePrice();
    if(!ready)return;
    const quantity=root.querySelector('#product-quantity'),notice=root.querySelector('.dk-quote-notice');
    root.addEventListener('click',event=>{
      const size=event.target.closest('[data-size]'),step=event.target.closest('[data-step]'),choice=event.target.closest('[data-variant]');
      if(size){selectedSize=size.dataset.size;root.querySelectorAll('[data-size]').forEach(b=>b.setAttribute('aria-pressed',String(b===size)));updatePrice();}
      if(step)quantity.value=String(Math.max(1,Math.min(999,(Number(quantity.value)||1)+Number(step.dataset.step))));
      if(choice&&choice.dataset.variant!==variant)location.href=href(choice.dataset.variant);
    });
    root.querySelector('.product-add').addEventListener('click',()=>{
      notice.hidden=false;
      if(variants.length&&!variant){notice.textContent='Vui lòng chọn màu và quy cách trước khi thêm.';root.querySelector('[data-variant]')?.focus();return;}
      const count=Number(quantity.value);
      if(!Number.isSafeInteger(count)||count<1||count>999){notice.textContent='Vui lòng nhập số lượng từ 1 đến 999.';quantity.focus();return;}
      if(add(product,variant,'',selectedSize,count)){notice.replaceChildren(document.createTextNode('Đã thêm '+count+' sản phẩm. '));const link=document.createElement('a');link.href=href('bao-gia.html');link.textContent='Xem danh sách báo giá';notice.append(link);}
      else notice.textContent='Chưa thêm được. Vui lòng kiểm tra số lượng trong danh sách hoặc liên hệ REVOX.';
    });
  }
  function setupProductButtons(){
    function price(parent,product){if(!parent||!product.price_info||parent.querySelector('[data-quote-price]'))return;const node=document.createElement('p');node.className='dk-quote-price';node.dataset.quotePrice='';node.textContent='Giá tạm tính: '+product.price_info.unit_price_vnd_per_kg.toLocaleString('vi-VN')+' đ/kg';parent.append(node);}
    document.querySelectorAll('[data-product]').forEach(card=>{const product=catalog.find(p=>p.id===card.dataset.product);if(product){price(card,product);addButton(card,product);}});
    const relative=decodeURIComponent(location.pathname).slice(decodeURIComponent(base.pathname).length);
    const product=catalog.find(p=>p.path===relative||p.variants.some(v=>v.id===relative));
    if(product){const variant=product.variants.find(v=>v.id===relative)?.id||'';if(product.code==='VPL'&&product.quote_available)vplSelector(document.querySelector('.product-info'),product);else productSelector(document.querySelector('.product-info'),product,variant);}
    if(product?.code==='VPL'&&product.quote_available){
      const section=document.getElementById('bang-mau-vpl'),status=document.createElement('p');status.className='dk-quote-notice';status.setAttribute('role','status');status.hidden=true;
      section?.querySelector('h2')?.after(status);
      section?.querySelectorAll('.vpl-color').forEach(figure=>{const code=figure.querySelector('strong')?.textContent.trim(),color=product.colors.find(c=>c.code===code);if(!color)return;
        const button=document.createElement('button');button.type='button';button.className='dk-color-choose';button.textContent='Chọn màu';button.setAttribute('aria-label','Thêm '+color.code+' '+color.name+' vào danh sách báo giá');
        button.addEventListener('click',()=>{status.hidden=false;if(add(product,'',color.code)){status.replaceChildren(document.createTextNode('Đã thêm '+color.code+'. '));const link=document.createElement('a');link.href=href('bao-gia.html');link.textContent='Xem danh sách báo giá';status.append(link);}else status.textContent='Chưa lưu được danh sách. Vui lòng thử lại hoặc liên hệ REVOX.';});figure.append(button);
      });
    }
  }
  function page(){
    const root=document.getElementById('quote-page');if(!root)return;
    const list=document.getElementById('quote-items'),empty=document.getElementById('quote-empty'),total=document.getElementById('quote-total'),clear=document.getElementById('quote-clear'),feedback=document.getElementById('quote-feedback'),form=document.getElementById('quote-form'),submit=document.getElementById('quote-submit');
    const summary=document.createElement('div');summary.className='quote-price-summary';summary.setAttribute('aria-live','polite');list.after(summary);
    const share=document.getElementById('quote-share'),copyText=document.getElementById('quote-copy-text'),copyButton=document.getElementById('quote-copy'),copyStatus=document.getElementById('quote-copy-status');
    const money=value=>value.toLocaleString('vi-VN')+' đ';
    function updateSummary(items){
      let amount=0,pending=0;const lines=['YÊU CẦU BÁO GIÁ REVOX'];
      items.forEach((item,index)=>{
        const p=catalog.find(x=>x.id===item.product_id);if(!p||!p.quote_available){pending++;return;}
        const pack=p.price_info?.packages.find(x=>x.size===item.size),variant=p.variants.find(x=>x.id===item.variant),color=p.colors.find(x=>x.code===item.color);
        const quantity=Number.isSafeInteger(item.quantity)&&item.quantity>0?item.quantity:1;
        if(pack)amount+=pack.price_vnd*quantity;else pending++;
        lines.push(`${index+1}. ${p.name}`,`   ${[variant?.name,color?color.code+' · '+color.name:'',item.size||'Quy cách: cần tư vấn','Số lượng: '+quantity].filter(Boolean).join(' | ')}`,`   ${pack?'Đơn giá tạm tính: '+money(pack.price_vnd)+'; thành tiền: '+money(pack.price_vnd*quantity):'Giá: cần báo giá'}`);
      });
      summary.hidden=!items.length;
      summary.replaceChildren();
      if(items.length){const label=document.createElement('strong');label.textContent='Tạm tính phần đã có giá: '+money(amount);const note=document.createElement('p');note.textContent=(pending?pending+' mục cần xác nhận giá hoặc quy cách. ':'')+'Chưa gồm vận chuyển. REVOX sẽ xác nhận báo giá cuối cùng.';summary.append(label,note);}
      lines.push('',`Tạm tính phần đã có giá: ${money(amount)}`,pending?`${pending} mục cần xác nhận giá hoặc quy cách.`:'','Vui lòng xác nhận giá, tình trạng hàng và vận chuyển.');
      copyText.value=items.length?lines.filter(Boolean).join('\n'):'';copyButton.disabled=!items.length;copyStatus.textContent='';
    }
    copyButton.addEventListener('click',async()=>{
      try{await navigator.clipboard.writeText(copyText.value);copyStatus.textContent='Đã sao chép. Bạn hãy dán và gửi cho REVOX.';}
      catch{copyText.focus();copyText.select();copyStatus.textContent='Hãy sao chép phần nội dung đã chọn và gửi cho REVOX.';}
    });
    const request=new URL(location.href).searchParams.get('them');
    if(request){const product=catalog.find(p=>p.id===request);if(product?.quote_available)add(product);history.replaceState(null,'',location.pathname+location.hash);}
    const options=(values,selected)=>'<option value="">Chưa chọn · cần tư vấn</option>'+values.map(v=>`<option value="${escape(v.id)}"${v.id===selected?' selected':''}>${escape(v.name)}</option>`).join('');
    function render(){
      const items=read();total.textContent=String(items.reduce((sum,x)=>sum+(Number(x.quantity)||0),0));clear.hidden=!items.length;empty.hidden=!!items.length;
      list.innerHTML=items.map((item,index)=>{
        const p=catalog.find(x=>x.id===item.product_id);
        if(!p||!p.quote_available)return `<article class="quote-item"><div></div><div><p class="quote-inline-warning">Sản phẩm không còn sẵn sàng trong danh sách báo giá. Vui lòng xóa và chọn sản phẩm khác.</p><button class="quote-remove" type="button" data-remove="${index}">Xóa</button></div></article>`;
        const colorOptions=p.colors.map(c=>({id:c.code,name:c.code+' · '+c.name})),sizeOptions=p.sizes.map(s=>({id:s,name:s}));
        const pack=p.price_info?.packages.find(x=>x.size===item.size);
        const price=p.price_info?'Giá tạm tính: '+p.price_info.unit_price_vnd_per_kg.toLocaleString('vi-VN')+' đ/kg'+(pack?' · '+pack.price_vnd.toLocaleString('vi-VN')+' đ / '+pack.size:''): 'Liên hệ báo giá';
        return `<article class="quote-item"><img class="quote-item-image" src="${escape(href(p.image))}" alt="Bao bì minh họa ${escape(p.name)}"><div><div class="quote-item-head"><div><h3>${escape(p.name)}</h3><p class="quote-item-code">${escape(p.code)} · ${escape(price)}</p></div><button class="quote-remove" type="button" data-remove="${index}" aria-label="Xóa ${escape(p.name)}">Xóa</button></div><div class="quote-item-options">${p.variants.length?`<label>Lựa chọn<select data-index="${index}" data-field="variant">${options(p.variants,item.variant)}</select></label>`:''}${p.colors.length?`<label>Màu sơn<select data-index="${index}" data-field="color">${options(colorOptions,item.color)}</select></label>`:''}${p.sizes.length?`<label>Quy cách<select data-index="${index}" data-field="size">${options(sizeOptions,item.size)}</select></label>`:''}<label>Số lượng<input data-index="${index}" data-field="quantity" type="number" min="1" max="999" step="1" value="${escape(item.quantity)}" inputmode="numeric"></label></div></div></article>`;
      }).join('');
      updateSummary(items);
    }
    list.addEventListener('click',event=>{const button=event.target.closest('[data-remove]');if(!button)return;const items=read();items.splice(Number(button.dataset.remove),1);if(write(items))render();});
    list.addEventListener('change',event=>{const field=event.target.dataset.field;if(!['variant','color','size','quantity'].includes(field))return;const index=Number(event.target.dataset.index),isSelect=event.target.tagName==='SELECT',items=read(),row=items[index];if(!row)return;row[field]=field==='quantity'?Math.min(999,Math.max(1,Math.trunc(Number(event.target.value)||1))):event.target.value;if(write(items)){render();if(isSelect)list.querySelector(`[data-index="${index}"][data-field="${field}"]`)?.focus({preventScroll:true});}});
    clear.addEventListener('click',()=>{if(write([]))render();});
    let payloadSnapshot='',requestKey='';
    function report(message,isError=false,link=false){feedback.replaceChildren();const p=document.createElement('p');p.className='quote-feedback-message'+(isError?' is-error':'');p.textContent=message;feedback.append(p);if(link){const a=document.createElement('a');a.className='quote-error-link';a.href=href('lien-he.html');a.textContent='Liên hệ REVOX';feedback.append(a);}}
    form.addEventListener('submit',async event=>{
      event.preventDefault();if(submit.disabled||!form.reportValidity())return;
      const values=new FormData(form),items=read(),message=String(values.get('message')||'').trim();
      if(!items.length&&message.length<3){report('Vui lòng chọn sản phẩm hoặc mô tả nhu cầu cần tư vấn.',true);form.elements.message.focus();return;}
      if(!window.REVOX_API_BASE){report('Hiện chưa thể gửi danh sách trực tuyến. Vui lòng liên hệ REVOX để được tư vấn.',true,true);return;}
      const payload={name:String(values.get('name')||''),phone:String(values.get('phone')||''),email:String(values.get('email')||''),company:String(values.get('company')||''),province:String(values.get('province')||''),message,privacy_consent:values.has('privacy_consent'),botcheck:!!values.get('botcheck'),items:items.map(x=>({product_id:x.product_id,variant:x.variant||'',color:x.color||'',size:x.size||'',quantity:Number(x.quantity)}))};
      const serialized=JSON.stringify(payload);if(serialized!==payloadSnapshot){payloadSnapshot=serialized;requestKey=crypto.randomUUID();}
      submit.disabled=true;submit.textContent='Đang gửi…';
      try{
        const res=await fetch(window.REVOX_API_BASE.replace(/\/$/,'')+'/api/v1/quotes',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':requestKey},body:serialized,signal:AbortSignal.timeout(20000)});
        const data=await res.json();if(!res.ok||data.success!==true)throw new Error(data.message||'Không gửi được yêu cầu.');
        write([]);render();form.reset();payloadSnapshot='';requestKey='';report('Đã nhận yêu cầu '+data.id+'. REVOX sẽ liên hệ để xác nhận thông tin và báo giá.');
      }catch(error){report(error.name==='TimeoutError'?'Chưa nhận được xác nhận. Bạn có thể gửi lại cùng thông tin, hoặc liên hệ REVOX.':(error.message==='Failed to fetch'?'Chưa kết nối được. Vui lòng thử lại hoặc liên hệ REVOX.':error.message),true,true);}
      finally{submit.disabled=false;submit.textContent='Gửi yêu cầu báo giá';}
    });
    if(!window.REVOX_API_BASE){form.hidden=true;document.getElementById('quote-form-intro').hidden=true;document.getElementById('quote-form-title').textContent='Gửi danh sách cho REVOX';share.hidden=false;}
    render();
  }
  const actions=document.querySelector('.dk-header-actions');
  if(actions){const link=document.createElement('a');link.href=href('bao-gia.html');link.className='dk-quote-link';link.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 7h16l-1 13H5L4 7Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg><span class="dk-quote-mobile-label">Báo giá</span><span class="dk-quote-count">0</span>';actions.prepend(link);}
  updateCount();window.addEventListener('storage',updateCount);
  fetch(href('assets/data/quote-products.json')).then(response=>{if(!response.ok)throw new Error();return response.json();}).then(data=>{catalog=data.products||[];const vpl=catalog.find(p=>p.code==='VPL');window.REVOX_VPL_SEARCH_ALIASES=vpl?.colors.flatMap(c=>[c.code,c.name,c.name_en])||[];window.dispatchEvent(new Event('revox:catalog-search-aliases'));setupProductButtons();page();}).catch(()=>{if(document.getElementById('quote-page')){const feedback=document.getElementById('quote-feedback');feedback.textContent='Không tải được danh mục. Vui lòng thử lại hoặc liên hệ REVOX.';}});
})();
