"""Original illustrative biomass machinery models for Fieldline Works.
Run: blender -b -t 6 --python tools/build-machinery.py -- assets/machinery /tmp/fieldline-render
No manufacturer geometry or engineering dimensions are used. The animation is conceptual.
"""
import bpy, math, random, os, sys, time
from mathutils import Vector
from math import pi, sin, cos
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
OUT=os.path.abspath(args[0] if args else 'assets/machinery')
TEMP=os.path.abspath(args[1] if len(args)>1 else '/tmp/fieldline-render')
os.makedirs(OUT,exist_ok=True);os.makedirs(TEMP,exist_ok=True)
F=49; FPS=12
PALETTE={
'navy':(0.035,0.085,0.20,1),'blue':(0.085,0.24,0.45,1),'steel':(.46,.54,.60,1),'silver':(.70,.76,.80,1),
'dark':(.028,.042,.054,1),'rubber':(.055,.072,.079,1),'frame':(.16,.21,.25,1),'gold':(.64,.31,.085,1),
'wood':(.53,.30,.12,1),'wood2':(.75,.48,.205,1),'pellet':(.65,.37,.15,1),
'orange':(.92,.51,.105,1),'white':(.89,.92,.93,1),'floor':(.72,.77,.80,1),'interior':(.25,.30,.33,1)}
M={}
def material(name,rgba):
 mat=bpy.data.materials.new(name);mat.diffuse_color=rgba;mat.use_nodes=True
 p=mat.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=rgba
 p.inputs['Metallic'].default_value=.65 if name in ('steel','silver','interior','frame') else .23 if name in ('navy','blue','orange') else 0
 p.inputs['Roughness'].default_value=.36 if name in ('steel','silver') else .65
 return mat
def finish(obj,mat,bevel=0):
 obj.data.materials.append(M[mat])
 if bevel:
  mod=obj.modifiers.new('Soft machined edges','BEVEL');mod.width=bevel;mod.segments=2
  mod=obj.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
 return obj
def box(name,pos,size,mat,bevel=.035,rot=None,parent=None):
 bpy.ops.mesh.primitive_cube_add(size=1,location=pos);o=bpy.context.object;o.name=name;o.dimensions=size
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if rot:o.rotation_euler=rot
 if parent:o.parent=parent
 return finish(o,mat,bevel)
def cyl(name,pos,r,depth,mat,axis='Z',verts=28,parent=None):
 bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=r,depth=depth,location=pos);o=bpy.context.object;o.name=name
 if axis=='X':o.rotation_euler[1]=pi/2
 elif axis=='Y':o.rotation_euler[0]=pi/2
 if parent:o.parent=parent
 for p in o.data.polygons:p.use_smooth=len(p.vertices)<5
 return finish(o,mat,.014)
def empty(name,pos=(0,0,0)):
 o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o);o.location=pos;return o
def mesh(name,verts,faces,mat,parent=None):
 q=bpy.data.meshes.new(name);q.from_pydata(verts,[],faces);q.update();o=bpy.data.objects.new(name,q);bpy.context.collection.objects.link(o)
 if parent:o.parent=parent
 return finish(o,mat)
def beam(name,a,b,width,mat):
 a,b=Vector(a),Vector(b);v=b-a;o=box(name,(a+b)/2,(width,width,v.length),mat,.012);o.rotation_euler=v.to_track_quat('Z','Y').to_euler();return o
def pipe(name,a,b,r,mat):
 a,b=Vector(a),Vector(b);v=b-a;o=cyl(name,(a+b)/2,r,v.length,mat);o.rotation_euler=v.to_track_quat('Z','Y').to_euler();return o
def ring(name,pos,outer,inner,depth,mat,axis='Y',segments=44,parent=None):
 # annular actual mesh, open center
 verts=[]
 for z in (-depth/2,depth/2):
  for r in (outer,inner):
   for i in range(segments):
    th=i*2*pi/segments;verts.append((r*cos(th),r*sin(th),z))
 faces=[];n=segments
 for i in range(n):
  j=(i+1)%n
  faces += [(i,j,2*n+j,2*n+i),(n+i,3*n+i,3*n+j,n+j),(i,n+i,n+j,j),(2*n+i,2*n+j,3*n+j,3*n+i)]
 o=mesh(name,verts,faces,mat,parent);o.location=pos
 if axis=='Y':o.rotation_euler[0]=pi/2
 if axis=='X':o.rotation_euler[1]=pi/2
 return o
