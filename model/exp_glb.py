import bpy, bmesh, sys, json, math
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath='/mnt/project-files/herbario_modelo/herbario_modelo_completo.blend')
SKIP_ROOT={'ENTORNO'}
SKIP_SUB={'ESTRUCTURA-Fundaciones','ESTRUCTURA-Subsuelo','FACHADA-Herrajes','FACHADA-Burletes','FACHADA-Roller','INTERIOR-Banos','FACHADA-Perfileria_aluminio'}
GLASS=('Vidrio','vidrio','Vidriado','Panos_fijos')
CAT={'ESTRUCTURA':'est','FACHADA':'fac','ESCALERA_88WS':'esc','ABERTURAS':'abe','INTERIOR':'int','INSTALACIONES':'ins'}
# decimar por objeto (las cajas simples quedan intactas)
RATIO=float(sys.argv[-1]) if len(sys.argv)>1 and sys.argv[-1][0].isdigit() else 0.3
for o in bpy.data.objects:
    if o.type=='MESH' and len(o.data.polygons)>3000 and 'oseta' not in o.name:
        md=o.modifiers.new('dec','DECIMATE'); md.ratio=RATIO
dg=bpy.context.evaluated_depsgraph_get(); dg.update()
groups={}
def lvl(z):
    for i,t in enumerate([4.45,8.45,12.45,16.45]):
        if z<t: return i
    return 4
for o in bpy.data.objects:
    if o.type!='MESH': continue
    r=o; chain=[]
    while r.parent: chain.append(r.parent.name); r=r.parent
    root=r.name; sub=chain[-2] if len(chain)>=2 else root
    if root in SKIP_ROOT or sub in SKIP_SUB: continue
    cs=[o.matrix_world@Vector(c) for c in o.bound_box]
    mn=Vector([min(c[i] for c in cs) for i in range(3)]); mx=Vector([max(c[i] for c in cs) for i in range(3)])
    if (mx-mn).length<0.15: continue
    if mx.z<-0.02: continue
    if root=='INSTALACIONES' and (mx-mn).length<0.6: continue
    if sub=='INSTALACIONES-Chiller_azotea' and any(k in o.name for k in ('TE_ARQ_cerco','platea','Platea','loseta','TE_ARQ_T','TE_ARQ_F')): continue
    cen=(mn+mx)/2
    cat=CAT[root]
    glass=any(g in sub or g in o.name for g in GLASS) or 'ladrillo_vidrio' in sub
    mat='glass' if glass else ('steel' if cat=='est' else 'white')
    L=lvl(mn.z+0.05)
    if cat=='fac':
        if mx.y<0.5: side='S'
        elif mn.y>14.5: side='N'
        elif mx.x<0.5: side='W'
        else: side='E'
    elif cat=='esc': side='S'; 
    else: side='C'
    if cat=='esc': L=0
    key=f"{cat}_{L}_{side}_{mat}"
    ev=o.evaluated_get(dg); me=ev.to_mesh()
    g=groups.setdefault(key,bmesh.new())
    me.transform(o.matrix_world)
    g.from_mesh(me)
    ev.to_mesh_clear()
# recinto del chiller: cilindro de H.A. (centro 27,01/6,88, R 3,20, e 0,20, h 2,80 sobre +17,30, puerta 1,10 hacia +x)
cx,cy,R,e,z0,h=27.01,6.88,3.20,0.20,17.30,2.80
gap=0.55/R; N=72
bm=bmesh.new(); rings=[]
for i in range(N+1):
    a=gap+(2*math.pi-2*gap)*i/N
    ca,sa=math.cos(a),math.sin(a)
    rings.append([bm.verts.new((cx+r*ca,cy+r*sa,z)) for r,z in ((R,z0),(R,z0+h),(R-e,z0+h),(R-e,z0))])
for i in range(N):
    A,B=rings[i],rings[i+1]
    for k in range(4): bm.faces.new((A[k],B[k],B[(k+1)%4],A[(k+1)%4]))
bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
cyl=groups.setdefault('ins_4_C_white',bmesh.new())
tmp=bpy.data.meshes.new('cyl'); bm.to_mesh(tmp); bm.free(); cyl.from_mesh(tmp)
# build objects
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
mats={}
for n,c,a in [('white',(0.92,0.92,0.91,1),1),('steel',(0.42,0.42,0.42,1),1),('glass',(0.55,0.6,0.62,1),0.35)]:
    m=bpy.data.materials.new(n); m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=c; b.inputs['Roughness'].default_value=0.8; b.inputs['Alpha'].default_value=a
    mats[n]=m
tot=0; info={}
for key,bm in groups.items():
    bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,-0.15),plane_no=(0,0,1),clear_inner=True)
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=0.002)
    bmesh.ops.dissolve_limit(bm,angle_limit=math.radians(2),verts=bm.verts,edges=bm.edges)
    bmesh.ops.triangulate(bm,faces=bm.faces)
    me=bpy.data.meshes.new(key); bm.to_mesh(me); bm.free()
    ob=bpy.data.objects.new(key,me); bpy.context.scene.collection.objects.link(ob)
    me.materials.append(mats[key.split('_')[-1]])
    n0=len(me.polygons)
    n1=len(me.polygons); tot+=n1; info[key]=(n0,n1)
    for p in me.polygons: p.use_smooth=False; p.material_index=0
for k,v in sorted(info.items()): print(k,v)
print('TOTAL',tot)
bpy.ops.export_scene.gltf(filepath='/tmp/claude-0/glb/herbario.glb',export_format='GLB',export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=7,export_normals=False,export_texcoords=False,export_yup=True)
