"""Shared by villa_glb.py and exemples.py: plain materials for the browser, and the GLB export."""
import os
PLAIN="""
def mat(name,color,rough=.7,metal=0,**k):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=(*color,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; return m
def emit(name,c,s):
    m=mat(name,(0,0,0)); b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=1; return m
def glass():
    m=mat('glass',(.75,.85,.85),.05); b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); b.inputs['Alpha'].default_value=.16; m.surface_render_method='BLENDED'; return m
def alight(*a,**k): pass
"""
def plain(s):
    """Swap in the plain materials, right before the first one is made; the browser does the lighting."""
    a="plaster=mat('plaster'"; assert a in s
    s=s.replace("def alight(","def _unused("); return s.replace(a,PLAIN+a)
def fewer(s):
    """Fewer, larger leaves"""
    for a,b in (("random.uniform(.6,.95),2600)","random.uniform(.6,.95),210)"),("leaves('ol',pts,.13","leaves('ol',pts,.4"),("range(42000)","range(3200)"),("leaves('cy',pts,.12","leaves('cy',pts,.36"),("ball((0,0,0),.6,2600)],.13","ball((0,0,0),.6,230)],.32"),("trans=.4),260,.85","trans=.4),46,.85"),("leafS,240,.7","leafS,44,.7"),("lav,260,.75","lav,46,.75"),("*.008; i=len","*.022; i=len")):
        assert a in s,a; s=s.replace(a,b)
    return s
def export(dest):
    import bpy, addon_utils
    addon_utils.enable("io_scene_gltf2"); bpy.ops.export_scene.gltf(filepath=dest,export_format='GLB',export_apply=True,export_cameras=False,export_lights=False,export_texcoords=False); print(dest,os.path.getsize(dest)//1024,'KB')