def hopper(name,x,y,z,bottom,top,h,mat='blue',front_open=False):
 # genuinely hollow tapered sheet-metal hopper
 bx,by=bottom[0]/2,bottom[1]/2;tx,ty=top[0]/2,top[1]/2;t=.055
 coords=[]
 for a,b,Z in [(bx,by,z),(tx,ty,z+h),(max(.03,bx-t),max(.03,by-t),z),(tx-t,ty-t,z+h)]:
  coords.extend([(x-a,y-b,Z),(x+a,y-b,Z),(x+a,y+b,Z),(x-a,y+b,Z)])
 faces=[]
 for i in range(4):
  if front_open and i==0:continue
  j=(i+1)%4
  faces.extend([(i,j,4+j,4+i),(8+i,12+i,12+j,8+j),(4+i,4+j,12+j,12+i),(i,8+i,8+j,j)])
 o=mesh(name,coords,faces,mat)
 for i in range(4):
  if front_open and i==0:continue
  a=coords[4+i];b=coords[4+(i+1)%4];beam(name+' rim',a,b,.08,'silver')
 return o
def skid(name,x,y,w,d,h):
 for xx in (x-w/2+.12,x+w/2-.12):
  for yy in (y-d/2+.12,y+d/2-.12):
   box(name+' column',(xx,yy,h/2),(.12,.16,h),'frame',.02)
   box(name+' mounting foot',(xx,yy,.065),(.29,.32,.10),'steel')
 for yy in (y-d/2+.12,y+d/2-.12):
  box(name+' lateral beam',(x,yy,.32),(w,.13,.15),'frame')
  box(name+' top support',(x,yy,h-.10),(w,.15,.16),'frame')
 for xx in (x-w/2+.12,x+w/2-.12):
  box(name+' cross beam',(xx,y,.50),(.13,d,.13),'frame')
def bolted_panel(name,x,y,z,w,h,mat='navy'):
 box(name,(x,y,z),(w,.08,h),mat,.045)
 for dx in (-w/2+.12,w/2-.12):
  for dz in (-h/2+.12,h/2-.12):
   cyl('Hex fastener',(x+dx,y-.07,z+dz),.042,.045,'silver','Y',6)
def motor(name,pos,size=1,axis='X'):
 # finned blue induction motor with shaft, flanged face, terminal box
 x,y,z=pos;r=.29*size;length=.76*size
 o=cyl(name,(x,y,z),r,length,'blue',axis)
 for k in range(12):
  a=k*2*pi/12
  if axis=='X':
   p=(x,y+cos(a)*(r+.025),z+sin(a)*(r+.025));q=box('Motor cooling fin',p,(length*.82,.075*size,.11*size),'navy',.009);q.rotation_euler[0]=a
  else:
   p=(x+cos(a)*(r+.025),y,z+sin(a)*(r+.025));q=box('Motor cooling fin',p,(.075*size,length*.82,.11*size),'navy',.009);q.rotation_euler[1]=-a
 if axis=='X':
  for side in (-1,1):cyl('Motor end flange',(x+side*(length/2),y,z),r*1.12,.10*size,'steel','X')
  cyl('Motor drive shaft',(x+length*.65,y,z),r*.33,.26*size,'silver','X')
 else:
  for side in (-1,1):cyl('Motor end flange',(x,y+side*(length/2),z),r*1.12,.10*size,'steel','Y')
  cyl('Motor drive shaft',(x,y-length*.65,z),r*.33,.26*size,'silver','Y')
 box('Motor terminal box',(x,y,z+r+.11*size),(.30*size,.29*size,.20*size),'navy')
 box('Motor foot',(x,y,z-r-.06*size),(.54*size,.46*size,.10*size),'frame')
def rotation(obj,axis,revs):
 obj.rotation_mode='XYZ';i={'X':0,'Y':1,'Z':2}[axis]
 init=obj.rotation_euler[i]
 for fr,t in [(1,0),(F,1)]:
  obj.rotation_euler[i]=init+t*2*pi*revs;obj.keyframe_insert(data_path='rotation_euler',index=i,frame=fr)
 linear(obj)
def linear(obj):
 a=obj.animation_data.action if obj.animation_data else None
 if a:
  for fc in a.fcurves:
   for kp in fc.keyframe_points:kp.interpolation='LINEAR'
