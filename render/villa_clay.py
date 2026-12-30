"""Original scene: Mediterranean villa above a bay. usage: villa.py dusk|night width samples out.png"""
import bpy, sys, math, random
from mathutils import Vector, noise
mode,W,S,OUT=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
NIGHT=mode=="night"
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; col=sc.collection
HAZE=(0.022,0.034,0.062) if NIGHT else (0.86,0.52,0.32)

def mat(name,color,rough=.7,metal=0,bump=0,bscale=8,var=0,haze=0,trans=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links
    b=next(x for x in n if x.type=='BSDF_PRINCIPLED'); out=next(x for x in n if x.type=='OUTPUT_MATERIAL')
    b.inputs['Base Color'].default_value=(*color,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if bump or var:
        g=n.new('ShaderNodeNewGeometry'); t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=bscale; t.inputs['Detail'].default_value=8
        l.new(g.outputs['Position'],t.inputs['Vector'])
        if bump:
            bu=n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=bump; bu.inputs['Distance'].default_value=.05
            l.new(t.outputs[0],bu.inputs['Height']); l.new(bu.outputs[0],b.inputs['Normal'])
        if var:
            r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.3; r.color_ramp.elements[1].position=.7
            r.color_ramp.elements[0].color=(*[c*(1-var) for c in color],1); r.color_ramp.elements[1].color=(*[min(1,c*(1+var)) for c in color],1)
            l.new(t.outputs[0],r.inputs[0]); l.new(r.outputs[0],b.inputs['Base Color'])
    sh=b.outputs[0]
    if trans:
        tr=n.new('ShaderNodeBsdfTranslucent'); tr.inputs[0].default_value=(*[min(1,c*1.6) for c in color],1)
        mx=n.new('ShaderNodeMixShader'); mx.inputs[0].default_value=trans; l.new(sh,mx.inputs[1]); l.new(tr.outputs[0],mx.inputs[2]); sh=mx.outputs[0]
    if haze:
        cd=n.new('ShaderNodeCameraData'); ma=n.new('ShaderNodeMath'); ma.operation='DIVIDE'; ma.inputs[1].default_value=-haze
        ex=n.new('ShaderNodeMath'); ex.operation='EXPONENT'; iv=n.new('ShaderNodeMath'); iv.operation='SUBTRACT'; iv.inputs[0].default_value=1
        em=n.new('ShaderNodeEmission'); em.inputs[0].default_value=(*HAZE,1); mx=n.new('ShaderNodeMixShader')
        l.new(cd.outputs['View Distance'],ma.inputs[0]); l.new(ma.outputs[0],ex.inputs[0]); l.new(ex.outputs[0],iv.inputs[1]); l.new(iv.outputs[0],mx.inputs[0])
        l.new(sh,mx.inputs[1]); l.new(em.outputs[0],mx.inputs[2]); sh=mx.outputs[0]
    l.new(sh,out.inputs['Surface']); return m
def emit(name,c,s):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; n.clear()
    e=n.new('ShaderNodeEmission'); e.inputs[0].default_value=(*c,1); e.inputs[1].default_value=s; o=n.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(e.outputs[0],o.inputs[0]); return m
def glass():
    m=bpy.data.materials.new('glass'); m.use_nodes=True; n=m.node_tree.nodes; n.clear(); l=m.node_tree.links
    t=n.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value=(.93,.95,.94,1); g=n.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value=.02
    f=n.new('ShaderNodeFresnel'); f.inputs[0].default_value=1.45; x=n.new('ShaderNodeMixShader'); o=n.new('ShaderNodeOutputMaterial')
    l.new(f.outputs[0],x.inputs[0]); l.new(t.outputs[0],x.inputs[1]); l.new(g.outputs[0],x.inputs[2]); l.new(x.outputs[0],o.inputs[0]); return m

plaster=mat('plaster',(.80,.73,.64),.85,bump=.25,bscale=6,var=.05)
stone=mat('stone',(.42,.35,.28),.9,bump=.9,bscale=3.5,var=.35)
paving=mat('paving',(.58,.51,.43),.55,bump=.2,bscale=5,var=.12)
wood=mat('wood',(.30,.15,.07),.5,var=.3,bscale=3,bump=.1)
frame=mat('frame',(.025,.022,.02),.4,.6)
fabric=mat('fabric',(.74,.68,.60),.95)
rockm=mat('rock',(.36,.31,.26),.95,bump=1,bscale=1.6,var=.4)
soil=mat('soil',(.20,.17,.10),1,bump=1,bscale=1.2,var=.4,haze=1500)
mount=mat('mount',(.26,.21,.17),1,bump=1,bscale=.03,var=.45,haze=2900)
leafO=mat('olive',(.13,.16,.075),.7,trans=.35); leafC=mat('cypress',(.045,.075,.03),.8,trans=.2)
leafS=mat('shrub',(.17,.15,.06),.8,trans=.35); lav=mat('lav',(.20,.15,.21),.8,trans=.3)
bark=mat('bark',(.12,.085,.06),1,bump=1,bscale=8)
G=glass(); lamp=emit('lamp',(1,.60,.27),14 if NIGHT else 16); strip=emit('strip',(1,.60,.28),9 if NIGHT else 7)

def mesh(name,v,f,m,smooth=False,loc=(0,0,0)):
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=bpy.data.objects.new(name,me); o.location=loc; col.objects.link(o); return o
def box(x0,x1,y0,y1,z0,z1,m,bev=.02):
    v=[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)]
    o=mesh('b',v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m)
    if bev:
        b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=2
    return o
def arch(cx,w,h,z0=0,seg=20):
    r=w/2; s=h-r
    return [(cx-r,z0),(cx+r,z0)]+[(cx+r*math.cos(a),z0+s+r*math.sin(a)) for a in [math.pi*i/seg for i in range(seg+1)]]
def wall(outline,holes,y,th,m,rotz=0,loc=(0,0)):
    cu=bpy.data.curves.new('w','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=th/2; cu.bevel_depth=.015
    for poly in [outline]+holes:
        s=cu.splines.new('POLY'); s.points.add(len(poly)-1)
        for p,(a,b) in zip(s.points,poly): p.co=(a,b,0,1)
        s.use_cyclic_u=True
    cu.materials.append(m); o=bpy.data.objects.new('w',cu); o.rotation_euler=(math.pi/2,0,rotz); o.location=(loc[0],y+loc[1],0); col.objects.link(o)
rect=lambda a,b,c,d:[(a,c),(b,c),(b,d),(a,d)]
def alight(loc,size,e,c=(1,.62,.32),rot=(0,0,0)):
    d=bpy.data.lights.new('a','AREA'); d.size=size; d.energy=e; d.color=c; o=bpy.data.objects.new('a',d); o.location=loc; o.rotation_euler=rot; col.objects.link(o)

# ------- villa: ground floor arcade + floating upper floor
X0,X1=2.6,17.5
box(-6,24,-13,9,-1.2,0,paving,.05)
cs=[4.15+i*2.55 for i in range(5)]
wall(rect(X0,X1,0,3.7),[arch(c,2.0,3.05) for c in cs],0,.42,plaster)
wall(rect(0,7.6,0,3.7),[arch(1.9,2.0,3.05),arch(5.4,2.0,3.05)],0,.42,plaster,rotz=math.pi/2,loc=(X0+.21,.2))
box(X0,X1,7.6,8,0,3.7,plaster); box(X1-.4,X1,0,8,0,3.7,plaster)
box(X0+.3,X1-.3,2.6,7.7,.0,.03,wood)
box(X0-.55,X1+.4,-.75,8.4,3.7,4.02,plaster,.04)
# glass line set back behind the arcade
box(X0+.5,X1-.4,2.5,2.52,0,3.6,G,0)
for i in range(11): box(X0+.5+i*1.4,X0+.55+i*1.4,2.44,2.56,0,3.6,frame,0)
box(X0+.4,X1-.4,7.3,7.5,0,3.6,wood,0)
# interior
for i in range(4):
    x=4.6+i*3.4
    box(x,x+2.3,4.4,5.4,.18,.5,fabric,.08); box(x,x+2.3,5.2,5.5,.4,.95,fabric,.08); box(x+.5,x+1.7,3.4,4.0,.3,.36,wood)
    alight((x+1,4.6,3.55),1.5,95 if NIGHT else 130)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.2,location=(x+1.1,4.2,2.5)); bpy.context.object.data.materials.append(lamp)
    box(x+1.09,x+1.11,4.19,4.21,2.6,3.7,frame,0)
for c in cs: alight((c,1.3,3.5),.6,16 if NIGHT else 24)
box(X0+.4,X1-.5,7.24,7.28,3.3,3.38,strip,0)
# upper floor
U0,U1=5.4,19.5; Z=4.02
box(U0-.9,U1,-1.9,7.2,Z,Z+.28,plaster,.04)
box(U0-1.3,U1,-2.3,7.6,Z+3.35,Z+3.72,plaster,.04)
box(U0-1.1,U1,-2.1,7.3,Z+3.31,Z+3.35,wood,0)
box(U0,U1,5.9,6.1,Z+.2,Z+3.4,wood,0); box(13.4,U1,-.4,6,Z+.2,Z+3.4,stone,.03)
box(U0+.1,13.4,.5,.52,Z+.28,Z+3.3,G,0); box(U0+.1,U0+.12,.5,6,Z+.28,Z+3.3,G,0)
for i in range(6): box(U0+.08+i*1.62,U0+.14+i*1.62,.44,.56,Z+.28,Z+3.3,frame,0)
for (x,y) in ((U0-.7,-1.7),(13.2,-1.7)): box(x,x+.14,y,y+.14,Z+.28,Z+3.35,frame,0)
box(U0-.8,13.4,-1.83,-1.81,Z+.28,Z+1.25,G,0); box(U0-.8,13.4,-1.86,-1.79,Z+1.25,Z+1.29,frame,0)
# carved screen: pattern of small arches lit from behind
holes=[arch(13.95+.52*i+(.26 if j%2 else 0),.34,.5,Z+.6+j*.62,8) for j in range(4) for i in range(10)]
wall(rect(13.5,U1,Z+.28,Z+3.35),holes,-.75,.09,wood)
box(13.6,U1,-.5,-.48,Z+.3,Z+3.3,emit('screen',(1,.55,.22),2.2 if NIGHT else 2.6),0)
for i in range(3):
    alight((U0+1.4+i*2.6,3,Z+3.2),1.4,95 if NIGHT else 120)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.17,location=(U0+1.4+i*2.6,2.6,Z+2.3)); bpy.context.object.data.materials.append(lamp)
