// Cat Find viewer. Uses six meshes and the Reading animation in Cat-Find.glb.
// Angle stills from the same geometry are requested only when WebGL is unavailable.
(() => {
  'use strict'
  const assets=document.currentScript.dataset.base || './'
  const agent=document.createElement('div')
  agent.className='cat-agent'
  agent.innerHTML='<img alt="" draggable="false"><canvas aria-hidden="true"></canvas>'
  agent.tabIndex=0
  agent.setAttribute('role','slider')
  agent.setAttribute('aria-label','Rotate the cat holding an open book')
  agent.setAttribute('aria-valuemin','0')
  agent.setAttribute('aria-valuemax','359')
  const [photo,canvas]=agent.children
  photo.src=assets+'preview.webp'
  const tau=Math.PI*2, reduce=matchMedia('(prefers-reduced-motion: reduce)')
  let pause
  let yaw=0, tilt=0, start=null, last=0, time=0, active=false, paused=reduce.matches
  let raf=0, render=null, turning=0, spinFrom=0, picture=0, status='home'
  function place(view){
    status=view
    pause=document.querySelector('[data-pause]')
    if(pause)pause.onclick=()=>{paused=!paused;turning=0;pauseLabel();paint();wake()}
    pauseLabel()
    const slot=document.querySelector('[data-agent]')
    if(slot){
      if(agent.parentElement!==slot)slot.appendChild(agent)
      agent.tabIndex=slot.hasAttribute('data-mini')?-1:0
      if(view!=='home')yaw=turning=tilt=0
      paint()
    } else agent.remove()
  }
  window.placeCat=place
  function report(){
    const angle=Math.round(yaw/tau*360+360000)%360
    agent.setAttribute('aria-valuenow',angle)
    agent.setAttribute('aria-valuetext',angle+' degrees')
  }
  function paint(){
    report()
    if(!agent.isConnected)return
    if(!render){
      const n=((Math.round(yaw*16/tau)%16)+16)%16
      if(picture!==n)photo.src=assets+(n?'angles/'+n+'.webp':'preview.webp')
      picture=n
      return
    }
    const t=paused?0:time
    const idle=!paused&&!turning&&!start
    const look=idle?(status==="loading"? .16*Math.sin(t*3.1):status==="reply"? .14:.045*Math.sin(t*tau/6)):0
    const phase=idle ? (status==="loading"? t*1.35 : status==="reply"? 3.45+.18*Math.sin(t*1.7) : t) : 0
    render(yaw+look,tilt,phase%6)
  }
  function wake(){
    if(raf||document.hidden||!active||!agent.isConnected||(!turning&&(paused||!render)))return
    raf=requestAnimationFrame(frame)
  }
  function frame(now){
    raf=0
    if(!agent.isConnected||!active||document.hidden)return
    if(now-last>=(turning?15:32)){
      time+=Math.max(0,Math.min(.065,(now-last)/1000));last=now
      if(turning){
        const k=Math.min(1,Math.max(0,(now-turning)/3200))
        yaw=spinFrom+tau*(.5-.5*Math.cos(Math.PI*k))
        if(k===1){turning=0;yaw=spinFrom}
      }
      paint()
    }
    wake()
  }
  const vis=new IntersectionObserver(([v])=>{active=v.isIntersecting;if(active){paint();wake()}})
  vis.observe(agent)
  document.addEventListener('visibilitychange',wake)
  new ResizeObserver(()=>{paint();wake()}).observe(agent)
  function moveTo(v){yaw=(v+tau)%tau;turning=0;paint();wake()}
  agent.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    turning=0;agent.setPointerCapture(e.pointerId)
    start={id:e.pointerId,x:e.clientX,y:e.clientY,a:yaw}
  })
  agent.addEventListener('pointermove',e=>{
    if(!start||e.pointerId!==start.id)return
    tilt=Math.max(-.34,Math.min(.34,(e.clientY-start.y)/300))
    moveTo(start.a+(e.clientX-start.x)*tau/Math.min(580,agent.offsetWidth*1.45))
  })
  agent.addEventListener('lostpointercapture',()=>{start=null;tilt=0;paint();wake()})
  agent.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
    e.preventDefault();moveTo(e.key==='Home'?0:e.key==='End'?Math.PI:yaw+(e.key==='ArrowLeft'?-1:1)*tau/16)
  })
  document.querySelectorAll('[data-angle]').forEach(b=>b.onclick=()=>moveTo(Number(b.dataset.angle)*tau/360))
  const spin=document.querySelector('[data-spin]')
  if(spin)spin.onclick=()=>{spinFrom=0;turning=performance.now();wake()}
  function pauseLabel(){
    if(pause){pause.textContent=paused?'Play':'Pause';pause.hidden=!render}
  }
  
  reduce.addEventListener?.('change',()=>{paused=reduce.matches;pauseLabel();paint();wake()})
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
    render=(a,b,t)=>{
      for(const sample of tracks)sample(t)
      const w=Math.min(880,Math.round(agent.clientWidth*Math.min(2,devicePixelRatio)))
      if(!w)return
      if(canvas.width!==w||canvas.height!==w){canvas.width=canvas.height=w;gl.viewport(0,0,w,w)}
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.uniform4f(U.pose,Math.cos(a),Math.sin(a),Math.cos(b),Math.sin(b))
      gl.uniform1f(U.bob,nodes[0].translation[1]);gl.uniform2f(U.scale,2/3.11,2/3.11)
      for(const draw of shapes)draw()
      if(!photo.hidden){photo.hidden=true;canvas.style.opacity='1'}
    }
    pauseLabel();paint();wake()
  }
  init().catch(fallback)
})()
