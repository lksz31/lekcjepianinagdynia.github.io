/* Wypowiedzi się rozpływają: gdy napis znika albo zastępuje go następny, jego ostatni obraz zostaje na chwilę, mięknie jak mokra
   farba, rozchodzi się smugami w górę i dopiero wtedy go nie ma. */
import * as THREE from 'three';
const {min,max}=Math;
const FR=`uniform sampler2D m;uniform float p,z;varying vec2 u;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 s=vec2(u.x*z,u.y)*5.;float a=n(s+vec2(0,-p*1.4)),b=n(s*2.3+7.);vec2 d=vec2((a-.5)*.10/z,(b-.65)*.26)*p*p;
 float r=p*.018;vec4 c=texture2D(m,u+d)*.4;for(int i=0;i<4;i++){float k=float(i)*1.5708+a*3.;c+=texture2D(m,u+d+vec2(cos(k)/z,sin(k))*r)*.15;}
 float w=smoothstep(p*1.25-.30,p*1.25,clamp((a*.62+b*.38-.18)/.62,0.,1.)*.92+.04);gl_FragColor=vec4(c.rgb,c.a*w*(1.-p*p));
 #include <colorspace_fragment>
}`;
export function stworzRozplyw(rodzic){
  const wolne=[],zywe=[];
  function duch(){const c=document.createElement('canvas'),t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({uniforms:{m:{value:t},p:{value:0},z:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:FR,transparent:true,depthTest:false,depthWrite:false}));m.frustumCulled=false;return{c,t,m}}
  return{
    /* k – kartka, która właśnie traci treść; czas w sekundach; wyzej: nowa treść już stoi w tym samym miejscu, więc stara od razu unosi się nad nią */
    zniknij(k,czas=1.7,wyzej=0){if(!k.c.height||!k.m.scale.x||!k.bylo||zywe.length>3)return;k.bylo=false;const d=wolne.pop()||duch();if(d.c.width!==k.c.width||d.c.height!==k.c.height){d.c.width=k.c.width;d.c.height=k.c.height;d.t.dispose()}else d.c.getContext('2d').clearRect(0,0,d.c.width,d.c.height);d.c.getContext('2d').drawImage(k.c,0,0);d.t.needsUpdate=true;
      const m=d.m;m.position.copy(k.m.position);m.quaternion.copy(k.m.quaternion);m.scale.copy(k.m.scale);m.renderOrder=k.m.renderOrder-1;m.material.uniforms.z.value=k.c.width/k.c.height;m.material.uniforms.p.value=0;d.y=m.position.y;d.w=0;d.h=m.scale.y;d.p=0;d.czas=czas;d.wyzej=wyzej;for(const o of zywe)if(wyzej)o.wyzej=max(o.wyzej,1.7);rodzic.add(m);zywe.push(d)},
    tyk(dt){for(let i=zywe.length-1;i>=0;i--){const d=zywe[i];d.p+=dt/d.czas;if(d.p>=1){rodzic.remove(d.m);zywe.splice(i,1);wolne.push(d);continue}d.m.material.uniforms.p.value=d.p;const q=min(1,d.p*7);d.w=(d.w||0)+((d.wyzej||0)-(d.w||0))*(d.wyzej?min(1,dt*14+.35*(d.p<.02)):1);d.m.position.y=d.y+d.h*(.82*d.w+.10*d.p*d.p);if(d.wyzej)d.m.material.uniforms.p.value=max(d.p,.22*q)}},
    ile:()=>zywe.length}}
