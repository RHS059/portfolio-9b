// Cat Find viewer. Uses six meshes and the Reading animation in Cat-Find.glb.
// Angle stills from the same geometry are requested only when WebGL is unavailable.
(() => {
  'use strict'
  const tau=Math.PI*2
  const clamp=x=>Math.max(0,Math.min(1,x))
  function smooth(x){x=clamp(x);return x*x*(3-2*x)}
  function wrap(a){return ((a%tau)+tau)%tau}
  function shortest(a){return wrap(a+Math.PI)-Math.PI}

  // Only completed revolutions count. A drag can straddle multiple swipes.
  function turntable(){
    let yaw=0,travel=0,lastGesture=-Infinity,lastTurn=-Infinity,count=0
    let spin=null,queued=0,action=null,anchor=null
    const reset=(angle=0)=>{
      yaw=angle;travel=queued=count=0;spin=action=anchor=null
      lastTurn=lastGesture=-Infinity
    }
    function play(t,from=yaw,dir=1,length=1.08){
      action=null;travel=0
      spin={from,delta:dir*tau-shortest(from),start:t,length}
    }
    function score(t,n=1){
      if(t-lastTurn>7)count=0
      lastTurn=t;count=Math.min(3,count+n)
    }
    function react(t){
      spin=null;yaw=travel=0
      if(count===3){action={type:'sick',start:t};count=queued=0}
      else if(queued){queued--;play(t,0,1,.84)}
      else action={type:'dizzy',start:t}
    }
    function tap(t,still=false){
      if(action?.type==='sick')return
      if(spin){queued=Math.min(2,queued+1);return}
      if(still){score(t);react(t);return}
      play(t)
    }
    function dragStart(t){
      if(t-lastGesture>2.5)travel=0
      anchor={yaw,travel}
      action=spin=null;queued=0
    }
    function drag(delta){
      if(!anchor)return
      yaw=wrap(anchor.yaw+delta)
      travel=anchor.travel+delta
    }
    function release(t,velocity=0,still=false,precise=false){
      if(!anchor)return
      anchor=null;lastGesture=t
      const turns=Math.floor(Math.abs(travel)/tau+1e-6)
      if(turns){score(t,turns);react(t);return}
      const quick=Math.abs(travel)>.21*tau&&Math.abs(velocity)>4&&travel*velocity>0
      if(!precise&&(Math.abs(travel)>=.73*tau||quick)){
        if(still){score(t);react(t);return}
        const dir=Math.sign(travel),rest=wrap(-dir*yaw)
        spin={from:yaw,delta:dir*(rest||tau),start:t,length:.18+.62*rest/tau}
        travel=0
      }
    }
    function step(t,still=false){
      if(spin){
        const k=clamp((t-spin.start)/spin.length)
        yaw=wrap(spin.from+spin.delta*smooth(k))
        if(k>=1){score(t);react(t)}
      }
      if(action&&t-action.start>=(still?.95:action.type==='sick'?3.55:2.48))action=null
      return {yaw,state:spin?'spin':anchor?'drag':action?.type||'idle',
        reaction:action?reaction(action.type,still?(action.type==='sick'?1.48:.64):t-action.start):null}
    }
    return {step,reset,tap,dragStart,drag,release,get angle(){return yaw},get running(){return !!(spin||action)}}
  }

  // Pose the head and book independently. The paws inherit the book transform.
  function quaternion(x,y,z){
    const a=Math.sin(x/2),b=Math.cos(x/2),c=Math.sin(y/2),d=Math.cos(y/2),e=Math.sin(z/2),f=Math.cos(z/2)
    return [a*d*f-b*c*e,b*c*f+a*d*e,b*d*e-a*c*f,b*d*f+a*c*e]
  }
  function reaction(type,t){
    const sick=type==='sick',end=sick?3.55:2.48
    const mix=smooth(t/.17)*smooth((end-t)/.45)
    const heave=sick?smooth((t-.66)/.30)*smooth((2.71-t)/.40):0
    const build=sick?Math.sin(Math.PI*clamp((t-.37)/.41)):0
    const pulse=Math.sin(18*t)*heave
    const wobble=(1-.8*heave)*Math.pow(1-clamp(t/end),1.16)
    const sway=Math.sin(8*t)*wobble
    const roll=-.275*sway+.022*pulse
    const x=.13*sway-.13*heave,y=.076*Math.sin(t*15.5)*wobble+.09*build-.025*heave+.013*pulse
    return {type,t,mix,heave,roll,head:quaternion(.095+.06*wobble*Math.cos(8*t)+.116*heave-.125*build,.093*sway,roll),
      position:[x,y,0],book:quaternion(.56-.19*heave,.08*sway,.115*sway+.37*heave),
      cover:[-.055*sway+.60*heave,-1.046-.045*Math.cos(10*t)*wobble+.08*heave,.853+.13*heave]}
  }
  function applyPose(nodes,r){
    if(!r)return
    const adjust=(target,v)=>{
      for(let i=0;i<v.length;i++)target[i]+=(v[i]-target[i])*r.mix
      if(v.length===4){const k=Math.hypot(...target);for(let i=0;i<4;i++)target[i]/=k}
    }
    // Head translation has no glTF track, so start from neutral every frame.
    nodes[1].translation=r.position.map(x=>x*r.mix)
    adjust(nodes[1].rotation,r.head)
    adjust(nodes[4].rotation,r.book);adjust(nodes[4].translation,r.cover)
    nodes[0].translation[1]*=1-r.mix
  }
  function facePoint(r,x,y,z){
    const [a,b,c,w]=r.head,[dx,dy]=r.position
    const p=2*(b*z-c*y),q=2*(c*x-a*z),l=2*(a*y-b*x)
    return [256+512/3.11*(x+w*p+b*l-c*q+dx),256-512/3.11*(y+w*q+c*p-a*l+dy+.181)]
  }
  // Project the expressions onto the animated face. The temporary canvas is
  // transparent at rest and never participates in hit testing.
  function drawReaction(g,r,flat=false){
    const {t,mix,heave}=r
    const point=(x,y,z=.785)=>flat?[256+164*x,251-164*y]:facePoint(r,x,y,z)
    const sin=Math.sin,cos=Math.cos
    const ink='#2a1327',rainbow=['#f36060','#ffa44d','#ffdf5e','#6ddba7','#56c1ef','#a080ed']
    const egg=(x,y,w,h,color,angle=0)=>{
      g.beginPath();g.ellipse(x,y,w,h,angle,0,tau);g.fillStyle=color;g.fill()
    }
    function spark(x,y,size,color,angle){
      g.save();g.translate(x,y);g.rotate(angle);g.beginPath()
      for(let j=0;j<8;j++){
        const radius=j%2?size*.39:size,theta=j*tau/8
        g.lineTo(radius*cos(theta),radius*sin(theta))
      }
      g.closePath();g.lineJoin='round';g.strokeStyle='#742b31';g.lineWidth=2.6;g.stroke()
      g.fillStyle=color;g.fill();g.restore()
    }
    g.save()
    g.lineCap='round';g.lineJoin='round'
    if(mix>.5){
      for(const side of [-1,1]){
        const [x,y]=point(.401*side,-.051)
        g.save();g.translate(x,y);g.rotate(flat?0:-r.roll)
        if(flat)egg(0,0,25,32,'#e6e6ea')
        egg(side*18,31,16,6,heave>.4?'#8ac9a7aa':'#f48c93a0')
        g.lineWidth=8;g.strokeStyle=ink;g.beginPath()
        if(heave>.25){
          g.moveTo(15*side,-15);g.lineTo(-15*side,0);g.lineTo(15*side,13)
        }else{
          g.rotate(side*t*6)
          for(let j=0;j<=74;j++){
            const rad=.343*j,theta=j*.156
            g.lineTo(rad*cos(theta),rad*sin(theta))
          }
          g.lineWidth=6.9
        }
        g.stroke();g.restore()
      }
    }
    // A tilted orbit of little stars, with the closer stars passing over the ears.
    g.save();g.globalAlpha=mix*(1-heave)
    for(let i=0;i<5;i++){
      const angle=t*4.7+tau*i/5,depth=sin(angle)
      const x=256+193*cos(angle),y=76+36*depth+13*cos(angle)
      g.globalAlpha=mix*(1-heave)*(.85+.15*depth)
      spark(x,y,15+depth*4,i%2?'#fff4bd':'#ffcc4a',t*3+angle)
      egg(x-13*depth,y-11*cos(angle),3.2,3.2,'#fff9c5')
    }
    g.restore()
    if(r.type==='sick'&&heave>.15){
      const [x,y]=point(0,-.219,.76)
      egg(x,y,19*heave,14*heave,ink)
      egg(x,y+6,10*heave,5*heave,'#ff8c92')
    }
    if(r.type==='sick'&&t>.92&&t<2.88){
      const [x,y]=point(0,-.219,.76),fill=smooth((t-.92)/.27),drain=smooth((t-2.18)/.36)
      const bottom=465
      // Six contiguous ribbons flow out, arc toward the ground, then drain away.
      function strand(v,k){
        const width=14+35*Math.sqrt(v)+5*sin(19*v-15*t)*v
        return [x-39*Math.sin(v*1.72)+11*sin(v*9-t*12)*v+k*width,y+(bottom-y)*v]
      }
      if(drain<fill){
        g.save()
        for(let j=0;j<6;j++){
          g.beginPath()
          for(let k=0;k<=36;k++)g.lineTo(...strand(drain+(fill-drain)*k/36,j/3-1-.017))
          for(let k=36;k>=0;k--)g.lineTo(...strand(drain+(fill-drain)*k/36,(j+1)/3-1))
          g.closePath();g.fillStyle=rainbow[j];g.fill()
        }
        for(let i=0;i<5;i++){
          let v=(t*1.85+i*.2)%1
          if(v>drain+.06&&v<fill-.05)egg(...strand(v,.65*sin(i*11)),2.4,5.8,'#ffffffa8',.2)
        }
        g.restore()
      }
      if(fill>.93){
        const [cx,cy]=strand(1,0)
        const alpha=smooth((t-1.13)/.14)*smooth((2.88-t)/.4)
        g.save();g.globalAlpha=alpha
        for(let i=0;i<6;i++)egg(cx+23*(i-2.5),cy+5+4*sin(i*4+t*13),22,10+3*cos(i+t*10),rainbow[i])
        for(let i=0;i<20;i++){
          const u=(t*1.78+i*.143)%1,dir=i%2?-1:1
          const dx=dir*(29+u*(40+(i*31)%92)),dy=-4*u*(1-u)*(28+(i*53)%67)
          if(i%4===0)spark(cx+dx,cy+dy,8,'#fff2a3',t+i)
          else egg(cx+dx,cy+dy,3+3*sin(Math.PI*u),6+3*sin(Math.PI*u),rainbow[(i*5)%6],dir*(1-2*u))
        }
        g.restore()
      }
    }
    g.restore()
  }
  if(typeof document==="undefined"){module.exports={turntable,applyPose,drawReaction,reaction};return}
  const assets=document.currentScript.dataset.base || './'
  const agent=document.createElement('div')
  agent.className='cat-agent'
  agent.innerHTML='<img alt="" draggable="false"><canvas aria-hidden="true"></canvas>'
  agent.tabIndex=0
  agent.setAttribute('role','slider')
  agent.setAttribute('aria-label','Tap or press Enter to spin the reading cat. Drag or use arrow keys to rotate.')
  agent.setAttribute('aria-valuemin','0')
  agent.setAttribute('aria-valuemax','359')
  const [photo,canvas]=agent.children
  photo.src=assets+'preview.webp'
  const dial=turntable(),reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const layer=document.createElement('canvas')
  layer.className='effects';layer.setAttribute('aria-hidden','true');agent.append(layer)
  const fx=layer.getContext('2d')
  const clock=()=>performance.now()/1000
  let pause,tilt=0,start=null,last=0,time=0,active=false,paused=reduce.matches
  let raf=0,render=null,picture=0,status='home',moving=false
  const ready=()=>status==='home'
  function clear(){
    start=null;tilt=0;dial.reset();moving=false
  }
  function place(view){
    clear();status=view
    pause=document.querySelector('[data-pause]')
    if(pause)pause.onclick=()=>{paused=!paused;clear();pauseLabel();paint();wake()}
    pauseLabel()
    const slot=document.querySelector('[data-agent]')
    if(slot){
      if(agent.parentElement!==slot)slot.appendChild(agent)
      agent.tabIndex=slot.hasAttribute('data-mini')?-1:0
      if(ready())agent.removeAttribute('aria-hidden')
      else agent.setAttribute('aria-hidden','true')
      paint();wake()
    }else agent.remove()
  }
  window.placeCat=place
  function report(yaw,state){
    const angle=Math.round(wrap(yaw)/tau*360)%360
    const label=state==='sick'?'Rainbow hiccup':state==='dizzy'?'Dizzy':angle+' degrees'
    if(agent.dataset.state!==state)agent.dataset.state=state
    if(agent.getAttribute('aria-valuetext')!==label){
      agent.setAttribute('aria-valuenow',angle)
      agent.setAttribute('aria-valuetext',label)
    }
  }
  function paint(now=clock()){
    if(!agent.isConnected)return
    const {yaw,state,reaction:r}=dial.step(now,paused)
    report(yaw,state);moving=dial.running
    if(r&&fx){
      const w=Math.max(1,Math.min(880,Math.round(agent.clientWidth*Math.min(2,devicePixelRatio))))
      if(layer.width!==w||layer.height!==w)layer.width=layer.height=w
      fx.setTransform(w/512,0,0,w/512,0,0);fx.clearRect(0,0,512,512)
      drawReaction(fx,r,!render)
    }
    if(!render){
      const n=((Math.round(yaw*16/tau)%16)+16)%16
      if(picture!==n)photo.src=assets+(n?'angles/'+n+'.webp':'preview.webp')
      picture=n
      return
    }
    const idle=state==='idle'
    const look=idle&&!paused?(status==='loading'?.16*Math.sin(time*3.1):status==='reply'?.14:.045*Math.sin(time*tau/6)):0
    const phase=idle?(status==='loading'?time*1.35:status==='reply'?3.45+.18*Math.sin(time*1.7):time):0
    render(yaw+look,tilt,phase%6,r)
  }
  function wake(){
    if(raf||document.hidden||!active||!agent.isConnected||(!moving&&(paused||!render)))return
    raf=requestAnimationFrame(frame)
  }
  function frame(now){
    raf=0
    if(!agent.isConnected||!active||document.hidden)return
    if(now-last>=(moving&&!paused?15:32)){
      if(!paused)time+=Math.max(0,Math.min(.065,(now-last)/1000))
      last=now;paint(now/1000)
    }
    wake()
  }
  const vis=new IntersectionObserver(([v])=>{active=v.isIntersecting;if(active){paint();wake()}})
  vis.observe(agent)
  document.addEventListener('visibilitychange',wake)
  new ResizeObserver(()=>{paint();wake()}).observe(agent)
  function spinOnce(){
    if(!ready())return
    dial.tap(clock(),paused);paint();wake()
  }
  function moveTo(v){clear();dial.reset(wrap(v));paint();wake()}
  function sensitivity(){return tau/Math.max(100,Math.min(530,agent.offsetWidth*.94))}
  agent.addEventListener('pointerdown',e=>{
    if(!ready()||e.button!==0||!e.isPrimary)return
    agent.setPointerCapture(e.pointerId)
    start={id:e.pointerId,x:e.clientX,y:e.clientY,px:e.clientX,t:e.timeStamp,speed:0,dragging:false}
  })
  agent.addEventListener('pointermove',e=>{
    if(!start||e.pointerId!==start.id)return
    const dx=e.clientX-start.x,dy=e.clientY-start.y
    if(!start.dragging){
      if(Math.hypot(dx,dy)<6)return
      start.dragging=true;dial.dragStart(clock())
    }
    const dt=e.timeStamp-start.t
    if(dt>0)start.speed=(e.clientX-start.px)*sensitivity()*1000/dt
    start.t=e.timeStamp;start.px=e.clientX
    tilt=Math.max(-.34,Math.min(.34,dy/300))
    dial.drag(dx*sensitivity());paint();wake()
  })
  function finish(e){
    if(!start||e.pointerId!==start.id)return
    const gesture=start;start=null;tilt=0
    if(e.type!=='pointerup'){
      if(gesture.dragging)dial.reset(dial.angle)
    }else if(gesture.dragging){
      dial.release(clock(),e.timeStamp-gesture.t<115?gesture.speed:0,paused)
    }else spinOnce()
    paint();wake()
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])agent.addEventListener(name,finish)
  agent.addEventListener('keydown',e=>{
    if(!ready())return
    if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)spinOnce();return}
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
    e.preventDefault()
    if(e.key==='Home'||e.key==='End')return moveTo(e.key==='Home'?0:Math.PI)
    const t=clock()
    dial.dragStart(t);dial.drag((e.key==='ArrowLeft'?-1:1)*tau/16);dial.release(t,0,paused,true);paint();wake()
  })
  document.querySelectorAll('[data-angle]').forEach(b=>b.onclick=()=>moveTo(Number(b.dataset.angle)*tau/360))
  const spin=document.querySelector('[data-spin]')
  if(spin)spin.onclick=spinOnce
  function pauseLabel(){
    if(pause){pause.textContent=paused?'Play':'Pause';pause.hidden=!render}
  }
  reduce.addEventListener?.('change',()=>{paused=reduce.matches;clear();pauseLabel();paint();wake()})
  place('home')
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power',premultipliedAlpha:true})
  if(!gl)return
  function fallback(){
    render=null;pauseLabel();photo.hidden=false;canvas.style.opacity='0';picture=-1;paint()
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()})
  canvas.addEventListener('webglcontextrestored',()=>init().catch(fallback))
  async function init(){
    const response=await fetch(assets+'Cat-Find.glb')
    if(!response.ok)throw Error('Model unavailable')
    const data=await response.arrayBuffer(),dv=new DataView(data)
    if(dv.getUint32(0,true)!==0x46546c67||dv.getUint32(8,true)!==data.byteLength)throw Error('Incomplete model')
    const size=dv.getUint32(12,true)
    const model=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,size)))
    function bytes(i){
      const v=model.bufferViews[i]
      return new Uint8Array(data,28+size+v.byteOffset,v.byteLength)
    }
    const program=gl.createProgram()
    function shader(type,src){
      const s=gl.createShader(type)
      gl.shaderSource(s,src);gl.compileShader(s)
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
      gl.attachShader(program,s)
    }
    shader(gl.VERTEX_SHADER,`
      attribute vec3 position, normal, pigment;
      uniform vec4 joint;
      uniform vec3 offset;
      uniform vec3 origin;
      uniform vec4 pose;
      uniform vec2 scale;
      uniform float lid, bob;
      varying mediump vec3 N, base;
      vec3 turn(vec3 p) {
        vec3 q=vec3(p.x*pose.x+p.z*pose.y,p.y,p.z*pose.x-p.x*pose.y);
        return vec3(q.x,q.y*pose.z-q.z*pose.w,q.z*pose.z+q.y*pose.w);
      }
      vec3 rotateLocal(vec3 p){
        return p+2.*cross(joint.xyz,cross(joint.xyz,p)+joint.w*p);
      }
      void main(){
        vec3 p=turn(rotateLocal(position*vec3(1.,lid,1.)+origin)+offset);
        gl_Position=vec4((p.xy+vec2(0.,bob+.181))*scale,-p.z*.6,1.);
        N=turn(rotateLocal(normal));base=pigment;
      }`)
    shader(gl.FRAGMENT_SHADER,`
      precision mediump float;
      uniform float glass;
      varying mediump vec3 N,base;
      void main(){
        vec3 n=normalize(N);
        vec3 l=normalize(vec3(-.48,.78,.66));
        float key=max(dot(n,l),0.);
        float fill=max(dot(n,normalize(vec3(.7,.12,.6))),0.);
        vec3 light=vec3(.465,.489,.53)+vec3(.50,.483,.442)*key+.117*fill+.125*n.y;
        vec3 c=base*light;
        float satiny=pow(max(0.,dot(n,normalize(vec3(-.4,.52,.76)))),19.);
        c+=vec3(.049,.052,.055)*satiny*smoothstep(.02,.4,base.b);
        float edge=1.-clamp(n.z,0.,1.);
        c+=vec3(.076,.102,.145)*edge*edge*(.65+.35*n.y)*smoothstep(.04,.5,base.b);
        if(glass>.5){
          float gleam=max(0.,dot(n,normalize(vec3(-.28,.41,.87))));
          c=vec3(.0035,.004,.007)+vec3(.127)*pow(gleam,60.)+vec3(.017)*pow(gleam,8.)+.015*edge*edge;
        }
        gl_FragColor=vec4(pow(max(c,vec3(0.)),vec3(.45455)),1.);
      }`)
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    const U={},A={}
    for(const k of ['origin','offset','joint','pose','scale','lid','bob','glass'])U[k]=gl.getUniformLocation(program,k)
    for(const k of ['position','normal','pigment'])A[k]=gl.getAttribLocation(program,k)
    const buf=model.bufferViews.map((v,i)=>{
      if(!v.target)return null
      const b=gl.createBuffer();gl.bindBuffer(v.target,b);gl.bufferData(v.target,bytes(i),gl.STATIC_DRAW);return b
    })
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE)
    // Sample the exported glTF keyframes directly. Each child part stays in
    // the frame of its parent, including the two detached paws.
    function floats(i){
      const b=bytes(model.accessors[i].bufferView)
      return new Float32Array(b.buffer,b.byteOffset,b.byteLength/4)
    }
    const motion=model.animations[0],nodes=model.nodes
    const tracks=motion.channels.map(channel=>{
      const {input,output}=motion.samplers[channel.sampler],times=floats(input),values=floats(output)
      const {node,path}=channel.target,n=path==="rotation"?4:3
      const vector=nodes[node][path]=new Float32Array(n)
      return t=>{
        let j=0
        while(j<times.length-2&&times[j+1]<t)j++
        const a=(t-times[j])/(times[j+1]-times[j])
        for(let k=0;k<n;k++)vector[k]=(1-a)*values[j*n+k]+a*values[(j+1)*n+k]
        if(n===4){const len=Math.hypot(...vector);for(let k=0;k<4;k++)vector[k]/=len}
      }
    })
    function bind(loc,i,count){
      const v=model.accessors[i]
      gl.bindBuffer(gl.ARRAY_BUFFER,buf[v.bufferView]);gl.enableVertexAttribArray(loc)
      gl.vertexAttribPointer(loc,count,v.componentType,!!v.normalized,0,0)
    }
    const zero=[0,0,0],shapes=nodes.slice(1).map((n,i)=>{
      const cluster=nodes[0].children.map(id=>nodes[id]).find(group=>group===n||group.children.includes(i+1))
      const p=model.meshes[n.mesh].primitives[0],a=p.attributes,ix=model.accessors[p.indices]
      return ()=>{
        bind(A.position,a.POSITION,3);bind(A.normal,a.NORMAL,3);bind(A.pigment,a.COLOR_0,4)
        gl.uniform3fv(U.origin,n===cluster?zero:n.translation)
        gl.uniform3fv(U.offset,cluster.translation);gl.uniform4fv(U.joint,cluster.rotation)
        gl.uniform1f(U.lid,n.scale?n.scale[1]:1);gl.uniform1f(U.glass,p.material)
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buf[ix.bufferView]);gl.drawElements(gl.TRIANGLES,ix.count,ix.componentType,0)
      }
    })
    render=(a,b,t,r)=>{
      for(const sample of tracks)sample(t)
      nodes[1].translation[0]=nodes[1].translation[1]=nodes[1].translation[2]=0
      applyPose(nodes,r)
      const w=Math.min(880,Math.round(agent.clientWidth*Math.min(2,devicePixelRatio)))
      if(!w)return
      if(canvas.width!==w||canvas.height!==w){canvas.width=canvas.height=w;gl.viewport(0,0,w,w)}
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.uniform4f(U.pose,Math.cos(a),Math.sin(a),Math.cos(b),Math.sin(b))
      gl.uniform1f(U.bob,nodes[0].translation[1]);gl.uniform2f(U.scale,2/3.11,2/3.11)
      for(let i=0;i<shapes.length;i++){
        if((i===1||i===2)&&r?.mix>.5&&fx)continue
        shapes[i]()
      }
      if(!photo.hidden){photo.hidden=true;canvas.style.opacity='1'}
    }
    pauseLabel();paint();wake()
  }
  init().catch(fallback)
})()
