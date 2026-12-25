import * as T from 'three';
import title from './title-path.json';

const INK='#23307F', DEEP='#141B4D', ORANGE='#F07F1A', SUN='#FFCB2E', SKY='#29A9F2';
const lerp=(a,b,t)=>a+(b-a)*t;
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function texture(c,srgb=true){const t=new T.CanvasTexture(c);t.flipY=false;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}

/* Fuselage: [x, radius, centre height], nose at +x */
const P=[[-5,.03,.36],[-4.9,.085,.35],[-4.55,.17,.3],[-4,.285,.215],[-3.2,.42,.105],[-2.4,.495,.03],[-1.6,.52,0],[2.9,.52,0],[3.4,.513,-.005],[3.85,.482,-.022],[4.25,.42,-.05],[4.55,.342,-.082],[4.78,.25,-.112],[4.92,.16,-.13],[4.985,.075,-.14],[5,.004,-.142]];
function profile(x){let i=0;while(i<P.length-2&&P[i+1][0]<x)i++;const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)],h=c[0]-b[0],t=(x-b[0])/h;
  return [1,2].map(k=>{const m0=(i===0?(c[k]-b[k])/h:(c[k]-a[k])/(c[0]-a[0]))*h,m1=(i===P.length-2?(c[k]-b[k])/h:(d[k]-b[k])/(d[0]-b[0]))*h,t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*b[k]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*c[k]+(t3-t2)*m1})}
