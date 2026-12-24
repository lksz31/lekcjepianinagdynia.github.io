/* Połączenie między urządzeniami: gospodarz ma numer 0, goście łączą się z nim kodem pokoju. */
const PREFIKS='memo-villa-17ba04-',ZNAKI='ABCDEFGHJKMNPQRSTUVWXYZ23456789',CISZA=30000,PORCJA=4000;
export const MAKS=4;
export function stworzSiec(api){
  const karta=String(Math.random()),lacza=new Map();let peer=null,rola='',kod='',otwarty=false,proba=0,zatrzask=0,straz=0,czeka=null;
  const jest=nr=>{const l=lacza.get(nr);return!!(l&&l.c.open)};
  function stworz(){
    if(peer){const p=peer;peer=null;p.destroy()}otwarty=false;zatrzask=Date.now();const p=peer=rola==='host'?new window.Peer(PREFIKS+kod,{debug:0}):new window.Peer({debug:0});
    p.on('open',()=>{if(p!==peer)return;otwarty=true;proba=0;if(rola==='gosc')polacz();else api.stan('La casa está abierta. Código: '+kod)});
    p.on('connection',c=>{if(p!==peer||rola!=='host')return c.close();sluchaj(c,d=>{if(d.t==='czesc'&&c.nr===undefined)posadz(c,d);else if(c.nr!==undefined&&(lacza.get(c.nr)||{}).c===c)odbierz(d,c.nr)})});
    p.on('call',c=>{if(p===peer)api.dzwonek(c)});p.on('disconnected',()=>{if(p===peer)otwarty=false});
    p.on('error',e=>{if(p!==peer)return;if(e.type==='peer-unavailable'){proba=0;api.stan('No encuentro la casa '+kod+'. Comprueba el código y mira si el juego está abierto en el otro dispositivo. Sigo probando…')}else if(e.type!=='unavailable-id')api.stan('No hay conexión. Comprueba tu internet. Sigo probando…')});
  }
  function polacz(){
    if(!peer||!otwarty||jest(0)||Date.now()-proba<12000)return;proba=Date.now();if(czeka){const c=czeka;czeka=null;c.close()}
    const c=peer.connect(PREFIKS+kod,{reliable:true,serialization:'json'});if(!c)return;czeka=c;
    c.on('open',()=>{if(rola!=='gosc'||c!==czeka)return c.close();czeka=null;przyjmij(0,c);sluchaj(c,d=>{if((lacza.get(0)||{}).c===c)odbierz(d,0)});c.send({t:'czesc',karta,...api.wizytowka()})});
  }
  function posadz(c,d){const nr=api.miejsce(d,jest);if(nr<1){c.send({t:'pelny'});return setTimeout(()=>c.close(),500)}const st=lacza.get(nr);if(st&&st.c!==c){if(st.c.karta!==d.karta)nadaj(st.c,{t:'przejete'});setTimeout(()=>st.c.close(),400)}c.nr=nr;c.karta=d.karta;przyjmij(nr,c);api.doszla(nr)}
  function przyjmij(nr,c){lacza.set(nr,{c,ost:Date.now()});c.on('close',()=>{if((lacza.get(nr)||{}).c===c){lacza.delete(nr);proba=0;api.odeszla(nr)}});if(rola==='gosc')api.stan('')}
  function sluchaj(c,f){let cal='';c.on('error',()=>{});c.on('data',d=>{if(!d||typeof d!=='object')return;for(const l of lacza.values())if(l.c===c)l.ost=Date.now();if(d.t==='kaw'){cal=(d.i?cal:'')+d.s;if(!d.o||cal.length>2e6)return;try{d=JSON.parse(cal)}catch{return}finally{cal=''}}f(d)})}
  function odbierz(d,od){
    if(d.t==='zyje')return;if(d.t==='koniec'&&rola==='host'){const l=lacza.get(od);lacza.delete(od);l.c.close();return api.odeszla(od)}
    if(rola==='host'&&d.t==='poz')for(const i of lacza.keys())if(i!==od)wyslijDo(i,{...d,od});
    api.odbierz(d,rola==='host'?od:Number.isInteger(d.od)?d.od:0);
  }
  function nadaj(c,d){if(!c.open)return;try{const s=JSON.stringify(d);if(s.length<=PORCJA)return c.send(d);for(let i=0;i<s.length;i+=PORCJA)c.send({t:'kaw',i,o:i+PORCJA>=s.length,s:s.slice(i,i+PORCJA)})}catch{}}
  const wyslijDo=(nr,d)=>{const l=lacza.get(nr);if(l)nadaj(l.c,d)},wyslij=d=>{for(const l of lacza.values())nadaj(l.c,d)};
  function pilnuj(){if(!rola)return;wyslij({t:'zyje'});api.tyk();for(const [i,l] of [...lacza])if(Date.now()-l.ost>CISZA){lacza.delete(i);proba=0;l.c.close();api.odeszla(i)}
    if(!peer||peer.destroyed){if(Date.now()-zatrzask>4000)stworz()}else if(!otwarty){if(!lacza.size&&Date.now()-zatrzask>10000)stworz();else if(peer.disconnected)try{peer.reconnect()}catch{}}else{zatrzask=Date.now();if(rola==='gosc')polacz()}}
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){for(const l of lacza.values())l.ost=Math.max(l.ost,Date.now()-CISZA+10000);pilnuj()}});
  addEventListener('pagehide',()=>{if(rola)wyslij({t:'koniec'})});
  return{start(r,k){this.stop();rola=r;kod=k;stworz();straz=setInterval(pilnuj,3000)},stop(){clearInterval(straz);const p=peer;peer=null;lacza.clear();rola='';if(p)p.destroy()},wyslij,wyslijDo,jest,peer:()=>peer,rola:()=>rola,kod:()=>kod,online:()=>[...lacza.keys()].filter(jest),losowy:()=>Array.from(crypto.getRandomValues(new Uint8Array(4)),x=>ZNAKI[x%ZNAKI.length]).join('')};
}
