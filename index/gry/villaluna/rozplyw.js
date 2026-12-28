/* Wypowiedzi się rozpływają: gdy napis znika albo zastępuje go następny, jego ostatni obraz zostaje na chwilę, mięknie jak mokra
   farba, rozchodzi się smugami w górę i dopiero wtedy go nie ma. */
import * as THREE from 'three';
const {min,max}=Math,mix=(a,b,t)=>a+(b-a)*t;
const FR=`uniform sampler2D m;uniform float p,z;varying vec2 u;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 s=vec2(u.x*z,u.y)*5.;float a=n(s+vec2(0,-p*1.4)),b=n(s*2.3+7.);vec2 d=vec2((a-.5)*.10/z,(b-.65)*.26)*p*p;
 float r=p*.018;vec4 c=texture2D(m,u+d)*.4;for(int i=0;i<4;i++){float k=float(i)*1.5708+a*3.;c+=texture2D(m,u+d+vec2(cos(k)/z,sin(k))*r)*.15;}
 float w=smoothstep(p*1.25-.30,p*1.25,clamp((a*.62+b*.38-.18)/.62,0.,1.)*.92+.04);gl_FragColor=vec4(c.rgb,c.a*w*(1.-p*p));
 #include <colorspace_fragment>
}`;
/* stoja: kartki, które mogą stanąć w miejscu starego napisu; stary zawsze unosi się nad tę, która akurat jest */
export function stworzRozplyw(rodzic,stoja=()=>[]){
  const wolne=[],zywe=[];
  function duch(){const c=document.createElement('canvas'),t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({uniforms:{m:{value:t},p:{value:0},z:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:FR,transparent:true,depthTest:false,depthWrite:false}));m.frustumCulled=false;return{c,t,m}}
  return{
    /* k – kartka, która właśnie traci treść; czas w sekundach; wyzej: nowa treść już stoi w tym samym miejscu, więc stara od razu unosi się nad nią */
    zniknij(k,czas=1.7,wyzej=0){if(!k.c.height||!k.m.scale.x||!k.bylo||zywe.length>3)return;k.bylo=false;const d=wolne.pop()||duch();if(d.c.width!==k.c.width||d.c.height!==k.c.height){d.c.width=k.c.width;d.c.height=k.c.height;d.t.dispose()}else d.c.getContext('2d').clearRect(0,0,d.c.width,d.c.height);d.c.getContext('2d').drawImage(k.c,0,0);d.t.needsUpdate=true;
      const m=d.m;m.position.copy(k.m.position);m.quaternion.copy(k.m.quaternion);m.scale.copy(k.m.scale);m.renderOrder=k.m.renderOrder-1;m.material.uniforms.z.value=k.c.width/k.c.height;m.material.uniforms.p.value=0;d.y=m.position.y;d.w=0;d.h=m.scale.y;d.p=0;d.czas=czas;d.wyzej=wyzej;d.nad=0;rodzic.add(m);zywe.push(d)},
    tyk(dt){/* górny brzeg nowej treści; stare napisy układają się nad nią od najnowszego, każdy nad poprzednim. Liczy się prawdziwa wysokość kartek, bo krótkie zdanie może ustąpić miejsca długiemu */
      let g=-9;for(const k of stoja())if(k?.m.visible&&k.bylo)/* kartka wjeżdża od dołu (gra.js, st), a liczy się miejsce, w którym stanie */g=max(g,k.m.position.y+k.m.scale.y/2+.5*Math.pow(1-(k.od??1),3));
      if(g>-9)for(let i=zywe.length-1;i>=0;i--){const d=zywe[i],n=g+d.h*.32-d.y;if(n>0){d.wyzej=1;d.nad=max(d.nad,n);g+=d.h*.6}}
      for(let i=zywe.length-1;i>=0;i--){const d=zywe[i];d.p+=dt/d.czas;if(d.p>=1){rodzic.remove(d.m);zywe.splice(i,1);wolne.push(d);continue}d.m.material.uniforms.p.value=d.p;const q=min(1,d.p*7);if(d.wyzej)d.w=mix(d.w,d.nad||d.h*.82,min(1,dt*14+.35*(d.p<.02)));d.m.position.y=d.y+d.w+d.h*.10*d.p*d.p;if(d.wyzej)d.m.material.uniforms.p.value=max(d.p,.22*q)}},
    ile:()=>zywe.length}}