def pathloop(obj,fn,phase=0):
 for fr in range(1,F+1):
  t=((fr-1)/(F-1)+phase)%1
  obj.location=fn(t)
  obj.keyframe_insert(data_path='location',frame=fr)
 linear(obj)
def chip(name,pos,scale=.10,mat='wood',direction=0):
 o=box(name,pos,(scale*1.8,scale*.60,scale*.46),mat,.014)
 o.rotation_euler=(.18,.17,direction);return o
def pellet(pos,size=.075):
 o=cyl('Biomass pellet',pos,size*.42,size*2,'pellet','Y',12);return o
def conveyor(x1,x2,y,z,w=.92,with_chips=False,pellets=False,seed=1):
 rng=random.Random(seed);length=x2-x1;center=(x1+x2)/2
 # dark closed rubber belt and exposed rails and return rollers
 box('Conveyor belt',(center,y,z),(length,w,.11),'rubber',.025)
 for side in (-1,1):
  sy=y+side*(w/2+.07)
  box('Conveyor channel rail',(center,sy,z-.09),(length+.15,.11,.27),'navy',.02)
  for xx in (x1+.20,x2-.20):
   beam('Conveyor support',(xx,sy,.13),(xx,sy,z-.15),.085,'steel')
   box('Conveyor pad',(xx,sy,.075),(.28,.28,.08),'frame')
 for end in (x1+.03,x2-.03):
  drive=empty('Turning belt drum',(end,y,z-.07))
  cyl('Drum',(0,0,0),.125,w+.20,'steel','Y',24,drive)
  for j in range(8):
   a=j*pi/4;box('Drum grip',(sin(a)*.115,0,cos(a)*.115),(.035,w+.18,.035),'dark',.005,parent=drive)
  rotation(drive,'Y',2 if end==x1+.03 else 3)
 for i in range(9):
  o=box('Moving belt rib',(x1,y,z+.07),(.035,w-.06,.025),'steel',.006)
  pathloop(o,lambda t:(x1+.12+t*(length-.24),y,z+.07),i/9)
 motor('Conveyor gearmotor',(x2-.10,y+w/2+.42,z-.13),.70,'Y')
 if with_chips or pellets:
  for i in range(20):
   dy=rng.uniform(-w*.31,w*.31)
   o=pellet((x1,y,z+.15),.08) if pellets else chip('Biomass flake',(x1,y,z+.12),rng.uniform(.07,.12),'wood2' if i%3==0 else 'wood',rng.random()*pi)
   pathloop(o,lambda t,dy=dy:(x1+.16+t*(length-.32),y+dy,z+.14),i/20)
def bolts_circle(name,x,y,z,r,count=14):
 for i in range(count):
  a=2*pi*i/count;cyl(name,(x+r*cos(a),y,z+r*sin(a)),.055,.07,'silver','Y',6)
def prepare():
 # Intake hopper -> metered feeder -> conveyor with raw flakes
 skid('Intake frame',-1.35,0,2.20,1.78,1.62)
 box('Feeder casing',(-1.35,0,1.60),(1.73,1.43,.70),'navy')
 hopper('Receiving hopper',-1.35,0,1.92,(.75,.78),(2.42,1.94),1.23,'blue',True)
 # visible bulk heap within hopper
 rng=random.Random(11)
 for i in range(30):
  x=-1.35+rng.uniform(-.56,.56);y=rng.uniform(-.38,.43);z=2.18+rng.uniform(.02,.18)
  chip('Raw feedstock in hopper',(x,y,z),rng.uniform(.09,.20),'wood2' if i%3 else 'wood',rng.random()*pi)
 # front cutaway with twin feed rollers, teeth trace real motion
 panel=box('Feeder top cover',(-1.35,-.39,1.92),(1.68,.60,.09),'silver')
 for j,xx in enumerate((-1.69,-1.01)):
  roll=empty('Feed roller shaft',(xx,-.78,1.59))
  cyl('Feeder rotor',(0,0,0),.24,.67,'steel','Y',24,roll)
  for k in range(10):
   a=k*2*pi/10;obj=box('Roller gripping tooth',(.25*cos(a),0,.25*sin(a)),(.11,.66,.10),'silver',.01,parent=roll);obj.rotation_euler[1]=-a
  cyl('Rotor bearing',(xx,-1.18,1.59),.13,.10,'navy','Y')
  rotation(roll,'Y',2 if j==0 else -2)
 box('Feed outlet chute',(-.30,-.01,1.13),(.95,.92,.13),'steel',.02,(0,.42,0))
 for yy in (-.50,.50):box('Chute rails',(-.30,yy,1.26),(.95,.08,.24),'blue',.015,(0,.42,0))
 motor('Feeder motor',(-2.55,.19,1.56),1.05,'X')
 conveyor(-.18,3.22,0,.79,1.03,True,seed=9)
 # falling chips pass through metered feed
 for i in range(14):
  dy=rng.uniform(-.26,.26);o=chip('Falling biomass fragment',(-.90,dy,2.2),.09,'wood2' if i%3 else 'wood',rng.random()*pi)
  def fn(t,dy=dy):
   if t<.43:return (-1.35+.12*sin(t*7),dy,2.80-t*2.35)
   p=(t-.43)/.57;return (-1.25+p*1.35,dy,1.79-p*.87)
  pathloop(o,fn,i/14)
 # receiving bin
 hopper('Collection receiver',3.26,0,.10,(.88,.83),(1.13,1.14),.50,'frame',True)
