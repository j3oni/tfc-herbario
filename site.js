(() => {
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const page = document.body.dataset.page || 'home';

  const RENDERS = [['img/r/PB_02_xl.jpg','Planta baja · exposición'],['img/r/INT_01_xl.jpg','N1 · doble altura'],['img/r/EXT_01_xl.jpg','Fachada sobre Garzón'],['img/r/INT_02_xl.jpg','Pasarela · N2'],['img/r/INT_03_xl.jpg','Herbario · colección'],['img/r/AZ_01_xl.jpg','Azotea · +17,30']];
  const A3 = ['Portada','Imágenes interiores','Sitio y programa','Plantas y ampliaciones','Cortes y fachadas','Corte integral y detalles'];
  const A3SET = A3.map((t,n) => [`img/l/A3_${n+1}.jpg`, t]);

  /* grilla (tecla G) */
  const grid = $('#grid');
  if(grid){ grid.innerHTML = '<i></i>'.repeat(12);
    const fitGrid = () => { const n = getComputedStyle(document.documentElement).getPropertyValue('--cols').trim() || 12; $$('#grid i').forEach((i,k) => i.hidden = k >= +n); };
    fitGrid(); addEventListener('resize', fitGrid);
    addEventListener('keydown', e => { if((e.key === 'g' || e.key === 'G') && !e.target.closest('input,textarea')) grid.classList.toggle('on'); }); }

  /* link activo */
  $$('.nav a[data-p]').forEach(a => a.classList.toggle('on', a.dataset.p === page));

  /* láminas */
  const wall = $('#wall');
  if(wall) wall.insertAdjacentHTML('beforeend', A3.map((t,n) => { const nn = String(n+1).padStart(2,'0');
    return `<figure class="lam rv d${n%3}" data-n="${n}"><div class="fr"><span class="pin"></span><img src="img/l/A3_${n+1}_m.jpg" alt="${t}" loading="lazy"></div><figcaption class="cap"><b>${nn}</b><span style="flex:1">${t}</span><span>A3</span></figcaption></figure>`; }).join(''));

  /* programa */
  const prog = $('#prog');
  if(prog){ const PROG = [['Planta baja','PB',['Hall principal','Espacio recreativo y exposición','Depósito']],
    ['Nivel 1','+4,85',['Auditorio','Aula','Sala docente','Oficinas','Espacio de estudio en doble altura','Palier']],
    ['Nivel 2','+8,85',['Herbario · colección','Sala de preparado','Palier']],
    ['Nivel 3','+12,85',['Laboratorios','Banco de germoplasma','Terrazas jardín']]];
    prog.insertAdjacentHTML('beforeend', PROG.map(([h,s,l],i) => `<div class="rv d${i%3}"><h3>${h} <span>${s}</span></h3><ul>${l.map((t,j)=>`<li><span class="n">${String(j+1).padStart(2,'0')}</span><span>${t}</span></li>`).join('')}</ul></div>`).join('')); }

  /* referencias de los detalles */
  const li = (n,t) => `<li><span class="n">${n}</span><span>${t}</span></li>`;
  $$('ol.r[data-refs]').forEach(ol => { const R = (window.REFS || {})[ol.dataset.refs] || []; ol.innerHTML = R.map(([n,t]) => li(n,t)).join(''); });

  /* cabecera, barra de lectura, secciones oscuras */
  const top = $('#top'), bar = $('#readbar'), darks = $$('.dark,.imgs,.folder,.foot,.rose,.geo');
  function onScroll(){ const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    top.classList.toggle('solid', (page !== 'home' && !document.querySelector('.ph-hero:not(.light)')) || y > innerHeight - 80);
    const hy = top.offsetHeight*.6; top.classList.toggle('ondark', darks.some(d => { const r = d.getBoundingClientRect(); return r.top < hy && r.bottom > hy; }));
    bar.style.transform = `scaleX(${h > 0 ? y/h : 0})`; }
  addEventListener('scroll', onScroll, {passive:true});

  /* aparición + contadores */
  function count(el){ const to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), t0 = performance.now(), dur = 1400;
    const fmt = v => v.toLocaleString('es-UY', {minimumFractionDigits:dec, maximumFractionDigits:dec});
    (function tick(now){ const k = Math.min(1,(now-t0)/dur), e = 1 - Math.pow(1-k,4); el.textContent = fmt(to*e); if(k < 1) requestAnimationFrame(tick); else el.textContent = fmt(to); })(t0); }
  const io = new IntersectionObserver(es => es.forEach(e => { if(!e.isIntersecting) return; e.target.classList.add('in'); $$('[data-count]', e.target).forEach(count); io.unobserve(e.target); }), {threshold:.14, rootMargin:'0px 0px -6% 0px'});
  $$('.rv').forEach(el => io.observe(el));

  /* manifiesto: las palabras se encienden con el scroll */
  const man = $('.manif');
  if(man){ const p = $('p', man); p.innerHTML = p.textContent.trim().split(/\s+/).map(w => `<span class="wd">${w}</span>`).join(' ');
    const wds = $$('.wd', p);
    const upd = () => { const r = man.getBoundingClientRect(); const t = Math.min(1, Math.max(0, -r.top/(r.height - innerHeight)*1.15)); const n = Math.round(t*wds.length); wds.forEach((w,i) => w.classList.toggle('on', i < n)); };
    addEventListener('scroll', upd, {passive:true}); upd(); }

  /* visor: abre la imagen entera; clic / doble toque acerca en ese punto, rueda o pellizco = zoom gradual, arrastrar = mover */
  const lb = $('#lb'), lbI = $('#lbI'), lbV = $('#lbV'), cur = $('#cur');
  let set = [], k = 0, fitW = 0, fitH = 0; const Z = {s:1, x:0, y:0, max:4};
  const isZ = () => Z.s > 1.01;
  function open(list, n){ set = list; k = n; lb.classList.add('on'); document.body.style.overflow = 'hidden'; show(); }
  function close(){ lb.classList.remove('on'); document.body.style.overflow = ''; }
  function show(){ const [src, t] = set[k]; lbI.style.opacity = 0;
    const im = new Image(); im.onload = () => { if(set[k][0] !== src) return; lbI.src = src; fit(); lbI.style.opacity = 1; }; im.src = src;
    $('#lbN').textContent = String(k+1).padStart(2,'0') + ' / ' + String(set.length).padStart(2,'0'); $('#lbT').textContent = ' · ' + t;
    $('.lb-nav').style.visibility = set.length > 1 ? 'visible' : 'hidden'; }
  const step = d => { k = (k + d + set.length) % set.length; show(); };
  function fit(){ const nw = lbI.naturalWidth, nh = lbI.naturalHeight; if(!nw) return;
    const pad = Math.min(48, innerWidth*.04), vw = lbV.clientWidth - pad*2, vh = lbV.clientHeight - pad;
    const r = Math.min(vw/nw, vh/nh, 1.6); fitW = Math.round(nw*r); fitH = Math.round(nh*r);
    lbI.style.width = fitW + 'px'; lbI.style.height = fitH + 'px'; Z.max = Math.max(3, nw/fitW*1.5); reset(true); }
  function apply(instant){ lbI.style.transition = instant ? 'opacity .3s' : 'opacity .3s, transform .38s cubic-bezier(.22,.61,.36,1)';
    lbI.style.transform = `translate(-50%,-50%) translate(${Z.x}px,${Z.y}px) scale(${Z.s})`; lbV.classList.toggle('z', isZ()); }
  function clampPan(){ const mx = Math.max(0, (fitW*Z.s - lbV.clientWidth)/2), my = Math.max(0, (fitH*Z.s - lbV.clientHeight)/2);
    Z.x = Math.max(-mx, Math.min(mx, Z.x)); Z.y = Math.max(-my, Math.min(my, Z.y)); }
  function reset(instant){ Z.s = 1; Z.x = 0; Z.y = 0; apply(instant); }
  function zoomAt(s, cx, cy, instant){ const r = lbV.getBoundingClientRect(); const px = cx - (r.left + r.width/2), py = cy - (r.top + r.height/2);
    const s2 = Math.max(1, Math.min(Z.max, s)); Z.x = px - (px - Z.x)*(s2/Z.s); Z.y = py - (py - Z.y)*(s2/Z.s); Z.s = s2;
    if(s2 <= 1.001){ Z.x = 0; Z.y = 0; } clampPan(); apply(instant); }
  const pts = new Map(); let g = null, lastTap = 0;
  lbV.addEventListener('pointerdown', e => { pts.set(e.pointerId, {x:e.clientX, y:e.clientY}); try{ lbV.setPointerCapture(e.pointerId); }catch(_){}
    if(pts.size === 1) g = {x:e.clientX, y:e.clientY, zx:Z.x, zy:Z.y, t:Date.now(), moved:false};
    else if(pts.size === 2 && g){ const [a,b] = [...pts.values()]; g.d = Math.hypot(a.x-b.x, a.y-b.y); g.s = Z.s; g.moved = true; } });
  lbV.addEventListener('pointermove', e => { if(!pts.has(e.pointerId) || !g) return; pts.set(e.pointerId, {x:e.clientX, y:e.clientY});
    if(pts.size === 2){ const [a,b] = [...pts.values()]; zoomAt(g.s*Math.hypot(a.x-b.x, a.y-b.y)/g.d, (a.x+b.x)/2, (a.y+b.y)/2, true); return; }
    const dx = e.clientX - g.x, dy = e.clientY - g.y; if(Math.abs(dx) + Math.abs(dy) > 5) g.moved = true;
    if(isZ()){ Z.x = g.zx + dx; Z.y = g.zy + dy; clampPan(); apply(true); } });
  const up = e => { if(!pts.delete(e.pointerId)) return; if(pts.size || !g) return;
    if(!g.moved && Date.now() - g.t < 300){ const touch = e.pointerType === 'touch', now = Date.now();
      if(!touch || now - lastTap < 320){ if(isZ()) reset(); else zoomAt(Math.min(Z.max, 2.6), e.clientX, e.clientY); lastTap = 0; setCur(e); } else lastTap = now; }
    else if(!isZ() && e.pointerType === 'touch'){ const dx = e.clientX - g.x; if(Math.abs(dx) > 60) step(dx < 0 ? 1 : -1); }
    g = null; };
  lbV.addEventListener('pointerup', up); lbV.addEventListener('pointercancel', up);
  lbV.addEventListener('wheel', e => { e.preventDefault(); zoomAt(Z.s*Math.exp(-e.deltaY*.0022), e.clientX, e.clientY, true); setCur(e); }, {passive:false});
  addEventListener('resize', () => { if(lb.classList.contains('on')) fit(); });
  $('#lbX').onclick = close; $('#lbP').onclick = () => step(-1); $('#lbNx').onclick = () => step(1);
  addEventListener('keydown', e => { if(!lb.classList.contains('on')) return;
    if(e.key === 'Escape'){ if(isZ()) reset(); else close(); } else if(e.key === 'ArrowRight') step(1); else if(e.key === 'ArrowLeft') step(-1);
    else if(e.key === '0') reset(); });
  $$('.ph').forEach(f => f.addEventListener('click', () => open(RENDERS, +f.dataset.i)));
  $$('.lam').forEach(f => f.addEventListener('click', () => open(A3SET, +f.dataset.n)));
  $$('[data-lam]').forEach(f => f.addEventListener('click', () => open(A3SET, +f.dataset.lam)));
  // la carpeta: el libro y su botón abren la entrega para hojear
  $$('#book, [data-carpeta]').forEach(f => f.addEventListener('click', e => { e.preventDefault(); open(A3SET, 0); }));
  const DETS = $$('.det .fl img').map(i => [i.dataset.full || i.src, i.alt]);
  $$('.det .fl img').forEach((f,i) => f.addEventListener('click', () => open(DETS, i)));

  /* detalles: se inclinan hacia el mouse */
  $$('.det .fl').forEach(fl => { const im = $('img', fl);
    fl.addEventListener('pointermove', e => { const r = fl.getBoundingClientRect(); const px = (e.clientX - r.left)/r.width - .5, py = (e.clientY - r.top)/r.height - .5;
      im.style.transform = `rotateY(${(px*14).toFixed(2)}deg) rotateX(${(-py*10).toFixed(2)}deg) scale(1.02)`; });
    fl.addEventListener('pointerleave', () => { im.style.transform = ''; }); });

  /* cursor */
  function setCur(e){ const inV = lb.classList.contains('on') && lbV.contains(e.target);
    cur.classList.toggle('zin', inV && !isZ()); cur.classList.toggle('zout', inV && isZ());
    cur.classList.toggle('big', !inV && !!e.target.closest('a,button,.ph,.lam,[data-lam],.det .fl img,.stage')); }
  let idleT; addEventListener('pointermove', e => { if(e.pointerType !== 'mouse') return; cur.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; cur.classList.add('on'); cur.classList.remove('idle'); setCur(e); clearTimeout(idleT); idleT = setTimeout(() => cur.classList.add('idle'), 900); }, {passive:true});
  document.addEventListener('mouseleave', () => cur.classList.remove('on'));

  /* títulos letra por letra */
  $$('.shead h2, .phead h1').forEach(h => { let i = 0; h.innerHTML = h.textContent.split(' ').map(w => `<span class="w">${[...w].map(c => `<span class="ch" style="transition-delay:${(i++)*28}ms">${c}</span>`).join('')}</span>`).join(' '); });
  $$('.phead h1').forEach(h => requestAnimationFrame(() => h.classList.add('in')));

  /* banda de texto */
  const mq = $('#mq');
  function marquee(){ if(!mq) return; const r = mq.parentElement.getBoundingClientRect(); if(r.bottom < 0 || r.top > innerHeight) return; const t = (innerHeight - r.top)/(innerHeight + r.height); mq.style.transform = `translateX(${(-t*35).toFixed(2)}%)`; }
  addEventListener('scroll', marquee, {passive:true}); marquee();

  if($('#ubicacion')){
  /* mapa: del globo al herbario */
  const geo = $('#ubicacion'), HB = [-56.22101, -34.83527];
  const K = [ // t, lon, lat, zoom, pitch, bearing
    [0.00, -62, -18, 1.15, 0, 0],
    [0.22, -58, -30, 3.2, 0, 0],
    [0.42, -56.1, -34.0, 6.4, 20, -6],
    [0.62, -56.19, -34.86, 11.2, 40, -18],
    [0.82, -56.2208, -34.8360, 15.4, 55, 30],
    [1.00, -56.2194, -34.8369, 16.5, 42, 28]];
  // en pantallas verticales el final se corre hacia el herbario para que la pelotita no quede afuera
  if(innerWidth < innerHeight) K[K.length - 1] = [1.00, -56.2206, -34.8360, 15.9, 40, 28];
  const STEPS = [0, .2, .4, .6, .8];
  const ease = x => x < .5 ? 4*x*x*x : 1 - Math.pow(-2*x + 2, 3)/2;
  function cam(p){ let i = 0; while(i < K.length - 2 && p > K[i+1][0]) i++; const a = K[i], b = K[i+1]; const u = ease(Math.min(1, Math.max(0, (p - a[0])/(b[0] - a[0]))));
    const L = j => a[j] + (b[j] - a[j])*u; return {center:[L(1), L(2)], zoom:L(3), pitch:L(4), bearing:L(5)}; }
  const dms = (v, pos, neg) => { const s = v < 0 ? neg : pos; v = Math.abs(v); const d = Math.floor(v), m = Math.floor((v - d)*60), se = Math.round(((v - d)*60 - m)*60); return `${d}°${String(m).padStart(2,'0')}′${String(se).padStart(2,'0')}″ ${s}`; };
  let map = null, mapLoading = false, lastStep = -1, hbDot = null;
  function geoP(){ const r = geo.getBoundingClientRect(); return Math.min(1, Math.max(0, -r.top/(r.height - innerHeight))); }
  function geoUpdate(){ const r = geo.getBoundingClientRect(); if(r.bottom < -100 || r.top > innerHeight*1.5) return;
    if(!map && !mapLoading) loadMap();
    const p = geoP(); let st = 0; STEPS.forEach((v,i) => { if(p >= v - .001) st = i; });
    if(st !== lastStep){ lastStep = st; $$('#geoT h3').forEach((h,i) => h.classList.toggle('on', i === st)); $$('#geoP i').forEach((h,i) => h.classList.toggle('on', i <= st)); $('#geoStep').textContent = `0${st+1} / 05`; }
    const c = cam(p); $('#geoLat').textContent = dms(c.center[1], 'N', 'S'); $('#geoLon').textContent = dms(c.center[0], 'E', 'W');
    const alt = 40075016*Math.cos(c.center[1]*Math.PI/180)/Math.pow(2, c.zoom)*1.2; $('#geoAlt').textContent = alt > 2000 ? `${Math.round(alt/1000).toLocaleString('es-UY')} km` : `${Math.round(alt)} m`;
    if(hbDot) hbDot.getElement().classList.toggle('on', p > .7);
    if(map) map.jumpTo(c); }
  function addCss(h){ const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = h; document.head.appendChild(l); }
  function loadMap(){ mapLoading = true; addCss('https://unpkg.com/maplibre-gl@5.6.0/dist/maplibre-gl.css');
    const sc = document.createElement('script'); sc.src = 'https://unpkg.com/maplibre-gl@5.6.0/dist/maplibre-gl.js';
    sc.onload = initMap; sc.onerror = () => { $('#map').innerHTML = '<div class="nomap">No se pudo cargar el mapa.</div>'; }; document.head.appendChild(sc); }
  // predio de la Facultad de Agronomía (OSM, way 37709730): se ve a color, el resto en grises
  const PREDIO = [[-56.22154,-34.838482],[-56.221471,-34.837348],[-56.221442,-34.836857],[-56.221415,-34.836413],[-56.221322,-34.834873],[-56.22126,-34.834851],[-56.220025,-34.835543],[-56.219682,-34.83583],[-56.218805,-34.836385],[-56.21787,-34.83697],[-56.217504,-34.840823],[-56.22154,-34.838482]];
  const HB0 = [-56.221089, -34.835016]; // esquina 0,0 del modelo (georreferencia de la axo)
  function predioColor(){
    const z = 18, n = 2**z, T = 256;
    const lx = lo => (lo + 180)/360*n, ly = la => { const r = la*Math.PI/180; return (1 - Math.log(Math.tan(r) + 1/Math.cos(r))/Math.PI)/2*n; };
    const ilo = x => x/n*360 - 180, ila = y => 180/Math.PI*Math.atan(Math.sinh(Math.PI - 2*Math.PI*y/n));
    const xs = PREDIO.map(p => lx(p[0])), ys = PREDIO.map(p => ly(p[1]));
    const x0 = Math.floor(Math.min(...xs)), x1 = Math.floor(Math.max(...xs)), y0 = Math.floor(Math.min(...ys)), y1 = Math.floor(Math.max(...ys));
    const cv = document.createElement('canvas'); cv.width = (x1 - x0 + 1)*T; cv.height = (y1 - y0 + 1)*T; const ctx = cv.getContext('2d');
    const jobs = [];
    for(let x = x0; x <= x1; x++) for(let y = y0; y <= y1; y++) jobs.push(new Promise(res => { const im = new Image(); im.crossOrigin = 'anonymous';
      im.onload = () => { ctx.drawImage(im, (x - x0)*T, (y - y0)*T); res(); }; im.onerror = res;
      im.src = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`; }));
    Promise.all(jobs).then(() => {
      ctx.globalCompositeOperation = 'destination-in'; ctx.beginPath();
      PREDIO.forEach((p, i) => { const X = (lx(p[0]) - x0)*T, Y = (ly(p[1]) - y0)*T; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.closePath(); ctx.fill();
      map.addSource('predio-img', {type:'canvas', canvas:cv, animate:false, coordinates:[[ilo(x0), ila(y0)], [ilo(x1 + 1), ila(y0)], [ilo(x1 + 1), ila(y1 + 1)], [ilo(x0), ila(y1 + 1)]]});
      map.addLayer({id:'predio-img', type:'raster', source:'predio-img', paint:{'raster-fade-duration':0, 'raster-saturation':-.1, 'raster-opacity':['interpolate',['linear'],['zoom'],11,0,13.5,1]}}, 'roads');
    });
  }
  function initMap(){
    const pr = {type:'Feature', properties:{}, geometry:{type:'Polygon', coordinates:[PREDIO]}};
    const hb = {type:'FeatureCollection', features:[{type:'Feature', properties:{}, geometry:{type:'Polygon', coordinates:[[[-56.22106,-34.83502],[-56.22109,-34.83551],[-56.22096,-34.83552],[-56.22092,-34.83502],[-56.22106,-34.83502]]]}}]};
    try{
      map = new maplibregl.Map({container:'map', interactive:false, attributionControl:false, fadeDuration:0, maxPitch:75,
        style:{version:8, projection:{type:'globe'},
          sky:{'sky-color':'#000000','horizon-color':'#1a1a1a','fog-color':'#0b0b0b','sky-horizon-blend':.6,'horizon-fog-blend':.6,'fog-ground-blend':.4,'atmosphere-blend':['interpolate',['linear'],['zoom'],0,1,8,.6,12,0]},
          sources:{
            sat:{type:'raster', tiles:['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'], tileSize:256, maxzoom:19},
            omt:{type:'vector', url:'https://tiles.openfreemap.org/planet'},
            hb:{type:'geojson', data:hb}, predio:{type:'geojson', data:pr}},
          layers:[
            {id:'bg', type:'background', paint:{'background-color':'#000'}},
            {id:'sat', type:'raster', source:'sat', paint:{'raster-saturation':-1, 'raster-contrast':.1, 'raster-brightness-max':.9}},
            {id:'roads', type:'line', source:'omt', 'source-layer':'transportation', minzoom:9, filter:['in',['get','class'],['literal',['motorway','trunk','primary','secondary','tertiary']]], paint:{'line-color':'#fff','line-opacity':['interpolate',['linear'],['zoom'],9,.15,14,.35,17,.15],'line-width':['interpolate',['linear'],['zoom'],9,.4,16,1.2]}},
            {id:'bounds', type:'line', source:'omt', 'source-layer':'boundary', filter:['==',['get','admin_level'],2], paint:{'line-color':'#fff','line-opacity':.45,'line-width':.8}},
            {id:'bld', type:'fill-extrusion', source:'omt', 'source-layer':'building', minzoom:14, paint:{'fill-extrusion-color':'#e8e8e8','fill-extrusion-opacity':.55,'fill-extrusion-height':['coalesce',['get','render_height'],6],'fill-extrusion-base':['coalesce',['get','render_min_height'],0]}},
            {id:'predio-line', type:'line', source:'predio', minzoom:12, paint:{'line-color':'#fff','line-opacity':.7,'line-width':1.2,'line-dasharray':[3,2]}}]},
        ...cam(geoP())});
      map.on('error', () => {}); 
      let ready = false; const onReady = () => { if(ready || !map.style || !map.style._loaded) return; ready = true; geoUpdate(); predioColor();
        const el = document.createElement('div'); el.className = 'hbdot'; el.innerHTML = '<i></i><span>Herbario</span>';
        hbDot = new maplibregl.Marker({element:el, anchor:'center'}).setLngLat(HB).addTo(map); geoUpdate(); };
      map.on('style.load', onReady); map.on('load', onReady); map.on('styledata', onReady); map.on('idle', onReady);
    } catch(err){ $('#map').innerHTML = '<div class="nomap">Tu navegador no puede mostrar el mapa 3D.</div>'; }
  }
  addEventListener('scroll', geoUpdate, {passive:true});
  addEventListener('resize', geoUpdate);
  geoUpdate();

  /* axonometría que se arma con el scroll */
  const axS = $("#axo"), AXS = [0, .09, .2, .3, .45, .72];
  let axo = null, axoLoading = false, axStep = -1;
  function axP(){ const r = axS.getBoundingClientRect(); return Math.min(1, Math.max(0, -r.top/(r.height - innerHeight))); }
  function axUpdate(){ const r = axS.getBoundingClientRect(); if(r.bottom < -100 || r.top > innerHeight*2) return;
    if(!axo && !axoLoading){ axoLoading = true;
      import('./axo.js').then(m => m.loadModel('model/herbario.glb').then(sc => { axo = m.initAxo($('#axoC'), sc); $('#axoL').style.opacity = 0; axUpdate(); }))
        .catch(() => { $('#axoL').textContent = 'No se pudo cargar el modelo'; }); }
    const p = axP(); let st = 0; AXS.forEach((v,i) => { if(p >= v - .001) st = i; });
    if(st !== axStep){ axStep = st; $$('#axoT h3').forEach((h,i) => h.classList.toggle('on', i === st)); $$('#axoP i').forEach((h,i) => h.classList.toggle('on', i <= st)); $('#axoStep').textContent = `0${st+1} / 06`; }
    if(axo) axo.set(Math.min(1, p/.9)); }
  addEventListener('scroll', axUpdate, {passive:true}); axUpdate();

  }

  if($('#book')){
  /* libro: se inclina hacia el mouse como una carta */
  const stage = $('.stage'), book = $('#book');
  let fl = 0, raf, hovering = false;
  (function float(t){ if(!hovering){ book.style.setProperty('--fy', (Math.sin(t/1100)*10).toFixed(2)+'px'); } raf = requestAnimationFrame(float); })(0);
  function tilt(cx, cy){ const r = stage.getBoundingClientRect(); const px = (cx - r.left)/r.width, py = (cy - r.top)/r.height;
    book.style.setProperty('--ry', (14 + (px - .5)*44).toFixed(2)+'deg'); book.style.setProperty('--rx', (-(py - .5)*30).toFixed(2)+'deg');
    book.style.setProperty('--gx', (px*100).toFixed(1)+'%'); book.style.setProperty('--gy', (py*100).toFixed(1)+'%');
    book.style.setProperty('--hx', (px*100).toFixed(1)+'%'); book.style.setProperty('--hy', (py*100).toFixed(1)+'%'); }
  stage.addEventListener('pointerenter', () => { hovering = true; book.classList.add('live'); });
  stage.addEventListener('pointermove', e => tilt(e.clientX, e.clientY));
  stage.addEventListener('pointerleave', () => { hovering = false; book.classList.remove('live'); ['--rx','--ry','--gx','--gy','--hx','--hy'].forEach(v => book.style.removeProperty(v)); });

  }

  /* libro chiquito: lleva a la carpeta y se esconde cuando la carpeta (o el pie) está en pantalla */
  const mini = $('#minibook');
  if(mini){
    const carp = $('#carpeta');
    if(carp){ mini.addEventListener('click', e => { e.preventDefault(); carp.scrollIntoView({behavior:'smooth'}); }); }
    const hideOn = [carp, $('.foot')].filter(Boolean);
    const vis = new Set();
    const mio = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target)); mini.classList.toggle('away', vis.size > 0); }, {threshold:.2});
    hideOn.forEach(el => mio.observe(el));
  }

  /* carpeta que pasa hojas sola: cada lámina A3 es un pliego */
  const mag = $('#mag');
  if(mag){
    const SP = A3.map((t,n) => `img/l/A3_${n+1}_g.jpg`);
    SP.forEach(u => { const im = new Image(); im.src = u; });
    let s = 0;
    const bg = (el, u, side) => { el.style.backgroundImage = `url("${u}")`; el.style.backgroundPosition = side === 'l' ? '0 0' : '100% 0'; };
    const at = n => SP[n % SP.length];
    const lf = $('#magLf'), num = $('#magN');
    const label = () => { if(num) num.textContent = String(s % SP.length + 1).padStart(2,'0') + ' / ' + String(SP.length).padStart(2,'0'); };
    function rest(){ lf.classList.remove('go'); void lf.offsetWidth;
      bg($('#magL'), at(s), 'l'); bg($('#magR'), at(s), 'r'); bg($('#magF'), at(s), 'r'); bg($('#magB'), at(s+1), 'l'); label(); }
    function turn(){ bg($('#magR'), at(s+1), 'r'); lf.classList.add('go'); setTimeout(() => { s++; rest(); }, 1560); }
    rest();
    let tm;
    new IntersectionObserver(es => es.forEach(e => { clearInterval(tm); if(e.isIntersecting && !matchMedia('(prefers-reduced-motion:reduce)').matches) tm = setInterval(turn, 3400); }), {threshold:.3}).observe(mag);
    $('[data-mag]').addEventListener('click', e => { e.preventDefault(); open(A3SET, s % SP.length); });
  }

  onScroll();
})();
