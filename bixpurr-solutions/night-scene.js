/* Original Bixpurr Signal Foundry.
 * A compact perspective renderer for the studio's own extruded cat mark.
 * Geometry is built in 3D; faces are lit, projected and depth sorted. No libraries.
 */
(() => {
 const root=document.querySelector('.signal-scene'), canvas=document.querySelector('#signal-canvas');
 if(!root||!canvas)return;
 const ctx=canvas.getContext('2d',{alpha:true}), reduce=matchMedia('(prefers-reduced-motion: reduce)');
 if(!ctx)return;
 const modeData=[
  {title:'01 / DESIGN',desc:'Make the experience unmistakable.',link:'#work',color:[208,250,83],spread:.16},
  {title:'02 / ENGINEERING',desc:'Build the system behind the screen.',link:'#apps',color:[178,218,255],spread:.34},
  {title:'03 / AUTOMATION',desc:'Connect the steps. Remove the repetition.',link:'#automation',color:[246,189,103],spread:.52}
 ];
 let mode=0,paused=reduce.matches,visible=true,hidden=document.hidden,frame=0,width=0,height=0,dpr=1,last=0,yaw=-.60,pitch=.28,targetYaw=-.60,targetPitch=.28,auto=.0,spread=.16,scroll=0,drag=null;
 const btn=root.querySelector('#scene-motion'),modeButtons=[...root.querySelectorAll('[data-scene]')];
 const v=(x,y,z)=>[x,y,z],sub=(a,b)=>a.map((n,i)=>n-b[i]),norm=a=>{const l=Math.hypot(...a)||1;return a.map(n=>n/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,n,i)=>s+n*b[i],0);
 const rgb=(c,k=1)=>'rgb('+c.map(n=>Math.min(255,Math.max(0,Math.round(n*k)))).join(',')+')';
 const mat={black:[31,39,34],edge:[82,95,84],steel:[122,142,127],dark:[19,26,22],lime:[204,245,82],face:[48,59,50],line:[104,123,103]};
 let faces=[];
 function face(pts,col,edge=false,glow=false,part=0){faces.push({pts,col,edge,glow,part})}
 function ring(r1,r2,z,depth,col,segments=64,part=0,angle=0,gap=0){
  for(let i=0;i<segments;i++){const a=angle+2*Math.PI*i/segments+gap,b=angle+2*Math.PI*(i+1)/segments-gap;if(b<=a)continue;
   const p=(r,t,h)=>v(r*Math.cos(t),r*Math.sin(t),h);
   const a0=p(r1,a,z),a1=p(r2,a,z),b0=p(r1,b,z),b1=p(r2,b,z),a2=p(r1,a,z-depth),a3=p(r2,a,z-depth),b2=p(r1,b,z-depth),b3=p(r2,b,z-depth);
   face([a0,a1,b1,b0],col,false,false,part);face([a1,a3,b3,b1],mat.edge,false,false,part);face([a0,b0,b2,a2],mat.dark,false,false,part);face([a2,b2,b3,a3],mat.dark,false,false,part);
   if(gap){face([a0,a2,a3,a1],mat.edge,false,false,part);face([b0,b1,b3,b2],mat.edge,false,false,part)}
  }
 }
 function prism(poly,z,depth,col,side=mat.edge,part=0,glow=false){
   const front=poly.map(([x,y])=>v(x,y,z)),back=poly.map(([x,y])=>v(x,y,z-depth));
   face(front,col,true,glow,part);face([...back].reverse(),mat.dark,false,false,part);
   for(let i=0;i<poly.length;i++){let j=(i+1)%poly.length;face([front[i],front[j],back[j],back[i]],side,true,false,part)}
 }
 function box(x,y,w,h,z,d,col,part=0,glow=false){prism([[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],z,d,col,mat.dark,part,glow)}
 function bevelRect(w,h,r){return [[-w/2+r,-h/2], [w/2-r,-h/2],[w/2,-h/2+r],[w/2,h/2-r],[w/2-r,h/2],[-w/2+r,h/2],[-w/2,h/2-r],[-w/2,-h/2+r]]}
 function plate(w,h,r,z,d,col,part){prism(bevelRect(w,h,r),z,d,col,mat.edge,part)}
 // Segmented dark metal gimbal & inner instrument dial.
 ring(1.61,1.93,-.43,.17,mat.steel,40,0,Math.PI/40,.012);
 ring(1.44,1.54,-.31,.08,mat.edge,48,0,0,.003);
 ring(1.37,1.40,-.26,.035,mat.lime,44,0,0,.012);
 // The rear technical plate uses the own brand mark's outline as a cutaway.
 plate(2.12,2.12,.25,-.10,.18,mat.black,1);
 plate(1.88,1.88,.21,.01,.055,mat.edge,1);
 plate(1.80,1.80,.18,.035,.035,mat.dark,1);
 // circuit traces and solder pads: structured, not random stars.
 for(let i=0;i<5;i++){let q=-.73+i*.36;box(q,.72,.018,.22,.07,.012,mat.line,1);box(q,-.72,.018,.22,.07,.012,mat.line,1);box(-.72,q,.22,.018,.07,.012,mat.line,1);box(.72,q,.22,.018,.07,.012,mat.line,1);box(q,.82,.07,.035,.085,.014,mat.lime,1,true);box(q,-.82,.07,.035,.085,.014,mat.lime,1,true)}
 // Brand cat mask, extruded directly from the studio's original vector logo.
 const cat=[[10,10],[20,17],[28,17],[38,10],[38,33],[24,40],[10,33]].map(([x,y])=>[(x-24)*.064,(24-y)*.064]);
 // concave polygon is filled as a path in the software renderer.
 prism(cat,.36,.23,mat.face,mat.steel,2);
 const ridge=cat.map(([x,y])=>[x*.88,y*.88]);prism(ridge,.40,.04,mat.dark,mat.edge,2);
 box(-.38,.025,.27,.29,.438,.025,mat.lime,2,true);box(.38,.025,.27,.29,.438,.025,mat.lime,2,true);box(0,-.58,.23,.13,.438,.025,mat.lime,2,true);
 // ring inset metal ticks, only three illuminated segments.
 for(let i=0;i<24;i++){const a=i*Math.PI/12,r=1.73,x=Math.cos(a)*r,y=Math.sin(a)*r;const u=[Math.cos(a),Math.sin(a)],w=[-u[1],u[0]];
 const p=(dr,dw)=>v(x+u[0]*dr+w[0]*dw,y+u[1]*dr+w[1]*dw,-.245);
 face([p(-.047,-.022),p(.047,-.022),p(.047,.022),p(-.047,.022)],i%8===0?mat.lime:mat.dark,false,i%8===0,0)}
 const light=norm([-.5,.7,1.2]);
 function transform(p,part){let [x,y,z]=p;z+=part===2?spread:part===1?spread*.4:0;
  const cy=Math.cos(yaw+auto),sy=Math.sin(yaw+auto),cx=Math.cos(pitch),sx=Math.sin(pitch);
  let x1=x*cy+z*sy,z1=-x*sy+z*cy,y1=y*cx-z1*sx,z2=y*sx+z1*cx;return [x1,y1,z2]};
 function draw(){
  if(!width||!height)return;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
  const scale=Math.min(width,height)*.225,centerX=width*.50,centerY=height*.49+scroll*10,focal=6;
  const project=p=>[centerX+p[0]*scale*focal/(focal-p[2]),centerY-p[1]*scale*focal/(focal-p[2])];
  // Soft integral lighting shadow keeps sculpture grounded in the stage.
  const g=ctx.createRadialGradient(centerX,centerY+height*.27,1,centerX,centerY+height*.27,width*.35);g.addColorStop(0,'rgba(0,0,0,.66)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,width,height);
  const polys=faces.map(f=>{const p=f.pts.map(q=>transform(q,f.part)),n=norm(cross(sub(p[1],p[0]),sub(p[2],p[0])));return {...f,p,n,d:p.reduce((s,q)=>s+q[2],0)/p.length}}).sort((a,b)=>a.d-b.d);
  for(const f of polys){const points=f.p.map(project);ctx.beginPath();points.forEach(([x,y],i)=>i===0?ctx.moveTo(x,y):ctx.lineTo(x,y));ctx.closePath();
    let lit=.40+.62*Math.abs(dot(f.n,light)),base=f.glow||f.col===mat.lime?modeData[mode].color:f.col;
    if(f.glow){ctx.shadowColor=rgb(base);ctx.shadowBlur=7;ctx.fillStyle=rgb(base,1)}
    else{ctx.shadowBlur=0;ctx.fillStyle=rgb(base,lit)}
    ctx.fill();ctx.shadowBlur=0;
    if(f.edge){ctx.strokeStyle=rgb(f.glow?base:mat.steel,.65);ctx.lineWidth=.55;ctx.stroke()}
  }
  root.classList.add('scene-ready');
 }
 function resize(){const rect=canvas.getBoundingClientRect();width=Math.round(rect.width);height=Math.round(rect.height);dpr=Math.min(devicePixelRatio||1,1.5);if(width&&height){canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);draw()}}
 function tick(t){frame=0;if(!visible||hidden||paused)return;if(t-last>30){last=t;auto+=.0035;targetPitch=.28+scroll*.12; yaw+=(targetYaw-yaw)*.075;pitch+=(targetPitch-pitch)*.075;spread+=(modeData[mode].spread-spread)*.08;draw()}frame=requestAnimationFrame(tick)}
 function schedule(){if(!frame&&visible&&!hidden&&!paused)frame=requestAnimationFrame(tick)}
 function toggle(val){paused=val;if(paused&&frame){cancelAnimationFrame(frame);frame=0}btn.textContent=paused?'Play motion':'Pause motion';btn.setAttribute('aria-pressed',String(paused));root.dataset.motion=paused?'paused':'playing';document.documentElement.dataset.studioMotion=paused?'paused':'playing';if(paused){auto=0;yaw=targetYaw;pitch=targetPitch;spread=modeData[mode].spread;draw()}else schedule()}
 function select(next){mode=next;modeButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)));root.querySelector('#scene-title').textContent=modeData[mode].title;root.querySelector('#scene-description').textContent=modeData[mode].desc;root.querySelector('#scene-explore').href=modeData[mode].link;root.style.setProperty('--scene-accent',rgb(modeData[mode].color));if(paused){spread=modeData[mode].spread;draw()}else schedule()}
 btn.addEventListener('click',()=>toggle(!paused));modeButtons.forEach((b,i)=>b.addEventListener('click',()=>select(i)));
 root.querySelector('#scene-left').addEventListener('click',()=>{targetYaw-=.30;if(paused){yaw=targetYaw;draw()}else schedule()});root.querySelector('#scene-right').addEventListener('click',()=>{targetYaw+=.30;if(paused){yaw=targetYaw;draw()}else schedule()});
 canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;drag={x:e.clientX,yaw:targetYaw};canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointermove',e=>{if(!drag)return;targetYaw=drag.yaw+(e.clientX-drag.x)*.011;if(paused){yaw=targetYaw;draw()}});for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,()=>drag=null);
 if('ResizeObserver'in window)new ResizeObserver(resize).observe(canvas);else window.addEventListener('resize',resize,{passive:true});
 if('IntersectionObserver'in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(!visible&&frame){cancelAnimationFrame(frame);frame=0}else schedule()},{threshold:.02}).observe(root);
 document.addEventListener('visibilitychange',()=>{hidden=document.hidden;if(hidden&&frame){cancelAnimationFrame(frame);frame=0}else schedule()});
 window.addEventListener('scroll',()=>{scroll=Math.min(1,Math.max(0,window.scrollY/(root.offsetHeight||1)))},{passive:true});
 reduce.addEventListener?.('change',e=>toggle(e.matches));
 resize();select(0);toggle(paused);
})();
