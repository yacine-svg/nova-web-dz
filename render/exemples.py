"""Demo scenes for the 3D section. usage: exemples.py immeuble|salon|plan|terrasse width samples out.png
(out.glb instead of out.png exports the model for the browser: made for plan)"""
import sys, os
which,W_,S_,OUT_=sys.argv[1],sys.argv[2],sys.argv[3],os.path.abspath(sys.argv[4])
here=os.path.dirname(os.path.abspath(__file__)); V=open(os.path.join(here,"villa.py")).read()
sys.path.insert(0,here); import glb; GLB=OUT_.endswith(".glb")
if GLB: V=glb.fewer(glb.plain(V))
sys.argv=["villa","night" if which=="terrasse" else "dusk",W_,S_,OUT_]
cut=lambda a,b:V.split(a)[1].split(b)[0]
if which=="terrasse":
    a="co.location=(0,-29,3.3); co.rotation_euler=(math.radians(90),0,0)"; assert a in V
    V=V.replace(a,"co.location=(-4.6,-12.2,1.75); co.rotation_euler=(math.radians(91.5),0,math.radians(-47))").replace("cam.lens=33","cam.lens=24").replace("cam.shift_x=.04","cam.shift_x=0;cam.shift_y=.07")
    exec(compile(V,"villa","exec")); sys.exit()
exec(compile(V.split("# ------- villa: ground floor")[0],"head","exec"))
PLANTS=cut("# ------- plants","# hill the villa stands on"); SKY="# sky"+cut("# ------- sky","# ------- camera")
def cyl(x,y,z0,z1,r,m,r2=None,seg=40,bev=.01):
    bpy.ops.mesh.primitive_cone_add(vertices=seg,radius1=r,radius2=r if r2 is None else r2,depth=z1-z0,location=(x,y,(z0+z1)/2)); o=bpy.context.object; o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth=len(p.vertices)==4
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=2; b.limit_method='ANGLE'
    return o
def soft(x0,x1,y0,y1,z0,z1,m,b=.09):
    o=box(x0,x1,y0,y1,z0,z1,m,0); mo=o.modifiers.new('b','BEVEL'); mo.width=min(b,(x1-x0)*.45,(y1-y0)*.45,(z1-z0)*.45); mo.segments=5
    o.data.polygons.foreach_set('use_smooth',[True]*6); return o
def lathe(x,y,z,prof,m,seg=36):
    v=[(r*math.cos(2*math.pi*k/seg),r*math.sin(2*math.pi*k/seg),h) for r,h in prof for k in range(seg)]
    f=[(i*seg+k,i*seg+(k+1)%seg,(i+1)*seg+(k+1)%seg,(i+1)*seg+k) for i in range(len(prof)-1) for k in range(seg)]
    return mesh('v',v,f,m,True,(x,y,z))
def orb(x,y,z,r,m):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,z),segments=40,ring_count=24); o=bpy.context.object; o.data.materials.append(m); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); return o
def camera(loc,target,lens,sx=0,sy=0,level=False):
    c=bpy.data.cameras.new('c'); c.lens=lens; c.shift_x=sx; c.shift_y=sy; c.clip_end=5000; o=bpy.data.objects.new('c',c); o.location=loc; d=Vector(target)-Vector(loc)
    if level: d.z=0
    o.rotation_euler=d.to_track_quat('-Z','Y').to_euler(); col.objects.link(o); sc.camera=o
def sunlight(d,e,c,a=.03):
    l=bpy.data.lights.new('s','SUN'); l.energy=e; l.color=c; l.angle=a; o=bpy.data.objects.new('s',l); o.rotation_euler=Vector(d).to_track_quat('Z','Y').to_euler(); col.objects.link(o)
