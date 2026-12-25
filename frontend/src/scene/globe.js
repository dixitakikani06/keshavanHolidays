import dots from './dots.json';

// Dotted globe with flight routes. routes: [name, lat, lon, slug, place label?]
export function initGlobe(gc,routes,{still:calm=false}={}){
  const x=gc.getContext('2d'),D=Math.PI/180,home=[23.07,72.63],V=(la,lo)=>[Math.cos(la*D)*Math.sin(lo*D),Math.sin(la*D),Math.cos(la*D)*Math.cos(lo*D)];
  const P=[];for(let i=0;i<dots.length;i+=2)P.push(V(dots[i+1],dots[i]));const A=V(...home);let lon=78,lat=14,tl=78,tla=14,cur=0,t0=0,drag=null,vis=false,dead=false;
  const pick=i=>{cur=i;t0=performance.now();const r=routes[i];tl=(home[1]+r[2])/2;tla=(home[0]+r[1])/2*.8+4};
  const slerp=(a,b,t)=>{const w=Math.acos(a[0]*b[0]+a[1]*b[1]+a[2]*b[2]),s=Math.sin(w),p=Math.sin((1-t)*w)/s,k=Math.sin(t*w)/s,l=1+.32*Math.min(1,w)*Math.sin(Math.PI*t);return a.map((v,i)=>(v*p+b[i]*k)*l)};
  const draw=now=>{const S=gc.clientWidth,d=Math.min(devicePixelRatio||1,2);if(gc.width!==S*d|0){gc.width=gc.height=S*d}x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,S,S);const R=S*.42,cx=S/2,cy=S/2,sl=Math.sin(-lon*D),cl=Math.cos(-lon*D),sa=Math.sin(lat*D),ca=Math.cos(lat*D);
    const pr=v=>{const a=v[0]*cl+v[2]*sl,z=-v[0]*sl+v[2]*cl;return[cx+a*R,cy-(v[1]*ca-z*sa)*R,v[1]*sa+z*ca]};
    let g=x.createRadialGradient(cx-R*.35,cy-R*.4,R*.1,cx,cy,R*1.0);g.addColorStop(0,'#2F55B8');g.addColorStop(.7,'#22347F');g.addColorStop(1,'#1B2766');x.fillStyle=g;x.beginPath();x.arc(cx,cy,R,0,7);x.fill();
    g=x.createRadialGradient(cx,cy,R*.98,cx,cy,R*1.16);g.addColorStop(0,'rgba(41,169,242,.5)');g.addColorStop(1,'rgba(41,169,242,0)');x.fillStyle=g;x.beginPath();x.arc(cx,cy,R*1.16,0,2*Math.PI);x.moveTo(cx+R,cy);x.arc(cx,cy,R,0,2*Math.PI,true);x.fill();
    for(const v of P){const p=pr(v);if(p[2]<.02)continue;x.globalAlpha=.3+.7*p[2];x.fillStyle='#8FD3FF';x.beginPath();x.arc(p[0],p[1],R*.0062*(.55+.6*p[2]),0,7);x.fill()}x.globalAlpha=1;
    const hid=p=>p[2]<0&&Math.hypot(p[0]-cx,p[1]-cy)<R;
    routes.forEach((r,i)=>{const B=V(r[1],r[2]),act=i===cur,k=act?Math.min(1,(now-t0)/2600):1,e=k*k*(3-2*k);x.lineWidth=act?3:1.3;x.strokeStyle=act?'#F07F1A':'rgba(195,206,240,.38)';x.beginPath();let pen=0;for(let s=0;s<=60;s++){const p=pr(slerp(A,B,s/60*(act?e:1)));if(hid(p)){pen=0;continue}pen?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]);pen=1}x.stroke();
      const b=pr(B);if(b[2]>0){x.fillStyle=act?'#FFCB2E':'#fff';x.beginPath();x.arc(b[0],b[1],act?6:3.5,0,7);x.fill();if(act){x.font='600 '+(S>420?17:14)+'px "Red Hat Display"';x.fillStyle='#fff';x.fillText(r[4]||r[0],b[0]+12,b[1]+6)}}
      if(act){const p=pr(slerp(A,B,Math.max(.01,e))),o=pr(slerp(A,B,Math.max(0,e-.02)));if(!hid(p)){x.save();x.translate(p[0],p[1]);x.rotate(Math.atan2(p[1]-o[1],p[0]-o[0])+Math.PI/2);x.scale(.5,.5);x.fillStyle='#fff';x.fill(new Path2D('M0-32C3.2-32 5-26 5-19V-8L31 9V15L5 7.5 3.8 20 12 26.5V31L0 28-12 31V26.5L-3.8 20-5 7.5-31 15V9L-5-8V-19C-5-26-3.2-32 0-32Z'));x.restore()}}});
    const h=pr(A);if(h[2]>0){x.fillStyle='#F07F1A';x.beginPath();x.arc(h[0],h[1],7,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(h[0],h[1],2.8,0,7);x.fill();x.font='600 '+(S>420?17:14)+'px "Red Hat Display"';x.textAlign='center';x.fillText('Ahmedabad',h[0],h[1]-20);x.textAlign='left'}};
  const loop=n=>{if(dead)return;requestAnimationFrame(loop);if(!vis)return;if(!drag){lon+=(tl-lon)*.045;lat+=(tla-lat)*.045}draw(n)};
  gc.onpointerdown=e=>{drag=[e.clientX,e.clientY,lon,lat];gc.setPointerCapture(e.pointerId)};gc.onpointermove=e=>{if(!drag)return;tl=lon=drag[2]-(e.clientX-drag[0])*.3;tla=lat=Math.max(-60,Math.min(60,drag[3]+(e.clientY-drag[1])*.3))};gc.onpointerup=gc.onpointercancel=()=>drag=null;
  const seen=new IntersectionObserver(e=>{if(e[0].isIntersecting&&!vis){t0=performance.now()}vis=e[0].isIntersecting});seen.observe(gc);pick(0);if(calm){lon=tl;lat=tla;t0=-1e5}document.fonts.ready.then(()=>requestAnimationFrame(loop));
  return{pick,dispose(){dead=true;seen.disconnect()}}}
