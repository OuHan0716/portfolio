(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const projects = window.PROJECTS;
  const byId = id => projects.find(item => item.id === id);
  const pad = number => String(number).padStart(2, '0');
  const icon = name => '<svg class="icon" aria-hidden="true"><use href="#' + name + '"/></svg>';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const header = $('#header'), menu = $('.menu'), hero = $('.hero'), works = $('#works');
  const gallery = $('#gallery'), search = $('#query'), project = $('#project'), viewer = $('#viewer');
  const menuState = open => {
    header.classList.toggle('menu-open', open);
    menu.setAttribute('aria-expanded', open);
    menu.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
  };
  menu.onclick = () => menuState(menu.getAttribute('aria-expanded') !== 'true');
  document.addEventListener('click', e => {
    if (!e.target.closest('.menu')) menuState(false);
  });
  function updateHeader() {
    const edge = header.offsetHeight + 16;
    header.classList.toggle('solid', hero.getBoundingClientRect().bottom <= edge);
    const current = $('#about').getBoundingClientRect().top <= edge ? '#about'
      : $('#materials').getBoundingClientRect().top <= edge ? '#materials'
      : works.getBoundingClientRect().top <= edge ? '#works' : '#top';
    for (const link of $$('nav a')) {
      if (link.hash === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  addEventListener('scroll', updateHeader, {passive:true});
  addEventListener('resize', updateHeader);
  updateHeader();

  function onSwipe(el, change, enabled = () => true) {
    let start = null;
    el.addEventListener('touchstart', e => {
      start = e.touches.length === 1 && enabled() ? e.touches[0] : null;
    }, {passive:true});
    el.addEventListener('touchcancel', () => { start = null; });
    el.addEventListener('touchend', e => {
      if (!start || !enabled()) return;
      const end = e.changedTouches[0], dx = end.clientX - start.clientX;
      const dy = end.clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > 2 * Math.abs(dy)) change(dx < 0 ? 1 : -1);
    }, {passive:true});
  }

  // Change the still on request. The opening frame stays put for a first read.
  const reel = [
    ['ear','《耳》','台湾微电影','制片'],
    ['homecoming','《归去来》','冬夜专场','宣传组组长'],
    ['window','《窗户上有人！》','冬夜专场','导演'],
    ['popka','《晚安，泊普卡》','毕业大戏','联合制作人']
  ];
  let frame = 0;
  function changeFrame(step) {
    frame = (frame + step + reel.length) % reel.length;
    const [id, name, kind, role] = reel[frame];
    let current = $('.frame[data-scene="' + id + '"]');
    if (!current) {
      current = new Image();
      current.className = 'frame';
      current.alt = '';
      current.dataset.scene = id;
      current.src = 'media/' + (id === 'popka' ? 'popka-stage.webp' : byId(id).files[0]);
      $('.frames').append(current);
    }
    const render = () => {
      if (id !== reel[frame][0]) return;
      for (const img of $$('.frame')) img.classList.toggle('show', img === current);
      $('.frame-no').textContent = pad(frame + 1);
      $('.track').style.setProperty('--progress', frame * 25 + '%');
      $('#credit').href = '#project/' + id;
      $('.credit-name').textContent = name;
      $('.credit-type').textContent = kind + '  /  ' + role;
    };
    current.decode().then(render).catch(() => {
      if (id === reel[frame][0]) frame = reel.findIndex(item => item[0] === $('.frame.show').dataset.scene);
    });
  }
  $('.carousel .next').onclick = () => changeFrame(1);
  $('.carousel .prev').onclick = () => changeFrame(-1);
  onSwipe(hero, changeFrame);

  // The short selection and the full, searchable archive share a single catalog.
  const paths = {
    '精选': ['vista','ruc-2025','ear','hbn-research','homecoming','creator-profiles','popka','cherry-editorial'],
    '内容运营': ['vista','ruc-2025','homecoming','cherry-editorial','winter-editorial','captcha','farewell','shanbei-editorial'],
    '产品运营': ['ruc-2025','creator-profiles','hbn-research','pet-travel'],
    '内容制作': ['ear','vista','window','popka','notes','stage','lottery','theatre'],
    '营销策划': ['hbn-research','homecoming','cherry-editorial','winter-editorial']
  };
  let focus = '精选';
  const featured = paths[focus].map(byId);
  function cover(p) {
    if (p.id === 'vista') {
      return '<span class="cover triptych">' + [2, 1, 5].map(n =>
        '<img width="258" height="348" loading="lazy" src="media/vista-' + n + '.webp" alt="">'
      ).join('') + '</span>';
    }
    return '<span class="cover"><img width="840" height="525" src="media/' + p.id + '-cover.webp" loading="lazy" alt=""></span>';
  }
  function setFocus(direction) {
    focus = direction;
    if (all) toggleArchive(false,false);
    else renderGallery();
  }
  // Each portfolio direction can be shared directly with a recruiter.
  const focusLinks = $$('[data-focus]');
  function applyDirection(scroll) {
    const link = focusLinks.find(el => el.hash === location.hash);
    if (!link) return;
    setFocus(link.dataset.focus);
    if(scroll) works.scrollIntoView({behavior:'instant'});
  }
  for (const btn of $$('#focus button')) btn.onclick = () => {
    const link = focusLinks.find(el => el.dataset.focus === btn.textContent);
    setFocus(btn.textContent);
    history.replaceState(null,'',link.hash);
  };
  for (const link of focusLinks) link.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (location.hash !== link.hash) history.pushState(null,'',link.hash);
    setFocus(link.dataset.focus);
    works.scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
  });
  for (const link of $$('nav a[href="#works"]')) link.addEventListener('click', () => setFocus('精选'));
  let all = false, category = '全部', selection = featured;
  const categories = ['全部','微电影','数据新闻','戏剧','图文与策划','视觉设计'];
  const label = p => ['ear','notes'].includes(p.id) ? '台湾微电影' : p.category;
  $('.filters').innerHTML = categories.map(c => '<button>' + c + '</button>').join('');
  for (const button of $$('.filters button')) {
    button.onclick = () => { category = button.textContent; renderGallery(); };
  }
  function renderGallery() {
    const q = search.value.toLocaleLowerCase().trim().split(/\s+/);
    selection = all ? projects.filter(p => {
      const text = [p.title, p.focus, ...Object.keys(paths).filter(k=>paths[k].includes(p.id)), p.summary, label(p), p.tag, p.year, p.description, p.detail, p.source, ...p.captions].join(' ').toLocaleLowerCase();
      return (category === '全部' || p.category === category) && q.every(word => text.includes(word));
    }) : paths[focus].map(byId);
    for (const btn of $$('#focus button')) btn.setAttribute('aria-pressed', btn.textContent === focus);
    for (const btn of $$('.filters button')) btn.setAttribute('aria-pressed', btn.textContent === category);
    $('#results').textContent = '共 ' + selection.length + ' 个项目';
    $('.empty').hidden = selection.length > 0;
    gallery.innerHTML = selection.map(p =>
      '<a class="project-card" href="#project/' + p.id + '">' +
        cover(p) + '<span class="card-type">' + (all ? label(p) : p.focus || label(p)) + '<i></i>' + p.tag + '</span>' +
        '<span class="card-name"><b>' + p.title + '</b>' + icon('away') + '</span>' +
        (!all ? '<span class="card-note">' + (p.summary || p.description) + '</span>' : '') + '</a>'
    ).join('');
  }
  function toggleArchive(enable, scroll = true) {
    all = enable;
    category = '全部';
    search.value = '';
    $('#tools').hidden = !all;
    $('#focus').hidden = all;
    if (!enable) gallery.classList.remove('rows');
    if (!enable) { $('.view-mode').setAttribute('aria-label','切换为列表'); $('.view-mode').innerHTML=icon('list'); }
    $('#work-title').textContent = all ? '全部作品' : '精选作品';
    $('.works .section-name span').textContent = all ? 'ALL WORKS' : 'SELECTED WORKS';
    $('.section-title .toggle-all').innerHTML = (all ? '返回精选' : '全部作品 <span class="count">' + projects.length + '</span>') + icon('arrow');
    $('.more .toggle-all').innerHTML = (all ? '返回精选' : '查看全部作品') + icon('arrow');
    for (const btn of $$('.toggle-all')) btn.setAttribute('aria-expanded', all);
    renderGallery();
    if (scroll) {
      works.scrollIntoView({behavior:reduced.matches ? 'instant':'smooth'});
      if (location.hash !== '#works') history.replaceState(null, '', '#works');
    }
  }
  for (const btn of $$('.toggle-all')) btn.onclick = () => { focus='精选'; toggleArchive(!all); };
  $('#reset').onclick = () => toggleArchive(true, false);
  search.oninput = renderGallery;
  $('.view-mode').onclick = e => {
    const list = gallery.classList.toggle('rows');
    e.currentTarget.setAttribute('aria-label',list ? '切换为网格':'切换为列表');
    e.currentTarget.innerHTML = icon(list ? 'grid':'list');
  };
  renderGallery();

  // A public excerpt of the producer's continuity sheets. No call times, addresses or personal data.
  const rooms = ['街道','街道','街道','洗手间','客厅','客厅','客厅','楼下','楼梯间','洗手间','客厅','客厅','卧室','卧室与客厅','洗手间','楼下'];
  const orders = [[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16], [1,2,3,4,5,6,7,10,15,11,12,13,14,9,8,16]];
  function breakdown() {
    const block = document.createElement('section');
    block.className = 'case';
    block.innerHTML = '<h3>把 16 场戏排进拍摄计划</h3>' +
      '<p>同一间客厅，夜里是两个人的谈话，白天是一个人回来找耳环。顺着剧本读，先看人物经历了什么。按场地和日夜重排，才知道哪些镜头可以共用一次布光。</p>' +
      '<div class="case-head"><strong>制片工作表 · 节选</strong><div class="sort" role="group" aria-label="调整场次顺序"><button>按剧情</button><button>按场景</button></div></div>' +
      '<div class="scenes"></div><p class="hint" aria-live="polite"></p>';
    const buttons = $$('.sort button', block);
    const draw = i => {
      buttons.forEach((el,n) => el.setAttribute('aria-pressed', n === i));
      $('.scenes',block).innerHTML = orders[i].map(n =>
        '<div class="scene' + (n <= 7 ? ' night':'') + '"><span>S' + pad(n) + '<small>' + (n <= 7 ? '夜':'日') + '</small></span><b>' + rooms[n-1] + '</b></div>'
      ).join('');
      $('.hint',block).textContent = i ? '第 10、15 场同在洗手间拍日戏，第 8、16 场则都在楼下。把它们排在一起，可以减少转场。' : '前 7 场是夜戏，后 9 场是日戏。试试按场景排列，看看第 8 场和第 16 场的位置。';
    };
    buttons.forEach((btn,i) => { btn.onclick = () => draw(i); });
    draw(0);
    return block;
  }

  let active, imageIndex = 0, playlist = [], opener;
  const body = $('.project-body'), photo = $('.photo-pan img'), pan = $('.photo-pan');
  // The source images are public excerpts only. Keep original private documents outside this repository.
  const samples = [
    ['hbn-research','hbn-p8','用户调研','HBN','回收 153 份问卷，筛出 130 份有效样本。97 位受访者年龄在 18 至 25 岁之间，占有效样本的 74.6%。'],
    ['ruc-2025','ruc-2025-3','完读率排行','RUC 新闻坊','哪些报道让读者读到了最后？对照年度完读率与传播力排名，分别看阅读深度和分享意愿。'],
    ['ear','ear-continuity','顺景表','《耳》','把夜戏和日戏分开，同一场地集中拍。第七场的耳环和桌面摆设要留给第十一场接戏。'],
    ['ear','ear-night','夜戏日程','《耳》','先布光、排走位，再拍街道和室内夜戏。最后半小时留给器材归还和素材双备份。'],
    ['homecoming','homecoming-schedule','宣传排期','《归去来》','小剧场视频、抢票预告和领票通知，分别列出制作时间、发布节点和对接人。'],
    ['homecoming','homecoming-plan','线下活动策划案','《归去来》','四个剧目各设一个市集，观众完成任务后，拿着凭证到兑换点领取纪念品。'],
    ['vista','voice-script','旁白与画面脚本','个人练习','一份实习前的新闻短片习作。左栏是解说，右栏逐句对应拟用画面。人物信息已隐去。'],
    ['hbn-research','hbn-p20','校园活动策划','HBN','将问卷里的学生需求转成试用、体验和创作征集方案，详见策划案第 20 至 21 页。'],
    ['popka','popka-calls','装台与联排','《晚安，泊普卡》','每一行对应一段进场时间和负责人，依次安排物资、技术合成、对光、检票和候场。'],
    ['window','window-rehearsal','七周排练表','冬夜专场','先分幕排练，到第五周合成全剧。最后一周进剧场，在两场演出之间安排一次修整。']
  ];
  let example = 0;
  const listBox = $('.doc-index');
  const sampleItems = samples.map(([id,file]) => {
    const p = byId(id), filename = file + '.webp';
    const i = p.files.indexOf(filename);
    return { file: filename, caption: p.captions[i] };
  });
  const sampleGallery = {files:sampleItems.map(d => d.file), captions:sampleItems.map(d => d.caption)};
  function pickExample(i) {
    example = i;
    const [id,file,label,source,note] = samples[i];
    const img = $('.paper-preview img');
    img.alt = source + ' ' + label;
    img.src = 'media/' + file + '.webp';
    $('.paper-preview').setAttribute('aria-label','放大查看'+img.alt);
    $('.sample figcaption').textContent = note;
    $('#source-project').href = '#project/' + id;
    $('#source-project').textContent = id === 'vista' ? '另看实习作品 ↗' : '查看项目 ↗';
    $('#source-image').href = img.src;
    $$('.doc-index button').forEach((btn,n)=>btn.setAttribute('aria-pressed',n===i));
  }
  samples.forEach(([id,file,label,source],i) => {
    const btn = document.createElement('button');
    btn.innerHTML = '<span>' + pad(i+1) + '</span><b>' + label + '</b><small>' + source + '</small>' + icon('arrow');
    btn.onclick = () => pickExample(i);
    listBox.append(btn);
  });
  pickExample(0);
  $('.paper-preview').onclick = () => { active=sampleGallery; showPhoto(example); };
  viewer.addEventListener('close', () => {
    if (active===sampleGallery) pickExample(imageIndex);
  });
  function showPhoto(n) {
    imageIndex = (n + active.files.length) % active.files.length;
    photo.src = 'media/' + active.files[imageIndex];
    photo.alt = active.captions[imageIndex];
    $('.original').href = photo.src;
    $('.image-num').textContent = pad(imageIndex + 1) + ' / ' + pad(active.files.length);
    $('.image-name').textContent = photo.alt;
    for (const button of $$('#viewer .prev, #viewer .next')) button.hidden = active.files.length === 1;
    pan.classList.remove('zoomed');
    $('.enlarge').setAttribute('aria-label','放大图片');
    if (!viewer.open) viewer.showModal();
    pan.scrollTop = pan.scrollLeft = 0;
  }
  function zoom() {
    const big = pan.classList.toggle('zoomed');
    $('.enlarge').setAttribute('aria-label', big ? '缩小图片' : '放大图片');
    pan.scrollTop = 0;
    pan.scrollLeft = (pan.scrollWidth - pan.clientWidth) / 2;
  }
  $('.close-photo').onclick = () => viewer.close();
  $('.enlarge').onclick = photo.onclick = zoom;
  $('#viewer .prev').onclick = () => showPhoto(imageIndex - 1);
  $('#viewer .next').onclick = () => showPhoto(imageIndex + 1);
  onSwipe(pan, step => showPhoto(imageIndex + step), () => !pan.classList.contains('zoomed') && active.files.length > 1);
  function showProject(item) {
    if (!project.open) {
      opener = document.activeElement;
      playlist = selection.includes(item) && selection.length > 1 ? selection : projects;
    }
    active = item;
    $('.share span').textContent = '复制链接';
    const next = playlist[(playlist.indexOf(item) + 1) % playlist.length];
    const film = ['ear','notes'].includes(item.id);
    body.classList.toggle('film',film);
    $('.project-num').textContent = 'PROJECT   /   ' + pad(projects.indexOf(item)+1);
    body.innerHTML = '<p class="project-meta">' + [label(item), item.tag, item.year].filter(Boolean).join('　/　') +
      '</p><h2 id="project-title">' + item.title + '</h2><p class="project-description">' + item.description + '</p>';
    if (item.doc) {
      const info = item.doc === 'hbn' ? '40 页 · 24 MB' : '14 页 · 876 KB';
      body.insertAdjacentHTML('beforeend','<a class="line-link" target="_blank" rel="noopener" href="files/' + item.doc + '.pdf">' + (item.doc === "hbn" ? "查看完整策划案" : "阅读全文") + ' <span>PDF · ' + info + '</span>' + icon('away') + '</a>');
    }
    const addDetail = () => {
      if (item.detail) body.insertAdjacentHTML('beforeend','<p class="detail">' + item.detail + '</p>');
    };
    addDetail();
    const workFiles=item.files.filter(file=>sampleItems.some(d=>d.file===file));
    if(workFiles.length) {
      const shortcuts=document.createElement('div');
      shortcuts.className='doc-links';
      workFiles.forEach(file=>{
        const n=sampleItems.findIndex(d=>d.file===file);
        const shortcut=document.createElement('button');
        shortcut.textContent=(item.id==='vista'?'个人练习 · ':'')+samples[n][2]+' ↗';
        shortcut.onclick=()=>showPhoto(item.files.indexOf(file));
        shortcuts.append(shortcut);
      });
      body.append(shortcuts);
    }
    item.files.forEach((file,i) => {
      const figure = document.createElement('figure');
      figure.innerHTML = '<button class="picture" aria-label="放大查看' + item.captions[i] + '"><img alt="' + item.captions[i] + '" loading="' + (i ? 'lazy':'eager') + '" src="media/' + file + '"><span class="round">' + icon('zoom') + '</span></button><figcaption>' + item.captions[i] + '</figcaption>';
      $('button',figure).onclick = () => showPhoto(i);
      const pic = $('img',figure);
      const size = () => pic.parentElement.classList.toggle('tall', pic.naturalHeight / pic.naturalWidth > 1.28);
      pic.addEventListener('load',size);
      if (pic.complete) size();
      if (item.id==='vista' && i<5) figure.classList.add('vertical');
      if (item.id==='vista' && i===5) {
        body.insertAdjacentHTML('beforeend','<h3 class="exercise">个人练习</h3>');
      }
      if (item.id==='vista' && i<5) {
        if(i===0) body.insertAdjacentHTML('beforeend','<div class="video-grid"></div>');
        $('.video-grid',body).append(figure);
      } else body.append(figure);
    });

    if (item.id === 'ear') body.append(breakdown());
    const nextButton = $('.next-project');
    $('b',nextButton).textContent = next.title;
    nextButton.onclick = () => {
      history.replaceState(history.state, '', '#project/' + next.id);
      showProject(next);
    };
    if (!project.open) project.showModal();
    $('.close').focus({preventScroll:true});
    project.scrollTop = 0;
  }
  // Fragment links also work when opening the offline copy from disk.
  function syncProject() {
    const item = byId(location.hash.split('#project/')[1]);
    if (viewer.open) viewer.close();
    if (item) showProject(item);
    else if (project.open) {
      project.close();
      opener?.focus({preventScroll:true});
    }
  }
  function closeProject() {
    if (history.state?.openedHere) history.back();
    else {
      history.replaceState(null,'','#works');
      syncProject();
      works.scrollIntoView({behavior:'instant'});
    }
  }
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#project/"]');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.defaultPrevented) return;
    e.preventDefault();
    history.pushState({openedHere:true}, '', link.hash);
    syncProject();
  });
  $('.close').onclick = closeProject;
  project.addEventListener('cancel', e => {
    e.preventDefault();
    closeProject();
  });
  project.addEventListener('click', e => {
    const box = project.getBoundingClientRect();
    if (e.target === project && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) closeProject();
  });
  addEventListener('hashchange', () => {
    const wasOpen = project.open;
    syncProject();
    if (!wasOpen) applyDirection(true);
  });
  syncProject();
  applyDirection(true);
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches('input')) return;
    const step = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
    if (viewer.open) {
      if (step && !pan.classList.contains('zoomed')) showPhoto(imageIndex + step);
    } else if (!project.open) {
      if (e.key === 'Escape') menuState(false);
      if (step && hero.getBoundingClientRect().bottom > innerHeight * .4) changeFrame(step);
      if (e.key === '/') {
        e.preventDefault();
        if (!all) toggleArchive(true);
        search.focus();
      }
    }
  });
  if (location.protocol === 'file:') {
    const resume = $('.download');
    resume.removeAttribute('download');
    resume.target = '_blank';
    resume.rel = 'noopener';
    resume.innerHTML = icon('away') + '查看简历';
  }
  let shareTimer;
  $('.share').onclick = async () => {
    const url = (location.protocol === 'file:' ? 'https://ouhan0716.github.io/portfolio/' : location.origin + location.pathname) + location.hash;
    try {
      await navigator.clipboard.writeText(url);
      $('.share span').textContent = '链接已复制';
      clearTimeout(shareTimer);
      shareTimer = setTimeout(() => { $('.share span').textContent = '复制链接'; }, 2500);
    } catch {
      window.prompt('复制项目链接', url);
    }
  };

  let timer;
  $('#copy-mail').onclick = async () => {
    const link = $('.address a'), status = $('.copy-status');
    try {
      await navigator.clipboard.writeText(link.textContent);
      status.textContent = '已复制邮箱';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(link);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      status.textContent = '已选中，请复制';
    }
    clearTimeout(timer);
    timer = setTimeout(() => { status.textContent = ''; }, 2800);
  };
})();
