/* Czy na drodze wzroku do rzeczy stoi jakaś postać. Liczy się tułów jako walec: szeroki na ramiona, wysoki jak postać (siedząca jest niższa).
   Kto stoi tuż przy samej rzeczy, jej nie zasłania: właściciel koca klęczy za nim, a sięga się przed jego łapy. */
const {hypot}=Math;
export function zaPostacia(oko,x,y,z,postacie){const a=x-oko.x,c=z-oko.z,l=a*a+c*c;if(l<.04)return false;
  for(const q of postacie){if(!q||q.jest===false||!(q.h>0))continue;const t=((q.x-oko.x)*a+(q.z-oko.z)*c)/l;if(t<.08||t>.97)continue;
    if(hypot(oko.x+a*t-q.x,oko.z+c*t-q.z)>q.h*.17)continue;const w=oko.y+(y-oko.y)*t;if(w>q.y&&w<q.y+q.h*(q.siad||q.lezy?.72:1))return true}
  return false}