def world(c,s):
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; b=next(x for x in w.node_tree.nodes if x.type=='BACKGROUND'); b.inputs[0].default_value=(*c,1); b.inputs[1].default_value=s
def render(exp,look='AgX - Medium High Contrast'):
    if GLB: return glb.export(OUT)
    sc.render.engine='CYCLES'; cy=sc.cycles; cy.samples=S; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.02; cy.use_denoising=True; cy.max_bounces=8; cy.diffuse_bounces=5; cy.transparent_max_bounces=16; cy.sample_clamp_indirect=4; cy.caustics_reflective=False; cy.caustics_refractive=False
    sc.render.resolution_x=W; sc.render.resolution_y=round(W*10/16); sc.view_settings.view_transform='AgX'; sc.view_settings.look=look; sc.view_settings.exposure=exp
    sc.render.filepath=OUT; sc.render.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True)
white=mat('white',(.82,.79,.74),.85,bump=.12,bscale=9,var=.03); terra=mat('terra',(.50,.24,.14),.85,var=.15,bscale=5); sage=mat('sage',(.27,.32,.23),.9); linen=mat('linen',(.70,.63,.53),.95,bump=.3,bscale=60); rug=mat('rug',(.62,.50,.38),1,bump=.8,bscale=45,var=.12); brass=mat('brass',(.62,.42,.20),.3,1); ceramic=mat('ceramic',(.80,.76,.70),.35)

