# Focused native 24-bit depth regression. Inputs come from actual game builders.
import sys,json,math
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path(__file__).resolve().parent))
config=json.load(sys.stdin)
from gl import *
from render import perspective

HEAD='#version 300 es\nprecision highp float;\n'
V=HEAD+'''layout(location=0)in vec3 point;uniform mat4 projection,view;void main(){gl_Position=projection*view*vec4(point,1.);}'''
F=HEAD+'''uniform vec3 color;out vec4 frag;void main(){frag=vec4(color,1.);}'''
def mat(location,values):
 a=np.array(values,dtype=np.float32).T.copy();glUniformMatrix4fv(location,1,0,a.ctypes.data_as(P))
with GLContext(256,256) as ctx:
 program=prog(V,F);glUseProgram(program)
 projection=glGetUniformLocation(program,b'projection');view=glGetUniformLocation(program,b'view');color=glGetUniformLocation(program,b'color')
 vao=gen(glGenVertexArrays);glBindVertexArray(vao);vbo=gen(glGenBuffers);glBindBuffer(0x8892,vbo);glEnableVertexAttribArray(0);glVertexAttribPointer(0,3,0x1406,0,12,None)
 glEnable(0x0B71);glDepthFunc(0x0203);glDepthMask(1);glViewport(0,0,256,256)
 def draw(distance,gap,yaw,tint,bias=False,width=7,height=3):
  co,si=math.cos(yaw),math.sin(yaw);x0,z0=400.1234,-350.6287
  verts=[]
  for x,y in [(-width/2,-height/2),(width/2,-height/2),(width/2,height/2),(-width/2,-height/2),(width/2,height/2),(-width/2,height/2)]:
   verts.extend([x0+x*co+gap*si,y,z0-distance-x*si+gap*co])
  a=np.array(verts,np.float32);glBufferData(0x8892,a.nbytes,a.ctypes.data_as(P),0x88E0)
  c=np.array(tint,np.float32);glUniform3fv(color,1,c.ctypes.data_as(P))
  if bias:glEnable(0x8037);glPolygonOffset(config['overlay']['factor'],config['overlay']['units'])
  else:glDisable(0x8037)
  glDrawArrays(0x0004,0,6)
 def frame(near,d,gap,angle,order,occluder=False,biased=False):
  glClearColor(0,0,0,1);glClear(0x4000|0x0100);mat(projection,perspective(69,1,near,config['far']));m=np.eye(4);m[0,3]=-400.1234;m[2,3]=350.6287;mat(view,m)
  if occluder:draw(d,.5,angle,[1,0,0],False,3,3)
  for plane in order:
   draw(d,gap if plane=='overlay' else 0,angle,[0,1,0] if plane=='overlay' else [1,1,1],biased and plane=='overlay',7 if plane=='overlay' else 12,3 if plane=='overlay' else 5)
  data=np.zeros((1,1,4),np.uint8);glReadPixels(128,128,1,1,0x1908,0x1401,data.ctypes.data_as(P));return data[0,0,:3].tolist()
 counts={'old':0,'new':0,'occluder':0};examples=[];total=0
 for pair in config['pairs']:
  gap=pair['gap']
  for distance in [10,35,75,125,200,300]:
   for jitter in [-.073,0,.081]:
    for angle in [0,.16,-.29]:
     for order in [('overlay','back'),('back','overlay')]:
      total+=1;d=distance+jitter
      for kind,near in [('old',.065),('new',config['near'])]:
       px=frame(near,d,gap,angle,order,biased=kind=='new')
       if px!=[0,255,0]:
        counts[kind]+=1
        if len(examples)<6:examples.append([kind,gap,d,angle,order,px])
      if frame(config['near'],d,gap,angle,order,True,True)!=[255,0,0]:counts['occluder']+=1
 assert counts['old']>0,'Baseline must reproduce lost or flashing printed faces'
 assert counts['new']==0,counts
 assert counts['occluder']==0,counts
 closeCases=[]
 for distance,expected in [(.16,[0,255,0]),(.18,[0,255,0]),(.3,[0,255,0]),(.13,[0,0,0])]:
  pixel=frame(config['near'],distance,.002,0,('overlay','back'),biased=True);assert pixel==expected,(distance,pixel)
  closeCases.append({'distance':distance,'expected':expected,'pixel':pixel})
 check_gl('Depth/occlusion regression')
 print(json.dumps({'status':'PASS','layerCases':total,'occlusionCases':total,'oldBackingWins':counts['old'],'newBackingWins':counts['new'],'occlusionFailures':counts['occluder'],'closeCases':closeCases,'examplesOfOldBackingWins':examples,'engine':'Native GLES3, highp separate view/projection,24-bit depth; not browser GPU validation'}))