def process():
 # ring-die milling chamber, front cutaway for the exposed ring and internal forming rollers.
 skid('Pellet press skid',-.15,0,4.15,1.80,.63)
 box('Drive pedestal',(-1.52,.08,1.06),(1.78,1.45,1.02),'navy')
 bolted_panel('Removable gearbox panel',-1.58,-.68,1.06,1.43,.77)
 motor('Pellet press drive',(-2.11,.48,1.86),1.25,'X')
 cyl('Gearbox coupling',(-.88,.18,1.60),.38,.43,'steel','X')
 box('Press rear housing',(.58,.36,1.70),(1.97,1.18,2.14),'blue',.07)
 box('Press lower casing',(.58,-.02,.78),(1.97,1.40,.45),'navy')
 # body cover made from real annular ring; front is cut away
 ring('Fixed forming chamber rim',(.60,-.38,1.73),1.09,.88,.34,'navy')
 bolts_circle('Housing perimeter bolt',.60,-.58,1.73,1.00,16)
 die=empty('Rotating annular die',(.60,-.67,1.73))
 ring('Perforated ring die',(0,0,0),.90,.68,.32,'silver','Y',48,die)
 # dark die opening detail on front face, repeated on annulus
 for k in range(28):
  a=2*pi*k/28
  for r in (.735,.83):
   cyl('Die perforation',(r*cos(a),-.175,r*sin(a)),.037,.024,'dark','Y',10,die)
 rotation(die,'Y',2)
 axle=empty('Roller support hub',(.60,-.84,1.73))
 cyl('Center shaft',(0,0,0),.22,.23,'navy','Y',24,axle)
 for j,a in enumerate((pi*.18,pi*1.18)):
  x=.40*cos(a);z=.40*sin(a)
  beam('Roller pivot bracket',(.60,-.80,1.73),(.60+x,-.80,1.73+z),.15,'frame')
  roller=empty('Counter-rotating press roller',(.60+x,-.94,1.73+z))
  cyl('Forming roller',(0,0,0),.245,.31,'steel','Y',32,roller)
  for k in range(12):
   q=2*pi*k/12;obj=box('Roller surface knurl',(.239*cos(q),0,.239*sin(q)),(.055,.32,.045),'silver',.008,parent=roller);obj.rotation_euler[1]=-q
  cyl('Roller axle cap',(0,-.19,0),.085,.065,'navy','Y',18,roller)
  rotation(roller,'Y',-3)
 # inlet hopper/conditioner
 hopper('Meal supply hopper',.60,.06,2.79,(.56,.54),(1.20,1.04),.69,'blue',True)
 pipe('Conditioned feed tube',(.60,.05,2.80),(.60,-.15,2.48),.22,'steel')
 # lower pellet outlet and continuous receiving belt
 box('Pellet outlet chute',(.75,-.85,.60),(1.28,1.13,.11),'steel',.02,(0,-.22,0))
 for yy in (-1.42,-.29):box('Outlet chute wall',(.75,yy,.77),(1.24,.09,.31),'navy',.02,(0,-.22,0))
 conveyor(1.05,3.12,-.50,.39,.90,pellets=True,seed=5)
 rng=random.Random(17)
 for i in range(16):
  dx=rng.uniform(-.35,.35);y=rng.uniform(-.12,.12);o=pellet((.6,-.91,1.07),.076)
  pathloop(o,lambda t,dx=dx,y=y:(.46+dx+t*.94,-.94+y,1.08-t*.60),i/16)
 # raw fine feed dropping at inlet, shown only high end of chamber
 for i in range(9):
  dx=rng.uniform(-.17,.17);o=chip('Conditioned meal',(.6,-.44,2.95),.06,'wood2',rng.random()*pi)
  pathloop(o,lambda t,dx=dx:(.60+dx,-.38-t*.40,3.12-t*.65),i/9)
