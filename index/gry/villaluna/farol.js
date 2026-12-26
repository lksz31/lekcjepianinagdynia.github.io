/* Latarnie z sześcioma szybkami: na placu, na przystani i przy drzwiach domów.
   Zapalona szyba nie jest jednym jasnym prostokątem: najjaśniej jest tam, gdzie wzrok trafia w płomień, a ku brzegom światło
   robi się bursztynowe. Każdy punkt szyby wie, jak daleko i w którą stronę ma do płomienia (uv: promień i wysokość, normalna: kierunek). */
const PUNKT=`
  vec3 fD=normalize(vFp-cameraPosition),fO=vFo;fO.y*=.60;fD.y*=.60;fD=normalize(fD);float fQ=length(cross(fO,fD))/uFr;`;
/* Wszystkie lampy są naftowe i każda pali się osobno (faroles.js). Numer lampy jest zapisany w kolorze jej wierzchołków: r = numer / 64,
   g = 0, b = 1; biała bryła świeci zawsze pełnym światłem swojego materiału. */
export const PAL={value:new Float32Array(56).fill(1)};
const numer=s=>{s.uniforms.uPal=PAL;s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
#if !defined(USE_COLOR)&&!defined(USE_COLOR_ALPHA)
attribute vec3 color;
#endif
uniform float uPal[56];varying float vPal;`).replace('#include <begin_vertex>','#include <begin_vertex>\nvPal=color.b>.9&&color.g<.1?uPal[int(color.r*64.+.5)]:1.;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vPal;')};
export function materialyFarol({THREE,mat,wstrzyk}){
  const k=new THREE.MeshStandardMaterial({color:0xe9e6d6,roughness:.30,emissive:0xffffff,emissiveIntensity:0});
  mat.lampaK=wstrzyk(k,s=>{numer(s);s.uniforms.uFr={value:1};
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vFo,vFp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFo=(modelMatrix*vec4(normal*uv.x+vec3(0.,uv.y,0.),0.)).xyz;vFp=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vFo,vFp;uniform float uFr;')
      .replace('#include <color_fragment>','#include <color_fragment>'+PUNKT+`
  float fR=max(length(vFo.xz),.02);fQ/=fR;/* w dzień: mleczne szkło, ciemniejsze ku brzegom, w środku majaczy knot */
  diffuseColor.rgb*=mix(vec3(.60,.66,.66),vec3(.96,.97,.92),smoothstep(1.05,.30,fQ))*(1.-.16*smoothstep(.34,.20,fQ)*smoothstep(.05,.16,fQ));`)
      .replace('#include <emissivemap_fragment>',`float fJ=exp(-fQ*fQ*9.);totalEmissiveRadiance*=vPal*mix(vec3(1.,.36,.075),vec3(1.,.74,.36),fJ)*(.42+1.9*exp(-fQ*1.9)+7.*exp(-fQ*fQ*30.));`)});
  /* żelazo tuż przy płomieniu: nie może samo wyglądać na rozżarzone */
  mat.zelazoK=wstrzyk(new THREE.MeshStandardMaterial({color:0x202226,roughness:.55,metalness:.6}),s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','{float m=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));outgoingLight*=1./(1.+max(0.,m-.05)*9.);}\n#include <opaque_fragment>')});
}
/* małe lampy (płomienie, latarenki na łodziach): środek jasny, brzeg bursztynowy; to samo dostają ich kopie */
export function zar({THREE,wstrzyk},m){wstrzyk(m,s=>{numer(s);s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`{float k=abs(dot(normal,normalize(vViewPosition)));k*=k;totalEmissiveRadiance=totalEmissiveRadiance*vPal*(.13+.87*k*k)*mix(vec3(1.,.72,.45),vec3(1.,1.25,2.1),k*k);}`)});
  m.clone=()=>zar({THREE,wstrzyk},THREE.MeshStandardMaterial.prototype.clone.call(m));return m}
const plaskie=g=>{g=g.toNonIndexed();g.computeVertexNormals();return g};
/* głowica latarni; środek szyby w (0,0,0). rg i rd: promień szyby u góry i na dole, h: jej wysokość */
export function farol({THREE,daj,w,macierz,walec,klocek,toczony},{rg=.175,rd=.108,h=.37,noga=1,nr}={}){
  const g=new THREE.CylinderGeometry(rg,rd,h,6,3,true),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,k=rg/.175,PI=Math.PI;
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z);n.setXYZ(i,x/r,0,z/r);u.setXY(i,r,p.getY(i)+h*.06)}daj('lampaK',g,0,0,0,0,0,0,nr);
  const Z='zelazoK',q=.017*k,L=Math.hypot(h,rg-rd)+.01,a=Math.atan2(rg-rd,h);
  for(let i=0;i<6;i++)w(macierz(0,0,0,i*PI/3),()=>daj(Z,klocek(q,L,q),0,0,(rg+rd)/2+.002,0,a));
  daj(Z,plaskie(walec(rd+.016*k,rd+.010*k,.024*k,6)),0,-h/2-.006*k,0);daj(Z,plaskie(walec(rg+.022*k,rg+.014*k,.026*k,6)),0,h/2+.006*k,0);
  /* daszek z okapem, kominek i gałka */
  daj(Z,plaskie(walec(.070*k,rg+.050*k,.115*k,6)),0,h/2+.075*k,0);daj(Z,plaskie(walec(.050*k,.056*k,.050*k,6)),0,h/2+.155*k,0);daj(Z,plaskie(walec(.020*k,.082*k,.036*k,6)),0,h/2+.196*k,0);daj(Z,new THREE.SphereGeometry(.021*k,10,7),0,h/2+.226*k,0);
  if(noga)daj(Z,toczony([[0,-.095*k],[.036*k,-.095*k],[.030*k,-.060*k],[.050*k,-.030*k],[rd+.004*k,0],[0,0]],12),0,-h/2-.012*k,0);
}