function fuselage(){const N=170,M=72,pos=[],uv=[],idx=[];
  for(let i=0;i<=N;i++){const s=i/N,x=s>.8?3+2*Math.sin((s-.8)/.2*Math.PI/2):-5+8*s/.8;const [r,y]=profile(Math.min(x,4.9999));
    for(let j=0;j<=M;j++){const a=j/M*Math.PI*2;pos.push(x,y+Math.max(r,.002)*Math.cos(a),Math.max(r,.002)*Math.sin(a));uv.push((x+5)/10,j/M)}}
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+M+1;idx.push(a,b,a+1,b,b+1,a+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  // weld normals across the seam
  const n=g.attributes.normal;for(let i=0;i<=N;i++){const a=i*(M+1),b=a+M;const v=new T.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}
  return g}

function livery(){const W=4096,H=1344,c=canvas(W,H),g=c.getContext('2d'),X=x=>(x+5)/10*W;
  g.fillStyle='#FBFCFE';g.fillRect(0,0,W,H);
  // tail sweep: sky, sun, orange bands that rise toward the fin, mirrored on both sides
  const sweep=(x0,x1,col)=>{for(const m of [0,1]){g.save();if(m){g.translate(0,H);g.scale(1,-1)}g.fillStyle=col;g.beginPath();g.moveTo(0,-2);g.lineTo(X(x0),-2);g.bezierCurveTo(X(x0-.5),H*.16,X(x1+.9),H*.36,X(x1),H*.502);g.lineTo(0,H*.502);g.fill();g.restore()}};
  sweep(-1.75,-.2,SKY);sweep(-2.05,-.65,'#FBFCFE');sweep(-2.2,-.9,SUN);sweep(-2.5,-1.35,ORANGE);sweep(-3.35,-2.5,INK);
  // belly
  const gr=g.createLinearGradient(0,H*.36,0,H*.64);gr.addColorStop(0,'rgba(41,169,242,0)');gr.addColorStop(.12,'rgba(41,169,242,1)');gr.addColorStop(.5,'#1C86CF');gr.addColorStop(.88,'rgba(41,169,242,1)');gr.addColorStop(1,'rgba(41,169,242,0)');
  g.fillStyle=INK;for(const m of [0,1]){g.save();if(m){g.translate(0,H);g.scale(1,-1)}g.beginPath();g.moveTo(X(-1.3),H*.502);g.bezierCurveTo(X(0),H*.4,X(2),H*.375,X(3.6),H*.4);g.bezierCurveTo(X(4.3),H*.42,X(4.7),H*.46,X(4.85),H*.502);g.fill();g.restore()}
  // panel lines
  g.strokeStyle='rgba(35,48,127,.10)';g.lineWidth=2;for(const x of [-3.6,-2.6,-1.5,-.4,.7,1.8,2.9,3.75]){g.beginPath();g.moveTo(X(x),0);g.lineTo(X(x),H);g.stroke()}
  const side=(m,fn)=>{g.save();if(m){g.translate(W,H);g.rotate(Math.PI)}fn(m?x=>W-X(x):X);g.restore()};
  for(const m of [0,1])side(m,XX=>{
    const y=H*.212;
    for(let x=-3.15;x<3.62;x+=.148){if(Math.abs(x-.62)<.1)continue;const px=XX(x);g.fillStyle='#C9D3E2';rr(g,px-13,y-19,26,38,11);g.fillStyle='#101A3F';rr(g,px-9.5,y-15,19,30,9)}
    g.strokeStyle='rgba(35,48,127,.55)';g.lineWidth=4;for(const x of [3.86,-3.42]){rr(g,XX(x)-24,y-42,48,120,14,true)}
    rr(g,XX(.62)-15,y-30,30,60,10,true);
    // title
    const p=new Path2D(title.d),s=1.55,w=title.end*s;g.save();g.translate(XX(1.85)-w/2,H*.147);g.scale(s,s);g.fillStyle=ORANGE;g.fill(p);g.restore();
  });
  // cockpit glazing
  for(const m of [0,1]){g.save();if(m){g.translate(0,H);g.scale(1,-1)}g.fillStyle='#0C1433';
    const q=(a)=>{g.beginPath();a.forEach(([x,v],i)=>i?g.lineTo(X(x),v*H):g.moveTo(X(x),v*H));g.closePath();g.fill()};
    q([[4.38,.008],[4.6,.008],[4.585,.082],[4.36,.075]]);q([[4.355,.085],[4.58,.094],[4.5,.158],[4.29,.14]]);q([[4.28,.15],[4.47,.168],[4.36,.205],[4.19,.185]]);g.restore()}
  return texture(c)}
function rr(g,x,y,w,h,r,stroke){g.beginPath();g.roundRect(x,y,w,h,r);stroke?g.stroke():g.fill()}

/* Lofted aerofoil surface. s: {p:[xLE,y,z], c:chord, t:thickness ratio, n:[y,z] thickness direction} */
function loft(S,sub=8){const F=[],M=22;for(let i=0;i<=M;i++){const u=.5*(1+Math.cos(Math.PI*i/M));F.push([u,1])}for(let i=1;i<=M;i++){const u=.5*(1-Math.cos(Math.PI*i/M));F.push([u,-1])}
  const yt=u=>5*(.2969*Math.sqrt(u)-.126*u-.3516*u*u+.2843*u**3-.1036*u**4);
  const pos=[],uv=[],idx=[],K=F.length;const rows=[];for(let i=0;i<S.length-1;i++)for(let k=0;k<(i===S.length-2?sub+1:sub);k++){const t=k/sub,a=S[i],b=S[i+1];rows.push({p:a.p.map((v,q)=>lerp(v,b.p[q],t)),c:lerp(a.c,b.c,t),t:lerp(a.t,b.t,t),n:a.n.map((v,q)=>lerp(v,b.n[q],t)),v:(i+t)/(S.length-1)})}
  rows.forEach(s=>F.forEach(([u,sg])=>{const h=yt(u)*s.t*s.c*sg*(sg<0?.7:1.15);pos.push(s.p[0]-u*s.c,s.p[1]+h*s.n[0],s.p[2]+h*s.n[1]);uv.push(u,s.v)}));
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<K-1;j++){const a=i*K+j,b=a+K;idx.push(a,b,a+1,b,b+1,a+1)}
  const e=(rows.length-1)*K;for(let j=1;j<K-2;j++)idx.push(e,e+j,e+j+1);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g}
