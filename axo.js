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

// Orden en que llegan las piezas (0..1 del recorrido) y hacia dónde se van al despiezar
const ORDER = { est:0.00, int:0.12, abe:0.22, fac:0.32, esc:0.50, ins:0.58 };
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a)/(b - a))); return t*t*(3 - 2*t); };

export function initAxo(canvas, scene0, opts = {}){
  const renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:true, powerPreference:'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const root = new THREE.Group(); scene.add(root);
  // modelo en metros: x 0..54, y(three) altura, z = -y(planta)
  root.position.set(-27, 0, 7.5);
  root.add(scene0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d8d4, 1.9));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(-30, 55, 40); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left:-60, right:60, top:60, bottom:-60, near:1, far:200 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  scene.add(sun);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShadowMaterial({ opacity:.2 }));
  ground.rotation.x = -Math.PI/2; ground.position.y = -0.02; ground.receiveShadow = true; scene.add(ground);

  const mats = {
    white: new THREE.MeshStandardMaterial({ color:0xffffff, roughness:.9, metalness:0 }),
    steel: new THREE.MeshStandardMaterial({ color:0xffffff, roughness:.9, metalness:0 }),
    glass: new THREE.MeshStandardMaterial({ color:0xffffff, roughness:.1, metalness:0, transparent:true, opacity:.14, depthWrite:false })
  };
  const lineM = new THREE.LineBasicMaterial({ color:0x8c8c8a, transparent:true, opacity:.55 });
  const lineG = new THREE.LineBasicMaterial({ color:0x8c8c8a, transparent:true, opacity:.3 });
  const parts = [];
  scene0.traverse(o => {
    if(!o.isMesh) return;
    if(o.geometry.index){ const g = o.geometry.toNonIndexed(); o.geometry.dispose(); o.geometry = g; }
    if(!o.geometry.attributes.normal) o.geometry.computeVertexNormals();
    const [cat, L, side, mat] = o.name.split('_');
    const base = mats[mat] || mats.white;
    o.material = base;
    o.castShadow = mat !== 'glass'; o.receiveShadow = mat !== 'glass';
    // aristas finas para leer el blanco sobre blanco, como en la axo
    const ed = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 28), mat === 'glass' ? lineG : lineM);
    o.add(ed);
    const lv = +L || 0;
    // dirección del despiece (en coords. del GLB: x, y altura, z = -planta)
    const d = new THREE.Vector3(0, 0, 0);
    if(cat === 'fac'){ if(side === 'S') d.set(0, 2, 16); else if(side === 'N') d.set(0, 2, -16); else if(side === 'W') d.set(-14, 2, 0); else d.set(14, 2, 0); d.y += lv*5; }
    else if(cat === 'esc') d.set(-6, 0, 22);
    else if(cat === 'ins') d.set(0, 20, 0);
    else d.set(0, 4 + lv*6.5, 0);
    const t0 = ORDER[cat] + lv*0.035 + (cat === 'fac' ? ({S:0, E:.02, N:.04, W:.06}[side] || 0) : 0);
    parts.push({ o, d, t0, home:o.position.clone() });
  });

  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -500, 500);
  let W = 1, H = 1, P = -1, need = true, az = 0;
  function size(){ const r = canvas.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); renderer.setSize(W, H, false); frame(); need = true; }
  function frame(){ const a = W/H, s = (a > 1 ? 58 : 58/Math.min(1.3, a*1.25)) * (1 + (1 - smooth(0, .75, P))*.45); cam.left = -s*a/2; cam.right = s*a/2; cam.top = s/2; cam.bottom = -s/2; cam.updateProjectionMatrix(); }
  function place(){
    // isometría desde el sudoeste que gira despacio con el scroll
    const ang = THREE.MathUtils.degToRad(-146 + P*26 + az), el = THREE.MathUtils.degToRad(30);
    cam.position.set(Math.cos(ang)*Math.cos(el)*100, Math.sin(el)*100 + 6, -Math.sin(ang)*Math.cos(el)*100);
    cam.lookAt(0, 7 + (1 - smooth(0, .75, P))*14, 0);
  }
  function apply(){
    for(const p of parts){
      const e = 1 - smooth(p.t0, p.t0 + .26, P);
      p.o.position.copy(p.home).addScaledVector(p.d, e*e*(opts.mag || 1));
    }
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
