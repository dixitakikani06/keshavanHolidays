import * as T from 'three';
import {makePlane} from './plane.js';

const SUN=new T.Vector3(-.365,.035,-.93).normalize();
const skyColour=`
uniform vec3 sun;
vec3 sky(vec3 d){float y=max(d.y,0.);
 float az=.5+.5*dot(normalize(d.xz+1e-4),normalize(sun.xz));az=pow(clamp(az,0.,1.),1.6);
 vec3 zen=vec3(.030,.055,.27),mid=mix(vec3(.07,.20,.62),vec3(.10,.27,.72),az),low=mix(vec3(.30,.42,.80),vec3(.95,.46,.52),az),hor=mix(vec3(.66,.56,.82),vec3(1.,.60,.34),az);
 vec3 c=mix(hor,low,smoothstep(0.,.11,y));c=mix(c,mid,smoothstep(.06,.30,y));c=mix(c,zen,smoothstep(.24,.72,y));
 float s=max(dot(d,sun),0.);c+=vec3(1.,.36,.12)*pow(s,9.)*.26+vec3(1.,.44,.22)*pow(s,70.)*.36+vec3(1.,.58,.34)*pow(s,520.)*.45+vec3(1.,.90,.74)*smoothstep(.99955,.99985,s)*1.4;return pow(max(c,0.),vec3(1.45));}`;
const skyFrag=`precision highp float;varying vec2 u;uniform mat4 ip,cw;uniform vec3 cam;uniform float t,go,fog;uniform sampler2D n;${skyColour}
float f(vec2 p){return texture2D(n,p).r*.54+texture2D(n,p*2.17+.31).r*.27+texture2D(n,p*4.63+.7).r*.13+texture2D(n,p*10.3).r*.06;}
const float TOP=-2.7,BOT=-6.6;
float dens(vec3 p){float h=(p.y-BOT)/(TOP-BOT);float b=f(p.xz*.0125+vec2(go,0.));float r=smoothstep(.34,.70,b);float e=texture2D(n,p.xz*.21+p.y*.13+go*3.).r*.6+texture2D(n,p.xz*.47-p.y*.2).r*.4;return clamp((r-h)*3.4-e*.62*smoothstep(0.,.5,h+.15)+.12*r,0.,1.);}
void main(){vec4 v=ip*vec4(u*2.-1.,1.,1.);vec3 d=normalize((cw*vec4(v.xyz/v.w,0.)).xyz);vec3 c=sky(d);
 if(d.y<-.004){float t0=max((TOP-cam.y)/d.y,0.),t1=(BOT-cam.y)/d.y;t1=min(t1,t0+34.);const int N=34;float st=(t1-t0)/float(N);
  float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float tr=1.;vec3 a=vec3(0.);
  vec3 base=vec3(.05,.09,.34);float toS=pow(max(dot(d,sun),0.),2.);
  for(int i=0;i<N;i++){vec3 p=cam+d*(t0+st*(float(i)+j));float q=dens(p);if(q>.01){float h=(p.y-BOT)/(TOP-BOT);
    float l=clamp(q-dens(p+sun*vec3(1.5,1.1,1.5)),0.,1.);l=1.-dens(p+vec3(sun.x*1.3,.55,sun.z*1.3))*.75;
    vec3 k=mix(vec3(.20,.24,.60),mix(vec3(.80,.70,.90),vec3(1.,.72,.52),toS),clamp(l*.60+h*.50-.12,0.,1.));k+=vec3(.55,.24,.05)*toS*toS*l*h;k=pow(k,vec3(1.4));
    float al=1.-exp(-q*st*1.7);a+=tr*al*k;tr*=1.-al;if(tr<.02)break;}}
  vec3 g=a+tr*base;c=mix(sky(normalize(vec3(d.x,-.06,d.z))),g,exp(-t0*.0125)*smoothstep(-.004,-.05,d.y));}
 c=mix(c,vec3(.957,.976,.992),fog);gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`;
function noise(){const N=256,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),im=x.createImageData(N,N);let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
  const G=[4,8,16,32].map(k=>({k,v:Array.from({length:k*k},R)}));
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){let v=0,w=.55,q=0;for(const{k,v:a}of G){const fx=i/N*k,fy=j/N*k,x0=fx|0,y0=fy|0,sm=t=>t*t*(3-2*t),u=sm(fx-x0),z=sm(fy-y0),g=(p,r)=>a[(r%k)*k+p%k];v+=w*((g(x0,y0)*(1-u)+g(x0+1,y0)*u)*(1-z)+(g(x0,y0+1)*(1-u)+g(x0+1,y0+1)*u)*z);q+=w;w*=.55}
    const o=(j*N+i)*4;im.data[o]=im.data[o+1]=im.data[o+2]=255*Math.min(1,Math.max(0,(v/q-.5)*1.55+.5));im.data[o+3]=255}
  x.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;return t}