box(U0+1,U0+4,3.4,4.6,Z+.3,Z+.75,fabric,.1); box(U0+5.2,U0+7.4,3.6,4.8,Z+.3,Z+.8,fabric,.1)
box(U0-1.05,13.4,-2.05,-2.0,Z+3.25,Z+3.3,strip,0)
# ------- pool, loungers
water=mat('water',(.05,.17,.18),.03,bump=.35,bscale=1.1); water.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.9
box(-3.2,15,-8.6,-3.6,.02,.05,water,0)
box(-3.5,15.3,-8.95,-8.6,0,.14,plaster); box(-3.5,15.3,-3.6,-3.3,0,.14,plaster); box(-3.5,-3.2,-8.6,-3.6,0,.14,plaster)
if NIGHT:
    for x in(0,5,10): alight((x,-4,.4),1.6,30,(.25,.8,.9),(0,0,0))
for x in(-3.6,-1.5):
    box(x,x+.8,-2.6,-.8,.22,.32,wood); box(x+.03,x+.77,-2.55,-1.2,.32,.44,fabric,.05)
    o=box(-.37,.37,0,.75,0,.12,fabric,.05); o.location=(x+.4,-1.2,.38); o.rotation_euler=(math.radians(42),0,0)
for x in(-4.6,1.6,16.4): # lanterns
    box(x,x+.24,-9.5,-9.26,0,.5,frame,0); box(x+.03,x+.21,-9.53,-9.51,.08,.42,lamp,0)