const mirror=s=>s.map(q=>({...q,p:[q.p[0],q.p[1],-q.p[2]],n:[q.n[0],-q.n[1]]}));

function wingTex(){const c=canvas(1024,1024),g=c.getContext('2d');g.fillStyle='#D5DCE6';g.fillRect(0,0,1024,1024);
  g.fillStyle='#EEF2F7';g.fillRect(0,0,120,1024);g.strokeStyle='rgba(30,42,90,.35)';g.lineWidth=3;
  g.beginPath();g.moveTo(740,20);g.lineTo(740,650);g.moveTo(120,0);g.lineTo(120,680);for(const y of [150,330,350,520,640]){g.moveTo(740,y);g.lineTo(1024,y)}g.stroke();
  g.fillStyle='#B9C3D2';g.fillRect(742,20,282,310);g.fillRect(742,352,282,166);
  g.fillStyle=ORANGE;g.fillRect(0,790,1024,240);g.fillStyle=SUN;g.fillRect(0,772,1024,18);return texture(c)}
function finTex(){const c=canvas(1024,1024),g=c.getContext('2d');g.fillStyle=INK;g.fillRect(0,0,1024,1024);
  const band=(o,w,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(-60,o);g.quadraticCurveTo(560,o+90,1100,o-430);g.lineTo(1100,o-430+w*1.7);g.quadraticCurveTo(560,o+90+w,-60,o+w);g.fill()};
  band(130,300,ORANGE);band(415,48,SUN);band(490,70,SKY);
  g.fillStyle=SUN;g.beginPath();g.ellipse(480,805,84,96,0,0,7);g.fill();
  g.fillStyle='rgba(20,27,77,.35)';g.fillRect(735,0,4,1024);return texture(c)}