/* Scroll keyframes: camera position, look-at, plane rotation (bank, heading, pitch), plane position, whiteout */
const wide=[
 {p:0,   c:[10.6,-1.5,11.2], l:[0,.12,0], r:[.36,.04,.21], o:[-.1,-1.12,0], f:0},
 {p:.40, c:[3.4,.9,6.4],    l:[2.6,-.35,0],r:[.02,.0,.02],  o:[0,0,0], f:0},
 {p:.74, c:[-7,13.5,5.6], l:[-.3,0,3.5],r:[-.16,.0,.0],   o:[0,0,0], f:0},
 {p:1,   c:[-13,6.4,1.2],   l:[8,4.6,.2],   r:[-.2,.05,.24],  o:[24,5.5,-3], f:1}];
const tall=[
 {p:0,   c:[13.5,-2.6,15.8], l:[-.1,-1.0,0], r:[.34,.08,.17], o:[0,0,0], f:0},
 {p:.40, c:[4.6,1,11],     l:[1.6,-2.2,0],   r:[.02,.0,.02],  o:[0,0,0], f:0},
 {p:.74, c:[-7,17,5],  l:[-1.4,0,1.6],   r:[-.16,.0,.0],   o:[0,0,0], f:0},
 {p:1,   c:[-15,6,1.2],   l:[8,4.6,.2],   r:[-.2,.05,.24],  o:[26,6,-3], f:1}];
const ease=t=>t*t*(3-2*t);
function sample(K,p){let i=0;while(i<K.length-2&&K[i+1].p<p)i++;const a=K[i],b=K[i+1],t=ease(Math.min(1,Math.max(0,(p-a.p)/(b.p-a.p))));const m=(x,y)=>x.map((v,k)=>v+(y[k]-v)*t);
  return{c:m(a.c,b.c),l:m(a.l,b.l),r:m(a.r,b.r),o:m(a.o,b.o),f:Math.pow(Math.max(0,(p-.86)/.14),1.6)}}