# ------- plants
def leaves(name,pts,size,m,up=0):
    v=[];f=[]
    for p in pts:
        a=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1)+up)).normalized(); b=a.orthogonal().normalized(); s=size*random.uniform(.6,1.4); i=len(v)
        p=Vector(p); v+=[p,p+a*s*.5+b*s*.2,p+a*s,p+a*s*.5-b*s*.2]; f.append((i,i+1,i+2,i+3))
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(x) for x in v],[],f); me.materials.append(m); return me
def inst(me,loc,s=1,r=None,sz=None):
    o=bpy.data.objects.new('i',me); o.location=loc; o.scale=(s,s,sz or s); o.rotation_euler=(0,0,random.uniform(0,6.3) if r is None else r); col.objects.link(o); return o
def ball(c,r,n):
    out=[]
    for _ in range(n):
        d=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized(); out.append(Vector(c)+d*r*(random.random()**.4)*(1+.35*noise.noise(d*3+Vector(c))))
    return out
def limb(a,b,r0,r1,acc):
    a=Vector(a);b=Vector(b);d=(b-a).normalized();u=d.orthogonal().normalized();w=d.cross(u);v,f=acc;n=7;steps=6;base=len(v)
    for i in range(steps+1):
        t=i/steps;c=a.lerp(b,t)+Vector((noise.noise(a*3+Vector((t*3,0,0))),noise.noise(b*3+Vector((0,t*3,0))),0))*.28*math.sin(t*math.pi)*(b-a).length*.5;r=r0+(r1-r0)*t
        v+=[tuple(c+(u*math.cos(k*2*math.pi/n)+w*math.sin(k*2*math.pi/n))*r) for k in range(n)]
    f+=[(base+i*n+k,base+i*n+(k+1)%n,base+(i+1)*n+(k+1)%n,base+(i+1)*n+k) for i in range(steps) for k in range(n)]
