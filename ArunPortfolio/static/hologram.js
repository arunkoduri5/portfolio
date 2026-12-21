(() => {
  const canvas = document.getElementById("holo-core");
  const g = canvas.getContext("2d");
  if (!g) return;
  const dialog = document.getElementById("assistant");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let yaw = .35, pitch = .42, drag = null, last = 0;
  function draw(time) {
    if (!dialog.open) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w*dpr) || canvas.height !== Math.round(h*dpr)) {
      canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr);
    }
    g.setTransform(dpr,0,0,dpr,0,0);
    g.clearRect(0,0,w,h);
    const dt = Math.min(50,time-last || 0); last = time;
    if (!motion.matches && !drag) yaw += dt*.00022;
    const scale = Math.min(w,h)*.32;
    function project([x,y,z]) {
      let a = x*Math.cos(yaw)-z*Math.sin(yaw);
      z = x*Math.sin(yaw)+z*Math.cos(yaw); x=a;
      a = y*Math.cos(pitch)-z*Math.sin(pitch);
      z = y*Math.sin(pitch)+z*Math.cos(pitch); y=a;
      const f = 3.8/(3.8-z);
      return [w/2+x*scale*f,h/2+y*scale*f,z];
    }
    function line(points, color, width) {
      g.beginPath();
      points.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));
      g.strokeStyle=color; g.lineWidth=width; g.stroke();
    }
    function ring(radius, y, color, width, start=0, end=2*Math.PI) {
      const points=[];
      for(let i=0;i<=100;i++){
        const a=start+(end-start)*i/100;
        points.push(project([radius*Math.cos(a),y,radius*Math.sin(a)]));
      }
      line(points,color,width);
    }
    const glow=g.createRadialGradient(w/2,h/2,0,w/2,h/2,scale*1.8);
    glow.addColorStop(0,"#ffb43c66"); glow.addColorStop(.45,"#fa680d22"); glow.addColorStop(1,"#ff660000");
    g.fillStyle=glow;g.fillRect(0,0,w,h);
    g.save();g.shadowColor="#ff6a00";g.shadowBlur=8;
    for (const r of [.85,1.12,1.4]) {
      ring(r,0,"#ff8b28aa",1);
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6;
        ring(r+.035,0,"#ffbd5e",2,a,a+.17);
      }
    }
    for (let j=1;j<12;j++){
      const a=Math.PI*j/12, y=.78*Math.cos(a), r=.78*Math.sin(a);
      ring(r,y,"#ff9a3288",.8);
    }
    for(let j=0;j<18;j++){
      const a=j*Math.PI/9, points=[];
      for(let i=0;i<=60;i++){
        const t=Math.PI*i/60;
        points.push(project([.78*Math.sin(t)*Math.cos(a),.78*Math.cos(t),.78*Math.sin(t)*Math.sin(a)]));
      }
      line(points,"#ff9a3266",.8);
    }
    for(const y of [-.14,.14]) ring(1.24,y,"#ffb24aaa",1);
    const core=g.createRadialGradient(w/2,h/2,0,w/2,h/2,scale*.42);
    core.addColorStop(0,"#fff7dc");core.addColorStop(.2,"#ffd37b");core.addColorStop(.6,"#ff720e88");core.addColorStop(1,"#ff720e00");
    g.fillStyle=core;g.beginPath();g.arc(w/2,h/2,scale*.42,0,Math.PI*2);g.fill();g.restore();
    if (!motion.matches) requestAnimationFrame(draw);
  }
  new MutationObserver(()=>{if(dialog.open){last=0;requestAnimationFrame(draw)}}).observe(dialog,{attributes:true,attributeFilter:["open"]});
  canvas.addEventListener("pointerdown",e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener("pointermove",e=>{
    if(!drag)return;
    yaw+=(e.clientX-drag[0])*.012;pitch=Math.max(-1.2,Math.min(1.2,pitch+(e.clientY-drag[1])*.012));
    drag=[e.clientX,e.clientY];if(motion.matches)draw(0);
  });
  for(const type of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(type,()=>drag=null);
})();
