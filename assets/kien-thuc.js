(() => {
  const hub = document.querySelector('.kb');
  const input = hub.querySelector('input[type=search]');
  const status = hub.querySelector('.kb-status');
  const groups = [...hub.querySelectorAll('[data-group], .kb-index section')].reverse();
  const normalize = str => str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
  const entries = [...hub.querySelectorAll('[data-find]')].map(link => ({
    link, keys: normalize([link.innerText,link.dataset.find].join(' '))
  }));
  function search(){
    const words = normalize(input.value).split(/ +/).filter(Boolean);
    let total = 0;
    for (const {link,keys} of entries) {
      link.hidden = !words.every((word,i) => keys.split(' ').some(token => i===words.length-1 ? token.startsWith(word) : token===word));
      if (!link.hidden) total++;
    }
    for (const group of groups) group.hidden = !group.querySelector('[data-find]:not([hidden])');
    hub.classList.toggle('is-filtered', !!words.length);
    status.textContent = !words.length ? '' : total ? total+' kết quả' : 'Chưa tìm thấy nội dung. Thử “3D”, “pha màu” hoặc “gara”.';
  }
  input.parentElement.hidden = false;
  input.addEventListener('input',search);
  window.addEventListener('pageshow',search);
  window.addEventListener('hashchange',()=>{
    if(input.value && location.hash){
      input.value = '';
      search();
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
  });
})();