def finish_model():
 # Counter-flow cooling tower with cutaway face and downstream vibrating screen.
 skid('Cooler leg frame',-1.48,.04,1.93,1.74,1.12)
 box('Cooling vessel left wall',(-2.44,.06,2.01),(.13,1.54,1.85),'blue')
 box('Cooling vessel right wall',(-.52,.06,2.01),(.13,1.54,1.85),'blue')
 box('Cooling vessel rear wall',(-1.48,.78,2.01),(1.96,.13,1.85),'navy')
 box('Cooler base tray',(-1.48,.06,1.14),(1.96,1.52,.14),'steel')
 box('Cooler top flange',(-1.48,.06,2.96),(2.13,1.74,.16),'steel')
 hopper('Pellet inlet',-1.48,.05,3.02,(.75,.68),(1.40,1.12),.63,'blue',True)
 for z in (1.32,1.95,2.55,2.85):
  box('Cooling column reinforcing rib',(-1.48,-.71,z),(1.94,.08,.09),'silver')
 for z in (1.68,2.22):
  for k in range(7):
   box('Air inlet louver',(-1.48+k*.20-.60,-.50,z),(.16,.88,.055),'steel',.012,(.09,0,0))
 # visible fan and ventilation duct on side
 pipe('Air plenum',(-.51,.39,2.46),(.25,.39,2.46),.30,'steel')
 fan=empty('Spinning cooler fan',(.26,.14,2.46))
 ring('Fan fixed casing',(.26,.12,2.46),.56,.44,.31,'navy')
 cyl('Fan hub',(0,0,0),.12,.29,'steel','Y',24,fan)
 for k in range(7):
  a=2*pi*k/7; blade=box('Air fan blade',(.25*cos(a),0,.25*sin(a)),(.34,.08,.14),'silver',.015,parent=fan);blade.rotation_euler[1]=-a-.36
 rotation(fan,'Y',4)
 motor('Cooler fan motor',(.26,.64,2.46),.78,'Y')
 # lower hopper and inclined screen vibrating on steel springs.
 hopper('Cooler discharge cone',-1.48,.05,.78,(.62,.60),(1.84,1.46),.36,'blue',True)
 screen=empty('Vibrating screening deck',(.43,-.01,.66))
 box('Sieve base',(0,0,0),(2.52,1.27,.16),'navy',.03,parent=screen)
 for side in (-1,1):box('Sieve side wall',(0,side*.61,.16),(2.52,.10,.32),'steel',.02,parent=screen)
 for k in range(11):box('Screen separation grate',(-1.14+k*.216,0,.11),(.055,1.10,.06),'steel',.006,parent=screen)
 for xx in (-.86,1.72):
  for yy in (-.46,.46):
   box('Screen isolator support',(xx,yy,.25),(.22,.21,.49),'frame')
   for j in range(5):ring('Suspension spring turn',(xx,yy,.38+j*.028),.12,.083,.022,'silver','Z',18)
 for fr in range(1,F+1):
  t=(fr-1)/(F-1);screen.location=(.43+.035*sin(t*2*pi*12),-.01,.66+.025*cos(t*2*pi*12));screen.keyframe_insert(data_path='location',frame=fr)
 linear(screen)
 motor('Screen drive',(.48,.90,.70),.62,'Y')
 conveyor(1.61,3.20,0,.39,.92,pellets=True,seed=4)
 rng=random.Random(23)
 for i in range(22):
  dx=rng.uniform(-.54,.54);dy=rng.uniform(-.38,.27);o=pellet((-1.48+dx,dy,2.90),.073)
  pathloop(o,lambda t,dx=dx,dy=dy:(-1.48+dx,dy,2.94-1.83*t),i/22)
 for i in range(15):
  dy=rng.uniform(-.44,.44);o=pellet((-.55,dy,.83),.077)
  pathloop(o,lambda t,dy=dy:(-.79+2.35*t,dy,.83-.12*t+.018*sin(t*66)),i/15)
