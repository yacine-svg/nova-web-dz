"""Light version of villa.py for the browser: python3 villa_glb.py out.glb (then compress, see README)"""
import sys, os
DEST=os.path.abspath(sys.argv[1]); here=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,here)
sys.argv=["villa","dusk","640","1","unused.png"]
s=open(os.path.join(here,"villa.py")).read().split("# ------- sea and mountains")[0]
def r(a,b):
    global s
    assert a in s,a; s=s.replace(a,b)
import glb; s=glb.fewer(glb.plain(s))
r("; water.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.9","")
r("range(620)","range(230)"); r("k<430","k<150")
r("random.uniform(-26,26)","random.uniform(-13.5,25.5)"); r("random.uniform(-25,-9.4)","random.uniform(-17,-9.4)"); r("random.uniform(-9,26)","random.uniform(-9,14.5)")
r("subdivisions=5","subdivisions=3")
# a cut block of ground, like a real maquette
r("grid(260,200,-90,90,-34,110,hill,soil)","""
_h=hill
def hill(x,y): return max(_h(x,y),-2.4+.35*noise.noise(Vector((x*.3,y*.3,9))))
nx,ny,x0,x1,y0,y1=64,52,-14.5,26.5,-18,15.5
v=[(x0+(x1-x0)*i/nx,y0+(y1-y0)*j/ny) for j in range(ny+1) for i in range(nx+1)]; top=[(x,y,hill(x,y)) for x,y in v]
mesh('ground',top,[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)],soil,True)
ring=[i for i in range(nx+1)]+[j*(nx+1)+nx for j in range(1,ny+1)]+[ny*(nx+1)+i for i in range(nx-1,-1,-1)]+[j*(nx+1) for j in range(ny-1,0,-1)]
n=len(ring); mesh('cut',[top[k] for k in ring]+[(*v[k],-4) for k in ring],[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)],mat('cut',(.36,.27,.19),.95))
""")
exec(compile(s,"villa","exec"))
bpy.context.view_layer.update()
bpy.ops.object.select_all(action='DESELECT')
for o in list(bpy.data.objects):
    if o.type=='CURVE': o.select_set(True); bpy.context.view_layer.objects.active=o
bpy.ops.object.convert(target='MESH')
# groups: everything resting above the ground floor can be lifted off in the viewer
groups={}
for g in("site","rdc","etage"):
    e=bpy.data.objects.new(g,None); col.objects.link(e); groups[g]=e
for o in list(bpy.data.objects):
    if o.type!='MESH': continue
    zs=[(o.matrix_world@Vector(c)) for c in o.bound_box]; lo=min(p.z for p in zs); x=sum(p.x for p in zs)/8; y=sum(p.y for p in zs)/8
    m=o.data.materials[0].name
    g="site"
    if m not in("olive","cypress","shrub","lav","dry","bark","rock","soil","cut","water","paving") and 2<x<21 and -3<y<8.6: g="etage" if lo>=3.65 else "rdc"
    o.parent=groups[g]
glb.export(DEST)