if which=="immeuble":
    exec(compile(PLANTS,"plants","exec")); random.seed(21)
    BW,BD,G0,FH,NF=25.2,13,4.3,3.15,5; bays=6; bw=BW/bays
    asphalt=mat('asphalt',(.075,.072,.07),.55,bump=.4,bscale=14,var=.25); curb=mat('curb',(.46,.43,.39),.8,var=.1)
    box(-60,90,-60,60,-.4,-.15,asphalt,0); box(-3.4,60,-3.6,30,-.15,0,paving,.02); box(-3.6,60,-3.8,-3.6,-.15,.02,curb); box(-3.6,-3.4,-3.8,30,-.15,.02,curb)
    for i in range(9): box(-40+i*9,-36+i*9,-9.1,-8.95,-.149,-.146,ceramic,0)
    # ground floor: shops behind a stone arcade
    wall(rect(0,BW,0,G0),[arch(bw*(i+.5),3.2,3.6) for i in range(bays)],0,.5,stone); wall(rect(0,BD,0,G0),[arch(BD*(i+.5)/3,3.2,3.6) for i in range(3)],0,.5,stone,rotz=math.pi/2,loc=(.25,0))
    box(.6,BW,1.6,1.62,0,4,G,0); box(1.6,1.62,.6,BD,0,4,G,0); box(.2,BW,6,6.2,0,4.2,wood,0); box(0,BW,0,BD,G0-.1,G0+.15,white,.03)
    for i in range(bays):
        box(bw*i-.03,bw*i+.03,1.56,1.66,0,4,frame,0); alight((bw*(i+.5),3.6,3.9),2,170); alight((bw*(i+.5),.8,3.9),.6,18)
        for k in range(3): box(bw*i+.6+k*1.05,bw*i+1.4+k*1.05,5.4,5.9,0,random.uniform(.8,2.4),random.choice((terra,linen,sage)),.02)
    # flats
    for f in range(NF):
        z=G0+.15+f*FH; top=f==NF-1; x0=0 if not top else 4.2
        holes=[]; 
        for i in range(bays):
            if top and i==0: continue
            c=bw*(i+.5); wide=(i+f)%2==0; w=3.1 if wide else 1.5; holes.append(rect(c-w/2,c+w/2,z+.12,z+2.62))
        wall(rect(x0,BW,z,z+FH),holes,.0,.34,white)
        side=[rect(BD*(i+.5)/3-(.75 if (i+f)%2 else 1.4),BD*(i+.5)/3+(.75 if (i+f)%2 else 1.4),z+.12,z+2.62) for i in range(3)]
        wall(rect(0,BD,z,z+FH),side,0,.34,white,rotz=math.pi/2,loc=(x0+.17,0))
        box(x0-.05,BW,-.02,BD,z+FH-.12,z+FH+.1,white,.02); box(x0+.4,BW,4.6,4.8,z,z+FH,linen,0)
        box(x0+.2,BW,.22,.24,z,z+2.9,G,0); box(x0+.22,x0+.24,.2,BD,z,z+2.9,G,0)
        for i in range(bays):
            if top and i==0: continue
            c=bw*(i+.5); lit=random.random()<.62; box(bw*i-.05+.02,bw*i+.05,.4,4.7,z,z+FH-.1,white,0)
            if lit: alight((c,2.6,z+2.9),1.4,random.uniform(45,95),(1,random.uniform(.58,.7),random.uniform(.3,.42)))
            if random.random()<.6: box(c-1.4,c-.7,.3,.36,z+.1,z+2.7,linen,0)
            if (i+f)%2==0: # balcony with planter
                box(c-1.95,c+1.95,-1.55,.1,z-.06,z+.12,white,.02)
                for k in range(27): box(c-1.93+k*.147,c-1.93+k*.147+.03,-1.5,-1.47,z+.12,z+1.12,frame,0)
                for yy in range(9): 
                    for sx in(-1.93,1.9): box(c+sx,c+sx+.03,-1.5+yy*.17,-1.47+yy*.17,z+.12,z+1.12,frame,0)
                box(c-1.95,c+1.95,-1.53,-1.44,z+1.12,z+1.17,wood,.01)
                box(c-1.7,c+.2,-1.35,-1.0,z+.12,z+.5,terra,.02)
                for k in range(3): inst(random.choice(grass+sh),(c-1.35+k*.6,-1.18,z+.45),.62)
            else: # sliding wooden screen
                s=random.choice((-1,1)); xx=c+s*1.15
                for k in range(15): box(xx-.62,xx+.62,-.26,-.2,z+.16+k*.165,z+.16+k*.165+.085,wood,0)
                for e in(-.62,.58): box(xx+e,xx+e+.04,-.27,-.19,z+.12,z+2.66,wood,0)
    Zt=G0+.15+NF*FH; box(4.0,BW+.2,-.3,BD,Zt,Zt+.35,white,.03)
    for k in range(6): # roof terrace on the setback
        z=G0+.15+(NF-1)*FH; inst(random.choice(grass),(random.uniform(.5,3.6),random.uniform(.4,8),z+.2),1.1); inst(olives[k%3][1],(1.6,2.2+k*1.9,z-1.5),.62) if k%2==0 else None
    dusklit=emit('dusklit',(1,.60,.30),1.6)
    # neighbours, street trees, lamps
    for (a,b,c_,d,h) in((27.5,44,1,15,13.5),(46,64,0,16,19),(-34,-13,22,40,14),(-10,6,34,50,20),(10,40,30,50,16)):
        box(a,b,c_,d,-.1,h,mat('n%d'%a,(.58,.52,.45),.95,var=.05),.05)
        for i in range(int((b-a)/3)):
            for f in range(int(h/3.1)): box(a+.9+i*3,a+2.2+i*3,c_-.03,c_,1+f*3.1,2.8+f*3.1,dusklit if random.random()<.12 else frame,0)
    for x,y in((3.5,-2.6),(11.6,-2.6),(19.8,-2.6),(28,-2.6),(-2.4,5),(-2.4,12)): putolive(random.randrange(3),(x,y,0),1.28)
    for x in(7.6,15.8,24): cyl(x,-3.2,0,4.4,.05,frame); orb(x,-3.2,4.5,.17,lamp)
    for k in range(14): inst(random.choice(sh),(-2.6+random.uniform(-.3,.3),15+k*.8,0),.8)
    exec(compile(SKY,"sky","exec")); camera((-15.5,-25,1.75),(9.2,2,1.75),27,0,.21,True); render(.35,'AgX - High Contrast')

