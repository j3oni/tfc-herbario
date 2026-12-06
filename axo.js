// Axonometría que se arma con el scroll (three.js + GLB con Draco)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

export const DRACO = 'https://unpkg.com/three@0.170.0/examples/jsm/libs/draco/gltf/';

export function loadModel(url){
  const dl = new DRACOLoader().setDecoderPath(DRACO);
  const gl = new GLTFLoader().setDRACOLoader(dl);
  return gl.loadAsync(url).then(g => g.scene);
}

// La estructura está desde el principio; el resto entra desde los costados (0..1 del recorrido)
const ORDER = { est:-1, int:0.10, abe:0.22, fac:0.33, esc:0.50, ins:0.58 };
const DUR = 0.2;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a)/(b - a))); return t*t*(3 - 2*t); };

export function initAxo(canvas, scene0, opts = {}){
  // celus: menos píxeles y sombra más chica (el modelo es el mismo)
  const LITE = matchMedia('(max-width:760px), (pointer:coarse)').matches || (navigator.deviceMemory || 8) <= 4;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:true, powerPreference: LITE ? 'default' : 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, LITE ? 1.5 : 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = LITE ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const root = new THREE.Group(); scene.add(root);
  // modelo en metros: x 0..54, y(three) altura, z = -y(planta)
  root.position.set(-27, 0, 7.5);
  root.add(scene0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d8d4, 1.9));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(-30, 55, 40); sun.castShadow = true;
  sun.shadow.mapSize.set(LITE ? 1024 : 2048, LITE ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left:-60, right:60, top:60, bottom:-60, near:1, far:200 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  scene.add(sun);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShadowMaterial({ opacity:.2 }));
  ground.rotation.x = -Math.PI/2; ground.position.y = -0.02; ground.receiveShadow = true; scene.add(ground);

  const base = {
    white: new THREE.MeshStandardMaterial({ color:0xffffff, roughness:.9, metalness:0 }),
    glass: new THREE.MeshStandardMaterial({ color:0xffffff, roughness:.1, metalness:0, transparent:true, opacity:.14, depthWrite:false })
  };
  base.steel = base.white;
  const lineBase = { s: new THREE.LineBasicMaterial({ color:0x8c8c8a, transparent:true, opacity:.55 }), g: new THREE.LineBasicMaterial({ color:0x8c8c8a, transparent:true, opacity:.3 }) };
  // materiales por categoría para poder fundir cada grupo mientras entra
  const cache = {}, groups = {};
  function matFor(cat, mat){
    const k = cat + mat; if(cache[k]) return cache[k];
    const m = (base[mat] || base.white).clone(), l = (mat === 'glass' ? lineBase.g : lineBase.s).clone();
    m.userData.o = m.opacity; l.userData.o = l.opacity;
    (groups[cat] = groups[cat] || []).push(m, l);
    return cache[k] = { m, l };
  }
  const parts = [];
  scene0.traverse(o => {
    if(!o.isMesh) return;
    if(o.geometry.index){ const g = o.geometry.toNonIndexed(); o.geometry.dispose(); o.geometry = g; }
    if(!o.geometry.attributes.normal) o.geometry.computeVertexNormals();
    const [cat, L, side, mat] = o.name.split('_');
    const mm = matFor(cat, mat);
    o.material = mm.m;
    o.castShadow = mat !== 'glass'; o.receiveShadow = mat !== 'glass';
    // aristas finas para leer el blanco sobre blanco, como en la axo
    o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 28), mm.l));
    const lv = +L || 0;
    // de dónde entra cada pieza (coords. del GLB: x largo, y altura, z = -planta; sur = +z)
    const d = new THREE.Vector3(0, 0, 0), sgn = lv % 2 ? 1 : -1;
    if(cat === 'fac'){ if(side === 'S') d.set(0, 0, 46); else if(side === 'N') d.set(0, 0, -46); else if(side === 'W') d.set(-70, 0, 0); else d.set(70, 0, 0); }
    else if(cat === 'int') d.set(70*sgn, 0, 0);
    else if(cat === 'abe') d.set(-70*sgn, 0, 0);
    else if(cat === 'esc') d.set(-8, 0, 50);
    else if(cat === 'ins') d.set(0, 34, 0);
    const t0 = ORDER[cat] + lv*0.025 + (cat === 'fac' ? ({S:0, E:.02, N:.04, W:.06}[side] || 0) : 0);
    parts.push({ o, d, t0, cat, home:o.position.clone() });
  });

  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -500, 500);
  let W = 1, H = 1, P = -1, need = true, az = 0;
  function size(){ const r = canvas.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); renderer.setSize(W, H, false); frame(); need = true; }
  function frame(){ const a = W/H, s = (a > 1 ? 58 : 58/Math.min(1.3, a*1.25)) * (1 + (1 - smooth(0, .8, P))*.12); cam.left = -s*a/2; cam.right = s*a/2; cam.top = s/2; cam.bottom = -s/2; cam.updateProjectionMatrix(); }
  function place(){
    // isometría desde el sudoeste que gira despacio con el scroll
    const ang = THREE.MathUtils.degToRad(-146 + P*26 + az), el = THREE.MathUtils.degToRad(30);
    cam.position.set(Math.cos(ang)*Math.cos(el)*100, Math.sin(el)*100 + 6, -Math.sin(ang)*Math.cos(el)*100);
    cam.lookAt(0, 8, 0);
  }
  function apply(){
    const vis = {};
    for(const p of parts){
      if(p.t0 < 0){ p.o.visible = true; continue; }
      const e = 1 - smooth(p.t0, p.t0 + DUR, P);
      p.o.visible = e < .999;
      p.o.position.copy(p.home).addScaledVector(p.d, e*e*(opts.mag || 1));
      vis[p.cat] = Math.max(vis[p.cat] || 0, 1 - e);
    }
    // fundido de cada grupo mientras viaja; al llegar queda opaco
    for(const c in groups){ if(c === 'est') continue; const f = Math.min(1, (vis[c] || 0)*1.6);
      for(const m of groups[c]){ const solid = m.isMeshStandardMaterial && m.userData.o === 1;
        if(solid){ const t = f < 1; if(m.transparent !== t){ m.transparent = t; m.depthWrite = !t; m.needsUpdate = true; } }
        m.opacity = m.userData.o*f; } }
  }
  function render(){ frame(); place(); apply(); renderer.render(scene, cam); }
  let raf = 0;
  function loop(){ raf = 0; if(need){ need = false; render(); } }
  addEventListener('resize', size); size(); render();
  return {
    set(p, extraAz = 0){ if(Math.abs(p - P) < 1e-4 && extraAz === az) return; P = p; az = extraAz; need = true; if(!raf) raf = requestAnimationFrame(loop); },
    render
  };
}

