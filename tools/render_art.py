"""Original Duckstream miniature art. Run:
blender -b -t 6 --python tools/render_art.py -- /tmp/duckstream-art
The transparent PNG frames can be assembled into the web sprite atlas.
"""
import bpy, math, sys, os
from mathutils import Vector
from math import radians
OUT=sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/tmp/duckstream-art'
os.makedirs(OUT, exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
scene.render.engine='CYCLES';scene.cycles.samples=96;scene.cycles.use_denoising=False
scene.render.film_transparent=True
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'
scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
scene.world.color=(.32,.32,.32)
def lin(v):return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
def material(name,hex,rough=.57):
    rgb=tuple(lin(int(hex[i:i+2],16)/255) for i in (0,2,4))
    m=bpy.data.materials.new(name);m.diffuse_color=(*rgb,1);m.use_nodes=True
    n=m.node_tree.nodes.get('Principled BSDF');n.inputs['Base Color'].default_value=(*rgb,1);n.inputs['Roughness'].default_value=rough
    return m
PALETTE=['E6B64D','C95E4A','5485BA','D68CA8','F0E8D6','947DB8','465C68']
clays=[material('Clay '+x,x,.56) for x in PALETTE]
beak=material('Apricot beak','DE8C3D',.48);bill=material('Bill underside','B76832',.59)
eye=material('Black glass','242E2B',.25)
def smooth(o):
    for p in o.data.polygons:p.use_smooth=True
def ell(name,loc,scale,mat=None,rot=0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=36,ring_count=24,location=loc)
    o=bpy.context.object;o.name=name;o.scale=scale;o.rotation_euler[1]=radians(rot)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);smooth(o)
    if mat:o.data.materials.append(mat)
    return o
def join_smooth(parts,mat):
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts:o.select_set(True)
    bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join()
    o=bpy.context.object
    rem=o.modifiers.new('Sculpt union','REMESH');rem.mode='VOXEL';rem.voxel_size=.028;rem.use_smooth_shade=True
    bpy.ops.object.modifier_apply(modifier=rem.name)
    sm=o.modifiers.new('Soft sculpt','SMOOTH');sm.factor=1.3;sm.iterations=8
    bpy.ops.object.modifier_apply(modifier=sm.name)
    o.data.materials.clear();o.data.materials.append(mat);smooth(o)
    return o
def duck(name,col,loc=(0,0,0),scale=1,angle=0):
    m=clays[col]
    body=join_smooth([
       ell('body',(-.10,0,.51),(.86,.57,.47)),
       ell('chest',(.33,0,.64),(.52,.49,.54)),
       ell('tail',(-.75,0,.73),(.43,.31,.25),rot=24),
       ell('neck',(.38,0,.95),(.40,.41,.44)),
       ell('head',(.47,0,1.23),(.49,.45,.47))
    ],m)
    body.name=name+' sculpt'
    objs=[body]
    for sign in [-1,1]:
        w=ell('Carved wing',(-.24,sign*.475,.60),(.48,.145,.245),m,rot=-10);objs.append(w)
        # dark, small inset eye, not oversized glossy cartoon eyes
        o=ell('eye',(.65, sign*.393,1.35),(.084,.041,.087),eye);o.rotation_euler[2]=sign*radians(-18);objs.append(o)
    objs.append(ell('bill bottom',(1.01,0,1.088),(.24,.265,.070),bill,rot=-4))
    objs.append(ell('bill top',(1.02,0,1.148),(.29,.29,.096),beak,rot=-6))
    root=bpy.data.objects.new(name,None);scene.collection.objects.link(root)
    for o in objs:o.parent=root
    root.location=loc;root.scale=(scale,)*3;root.rotation_euler[2]=radians(angle)
    return root,body,[o for o in objs if o.name.startswith('Carved wing')]
def aim(obj,target):
    obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