export function initHero(skyCanvas,canvas,{still=false}={}){
  const Q=new T.WebGLRenderer({canvas:skyCanvas,antialias:false,preserveDrawingBuffer:still,powerPreference:'high-performance'});Q.autoClear=false;
  const R=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:still,powerPreference:'high-performance'});
  R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1.06;R.setClearColor(0,0);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
  const S=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,200);
  const sg=new T.PlaneGeometry(2,2),vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const U={ip:{value:new T.Matrix4()},cw:{value:new T.Matrix4()},cam:{value:new T.Vector3()},t:{value:0},go:{value:0},fog:{value:0},n:{value:noise()},sun:{value:SUN}};
  const skyS=new T.Scene(),skyC=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const sm=new T.ShaderMaterial({vertexShader:vs,fragmentShader:skyFrag,uniforms:U,depthTest:false,depthWrite:false,toneMapped:false});skyS.add(new T.Mesh(sg,sm));
  const rt=new T.WebGLRenderTarget(4,4,{depthBuffer:false});rt.texture.colorSpace=T.NoColorSpace;
  const blitS=new T.Scene();blitS.add(new T.Mesh(sg,new T.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 u;uniform sampler2D m;void main(){gl_FragColor=texture2D(m,u);\n#include <colorspace_fragment>\n}',uniforms:{m:{value:rt.texture}},depthTest:false,depthWrite:false,toneMapped:false})));
  // reflections come from the same sky
  const envS=new T.Scene();envS.add(new T.Mesh(new T.SphereGeometry(50,48,32),new T.ShaderMaterial({side:T.BackSide,uniforms:{sun:{value:SUN}},vertexShader:'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 w;${skyColour}void main(){vec3 d=normalize(w);vec3 c=d.y>0.?sky(d):mix(sky(vec3(d.x,0.,d.z)),vec3(.70,.60,.70),smoothstep(0.,-.18,d.y));gl_FragColor=vec4(c,1.);}`})));
  const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(envS,.02).texture;S.environmentIntensity=.95;
  const key=new T.DirectionalLight('#FFF3E4',3.7);key.position.set(6,5.5,11);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:1,far:30});key.shadow.bias=-.0006;key.shadow.normalBias=.03;S.add(key);
  const rim=new T.DirectionalLight('#FF9A45',5.5);rim.position.copy(SUN).multiplyScalar(12);S.add(rim);
  const wisps=[];{const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');let q=11;const rn=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<150;i++){const a=rn()*6.283,d=Math.sqrt(rn()),px=256+Math.cos(a)*d*170,py=128+Math.sin(a)*d*62,rr=22+rn()*46,g=x.createRadialGradient(px,py,0,px,py,rr);g.addColorStop(0,'rgba(255,255,255,.085)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,512,256)}
    const tx=new T.CanvasTexture(c);for(const [x0,y,z,w,o,v] of [[-6,-3.6,4.6,9,.5,2.1],[7,-3.3,5.2,8,.42,2.6],[1,3.6,-6,11,.32,1.1],[-9,1.6,-8,13,.3,.9],[13,-4.2,3.6,10,.5,1.9]]){const m=new T.Sprite(new T.SpriteMaterial({map:tx,color:z<0?'#FFC3A0':'#F3D3DA',transparent:true,opacity:o,depthWrite:false,toneMapped:false}));m.scale.set(w,w*.42,1);m.position.set(x0,y,z);m.userData={x0,v,o};S.add(m);wisps.push(m)}}
  const pl=makePlane(),rig=new T.Group();rig.add(pl.group);S.add(rig);
  let born=0,frames=0,t0s=0;let W=0,H=0,q=1,prog=0,shown=0,mx=0,my=0,ax=0,ay=0,vis=true,slow=0,last=0;
  const size=()=>{W=canvas.clientWidth;H=canvas.clientHeight;if(!W||!H)return;const d=Math.min(devicePixelRatio||1,still?1.5:1.75)*Math.max(q,.8),sd=still?d:1;R.setPixelRatio(d);R.setSize(W,H,false);Q.setPixelRatio(sd);Q.setSize(W,H,false);const k=still?1:.5*q;rt.setSize(Math.max(2,W*sd*k|0),Math.max(2,H*sd*k|0));cam.aspect=W/H;cam.updateProjectionMatrix()};
  const draw=(t)=>{const K=W/H<.85?tall:wide,s=sample(K,shown);
    const bob=still?0:1;if(!born&&++frames>4)born=t+.1;const inn=still?1:1-Math.pow(1-Math.min(1,Math.max(0,born?(t-born)/3.2:0)),3);const back=1-inn;wisps.forEach(m=>{const u=m.userData;m.position.x=still?u.x0:((u.x0-t*u.v+18)%36+36)%36-18;m.material.opacity=u.o*Math.max(0,1-shown*3)*Math.min(1,(18-Math.abs(m.position.x))/6)});
    rig.position.set(s.o[0]-back*16,s.o[1]-back*4.5+Math.sin(t*.8)*.07*bob,s.o[2]-back*9);rig.rotation.set(s.r[0]+back*.5+Math.sin(t*.55)*.022*bob+ay*.05,s.r[1]+ax*.05,s.r[2]+Math.sin(t*.7)*.012*bob);
    cam.position.set(s.c[0]+ax*.5,s.c[1]-ay*.35,s.c[2]);cam.lookAt(...s.l);cam.updateMatrixWorld();pl.update(t);
    U.ip.value.copy(cam.projectionMatrixInverse);U.cw.value.copy(cam.matrixWorld);U.cam.value.copy(cam.position);U.t.value=t;U.go.value=t*.0085+shown*.22;U.fog.value=s.f;pl.trail.uniforms.o.value=1-s.f;
    Q.setRenderTarget(rt);Q.clear();Q.render(skyS,skyC);Q.setRenderTarget(null);Q.clear();Q.render(blitS,skyC);R.render(S,cam)};
  const off=new AbortController(),opt={signal:off.signal,passive:true};let dead=false,seen=null;
  // React removes the page when visitors move on, so everything started here must stop here.
  const dispose=()=>{dead=true;off.abort();seen?.disconnect();S.traverse(o=>{o.geometry?.dispose();for(const m of [o.material].flat())m?.dispose()});rt.dispose();pm.dispose();for(const g of [Q,R]){g.dispose();g.forceContextLoss()}};
  size();addEventListener('resize',()=>{size();if(still)draw(4)},opt);
  if(still)return{set(p){prog=shown=p;size();draw(4)},dispose};
  addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},opt);
  seen=new IntersectionObserver(e=>{vis=e[0].isIntersecting});seen.observe(canvas);
  const loop=n=>{if(dead)return;requestAnimationFrame(loop);if(!vis||document.hidden){last=0;return}const dt=last?Math.min(.1,(n-last)/1000):.016;
    // step resolution down on slower graphics chips
    if(last){if(born&&t0s++>150){slow=slow*.97+Math.min(80,n-last)*.03;if(slow>32&&q>.6){q-=.17;slow=16;t0s=60;size()}}}last=n;
    const k=1-Math.exp(-dt*6);shown+=(prog-shown)*k;ax+=(mx-ax)*k*.5;ay+=(my-ay)*k*.5;draw(n/1000)};requestAnimationFrame(loop);
  return{set(p){prog=p},dispose}}