// Capa de MapLibre con el modelo (three.js comparte el contexto WebGL del mapa)
export function modelLayer(map, model, origin){
  const camera = new THREE.Camera(), scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9a9a9a, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(-40, 60, 30); scene.add(sun);
  const mats = {
    white: new THREE.MeshStandardMaterial({ color:0xffffff, roughness:.9 }),
    steel: new THREE.MeshStandardMaterial({ color:0xffffff, roughness:.9 }),
    glass: new THREE.MeshStandardMaterial({ color:0xffffff, roughness:.1, transparent:true, opacity:.18, depthWrite:false })
  };
  const drop = [];
  model.traverse(o => { if(!o.isMesh) return;
    const [cat, L] = o.name.split('_'); if((cat === 'int' && L !== '4') || cat === 'abe'){ drop.push(o); return; }
    if(o.geometry.index){ const g = o.geometry.toNonIndexed(); o.geometry.dispose(); o.geometry = g; }
    if(!o.geometry.attributes.normal) o.geometry.computeVertexNormals();
    o.material = mats[o.name.split('_')[3]] || mats.white; });
  drop.forEach(o => o.removeFromParent());
  // GLB: x = eje largo, y = altura, z = -(eje corto). Girado -93° para calzar en el predio (georreferencia de la axo)
  const g = new THREE.Group(); g.rotation.y = THREE.MathUtils.degToRad(-93); g.scale.setScalar(1); g.add(model); scene.add(g);
  let renderer;
  return {
    id:'hb-model', type:'custom', renderingMode:'3d',
    onAdd(m, gl){ renderer = new THREE.WebGLRenderer({ canvas:m.getCanvas(), context:gl, antialias:true }); renderer.autoClear = false; renderer.outputColorSpace = THREE.SRGBColorSpace; },
    render(gl, args){
      if(map.getZoom() < 13) return;
      try{
      const mm = map.transform.getMatrixForModel(origin, 0);
      camera.projectionMatrix = new THREE.Matrix4().fromArray(args.defaultProjectionData.mainMatrix).multiply(new THREE.Matrix4().fromArray(mm));
      renderer.resetState(); renderer.render(scene, camera);
      }catch(e){ if(!this._e){ this._e = 1; console.warn('modelo', e.message, e.stack); } }
    }
  };
}