elif which=="salon":
    L,D,H=7.6,6.4,3.15
    floor=mat('floor',(.46,.33,.22),.38,var=.22,bscale=2.2); plast=mat('plast',(.80,.745,.67),.9,bump=.18,bscale=5,var=.03)
    for i in range(34): box(-.2,L+.2,-2+i*.26,-2+i*.26+.254,-.05,0,floor,.003)
    box(-.2,L+.2,-2,D+.2,H,H+.2,plast,0); box(L,L+.2,-2,D,0,H,plast,0); box(-.2,L+.2,-2.2,-2,0,H,plast,0)
    wall(rect(-2,D+.2,0,H),[arch(.1,1.55,2.65,.02),arch(2.35,1.55,2.65,.02),arch(4.6,1.55,2.65,.02)],0,.36,plast,rotz=math.pi/2,loc=(0,0))
    wall(rect(-.2,L+.2,0,H),[arch(1.5,.95,2.05,.55),arch(5.95,1.35,2.35,.02)],D,.3,plast) # niche and doorway
    box(.9,2.1,D+.12,D+.16,.4,2.4,terra,0); alight((1.5,D-.02,2.35),.25,4,(1,.7,.42),(0,0,0))
    box(5,7,D+2.2,D+2.3,0,H,sage,0); box(4.8,7.2,D,D+2.3,-.05,-.001,floor,0); alight((6,D+1.1,2.9),.6,26)
    for z in(.98,1.5): box(1.03,1.97,D-.12,D+.12,z,z+.035,wood,.005)
    vase=[(.0,0),(.07,.0),(.12,.08),(.13,.16),(.08,.26),(.045,.32),(.06,.36)]; tall=[(0,0),(.06,0),(.075,.1),(.05,.3),(.028,.4),(.04,.44)]
    lathe(1.27,D,1.015,vase,ceramic); lathe(1.66,D,1.015,tall,terra); lathe(1.45,D,1.535,vase,sage); lathe(1.5,D,.55,[(0,0),(.12,0),(.2,.1),(.21,.13)],ceramic)
    # sofa, armchair, table
    soft(1.2,4.6,4.55,5.55,.12,.42,linen); soft(1.2,4.6,5.3,5.75,.3,.88,linen,.14); soft(1.05,1.4,4.5,5.7,.2,.66,linen,.12); soft(4.4,4.75,4.5,5.7,.2,.66,linen,.12)
    for i in range(3): soft(1.42+i*1,2.38+i*1,4.5,5.35,.4,.58,fabric,.1)
    for x,m,rz in((1.75,terra,.2),(2.2,sage,-.12),(4.05,terra,-.25)):
        o=soft(-.24,.24,-.08,.08,-.22,.22,m,.075); o.location=(x,5.18,.8); o.rotation_euler=(-.28,rz,0)
    soft(5.25,6.1,2.9,3.8,.16,.44,sage,.1); soft(5.95,6.25,2.85,3.85,.2,.84,sage,.12); soft(5.3,6.1,2.75,2.95,.2,.62,sage,.09); soft(5.3,6.1,3.75,3.95,.2,.62,sage,.09)
    for x in(5.38,6.12):
        for y in(2.9,3.8): cyl(x,y,0,.18,.022,wood)
    box(.95,5.2,1.7,4.75,0,.018,rug,.006); cyl(2.75,3.1,.3,.36,.62,wood,bev=.02); cyl(2.75,3.1,.02,.3,.2,wood); cyl(3.55,2.75,.2,.25,.36,ceramic); cyl(3.55,2.75,.02,.2,.12,ceramic)
    lathe(2.6,3.2,.36,tall,ceramic); box(2.8,3.08,2.9,3.1,.36,.385,terra,.004); box(2.82,3.05,2.92,3.09,.385,.41,ceramic,.004); lathe(3.55,2.75,.25,[(0,0),(.05,0),(.11,.06),(.12,.075)],brass)
    cyl(2.75,3.1,2.35,H,.008,frame); lathe(2.75,3.1,2.02,[(.02,.36),(.12,.34),(.3,.2),(.38,.02),(.37,0)],linen); orb(2.75,3.1,2.1,.075,lamp); alight((2.75,3.1,2.0),.4,7)
    # sheer curtains, art, plant
    for c in(-.95,1.22,3.47,5.62):
        n=34; v=[(.32+.045*math.sin(k*1.25),c-.17+.34*k/n,z) for z in(.02,2.95) for k in range(n+1)]; mesh('cu',v,[(k,k+1,n+2+k,n+1+k) for k in range(n)],mat('sheer',(.85,.81,.74),.95,trans=.5),True)
    cyl(.32,2.3,2.95,2.975,.012,brass).rotation_euler=(math.pi/2,0,0); bpy.context.object.scale=(1,1,340)
    box(L-.05,L,2.35,3.75,1.15,2.45,wood,.004); box(L-.06,L-.045,2.4,3.7,1.2,2.4,ceramic,0)
    for (y,z,ry,rz_,m) in((2.85,1.72,.34,.34,terra),(3.25,1.98,.26,.26,sage),(3.2,1.52,.2,.2,wood)):
        o=cyl(0,0,-.002,.002,1,m,bev=0); o.scale=(rz_,ry,1); o.rotation_euler=(0,math.pi/2,0); o.location=(L-.064,y,z)
    lathe(.95,5.65,0,[(0,0),(.17,0),(.23,.2),(.24,.42),(.21,.45)],terra)
    exec(compile(PLANTS.split("olives=[")[0],"p","exec")); random.seed(3); acc=([],[]); pts=[]
    for k in range(7):
        a=k*.9; e=(.95+math.cos(a)*.32,5.6+math.sin(a)*.25,1.25+.13*(k%4)); limb((.95,5.65,.4),e,.018,.006,acc); pts+=[Vector(e)+Vector((random.gauss(0,.15),random.gauss(0,.14),random.gauss(0,.17))) for _ in range(75)]
    me=bpy.data.meshes.new('t'); me.from_pydata(acc[0],[],acc[1]); me.materials.append(bark); col.objects.link(bpy.data.objects.new('t',me)); col.objects.link(bpy.data.objects.new('l',leaves('l',pts,.13,mat('lf',(.10,.15,.05),.5,trans=.3))))
    # terrace and view outside
    box(-9,-.18,-6,12,-.15,-.03,paving,0); box(-9.2,-9,-6,12,-.1,.9,white,0); 
    world((.92,.80,.68),1.5); sunlight((-1,-.42,.52),7.5,(1,.80,.58),.012)
    for c in(.1,2.35,4.6): alight((-.5,c,1.5),1.9,85,(1,.88,.76),(0,-math.pi/2,0))
    exec(compile("olives=["+PLANTS.split("olives=[")[1],"p2","exec"))
    for (x,y,s) in((-6.4,9.4,1.05),(-7.2,4.6,.9),(-5.8,13,1.1)): putolive(1 if s<1 else 0,(x,y,0),s)
    for y in(6.6,7.9,11.2,12): inst(cyp,(-8.2,y,0),.62)
    random.seed(9)
    for k in range(26): inst(random.choice(sh+grass),(-8.4+random.uniform(-.25,.4),-1+k*.62,0),random.uniform(.8,1.3))
    camera((6.2,-1.75,1.4),(2.7,4.6,1.4),23,0,-.035,True); render(-.25,'AgX - High Contrast')