def olive(seed):
    random.seed(seed); acc=([],[]); limb((0,0,-.3),(.15,0,1.5),.24,.16,acc); pts=[]
    for k in range(11):
        a=k*2.4; R=random.uniform(.6,1.9); e=(math.cos(a)*R,math.sin(a)*R,random.uniform(2.3,3.9)); limb((.15,0,1.45),e,.09,.025,acc); pts+=ball(e,random.uniform(.6,.95),2600)
    me=bpy.data.meshes.new('t'); me.from_pydata(*[acc[0],[],acc[1]]); me.materials.append(bark); return me,leaves('ol',pts,.13,leafO)
olives=[olive(s) for s in(1,2,3)]
def putolive(i,loc,s):
    r=random.uniform(0,6); inst(olives[i][0],loc,s,r); inst(olives[i][1],loc,s,r)
random.seed(4); pts=[]
for _ in range(42000):
    t=random.random()**.8; z=t*7; R=.62*math.sin(min(1,(t+.06)*3.2)*math.pi/2)*(1-t)**.55*(1+.25*noise.noise(Vector((z*2,random.random()*4,0)))); a=random.uniform(0,6.3); q=random.random()**.3
    pts.append((math.cos(a)*R*q,math.sin(a)*R*q,z+.1))
cyp=leaves('cy',pts,.12,leafC,up=1.6)
sh=[leaves('sh%d'%i,[p+Vector((0,0,.35)) for p in ball((0,0,0),.6,2600)],.13,m,up=.8) for i,m in enumerate((leafS,leafO,leafC))]
def tuft(m,n,h):
    v=[];f=[]
    for _ in range(n):
        a=random.uniform(0,6.3); r=random.random()*.2; b=Vector((math.cos(a)*r,math.sin(a)*r,0)); t=b+Vector((math.cos(a)*random.uniform(.1,.45)*h,math.sin(a)*random.uniform(.1,.45)*h,h*random.uniform(.6,1))); s=Vector((-math.sin(a),math.cos(a),0))*.008; i=len(v)
        mid=b.lerp(t,.55)+Vector((0,0,.08*h)); v+=[tuple(b-s),tuple(b+s),tuple(mid+s),tuple(mid-s),tuple(t)]; f+=[(i,i+1,i+2,i+3),(i+3,i+2,i+4)]
    me=bpy.data.meshes.new('g'); me.from_pydata(v,[],f); me.materials.append(m); return me