export function makePlane(){
  const G=new T.Group(),mat=(o)=>new T.MeshPhysicalMaterial({roughness:.3,metalness:.02,clearcoat:.85,clearcoatRoughness:.12,side:T.DoubleSide,...o});
  const add=(g,m,p=G)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;p.add(o);return o};
  const lv=livery();add(fuselage(),mat({map:lv,emissive:'#ffffff',emissiveMap:lv,emissiveIntensity:.2}));
  const wt=wingTex(),wm=mat({map:wt,roughness:.42,clearcoat:.4}),fm=mat({map:finTex()}),white=mat({color:'#F4F7FB'}),metal=new T.MeshStandardMaterial({color:'#C9D2DE',metalness:.95,roughness:.22,side:T.DoubleSide}),dark=new T.MeshStandardMaterial({color:'#0B1026',roughness:.7,side:T.DoubleSide});
  const W=[{p:[1.62,-.3,.2],c:2.75,t:.13,n:[1,0]},{p:[.62,-.17,1.75],c:1.42,t:.115,n:[1,0]},{p:[-1.18,.14,4.55],c:.56,t:.1,n:[1,0]},{p:[-1.36,.25,4.78],c:.44,t:.09,n:[.75,-.66]},{p:[-1.86,.86,4.98],c:.2,t:.08,n:[.2,-1]}];
  for(const s of [W,mirror(W)])add(loft(s),wm);
  // wing-body fairing
  const f=add(new T.SphereGeometry(1,40,24),mat({color:INK}));f.scale.set(1.75,.24,.5);f.position.set(.35,-.4,0);
  const H=[{p:[-3.7,.27,.08],c:1.15,t:.1,n:[1,0]},{p:[-4.72,.43,1.85],c:.45,t:.09,n:[1,0]}];for(const s of [H,mirror(H)])add(loft(s),white);
  add(loft([{p:[-2.55,.4,0],c:2.15,t:.05,n:[0,1]},{p:[-3.2,.66,0],c:1.62,t:.085,n:[0,1]},{p:[-3.95,1.45,0],c:1.05,t:.09,n:[0,1]},{p:[-4.6,2.15,0],c:.62,t:.085,n:[0,1]}]),fm);
  // engines
  const fans=[];
  for(const z of [1.72,-1.72]){const e=new T.Group();e.position.set(1.12,-.6,z);G.add(e);
    const lat=(p,m)=>{const o=add(new T.LatheGeometry(p.map(q=>new T.Vector2(q[0],q[1])),56),m,e);o.rotation.z=-Math.PI/2;return o};
    lat([[.262,.5],[.292,.4],[.305,.2],[.302,-.05],[.275,-.4],[.235,-.62]],mat({color:INK}));
    lat([[.225,.45],[.226,.53],[.243,.565],[.258,.545],[.264,.49]],metal);
    lat([[.225,.45],[.222,.22],[.225,.05]],dark);lat([[.232,-.62],[.2,-.5]],dark);
    lat([[.17,-.45],[.155,-.7],[.125,-.86]],metal);lat([[.1,-.7],[.06,-.95],[.004,-1.08]],metal);
    const ring=lat([[.3035,.1],[.3045,.06],[.304,0]],mat({color:ORANGE}));ring.scale.set(1.008,1,1.008);
    const fan=new T.Group();fan.position.x=.3;e.add(fan);const disc=add(new T.CircleGeometry(.224,40),dark,fan);disc.rotation.y=Math.PI/2;disc.position.x=-.05;
    const bg=new T.PlaneGeometry(.05,.17);for(let i=0;i<22;i++){const b=new T.Mesh(bg,metal),a=i/22*6.283;const h=new T.Group();h.rotation.x=a;b.position.y=.132;b.rotation.y=Math.PI/2-.6;h.add(b);fan.add(h)}
    const sp=add(new T.ConeGeometry(.06,.14,24),white,fan);sp.rotation.z=-Math.PI/2;sp.position.x=.05;fans.push(fan);
    add(loft([{p:[.38,.27,0],c:1.25,t:.07,n:[0,1]},{p:[.0,.47,0],c:1.15,t:.07,n:[0,1]}],2),white,e)}
  // flap track fairings
  for(const [x,y,z] of [[-.95,-.27,1.3],[-1.05,-.17,2.35],[-1.22,-.05,3.25]])for(const s of [1,-1]){const o=add(new T.SphereGeometry(1,16,10),wm);o.scale.set(.36,.055,.045);o.position.set(x,y,z*s)}
  const lamp=(c,x,y,z,r=.022)=>{const m=new T.Mesh(new T.SphereGeometry(r,10,8),new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);G.add(m);return m};
  lamp('#3BFF8A',-1.2,.16,4.62);lamp('#FF3B3B',-1.2,.16,-4.62);const strobe=lamp('#ffffff',.2,-.66,0,.03);
  // vapour trails, echoing the logo's contrail
  const trail=[];const tm=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:{value:0},o:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 u;uniform float t,o;void main(){float d=1.-u.x;float w=mix(.10,.5,d);float a=smoothstep(w,0.,abs(u.y-.5));a*=smoothstep(0.,.025,d)*pow(1.-d,1.7);a*=.86+.14*sin(d*90.+t*22.);gl_FragColor=vec4(mix(vec3(1.,.62,.25),vec3(1.,.86,.66),d),a*.8*o);}'});
  for(const z of [1.72,-1.72])for(const r of [0,Math.PI/2]){const m=new T.Mesh(new T.PlaneGeometry(26,.62),tm);m.position.set(-13,-.6,z);m.rotation.x=r;m.renderOrder=3;G.add(m);trail.push(m)}
  return{group:G,update(t){fans.forEach(f=>f.rotation.x=t*17);tm.uniforms.t.value=t;strobe.visible=(t%1.3)<.09},trail:tm}
}