elif which=="plan":
    H=1.35; T=.2; cap=mat('cap',(.10,.085,.07),.7); tile=mat('tile',(.62,.60,.56),.35,var=.06,bscale=2); oak=mat('oak',(.50,.36,.23),.45,var=.2,bscale=2); bg=mat('bg',(.68,.60,.52),1); duvet=mat('duvet',(.80,.77,.72),.95,bump=.5,bscale=7)
    if not GLB: box(-60,60,-60,60,-.6,-.3,bg,0)
    box(-.2,11.2,-.2,8.4,-.3,-.02,white,.02); box(-.1,6.4,-1.9,0,-.3,-.02,white,.02)
    def W2(x0,y0,x1,y1): box(min(x0,x1),max(x0,x1),min(y0,y1),max(y0,y1),0,H,plaster,.004); box(min(x0,x1)+.0,max(x0,x1),min(y0,y1),max(y0,y1),H,H+.012,cap,0)
    def hw(y,a,b): W2(a,y-T/2,b,y+T/2)
    def vw(x,a,b): W2(x-T/2,a,x+T/2,b)
    def win(x0,x1,y0,y1): box(x0,x1,y0,y1,0,.55,plaster,.004); box(x0+.02,x1-.02,(y0+y1)/2-.02 if x1-x0>y1-y0 else y0,(y0+y1)/2+.02 if x1-x0>y1-y0 else y1,.55,H,G,0) if x1-x0>y1-y0 else box((x0+x1)/2-.02,(x0+x1)/2+.02,y0,y1,.55,H,G,0)
    # floors
    for i in range(25): box(0,6.3,i*.2,i*.2+.196,-.02,0,oak,.002)
    for i in range(18): box(0,3.6,5+i*.18,5+i*.18+.176,-.02,0,oak,.002)
    for i in range(18): box(7.6,11,4.9+i*.18,4.9+i*.18+.176,-.02,0,oak,.002)
    for (a,b,c,d) in((6.3,11,0,3.1),(3.6,7.6,5,8.2),(6.3,11,3.1,4.9)):
        x=a
        while x<b-.01:
            y=c
            while y<d-.01: box(x+.004,min(b,x+.6)-.004,y+.004,min(d,y+.6)-.004,-.02,0,tile,.002); y+=.6
            x+=.6
    for i in range(9): box(.0,6.3,-1.7+i*.18,-1.7+i*.18+.172,-.02,-.005,wood,.002)
    # outer walls with windows
    hw(0,-.1,.5); win(.5,3,-.1,.1); W2(3,-.1,3.3,.1); W2(5.6,-.1,7.4,.1); win(7.4,9.6,-.1,.1); hw(0,9.6,11.1)
    hw(8.2,-.1,1); win(1,2.8,8.1,8.3); hw(8.2,2.8,5.2); win(5.2,6,8.1,8.3); hw(8.2,6,8.5); win(8.5,10.2,8.1,8.3); hw(8.2,10.2,11.1)
    vw(0,0,2); win(-.1,.1,2,3.8); vw(0,3.8,8.2); vw(11,0,3.3); vw(11,4.3,8.2)
    # inner walls
    hw(5,0,2.5); hw(5,3.4,4.3); hw(5,5.1,7.6); vw(3.6,5,8.2); vw(7.6,4.9,8.2); hw(4.9,8.5,11); vw(6.3,0,.6); hw(3.1,7.5,11); vw(6.3,2.2,3.2)
    vw(5.6,6.6,8.2); W2(5.5,5,5.7,5.75)
    box(5.55,5.6,-1.78,-.1,0,.95,G,0); box(0,6.3,-1.8,-1.77,0,.95,G,0); box(0,.03,-1.8,0,0,.95,G,0); box(6.27,6.3,-1.8,0,0,.95,G,0)
    # doors
    def door(x,y,a): o=box(0,.86,-.02,.02,0,H-.02,wood,.004); o.location=(x,y,0); o.rotation_euler=(0,0,a)
    door(2.52,5,1.9); door(4.32,5,1.2); door(7.62,4.9,1.25); door(11,3.32,2.5)
    # living and dining
    soft(.35,1.2,1.1,3.9,.08,.36,linen); soft(.2,.5,1.0,4.0,.2,.68,linen,.1); soft(.3,2.4,3.75,4.6,.08,.36,linen); soft(.3,2.4,4.4,4.75,.2,.68,linen,.1)
    for x,y,m in((.62,1.5,terra),(.62,3.1,sage),(1.9,4.3,terra)): soft(x-.12,x+.12,y-.2,y+.2,.36,.68,m,.08)
    box(1.35,3.3,1.0,3.6,0,.014,rug,.004); cyl(2.2,2.3,.28,.33,.5,wood); cyl(2.2,2.3,.01,.28,.16,wood); lathe(2.15,2.35,.33,[(0,0),(.05,0),(.09,.06),(.05,.16),(.06,.18)],ceramic); box(3.2,3.6,.4,.5,0,.01,rug,0)
    cyl(4.8,2.6,.7,.75,.68,wood,bev=.015); cyl(4.8,2.6,0,.7,.12,wood)
    for k in range(5):
        a=k*2*math.pi/5+.3; x,y=4.8+math.cos(a)*.95,2.6+math.sin(a)*.95; cyl(x,y,.4,.46,.23,linen); [cyl(x+dx,y+dy,0,.4,.015,frame,bev=0) for dx in(-.14,.14) for dy in(-.14,.14)]
        lathe(4.8+math.cos(a)*.45,2.6+math.sin(a)*.45,.752,[(0,0),(.1,0),(.13,.015)],ceramic)
    lathe(4.8,2.6,.75,[(0,0),(.07,0),(.13,.08),(.14,.1)],terra)
    # kitchen
    box(10.3,10.9,.1,3,0,.88,sage,.01); box(10.28,10.9,.1,3,.88,.92,ceramic,.005); box(7.0,10.3,.1,.7,0,.88,sage,.01); box(7.0,10.3,.1,.72,.88,.92,ceramic,.005)
    box(10.35,10.85,2.35,2.98,0,H-.01,ceramic,.01); box(8.2,8.9,.2,.62,.921,.93,frame,0); box(10.42,10.8,1.1,1.6,.905,.925,brass,0); box(7.6,9.2,1.65,2.3,0,.9,wood,.01); box(7.5,9.3,1.6,2.45,.9,.95,ceramic,.01)
    for x in(7.9,8.4,8.9): cyl(x,2.75,.6,.66,.17,terra); cyl(x,2.75,0,.6,.02,frame)
    # bedrooms
    def bed(x0,y0,w,l,m):
        box(x0-.05,x0+w+.05,y0,y0+l+.08,.05,.28,wood,.02); soft(x0,x0+w,y0+.02,y0+l,.26,.5,duvet,.08); soft(x0-.03,x0+w+.03,y0,y0+l*.62,.36,.55,m,.07); box(x0-.1,x0+w+.1,y0+l+.05,y0+l+.13,.05,1.05,wood,.02)
        n=2 if w>1.2 else 1
        for k in range(n): soft(x0+.1+k*w/n,x0+(k+1)*w/n-.1,y0+l-.48,y0+l-.1,.48,.64,fabric,.08)
    bed(1.0,5.95,1.6,2.02,terra); bed(8.55,5.95,1.4,2.02,sage)
    for x in(.5,3.0): box(x-.2,x+.2,7.6,8,0,.45,wood,.01); lathe(x,7.8,.45,[(.05,0),(.05,.15),(.12,.16),(.09,.34)],lamp if x<1 else linen)
    box(.12,.7,5.15,6.9,0,H-.02,wood,.01); box(.7,3.3,5.75,7.0,0,.012,rug,.003); box(10.35,10.88,5.05,7.4,0,H-.02,wood,.01); box(7.75,8.2,6.9,8.0,.68,.73,wood,.01); cyl(8.0,6.5,.4,.46,.22,sage)
    # bathroom and laundry
    soft(3.8,4.6,6.3,8.0,0,.55,ceramic,.1); soft(3.92,4.48,6.42,7.88,.5,.56,mat('w2',(.35,.55,.55),.1),.02); box(4.9,5.5,7.55,8.05,0,.8,wood,.01); lathe(5.2,7.8,.8,[(.0,0),(.12,0),(.2,.1),(.21,.12)],ceramic)
    soft(4.85,5.25,5.12,5.3,0,.8,ceramic,.03); cyl(5.05,5.5,0,.4,.19,ceramic); box(6.7,7.4,7.4,8.0,0,.86,ceramic,.02); box(5.8,6.5,7.5,8.0,0,.86,wood,.01)
    exec(compile(PLANTS,"plants","exec")); random.seed(5)
    for x,y,s in((3.05,4.55,.75),(5.9,.45,.8),(.35,-1.35,.7),(3.2,-1.4,.6),(5.9,-1.35,.75),(6.75,4.5,.6)): lathe(x,y,0,[(0,0),(.13,0),(.17,.3),(.15,.32)],terra); inst(random.choice(sh),(x,y,.2),s*.62)
    soft(1.0,1.7,-1.5,-.85,.1,.42,linen); soft(2.2,2.9,-1.5,-.85,.1,.42,linen); cyl(1.95,-1.2,.3,.34,.2,wood); cyl(1.95,-1.2,0,.3,.04,frame)
    world((.95,.90,.85),.75); sunlight((-.62,-.35,.85),3.6,(1,.90,.78),.05); camera((12.2,-13.2,17.8),(5.5,3.2,.1),54); render(.1)