def area(name,loc,energy,size,target=(0,0,.7)):
    bpy.ops.object.light_add(type='AREA',location=loc)
    o=bpy.context.object;o.name=name;o.data.energy=energy;o.data.shape='DISK';o.data.size=size;aim(o,target);return o
def camera(loc,target,ortho):
    bpy.ops.object.camera_add(location=loc);obj=bpy.context.object;aim(obj,target);obj.data.type='ORTHO';obj.data.ortho_scale=ortho;scene.camera=obj;return obj
def render(path,n):
    scene.render.resolution_x=scene.render.resolution_y=n
    scene.render.filepath=os.path.join(OUT,path);bpy.ops.render.render(write_still=True)
key=area('Large softbox',(-3,-4,7),620,5)
fill=area('Fill',(4,-2,4),260,4)
rim=area('Rim',(-1,5,5),420,3.5)
cam=camera((4,-8,5.5),(0.05,0,.83),2.85)
root,body,wings=duck('Duck',0)
for i,m in enumerate(clays):
    body.data.materials[0]=m
    for w in wings:w.data.materials[0]=m
    render('duck%d.png'%i,320)
# build a compact physical miniature as the title illustration
for o in list(root.children):bpy.data.objects.remove(o,do_unlink=True)
bpy.data.objects.remove(root,do_unlink=True)
sand=material('Sand edge','D1B991',.83);green=material('Grass','90A774',.84)
soil=material('Earth','AC9471',.88);water=material('Blue green enamel','438E91',.35)
leafmat=material('Water lily','739559',.72);rockmat=material('Pebble','ACB4A0',.78)
flower=material('Lily flowers','F7DD9A',.62)
def cylinder(name,loc,r,depth,mat,scale_y=1,bevel=.07):
    bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=r,depth=depth,location=loc)
    o=bpy.context.object;o.name=name;o.scale.y=scale_y;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.data.materials.append(mat);mod=o.modifiers.new('Rounded edges','BEVEL');mod.width=bevel;mod.segments=3
    o.modifiers.new('Normals','WEIGHTED_NORMAL');return o
cylinder('Terrain base',(0,0,-.22),2.54,.46,soil,.82,.12)
cylinder('Grassy top',(0,0,.02),2.50,.18,green,.82,.07)
cylinder('Pond bank',(0,0,.13),2.16,.13,sand,.79,.07)
cylinder('Pond surface',(0,0,.20),2.03,.10,water,.79,.05)
duck('Golden duck',0,(-.12,-.12,.19),.81,-12)
duck('Coral duck',1,(-1.25,-.78,.19),.47,20)
duck('Blue duck',2,(1.14,.73,.19),.48,195)
# Natural detail: a few low-poly leaves, stone clusters, sculpted petals.
for x,y,s in [(-1.75,.42,.25),(1.37,-.93,.22),(.02,1.25,.24)]:
    o=ell('Lily pad',(x,y,.28),(s,s*.86,.028),leafmat);o.rotation_euler[2]=x
    if x<0:
       for k in range(5):
          a=k*math.tau/5
          ell('petal',(x+math.cos(a)*.078,y+math.sin(a)*.078,.34),(.06,.05,.028),flower)
for x,y,s in [(-2.04,-.78,.17),(-2.19,-.59,.13),(1.98,.55,.17)]:
    ell('Pebble',(x,y,.14),(s,s*.76,s*.48),rockmat,rot=12)
for x,y in [(-1.8,1.07),(2.12,-.20),(.46,-1.84)]:
    for j in range(3):
        o=ell('Reed',(x+(j-1)*.065,y,.25),(.038,.055,.19+(j==1)*.09),leafmat,rot=(j-1)*19)
cam.location=(3,-7.5,7);aim(cam,(0,0,.42));cam.data.ortho_scale=6.5
key.data.energy=1500;key.data.size=5.5;key.location=(-4,-5,8);aim(key,(0,0,0))
fill.data.energy=500;rim.data.energy=740
scene.cycles.samples=192
render('cover.png',720)