grass=[tuft(mat('dry',(.42,.32,.16),.9,trans=.4),260,.85),tuft(leafS,240,.7),tuft(lav,260,.75)]
def rock(seed,loc,s):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=1,location=loc); o=bpy.context.object; o.data.materials.append(rockm)
    for v in o.data.vertices:
        p=v.co.copy(); c=p+Vector((seed*9,0,0)); k=1+.55*noise.noise(c*.9)+.22*noise.noise(c*2.3)+.09*noise.noise(c*6); v.co=p*k; v.co.z*=.72
    o.scale=(s,s*.9,s); o.rotation_euler=(0,0,seed)
# hill the villa stands on
def grid(nx,ny,x0,x1,y0,y1,fz,m):
    v=[];f=[]
    for j in range(ny+1):
        for i in range(nx+1):
            x=x0+(x1-x0)*i/nx; y=y0+(y1-y0)*j/ny; v.append((x,y,fz(x,y)))
    f=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]
    return mesh('g',v,f,m,True)
sm=lambda a,b,t:(lambda u:u*u*(3-2*u))(max(0,min(1,(t-a)/(b-a))))
def hill(x,y):
    n=noise.noise(Vector((x*.13,y*.13,0)))*.8+noise.noise(Vector((x*.5,y*.5,3)))*.22
    z=-.35+n
    z-=38*sm(-7,-60,x)+34*sm(14,75,y)*(1-sm(10,40,x))
    z+=9*sm(19,42,x)+3*sm(9,30,y)*sm(4,20,x)
    z-=2.0*sm(-14,-24,y)*(1-sm(14,24,x))
    if -6.3<x<24 and -13.3<y<9.3: z=min(z,-.4)
    return z
grid(260,200,-90,90,-34,110,hill,soil)
for (i,x,y,s) in((0,-5.2,2.2,.82),(1,1.2,9.6,1.35),(2,19.6,-5.2,1.5),(1,22.5,4,1.9),(0,-9.4,-3.4,.7)): putolive(i,(x,y,hill(x,y) if not(-6<x<24 and -13<y<9) else 0),s)
for x,y,s in((1.2,3.4,1.05),(-.1,5.6,1.2),(20.6,1.5,1.35),(22,-1.5,1.15),(4,12,1.5),(8,13,1.6),(12.4,12.5,1.55),(16,13,1.7)): inst(cyp,(x,y,hill(x,y) if y>9 else 0),s)
random.seed(12)
for k in range(620):
    x=random.uniform(-26,26); y=random.uniform(-25,-9.4) if k<430 else random.uniform(-9,26)
    if -6.2<x<24.2 and -13.2<y<9.2:
        if not(y<-10.4): continue
        z=0
    else: z=hill(x,y)-.05
    if x<-3 and y<-20: continue
    r=random.random()
    if y<-16 and -9<x<10 and r>.55: continue
    if r<.62: inst(random.choice(grass),(x,y,z),random.uniform(.7,1.4))
    else: inst(random.choice(sh),(x,y,z),random.uniform(.5,1.25))
