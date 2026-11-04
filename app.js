(() => {
  const { categories, items } = window.PORTFOLIO_WORKS;
  const grid = document.querySelector('#work-grid');
  const categoryList = document.querySelector('#category-list');
  const mobileChips = document.querySelector('#mobile-chips');
  const search = document.querySelector('#search');
  const resultCount = document.querySelector('#result-count');
  const activeCategory = document.querySelector('#active-category');
  const empty = document.querySelector('#empty-state');
  let selected = '全部作品';
  let query = '';
  let visibleImages = [];
  const pathUrl = (path) => 'assets/' + path.split('/').map(encodeURIComponent).join('/');
  const counts = Object.fromEntries(Object.keys(categories).map(c => [c, items.filter(i => i.category === c).length]));
  document.querySelector('#footer-count').textContent = items.length;

  const categoriesWithAll = [['全部作品','所有创作'], ...Object.entries(categories).map(([k,v]) => [k,v[0]])];
  function renderCategoryControls() {
    categoryList.innerHTML = categoriesWithAll.map(([key,label]) => `<button class="category-button ${selected===key?'active':''}" data-category="${key}"><span>${label}</span><span>${key==='全部作品'?items.length:counts[key]}</span></button>`).join('');
    mobileChips.innerHTML = categoriesWithAll.map(([key,label]) => `<button class="chip ${selected===key?'active':''}" data-category="${key}">${label}</button>`).join('');
    document.querySelectorAll('[data-category]').forEach(button => button.addEventListener('click', () => {
      selected = button.dataset.category;
      renderCategoryControls(); renderWorks();
      document.querySelector('.filter-panel').classList.remove('mobile-open');
    }));
    const title = document.querySelector('.filter-title');
    title.onclick = () => document.querySelector('.filter-panel').classList.toggle('mobile-open');
  }
  function cardMarkup(item,index) {
    const src = pathUrl(item.path);
    const typeClass = item.extension.replace('.','');
    let visual = item.isImage
      ? `<button class="card-visual" data-image-index="${index}" aria-label="放大查看：${item.name}"><img src="${src}" alt="${item.name}" loading="lazy"></button>`
      : `<a class="card-visual file-visual ${typeClass}" href="${src}" ${item.extension==='.pdf'?'target="_blank" rel="noopener"':'download'} aria-label="${item.extension==='.pdf'?'打开':'下载'}：${item.name}"><span class="file-kind">${item.kind.toUpperCase()} / ORIGINAL</span><span class="file-icon">${item.extension==='.pdf'?'↗':item.extension==='.docx'?'▤':'—'}</span><span class="file-title">${item.name}</span></a>`;
    const download = `<a class="card-download" href="${src}" ${item.extension==='.pdf'?'target="_blank" rel="noopener"':'download'} aria-label="${item.extension==='.pdf'?'打开':'下载'}原文件" title="${item.extension==='.pdf'?'打开 PDF':'下载原文件'}">↓</a>`;
    return `<article class="work-card" style="animation-delay:${Math.min(index%9,8)*35}ms">${visual}<div class="card-meta"><span class="category-tag">${categories[item.category][0]}</span><span>${item.kind.toUpperCase()}</span></div><div class="card-title-row"><h3 class="card-title">${item.name}</h3>${download}</div></article>`;
  }
  function renderWorks() {
    const matches = items.filter(item => (selected==='全部作品'||item.category===selected) && (item.name+' '+categories[item.category][0]+' '+item.kind).toLowerCase().includes(query.toLowerCase()));
    visibleImages = matches.filter(item => item.isImage);
    let imageIndex = 0;
    grid.innerHTML = matches.map(item => { const currentIndex = item.isImage ? imageIndex++ : -1; return cardMarkup(item, currentIndex); }).join('');
    grid.hidden = matches.length===0; empty.hidden = matches.length!==0;
    resultCount.textContent = matches.length;
    activeCategory.textContent = selected==='全部作品'?'全部作品':categories[selected][0];
    grid.querySelectorAll('[data-image-index]').forEach(button => button.addEventListener('click', () => openLightbox(Number(button.dataset.imageIndex))));
  }
  const dialog=document.querySelector('#lightbox');
  const lbImage=document.querySelector('#lightbox-image');
  const lbCaption=document.querySelector('#lightbox-caption');
  const lbCounter=document.querySelector('#lightbox-counter');
  let currentImage=0;
  function openLightbox(index){currentImage=index;updateLightbox();dialog.showModal();}
  function updateLightbox(){const item=visibleImages[currentImage];if(!item)return;lbImage.src=pathUrl(item.path);lbImage.alt=item.name;lbCaption.textContent=`${item.name}　/　${categories[item.category][0]}`;lbCounter.textContent=`${String(currentImage+1).padStart(2,'0')} / ${String(visibleImages.length).padStart(2,'0')}`;}
  function stepImage(amount){if(!visibleImages.length)return;currentImage=(currentImage+amount+visibleImages.length)%visibleImages.length;updateLightbox();}
  document.querySelector('.lightbox-close').addEventListener('click',()=>dialog.close());
  document.querySelector('.lightbox-prev').addEventListener('click',()=>stepImage(-1));
  document.querySelector('.lightbox-next').addEventListener('click',()=>stepImage(1));
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
  document.addEventListener('keydown',event=>{if(!dialog.open)return;if(event.key==='ArrowRight')stepImage(1);if(event.key==='ArrowLeft')stepImage(-1);});
  search.addEventListener('input',()=>{query=search.value.trim();renderWorks();});
  document.addEventListener('keydown',event=>{if(event.key==='/'&&document.activeElement!==search&& !dialog.open){event.preventDefault();search.focus();}});
  document.querySelector('.menu-toggle').addEventListener('click',event=>{const panel=document.querySelector('.filter-panel');panel.classList.toggle('mobile-open');event.currentTarget.setAttribute('aria-expanded',panel.classList.contains('mobile-open'));document.querySelector('#works').scrollIntoView({behavior:'smooth'});});
  const heroMain=items.find(i=>i.path.includes('数据新闻类奖项')&&i.isImage)||items.find(i=>i.category==='数据新闻可视化'&&i.isImage);
  const heroSide=items.find(i=>i.path.includes('文创周边')&&i.isImage);
  document.querySelector('#hero-main').src=pathUrl(heroMain.path);
  document.querySelector('#hero-side').src=pathUrl(heroSide.path);
  renderCategoryControls();renderWorks();
})();


