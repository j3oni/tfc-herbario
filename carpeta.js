/* Carpeta digital: la carpeta abierta como revista (dos A3 por pliego).
   Vista 0 = tapa sola; vista v (1…N-1) = pliego v+1 del PDF (páginas 2v y 2v+1).
   Se pasa de hoja arrastrándola, con las flechas, o tocando los costados. */
(() => {
  const $ = (s, r=document) => r.querySelector(s);
  const N = 66;                                   // imágenes: 001 = tapa, 002…066 = pliegos
  const PAGES = 1 + (N-1)*2;                      // 131 páginas
  const SECS = [['Presentación',2,5],['Índice',6,9],['Introducción',10,17],['Proyecto',18,41],['Construcción',42,61],
    ['Estructura',62,77],['Térmico',78,85],['Natural',86,93],['Sanitaria',94,107],['Lumínico',108,111],['Eléctrica',112,131]];
  const img = (n, q='hi') => `carpeta/${q}/${String(n).padStart(3,'0')}.webp`;
  const pageOf = v => v === 0 ? 1 : 2*v;          // página izquierda de la vista
  const viewOf = p => p <= 1 ? 0 : Math.min(N-1, Math.floor(p/2));
  const secOf = p => { let s = null; SECS.forEach(x => { if(p >= x[1]) s = x; }); return s; };

  const book = $('#book'), zoomEl = $('#zoom'), stage = $('#stage');
  const pgL = $('#pgL'), pgR = $('#pgR'), leaf = $('#leaf');
  leaf.innerHTML = '<div class="f"></div><div class="b"></div>';
  const lfF = leaf.children[0], lfB = leaf.children[1];
  let v = 0, busy = false;

  // fondo de cada media página
  function side(el, view, s){
    if(view < 0 || view > N-1 || (view === 0 && s === 'l')){ el.style.backgroundImage = 'none'; el.classList.add('blank'); return; }
    el.classList.remove('blank');
    const n = view + 1;
    el.style.backgroundImage = `url("${img(n)}")`;
    if(view === 0){ el.style.backgroundSize = '100% 100%'; el.style.backgroundPosition = '0 0'; }
    else { el.style.backgroundSize = '200% 100%'; el.style.backgroundPosition = s === 'l' ? '0 0' : '100% 0'; }
  }
  function preload(view){ [view-1, view+1, view+2].forEach(x => { if(x >= 0 && x < N){ const im = new Image(); im.src = img(x+1); } }); }

  function fit(){
    const vw = innerWidth, vh = innerHeight - 150;
    let w = Math.min(vw * .94, vh * 1.4142);
    const h = w / 1.4142;
    book.style.width = w + 'px'; book.style.height = h + 'px';
    book.style.perspective = (w*1.9) + 'px';
  }
  function place(){ book.classList.toggle('single', v === 0); book.style.setProperty('--bx', v === 0 ? (-book.offsetWidth/4).toFixed(1)+'px' : '0px'); }

  function render(){
    side(pgL, v, 'l'); side(pgR, v, 'r'); place(); preload(v);
    const p = pageOf(v), s = secOf(p);
    $('#counter').textContent = String(p).padStart(3,'0');
    $('#label').textContent = v === 0 ? 'Tapa' : (s ? s[0] : '');
    $('#progressBar').style.width = (p / PAGES * 100) + '%';
    $('#btnPrev').disabled = $('#btnFirst').disabled = v === 0;
    $('#btnNext').disabled = $('#btnLast').disabled = v === N-1;
    document.body.classList.toggle('at-end', v === N-1);
    const u = new URL(location); u.searchParams.set('ir', p); history.replaceState(null, '', u);
  }

  /* ---- hoja que gira sobre el lomo: a = 0 (apoyada a la derecha) … -180 (a la izquierda) ---- */
  let a = 0;
  function setA(x, anim){ a = x; leaf.style.transition = anim ? 'transform .55s cubic-bezier(.3,.6,.25,1)' : 'none';
    leaf.style.transform = `rotateY(${x}deg)`;
    const k = Math.sin(-x * Math.PI/180);           // sombra en el medio del giro
    pgL.querySelector('.sh').style.setProperty('--sh', (x < -90 ? k*.35 : 0).toFixed(3));
    pgR.querySelector('.sh').style.setProperty('--sh', (x > -90 ? k*.35 : 0).toFixed(3)); }
  function startTurn(dir){                          // prepara la hoja para ir a v+dir
    const to = v + dir;
    if(dir > 0){ side(lfF, v, 'r'); side(lfB, to, 'l'); side(pgR, to, 'r'); setA(0); }
    else { side(lfF, to, 'r'); side(lfB, v, 'l'); side(pgL, to, 'l'); setA(-180); }
    leaf.classList.add('on'); leaf.dataset.dir = dir;
  }
  function endTurn(done, dir){
    setA(done ? (dir > 0 ? -180 : 0) : (dir > 0 ? 0 : -180), true);
    if(done && ((dir > 0 && v === 0) || (dir < 0 && v === 1))){ v += dir; place(); v -= dir; }
    setTimeout(() => { leaf.classList.remove('on'); if(done) v += dir; render(); setA(0); busy = false; }, 560);
  }
  function go(dir){
    if(busy || zoomed) return; const to = v + dir; if(to < 0 || to > N-1) return;
    busy = true; hideHint(); startTurn(dir); void leaf.offsetWidth; endTurn(true, dir);
  }
  function jump(view){ if(busy) return; view = Math.max(0, Math.min(N-1, view)); if(view === v) return;
    if(Math.abs(view - v) === 1) return go(view - v);
    book.classList.add('fade'); setTimeout(() => { v = view; render(); book.classList.remove('fade'); }, 220); }

  /* ---- arrastre ---- */
  let drag = null;
  stage.addEventListener('pointerdown', e => {
    if(busy || e.button > 0) return;
    if(zoomed){ drag = {pan:true, x:e.clientX, y:e.clientY, zx:Z.x, zy:Z.y}; stage.setPointerCapture(e.pointerId); return; }
    const r = book.getBoundingClientRect(); const mid = r.left + r.width/2;
    if(e.clientY < r.top || e.clientY > r.bottom) return;
    const dir = e.clientX > mid ? 1 : -1;
    if(e.clientX < r.left || e.clientX > r.right) return;
    if(v + dir < 0 || v + dir > N-1) return;
    drag = {dir, x:e.clientX, t:Date.now(), moved:false, mid, half:r.width/2};
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', e => {
    if(!drag) return;
    if(drag.pan){ Z.x = drag.zx + e.clientX - drag.x; Z.y = drag.zy + e.clientY - drag.y; clampZ(); applyZ(true); return; }
    if(!drag.moved && Math.abs(e.clientX - drag.x) > 6){ drag.moved = true; busy = true; hideHint(); startTurn(drag.dir); }
    if(drag.moved){ const dx = Math.max(-1, Math.min(1, (e.clientX - drag.mid) / drag.half));
      setA(-Math.acos(dx) * 180/Math.PI); }
  });
  const up = e => {
    if(!drag) return; const d = drag; drag = null;
    if(d.pan) return;
    if(!d.moved){ if(Date.now() - d.t < 350) go(d.dir); return; }
    endTurn(d.dir > 0 ? a < -90 : a > -90, d.dir);
  };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);

  /* ---- zoom ---- */
  let zoomed = false; const Z = {s:1, x:0, y:0};
  function applyZ(inst){ zoomEl.classList.toggle('instant', !!inst); zoomEl.style.transform = `translate(${Z.x}px, ${Z.y}px) scale(${Z.s})`;
    $('#btnZoom').setAttribute('aria-pressed', zoomed); document.body.classList.toggle('zoomed', zoomed); }
  function clampZ(){ const mx = book.offsetWidth*(Z.s-1)/2 + 40, my = book.offsetHeight*(Z.s-1)/2 + 40;
    Z.x = Math.max(-mx, Math.min(mx, Z.x)); Z.y = Math.max(-my, Math.min(my, Z.y)); }
  function toggleZoom(cx, cy){
    if(zoomed){ zoomed = false; Z.s = 1; Z.x = 0; Z.y = 0; }
    else { zoomed = true; Z.s = 2.4; const r = stage.getBoundingClientRect();
      const px = (cx ?? r.left + r.width/2) - (r.left + r.width/2), py = (cy ?? r.top + r.height/2) - (r.top + r.height/2);
      Z.x = -px * (Z.s - 1); Z.y = -py * (Z.s - 1); clampZ();
      [pgL, pgR].forEach(el => { if(el.style.backgroundImage && el.style.backgroundImage !== 'none') el.style.backgroundImage = el.style.backgroundImage; }); }
    applyZ(); hideHint();
  }
  stage.addEventListener('dblclick', e => toggleZoom(e.clientX, e.clientY));
  stage.addEventListener('wheel', e => { if(e.ctrlKey || zoomed){ e.preventDefault(); if((e.deltaY < 0) !== zoomed) toggleZoom(e.clientX, e.clientY); } }, {passive:false});

  /* ---- controles ---- */
  $('#btnPrev').onclick = () => go(-1); $('#btnNext').onclick = () => go(1);
  $('#btnFirst').onclick = () => jump(0); $('#btnLast').onclick = () => jump(N-1);
  $('#btnZoom').onclick = () => toggleZoom();
  $('#tapPrev').onclick = () => go(-1); $('#tapNext').onclick = () => go(1);
  const secs = $('#sections'), list = $('#secList');
  list.innerHTML = [['Tapa',1,1]].concat(SECS).map(([t,a,b],i) => `<li><button data-p="${a}"><span class="n">${String(i).padStart(2,'0')}</span><span class="t">${t}</span><span class="r">${a===b?a:a+'–'+b}</span></button></li>`).join('');
  list.addEventListener('click', e => { const b = e.target.closest('button'); if(!b) return; closeSecs(); jump(viewOf(+b.dataset.p)); });
  function openSecs(){ secs.hidden = false; $('#btnSections').setAttribute('aria-expanded', 'true'); }
  function closeSecs(){ secs.hidden = true; $('#btnSections').setAttribute('aria-expanded', 'false'); }
  $('#btnSections').onclick = openSecs; $('#btnMeta').onclick = openSecs; $('#secClose').onclick = closeSecs;
  secs.addEventListener('click', e => { if(e.target === secs) closeSecs(); });
  addEventListener('keydown', e => {
    if(document.body.classList.contains('libro-on')) return;
    if(!secs.hidden){ if(e.key === 'Escape') closeSecs(); return; }
    if(e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' '){ e.preventDefault(); go(1); }
    else if(e.key === 'ArrowLeft' || e.key === 'PageUp'){ e.preventDefault(); go(-1); }
    else if(e.key === 'Home') jump(0); else if(e.key === 'End') jump(N-1);
    else if(e.key === 'Escape' && zoomed) toggleZoom(); else if(e.key === '+' || e.key === '-') toggleZoom();
  });
  // marcas de secciones en la barra de progreso
  $('#progress').insertAdjacentHTML('beforeend', SECS.map(s => `<i class="tick" style="left:${(s[1]/PAGES*100).toFixed(3)}%"></i>`).join(''));
  const hint = $('#hint'); function hideHint(){ hint.classList.remove('show'); }
  setTimeout(() => hint.classList.add('show'), 900); setTimeout(hideHint, 7000);

  addEventListener('resize', () => { fit(); place(); });
  fit();
  const ir = +new URLSearchParams(location.search).get('ir');
  v = ir ? viewOf(ir) : 0; render();
  window.HBRViewer = { show(view){ v = view; render(); } };
  document.querySelectorAll('img[data-lazy]').forEach(i => i.src = i.dataset.lazy);

  /* ---- libro de entrada y de salida ---- */
  const libro = $('#libro'), body = document.body;
  if(ir){ libro.hidden = true; return; }
  body.classList.add('libro-on');
  const bk = $('#libro .book');
  let lbusy = false;
  function enter(){
    if(lbusy) return; lbusy = true;
    libro.classList.add('opening');
    setTimeout(() => { v = 1; render(); libro.classList.add('off'); body.classList.remove('libro-on');
      setTimeout(() => { lbusy = false; libro.hidden = true; libro.classList.remove('opening'); }, 700); }, 1500);
  }
  function closeBook(){
    if(lbusy) return; lbusy = true;
    libro.classList.remove('in'); libro.classList.add('out', 'opening');
    libro.hidden = false; body.classList.add('libro-on'); void libro.offsetWidth; libro.classList.remove('off');
    setTimeout(() => { libro.classList.remove('opening'); libro.classList.add('back'); lbusy = false; }, 700);
  }
  $('#btnEnter').onclick = enter;
  bk.addEventListener('click', () => libro.classList.contains('out') ? $('#btnAgain').click() : enter());
  $('#btnAgain').onclick = () => { libro.classList.remove('out', 'back'); libro.classList.add('in'); setTimeout(enter, 350); };
  $('#btnClose').onclick = closeBook;
  addEventListener('keydown', e => {
    if(!body.classList.contains('libro-on')) return;
    if(e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight'){ e.preventDefault(); libro.classList.contains('out') ? $('#btnAgain').click() : enter(); }
  });
})();