for k,(x,y,s) in enumerate(((18.4,-9,1.7),(20.6,-7.6,2.5),(15.8,-11.6,.9),(-7.4,-8,1.1),(-6.4,-12,1.5),(-8.6,-11,.9),(9,-13.8,.8),(3,-14,.7),(13,-14.5,1.1),(23,-10,2.2))): rock(k+1,(x,y,max(-.3,hill(x,y))),s)
for x in(16.2,-5.2): # planters by the arcade
    box(x-.4,x+.4,-2.9,-2.1,0,.75,stone,.04); inst(sh[1],(x,-2.5,.7),1)
# ------- sea and mountains
sea=mat('sea',(.05,.09,.11) if not NIGHT else (.01,.02,.035),.16,bump=.6,bscale=.35,haze=5200)
mesh('sea',[(-9000,-200,-38),(9000,-200,-38),(9000,14000,-38),(-9000,14000,-38)],[(0,1,2,3)],sea)
def ridge(x,y,s,seed):
    p=Vector((x*s,y*s,seed)); a=1;t=0;f=1
    for _ in range(7): n=1-abs(noise.noise(p*f)); t+=a*n*n; a*=.47; f*=2.05
    return t/1.85
def peaks(L,seed,s):
    def f(x,y):
        e=-46
        for(cx,cy,rx,ry,h) in L:
            d=((x-cx)/rx)**2+((y-cy)/ry)**2; e=max(e,-46+h*math.exp(-d*1.6)*(.25+.95*ridge(x,y,s,seed)))
        return e
    return f
grid(420,200,-500,1900,420,1900,peaks([(330,1000,300,330,520),(760,1150,420,400,640),(80,850,230,230,240),(1300,1100,500,400,560)],2,.0042),mount)
grid(420,120,-3600,1500,2600,4600,peaks([(-2300,3500,800,600,420),(-1250,3700,700,500,330),(-300,3500,700,500,520),(500,3500,800,600,700)],5,.0016),mount)
# ------- sky
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; n=w.node_tree.nodes; l=w.node_tree.links; n.clear()
geo=n.new('ShaderNodeTexCoord'); sep=n.new('ShaderNodeSeparateXYZ'); l.new(geo.outputs['Generated'],sep.inputs[0])
r=n.new('ShaderNodeValToRGB'); cr=r.color_ramp; l.new(sep.outputs['Z'],r.inputs[0])
stops=[(0,(.03,.043,.075)),(.12,(.017,.028,.062)),(.45,(.006,.011,.03)),(1,(.003,.005,.016))] if NIGHT else [(0,(1.0,.56,.30)),(.10,(.92,.60,.40)),(.28,(.60,.50,.47)),(.6,(.33,.37,.46)),(1,(.22,.28,.40))]
cr.elements[0].color=(*stops[0][1],1); cr.elements[1].color=(*stops[-1][1],1)
for p,c in stops[1:-1]: cr.elements.new(p).color=(*c,1)
az=math.radians(-17); sd=Vector((math.sin(az),math.cos(az),.055)).normalized()
dot=n.new('ShaderNodeVectorMath'); dot.operation='DOT_PRODUCT'; dot.inputs[1].default_value=sd; l.new(geo.outputs['Generated'],dot.inputs[0])
def glow(p,s,c,prev):
    c0=n.new('ShaderNodeMath'); c0.operation='MAXIMUM'; c0.inputs[1].default_value=0; l.new(dot.outputs['Value'],c0.inputs[0])
    q=n.new('ShaderNodeMath'); q.operation='POWER'; q.inputs[1].default_value=p; l.new(c0.outputs[0],q.inputs[0])
    x=n.new('ShaderNodeVectorMath'); x.operation='SCALE'; x.inputs[0].default_value=[k*s for k in c]; l.new(q.outputs[0],x.inputs['Scale'])
    ad=n.new('ShaderNodeVectorMath'); ad.operation='ADD'; l.new(prev,ad.inputs[0]); l.new(x.outputs[0],ad.inputs[1]); return ad.outputs[0]