def point(obj,target):obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
def scene_setup(slug):
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 for name,col in PALETTE.items():M[name]=material(name,col)
 bpy.context.scene.frame_start=1;bpy.context.scene.frame_end=F;bpy.context.scene.render.fps=FPS
 return bpy.context.scene
def render_setup(s,slug):
 # lighting and a neutral plinth do not get exported into models
 box('Studio plinth',(0,0,-.15),(9.7,6.4,.21),'floor',.10)
 box('Ground plane',(0,0,-.31),(200,200,.10),'white',0)
 bpy.ops.object.camera_add(location=(8.3,-11.9,7.0));cam=bpy.context.object;point(cam,(.12,0,1.55 if slug=='prepare' else 1.75 if slug=='finish' else 1.5));cam.data.type='ORTHO';cam.data.ortho_scale=9.05 if slug in ('prepare','finish') else 8.25;s.camera=cam
 for name,pos,power,size in [('Key',(-3,-5,7),1400,6),('Fill',(5,-2,4),900,5),('Rim',(0,4,6),1300,5)]:
  bpy.ops.object.light_add(type='AREA',location=pos);l=bpy.context.object;l.name=name;l.data.energy=power;l.data.shape='DISK';l.data.size=size;point(l,(0,0,1))
 s.world.color=(.25,.25,.25);s.render.resolution_x=756;s.render.resolution_y=476;s.render.resolution_percentage=100
 s.render.image_settings.file_format='PNG';s.render.film_transparent=False
 s.render.engine='BLENDER_WORKBENCH'
 s.display.shading.light='STUDIO';s.display.shading.studio_light='paint.sl';s.display.shading.color_type='MATERIAL';s.display.shading.show_shadows=True;s.display.shading.show_cavity=True;s.display.shading.cavity_type='BOTH';s.display.shading.curvature_ridge_factor=1.3;s.display.shading.curvature_valley_factor=1.2;s.display.shading.show_specular_highlight=True
 s.display.shading.background_type='WORLD';s.view_settings.view_transform='Standard'
 s.display.render_aa='8'
def deduplicate_model():
 # Bake each unique bevel just once, then re-use its mesh across identical components.
 # This preserves quality and cuts loading size for repeated hardware and material particles.
 depsgraph=bpy.context.evaluated_depsgraph_get()
 cache={}
 for obj in list(bpy.context.scene.objects):
  if obj.type!='MESH':continue
  k=(tuple(tuple(round(v,5) for v in vert.co) for vert in obj.data.vertices),
     tuple(tuple(poly.vertices) for poly in obj.data.polygons),tuple(m.name for m in obj.data.materials),
     tuple((m.type, round(m.width,5),m.segments) if m.type=='BEVEL' else (m.type,) for m in obj.modifiers))
  if k not in cache:
   cache[k]=bpy.data.meshes.new_from_object(obj.evaluated_get(depsgraph),depsgraph=depsgraph)
  obj.modifiers.clear();obj.data=cache[k]
 print('Unique baked meshes',len(cache),flush=True)
def main():
 only=os.environ.get('FIELDLINE_STAGE')
 for slug,fn in [('prepare',prepare),('process',process),('finish',finish_model)]:
  if only and slug!=only:continue
  s=scene_setup(slug);fn();s.frame_set(1);deduplicate_model();bpy.ops.object.select_all(action='SELECT')
  print('EXPORT',slug,len(bpy.context.scene.objects),flush=True)
  bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,slug+'.glb'),export_format='GLB',use_selection=True,export_apply=False,export_animations=True,export_animation_mode='SCENE',export_draco_mesh_compression_enable=False,export_cameras=False,export_lights=False)
  render_setup(s,slug)
  folder=os.path.join(TEMP,slug);os.makedirs(folder,exist_ok=True)
  # first frame for visual review; full animation unless preview only
  if os.environ.get('FIELDLINE_PREVIEW'):
   s.frame_set(15);s.render.filepath=os.path.join(folder,'preview.png');bpy.ops.render.render(write_still=True)
  else:
   s.frame_end=F-1;s.render.filepath=os.path.join(folder,'frame_');print('RENDER',slug,flush=True);bpy.ops.render.render(animation=True)
if __name__=='__main__':main()