c=r.outputs[0]
if NIGHT: c=glow(18,.05,(1,.6,.45),c)
else: c=glow(9000,22,(1,.8,.5),glow(260,2.2,(1,.66,.32),glow(16,.6,(1,.58,.30),c)))
tex=n.new('ShaderNodeTexNoise'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.6,1.6,11); l.new(geo.outputs['Generated'],mp.inputs[0]); l.new(mp.outputs[0],tex.inputs['Vector']); tex.inputs['Scale'].default_value=1.9; tex.inputs['Detail'].default_value=9; tex.inputs['Distortion'].default_value=.5
cl=n.new('ShaderNodeValToRGB'); l.new(tex.outputs[0],cl.inputs[0]); cl.color_ramp.elements[0].position=.5; cl.color_ramp.elements[1].position=.78
cl.color_ramp.elements[1].color=(*((.02,.022,.035) if NIGHT else (.26,.17,.12)),1)
ad=n.new('ShaderNodeVectorMath'); ad.operation='ADD'; l.new(c,ad.inputs[0]); l.new(cl.outputs[0],ad.inputs[1]); c=ad.outputs[0]
if NIGHT:
    st=n.new('ShaderNodeTexVoronoi'); st.inputs['Scale'].default_value=150; l.new(geo.outputs['Generated'],st.inputs['Vector'])
    k=n.new('ShaderNodeValToRGB'); l.new(st.outputs['Distance'],k.inputs[0]); k.color_ramp.elements[0].color=(.5,.52,.6,1); k.color_ramp.elements[1].color=(0,0,0,1); k.color_ramp.elements[1].position=.07
    a2=n.new('ShaderNodeVectorMath'); a2.operation='ADD'; l.new(c,a2.inputs[0]); l.new(k.outputs[0],a2.inputs[1]); c=a2.outputs[0]
bg=n.new('ShaderNodeBackground'); l.new(c,bg.inputs[0]); bg.inputs[1].default_value=1.0; o=n.new('ShaderNodeOutputWorld'); l.new(bg.outputs[0],o.inputs[0])
sun=bpy.data.lights.new('s','SUN'); so=bpy.data.objects.new('s',sun); col.objects.link(so)
if NIGHT: sun.energy=.12; sun.color=(.55,.68,1); sun.angle=.02; d=Vector((-.5,-.6,.8))
else: sun.energy=4.2; sun.color=(1,.66,.40); sun.angle=.03; d=Vector((-1,-.38,.30))
so.rotation_euler=d.to_track_quat('Z','Y').to_euler()
# ------- camera
cam=bpy.data.cameras.new('c'); cam.lens=33; cam.clip_end=30000; co=bpy.data.objects.new('c',cam); co.location=(0,-29,3.3); co.rotation_euler=(math.radians(90),0,0); cam.shift_y=.0; cam.shift_x=.04; col.objects.link(co); sc.camera=co
sc.render.engine='CYCLES'; cy=sc.cycles; cy.samples=S; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.02; cy.use_denoising=True; cy.max_bounces=7; cy.transparent_max_bounces=12; cy.sample_clamp_indirect=4; cy.caustics_reflective=False; cy.caustics_refractive=False
sc.render.resolution_x=W; sc.render.resolution_y=round(W*10/16); sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - High Contrast' if not NIGHT else 'AgX - Medium High Contrast'; sc.view_settings.exposure=1.35 if NIGHT else .3

cm=bpy.data.materials.new('clay'); cm.use_nodes=True; b=next(x for x in cm.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value=(.74,.73,.71,1); b.inputs['Roughness'].default_value=.95
sc.view_layers[0].material_override=cm; sun.energy=2.6; sun.color=(1,.96,.92); sun.angle=.12
w.node_tree.links.remove(bg.inputs[0].links[0]); bg.inputs[0].default_value=(.80,.80,.80,1); bg.inputs[1].default_value=.75
for L in bpy.data.lights:
    if L.type=='AREA': L.energy=0
sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.1
sc.render.filepath=OUT; sc.render.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True)
