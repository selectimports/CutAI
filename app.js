/* Diagnóstico: erros antes engolidos por catch vazio agora ficam em window.__cutaiErrs (últimos 50) e no console.debug. */
window.cutaiErr=function(e){try{var a=window.__cutaiErrs=window.__cutaiErrs||[];a.push({t:Date.now(),m:String(e&&e.message||e)});if(a.length>50)a.shift();console.debug("[cutai]",e)}catch(_){}};window.addEventListener("error",function(ev){cutaiErr(ev&&ev.error||ev&&ev.message)});window.addEventListener("unhandledrejection",function(ev){cutaiErr(ev&&ev.reason)});
window.__h0=location.hash;window.cfm=function(msg,ok,cb){var d=document.getElementById("cfd");document.getElementById("cfm").textContent=msg;var y=document.getElementById("cfy");y.textContent=ok||"Confirmar";y.onclick=function(){d.close();cb()};document.getElementById("cfn").onclick=function(){d.close()};d.showModal()};(function(){"use strict";
var $=function(i){return document.getElementById(i)},V=$("v"),C=$("c"),X=C.getContext("2d"),TL=$("tl"),TX=TL.getContext("2d"),W0=540,H0=960;
var def=function(){return{segs:[],zk:false,ver:3,tr:"punch",trd:25,trAll:true,enh:0,zoom:false,script:"",titles:[],spd:"1",leg:{preset:"branco-1",variacao:"auto",ov:{global:{},trechos:{},palavras:{}},pos:{cx:.5,cy:.65},B:.09,per:3},vz:1,vx:0,vy:0,tw:null,twS:"",gb:null,gbN:0,cpo:null,hw:null,wf:null,rl:null,name:"",id:"",ar:"9:16",fps:30,q:"alta",res:0,hc:false,ht:false,so:0,fl:null,pp:null,au:[],fi:0,fo:0,cv:null,mu:false,cover:false,marks:[]}};
var S=def(),H=[],hi=-1,dur=0,hasV=false,RMS=null,ENV=null,PK=.1,VO=[],sel=-1,tool="sel",t=0,playing=false,exp=null,AC,GN,DST,wc=null,wk="",minP=.4,bestN=60,tab="ai";
function toast(m){var e=$("toast");if(!e)return;e.textContent=m;e.style.display="block";var app=$("app"),pn=$("pn"),b="";if(app&&app.classList.contains("open")&&pn){var r=pn.getBoundingClientRect();if(r.height>0&&r.top<window.innerHeight)b=Math.max(12,Math.round(window.innerHeight-r.top+12))+"px"}e.style.bottom=b;clearTimeout(toast.h);toast.h=setTimeout(function(){e.style.display="none"},1800)}
var fmt=function(x){x=Math.max(0,x);return Math.floor(x/60)+":"+("0"+Math.floor(x%60)).slice(-2)},f1=function(x){return x.toFixed(1).replace(".",",")};
var tot=function(){return S.segs.reduce(function(s,g){return s+(g.b-g.a)/(g.sp||1)+(g.hold||0)},0)};
var et=function(x){var a=0;for(var i=0;i<S.segs.length;i++){var g=S.segs[i],sp=g.sp||1;if(x<g.a)return a;if(x<g.b)return a+(x-g.a)/sp;a+=(g.b-g.a)/sp+(g.hold||0)}return a},EP=et;
/* inverso: tempo editado -> instante original (nunca cai num vazio cortado) */
var OP=function(e){var a=0,n=S.segs.length;if(!n)return 0;for(var i=0;i<n;i++){var g=S.segs[i],sp=g.sp||1,len=(g.b-g.a)/sp;if(e<a+len)return g.a+Math.max(0,e-a)*sp;a+=len;var h=g.hold||0;if(e<a+h)return g.b-.001;a+=h}return S.segs[n-1].b-.001};
var segAt=function(x){for(var i=0;i<S.segs.length;i++)if(x>=S.segs[i].a-.001&&x<S.segs[i].b)return i;return -1};
function commit(){var j=JSON.stringify(S);if(j===H[hi])return;H.length=hi+1;H.push(j);hi++;if(H.length>100){H.shift();hi--}if(S.segs.length){try{localStorage.setItem("cutai5",j);svOK(1)}catch(e){svOK(0)}}sync()}
/* Fase 10 (5) — bitrate por resolução: 12 Mbps bastam a 1080p, mas 4K
   precisa de ~45 Mbps (alta) para não parecer 1080p ampliado. */
function BR(){var q=S.q||"alta",k=RK()||1;if(k>=4)return({baixa:20,media:30,alta:45}[q]||45)*1e6;if(k>=2.5)return({baixa:12,media:18,alta:25}[q]||25)*1e6;return({baixa:3,media:6,alta:12}[q]||12)*1e6}
var TK=$("tk"),KX=TK.getContext("2d"),KB=[],kd=false;
function tkd(){if(CP)return tkdC();var r=window.devicePixelRatio||1,w=TK.clientWidth,h=TK.clientHeight;if(!w||!h)return;if(TK.width!==Math.round(w*r)||TK.height!==Math.round(h*r)){TK.width=Math.round(w*r);TK.height=Math.round(h*r)}
KX.setTransform(r,0,0,r,0,0);KX.clearRect(0,0,w,h);KX.fillStyle=CCv["--s2"]||"#222";KX.fillRect(0,0,w,h);if(!dur)return;
var Et=EP(t),TT=Math.max(.001,tot()),P=function(x){return CP?w/2+(EP(x)-Et)*PXS:EP(x)/TT*w},mu=CCv["--mu"]||"#9b9b96",tx=CCv["--tx"]||"#ececea",ac=CCv["--ac"]||"#8fa8cf",a2=CCv["--ac2"]||"#a9b3c4",i;KB=[];
var st=[1,2,5,10,15,30,60,120,300,600].filter(function(v){return v*(CP?PXS:w/TT)>=56})[0]||600;KX.font="10px Inter,system-ui,sans-serif";KX.textBaseline="middle";KX.textAlign="left";KX.fillStyle=mu;KX.strokeStyle=mu;KX.lineWidth=1;KX.globalAlpha=.6;
for(var q=0;q<=TT;q+=st){var x=Math.round(CP?w/2+(q-Et)*PXS:q/TT*w)+.5;KX.beginPath();KX.moveTo(x,10);KX.lineTo(x,16);KX.stroke();KX.fillText(Math.floor(q/60)+":"+("0"+Math.floor(q%60)).slice(-2),x+3,7)}KX.globalAlpha=1;
var lh=(h-22)/2,L=[{y:18,l:"Legendas",k:"hc",c:a2},{y:20+lh,l:"Títulos",k:"ht",c:ac}];
L.forEach(function(ln){var hid=!!S[ln.k];KX.fillStyle="rgba(255,255,255,.04)";KX.fillRect(0,ln.y,w,lh);KX.fillStyle=ln.c;KX.strokeStyle=ln.c;KX.globalAlpha=1;if(hid)KX.strokeRect(4.5,ln.y+(lh-10)/2+.5,9,9);else KX.fillRect(4,ln.y+(lh-10)/2,10,10);KB.push({x0:0,y0:ln.y,x1:20,y1:ln.y+lh,k:ln.k});
KX.fillStyle=mu;KX.globalAlpha=.7;KX.fillText(ln.l,24,ln.y+lh/2);KX.globalAlpha=1});
function blk(a,b,y,c,txt,on,hid){var x0=P(a),bw=Math.max(3,P(b)-x0);KX.globalAlpha=hid?.12:on?.6:.35;KX.fillStyle=c;KX.fillRect(x0,y+2,bw,lh-4);KX.globalAlpha=hid?.3:1;KX.strokeStyle=c;KX.lineWidth=on?2:1;KX.strokeRect(x0+.5,y+2.5,bw-1,lh-5);KX.save();KX.beginPath();KX.rect(x0,y,bw,lh);KX.clip();KX.fillStyle=tx;KX.fillText(txt,x0+4,y+lh/2);KX.restore();KX.globalAlpha=1}
var wd=words(),per=Math.max(1,S.leg.per||3);for(i=0;i<wd.length;i+=per){var g=wd.slice(i,i+per);blk(g[0].s,g[g.length-1].e,L[0].y,a2,g.map(function(o){return o.w}).join(" "),t>=g[0].s&&t<=g[g.length-1].e,S.hc)}
S.titles.forEach(function(T,j){blk(T.s,T.s+(T.d||3),L[1].y,ac,T.text,j===selT,S.ht)});
KX.fillStyle="#fff";KX.fillRect(P(t)-1,0,2,h)} /* referência: playhead branco, sem balão de tempo */
function kseek(e){if(CP){var q=OP(EP(PT0)-(e.clientX-PX0)/PXS);V.currentTime=q;t=q;return}var r=TK.getBoundingClientRect(),x=OP(Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*tot());V.currentTime=x;t=x}
TK.onpointerdown=function(e){if(!hasV||CDR)return;var r=TK.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
for(var i=0;i<KB.length;i++){var b=KB[i];if(x>=b.x0&&x<=b.x1&&y>=b.y0&&y<=b.y1){S[b.k]=!S[b.k];commit();return}}
var tt=CP?OP(EP(t)+(x-r.width/2)/PXS):OP(x/r.width*tot()),lh=(r.height-22)/2;if(y>=20+lh){var j=-1;S.titles.forEach(function(T,n){if(tt>=T.s&&tt<=T.s+(T.d||3))j=n});if(j>=0){selT=j;sel=-1;sync()}}
TK.setPointerCapture(e.pointerId);PX0=e.clientX;PT0=V.currentTime;if(CP&&playing)pause();kd=true;kseek(e)};
TK.onpointermove=function(e){if(kd)kseek(e)};TK.onpointerup=function(e){kd=false;if(CP&&hasV&&!CDR&&Math.abs(e.clientX-PX0)<6){var q=TK.getBoundingClientRect(),yy=e.clientY-q.top,xx=e.clientX-q.left,tt=OP(EP(t)+(xx-q.width/2)/PXS),hit=false;S.titles.forEach(function(T){if(tt>=T.s&&tt<=T.s+(T.d||3))hit=true});if(yy>=59){if(!hit||!S.titles.length)openTab("tx");else openTab("tx")}else openTab("cp")}};
function restoreC(){EK=1;C.width=W0;C.height=H0}
function RK(){var r=+S.res||0;if(S.up2&&(!r||r<1080))r=1080;return r?r/Math.min(W0,H0):1}
function svOK(k){var e=$("sv");if(e){e.textContent=k?"Salvo automaticamente":"Não foi possível salvar";e.dataset.ok=k}}
function go(d){var n=hi+d;if(n<0||n>=H.length)return;hi=n;S=JSON.parse(H[hi]);sel=-1;wc=null;sync()}
/* áudio */
function audio(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(!GN){var s=SN=AC.createMediaElementSource(V);GN=AC.createGain();DST=AC.createMediaStreamDestination();VG=AC.createGain();var gA=AC.createGain();s.connect(gA);gA.connect(VG);V._g=gA;VB=null;VBk="";VBt=-1;VG.connect(GN);GN.connect(AC.destination);VG.connect(DST)}if(AC.state==="suspended")AC.resume()}catch(e){window.cutaiErr&&cutaiErr(e)}}
var SN=null,VG=null;
function mp4aac(buf){try{
var d=new DataView(buf),u=new Uint8Array(buf),N=buf.byteLength;
function t4(p){return String.fromCharCode(u[p],u[p+1],u[p+2],u[p+3])}
function kids(s,e){var o=[];while(s+8<=e){var z=d.getUint32(s),h=8;if(z===1){z=d.getUint32(s+8)*4294967296+d.getUint32(s+12);h=16}else if(z===0)z=e-s;if(z<h||s+z>e)break;o.push({t:t4(s+4),s:s+h,e:s+z});s+=z}return o}
function f(a,t){for(var i=0;i<a.length;i++)if(a[i].t===t)return a[i];return null}
var moov=f(kids(0,N),"moov");if(!moov)return null;
var tr=kids(moov.s,moov.e).filter(function(x){return x.t==="trak"});
for(var ti=0;ti<tr.length;ti++){
var mdia=f(kids(tr[ti].s,tr[ti].e),"mdia");if(!mdia)continue;var mk=kids(mdia.s,mdia.e),hd=f(mk,"hdlr");if(!hd||t4(hd.s+8)!=="soun")continue;
var minf=f(mk,"minf"),stbl=minf&&f(kids(minf.s,minf.e),"stbl");if(!stbl)continue;var sk=kids(stbl.s,stbl.e);
var stsd=f(sk,"stsd"),stsz=f(sk,"stsz"),stsc=f(sk,"stsc"),stco=f(sk,"stco"),co64=f(sk,"co64");if(!stsd||!stsz||!stsc||!(stco||co64))continue;
var se=stsd.s+8,sz=d.getUint32(se);if(t4(se+4)!=="mp4a")continue;
var cfg=null,q=se+8,qe=Math.min(se+sz,N);
for(;q<qe-4;q++){if(t4(q)==="esds"){cfg=q+8;break}}
if(cfg==null)continue;
var asc=null;(function wk(p,e){while(p<e&&!asc){var tg=u[p++],ln=0,k=0,b;do{b=u[p++];ln=ln*128+(b&127);k++}while(b&128&&k<4);
if(tg===3){var fl=u[p+2];var o=p+3;if(fl&128)o+=2;if(fl&64)o+=1+u[o];if(fl&32)o+=2;wk(o,p+ln)}else if(tg===4)wk(p+13,p+ln);else if(tg===5){asc=u.subarray(p,p+ln)}p+=ln}})(cfg,Math.min(cfg+80,qe));
if(!asc||asc.length<2)continue;
var aot=asc[0]>>3,fi=((asc[0]&7)<<1)|(asc[1]>>7),ch=(asc[1]>>3)&15;
if(aot<1||aot>4||fi>12||ch<1||ch>7)return null;
var cnt=d.getUint32(stsz.s+8),fix=d.getUint32(stsz.s+4),sizes=new Array(cnt);for(var i=0;i<cnt;i++)sizes[i]=fix||d.getUint32(stsz.s+12+i*4);
var ne=d.getUint32(stsc.s+4),sc=[];for(i=0;i<ne;i++)sc.push([d.getUint32(stsc.s+8+i*12),d.getUint32(stsc.s+12+i*12)]);
var big=!!co64,cb=big?co64:stco,nc=d.getUint32(cb.s+4),off=function(i){return big?d.getUint32(cb.s+8+i*8)*4294967296+d.getUint32(cb.s+12+i*8):d.getUint32(cb.s+8+i*4)};
var out=[],tot=0,si=0,sci=0;
for(var c=0;c<nc&&si<cnt;c++){while(sci+1<sc.length&&sc[sci+1][0]<=c+1)sci++;var per=sc[sci][1],p=off(c);
for(var j=0;j<per&&si<cnt;j++,si++){var n=sizes[si];if(p+n>N)return out.length?fin():null;out.push([p,n]);tot+=n+7;p+=n}}
return fin();
}
return null;
function fin(){var r=new Uint8Array(tot),o=0,pf=(aot-1)&3;for(var i=0;i<out.length;i++){var p=out[i][0],n=out[i][1],L=n+7;
r[o]=255;r[o+1]=241;r[o+2]=(pf<<6)|(fi<<2)|((ch>>2)&1);r[o+3]=((ch&3)<<6)|((L>>11)&3);r[o+4]=(L>>3)&255;r[o+5]=((L&7)<<5)|31;r[o+6]=252;r.set(u.subarray(p,p+n),o+7);o+=L}
return r.buffer.slice(0,o)}
}catch(e){return null}}
function decB(ctx,buf){var one=function(b){return new Promise(function(r,j){var p=ctx.decodeAudioData(b,r,j);if(p&&p.catch)p.catch(j)})};
return one(buf.slice(0)).catch(function(e1){var a=mp4aac(buf);if(!a)throw e1;return one(a)})}
function fineEnv(ch,sr){try{var w=Math.max(1,Math.floor(sr*.01)),k=Math.floor(ch.length/w),r=new Float32Array(k),i,j,o,v,q;for(i=0;i<k;i++){q=0;o=i*w;for(j=0;j<w;j+=2){v=ch[o+j];q+=v*v}r[i]=Math.sqrt(q/Math.ceil(w/2))}return{a:r,h:.01}}catch(e){return null}}
var ANP=null;
async function analyze(f,pre){var m=$("am");m.textContent="Analisando o áudio…";try{if(f.size>3e8)throw 0;AC=AC||new(window.AudioContext||window.webkitAudioContext)();var buf=pre?null:await f.arrayBuffer(),ab=pre||await decB(AC,buf),ch=ab.getChannelData(0),win=Math.floor(ab.sampleRate*.05),n=Math.floor(ch.length/win),r;r=await WRMS(ch,win,n);var i;
RMS=r;ENV=fineEnv(ch,ab.sampleRate);var so=Array.from(r).sort(function(a,b){return a-b}),nf=so[Math.floor(n*.1)]||0;PK=Math.max(so[Math.floor(n*.95)]||0,.01);var thr=Math.max(nf+(PK-nf)*.12,.004),runs=[],s0=-1;
for(i=0;i<=n;i++){var on=i<n&&r[i]>thr;if(on&&s0<0)s0=i;if(!on&&s0>=0){runs.push([s0*.05,i*.05]);s0=-1}}
var mg=[];runs.forEach(function(q){var l=mg[mg.length-1];if(l&&q[0]-l[1]<.2)l[1]=q[1];else mg.push([q[0],q[1]])});VO=mg.filter(function(q){return q[1]-q[0]>=.15});wc=null;
m.textContent=AMSG(r)}
catch(e){RMS=null;VO=[];m.textContent=(f&&f.size>3e8)?"Vídeo grande: análise de áudio desativada.":"Não consegui ler o áudio. O vídeo pode estar sem som.";live()}sync()}
var PQ=null,LV=false;
function det(r){var n=r.length,so=Array.from(r).sort(function(a,b){return a-b}),nf=so[Math.floor(n*.1)]||0;PK=Math.max(so[Math.floor(n*.95)]||0,.01);var thr=Math.max(nf+(PK-nf)*.12,.004),runs=[],s0=-1;for(var i=0;i<=n;i++){var on=i<n&&r[i]>thr;if(on&&s0<0)s0=i;if(!on&&s0>=0){runs.push([s0*.05,i*.05]);s0=-1}}var mg=[];runs.forEach(function(q){var l=mg[mg.length-1];if(l&&q[0]-l[1]<.2)l[1]=q[1];else mg.push([q[0],q[1]])});VO=mg.filter(function(q){return q[1]-q[0]>=.15});RMS=r;ENV=null;wc=null;$("am").textContent=AMSG(r);sync()}
function live(){if(LV||!hasV)return;LV=true;$("pg").hidden=false;var m=$("am"),a=document.createElement("video"),ac,an,src,buf=new Float32Array(1024),n=Math.ceil(dur*20)+2,r=new Float32Array(n),last=0,m0=0,iv,wd;
var end=function(good){if(!LV)return;LV=false;$("pg").hidden=true;clearInterval(iv);clearTimeout(wd);try{a.pause();if(src)src.disconnect()}catch(e){window.cutaiErr&&cutaiErr(e)}var mx=0;for(var i=0;i<n;i++)mx=Math.max(mx,r[i]);if(good&&mx>1e-5){det(r);if(PQ){var q=PQ;PQ=null;ask(q,1)}}else{PQ=null;var NA=good&&mx<=1e-5;m.textContent=NA?"Este vídeo não tem áudio.":"Não consegui ouvir o áudio deste vídeo. Toque em “Analisar áudio” para tentar de novo.";msg(NA?"Este vídeo não tem áudio.":"Não consegui ouvir o áudio deste vídeo. Toque em “Analisar áudio” na aba Cortes.","a")}};
try{ac=AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(ac.resume)ac.resume();an=ac.createAnalyser();an.fftSize=1024;a.src=V.src;a.playsInline=true;a.setAttribute("playsinline","");a.preload="auto";src=ac.createMediaElementSource(a);src.connect(an);a.playbackRate=4;
var arm=function(){clearTimeout(wd);wd=setTimeout(function(){end(false)},8000)};arm();
iv=setInterval(function(){an.getFloatTimeDomainData(buf);var s=0;for(var i=0;i<1024;i++)s+=buf[i]*buf[i];var v=Math.sqrt(s/1024),k=Math.min(n-1,Math.floor(a.currentTime*20));for(var j=last;j<=k;j++)r[j]=Math.max(r[j],v);last=Math.max(last,k);if(a.currentTime>0)arm();if(v>m0)m0=v;if(a.currentTime>1.5&&m0<1e-5&&a.playbackRate>2){a.playbackRate=2;a.currentTime=0;last=0;m0=1}var pc=Math.round(a.currentTime/dur*100);if(!PGLOCK)$("pgb").style.width=pc+"%";m.textContent="Ouvindo o vídeo… "+pc+"%";if(a.currentTime>=dur-.15)end(true)},20);
a.onended=function(){end(true)};a.onerror=function(){end(false)};var p=a.play();if(p&&p.catch)p.catch(function(){end(false)})}catch(e){end(false)}}
$("ban").onclick=function(){if(!hasV)return toast("Adicione um vídeo primeiro.");PQ=null;LV=false;toast("Analisando o áudio do vídeo…");live()};
/* cortes */
function trim(){if(!VO.length)return -1;var before=tot(),g=[];VO.forEach(function(r){var a=Math.max(0,r[0]-.1),b=Math.min(dur,r[1]+.15),l=g[g.length-1];if(l&&a-l.b<minP)l.b=Math.max(l.b,b);else g.push({a:a,b:b})});S.segs=g;sel=-1;return before-tot()}
function best(n){if(!RMS)return -1;if(n>=dur)return 0;var L=3,w=Math.ceil(dur/L),sc=[];for(var i=0;i<w;i++){var s=0,c=0;for(var j=i*L*20;j<Math.min(RMS.length,(i+1)*L*20);j++){s+=RMS[j];c++}sc.push([i,c?s/c:0])}
var k=Math.max(1,Math.round(n/L)),pk=sc.sort(function(a,b){return b[1]-a[1]}).slice(0,k).map(function(x){return x[0]}).sort(function(a,b){return a-b}),g=[];
pk.forEach(function(i){var a=i*L,b=Math.min(dur,a+L),l=g[g.length-1];if(l&&a-l.b<.01)l.b=b;else g.push({a:a,b:b})});S.segs=g;sel=-1;return tot()}
function splitAt(x){x=qF(x);var i=segAt(x);if(i<0)return toast("Toque dentro de um trecho mantido.");var g=S.segs[i];if(x-g.a<.1||g.b-x<.1)return toast("Cursor muito perto da borda do trecho.");S.segs.splice(i,1,Object.assign({},g,{a:g.a,b:x}),Object.assign({},g,{a:x,b:g.b}));sel=i+1;selSet=[sel];commit();toast("Dividido em "+tlFmt(x)+": trecho "+(i+1)+" e trecho "+(i+2)+".")}
var selSet=[];
/* Fase 10 (2) — timeline padrão Meta: quadro, ímã, seleção múltipla, marcadores. */
function qF(x){var f=S.fps||30;return Math.round(x*f)/f}
function snapVal(x){if(S.snap===0||!hasV)return x;var th=6/PXS,best=x,bd=th;/* bounds() é local ao IIFE da pinça/ímã (app.js:761) e não existe aqui — recolher as bordas diretamente. */
S.segs.forEach(function(g){[g.a,g.b].forEach(function(b){var d=Math.abs(b-x);if(d<bd){bd=d;best=b}})});/* ímã até o playhead: não vale durante o arrastar da alça — nessa altura o
   playhead É a borda a arrastar (V.currentTime segue a borda) e o ímã lutava
   contra o arrastar, puxando a borda para trás a cada passo. */
if(!(typeof ed!=="undefined"&&ed)&&Math.abs(t-x)<bd){bd=Math.abs(t-x);best=t}return best}
function tlFmt(x){return (Math.round(x*100)/100).toFixed(2).replace(".",",")+" s"}
function tlBub(txt){var b=document.getElementById("tlbub");if(!b){b=document.createElement("div");b.id="tlbub";b.setAttribute("role","status");(TL.parentNode||document.body).appendChild(b)}if(!txt){b.hidden=true;return}b.hidden=false;b.textContent=txt;var r=TL.getBoundingClientRect(),pr=(TL.parentNode||document.body).getBoundingClientRect();b.style.left=Math.max(4,r.left-pr.left+8)+"px";b.style.top=Math.max(0,r.top-pr.top-30)+"px"}
function tlAccSync(){var el=document.getElementById("tlacc");if(!el||!hasV)return;var sig=S.segs.map(function(g){return g.a.toFixed(3)+"-"+g.b.toFixed(3)}).join("|")+"#"+sel+"#"+(S.marks||[]).join(",");if(el._sig===sig)return;el._sig=sig;el.innerHTML="";S.segs.forEach(function(g,i){var b=document.createElement("button");b.type="button";b.setAttribute("role","option");b.setAttribute("aria-selected",String(i===sel));b.textContent="Clipe "+(i+1)+", início "+tlFmt(g.a)+", fim "+tlFmt(g.b)+", duração "+tlFmt(g.b-g.a)+(i===sel?", selecionado":"");b.onclick=function(){sel=i;selSet=[i];V.currentTime=g.a;t=g.a;sync();tlAccSync()};el.appendChild(b)});(S.marks||[]).forEach(function(m){var b=document.createElement("button");b.type="button";b.setAttribute("role","option");b.setAttribute("aria-selected","false");b.textContent="Marcador em "+tlFmt(m);b.onclick=function(){V.currentTime=m;t=m;sync()};el.appendChild(b)})}
function dupClip(){if(sel<0)return toast("Toque num trecho para duplicar.");var idxs=selSet.length>1?selSet.slice().sort(function(a,b){return a-b}):[sel];var d=0;idxs.forEach(function(i){var g=S.segs[i+d];if(!g)return;var dd=g.b-g.a;for(var j=i+d+1;j<S.segs.length;j++){S.segs[j].a+=dd;S.segs[j].b+=dd}S.segs.splice(i+d+1,0,Object.assign({},g,{a:g.b,b:g.b+dd}));d++});sel=idxs[0]+1;selSet=[sel];commit();toast(idxs.length>1?idxs.length+" trechos duplicados.":"Trecho duplicado: "+tlFmt(S.segs[sel].b-S.segs[sel].a)+".")}
function nudgeClip(ds){if(sel<0)return toast("Toque num trecho para mover.");var g=S.segs[sel],pr=S.segs[sel-1],nx=S.segs[sel+1],d=g.b-g.a,na=qF(g.a+ds);na=Math.max(pr?pr.b:0,Math.min(nx?nx.a-d:dur-d,na));if(na===g.a)return;g.b=na+d;g.a=na;commit();toast("Trecho movido para "+tlFmt(g.a)+".")}
function cutJump(dir){var bs=[];S.segs.forEach(function(g){bs.push(g.a,g.b)});bs.sort(function(a,b){return a-b});var x=null;if(dir>0){for(var i=0;i<bs.length;i++)if(bs[i]>t+.01){x=bs[i];break}}else{for(var j=bs.length-1;j>=0;j--)if(bs[j]<t-.01){x=bs[j];break}}if(x==null)return toast(dir>0?"Sem corte à frente.":"Sem corte atrás.");V.currentTime=x;t=x;sync()}
function addMark(){S.marks=S.marks||[];var m=qF(t);if(S.marks.some(function(x){return Math.abs(x-m)<.05}))return toast("Já há um marcador aqui.");S.marks.push(m);S.marks.sort(function(a,b){return a-b});commit();tlAccSync();toast("Marcador em "+tlFmt(m)+".")}
function nextMark(){var ms=S.marks||[];for(var i=0;i<ms.length;i++)if(ms[i]>t+.01){V.currentTime=ms[i];t=ms[i];sync();return}toast("Sem marcador à frente.")}
function del(){if(selSet.length>1){if(S.segs.length-selSet.length<1)return toast("Mantenha ao menos um trecho.");var n=selSet.length;S.segs=S.segs.filter(function(g,i){return selSet.indexOf(i)<0});sel=-1;selSet=[];commit();toast(n+" trechos apagados.");return}if(sel<0)return toast("Toque num trecho para escolher.");if(S.segs.length<2)return toast("Mantenha ao menos um trecho.");var g=S.segs[sel];S.segs.splice(sel,1);sel=-1;selSet=[];commit();toast("Trecho apagado ("+tlFmt(g.a)+" a "+tlFmt(g.b)+").")}
function restore(){S.segs=[{a:0,b:dur}];sel=-1}
/* legenda */
function mp(R,o){for(var i=0;i<R.length;i++){var l=R[i][1]-R[i][0];if(o<=l)return R[i][0]+o;o-=l}return R[R.length-1][1]}
function words(){if(S.tw&&S.tw.length){if(S.twS===S.script)return S.tw;var ns=S.script.trim().split(/\s+/);if(ns.length===S.tw.length)return S.tw.map(function(x,i){return{w:ns[i],s:x.s,e:x.e}})}var k=S.script+"|"+VO.length+"|"+dur;if(wc&&wk===k)return wc;wk=k;var raw=S.script.trim().split(/\s+/).filter(Boolean);if(!raw.length||!dur)return wc=[];var R=VO.length?VO:[[.3,Math.max(1,dur-.3)]],wt=raw.map(function(w){return w.length+3}),sum=wt.reduce(function(a,b){return a+b},0),tv=R.reduce(function(s,r){return s+r[1]-r[0]},0),acc=0;
return wc=raw.map(function(r,i){var d=tv*wt[i]/sum,a=mp(R,acc),b=mp(R,acc+d);acc+=d;return{w:r.replace(/[.,;:!?…]+$/,""),s:a,e:Math.max(b,a+.12)}})}
function rr(x,y,w,h,r){X.beginPath();X.moveTo(x+r,y);X.arcTo(x+w,y,x+w,y+h,r);X.arcTo(x+w,y+h,x,y+h,r);X.arcTo(x,y+h,x,y,r);X.arcTo(x,y,x+w,y,r);X.closePath()}
function ink(c){var m=/^#?([0-9a-f]{6})$/i.exec(c||"");if(!m)return"#111";var n=parseInt(m[1],16),l=.2126*(n>>16)+.7152*(n>>8&255)+.0722*(n&255);return l>150?"#111":"#fff"}
/* ===== formatação por palavra e posição por legenda ===== */
var FONTS33=["Playfair Display","Cormorant Garamond","Bodoni Moda","DM Serif Display","Cinzel","Prata","Lora","Libre Baskerville","Abril Fatface","Anton","Bebas Neue","Oswald","League Spartan","Archivo Black","Barlow Condensed","Teko","Black Ops One","Poppins","Montserrat","Inter","Roboto","DM Sans","Manrope","Nunito Sans","Sora","Outfit","Dancing Script","Pacifico","Caveat","Great Vibes","Kaushan Script","Sacramento","JetBrains Mono"];
function wo(x){var m=S.wf;return m&&x&&x.s!=null?(m[hk(x.s)]||null):null}
function mf(f,o){if(!o)return f;var m=/^(italic |oblique )?(?:(\d{3}|normal|bold) )?([\d.]+)px (.+)$/.exec(f);if(!m)return f;var it=!!m[1],wt=m[2]==="bold"?700:(m[2]&&m[2]!=="normal"?+m[2]:400),sz=+m[3],fam=m[4];if(o.i!=null)it=!!o.i;if(o.b!=null)wt=o.b?900:400;if(o.z)sz=sz*o.z;if(o.f)fam='"'+o.f+'",system-ui,sans-serif';return(it?"italic ":"")+wt+" "+sz+"px "+fam}
function cpoNow(){if(S.hc||!S.cpo)return null;var w=words();if(!w.length)return null;var k=-1;for(var q=0;q<w.length;q++){if(t>=w[q].s&&t<w[q].e){k=q;break}if(w[q].e<=t&&t-w[q].e<.35)k=q}if(k<0)return null;var C=CL(),g=null;for(var j=0;j<C.length;j++){if(k>=C[j][0]&&k<C[j][1]){g=C[j];break}}if(!g)return null;return S.cpo[hk(w[g[0]].s)]||null}
function capD(){legD()}
function cpoKey(){if(selC<0||selAll||ESC_ALL)return null;var C=CL(),c=C[selC],W=words();return c&&W[c[0]]?hk(W[c[0]].s):null}
function eff(){var K=cpoKey(),co=K!=null&&S.cpo&&S.cpo[K];return{x:co&&co.x!=null?co.x:S.leg.pos.cx*100,y:co&&co.y!=null?co.y:S.leg.pos.cy*100,size:S.leg.B*540*((co&&co.k)||1),K:K}}
function setEff(x,y,z){var K=cpoKey();if(K==null){if(x!=null)S.leg.pos.cx=x/100;if(y!=null)S.leg.pos.cy=y/100;if(z!=null)S.leg.B=z/540;return}S.cpo=S.cpo||{};var co=S.cpo[K]=S.cpo[K]||{};if(x!=null)co.x=x;if(y!=null)co.y=y;if(z!=null)co.k=z/(S.leg.B*540)}
var _bgK="",_bgV=null;
function legD(){if(S.hc)return;var w=words();if(!w.length)return;var leg=legEff();var co=cpoNow();if(co){if(co.x!=null)leg.pos.cx=co.x/100;if(co.y!=null)leg.pos.cy=co.y/100;if(co.k)leg.B=leg.B*co.k}
/* Fase 10 (1): amostrar o fundo no máximo 4x/s e só quando a posição muda —
   antes era a cada quadro (drawImage do vídeo + getImageData por quadro). */
var bg=null;try{if(V&&V.videoWidth&&window.Legendas){var _bk=Math.floor(t*4)+"|"+leg.pos.cx.toFixed(2)+"|"+leg.pos.cy.toFixed(2);if(_bk!==_bgK){_bgK=_bk;var sw2=Legendas.sample(V,Math.max(0,(leg.pos.cx-.25)*V.videoWidth),Math.max(0,(leg.pos.cy-.12)*V.videoHeight),V.videoWidth*.5,V.videoHeight*.24);_bgV=sw2?sw2.bg:null}bg=_bgV}}catch(e){window.cutaiErr&&cutaiErr(e)}
CutAILeg.drawLegenda(X,leg,wordsEm(w),t,W0,H0,bg)} /* ovWf removido: formato por palavra entra no layout do motor */
function titD(){if(S.ht)return;S.titles.forEach(function(T){var d=T.d||3;if(t<T.s||t>=T.s+d)return;var sz=T.sz||34,an=T.an||"pop",pd=an==="type"?.9:.25,p=Math.min(1,(t-T.s)/pd),e=1-Math.pow(1-p,3),tx=T.text;if(an==="type")tx=tx.slice(0,Math.max(1,Math.ceil(tx.length*p)));X.save();X.globalAlpha=(an==="type"?1:e)*Math.min(1,(T.s+d-t)/.25)*((T.op==null?100:T.op)/100);X.translate(W0*(T.x||.5),H0*(T.y||.3)+(an==="up"?(1-e)*40:0));if(an==="pop")X.scale(.8+.2*e,.8+.2*e);X.font="800 "+sz+"px \""+(T.f||"Sora")+"\",Sora,system-ui,sans-serif";X.textAlign="center";X.textBaseline="middle";var w=Math.min(510,X.measureText(T.text).width+sz*1.5),h=sz*2,fc=T.col||"#f2f2f0",bg=T.bg!==false;if(bg){X.fillStyle=fc;rr(-w/2,-h/2,w,h,h/2);X.fill()}if(T.sh){X.shadowColor="rgba(0,0,0,.6)";X.shadowBlur=T.sh;X.shadowOffsetY=T.sh/4}if(T.sw){X.lineJoin="round";X.lineWidth=T.sw;X.strokeStyle=bg?fc:ink(fc);X.strokeText(tx,0,sz*.06,w-sz*1.2)}X.fillStyle=bg?ink(fc):fc;X.fillText(tx,0,sz*.06,w-sz*1.2);X.restore()})}
/* ===== modelos de legenda do vídeo (31 estilos, motor próprio) ===== */
var TFS=(function(){try{var c=document.createElement("canvas").getContext("2d");c.filter="blur(1px)";return c.filter==="blur(1px)"}catch(e){return false}})();
var XFn=false,XFs=false,XFr=0,VB=null,VBk="",VBt=-1,VBon=false,XFOFF=false,WDc=-1,WDw=0,WDsw=0,WDpos=0,WDn=0,TM=/[?&]teste=1\b/.test(location.search)&&/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
function wdLog(m){if(TM)try{console.info("[cutai:emenda] "+m)}catch(e){window.cutaiErr&&cutaiErr(e)}}
function xfRevert(pos){var o=V,w=VB;if(exp||!w||!w._old||!o.parentNode||w.error)return false;var g=!!GN;if(g&&(!o._g||!w._g))return false;try{w.pause();w.currentTime=pos;w.playbackRate=o.playbackRate;w.muted=g?false:!!S.mu;w.id="v";o.id="";o.parentNode.replaceChild(w,o);var p=w.play();if(p&&p.catch)p.catch(function(){});if(g){var T=AC.currentTime;o._g.gain.setTargetAtTime(0,T,.004);w._g.gain.setTargetAtTime(S.mu?0:1,T,.004)}o.pause();o.muted=true;o._old=false}catch(e){return false}V=w;VB=o;VBt=-1;VBon=false;XFs=false;return true}
function wdFall(why,pos){XFOFF=true;XFn=false;XFs=false;VBon=false;wdLog("queda para o caminho antigo: "+why);try{if(VB)VB.pause()}catch(e){window.cutaiErr&&cutaiErr(e)}if(!xfRevert(pos)){try{V.muted=GN?false:!!S.mu;V.currentTime=pos;var p=V.play();if(p&&p.catch)p.catch(function(){})}catch(e){window.cutaiErr&&cutaiErr(e)}}WDc=-1;WDw=performance.now();WDsw=0;WDn=0}
function wdTick(c){if(!playing||exp||GENm){WDc=-1;WDn=0;return}var n=performance.now();if(V.ended||V.seeking||V.readyState<2||Math.abs(c-WDc)>.004){WDc=c;WDw=n;if(!V.seeking&&V.readyState>=2)WDn=0;return}
var lim=n<WDsw?150:500;if(n-WDw<=lim)return;WDw=n;
if(n<WDsw||WDn>=1){wdFall(V.paused?"o vídeo parou ("+Math.round(n-WDw+lim)+" ms sem avançar, pausado)":"o relógio não avançou",Math.max(c,n<WDsw?WDpos:c));return}
WDn++;wdLog("relógio parado: tentando retomar");try{V.muted=GN?false:!!S.mu;var p=V.play();if(p&&p.catch)p.catch(function(){wdFall("play() recusado",c)})}catch(e){wdFall("erro ao retomar",c)}}
function vbUnlock(){try{var b=vbEnsure();if(b&&!b._ul){b._ul=1;b.muted=true;var q=b.play();if(q&&q.then)q.then(function(){if(!XFn&&!VBon)b.pause()}).catch(function(){})}}catch(e){window.cutaiErr&&cutaiErr(e)}}
function vbEnsure(){if(!hasV||!V.src)return null;if(!VB){VB=document.createElement("video");VB.muted=true;VB.playsInline=true;VB.setAttribute("playsinline","");VB.preload="auto"}if(VBk!==V.src){VBk=V.src;VBt=-1;VB.src=V.src;try{VB.load()}catch(e){window.cutaiErr&&cutaiErr(e)}}return VB}
function vbAudio(){if(!AC||!GN||!VG||!VB)return false;if(VB._g)return true;try{var q=AC.createMediaElementSource(VB),g=AC.createGain();g.gain.value=0;q.connect(g);g.connect(VG);VB._g=g}catch(e){return false}return true} function xfSwap(n){if(exp||XFOFF||!VB||VBt!==n.a||VB.readyState<2||VB.seeking||(VB.paused&&!VB._hold)||Math.abs(VB.currentTime-n.a)>.08)return false;var g=!!GN;if(g&&(!V._g||!VB._g))return false;var o=V,w=VB;try{w.playbackRate=o.playbackRate;w.muted=g?false:!!S.mu;w.id="v";o.id="";if(o.parentNode)o.parentNode.replaceChild(w,o);var p=w.play();if(p&&p.catch)p.catch(function(){wdFall("play() recusado no reserva",n.a)});if(g){var T=AC.currentTime;o._g.gain.setTargetAtTime(0,T,.004);w._g.gain.setTargetAtTime(S.mu?0:1,T,.004)}o.pause();o.muted=true;o._old=true}catch(e){return false}V=w;VB=o;VBt=-1;VBon=false;XFs=false;w._hold=0;if(TM)window.__xf=(window.__xf||0)+1;WDsw=performance.now()+900;WDpos=n.a;WDc=-1;WDw=performance.now();WDn=0;return true} function xfPrep(i,c){XFn=false;if(exp)return;if(XFs&&!V.seeking&&V.readyState>1){XFs=false;XFr=performance.now()+40}if(VBon&&!XFs){VBon=false;try{VB.pause()}catch(e){window.cutaiErr&&cutaiErr(e)}}if(i<0)return;var g=S.segs[i],n=S.segs[i+1];if(!n||n.a-g.b<=.04||g.b-c>.7)return;if(XFOFF)return;XFn=true;var b=vbEnsure();if(b){vbAudio();var _L=.4,_p0=Math.max(0,n.a-_L),_rt=Math.max(.25,V.playbackRate||1);if(VBt===n.a&&b.paused&&!b._hold&&!b.seeking&&Math.abs(b.currentTime-_p0)>.03)VBt=-1;if(VBt!==n.a){VBt=n.a;b._hold=0;try{b.pause();b.currentTime=_p0}catch(e){window.cutaiErr&&cutaiErr(e)}}else if(b.paused){if(!b._hold&&!b.seeking&&b.readyState>1&&(g.b-.03-c)/_rt<=(n.a-_p0)/_rt){try{b.playbackRate=_rt;var _q=b.play();if(_q&&_q.catch)_q.catch(function(){})}catch(e){window.cutaiErr&&cutaiErr(e)}}}else{var _r=(g.b-.03-c)/_rt,_d=n.a-b.currentTime;if(b.currentTime>=n.a-.02){b._hold=1;try{b.pause()}catch(e){window.cutaiErr&&cutaiErr(e)}}else if(_r>.03)try{b.playbackRate=Math.min(2,Math.max(.5,_d/_r))}catch(e){window.cutaiErr&&cutaiErr(e)}}}} function xfJump(n){if(exp)return;XFs=true;if(VG)VG.gain.value=0;if(VB&&VBt===n.a&&VB.readyState>1&&!VB.seeking){VBon=true;try{var p=VB.play();if(p&&p.catch)p.catch(function(){})}catch(e){window.cutaiErr&&cutaiErr(e)}}}
var LFc=null;function draw(){X.setTransform(EK,0,0,EK,0,0);X.fillStyle="#000";X.fillRect(0,0,W0,H0);if(!exp&&!VBon&&V.seeking&&LFc&&LFc.width){X.drawImage(LFc,0,0,W0,H0)}else if(hasV&&V.videoWidth&&V.readyState>1){var VS=(!exp&&VBon&&VB&&VB.readyState>1)?VB:V,i=Math.max(0,segAt(t)),g=S.segs[i]||{a:0,b:1},z=1;if(S.zk){z*=pz()}else if(S.zoom)z=1+.05*(i%2)+.05*Math.min(1,Math.max(0,(t-g.a)/Math.max(.5,g.b-g.a)));var TRo=null;if(S.tr&&S.tr!=="none"&&i>0&&(S.trAll||g.a-(S.segs[i-1]||{b:g.a}).b>.04)){var td=(S.trd||25)/100,cq=t-g.a;if(cq>=0&&cq<td){var k0=1-cq/td;TRo={k:k0,e:k0*k0}}}if(S.tr==="punch"&&i>0&&(S.trAll||g.a-(S.segs[i-1]||{b:g.a}).b>.04)){var pd=Math.max(.12,(S.trd||25)/100),pp=Math.min(1,Math.max(0,(t-g.a)/pd)),pe=1-Math.pow(1-pp,3);z*=i%2?1+.12*(1-pe):1+.12*pe}if(TRo){if(S.tr==="zin")z*=1+.08*TRo.e;else if(S.tr==="zout")z*=1+.18*TRo.e}if(S.tr==="alt"&&i%2)z*=1.06;var vw=V.videoWidth,vh=V.videoHeight,rt=g.rot||0,sCov=Math.max(W0/(rt%180?vh:vw),H0/(rt%180?vw:vh)),s=sCov*z*S.vz*(g.zm||1),dw_=(rt%180?vh:vw)*s,dh_=(rt%180?vw:vh)*s,tx_=Math.max(-Math.max(0,(dw_-W0)/2),Math.min(Math.max(0,(dw_-W0)/2),S.vx*3+(g.px||0)*W0)),ty_=Math.max(-Math.max(0,(dh_-H0)/2),Math.min(Math.max(0,(dh_-H0)/2),S.vy*5+(g.py||0)*H0));X.save();X.translate(W0/2+tx_+(TRo&&S.tr==="slide"?W0*.09*TRo.e:0),H0/2+ty_);if(rt)X.rotate(rt*Math.PI/180);if(g.mir)X.scale(-1,1);FXp(X);X.imageSmoothingEnabled=true;X.imageSmoothingQuality=exp?"medium":"high";if(S.enh&&TFS&&X.filter==="none")X.filter="contrast(1.06) saturate(1.1) brightness(1.02)";if(TRo){if(S.tr==="fade")X.globalAlpha=1-TRo.k;if(S.tr==="blur"&&TFS)X.filter="blur("+(14*TRo.e)+"px)"}X.drawImage(VS,-vw*s/2,-vh*s/2,vw*s,vh*s);if(TRo&&S.tr==="flash"){X.setTransform(EK,0,0,EK,0,0);X.fillStyle="rgba(255,255,255,"+.85*TRo.e+")";X.fillRect(0,0,W0,H0)}X.restore();FXq(X,W0,H0,fxP(),1);if(!exp&&playing&&XFn){try{if(!LFc)LFc=document.createElement("canvas");if(LFc.width!==W0||LFc.height!==H0){LFc.width=W0;LFc.height=H0}LFc.getContext("2d").drawImage(X.canvas,0,0,W0,H0)}catch(e){window.cutaiErr&&cutaiErr(e)}}}PIPd();audUp();var t0=t;t=Math.max(0,t0+(exp?0:CLEAD)-(+S.so||0)-latExtra());capD();t=Math.max(0,t0-LAT());titD();t=t0}
var CCt=0,CCv={};
var TLK="",TLT=0;
function tlKey(){return[t.toFixed(3),PXS,S.segs.length,S.segs.reduce(function(s,g){return s+g.a*7+g.b*13},0).toFixed(3),hi,selC,dur,TH.length,typeof PK!=="undefined"&&PK?1:0,S.mu,S.cover,S.gb&&S.gb.length,S.tw&&S.tw.length,TL.clientWidth,TK.clientWidth,S.cpo?Object.keys(S.cpo).length:0,S.wf?Object.keys(S.wf).length:0,window.devicePixelRatio].join("|")}
document.addEventListener("pointerdown",function(){window.__pd=1},true);["pointerup","pointercancel"].forEach(function(n){document.addEventListener(n,function(){window.__pd=0},true)});
function tld(){if(!playing&&!window.__tlForce&&!window.__pd){var k=tlKey(),n=performance.now();if(k===TLK&&n-TLT<400)return;TLK=k;TLT=n}if(CP)return tldC();var r=window.devicePixelRatio||1,w=TL.clientWidth,h=TL.clientHeight;if(!w)return;if(TL.width!==Math.round(w*r)){TL.width=Math.round(w*r);TL.height=Math.round(h*r)}TX.setTransform(r,0,0,r,0,0);TX.clearRect(0,0,w,h);var nw=Date.now();if(nw-CCt>1000){CCt=nw;var cs=getComputedStyle(document.documentElement);["--ac","--ac2","--mu","--tx","--s2"].forEach(function(q){CCv[q]=cs.getPropertyValue(q).trim()})}var gv=function(q){return CCv[q]},ac=gv("--ac"),mu=gv("--mu"),tx=gv("--tx");TX.fillStyle=gv("--s2");TX.fillRect(0,0,w,h);if(!dur)return;var Et=EP(t),TT=Math.max(.001,tot()),P=function(x){return CP?w/2+(EP(x)-Et)*PXS:EP(x)/TT*w};if(TH.length){var dw=CP?dur/TH.length*PXS:w/TH.length,sw=Math.min(64,84*dw/h);TH.forEach(function(c,i){TX.drawImage(c,(64-sw)/2,0,sw,84,CP?P(i/TH.length*dur):i*dw,0,dw+1,h)});TX.fillStyle="rgba(7,8,12,.5)";TX.fillRect(0,0,w,h)}
S.segs.forEach(function(g,i){var x=P(g.a)+1,w2=Math.max(2,P(g.b)-P(g.a)-2);TX.beginPath();if(TX.roundRect)TX.roundRect(x,6,w2,h-12,Math.min(12,w2/2));else TX.rect(x,6,w2,h-12);TX.fillStyle=ac;TX.globalAlpha=i===sel?.42:.2;TX.fill();TX.globalAlpha=1;TX.strokeStyle=ac;TX.lineWidth=i===sel?2.5:1.2;TX.stroke();if(i===sel){TX.fillStyle="#fff";TX.fillRect(x+1,h/2-13,4,26);TX.fillRect(x+w2-5,h/2-13,4,26)}});
if(RMS){var n=RMS.length;for(var x=0;x<w;x+=2){var xe=CP?Et+(x-w/2)/PXS:x/w*TT;if(xe<0||xe>=TT)continue;var xt=OP(xe);var v=Math.min(1,RMS[Math.floor(xt/dur*n)]/PK),k=segAt(xt)>=0,bh=Math.max(1.5,v*(h-16));TX.fillStyle=k?tx:mu;TX.globalAlpha=k?.85:.3;TX.fillRect(x,(h-bh)/2,1.4,bh)}TX.globalAlpha=1}
var px=P(t);TX.fillStyle=ac;TX.fillRect(px-1,0,2,h);TX.beginPath();TX.arc(px,4,4,0,7);TX.fill();tkd()}
/* reprodução */
function play(){if(!hasV)return;V.muted=!!S.mu;vbUnlock();if(GN)audio();var i=segAt(V.currentTime);if(i<0){var n=S.segs.filter(function(g){return g.a>V.currentTime})[0]||S.segs[0];V.currentTime=n.a}else if(V.currentTime>=S.segs[S.segs.length-1].b-.05)V.currentTime=S.segs[0].a;V.play();playing=true;sync()}
function pause(){V.pause();if(VB)try{VB.pause()}catch(e){window.cutaiErr&&cutaiErr(e)}XW=null;playing=false;try{if(navigator.mediaSession)navigator.mediaSession.metadata=null;if(AC&&AC.state==="running")AC.suspend()}catch(e){window.cutaiErr&&cutaiErr(e)}JX();sync()}
var LT=0,TMS="",CP=matchMedia("(max-width:899.98px)").matches,PXS=120,GW=52,selC=-1,CDR=null,GL2=null,WCAN=false,FM=-1,FMt=0,EH=0;
matchMedia("(max-width:899.98px)").addEventListener("change",function(e){CP=e.matches});

function openTab(n){setTab(n);$("app").classList.add("open")}
var GB=[],KT=[],SLC=false;
function rrC(c,x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)}
function icoC(c,d,x,y,z,col,lw){c.save();c.translate(x,y);c.scale(z/24,z/24);c.strokeStyle=col;c.lineWidth=lw||1.8;c.lineCap="round";c.lineJoin="round";c.stroke(new Path2D(d));c.restore()}
var IC={mus:"M9 18V5l12-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3zM21 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3z",T:"M5 7V5h14v2M12 5v14M9 19h6",cc:"M6 5h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM7 11h4M14 11h3M7 15h2M12 15h5",spk:"M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13",mut:"M11 5 6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6",cut:"M6 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12",pl:"M12 5v14M5 12h14",img:"M6 4h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zM4 18l5.5-5.5 3.5 3.5 3-3 4.500 4.500M8.500 9h.010"};
var p2=function(x){x=Math.max(0,Math.floor(x));return("0"+Math.floor(x/60)).slice(-2)+":"+("0"+x%60).slice(-2)};
var TC=null,TC2=null,TCs="";
function tcBuild(){if(TC)return;TC=document.createElement("div");TC.id="tcol";TC.setAttribute("role","toolbar");TC.setAttribute("aria-label","Ferramentas da linha do tempo");
[["mute","Mudo","Silenciar o áudio do clipe",IC.spk],["cut","Cortar","Cortar silêncios com IA",IC.cut],["caps","Legenda","Abrir as legendas",IC.cc],["txt","Texto","Abrir os textos",IC.T],["cover","Capa","Definir a capa neste quadro",IC.img]].forEach(function(d){var b=document.createElement("button");b.type="button";b.className="tcb";b.dataset.k=d[0];b.setAttribute("aria-label",d[2]);b.innerHTML='<svg class="ti" viewBox="0 0 24 24" aria-hidden="true"><path d="'+d[3]+'"/></svg><span>'+d[1]+'</span>';TC.appendChild(b)});
TC.addEventListener("click",function(e){var b=e.target.closest(".tcb");if(!b)return;var k=b.dataset.k;if(k==="caps"||k==="txt"){openTab(k==="caps"?"cp":"tx");return}if(k==="cut")ask("Tira os silêncios");else if(k==="cover"){S.cover=t;commit();toast("Capa definida neste quadro.")}else{S.mu=!S.mu;V.muted=!!S.mu;if(GN)GN.gain.value=S.mu?0:1;commit();toast(S.mu?"Áudio do clipe silenciado.":"Áudio do clipe ativado.")}});
(TL.parentNode).insertBefore(TC,TL.nextSibling);TC2=document.createElement("div");TC2.id="tcol2";TC2.className="tcc";TC2.setAttribute("role","toolbar");TC2.setAttribute("aria-label","Faixas de legenda e texto");
[].forEach(function(d){var b=document.createElement("button");b.type="button";b.className="tcb";b.dataset.k=d[0];b.setAttribute("aria-label",d[2]);b.innerHTML='<svg class="ti" viewBox="0 0 24 24" aria-hidden="true"><path d="'+d[3]+'"/></svg><span>'+d[1]+'</span>';TC2.appendChild(b)});TC2.addEventListener("click",function(e){var b=e.target.closest(".tcb");if(!b)return;openTab(b.dataset.k==="caps"?"cp":"tx")});TL.parentNode.insertBefore(TC2,TC.nextSibling)}
function tcSync(){tcBuild();var on=CP&&hasV&&dur>0;if(TC.hidden!==!on){TC.hidden=!on;TC2.hidden=!on}if(!on)return;var par=TC.offsetParent||document.body,a=TL.getBoundingClientRect(),b=par.getBoundingClientRect(),key=Math.round(a.left-b.left)+"|"+Math.round(a.top-b.top)+"|"+Math.round(TK.getBoundingClientRect().top-b.top)+"|"+(S.mu?1:0);if(key===TCs)return;TCs=key;TC.style.left=(a.left-b.left)+"px";TC.style.top=(a.top-b.top+2)+"px";var k2=TK.getBoundingClientRect();TC2.style.left=(k2.left-b.left)+"px";TC2.style.top=(k2.top-b.top+6)+"px";var m=TC.querySelector('[data-k="mute"]');m.setAttribute("aria-pressed",String(!!S.mu));m.querySelector("path").setAttribute("d",S.mu?IC.mut:IC.spk)}
function gbHit(e){var r=TL.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;for(var i=0;i<GB.length;i++){var b=GB[i];if(x>=b.x0&&x<=b.x1&&y>=b.y0&&y<=b.y1){if(b.k==="cut")ask("Tira os silêncios");else if(b.k==="add")$("fi").click();else if(b.k==="cover"){S.cover=t;commit();toast("Capa definida neste quadro.")}else if(b.k==="aud")openTab("cu");else{S.mu=!S.mu;V.muted=!!S.mu;if(GN)GN.gain.value=S.mu?0:1;commit();toast(S.mu?"Áudio do clipe silenciado.":"Áudio do clipe ativado.")}return true}}return false}
function tldC(){var r=window.devicePixelRatio||1,w=TL.clientWidth,h=TL.clientHeight;if(!w||!h)return;if(TL.width!==Math.round(w*r)||TL.height!==Math.round(h*r)){TL.width=Math.round(w*r);TL.height=Math.round(h*r)}
TX.setTransform(r,0,0,r,0,0);TX.clearRect(0,0,w,h);GB=[];var nw=Date.now();if(nw-CCt>1000){CCt=nw;var cs=getComputedStyle(document.documentElement);["--ac","--ac2","--mu","--tx","--s2","--sf"].forEach(function(q){CCv[q]=cs.getPropertyValue(q).trim()})}
if(!dur)return;var sf=CCv["--sf"]||"#1a1a1a",ac=CCv["--ac"]||"#ffe14a",Et=EP(t),TT=tot(),P=function(x){return w/2+(EP(x)-Et)*PXS},VY=30,VH=64,AY=102,AH=40,cl=P(0);
TX.font="500 12px Inter,system-ui,sans-serif";TX.textBaseline="middle";TX.textAlign="center";
var s0=Math.max(0,Math.floor(Et-w/2/PXS)-1),s1=Math.min(Math.ceil(TT),Math.ceil(Et+w/2/PXS)+1);
var rst=PXS>=160?1:PXS>=80?2:PXS>=40?5:10;
for(var q=s0;q<=s1;q++){var x=w/2+(q-Et)*PXS;if(q%rst===0){TX.fillStyle="#8c8c88";TX.fillText(p2(q),x,14)}else{TX.fillStyle="#66665f";TX.beginPath();TX.arc(x,14,1.7,0,7);TX.fill()}}
if(PXS>=240){var _fps=S.fps||30,f0=Math.floor((Et-w/2/PXS)*_fps),f1=Math.ceil((Et+w/2/PXS)*_fps);TX.fillStyle="#66665f";for(var f=f0;f<=f1;f++){if(f%_fps===0)continue;var xf=w/2+(f/_fps-Et)*PXS,mj=f%5===0;TX.fillRect(xf,mj?22:25,1,mj?6:3)}}
S.segs.forEach(function(g,i){var xa=P(g.a)+1,xb=P(g.b)-1,ww=xb-xa;if(xb<0||xa>w||ww<2)return;TX.save();rrC(TX,xa,VY,ww,VH,8);TX.clip();TX.fillStyle="#262626";TX.fillRect(xa,VY,ww,VH);
if(TH.length){var k0=Math.max(0,Math.floor(-xa/VH)),k1=Math.min(Math.ceil(ww/VH),Math.ceil((w-xa)/VH));for(var k=k0;k<k1;k++){var tm=g.a+(k+.5)*VH/PXS*(g.sp||1),ix=Math.max(0,Math.min(TH.length-1,Math.floor(tm/dur*TH.length)));TX.drawImage(TH[ix],0,10,64,64,xa+k*VH,VY,VH+.5,VH)}}else{SKL(xa,VY,ww,VH)}TX.restore();
if(i===sel){rrC(TX,xa+1,VY+1,ww-2,VH-2,8);TX.strokeStyle="#fff";TX.lineWidth=2.5;TX.stroke();TX.fillStyle="#fff";rrC(TX,xa,VY,14,VH,6);TX.fill();rrC(TX,xb-14,VY,14,VH,6);TX.fill();TX.fillStyle="#222";TX.fillRect(xa+6,VY+VH/2-8,2,16);TX.fillRect(xb-8,VY+VH/2-8,2,16)}});
var ax=P(0)+1,ae=P(dur)-1;/* o áudio acompanha só o que ficou */
var _cm=$("crv");if(_cm&&!_cm.hidden&&typeof CRL!=="undefined"&&CRL&&CRL.length&&!CRd){CRL.forEach(function(c){if(!c.on)return;var x1=P(c.a),x2=P(c.b);if(x2<0||x1>w)return;TX.save();TX.globalAlpha=.55;TX.fillStyle="#0e0e10";TX.fillRect(x1,VY,Math.max(2,x2-x1),VH);TX.fillRect(x1,AY,Math.max(2,x2-x1),AH);TX.globalAlpha=1;TX.strokeStyle="#e07a72";TX.lineWidth=2;TX.beginPath();TX.moveTo(x1,VY);TX.lineTo(x1,AY+AH);TX.moveTo(x2,VY);TX.lineTo(x2,AY+AH);TX.stroke();TX.restore()})}rrC(TX,ax,AY,ae-ax,AH,8);TX.fillStyle="#262626";TX.fill();
if(RMS){var n=RMS.length;TX.save();rrC(TX,ax,AY,ae-ax,AH,8);TX.clip();for(var x2=0;x2<w;x2+=3){var xe=Et+(x2-w/2)/PXS;if(xe<0||xe>=TT)continue;var xt=OP(xe);var v=Math.min(1,RMS[Math.floor(xt/dur*n)]/PK),kk=segAt(xt)>=0,bh=Math.max(2,v*(AH-10));TX.fillStyle=S.mu?"#4a4a52":"#9a9aa3";TX.globalAlpha=kk?.75:.22;TX.fillRect(x2,AY+(AH-bh)/2,1.8,bh)}TX.restore();TX.globalAlpha=1}
var ex=P(dur)+10;if(ex<w&&ex+36>GW){rrC(TX,ex,VY+14,36,36,8);TX.fillStyle="#fff";TX.fill();icoC(TX,IC.pl,ex+9,VY+23,18,"#111",2.4);if(ex>=GW)GB.push({x0:ex-4,x1:ex+40,y0:VY+10,y1:VY+54,k:"add"})}
TX.fillStyle=sf;TX.fillRect(0,0,GW,h);TX.fillStyle="rgba(255,255,255,.08)";TX.fillRect(GW-1,0,1,h);
tcSync();
TX.fillStyle="#fff";TX.fillRect(w/2-1,0,2,h);var _ts=Math.max(0,Et),_mm=Math.floor(_ts/60),_ss=(_ts%60).toFixed(1),_tt=_mm+":"+(_ss<10?"0":"")+_ss;TX.font="600 11px Inter,system-ui,sans-serif";TX.textAlign="center";TX.textBaseline="middle";var _bw=TX.measureText(_tt).width+14;rrC(TX,w/2-_bw/2,3,_bw,18,9);TX.fillStyle="#ffe14a";TX.fill();TX.fillStyle="#1a1500";TX.fillText(_tt,w/2,12.5);
/* Zoom da timeline só por pinça/teclado: sem botões −/+ competindo com o único "+" de adicionar clipe. */
tkd()}
function tkdC(){var r=window.devicePixelRatio||1,w=TK.clientWidth,h=TK.clientHeight;if(!w||!h)return;if(TK.width!==Math.round(w*r)||TK.height!==Math.round(h*r)){TK.width=Math.round(w*r);TK.height=Math.round(h*r)}
KX.setTransform(r,0,0,r,0,0);KX.clearRect(0,0,w,h);KB=[];KT=[];if(!dur)return;var Et=EP(t),P=function(x){return w/2+(EP(x)-Et)*PXS},L1=14,L2=59,LH=36,cl=P(0),wd=words(),per=Math.max(1,S.leg.per||3),i;
function blk(a,b,y,c,tc,txt,on,hid){var x0=P(a),bw=Math.max(3,P(b)-x0)-1.5;if(x0+bw<0||x0>w)return;rrC(KX,x0,y,bw,LH,6);KX.globalAlpha=hid?.25:1;KX.fillStyle=c;KX.fill();if(on){KX.strokeStyle="#fff";KX.lineWidth=2;KX.stroke()}KX.save();rrC(KX,x0,y,bw,LH,6);KX.clip();KX.font="600 15px Inter,sans-serif";KX.textAlign="left";KX.textBaseline="middle";KX.fillStyle=tc;var av=bw-18,s2=String(txt),wq=s2.split(" ");if(bw<54)s2="";else if(KX.measureText(s2).width>av){var f2="";for(var qq=wq.length-1;qq>=1;qq--){var c2=wq.slice(0,qq).join(" ")+"…";if(KX.measureText(c2).width<=av){f2=c2;break}}if(!f2){var w0=wq[0];while(w0.length>2&&KX.measureText(w0+"…").width>av)w0=w0.slice(0,-1);if(KX.measureText(w0+"…").width<=av)f2=w0+"…"}s2=f2}if(TM&&y===L1){(window.__lb=window.__lb||[]).push([String(txt),s2,on?1:0])}if(s2)KX.fillText(s2,x0+9,y+LH/2+1);KX.restore();KX.globalAlpha=1}
/* Sem "+" solto nas trilhas de legenda/texto: adicionar fica nos submenus Legendas/Texto; o único "+" da timeline é o branco no fim da trilha principal. */
function gi(y,d){var gx=cl-14-30;if(gx+30<0)return;rrC(KX,gx,y,30,LH,8);KX.fillStyle="#262626";KX.fill();icoC(KX,d,gx+6,y+LH/2-9,18,"#c9c9c6",1.8)}

if(wd.length){var CLs=CL();if(selC>=CLs.length)selC=-1;CLs.forEach(function(c,j){var g=wd.slice(c[0],c[1]);var _on=(selAll||j===selC);
/* Correção 2026-12-15: grupo totalmente dentro de um corte não vira bloco
   minúsculo laranja empilhado na emenda. */
if(EP(g[g.length-1].e)-EP(g[0].s)<.02)return;
blk(g[0].s,g[g.length-1].e,L1,(_on||ESC_ALL&&selC>=0)?"#f4f4f5":"#e07f13",_on?"#1a1500":"#ffffff",g.map(function(o){return o.w}).join(" "),_on,S.hc);if(j===selC&&!selAll){var xa=P(g[0].s),xb=P(g[g.length-1].e)-1.5;if(xb-xa>44){KX.fillStyle="#ffe14a";rrC(KX,xa,L1,8,LH,4);KX.fill();rrC(KX,xb-8,L1,8,LH,4);KX.fill()}}})}
if(S.titles.length){S.titles.forEach(function(T,j){blk(T.s,T.s+(T.d||3),L2,"#8b5cf6","#ffffff",T.text,j===selT,S.ht)})}
if(!wd.length&&!S.titles.length){/* faixa vazia: dica pontilhada em vez de um bloco morto */KX.save();KX.strokeStyle="rgba(255,255,255,.16)";KX.lineWidth=1.5;KX.setLineDash([5,5]);rrC(KX,GW+10,L1,w-GW-20,LH,8);KX.stroke();KX.setLineDash([]);KX.font="500 13px Inter,sans-serif";KX.textAlign="center";KX.textBaseline="middle";KX.fillStyle=CCv["--mu"]||"#9b9b96";KX.fillText("Toque em Legendas ou Texto para adicionar",(GW+w)/2,L1+LH/2+1);KX.restore()}
var sfc=CCv["--sf"]||"#1a1a1a";KX.fillStyle=sfc;KX.fillRect(0,0,GW,h);KX.fillStyle="rgba(255,255,255,.08)";KX.fillRect(GW-1,0,1,h);tcSync();
KX.fillStyle="#fff";KX.fillRect(w/2-1,0,2,h)}
$("fab").onclick=function(){openTab("ai")};
$("cx1").onclick=function(){$("tsp").click()};$("cx2").onclick=function(){$("tdl").click();sel=-1};$("cx3").onclick=function(){sel=-1;selT=-1;sync()};$("cx4").onclick=function(){openTab("cp");var b=document.querySelector("#csub [data-u=s]");if(b)b.click()};$("cx5").onclick=function(){openTab("cp");var g=$("gl");if(g&&g.scrollIntoView)g.scrollIntoView({block:"start"})};
if(V.requestVideoFrameCallback){var vf=function(n,m){FM=m.mediaTime;FMt=performance.now();V.requestVideoFrameCallback(vf)};V.requestVideoFrameCallback(vf)}
/* Correção 2026-12-15: parado após seek, redesenha quando o quadro chega
   (antes a prévia ficava preta até tocar de novo). */
;["seeked","loadeddata","canplay"].forEach(function(ev){V.addEventListener(ev,function(){if(!exp&&!playing){t=V.currentTime||0;draw()}})});
(function(){var pg=$("pg"),pb=$("pgb"),gp=$("gp");function up(){var on=!pg.hidden&&($("gen").disabled||GENm);gp.hidden=!on;if(on)$("gpt").textContent=WCAN?"Cancelando…":"Gerando legendas… "+Math.round(parseFloat(pb.style.width)||0)+"%"}
new MutationObserver(up).observe(pg,{attributes:true,attributeFilter:["hidden"]});new MutationObserver(up).observe(pb,{attributes:true,attributeFilter:["style"]});
$("gpx").onclick=function(){WCAN=true;up();if(GENm){pause();finishGen()}}})();var JV=null,jOn=false,jI=-1;
function JX(){if(JV){try{JV.pause()}catch(e){window.cutaiErr&&cutaiErr(e)}}if(jOn){jOn=false;jI=-1;V.muted=!!S.mu}}
function JC(i,c){if(exp)return;var J=Math.min(+S.jc||0,.066);if(!J||GENm||i<0||!playing){if(jOn)JX();return}
var g=S.segs[i],nx=S.segs[i+1];if(!nx||g.hold||Math.abs(nx.a-g.b)<.05){if(jOn)JX();return}
var rem=g.b-c;
if(jOn){if(i!==jI||rem>J+.1)JX();return}
if(rem>.05&&rem<=J){try{if(!GN||!AC||!VG)return;var u=V.currentSrc||V.src;if(!JV){JV=document.createElement("video");JV.playsInline=true;JV.preload="auto";JV.dataset.u="";var js=AC.createMediaElementSource(JV);js.connect(VG)}
if(JV.dataset.u!==u){JV.src=u;JV.dataset.u=u}
JV.currentTime=nx.a;var pr=JV.play();if(pr&&pr.catch)pr.catch(function(){JX()});V.muted=true;jOn=true;jI=i}catch(e){jOn=false}}}
function JE(a){if(jOn&&JV){var x=JV.currentTime;JX();if(x>=a&&x<a+1)return x}return a}
var LATK="cutai.lat",LATM=null,LATneed=false,LAC=null;
try{var _lo=JSON.parse(localStorage.getItem(LATK)||"null");if(_lo&&typeof _lo.ms==="number")LATM=_lo}catch(e){window.cutaiErr&&cutaiErr(e)}
function latAC(){if(AC)return AC;if(!LAC){try{LAC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){window.cutaiErr&&cutaiErr(e)}}return LAC}
function AL(){if(LATM&&!LATneed)return Math.min(.6,Math.max(0,LATM.ms/1000));var a=latAC();return Math.min(.6,a?(a.outputLatency||0)+(a.baseLatency||0):0)}
function LAT(){if(exp||!playing)return 0;if(!GN||!AC)return LATM&&!LATneed?AL():0;return Math.min(.5,Math.max(AL(),.08))}
function latExtra(){return LATM&&!LATneed&&playing&&!exp?Math.max(0,AL()-.06):0}
try{navigator.mediaDevices&&navigator.mediaDevices.addEventListener("devicechange",function(){if(LATM&&!LATneed){LATneed=true;toast("A saída de áudio mudou. Se o som atrasar, refaça o ajuste em Mais > Latência do áudio.")}})}catch(e){window.cutaiErr&&cutaiErr(e)}
var XW=null; /* Fase 10 (cortes): espera na emenda — {a: início do próximo trecho, t0: quando começou} */
/* Fase 13b (bateria): parado e sem toque por 0,7 s, o laço principal roda a cada 250 ms em vez de 60×/s (a timeline, o preview e a onda não mudam) */
var ACT=performance.now(),IDL=0;["pointerdown","pointermove","pointerup","touchstart","touchmove","keydown","input","change","click","wheel","scroll"].forEach(function(n){addEventListener(n,function(){ACT=performance.now()},{capture:true,passive:true})});
function loop(){var _w=performance.now();if(!playing&&!exp&&!GENm&&!V.seeking&&_w-ACT>700&&_w-IDL<250){requestAnimationFrame(loop);return}IDL=_w;if(sel!==CPi){CPi=sel;cpSync()}var _sl=sel>=0;if(_sl!==SLC){SLC=_sl;$("app").classList.toggle("sel",_sl)}if(playing&&S.segs.length){var c=V.currentTime,i=segAt(c);wdTick(c);JC(i,c);xfPrep(i,c);if(i<0){var n=S.segs.filter(function(g){return g.a>c})[0];if(n){if(!exp&&XW&&XW.a===n.a&&performance.now()-XW.t0<200&&c<n.a-.05){if(VB&&!VB.seeking&&VB.currentTime>=n.a-.02&&!VB.paused){VB._hold=1;try{VB.pause()}catch(e){window.cutaiErr&&cutaiErr(e)}}}else{XW=null;V.currentTime=n.a}}else endPlay()}else if(cpA(S.segs[i]),c>=S.segs[i].b-(S.segs[i].hold?.08:.03)){if(cpH(i)){}else if(S.segs[i+1]){var _nx=S.segs[i+1];var _sw=_nx.a-S.segs[i].b>.04&&xfSwap(_nx);if(_sw)XW=null;else if(_nx.a-S.segs[i].b>.04){if(!XW||XW.a!==_nx.a)XW={a:_nx.a,t0:performance.now()};if(!exp&&performance.now()-XW.t0<200&&c<_nx.a-.05){}else{XW=null;xfJump(_nx);V.currentTime=JE(_nx.a)}}else V.currentTime=JE(_nx.a)}else endPlay()}}
t=playing&&FM>=0&&performance.now()-FMt<120&&Math.abs(FM-V.currentTime)<.15?FM:(V.currentTime||0);
var _n=performance.now();
/* Correção 2026-12-15: parado, não redesenha a prévia a cada quadro
   (rolar a folha ficava pesado); exportando, só desenha/entrega quadro no
   ritmo do fps alvo e não mexe em timeline/DOM. */
if(exp){
  if(_n-expLastFrame>=1000/expFps-2){draw();if(expTrack&&expTrack.requestFrame){expTrack.requestFrame();expFrames++}expLastFrame=_n}
  if(_n-LT>250){LT=_n;$("xb").style.width=Math.min(100,et(t)/Math.max(.1,tot())*100)+"%";var _xt=$("xt");if(_xt)_xt.textContent=fmt(et(t))+" / "+fmt(tot())}
}else{
  if(playing||GENm||V.seeking||t!==loop._lt||_n-ACT<120){draw();loop._lt=t}
  if(!playing||_n-LT>(CP?66:45)){LT=_n;tld()}
  if(hasV){var _s="<b>"+fmt(et(t))+"</b> / "+fmt(tot());if(_s!==TMS){TMS=_s;$("tm").innerHTML=_s}}
  if(GENm&&!PGLOCK){$("pg").hidden=false;$("pgb").style.width=Math.min(100,et(t)/Math.max(.1,tot())*100)+"%"}
}
requestAnimationFrame(loop)}
function endPlay(){pause();if(exp){exp.stop()}if(GENm)finishGen()}
var WL=null,EXPp=false;
async function wlGet(){try{if(navigator.wakeLock)WL=await navigator.wakeLock.request("screen")}catch(e){window.cutaiErr&&cutaiErr(e)}if(TM)window.__wl=(window.__wl||0)+1}
function wlRel(){try{WL&&WL.release()}catch(e){window.cutaiErr&&cutaiErr(e)}WL=null;if(TM)window.__wlr=(window.__wlr||0)+1}
/* Fase 11 (defeito 6): antes o pause só acontecia durante a exportação (if(!exp)return) —
   sair do app deixava o vídeo tocando e o CutAI aparecia na Central de Controle como
   reprodutor de áudio. Agora pausa sempre que a página some, e nunca retoma sozinho. */
document.addEventListener("visibilitychange",function(){if(document.hidden){try{exp&&exp.pause()}catch(e){window.cutaiErr&&cutaiErr(e)}pause();if(exp)EXPp=true}else if(EXPp){EXPp=false;wlGet();try{exp.resume()}catch(e){window.cutaiErr&&cutaiErr(e)}play();toast("Exportação retomada.")}});
document.addEventListener("pagehide",function(){try{exp&&exp.pause()}catch(e){window.cutaiErr&&cutaiErr(e)}pause();});
function xName(){var v=($("xnm")&&$("xnm").value||S.name||"").trim().replace(/[\\/:*?"<>|]+/g,"-").slice(0,60);return v||"cutai-edicao"}
function xDone(b,nm,poster){var u=URL.createObjectURL(b),v=$("xvp");if(poster)v.poster=poster;v.src=u;$("xin").textContent=nm+" · "+(b.size/1e6).toFixed(1)+" MB"+(window.__expInfo?" · "+window.__expInfo:"");var f=new File([b],nm,{type:b.type}),can=!!(navigator.canShare&&navigator.canShare({files:[f]}));$("xsh").hidden=!can;
/* Correção 2026-12-15: miniatura real (poster do canvas) + primeiro quadro
   apresentado — antes a prévia do modal ficava preta no Safari. */
v.onloadedmetadata=function(){try{v.currentTime=Math.min(.05,(v.duration||1)/2)}catch(e){window.cutaiErr&&cutaiErr(e)}};
v.onseeked=function(){v.onseeked=null};
$("xsv").onclick=function(){(window.claude&&claude.use?claude.use("downloads"):Promise.resolve(null)).then(function(d){if(!d){var al=document.createElement("a");al.href=u;al.download=nm;al.click();toast("Vídeo salvo.");vfy(b);return}return d.save({filename:nm,data:b}).then(function(){toast("Vídeo salvo.");vfy(b)})}).catch(function(e){toast(e&&e.code==="declined"?"Download cancelado.":"Não foi possível salvar o vídeo.")})};
$("xsh").onclick=function(){navigator.share({files:[f],title:nm}).catch(function(){})};
$("xcl").onclick=function(){$("xok").close();setTimeout(function(){try{URL.revokeObjectURL(u)}catch(e){window.cutaiErr&&cutaiErr(e)}},1000)};
$("xok").showModal();window.__xlast={nm:nm,size:b.size}}
var expTrack=null,expFps=30,expLastFrame=0,expFrames=0,expAudioSrc=null;
function expPoster(){try{var o=document.createElement("canvas");o.width=270;o.height=Math.round(270*C.height/Math.max(1,C.width));o.getContext("2d").drawImage(C,0,0,o.width,o.height);return o.toDataURL("image/jpeg",.82)}catch(e){return null}}
/* Mantém áudio e imagem juntos na gravação: se o vídeo trava ou salta num corte,
   o áudio e o gravador esperam; se o vídeo dispara na frente, ele espera. */
function expSync(rc,off,t0){var held=false,vhold=false;var iv=setInterval(function(){
  if(exp!==rc){clearInterval(iv);if(AC.state==="suspended")AC.resume();return}
  var drift=et(V.currentTime)-(off+Math.max(0,AC.currentTime-t0)),stall=V.seeking||V.readyState<3;
  if(!held&&!vhold&&(stall||drift<-.07)){held=true;try{rc.pause()}catch(e){window.cutaiErr&&cutaiErr(e)}AC.suspend()}
  else if(held&&!stall){held=false;AC.resume();try{rc.resume()}catch(e){window.cutaiErr&&cutaiErr(e)}if(drift<-.07){V.pause();V.currentTime=OPx(off+AC.currentTime-t0);V.play()}}
  else if(!held&&!vhold&&drift>.07){vhold=true;V.pause();setTimeout(function(){vhold=false;if(exp===rc)V.play()},Math.min(400,drift*1000))}
},30)}
/* tempo de saída -> tempo no vídeo original */
function OPx(o){var p=0;for(var i=0;i<S.segs.length;i++){var g=S.segs[i],sp=g.sp||1,d=(g.b-g.a)/sp;if(o<p+d)return g.a+(o-p)*sp;p+=d+(g.hold||0)}return S.segs[S.segs.length-1].b}
async function exportQ(au,fps,k,poster){
if(!window.Mp4Muxer)await new Promise(function(r,j){var s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/mp4-muxer@5.2.1/build/mp4-muxer.min.js";s.onload=r;s.onerror=j;document.head.appendChild(s)});
var w=Math.round(W0*k/2)*2,h=Math.round(H0*k/2)*2;
var vc={codec:w*h>2100000?"avc1.640033":"avc1.640028",width:w,height:h,bitrate:Math.round(BR()),framerate:fps};
var ac={codec:"mp4a.40.2",sampleRate:au?au.sampleRate:44100,numberOfChannels:au?au.numberOfChannels:2,bitrate:192000};
if(!(await VideoEncoder.isConfigSupported(vc)).supported||(au&&!(await AudioEncoder.isConfigSupported(ac)).supported))return false;
var opt={target:new Mp4Muxer.ArrayBufferTarget(),video:{codec:"avc",width:w,height:h},fastStart:"in-memory",firstTimestampBehavior:"offset"};
if(au)opt.audio={codec:"aac",sampleRate:ac.sampleRate,numberOfChannels:ac.numberOfChannels};
var mx=new Mp4Muxer.Muxer(opt),err=null,fail=function(e){err=e};
var ve=new VideoEncoder({output:function(c,m){mx.addVideoChunk(c,m)},error:fail});ve.configure(vc);
if(au){var ae=new AudioEncoder({output:function(c,m){mx.addAudioChunk(c,m)},error:fail});ae.configure(ac);
for(var p=0;p<au.length;p+=4096){var n=Math.min(4096,au.length-p),d=new Float32Array(n*au.numberOfChannels);for(var c=0;c<au.numberOfChannels;c++)d.set(au.getChannelData(c).subarray(p,p+n),c*n);
var ad=new AudioData({format:"f32-planar",sampleRate:au.sampleRate,numberOfFrames:n,numberOfChannels:au.numberOfChannels,timestamp:Math.round(p/au.sampleRate*1e6),data:d});ae.encode(ad);ad.close()}
await ae.flush()}
exp={stop:function(){this.cancel=true},pause:function(){},resume:function(){}};var me=exp;EK=k;C.width=w;C.height=h;$("xo").hidden=false;V.pause();V.onseeked=null;
var N=Math.ceil(tot()*fps);
for(var i=0;i<N;i++){
if(me.cancel||err)break;V.pause();playing=false;
var q=OPx(i/fps);
if(Math.abs(V.currentTime-q)>.001)await new Promise(function(r){var f=function(){clearTimeout(to);V.removeEventListener("seeked",f);r()},to=setTimeout(f,2000);V.addEventListener("seeked",f);V.currentTime=q});
t=q;draw();var fr=new VideoFrame(C,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)});ve.encode(fr,{keyFrame:i%(fps*2)===0});fr.close();
while(ve.encodeQueueSize>4)await new Promise(function(r){setTimeout(r,8)});
if(i%fps===0)toast("Exportando "+Math.round(i/N*100)+"% — mantenha a tela aberta");}
var cancel=!!me.cancel;
if(!err&&!cancel){await ve.flush();mx.finalize()}
ve.close();exp=null;$("xo").hidden=true;restoreC();try{wlRel()}catch(e){}
if(err)throw err;
if(!cancel)xDone(new Blob([mx.target.buffer],{type:"video/mp4"}),xName()+".mp4",poster);
return true}
async function exportV(){if(!hasV)return toast("Adicione um vídeo primeiro.");if(!window.MediaRecorder||!C.captureStream)return toast("Este navegador não exporta vídeo. Use Chrome, Edge ou Safari atualizado.");pause();audio();await window.ensureFonts();
var resAlvo=+S.res||0;
if(resAlvo>=2160&&!bigOK(2160)){S.res=1440;toast("4K não coube na memória deste aparelho — exportando em 1440p.");sync()}
/* Correção 2026-12-15 (exportado travado ~20 fps no iPhone): medir o custo
   real de desenhar um quadro neste aparelho e escolher a maior resolução
   que sustenta o fps pedido. Fluido em 720p vale mais que travado em 1080p;
   a escolha é declarada no modal. Desktop mantém a resolução escolhida. */
var fpsAlvo=Math.min(60,Math.max(24,+S.fps||30)),ekAlvo=RK(),ek=ekAlvo,fps=fpsAlvo,benchMs=null;
var movel=window.matchMedia&&matchMedia("(pointer:coarse)").matches;
V.currentTime=S.segs[0].a;t=V.currentTime;
await new Promise(function(r){var d=false;V.onseeked=function(){if(!d){d=true;r()}};setTimeout(function(){if(!d){d=true;r()}},700)});
if(movel&&ekAlvo>1){
  var cands=[ekAlvo,720/Math.min(W0,H0),540/Math.min(W0,H0)].filter(function(x,i,a){return x<=ekAlvo+.001&&a.indexOf(x)===i});
  for(var ci=0;ci<cands.length;ci++){
    EK=cands[ci];C.width=Math.round(W0*EK);C.height=Math.round(H0*EK);
    var ts=[];for(var bi=0;bi<7;bi++){var b0=performance.now();draw();ts.push(performance.now()-b0)}
    ts.sort(function(a,b){return a-b});benchMs=ts[3];
    ek=cands[ci];
    if(benchMs<700/fpsAlvo)break;
    if(ci===cands.length-1)fps=Math.min(fpsAlvo,24);
  }
}
EK=ek;C.width=Math.round(W0*EK);C.height=Math.round(H0*EK);draw();
var poster=expPoster();
/* Áudio renderizado offline (cortes, micro-fades, normalização, ducking e
   música já emendados) em vez do áudio ao vivo do elemento: era ele que
   chegava ~1 s atrasado e com buracos nas emendas no arquivo do dono. */
var audioBuf=null;
if(!S.mu&&FILE){try{audioBuf=await aRender()}catch(e){audioBuf=null}}
if(window.VideoEncoder&&window.AudioEncoder){try{if(await exportQ(audioBuf,fpsAlvo,ekAlvo,poster))return}catch(e){window.cutaiErr&&cutaiErr(e);exp=null;EK=ek;C.width=Math.round(W0*EK);C.height=Math.round(H0*EK);toast("Usando exportação em tempo real neste aparelho.")}}
var st=C.captureStream(0);
expTrack=st.getVideoTracks()[0]||null;expFps=fps;expFrames=0;expLastFrame=0;
var xd=null;
if(audioBuf&&AC){xd=AC.createMediaStreamDestination();xd.stream.getAudioTracks().forEach(function(a){st.addTrack(a)})}
else if(DST&&!S.mu)DST.stream.getAudioTracks().forEach(function(a){st.addTrack(a)});
var mt=["video/mp4;codecs=avc1","video/mp4;codecs=hvc1","video/mp4;codecs=hev1","video/mp4","video/webm;codecs=vp9,opus","video/webm"].filter(function(m){return MediaRecorder.isTypeSupported(m)})[0]||"",ch=[],rc,_expT0=performance.now();
var br=Math.round(BR()*Math.min(1,ek/Math.max(1,ekAlvo)));
try{rc=new MediaRecorder(st,mt?{mimeType:mt,videoBitsPerSecond:br,audioBitsPerSecond:192000}:{videoBitsPerSecond:br,audioBitsPerSecond:192000})}catch(e){if(resAlvo>=2160){S.res=1440;sync();return exportV()}restoreC();return toast("Não foi possível iniciar a exportação nesta resolução. Tente uma menor.")}
window.__exp4k={inicio:_expT0,w:C.width,h:C.height,mime:mt||"(padrão)",bitrate:br,res:+S.res||0,fps:fps,benchMs:benchMs,audioRenderizado:!!audioBuf};
window.__expInfo=C.width+"×"+C.height+" · "+fps+" fps"+(ek<ekAlvo-.001?" (resolução ajustada para sair fluido neste aparelho)":"");
rc.ondataavailable=function(e){if(e.data.size)ch.push(e.data)};
rc.onerror=function(){restoreC();expTrack=null;toast("A exportação falhou. Tente uma resolução ou qualidade menor.")};
rc.onstop=function(){var poster2=expPoster()||poster;restoreC();exp=null;expTrack=null;wlRel();$("xo").hidden=true;freshVideo();if(VG)VG.gain.value=1;if(GN)GN.gain.value=1;if(expAudioSrc){try{expAudioSrc.stop()}catch(e){window.cutaiErr&&cutaiErr(e)}expAudioSrc=null}if(rc.cancel)return;var ty=rc.mimeType||"video/webm",b=new Blob(ch,{type:ty}),nm=xName()+".".concat("")+(ty.indexOf("mp4")>-1?"mp4":"webm");if(window.__exp4k){window.__exp4k.duracao_s=Math.round((performance.now()-window.__exp4k.inicio)/100)/10;window.__exp4k.bytes=b.size;window.__exp4k.mimeFinal=ty;window.__exp4k.frames=expFrames} xDone(b,nm,poster2)};
/* silencia o áudio ao vivo do elemento (o arquivo leva o renderizado) */
if(VG)VG.gain.value=0;if(GN)GN.gain.value=0;
exp=rc;wlGet();$("xo").hidden=false;
var _rs=false;
function _rstart(){
  if(_rs)return;_rs=true;
  try{rc.start(250)}catch(e){window.cutaiErr&&cutaiErr(e)}
  if(expTrack&&expTrack.requestFrame){draw();expTrack.requestFrame();expFrames++;expLastFrame=performance.now()}
  if(audioBuf&&xd&&AC){
    try{if(AC.state==="suspended")AC.resume()}catch(e){window.cutaiErr&&cutaiErr(e)}
    expAudioSrc=AC.createBufferSource();expAudioSrc.buffer=audioBuf;expAudioSrc.connect(xd);
    var off=Math.min(et(V.currentTime),Math.max(0,audioBuf.duration-.1)),t0=AC.currentTime+.02;expAudioSrc.start(t0,off);
    expSync(rc,off,t0);
  }
}
if(V.requestVideoFrameCallback){var _vf=function(){if(!_rs)_rstart()};V.requestVideoFrameCallback(_vf)}
V.addEventListener("playing",_rstart,{once:true});setTimeout(_rstart,900);play()}
/* interface */
function sync(){document.querySelectorAll("[data-s]").forEach(function(b){b.setAttribute("aria-pressed",String(S[b.dataset.s]===b.dataset.v))});
document.querySelectorAll("[data-k]").forEach(function(e){var k=e.dataset.k;if(e.type==="checkbox")e.checked=!!S[k];else if(e!==document.activeElement){e.value=S[k]}var o=e.nextElementSibling;if(o&&o.tagName==="OUTPUT")o.textContent=k==="vz"?Math.round((+e.value||1)*100)+"%":k==="vx"?Math.round((+e.value||0)*3)+" px":k==="vy"?Math.round((+e.value||0)*5)+" px":e.value});
document.querySelectorAll("[data-c]").forEach(function(b){b.setAttribute("aria-pressed",String(S[b.dataset.c]===b.dataset.v))});V.playbackRate=+S.spd||1;$("un").disabled=hi<1;$("re").disabled=hi>=H.length-1;$("pp").innerHTML='<svg class="i"><use href="#i-'+(playing?"pause":"play")+'"/></svg>';
$("tsel").setAttribute("aria-pressed",String(tool==="sel"));$("trz").setAttribute("aria-pressed",String(tool==="raz"));
$("s1").textContent=hasV?fmt(dur):"–";$("s2").textContent=hasV?fmt(tot()):"–";$("s3").textContent=hasV?f1(Math.max(0,dur-tot()))+" s":"–";
var l=$("tll");l.innerHTML="";if(!S.titles.length){l.innerHTML='<div class="tli"><span style="color:var(--mu)">Nenhum título ainda.</span></div>'}S.titles.forEach(function(T,i){var d=document.createElement("div");d.className="tli";d.innerHTML="<span></span><button class=\"ib\" aria-label=\"Remover título\"><svg class=\"i\"><use href=\"#i-x\"/></svg></button>";d.firstChild.textContent=fmt(T.s)+"  "+T.text;d.firstChild.style.cursor="pointer";if(i===selT)d.style.background="rgba(129,86,161,.2)";d.firstChild.onclick=function(){selT=i;sync()};d.lastChild.onclick=function(){S.titles.splice(i,1);selT=-1;commit()};l.appendChild(d)});var TT=S.titles[selT];$("te").hidden=!TT;if(TT)document.querySelectorAll("[data-tk]").forEach(function(e){e.value=TT[e.dataset.tk]||({sz:34,d:3,y:.3})[e.dataset.tk]})}
document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("#mai"))setTab("ai")});
function setTab(n){tab=n;window.CutAIEd={tab:function(){return tab},set:function(x){setTab(x)},open:function(x){openTab(x)}};setTimeout(function(){window.CutAIRt&&window.CutAIRt()},0);$("pn").dataset.t=n;document.querySelectorAll("#nv button").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.tab===n&&!b.dataset.sub||(n==="ai"&&b.dataset.tab==="pj")))});document.querySelectorAll(".pa").forEach(function(p){p.classList.toggle("on",p.dataset.p===n)});var _b=document.querySelector('#nv [data-tab="'+n+'"]:not([data-sub])')||document.querySelector('#nv [data-tab="'+n+'"]');$("sht").textContent=_b?_b.textContent:""; /* Fase 12: prefere o botão sem data-sub */if(n==="an")setTimeout(function(){sync()},0)}
function addT(tx){tx=tx.trim().slice(0,40);if(!tx)return false;S.titles.push({text:tx,s:Math.max(0,t)});selT=S.titles.length-1;return true}
function msg(x,w){var d=document.createElement("div");d.className="b "+w;d.textContent=x;$("cm").appendChild(d);$("cm").scrollTop=1e5;return d}
function ask(q,qq){if(!qq)msg(q,"u");var n=q.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,""),done=[],snap=JSON.stringify(S);
if(/desfaz|desfazer/.test(n)){go(-1);return msg("Desfeito.","a")}
if(!hasV&&/silenc|pausa|melhor|divid|corta aqui|restaur/.test(n))return msg("Adicione um vídeo primeiro. Toque em “Escolher vídeo”.","a");
if(hasV&&!RMS&&/silenc|pausa|corte limpo|erro|melhor/.test(n)&&!/restaur/.test(n)){PQ=q;msg("Preciso ouvir o vídeo antes. Analisando a fala agora…","a");live();return}
if(/silenc|pausa|corte limpo|erro/.test(n)){var Lc=detectCuts();if(Lc&&Lc.length){crOpen(Lc);done.push("Achei "+Lc.length+(Lc.length===1?" trecho":" trechos")+" para cortar. Revise e confirme na folha que abriu.")}else if(Lc){done.push("Nada a cortar: a fala já está limpa.")}else{var r=trim();done.push(r<0?"Não consegui cortar: o áudio não foi analisado.":"Removi os silêncios das bordas: "+f1(Math.max(0,r))+" s a menos.")}}
if(/melhor/.test(n)){var m=n.match(/(\d+)/),b=best(m?+m[1]:60);done.push(b<0?"Não consegui achar os melhores momentos: o áudio não foi analisado.":b===0?"O vídeo já é mais curto que isso.":"Deixei só os melhores "+f1(b)+" s.")}
if(/restaur|original|volta/.test(n)){restore();done.push("Vídeo completo restaurado.")}
if(/divid|corta aqui/.test(n)){var i=segAt(t);if(i>=0&&t-S.segs[i].a>.1&&S.segs[i].b-t>.1){S.segs.splice(i,1,{a:S.segs[i].a,b:t},{a:t,b:S.segs[i].b});done.push("Dividi no cursor.")}}
if(/dinamic/.test(n)){S.leg.preset="dinamica-classica";delete S.leg.perUser;var _pd=(window.CutAILeg&&CutAILeg.presetById("dinamica-classica"));if(_pd&&_pd.per)S.leg.per=_pd.per;done.push("Estilo Dinâmica aplicado.")}var cs={contorno:"contorno",basico:"contorno",marcador:"marcador",karaoke:"karaoke",empilhad:"empilhado",neon:"neon",vidro:"vidro",jornal:"jornal",pop:"amarelo-viral",cinema:"amarelo-cinema",ouro:"cinema-dourado",vogue:"vogue",romantico:"script-romantico",manchete:"manchete"};Object.keys(cs).forEach(function(k){if(n.indexOf(k)>-1){S.leg.preset=cs[k];done.push("Estilo "+(k==="pop"?"Pop":k)+" aplicado.")}});
if(/sem animac/.test(n)){S.leg.ov.global=S.leg.ov.global||{};S.leg.ov.global.base=S.leg.ov.global.base||{};S.leg.ov.global.hero=S.leg.ov.global.hero||{};S.leg.ov.global.base.an="none";S.leg.ov.global.hero.an="none";done.push("Animação removida.")}
if(/zoom/.test(n)){S.zoom=!/tira|sem|desativ|remov/.test(n);done.push("Zoom automático "+(S.zoom?"ligado":"desligado")+".")}
if(/maiuscul/.test(n)){var _up=!/sem|minuscul/.test(n);S.leg.ov.global=S.leg.ov.global||{};S.leg.ov.global.base=S.leg.ov.global.base||{};S.leg.ov.global.base.tt=_up?"u":"n";done.push("Maiúsculas "+(_up?"ligadas":"desligadas")+".")}
if(/modelo|estilo/.test(n)){var _all=(window.CutAILeg&&CutAILeg.presets)||[];var tm=_all.filter(function(P){return n.indexOf((P.nome||P.id).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,""))>-1})[0];if(tm){S.leg.preset=tm.id;delete S.leg.perUser;if(tm.per)S.leg.per=tm.per;done.push("Estilo "+(tm.nome||tm.id)+" aplicado.")}}
if(/legenda|posic/.test(n)){if(/topo|alto/.test(n)){S.leg.pos.cy=.24;S.leg.pos.cx=.5;done.push("Legenda no alto.")}else if(/centro|meio/.test(n)){S.leg.pos.cy=.5;S.leg.pos.cx=.5;done.push("Legenda no centro.")}else if(/base|baixo/.test(n)){S.leg.pos.cy=.65;S.leg.pos.cx=.5;done.push("Legenda na base.")}}
var tm=q.match(/(?:t[ií]tulo|texto)\s*[:\-]\s*(.+)$/i);if(tm&&addT(tm[1]))done.push("Título adicionado em "+fmt(t)+".");
if(!done.length){aiAsk(q);return}

wc=null;commit();msg(done.join("\n")+(!words().length&&/karaok|neon|legenda|marcador|vidro|jornal|pop/.test(n)?"\nAinda não há texto: toque em “Gerar legenda” na aba Legendas.":""),"a");flash()}
/* IA real (Claude) */
var PROMPT=`Você é a IA de edição do CutAI, editor de vídeo vertical. Responda em português do Brasil, só JSON: {"reply":"até 3 frases","ops":[...]}. Ops permitidos: {"op":"trim"}, {"op":"best","seconds":15-120}, {"op":"restore"}, {"op":"split"}, {"op":"preset","value":"branco-1|branco-destaque|fernando-luz|dynamic-bold|minimal-bold|smart-type|editorial-amarelo|mint-pop|amarelo-glow|essential-italico|laranja-serifa|dinamica-classica|contorno|marcador|karaoke|empilhado|simples|acento-serifado|caixa-vermelha|vidro|neon|jornal|amarelo-cinema|creme-cinema|bicolor-cinema|mini-amarelo|essential-tight|vazio-glow|titulos-virais|fantasma|numero-serifa|serifa-creme|numero-laranja|legenda-limpa|pilula-deslizante|amarelo-viral|bebas-vermelho|barra-noticia|script-romantico|ouro-italico|vogue|manchete|impacto|divertido|cinema-dourado"}, {"op":"pos","value":"top|center|bottom"}, {"op":"per","value":1-4}, {"op":"size","value":6-16}, {"op":"up","value":true|false}, {"op":"zoom","value":true|false}, {"op":"speed","value":"0.5|1|1.5|2"}, {"op":"title","text":"até 40 caracteres"}, {"op":"script","text":"roteiro da legenda"}. Você não ouve o vídeo: só use o roteiro que o usuário colou ou ditou. Nunca diga que fez algo que não esteja em ops. Se faltar informação, pergunte em reply e deixe ops vazio.`;
function applyOp(o){var v=o.value;switch(o.op){
case"trim":{if(!RMS)return"Preciso analisar o áudio antes: use Analisar áudio, na aba Cortes.";var r=trim();return"Pausas removidas: "+f1(Math.max(0,r))+" s a menos."}
case"best":{var b=best(+o.seconds||60);return b<0?"Preciso analisar o áudio antes.":b===0?"O vídeo já é mais curto que isso.":"Deixei só os melhores "+f1(b)+" s."}
case"restore":restore();return"Vídeo completo restaurado.";
case"split":{var i=segAt(t);if(i<0||t-S.segs[i].a<.1||S.segs[i].b-t<.1)return null;S.segs.splice(i,1,{a:S.segs[i].a,b:t},{a:t,b:S.segs[i].b});return"Dividi no cursor."}
case"preset":{var _P=(window.CutAILeg&&CutAILeg.presetById(v));if(!_P)return null;S.leg.preset=_P.id;delete S.leg.perUser;if(_P.per)S.leg.per=_P.per;return"Estilo "+(_P.nome||_P.id)+" aplicado."}
case"an":{if(["none","rise","pop","fade","blur"].indexOf(v)>-1){S.leg.ov.global=S.leg.ov.global||{};S.leg.ov.global.base=S.leg.ov.global.base||{};S.leg.ov.global.hero=S.leg.ov.global.hero||{};S.leg.ov.global.base.an=v;S.leg.ov.global.hero.an=v;return"Animação aplicada."}return null}
case"tpl":return null;
case"pos":if(["top","center","bottom"].indexOf(v)>-1){S.leg.pos.cy=v==="top"?.24:v==="center"?.5:.65;S.leg.pos.cx=.5;return"Posição da legenda ajustada."}return null;
case"per":if(v>=1&&v<=4){S.leg.per=Math.round(v);return"Palavras por tela: "+S.leg.per+"."}return null;
case"size":if(v>=6&&v<=16){S.leg.B=Math.round(v)/100;return"Tamanho da legenda: "+Math.round(v)+"%."}return null;
case"up":S.leg.ov.global=S.leg.ov.global||{};S.leg.ov.global.base=S.leg.ov.global.base||{};S.leg.ov.global.base.tt=v?"u":"n";return"Maiúsculas "+(v?"ligadas":"desligadas")+".";
case"zoom":S.zoom=!!v;return"Zoom "+(S.zoom?"ligado":"desligado")+".";
case"speed":if(["0.5","1","1.5","2"].indexOf(String(v))>-1){S.spd=String(v);return"Velocidade "+S.spd+"x."}return null;
case"title":if(typeof o.text==="string"&&addT(o.text))return"Título adicionado em "+fmt(t)+".";return null;
case"script":if(typeof o.text==="string"&&o.text.trim()){S.script=o.text.trim().slice(0,3000);wc=null;return"Roteiro da legenda atualizado."}return null}
return null}
async function aiAsk(q){var sm=null;try{sm=window.claude&&await claude.use("sample")}catch(e){window.cutaiErr&&cutaiErr(e)}
if(!sm)return msg("Ainda não entendi esse pedido. Posso tirar silêncios, deixar só os melhores N segundos, dividir no cursor, trocar estilo e identidade da legenda, ligar o zoom e adicionar “título: texto”.","a");
var th=document.createElement("div");th.className="b a";th.textContent="Pensando…";$("cm").appendChild(th);$("cm").scrollTop=1e5;
try{var ctx={duracaoOriginal:dur,duracaoFinal:tot(),trechos:S.segs.length,audioAnalisado:!!RMS,cursor:t,legenda:{estilo:S.leg.preset,identidade:"premium",posicao:Math.round(S.leg.pos.cy*100)+"",palavrasPorTela:S.leg.per,tamanho:Math.round(S.leg.B*100),maiusculas:!!(S.leg.ov.global.base&&S.leg.ov.global.base.tt==="u")},zoom:S.zoom,velocidade:S.spd,roteiro:S.script.slice(0,1500),titulos:S.titles},o=await sm.json([{role:"user",content:PROMPT+"\nESTADO: "+JSON.stringify(ctx)+"\nPEDIDO: "+q}],{cache:false,modelTier:"quick"}),ns=[];o=o||{};
(Array.isArray(o.ops)?o.ops:[]).slice(0,8).forEach(function(p){var n=applyOp(p||{});if(n)ns.push(n)});if(ns.length){wc=null;commit();flash()}
th.remove();msg(((typeof o.reply==="string"?o.reply:"")+(ns.length?"\n"+ns.join("\n"):"")).trim()||"Pronto.","a")}
catch(e){th.remove();msg(e&&e.code==="not_granted"?"Permita o uso da IA para eu entender pedidos livres.":"A IA não respondeu agora. Tente de novo ou use um comando direto, como “tira os silêncios”.","a")}}
/* ditado por voz */
var DC=null;if(window.claude&&claude.use)claude.use("dictation").then(function(d){if(!d)return;DC=d;$("mic").hidden=false;d.onFinal(function(x){if(GENm){chunk(x.text);return}var q=$("aq");q.value=(q.value+" "+x.text).trim()});d.onState(function(s){$("mic").setAttribute("aria-pressed",String(s.state==="listening"))})}).catch(function(){});
$("mic").onclick=function(){if(!DC)return;if($("mic").getAttribute("aria-pressed")==="true")DC.stop();else DC.start().catch(function(){toast("Não consegui abrir o microfone.")})};

var TH=[],RS=null,selT=-1,ed=null,ti=0,TS=[["Escolha seu vídeo","Toque em Escolher vídeo. A edição acontece no seu aparelho."],["Peça no chat ou use as abas","Abra IA, Cortes, Legendas, Animações ou Títulos. O painel sobe e o vídeo continua visível."],["Exporte quando terminar","Toque em Exportar. O vídeo é gravado com legendas e títulos."]];
function thumbs(){TH=[];SKT0=0;var v=document.createElement("video"),N=Math.min(40,Math.max(14,Math.ceil(dur/1.5))),i=0,fb=function(){if(!hasV||TH.length>=N&&TH.every(Boolean))return;try{var k=document.createElement("canvas");k.width=64;k.height=84;var q=k.getContext("2d"),sx=Math.max(64/C.width,84/C.height);q.drawImage(C,(64-C.width*sx)/2,(84-C.height*sx)/2,C.width*sx,C.height*sx);var last=null,j;for(j=0;j<N;j++){if(TH[j])last=TH[j];else TH[j]=last||k}for(j=N-1;j>=0;j--)if(!TH[j])TH[j]=k;TH.fromFallback=true}catch(e){window.cutaiErr&&cutaiErr(e)}};setTimeout(fb,8000);v.muted=true;v.playsInline=true;v.setAttribute("playsinline","");v.preload="auto";v.src=V.src;
var nx=function(){if(i>=N||!hasV)return;v.currentTime=Math.min(dur-.05,(i+.5)*dur/N)};
v.onseeked=function(){var c=document.createElement("canvas");c.width=64;c.height=84;var q=c.getContext("2d"),s=Math.max(64/v.videoWidth,84/v.videoHeight);q.drawImage(v,(64-v.videoWidth*s)/2,(84-v.videoHeight*s)/2,v.videoWidth*s,v.videoHeight*s);TH[i]=c;i++;nx()};v.onloadeddata=nx}
function idb(m,v){return new Promise(function(res){try{var r=indexedDB.open("cutai",1);r.onupgradeneeded=function(){r.result.createObjectStore("f")};r.onsuccess=function(){var d=r.result,tx=d.transaction("f",m==="g"?"readonly":"readwrite"),s=tx.objectStore("f"),q=m==="g"?s.get("v"):s.put(v,"v");q.onsuccess=function(){res(q.result)};q.onerror=tx.onabort=tx.onerror=function(){res(null)}};r.onerror=function(){res(null)}}catch(e){res(null)}})}
try{if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost"))navigator.serviceWorker.register("sw.js").catch(function(){})}catch(e){window.cutaiErr&&cutaiErr(e)}
window.addEventListener("offline",function(){toast("Sem internet. Dá para editar; só a legenda automática precisa de conexão.")});window.addEventListener("online",function(){toast("De volta à internet.")});
var CRASH=false;try{CRASH=localStorage.getItem("cutai.sessao")==="1";localStorage.setItem("cutai.sessao","1");window.addEventListener("pagehide",function(){try{localStorage.removeItem("cutai.sessao")}catch(e){window.cutaiErr&&cutaiErr(e)}})}catch(e){window.cutaiErr&&cutaiErr(e)}
try{var sv=JSON.parse(localStorage.getItem("cutai5")||"null");if(sv&&sv.segs&&sv.segs.length)idb("g").then(function(b){if(b){$("rsm").hidden=false;if(CRASH){$("rsm").textContent="Recuperamos seu projeto. Continuar";toast("Recuperamos seu projeto da última sessão.")}$("rsm").onclick=function(ev){ev.stopPropagation();RS=sv;$("fi").onchange({target:{files:[b],value:""}})}}})}catch(e){window.cutaiErr&&cutaiErr(e)}
function flash(){TL.classList.remove("fl");void TL.offsetWidth;TL.classList.add("fl");setTimeout(function(){var b=$("cm").lastChild;if(b&&b.classList.contains("a")&&!b.querySelector("button")){var u=document.createElement("button");u.type="button";u.className="ud";u.textContent="Desfazer";u.onclick=function(){go(-1);u.remove();toast("Desfeito.")};b.appendChild(u)}},0)}
function tour(){var o=$("tour");if(ti>=TS.length){o.hidden=true;try{localStorage.setItem("cutai_t","1")}catch(e){window.cutaiErr&&cutaiErr(e)}return}o.hidden=false;o.querySelector("b").textContent=TS[ti][0];o.querySelector("span").textContent=TS[ti][1];$("tn").textContent=ti===TS.length-1?"Começar":"Próximo"}
$("tn").onclick=function(){ti++;tour()};$("tks").onclick=function(){ti=9;tour()};try{}catch(e){window.cutaiErr&&cutaiErr(e)}
document.querySelectorAll("[data-tk]").forEach(function(e){e.addEventListener("input",function(){var T=S.titles[selT];if(T)T[e.dataset.tk]=+e.value});e.addEventListener("change",commit)});
document.querySelectorAll("[data-tc]").forEach(function(b){b.onclick=function(){var T=S.titles[selT];if(T){T.col=b.dataset.tc;commit()}}});
document.querySelectorAll("[data-c]").forEach(function(b){b.onclick=function(){S[b.dataset.c]=b.dataset.v;commit()}});
/* editor de legenda */
function ld(){try{if(window.ensureFonts)ensureFonts()}catch(e){window.cutaiErr&&cutaiErr(e)}[900,400].forEach(function(w){Object.keys(S.wf||{}).forEach(function(k){var f=S.wf[k].f;if(f)document.fonts.load(w+' 24px "'+f+'"').catch(function(){})})})}
document.querySelectorAll("select[data-k]").forEach(function(e){e.addEventListener("change",ld)});
function cols(){document.querySelectorAll("[data-cx]").forEach(function(i){var h=document.querySelector('[data-hx="'+i.dataset.cx+'"]'),v=S[i.dataset.cx]||"#000000";if(/^#[0-9a-f]{6}$/i.test(v))i.value=v;if(h!==document.activeElement)h.value=v})}
document.querySelectorAll("[data-cx]").forEach(function(i){i.addEventListener("input",function(){S[i.dataset.cx]=i.value;cols()});i.addEventListener("change",commit)});
document.querySelectorAll("[data-hx]").forEach(function(h){h.addEventListener("input",function(){var v=h.value.trim();if(v[0]!=="#")v="#"+v;if(/^#[0-9a-f]{6}$/i.test(v)){S[h.dataset.hx]=v;commit();cols()}})});
document.querySelectorAll('[data-s="pos"]').forEach(function(b){b.addEventListener("click",function(){S.leg.pos.cy={top:.24,center:.5,bottom:.65}[b.dataset.v];S.leg.pos.cx=.5;commit()})});
var _sy=sync;sync=function(){_sy();cols();ld()};sync();
/* legenda automática */
var GENm=false,gtw=[],glast=0;
function chunk(tx){var r=tx.trim().split(/\s+/).filter(Boolean);if(!r.length)return;var a=glast,b=Math.max(a+.3*r.length,V.currentTime-.4),wt=r.map(function(w){return w.length+2}),sm=wt.reduce(function(p,q){return p+q},0),c=a;r.forEach(function(w,i){var d=(b-a)*wt[i]/sm;gtw.push({w:w.replace(/[.,;:!?…]+$/,""),s:c,e:c+d});c+=d});glast=b}
function finishGen(){if(!GENm)return;GENm=false;$("pg").hidden=true;$("gen").textContent="Gerar";var done=function(){var gm=$("gm");if(gtw.length){S.tw=gtw;S.script=gtw.map(function(x){return x.w}).join(" ");S.twS=S.script;wc=null;commit();gm.textContent="";toast("Legenda gerada.")}else{gm.textContent="Não captei fala. Aumente o volume, tire o fone e tente de novo, ou cole o roteiro.";toast("Nenhuma fala captada.")}};DC.stop().then(done,done)}
var EK=1,FILE=null,WB=false;
function wav(f){var n=f.length,b=new ArrayBuffer(44+n*2),d=new DataView(b),w=function(o,t){for(var i=0;i<t.length;i++)d.setUint8(o+i,t.charCodeAt(i))};w(0,"RIFF");d.setUint32(4,36+n*2,true);w(8,"WAVEfmt ");d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,16000,true);d.setUint32(28,32000,true);d.setUint16(32,2,true);d.setUint16(34,16,true);w(36,"data");d.setUint32(40,n*2,true);for(var i=0;i<n;i++){var v=Math.max(-1,Math.min(1,f[i]));d.setInt16(44+i*2,v<0?v*32768:v*32767,true)}return new Blob([b],{type:"audio/wav"})}
function alignCap(B,sr){var pos=0,i,j,vs=[];for(i=0;i<B.length;i++){B[i].n=pos;pos+=B[i].d.length;B[i].e=pos}
var pm=-1;for(i=0;i<B.length;i++){var b=B[i];b.o=null;if(b.ok&&b.m>.05&&b.m>pm+.001){b.o=b.m-b.e/sr;vs.push(i)}if(b.m>pm)pm=b.m}
if(vs.length<4)return null;
var med=function(a){a=a.slice().sort(function(x,y){return x-y});return a[a.length>>1]},os=new Array(B.length),last=null;
for(i=0;i<B.length;i++){if(B[i].o!==null){var w=[];for(j=Math.max(0,i-10);j<=Math.min(B.length-1,i+10);j++)if(B[j].o!==null)w.push(B[j].o);last=med(w)}os[i]=last}
var first=null;for(i=0;i<B.length;i++)if(os[i]!==null&&os[i]!==undefined){first=os[i];break}
for(i=0;i<B.length;i++)if(os[i]===null||os[i]===undefined)os[i]=first;
var len=Math.ceil((pm+.5)*sr),out=new Float32Array(len);
for(i=0;i<B.length;i++){var p=Math.round(B[i].n+os[i]*sr),d=B[i].d;for(j=0;j<d.length;j++){var x=p+j;if(x>=0&&x<len)out[x]=d[j]}}
return out}
function capAB(say){return new Promise(function(res,rej){audio();if(!SN)return rej(new Error("o navegador não liberou o áudio do vídeo"));
var c=AC,bufs=[],sp=c.createScriptProcessor(4096,1,1),mu=c.createGain(),g0=GN.gain.value,pt=V.currentTime,tk;mu.gain.value=0;SN.connect(sp);sp.connect(mu);mu.connect(c.destination);GN.gain.value=0;
sp.onaudioprocess=function(e){bufs.push({d:new Float32Array(e.inputBuffer.getChannelData(0)),m:V.currentTime,ok:!V.paused&&V.readyState>2})};
tk=setInterval(function(){say(V.currentTime/Math.max(.1,V.duration||1))},300);
function fin(err){clearInterval(tk);V.removeEventListener("ended",fin);sp.onaudioprocess=null;try{SN.disconnect(sp)}catch(e){window.cutaiErr&&cutaiErr(e)}try{sp.disconnect()}catch(e){window.cutaiErr&&cutaiErr(e)}GN.gain.value=g0;V.pause();V.currentTime=pt;if(err&&err.name)return rej(err);var n=0;bufs.forEach(function(b){n+=b.d.length});if(!n)return rej(new Error("nenhum áudio captado"));var al=null;try{al=alignCap(bufs,c.sampleRate)}catch(e9){al=null}var ab=c.createBuffer(1,al?al.length:n,c.sampleRate),ch=ab.getChannelData(0),o=0;if(al)ch.set(al);else bufs.forEach(function(b){ch.set(b.d,o);o+=b.d.length});res(ab)}
V.addEventListener("ended",fin);V.currentTime=0;V.playbackRate=1;var pr=V.play();if(pr&&pr.catch)pr.catch(fin)})}
function freshVideo(){if(!GN||exp||!hasV)return;var old=V,ct=old.currentTime||0,u=old.currentSrc||old.src,nv=document.createElement("video");
nv.id="v";nv.setAttribute("playsinline","");nv.playsInline=true;nv.preload="auto";
try{old.pause();old.removeAttribute("src");old.load()}catch(e){window.cutaiErr&&cutaiErr(e)}
try{if(MG)MG.disconnect()}catch(e){window.cutaiErr&&cutaiErr(e)}
old.parentNode.replaceChild(nv,old);V=nv;SN=null;VG=null;GN=null;DST=null;MG=null;if(VB){try{VB.pause();VB.removeAttribute("src");VB.load()}catch(e){window.cutaiErr&&cutaiErr(e)}}VB=null;VBk="";VBt=-1;VBon=false;XFs=false;
nv.onerror=function(){toast("Não consegui abrir este vídeo.")};
nv.addEventListener("loadedmetadata",function(){try{nv.currentTime=Math.min(ct,(nv.duration||ct))}catch(e){window.cutaiErr&&cutaiErr(e)}t=ct},{once:true});
nv.src=u;if(nv.requestVideoFrameCallback&&typeof vf==="function")nv.requestVideoFrameCallback(vf)}
var PGLOCK=false,GPV=0,GPI=0;function gpSet(p){GPV=Math.max(GPV,Math.min(100,p));$("pgb").style.width=GPV+"%"}
function TE(st,j){var e=new Error("http "+st);e.st=st;e.det=j&&(j.error||j.detalhe)||"";return e}
function TM2(e){if(!e)return"Não consegui gerar a legenda. Toque em Tentar de novo.";if(e.name==="NotAllowedError")return"O iPhone pediu um toque no ▶ do vídeo. Toque nele e tente de novo.";if(e.message==="cancelado")return"Geração cancelada.";
if(e.det==="sem_chave")return"A transcrição automática está indisponível: o serviço ainda não foi configurado. Quem administra o app precisa ativar a chave de acesso. Enquanto isso, você pode escrever a legenda à mão.";if(e.st===401||e.st===403)return"O acesso à transcrição foi bloqueado. Reabra o app pelo endereço oficial e tente de novo.";
if(e.st===404)return"O serviço de transcrição não foi encontrado nesta versão do app. Atualize a página e tente de novo.";if(e.st===413)return"O áudio ficou grande demais para enviar. Tente um vídeo mais curto.";if(e.st===429)return"O limite gratuito da transcrição acabou por agora. Tente de novo em alguns minutos.";
if(e.st>=500)return"O serviço de transcrição está instável. Toque em Tentar de novo em instantes.";if(e.name==="TypeError"||(typeof navigator!=="undefined"&&navigator.onLine===false))return"Sem conexão com a internet. Conecte e toque em Tentar de novo.";return"Não consegui gerar a legenda. Toque em Tentar de novo."}
async function whisper(){WCAN=false;PGLOCK=true;GPV=0;var gm=$("gm"),b=$("gen");b.disabled=true;$("gre").hidden=true;$("pg").hidden=false;gpSet(2);
try{gm.textContent="Extraindo o áudio…";
var src=FILE||await(await fetch(V.src)).blob(),ab0;try{var AC0=new(window.AudioContext||window.webkitAudioContext)();ab0=await decB(AC0,await src.arrayBuffer());AC0.close()}catch(e0){gm.textContent="Lendo o áudio do vídeo em tempo real…";ab0=await capAB(function(q){gpSet(2+10*q);gm.textContent="Lendo o áudio do vídeo… "+Math.round(q*100)+"%"});freshVideo();if(!RMS)analyze(src,ab0)}
gpSet(12);var oc=new OfflineAudioContext(1,Math.ceil(ab0.duration*16000),16000),sr=oc.createBufferSource();sr.buffer=ab0;sr.connect(oc.destination);sr.start();var pcm=(await oc.startRendering()).getChannelData(0);
gpSet(15);var SR=16000,CH=90*SR,cuts=[0],p=0;
while(pcm.length-p>CH+8*SR){var tt=p+CH,bs=tt,bm=1e9;for(var q=tt-4*SR;q<tt+4*SR;q+=800){var m=0;for(var z=0;z<800;z+=8)m+=Math.abs(pcm[q+z]);if(m<bm){bm=m;bs=q}}cuts.push(bs);p=bs}
cuts.push(pcm.length);var all=[];
for(var c=0;c<cuts.length-1;c++){if(WCAN)throw new Error("cancelado");gm.textContent="Transcrevendo… trecho "+(c+1)+" de "+(cuts.length-1);var gb0=15+75*c/(cuts.length-1),gb1=15+75*(c+1)/(cuts.length-1);gpSet(gb0);clearInterval(GPI);GPI=setInterval(function(){gpSet(Math.min(gb1-1,GPV+(gb1-GPV)*.06))},400);
var r,j,tr=0,bd=wav(pcm.subarray(cuts[c],cuts[c+1]));for(;;){r=await fetch("/api/transcribe"+(S.lang&&S.lang!=="auto"?"?lang="+S.lang:""),{method:"POST",headers:{"Content-Type":"audio/wav"},body:bd});j=await r.json().catch(function(){return null});if(r.status===429&&tr++<3){var wt=Math.min(60,(j&&j.retry)||20);gm.textContent="Limite gratuito atingido, aguardando "+wt+" s…";await new Promise(function(z){setTimeout(z,wt*1000)});continue}break}
if(!r.ok||!j)throw TE(r.status,j);
clearInterval(GPI);gpSet(gb1);var off=cuts[c]/SR;(j.words||[]).forEach(function(x){all.push({w:x.w,s:x.s+off,e:x.e+off})})}
if(WCAN)throw new Error("cancelado");gpSet(94);all=snapW(all.filter(function(x){return x.w}),pcm,SR);
if(!all.length){gm.textContent="Não achei fala clara neste vídeo."}else{S.tw=all;S.script=all.map(function(x){return x.w}).join(" ");S.twS=S.script;wc=null;commit();gm.textContent="";toast("Legenda gerada.")}}
catch(e){try{console.warn("[cutai] transcrição:",e&&e.message||e,e&&e.det||"")}catch(x){window.cutaiErr&&cutaiErr(x)}gm.textContent=TM2(e);toast("A legenda não foi gerada.");$("gre").hidden=false}
clearInterval(GPI);gpSet(100);PGLOCK=false;freshVideo();b.disabled=false;$("pg").hidden=true}
$("gen").onclick=function(){var gm=$("gm");if(!hasV)return toast("Adicione um vídeo primeiro.");if(!GENm&&!WB){whisper();return}
if(GENm){pause();finishGen();return}
if(!DC){if(S.script.trim()){S.tw=null;wc=null;commit();gm.textContent="Legenda gerada do seu roteiro, encaixada nos trechos de fala.";toast("Legenda gerada.")}else{gm.textContent="Sem ditado por microfone aqui. Abra o CutAI fora do Claude para a transcrição automática."}return}
GENm=true;gtw=[];glast=S.segs[0].a;this.textContent="Parar e salvar legenda";gm.textContent="Aguardando o microfone…";
DC.start({language:"pt-BR"}).then(function(){gm.textContent="Ouvindo o vídeo… volume alto, sem fone.";pause();V.currentTime=S.segs[0].a;play()}).catch(function(e){GENm=false;$("gen").textContent="Gerar";gm.textContent=e&&e.code==="not_granted"?"Permita o microfone para transcrever.":"Não consegui iniciar a transcrição."})};
document.querySelectorAll("[data-cc]").forEach(function(i){i.onchange=function(){S[i.dataset.cc]=i.value;commit()}});
var dT=null,mv=false,dC=false,dC0=null,tapSel=false,GDk2="";
/* Fase 11 (defeito 11): tocar na legenda abre a folha Editar legenda já sincronizada com ela */
function openEdLeg(){try{openTab("cp");var b=document.querySelector('#csub [data-u="e"]');if(b)b.click();edlegSync(true)}catch(e){window.cutaiErr&&cutaiErr(e)}}
/* Fase 11 (defeito 11): ligação nos dois sentidos — o que muda na prévia reflete ao vivo
   nos controles da folha (tamanho, posição) e vice-versa. Só escreve quando o valor muda. */
function syncPosUI(){try{var e=eff(),sz=Math.round(e.size/540*100);var s1=$("edsize");if(s1&&+s1.value!==sz){s1.value=sz;var o1=$("edsizeo");if(o1)o1.textContent=sz+"%";}
var cy=e.y/100;Array.prototype.forEach.call(document.querySelectorAll("#edleg [data-pos]"),function(b){var v=b.dataset.pos==="top"?.24:b.dataset.pos==="center"?.5:.65;b.setAttribute("aria-pressed",String(Math.abs(cy-v)<.06))});
var px=$("wpx"),py=$("wpy"),pk=$("wpk");if(px&&+px.value!==Math.round(e.x)){px.value=Math.round(e.x);if(px.nextElementSibling)px.nextElementSibling.textContent=Math.round(e.x)+"%";}
if(py&&+py.value!==Math.round(e.y)){py.value=Math.round(e.y);if(py.nextElementSibling)py.nextElementSibling.textContent=Math.round(e.y)+"%";}
var pkv=Math.round(e.size/(S.leg.B*540)*100);if(pk&&+pk.value!==pkv){pk.value=pkv;if(pk.nextElementSibling)pk.nextElementSibling.textContent=pkv+"%";}}catch(err){window.cutaiErr&&cutaiErr(err)}}
/* Fase 11 (defeito 11): pinça com 2 dedos na prévia redimensiona a legenda ao vivo */
var PNCH={pts:{},d0:0,s0:0,on:false};
$("sw").addEventListener("pointerdown",function(e){PNCH.pts[e.pointerId]={x:e.clientX,y:e.clientY};var ids=Object.keys(PNCH.pts);if(ids.length===2&&dC){var a=PNCH.pts[ids[0]],b=PNCH.pts[ids[1]];PNCH.d0=Math.hypot(a.x-b.x,a.y-b.y);PNCH.s0=eff().size;PNCH.on=true}});
$("sw").addEventListener("pointermove",function(e){if(!PNCH.on||!PNCH.pts[e.pointerId])return;PNCH.pts[e.pointerId]={x:e.clientX,y:e.clientY};var ids=Object.keys(PNCH.pts);if(ids.length<2)return;var a=PNCH.pts[ids[0]],b=PNCH.pts[ids[1]],d=Math.hypot(a.x-b.x,a.y-b.y);if(PNCH.d0>20){var nz=Math.max(20,Math.min(120,PNCH.s0*d/PNCH.d0));setEff(null,null,Math.round(nz));syncPosUI()}});
$("sw").addEventListener("pointerup",function(e){if(PNCH.pts[e.pointerId])delete PNCH.pts[e.pointerId];if(PNCH.on&&Object.keys(PNCH.pts).length<2){PNCH.on=false;PNCH.endT=performance.now();commit()}});
$("sw").addEventListener("pointercancel",function(e){if(PNCH.pts[e.pointerId])delete PNCH.pts[e.pointerId];if(PNCH.on)PNCH.endT=performance.now();PNCH.on=false});
$("sw").addEventListener("click",function(e){if(e.target.closest&&e.target.closest("#sbx,#sbm"))return;if(mv){e.stopImmediatePropagation();mv=false;tapSel=false;return}if(tapSel){tapSel=false;e.stopImmediatePropagation();if(playing)pause()}},true);
$("sw").addEventListener("pointerdown",function(e){var r=C.getBoundingClientRect(),y=(e.clientY-r.top)/r.height;dT=null;mv=false;S.titles.forEach(function(T,i){if(t>=T.s&&t<T.s+(T.d||3)&&Math.abs(y-(T.y||.3))<.07)dT=i});dC=false;var _hb=dT===null&&window.__cutaiBB?window.__cutaiBB():null;if(dT===null&&_hb){var rr=$("sw").getBoundingClientRect(),kk=rr.width/W0,B=_hb,dx=(e.clientX-rr.left)/kk-B.cx,dy=(e.clientY-rr.top)/kk-B.cy,mg=14/kk;if(dx>=B.x0-B.cx-mg&&dx<=B.x1-B.cx+mg&&dy>=B.y0-B.cy-mg&&dy<=B.y1-B.cy+mg){dC=true;dC0={x:e.clientX,y:e.clientY,eff:eff()}}}if(dT!==null||dC){if(dT!==null){selT=dT;sync()}$("sw").setPointerCapture(e.pointerId)}});
$("sw").addEventListener("pointermove",function(e){if(dT===null&&!dC)return;if(PNCH.on)return;mv=true;var r=C.getBoundingClientRect();if(dC){if(dC0){var dx=(e.clientX-dC0.x)/r.width*100,dy=(e.clientY-dC0.y)/r.height*100,nx0=Math.max(5,Math.min(95,dC0.eff.x+dx)),ny0=Math.max(8,Math.min(95,dC0.eff.y+dy)),sn=window.CutAICapSnap(nx0,ny0,window.__cutaiBB(),r,false),gk=(sn.gx==null?"":"x"+sn.gx.toFixed(1))+(sn.gy==null?"":"y"+sn.gy.toFixed(1));if(gk&&gk!==GDk2){try{navigator.vibrate&&navigator.vibrate(8)}catch(x){window.cutaiErr&&cutaiErr(x)}}GDk2=gk;setEff(Math.round(sn.x*10)/10,Math.round(sn.y*10)/10,null);syncPosUI();window.CutAIGdShow(sn.gx,sn.gy,sn.lab,sn.lx,sn.ly)}return}var T=S.titles[dT];T.y=Math.min(.95,Math.max(.05,(e.clientY-r.top)/r.height));T.x=Math.min(.9,Math.max(.1,(e.clientX-r.left)/r.width))});
$("sw").addEventListener("pointerup",function(e){if(PNCH.on||Object.keys(PNCH.pts).length||(PNCH.endT&&performance.now()-PNCH.endT<500)){dT=null;dC=false;dC0=null;return;} /* Fase 11: fim da pinça não é toque fora — não desselecionar */
if(e.target.closest&&e.target.closest("#sbx,#sbm"))return;if((dT!==null||dC)&&mv)commit();if(dC){window.CutAIGdHide();GDk2="";}if(dC&&!mv){var jj=clipAt(t);tapSel=true;if(jj>=0){cSel(jj);openEdLeg()}else editNow()}else if(!dC&&dT===null&&!mv){if(selC>=0)cSel(-1);else if(words().length&&clipAt(t)<0){var _rr=C.getBoundingClientRect(),_yy=(e.clientY-_rr.top)/_rr.height;if(_yy>.5)editNow()}}dT=null;dC=false;dC0=null});
/* 19 estilos + editor de falas */
/* v3: galeria antiga removida — ver gal() no fim do arquivo (45 presets) */

function fmt(x){var m=Math.floor(x/60),q=Math.floor(x%60);return m+":"+(q<10?"0":"")+q}
var gsg="";
/* esc global único (v3): a 2ª definição vive dentro da IIFE da biblioteca
   de projetos e não é visível fora dela; esta é a usada por gl/gal/edleg. */
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function gl(){if(GL2)return GL2();var sg=(S.leg.per||3)+"|"+S.script+"|"+(S.tw?S.tw.length:0);if(sg===gsg)return;gsg=sg;var el=$("gl");if(!S.tw||!S.tw.length){el.innerHTML='<p class="hint" style="display:block;padding:12px;margin:0">As falas aparecem aqui depois de gerar a legenda.</p>';return}
var W=words(),per=Math.max(1,S.leg.per||3),h="";for(var i=0;i<W.length&&i<900;i+=per){var g=W.slice(i,i+per);h+='<div class="r gr"><span class="tc">'+fmt(g[0].s)+'</span><input type="text" value="'+esc(g.map(function(x){return S.hw&&S.hw[hk(x.s)]?"*"+x.w+"*":x.w}).join(" "))+'" data-g="'+i+'" aria-label="Fala em '+fmt(g[0].s)+'"></div>'}el.innerHTML=h}
$("gl").addEventListener("change",function(e){var i=+e.target.dataset.g; /* Fase 12: edição do texto da linha reativada */if(isNaN(i))return;var W=words().map(function(x){return{w:x.w,s:x.s,e:x.e}}),per=Math.max(1,S.leg.per||3),n=Math.min(per,W.length-i),nw=e.target.value.trim().split(/\s+/).filter(Boolean),s0=W[i].s,e0=W[i+n-1].e,L=nw.reduce(function(a,x){return a+x.length+1},0),c=s0,rep=(S.hw=S.hw||{},W.slice(i,i+n).forEach(function(q){delete S.hw[hk(q.s)]}),nw.map(function(x){var mk=x.indexOf("*")>-1,w2=x.replace(/\*/g,"")||"·",d=(e0-s0)*(w2.length+1)/L,o={w:w2,s:c,e:c+d};if(mk)S.hw[hk(c)]=1;c+=d;return o}));W.splice.apply(W,[i,n].concat(rep));S.tw=W;S.script=W.map(function(x){return x.w}).join(" ");S.twS=S.script;wc=null;commit();gsg="";gl()});
function editNow(){mv=true;pause();document.querySelector("[data-tab=cp]").click();var W=words(),per=Math.max(1,S.leg.per||3),k=0;var _j=clipAt(t);if(_j<0&&CL().length){cSel(0);var _w=words();if(_w.length){V.currentTime=_w[0].s+.01;t=V.currentTime}}for(var i=0;i<W.length;i++)if(W[i].s<=t)k=i;var el=document.querySelector('[data-g="'+Math.floor(k/per)*per+'"]');if(el){el.scrollIntoView({block:"center"});el.focus()}}
var _s2=sync;sync=function(){_s2();gal();gl()};sync();
/* galeria dos modelos do vídeo */
var tsg="",tfr=0;
/* v3: tfonts/tgal antigos removidos — ver tfonts()/tgal() no fim do arquivo */
var GB=null,GKy="";
function hk(x){return Math.round(x*100)/100}
var CLk="",CLc=[];
function exOK(w){return!!(S.gb&&S.gb.length&&S.gbN===w.length)}
function CL(){var w=words(),ex=exOK(w),key=S.script+"|"+S.leg.preset+"|"+S.leg.per+"|"+(S.leg.perUser?1:0)+"|"+w.length+"|"+(ex?S.gb.join(","):"");if(key===CLk)return CLc;CLk=key;var r=[];if(!w.length)return CLc=r;
if(ex){for(var j=0;j<S.gb.length;j++)r.push([S.gb[j],j+1<S.gb.length?S.gb[j+1]:w.length])}
else{var gs=window.CutAILeg?CutAILeg.groupsFor(w,S.leg,[]):[];gs.forEach(function(g){if(!g.length)return;var a=w.indexOf(g[0]),b=w.indexOf(g[g.length-1])+1;if(a>=0&&b>a)r.push([a,b])})}
return CLc=r}
function setW(W){S.tw=W;S.script=W.map(function(x){return x.w}).join(" ");S.twS=S.script;wc=null}
function mat(){var W=words();if(!W.length)return false;if(!exOK(W)){var st=CL().map(function(g){return g[0]});S.tw=W.map(function(c){return{w:c.w,s:c.s,e:c.e}});S.script=S.tw.map(function(c){return c.w}).join(" ");S.twS=S.script;S.gb=st;S.gbN=S.tw.length;wc=null}return true}
function clipAt(tt){var C=CL(),W=words();for(var j=0;j<C.length;j++)if(tt>=W[C[j][0]].s-.05&&tt<=W[C[j][1]-1].e+.05)return j;return-1}
var selAll=false;
/* Escopo do tamanho/posição: só este trecho ou todas as legendas */
var ESC_ALL=false;
(function(){var el=document.createElement("div");el.id="escleg";el.hidden=true;el.setAttribute("role","group");el.setAttribute("aria-label","Aplicar ajuste em");
el.style.cssText="position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 58px);z-index:90;display:flex;gap:4px;padding:4px;border-radius:999px;background:rgba(20,20,24,.92)";
el.innerHTML='<button type="button" data-e="0">Este trecho</button><button type="button" data-e="1">Todas</button>';
function paint(){el.querySelectorAll("button").forEach(function(b){var on=(b.dataset.e==="1")===ESC_ALL;b.setAttribute("aria-pressed",String(on));b.style.cssText="min-height:34px;padding:0 14px;border:0;border-radius:999px;font:600 14px Inter,system-ui,sans-serif;white-space:nowrap;background:"+(on?"#fff":"transparent")+";color:"+(on?"#111":"#fff")})}
el.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;ESC_ALL=b.dataset.e==="1";paint();try{syncPosUI();draw()}catch(x){window.cutaiErr&&cutaiErr(x)}toast(ESC_ALL?"Ajustes valem para todas as legendas.":"Ajustes valem só para este trecho.")});
paint();document.body.appendChild(el);
setInterval(function(){var v=hasV&&(selC>=0||selAll);var wz=document.getElementById("wz");if(wz&&!wz.hidden)v=false;if(el.hidden===v){el.hidden=!v;el.style.display=v?"flex":"none"}},200);el.style.display="none"})();
function cSel(j){selAll=false;selC=j;if(j>=0){sel=-1;selT=-1}$("app").classList.toggle("selc",j>=0);sync()}
function cAll(){if(!hasV||!words().length||!mat())return toast("Gere as legendas antes.");var C=CL();if(!C.length)return toast("Gere as legendas antes.");pause();cSel(0);selAll=true;bz();toast("Todas as legendas selecionadas ("+C.length+").")}
function cDelAll(){window.cfm("Apagar todas as legendas?","Apagar",cDelAll0)}
function cDelAll0(){S.tw=null;S.script="";S.twS="";S.gb=null;S.gbN=0;wc=null;bz();commit();cSel(-1);$("gm").textContent="";toast("Legendas apagadas.")}
function bz(){try{navigator.vibrate&&navigator.vibrate(8)}catch(e){window.cutaiErr&&cutaiErr(e)}}
function cSplit(){if(selAll){selAll=false;window.CutAISb&&window.CutAISb();sync();return toast("Dividir age em um trecho: mudei para \"Este trecho\". Toque numa legenda.")}if(!mat())return toast("Gere as legendas antes.");var C=CL(),W=words(),j=selC>=0?selC:clipAt(t);if(j<0)return toast("Toque numa legenda.");var k=-1;for(var i=C[j][0]+1;i<C[j][1];i++)if(W[i].s>=t-.001){k=i;break}if(k<0)return toast("Posicione o cursor dentro da legenda.");S.gb.push(k);S.gb.sort(function(a,b){return a-b});bz();commit();cSel(j)}
function cMerge(){if(selAll){selAll=false;window.CutAISb&&window.CutAISb();sync();return toast("Juntar age em um trecho: mudei para \"Este trecho\". Toque numa legenda.")}if(!mat()||selC<0)return;if(selC+1>=S.gb.length)return toast("Não há legenda seguinte.");S.gb.splice(selC+1,1);bz();commit();cSel(selC)}
function cDel(j){if(selAll&&j==null)return cDelAll();if(j==null)j=selC;if(!mat()||j<0)return;var C=CL(),i0=C[j][0],i1=C[j][1],n=i1-i0,W=words().slice();W.splice(i0,n);S.gb.splice(j,1);for(var q=j;q<S.gb.length;q++)S.gb[q]-=n;if(W.length&&S.gb[0]!==0)S.gb.unshift(0);setW(W);S.gbN=W.length;if(!W.length)S.gb=null;bz();commit();cSel(-1)}
function cDup(){if(selAll){selAll=false;window.CutAISb&&window.CutAISb();sync();return toast("Duplicar age em um trecho: mudei para \"Este trecho\". Toque numa legenda.")}if(!mat()||selC<0)return;var C=CL(),W=words().slice(),i0=C[selC][0],i1=C[selC][1],s0=W[i0].s,e0=W[i1-1].e,len=e0-s0,ns=W[i1]?W[i1].s:dur,st=e0+.05;if(ns-st<len+.05)return toast("Sem espaço depois desta legenda.");var cp=W.slice(i0,i1).map(function(x){return{w:x.w,s:x.s-s0+st,e:x.e-s0+st}});W.splice.apply(W,[i1,0].concat(cp));var n=cp.length;for(var q=0;q<S.gb.length;q++)if(S.gb[q]>=i1)S.gb[q]+=n;S.gb.push(i1);S.gb.sort(function(a,b){return a-b});setW(W);S.gbN=W.length;bz();commit();cSel(selC+1)}
function cTimes(j,ns,ne,live){var C=CL(),W=words(),i0=C[j][0],i1=C[j][1],s0=W[i0].s,e0=W[i1-1].e,pe=i0>0?W[i0-1].e+.02:0,nx=i1<W.length?W[i1].s-.02:dur;ns=Math.max(pe,ns);ne=Math.min(nx,ne);if(ne-ns<.2-1e-9)return false;/* float: ne-.2 pode dar 0,1999999999 */var k=(ne-ns)/Math.max(.01,e0-s0);var oldK=[];for(var i=i0;i<i1;i++)oldK.push(hk(W[i].s));var wf0=S.wf?Object.assign({},S.wf):null,cp0=S.cpo&&S.cpo[hk(s0)];for(var i=i0;i<i1;i++){var x=W[i];W[i]={w:x.w,s:ns+(x.s-s0)*k,e:ns+(x.e-s0)*k}}if(wf0){oldK.forEach(function(ok,ix){if(wf0[ok]){delete S.wf[ok];S.wf[hk(W[i0+ix].s)]=wf0[ok]}})}if(cp0){delete S.cpo[hk(s0)];S.cpo[hk(W[i0].s)]=cp0}S.tw=W;wc=null;return true}
/* ===== legenda dinâmica: palavra grande + palavras pequenas, como nos editores profissionais ===== */
function nz(s){return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]/g,"")}
function pz(){if(!S.zk)return 1;var w=words();if(!w.length)return 1;var k=-1;for(var q=0;q<w.length;q++){if(t>=w[q].s&&t<w[q].e){k=q;break}if(w[q].e<=t&&t-w[q].e<.35)k=q}if(k<0)return 1;var C=CL(),g=null;for(var jj=0;jj<C.length;jj++){if(k>=C[jj][0]&&k<C[jj][1]){g=C[jj];break}}if(!g)return 1;var first=k===g[0],hl=!!(S.hw&&S.hw[hk(w[k].s)]);if(!first&&!hl)return 1;var q2=t-w[k].s;return 1+(q2>=0?.06*Math.pow(Math.max(0,1-q2/.7),2):0)}
window.ensureFonts=function(){var p;try{p=CutAILeg.ensureFontsFor(S.leg)}catch(e){p=Promise.resolve(false)}var tf=(S.titles||[]).map(function(T){return T.f}).filter(Boolean);var extra=tf.map(function(f){return document.fonts.load('800 20px "'+f+'"').catch(function(){})});return Promise.all([p].concat(extra)).then(function(){return true})};
var CRL=[],CRd=false,CRs="",CRr=0;
function envInfo(){if(ENV&&ENV.a&&ENV.a.length)return ENV;if(RMS&&RMS.length)return{a:RMS,h:.05};return null}
function detectCuts(){if(!dur||!S.segs.length)return null;var E=envInfo();if(!E)return null;
var a=E.a,h=E.h,n=a.length,i,k,so=Array.prototype.slice.call(a).sort(function(x,y){return x-y}),nf=so[Math.floor(n*.1)]||0,pk=Math.max(so[Math.floor(n*.95)]||0,.01),
thr=Math.max(nf+(pk-nf)*.12,.004),vth=Math.max(nf+(pk-nf)*.25,.006),PAD=.14,PADB=.12,gm=Math.max(.3,(+$("scg").value/100)||.4),cs=[],W=(S.tw&&S.tw.length)?words():[];
function vmin(t0,t1,lo,hi){var i0=Math.max(0,Math.round(t0/h)),i1=Math.min(n-1,Math.round(t1/h)),b=-1,bv=1e9,j;for(j=i0;j<=i1;j++){var tt=(j+.5)*h;if(tt<lo||tt>hi)continue;if(a[j]<bv){bv=a[j];b=j}}return b<0?-1:(b+.5)*h}
function vale(t0){var i0=Math.max(0,Math.round((t0-.15)/h)),i1=Math.min(n-1,Math.round((t0+.15)/h)),b=-1,bv=1e9,j;for(j=i0;j<=i1;j++)if(a[j]<bv){bv=a[j];b=j}if(b<0||bv>=vth)return -1;var l=b,r=b;while(l>0&&a[l-1]<vth)l--;while(r<n-1&&a[r+1]<vth)r++;if((r-l+1)*h<.04-1e-9)return -1;return(l+r+1)/2*h}
/* 1) pausas: só onde o próprio sinal de áudio está em silêncio por tempo suficiente; corta o miolo e deixa 100 ms de respiro de cada lado */
var s0=-1;for(i=0;i<=n;i++){var lo=i<n&&a[i]<thr;if(lo&&s0<0)s0=i;if(!lo&&s0>=0){var ra=s0*h,rb=i*h,lead=s0===0,trail=i>=n-1||rb>=dur-.06,ca,cb;
if(rb-ra>=gm-1e-9||(lead&&rb-ra>=gm*.7)||(trail&&rb-ra>=gm*.7)){ca=lead?0:ra+PAD;cb=trail?dur:rb-PADB;
if(!lead){var m1=vmin(ca-.05,ca+.05,ra+.06,rb-.06);if(m1>0)ca=Math.max(ca,Math.min(m1,rb-.06))}
if(!trail){var m2=vmin(cb-.05,cb+.05,ra+.06,rb-.06);if(m2>0)cb=Math.min(cb,Math.max(m2,ra+.06))}
W.forEach(function(x){var i0=x.s-.1,i1=x.e+.16;if(i1>ca&&i0<cb){if((x.s+x.e)/2<(ca+cb)/2)ca=Math.max(ca,i1);else cb=Math.min(cb,i0)}});if(cb-ca>=.2)cs.push({a:ca,b:cb,ty:"silêncio",tx:"",rw:[]})}s0=-1}}
/* 2) erros e gagueira reais: só com transcrição e só se as duas bordas caírem num vale de energia (mínimo de 40 ms); na dúvida, não corta */
var rm=[],j2fix=-1;if(W.length){var fl=["hum","hmm","hmmm","humm","ahn","ahm","uhm","ehh","eee","eeee","ãh","aah","ahh","ér","uh","né","ah","eh","oh","ãhn","mhm"];
for(i=0;i<W.length;i++){var z=nz(W[i].w),nx=W[i+1],ty="",wl=W[i].e-W[i].s;if(fl.indexOf(z)>-1)ty="erro";
else if(nx&&nz(nx.w)===z&&nx.s-W[i].e<.25&&wl<=.4)ty="repetição";
else{var n2=W[i+2],n3=W[i+3];if(nx&&n2&&n3&&nz(n2.w)===z&&nz(n3.w)===nz(nx.w)&&nx.s-W[i].e<.25&&n2.s-nx.e<.25&&n3.s-n2.e<.25&&wl<=.4&&nx.e-nx.s<=.4)ty="repetição";
else{for(var L2=4;L2>=2&&!ty;L2--){if(i+2*L2>W.length)continue;var ok2=true,tt=0;for(var q2=0;q2<L2;q2++){if(nz(W[i+q2].w)!==nz(W[i+L2+q2].w)){ok2=false;break}tt+=W[i+q2].e-W[i+q2].s}
if(ok2&&W[i+L2].s-W[i+L2-1].e<1.2&&tt<=2.2){ty="repetição";j2fix=i+L2-1}}}}
if(!ty)continue;var j2=i;if(typeof j2fix!=="undefined"&&j2fix>=i){j2=j2fix;j2fix=-1}else if(ty==="repetição"&&!(nx&&nz(nx.w)===z&&nx.s-W[i].e<.25)){j2=i+1}
var wa=W[i].s,wb=W[j2].e,ea=vale(wa),eb=vale(wb);
/* Correção 2026-12-15: repetição/erro sem pausa clara também corta, desde
   que exista um mínimo de energia perto das bordas (não come sílaba). */
if(ea<0){var _m=vmin(wa-.12,wa+.12,wa-.14,wa+.14);if(_m>0)ea=_m}
if(eb<0){var _m2=vmin(wb-.12,wb+.12,wb-.14,wb+.14);if(_m2>0)eb=_m2}
if(ea<0||eb<0||eb-ea<.1||eb-ea>1.4)continue;
rm.push({a:ea,b:eb,ty:ty,tx:W.slice(i,j2+1).map(function(x){return x.w}).join(" "),rw:W.slice(i,j2+1).map(function(x){return{s:x.s,e:x.e}})});i=j2}}
/* 2b) Fase 14: vão entre palavras (timestamps da transcrição) acima do mínimo vira corte do miolo com 100 ms de respiro, só onde a energia confirma silêncio (não corta fala não transcrita) */
if(W.length){for(i=0;i<W.length-1;i++){var ga=W[i].e,gb=W[i+1].s;if(gb-ga<gm)continue;var ca2=ga+PAD,cb2=gb-PADB;if(cb2-ca2<.15)continue;
var i0=Math.max(0,Math.floor(ca2/h)),i1=Math.min(n-1,Math.ceil(cb2/h)),sm=0,jj;for(jj=i0;jj<=i1;jj++)sm+=a[jj];
if(sm/Math.max(1,i1-i0+1)>thr*1.6)continue;
if(cs.some(function(c){return ca2<c.b&&cb2>c.a}))continue;
cs.push({a:ca2,b:cb2,ty:"silêncio",tx:"",rw:[]})}}
/* 3) uma palavra inteira dentro de uma "pausa" = a energia errou (fala baixa): não corta */
function wm(w){var i0=Math.max(0,Math.floor(w.s/h)),i1=Math.min(n-1,Math.ceil(w.e/h)),q=0,j;for(j=i0;j<=i1;j++)q+=a[j];return q/Math.max(1,i1-i0+1)}
cs=cs.filter(function(c){return!W.some(function(w){return w.s>=c.a&&w.e<=c.b&&w.e-w.s>=.12&&wm(w)>nf+(thr-nf)*.5&&!rm.some(function(r){return r.rw.some(function(q){return q.s===w.s&&q.e===w.e})})})});
cs=cs.concat(rm).sort(function(x,y){return x.a-y.a});var mg=[];cs.forEach(function(c){var l=mg[mg.length-1];if(l&&c.a-l.b<.12){l.b=Math.max(l.b,c.b);if(c.ty!=="silêncio"){l.ty=l.ty==="repetição"||c.ty==="repetição"?"repetição":"erro";l.tx=(l.tx?l.tx+" ":"")+c.tx;l.rw=l.rw.concat(c.rw)}}else mg.push({a:c.a,b:c.b,ty:c.ty,tx:c.tx,rw:c.rw.slice()})});
var out=[];mg.forEach(function(c){S.segs.forEach(function(q){var x=Math.max(c.a,q.a),y=Math.min(c.b,q.b);if(y-x>.12)out.push({a:x,b:y,ty:c.ty,tx:c.tx,rw:c.rw,on:true})})});return out}
function applyCuts(L){var on=L.filter(function(c){return c.on});if(!on.length)return 0;var before=tot(),g=[];
S.segs.forEach(function(q){var ps=[{a:q.a,b:q.b}];on.forEach(function(c){var n=[];ps.forEach(function(p){if(c.b<=p.a||c.a>=p.b){n.push(p);return}if(c.a-p.a>.001)n.push({a:p.a,b:c.a});if(p.b-c.b>.001)n.push({a:c.b,b:p.b})});ps=n});ps.forEach(function(p){if(p.b-p.a>=.08)g.push(Object.assign({},q,{a:p.a,b:p.b}))})});
if(!g.length)return 0;
/* funde segmentos colados (vão < 40 ms) — sem blocos minúsculos */
g.sort(function(x,y){return x.a-y.a});var mg2=[];g.forEach(function(p){var l=mg2[mg2.length-1];if(l&&p.a-l.b<.04&&!p.hold&&!l.hold)l.b=Math.max(l.b,p.b);else mg2.push(p)});g=mg2;
S.segs=g;sel=-1;var bad=on.filter(function(c){return c.ty!=="silêncio"});
if(S.tw&&S.tw.length&&bad.length){var ow=words(),drop={};ow.forEach(function(x,i){if(bad.some(function(c){return(c.rw||[]).some(function(q){return q.s===x.s&&q.e===x.e})}))drop[i]=1});
var nw=ow.filter(function(_,i){return!drop[i]});
/* remapeia quebras manuais e marcações para os novos índices */
if(S.gb&&S.gb.length){var ng=[];S.gb.forEach(function(q){var nq=q-Object.keys(drop).filter(function(d){return +d<q}).length;if(ng.indexOf(nq)<0&&nq<nw.length)ng.push(nq)});S.gb=ng.length?ng:null;S.gbN=nw.length}
S.tw=nw.map(function(x){return{w:x.w,s:x.s,e:x.e}});S.script=nw.map(function(x){return x.w}).join(" ");S.twS=S.script;wc=null}
return before-tot()}
function sumCuts(L){var n={"silêncio":0,"erro":0,"repetição":0};L.forEach(function(c){if(c.on)n[c.ty]++});var p=[];if(n["silêncio"])p.push(n["silêncio"]+(n["silêncio"]>1?" pausas":" pausa"));if(n["erro"])p.push(n["erro"]+(n["erro"]>1?" erros":" erro"));if(n["repetição"])p.push(n["repetição"]+(n["repetição"]>1?" repetições":" repetição"));return p.join(", ")}
function smartCut(){var L=detectCuts();if(!L)return -1;if(!L.length)return 0;return applyCuts(L)}
function crHear(c){pause();V.currentTime=Math.max(0,c.a-.5);play();clearTimeout(crHear.h);crHear.h=setTimeout(pause,(c.b-c.a+.9)*1000)}
function crDraw(){var m=$("crv"),on=CRL.filter(function(c){return c.on}),sec=on.reduce(function(s,c){return s+c.b-c.a},0),h;
if(CRd)h='<div class="crb"><h2>Cortes aplicados</h2><p class="crs">Cortei '+f1(CRr)+' s em '+CRL.filter(function(c){return c.on}).length+(CRL.filter(function(c){return c.on}).length===1?' trecho':' trechos')+' ('+esc(CRs)+'). O vídeo original continua guardado.</p><div class="crf"><button type="button" class="crbtn" data-a="und">Desfazer tudo</button><button type="button" class="crbtn pr" data-a="x">Fechar</button></div></div>';
else{h='<div class="crb"><h2>Revisar cortes</h2><p class="crs">'+CRL.length+' trechos encontrados. Desmarque o que quiser manter. <button type="button" class="crbtn sm" data-a="pk">Ver na timeline</button></p><div class="crl">';
CRL.forEach(function(c,k){h+='<div class="crr"><input type="checkbox" data-i="'+k+'"'+(c.on?" checked":"")+' aria-label="Cortar este trecho"><span class="crt '+(c.ty==="silêncio"?"t-s":c.ty==="erro"?"t-e":"t-r")+'">'+c.ty+'</span><span class="crd">'+fmt(c.a)+" · "+f1(c.b-c.a)+' s'+(c.tx?" · "+esc(c.tx):"")+'</span><button type="button" class="crbtn sm" data-a="ou" data-i="'+k+'">Ouvir</button></div>'});
h+='</div><div class="crf"><button type="button" class="crbtn" data-a="x">Cancelar</button><button type="button" class="crbtn pr" data-a="ok"'+(on.length?"":" disabled")+'>Cortar '+on.length+" ("+f1(sec)+' s)</button></div></div>'}
m.innerHTML=h}
function crOpen(L){var m=$("crv");if(!m){m=document.createElement("div");m.id="crv";m.className="crv";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");m.setAttribute("aria-label","Revisar cortes");document.body.appendChild(m);
m.addEventListener("click",function(e){var b=e.target.closest("[data-a]");if(!b)return;var a=b.dataset.a;if(a==="ou")crHear(CRL[+b.dataset.i]);else if(a==="pk"){pause();var f1c=CRL.filter(function(c){return c.on})[0];if(f1c)V.currentTime=Math.max(S.segs[0].a,f1c.a-.6);m.style.display="none";clearTimeout(crOpen.pk);crOpen.pk=setTimeout(function(){m.style.display=""},4000);toast("Trechos que serão cortados aparecem em vermelho.")}else if(a==="x"){pause();m.hidden=true}else if(a==="ok"){pause();CRs=sumCuts(CRL);CRr=applyCuts(CRL);V.currentTime=S.segs[0].a;commit();CRd=true;crDraw()}else if(a==="und"){m.hidden=true;$("un").click()}});
m.addEventListener("change",function(e){var i=e.target.dataset&&e.target.dataset.i;if(i!=null&&e.target.type==="checkbox"){CRL[+i].on=e.target.checked;crDraw()}})}
CRL=L;CRd=false;crDraw();m.hidden=false}

$("zk").addEventListener("change",function(){S.zk=this.checked;commit()});
$("bsc").onclick=function(){var L=detectCuts();if(!L){toast("O áudio ainda não foi analisado.");return}if(!L.length){toast("Nada a cortar: a fala já está limpa.");return}crOpen(L)};
setTimeout(tfonts,300);$("scg").addEventListener("input",function(){$("scgo").textContent=(this.value/100).toFixed(2).replace(".",",")+" s"});
/* ===== edição por clipe: velocidade, volume, girar, espelhar e enquadrar ===== */
var CPi=-2,HOi=-1,HOt=0;
function cpH(i){var g=S.segs[i];if(!g.hold)return false;var n=performance.now();if(HOi!==i){HOi=i;HOt=n+g.hold*1000;V.pause();return true}if(n<HOt)return true;HOi=-1;if(playing)V.play();return false}
function cpA(g){var pr=(+S.spd||1)*(g.sp||1);if(Math.abs(V.playbackRate-pr)>.001)V.playbackRate=pr;var vl=S.mu?0:(g.vol==null?1:g.vol);if(VG){var fv=vl*fadeF();if(XFs)fv=0;else{var _xr=XFr-performance.now();if(_xr>0)fv*=1-_xr/40}if(Math.abs(VG.gain.value-fv)>.001)VG.gain.value=fv}else V.volume=Math.min(1,vl)}
function cpS(){return sel>=0?S.segs[sel]:null}
function cpSync(){var g=cpS();$("cpc").hidden=!g;if(!g)return;var hd=String(g.hold||0);document.querySelectorAll("#cph [data-ch]").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.ch===hd))});var sp=String(g.sp||1);document.querySelectorAll("#cps [data-cv]").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.cv===sp))});
var v=Math.round((g.vol==null?1:g.vol)*100),z=Math.round((g.zm||1)*100),x=Math.round((g.px||0)*100),y=Math.round((g.py||0)*100);
$("cpv").value=v;$("cpvo").textContent=v+"%";$("cpz").value=z;$("cpzo").textContent=z+"%";$("cpx").value=x;$("cpxo").textContent=x;$("cpy").value=y;$("cpyo").textContent=y;
$("cpm").setAttribute("aria-pressed",String(!!g.mir));$("cx7").setAttribute("aria-pressed",String(!!g.mir))}
function cpSet(k,v){var g=cpS();if(!g)return;if((k==="sp"||k==="zm"||k==="vol")&&v===1||(k==="rot"||k==="px"||k==="py")&&!v||k==="mir"&&!v||k==="hold"&&!v)delete g[k];else g[k]=v;commit();cpSync()}
function cpLive(id,k,f,o){$(id).addEventListener("input",function(){var g=cpS();if(!g)return;var v=f(+this.value);if((k==="zm"||k==="vol")&&v===1||(k==="px"||k==="py")&&!v)delete g[k];else g[k]=v;$(o).textContent=this.value+(o==="cpvo"||o==="cpzo"?"%":"")});$(id).addEventListener("change",function(){commit()})}
document.querySelectorAll("#cps [data-cv]").forEach(function(b){b.onclick=function(){cpSet("sp",+b.dataset.cv)}});document.querySelectorAll("#cph [data-ch]").forEach(function(b){b.onclick=function(){cpSet("hold",+b.dataset.ch)}});
cpLive("cpv","vol",function(v){return v/100},"cpvo");cpLive("cpz","zm",function(v){return v/100},"cpzo");cpLive("cpx","px",function(v){return v/100},"cpxo");cpLive("cpy","py",function(v){return v/100},"cpyo");
function cpRot(){var g=cpS();if(g)cpSet("rot",((g.rot||0)+90)%360)}function cpMir(){var g=cpS();if(g)cpSet("mir",!g.mir)}
$("cpr").onclick=cpRot;$("cpm").onclick=cpMir;$("cx6").onclick=cpRot;$("cx7").onclick=cpMir;
$("cx8").onclick=function(){openTab("cu");setTimeout(function(){$("cpc").scrollIntoView({block:"start",behavior:"smooth"})},60)};

var _s3=sync;sync=function(){_s3();var z=$("zk");if(z)z.checked=!!S.zk;};
tfonts();sync();

/* barra superior, nome do projeto e painéis redimensionáveis */
(function(){var h=$("h"),lg=h.querySelector(".lg"),R=document.documentElement,u={};
lg.insertAdjacentHTML("afterend",'<input id="pj" type="text" maxlength="60" placeholder="Sem título" aria-label="Nome do projeto"><span id="sv" role="status">Salvo automaticamente</span>');
$("app").insertAdjacentHTML("beforeend",'<i class="rz" id="rz1" role="separator" aria-orientation="vertical" aria-label="Redimensionar painel"></i><i class="rz" id="rz2" role="separator" aria-orientation="horizontal" aria-label="Redimensionar linha do tempo"></i>');
var pj=$("pj");pj.addEventListener("input",function(){S.name=pj.value.slice(0,60)});pj.addEventListener("change",commit);pj.addEventListener("keydown",function(e){if(e.key==="Enter")pj.blur()});
try{u=JSON.parse(localStorage.getItem("cutai-ui")||"{}")}catch(e){window.cutaiErr&&cutaiErr(e)}
function ap(){if(u.pw)R.style.setProperty("--pw",u.pw+"px");if(u.tl)R.style.setProperty("--tlh",u.tl+"px")}ap();
function sv(){try{localStorage.setItem("cutai-ui",JSON.stringify(u))}catch(e){window.cutaiErr&&cutaiErr(e)}}
function dr(id,fn){var el=$(id);el.addEventListener("pointerdown",function(e){el.setPointerCapture(e.pointerId);el.classList.add("on");e.preventDefault()});
el.addEventListener("pointermove",function(e){if(!el.classList.contains("on"))return;fn(e);ap()});
el.addEventListener("pointerup",function(){el.classList.remove("on");sv()})}
dr("rz1",function(e){u.pw=Math.round(Math.min(560,Math.max(300,innerWidth-e.clientX)))});
dr("rz2",function(e){u.tl=Math.round(Math.min(360,Math.max(100,innerHeight-e.clientY-48)))});
var _s4=sync;sync=function(){_s4();if(document.activeElement!==pj)pj.value=S.name||""};sync()})();

/* proporção, exportação, seleção contextual, atalhos */
(function(){var AR={"9:16":[540,960],"16:9":[960,540],"1:1":[720,720],"4:5":[640,800],"4:3":[800,600]},cur="9:16",PR={reels:["9:16",30,"alta"],tiktok:["9:16",30,"alta"],shorts:["9:16",30,"alta"],stories:["9:16",30,"alta"],yt:["16:9",30,"alta"]},MB={baixa:3,media:6,alta:12},sw=$("sw"),ps=-1,pt=-1,dk=matchMedia("(min-width:900px)");
function fit(){if((S.ar||"9:16")==="9:16"){sw.style.width=sw.style.height=sw.style.aspectRatio="";return}var pw=document.querySelector(".pw"),r=pw.getBoundingClientRect(),cs=getComputedStyle(pw),w=r.width-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),h=r.height-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom),k=Math.min(w/W0,h/H0);if(k>0){sw.style.width=W0*k+"px";sw.style.height=H0*k+"px";sw.style.aspectRatio="auto"}}
function setAR(k){var m=AR[k]||AR["9:16"];cur=k;W0=m[0];H0=m[1];C.width=W0;C.height=H0;fit()}
function pr(g,a,v){document.querySelectorAll("#"+g+" button").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset[a]===String(v)))})}
$("arg").onclick=function(e){var b=e.target.closest("[data-ar]");if(b){S.ar=b.dataset.ar;commit()}};
$("fpg").onclick=function(e){var b=e.target.closest("[data-fp]");if(b){S.fps=+b.dataset.fp;commit()}};
$("qg").onclick=function(e){var b=e.target.closest("[data-q2]");if(b){S.q=b.dataset.q2;commit()}};
var _s5=sync;sync=function(){_s5();var a=S.ar||"9:16";if(a!==cur)setAR(a);pr("arg","ar",a);pr("fpg","fp",S.fps||30);pr("qg","q2",S.q||"alta");
var mb=(typeof BR==="function"?BR()/1e6:MB[S.q||"alta"])*(S.fps===60?1.4:S.fps===24?.85:1)*(dur?tot():0)/8;var D=Math.round(dur?tot():0);$("xi").textContent=dur?"Duração "+Math.floor(D/60)+":"+("0"+D%60).slice(-2)+" · tamanho estimado ~"+Math.max(.1,mb).toFixed(1).replace(".",",")+" MB":"";
if(dk.matches){if(sel!==ps){if(sel>=0)setTab("cu");else if(ps>=0&&selT<0)setTab("pj");ps=sel}if(selT!==pt){if(selT>=0)setTab("tx");else if(pt>=0&&sel<0)setTab("pj");pt=selT}}};
addEventListener("resize",fit);if(window.ResizeObserver)new ResizeObserver(fit).observe(document.querySelector(".pw"));
var hd=$("hd");$("hp").onclick=function(){hd.showModal()};$("hx").onclick=function(){hd.close()};
document.addEventListener("keydown",function(e){var tg=e.target.tagName;if(tg==="INPUT"||tg==="TEXTAREA"||tg==="SELECT"||!hasV)return;
if(e.key==="?"){hd.showModal();return}
if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();pause();var d=(e.shiftKey?1:1/(S.fps||30))*(e.key==="ArrowLeft"?-1:1);V.currentTime=Math.max(0,Math.min(dur,V.currentTime+d))}});
sync()})();

/* biblioteca de projetos: dashboard, abrir, renomear, duplicar, excluir */
(function(){var LK="cutai-lib",lib=[],stored={},tm=0,ls=false,tr=false,$d=$("db");
function rd(){try{lib=JSON.parse(localStorage.getItem(LK)||"[]")}catch(e){lib=[]}}
function wr(){try{localStorage.setItem(LK,JSON.stringify(lib));svOK(1)}catch(e){svOK(0);toast("Sem espaço para salvar o projeto.")}}
function ik(m,k,v){return new Promise(function(res){try{var r=indexedDB.open("cutai",1);r.onupgradeneeded=function(){r.result.createObjectStore("f")};r.onsuccess=function(){var d=r.result,tx=d.transaction("f",m==="g"?"readonly":"readwrite"),o=tx.objectStore("f"),q=m==="g"?o.get(k):m==="p"?o.put(v,k):o.delete(k);q.onsuccess=function(){res(q.result)};q.onerror=tx.onabort=tx.onerror=function(){res(null)}};r.onerror=function(){res(null)}}catch(e){res(null)}})}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function fd(m){var x=Math.round(m||0);return Math.floor(x/60)+":"+("0"+x%60).slice(-2)}
function nid(){return"p"+Date.now().toString(36)+Math.random().toString(36).slice(2,5)}
var _c=commit;commit=function(){if(S.segs.length&&!S.id)S.id=nid();_c();save()};
function save(){clearTimeout(tm);tm=setTimeout(function(){if(!S.id||!S.segs.length||!hasV)return;if(!S.name){rd();S.name="Projeto "+(lib.length+1)}var c=document.createElement("canvas"),th="";c.width=220;c.height=Math.round(220*H0/W0);try{var cx0=c.getContext("2d");if(V.videoWidth&&V.readyState>1){var k0=Math.max(c.width/V.videoWidth,c.height/V.videoHeight);cx0.drawImage(V,(c.width-V.videoWidth*k0)/2,(c.height-V.videoHeight*k0)/2,V.videoWidth*k0,V.videoHeight*k0)}else cx0.drawImage(C,0,0,c.width,c.height);th=c.toDataURL("image/jpeg",.6)}catch(e){window.cutaiErr&&cutaiErr(e)}
var e={id:S.id,name:S.name||"Projeto sem título",state:JSON.stringify(S),t:Date.now(),d:tot(),w:W0,h:H0,th:th};rd();var i=lib.findIndex(function(x){return x.id===e.id});if(i>=0)lib[i]=e;else lib.push(e);
if(!stored[e.id]&&FILE){stored[e.id]=1;ik("p","v:"+e.id,FILE)}wr()},500)}
function render(){rd();var q=$("dq").value.trim().toLowerCase(),o=$("ds").value,a=lib.filter(function(e){return e.name.toLowerCase().indexOf(q)>-1&&!!e.del===tr});$d.querySelector("h2").textContent=tr?"Lixeira":"Seus projetos";a.sort(function(x,y){return o==="n"?x.name.localeCompare(y.name,"pt-BR"):y.t-x.t});
var h=new Date().getHours();$("dg").textContent=h<12?"Bom dia":h<18?"Boa tarde":"Boa noite";$("dl").className=ls?"ls":"";
$("dl").innerHTML=a.length?a.map(function(e){return'<article class="dc" data-id="'+e.id+'"><button class="th" data-a="'+(tr?"":"o")+'" aria-label="Abrir '+esc(e.name)+'" style="background-image:url('+e.th+')"></button><div class="in"><b>'+esc(e.name)+'</b><span>'+new Date(e.t).toLocaleDateString("pt-BR",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"})+" · "+fd(e.d)+" · "+e.w+"×"+e.h+'</span>'+(tr?'<div class="ac2"><button data-a="s">Restaurar</button><button class="dd" data-a="x">Excluir de vez</button></div>':'<div class="ac2"><button data-a="r">Renomear</button><button data-a="d">Duplicar</button><button class="dd" data-a="x">Excluir</button></div>')+'</div></article>'}).join(""):(tr?'<div class="de"><b>Lixeira vazia</b>Projetos excluídos ficam aqui por 30 dias.</div>':'<div class="de"><b>'+(lib.length?"Nada encontrado":"Nenhum projeto ainda")+'</b>'+(lib.length?"Tente outro nome.":"Importe um vídeo para começar a editar.")+'<br><button class="acc" data-a="n">Importar vídeo</button></div>')}
window.CutAILib={recentes:function(){rd();return lib.filter(function(e){return!e.del}).sort(function(x,y){return(y.t||0)-(x.t||0)}).slice(0,3).map(function(e){return{id:e.id,nome:esc(e.name||"Projeto"),etapa:stg(e)}})},abrir:function(id,wz){open(id,wz)}};
function stg(e){try{var s=JSON.parse(e.state);return s.segs&&s.segs.length>1?"Cortado":s.tw&&s.tw.length?"Transcrito":"Importado"}catch(x){return"Importado"}}
function show(){render();if(window.CutAIWz&&window.CutAIWz.ocultar)window.CutAIWz.ocultar();$d.hidden=false;if(window.CutAIMark)window.CutAIMark();try{if(location.hash!=="#/projetos")history.pushState(null,"","#/projetos")}catch(e){window.cutaiErr&&cutaiErr(e)}}
function hide(){$d.hidden=true;if(window.CutAIMark)window.CutAIMark();try{if(location.hash==="#/projetos"){var w=document.getElementById("wz");history.replaceState(null,"",w&&!w.hidden?"#/importar":"#/editor")}}catch(e){window.cutaiErr&&cutaiErr(e)}}
window.addEventListener("popstate",function(){if(location.hash==="#/projetos"){render();$d.hidden=false}else if(!$d.hidden)$d.hidden=true});
function open(id,wz){rd();var e=lib.find(function(x){return x.id===id});if(!e)return;ik("g","v:"+id).then(function(b){if(!b){toast("Vídeo ausente neste aparelho.");return}try{RS=JSON.parse(e.state)}catch(x){toast("Projeto corrompido.");return}stored[id]=1;hide();$("fi").onchange({target:{files:[b],value:""}});var n=0,iv=setInterval(function(){var z=window.CutAIWz;if(++n>120||(z&&z.pronto()&&window.cutaiResumed!==true)){clearInterval(iv);if(!z||!z.pronto())return;var go=function(){if(wz)z.abrir(4);else z.editor()};setTimeout(go,500);setTimeout(function(){if(wz?!z.visivel():z.visivel())go()},1600)}},150)})}
function ren(id){rd();var e=lib.find(function(x){return x.id===id});if(!e)return;var n=prompt("Nome do projeto",e.name);if(n===null)return;n=n.trim().slice(0,60)||"Projeto sem título";if(S.id===id){S.name=n;commit()}else{try{var st=JSON.parse(e.state);st.name=n;e.state=JSON.stringify(st)}catch(x){window.cutaiErr&&cutaiErr(x)}e.name=n;wr()}rd();render()}
function dup(id){rd();var e=lib.find(function(x){return x.id===id});if(!e)return;ik("g","v:"+id).then(function(b){if(!b){toast("Vídeo não encontrado.");return}var n=nid(),st=JSON.parse(e.state);st.id=n;st.name=(e.name+" (cópia)").slice(0,60);ik("p","v:"+n,b).then(function(){stored[n]=1;rd();lib.push(Object.assign({},e,{id:n,name:st.name,state:JSON.stringify(st),t:Date.now()}));wr();render();toast("Projeto duplicado.")})})}
function del(id){rd();var e=lib.find(function(x){return x.id===id});if(!e)return;if(e.del){window.cfm('Excluir "'+e.name+'" de vez? Isso não pode ser desfeito.',"Excluir",function(){lib=lib.filter(function(x){return x.id!==id});ik("d","v:"+id);wr();render();toast("Excluído definitivamente.")});return}window.cfm('Mover "'+e.name+'" para a lixeira?',"Mover",function(){e.del=Date.now();if(S.id===id)S.id="";wr();render();toast("Movido para a lixeira.")})}
$("dl").onclick=function(e){var b=e.target.closest("[data-a]");if(!b)return;var c=b.closest(".dc"),id=c&&c.dataset.id,a=b.dataset.a;if(a==="o")open(id);else if(a==="w")open(id,true);else if(a==="r")ren(id);else if(a==="d")dup(id);else if(a==="x")del(id);else if(a==="s"){rd();lib.forEach(function(e){if(e.id===id)delete e.del});wr();render();toast("Projeto restaurado.")}else if(a==="n"){hide();window.CutAIWz.inicio()}};
$("dn").onclick=function(){hide();window.CutAIWz.inicio()};$("dx").onclick=hide;$("dq").oninput=render;$("ds").onchange=render;$("dv").onclick=function(){ls=!ls;render()};$("dv").insertAdjacentHTML("beforebegin","<button class=\"ib\" id=\"dtr\" type=\"button\" aria-pressed=\"false\" aria-label=\"Lixeira\"><svg class=\"i\" viewBox=\"0 0 24 24\"><path d=\"M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13\"/></svg></button>");$("dtr").onclick=function(){tr=!tr;$("dtr").setAttribute("aria-pressed",String(tr));render()};
$("asb").insertAdjacentHTML("beforebegin",'<button class="ib" id="hm" aria-label="Meus projetos"><svg class="i" viewBox="0 0 24 24"><path d="M3 11l9-8 9 8M5 10v10h14V10"/></svg></button><button class="ib" id="hs" aria-label="Projeto"><svg class="i" viewBox="0 0 24 24"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4"/></svg></button>');
window.CutAIMark=function(){var d=!$d.hidden;document.documentElement.classList.toggle("ed",!!hasV&&!d);var w=!hasV,k=($("sd")&&$("sd").open)?"bnm":d?"bnp":w?"bni":"bne";["bni","bnp","bne","bnm"].forEach(function(i){var b=$(i);if(b){if(i===k)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")}})};
$("bni").onclick=function(){hide();if(window.CutAIWz&&window.CutAIWz.inicio)window.CutAIWz.inicio();window.CutAIMark&&window.CutAIMark()};
$("bnp").onclick=function(){if($d.hidden)show()};
$("bne").onclick=function(){var z=window.CutAIWz;if(!z||!z.pronto()){toast("Importe um vídeo primeiro.");return}hide();z.editor()};
$("bnm").onclick=function(){var z=window.CutAIWz;if(z&&z.pronto()&&!z.visivel()&&$d.hidden&&window.CutAIEd)window.CutAIEd.open("pj");else $("sto").click()};
$("hm").onclick=function(){var z=window.CutAIWz;if(z&&z.pronto()){save();$("xcd").showModal()}else show()};
$("xcs").onclick=function(){$("xcd").close();show()};$("xcn").onclick=function(){$("xcd").close()};
$("asb").onclick=function(){var z=window.CutAIWz;if(!z||!z.pronto())return;$("edl").innerHTML=z.passos().map(function(p){return'<button type="button" class="edp'+(p.ok?" dn":"")+'" data-p="'+p.i+'"><svg viewBox="0 0 24 24">'+(p.ok?'<path d="M5 12l5 5 9-10"/>':p.ic)+'</svg><span>'+p.n+'</span></button>'}).join("")+'<button type="button" class="edp on" data-p="e" aria-current="step"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/></svg><span>Editor</span></button>';$("edst").showModal()};
$("edl").onclick=function(e){var b=e.target.closest("[data-p]");if(!b)return;$("edst").close();var z=window.CutAIWz;if(b.dataset.p==="e")return;var i=+b.dataset.p;if(i===0)z.inicio();else z.abrir(i)};
$("edx").onclick=function(){$("edst").close()};
$("hs").onclick=function(){document.querySelector("#nv [data-tab=pj]").click()};function fmtMB(b){var m=b/1048576;return m>=1024?(m/1024).toFixed(1).replace(".",",")+" GB":m.toFixed(1).replace(".",",")+" MB"}var sd=$("sd");sd.addEventListener("close",function(){window.CutAIMark&&CutAIMark()});$("sto").onclick=function(){rd();var n=lib.length;$("su").textContent="Projetos salvos: "+n+".";sd.showModal();window.CutAIMark&&CutAIMark();if(navigator.storage&&navigator.storage.estimate)navigator.storage.estimate().then(function(r){$("su").textContent="Armazenamento usado: "+fmtMB(r.usage)+" de "+fmtMB(r.quota)+". Projetos salvos: "+n+"."})};
$("sx").onclick=function(){sd.close()};$("sc").onclick=function(){rd();if(!lib.length)return;window.cfm("Apagar todos os "+lib.length+" projetos salvos? Isso não pode ser desfeito.","Apagar tudo",function(){lib.forEach(function(e){ik("d","v:"+e.id)});lib=[];wr();render();sd.close();toast("Projetos apagados.")})};
addEventListener("keydown",function(e){if(e.key==="Escape"&&!$d.hidden)hide()});
rd();var boot=function(){rd();var cut=Date.now()-2592e6,n0=lib.length;lib=lib.filter(function(e){if(e.del&&e.del<cut){ik("d","v:"+e.id);return false}return true});if(lib.length!==n0)wr();if(window.__h0==="#/projetos"||lib.some(function(e){return!e.del}))show()};
if(!lib.length){try{var o=JSON.parse(localStorage.getItem("cutai5")||"null");if(o&&o.segs&&o.segs.length)idb("g").then(function(b){if(b){o.id=o.id||nid();ik("p","v:"+o.id,b).then(function(){lib.push({id:o.id,name:o.name||"Projeto anterior",state:JSON.stringify(o),t:Date.now(),d:o.segs.reduce(function(a,g){return a+g.b-g.a},0),w:540,h:960,th:""});wr();boot()})}else boot()});else boot()}catch(e){boot()}}else boot()})();


/* resolução de exportação e tempo restante */
(function(){var t0=0;function fm(x){x=Math.max(0,Math.round(x));return Math.floor(x/60)+":"+("0"+x%60).slice(-2)}
$("rsg").onclick=function(e){var b=e.target.closest("[data-rs]");if(b){S.res=+b.dataset.rs;commit();if(S.res>=2160)toast("4K exige muita memória: se falhar, use 1440p.")}};
var _s6=sync;sync=function(){_s6();document.querySelectorAll("#rsg button").forEach(function(b){b.setAttribute("aria-pressed",String(+b.dataset.rs===(+S.res||0)))});var k=RK();$("xi").textContent+=" · "+Math.round(W0*k)+"×"+Math.round(H0*k)+" px"};
setInterval(function(){if(!exp){t0=0;return}if(!t0)t0=Date.now();var el=(Date.now()-t0)/1e3,p=parseFloat($("xb").style.width)/100||0;$("xt").textContent="Decorrido "+fm(el)+(p>.03?" · restante ~"+fm(el*(1-p)/p):"")},500);sync()})();

/* tema + cor do título */
document.querySelectorAll("[data-tcc]").forEach(function(i){i.addEventListener("input",function(){if(S.titles[selT]){S.titles[selT].col=i.value;commit()}})});
/* eventos */
$("ld").onclick=function(e){e.stopPropagation();$("fi").click()};
$("fi").onchange=function(e){var f=e.target.files[0];if(!f)return;if(f.size>2e9){e.target.value="";return toast("Vídeo grande demais. Limite: 2 GB.")}pause();if(!RS)idb("p",f);var _ou=V.src;V.src=URL.createObjectURL(f);if(_ou&&_ou.indexOf("blob:")===0)setTimeout(function(){try{URL.revokeObjectURL(_ou)}catch(e){window.cutaiErr&&cutaiErr(e)}},4000);hasV=false;RMS=null;VO=[];wc=null;V.onloadedmetadata=function(){dur=V.duration;hasV=true;var k=S;S=def();["leg","zoom","script","spd"].forEach(function(p){S[p]=k[p]});S.segs=[{a:0,b:dur}];if(RS){window.cutaiResumed=true;var _rs=RS;RS=null;if(_rs.ver!==3){var _mg=CutAILeg.migrarProjeto(_rs);S=Object.assign(def(),_rs,{leg:_mg.leg,ver:3});["cap","dyn","dys","tpl","tdec","font","f2","tc","ac","size","pos","up","an","ent","cy","cx","rot","op","gl","ls","lhm","sw","sh","sk","per","pid"].forEach(function(f){delete S[f]});try{localStorage.setItem("cutai5.bak",JSON.stringify(_rs))}catch(e){window.cutaiErr&&cutaiErr(e)}toast("Projeto atualizado para o novo editor.")}else{S=Object.assign(def(),_rs)}}H=[];hi=-1;sel=-1;selT=-1;commit();V.currentTime=0;$("em").hidden=true;thumbs();ANP=analyze(f);FILE=f};V.onerror=function(){toast("Não consegui abrir este vídeo.")};e.target.value=""};
$("sw").onclick=function(){if(!hasV)return;playing?pause():play()};$("pp").onclick=function(){if(!hasV)return toast("Adicione um vídeo primeiro.");playing?pause():play()};
$("un").onclick=function(){go(-1)};$("re").onclick=function(){go(1)};$("ex").onclick=function(){if(!hasV)return toast("Adicione um vídeo primeiro.");sync();if($("xnm")&&!$("xnm").value)$("xnm").value=(S.name||"cutai-edicao").replace(/[\\/:*?"<>|]+/g,"-");$("xs").hidden=false};
function xsClose(){$("xs").hidden=true}
$("xno").onclick=xsClose;$("xgo").onclick=function(){xsClose();exportV()};
$("xs").addEventListener("pointerdown",function(e){if(e.target===$("xs"))xsClose()});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!$("xs").hidden)xsClose()});
$("sh").addEventListener("click",function(e){if(e.target.closest("button"))return;$("pn").classList.toggle("bg")});$("xc").onclick=function(){if(exp){exp.cancel=true;try{exp.stop()}catch(e){window.cutaiErr&&cutaiErr(e)}pause();toast("Exportação cancelada.")}};
$("tsel").onclick=function(){tool="sel";sync()};$("trz").onclick=function(){tool=tool==="raz"?"sel":"raz";sync();if(tool==="raz")toast("Lâmina ativa: toque para cortar.")};$("tsp").onclick=function(){splitAt(t)};$("tdl").onclick=del;
var down=false,PX0=0,PT0=0,sx=function(e){var r=TL.getBoundingClientRect();return Math.max(0,Math.min(dur,CP?OP(EP(t)+(e.clientX-r.left-r.width/2)/PXS):OP((e.clientX-r.left)/r.width*tot())))};
TL.onpointerdown=function(e){if(!hasV)return;if(CP&&gbHit(e))return;TL.setPointerCapture(e.pointerId);var x=sx(e),px=CP?PXS:TL.getBoundingClientRect().width/dur;if(tool==="raz"){V.currentTime=x;t=x;splitAt(x);return}ed=null;var g=S.segs[sel];if(g){if(Math.abs(x-g.a)*px<22)ed=[sel,"a"];else if(Math.abs(x-g.b)*px<22)ed=[sel,"b"]}down=true;PX0=e.clientX;PT0=V.currentTime;if(CP&&playing)pause();if(ed&&g)EH=ed[1]==="a"?g.a:g.b;if(ed)return;var _si=segAt(x);if(e.shiftKey&&_si>=0){var _k=selSet.indexOf(_si);if(_k>=0)selSet.splice(_k,1);else selSet.push(_si);sel=_si;sync();tlAccSync();return}sel=_si;selSet=_si>=0?[_si]:[];if(!CP)V.currentTime=x;sync();tlAccSync()};
TL.onpointermove=function(e){if(!down)return;var x=sx(e);if(ed){if(CP)x=Math.max(0,Math.min(dur,OP(EP(EH)+(e.clientX-PX0)/PXS)));x=qF(snapVal(x));var g=S.segs[ed[0]],p=S.segs[ed[0]-1],n=S.segs[ed[0]+1],_o=ed[1]==="a"?g.a:g.b;if(ed[1]==="a")g.a=Math.max(p?p.b:0,Math.min(x,g.b-.2));else g.b=Math.min(n?n.a:dur,Math.max(x,g.a+.2));V.currentTime=ed[1]==="a"?g.a:g.b;var _nv=ed[1]==="a"?g.a:g.b;tlBub((ed[1]==="a"?"Início ":"Fim ")+tlFmt(_nv)+" · "+(_nv-_o>=0?"+":"")+tlFmt(_nv-_o).replace(" s","")+" s · duração "+tlFmt(g.b-g.a));return}V.currentTime=CP?OP(EP(PT0)-(e.clientX-PX0)/PXS):x};TL.onpointerup=TL.onpointercancel=function(){if(ed){var _g=S.segs[ed[0]],_e=ed[1];ed=null;wc=null;tlBub(null);commit();if(_g)toast((_e==="a"?"Início ":"Fim ")+tlFmt(_e==="a"?_g.a:_g.b)+", duração "+tlFmt(_g.b-_g.a)+".")}down=false};
document.querySelectorAll("#nv button").forEach(function(b){b.onclick=function(){var A=$("app"),o=A.classList.contains("open");
  /* Fase 12: data-goto rola até a seção (ex.: Áudio -> #aud); data-sub abre a sub-aba do painel. */
  if(o&&tab===b.dataset.tab&&!b.dataset.goto&&!b.dataset.sub){A.classList.remove("open");return}
  setTab(b.dataset.tab);A.classList.add("open");
  /* "Áudio" abre a folha Editar rolada até a seção: o título e as abas acompanham. */
  var _pn=$("pn"),_st=$("sht");if(_pn){if(b.dataset.goto==="aud")_pn.setAttribute("data-goto","aud");else _pn.removeAttribute("data-goto")}if(_st&&b.dataset.goto==="aud")_st.textContent="Áudio";
  if(b.dataset.goto){var _g=document.getElementById(b.dataset.goto);if(_g)setTimeout(function(){_g.scrollIntoView({block:"start"})},60)}
  if(b.dataset.sub){setTimeout(function(){
    var _bar=document.querySelector('.pa[data-p="'+b.dataset.tab+'"] .csub [data-u="'+b.dataset.sub+'"]');
    if(_bar)_bar.click();
  },60)}
}});
document.querySelectorAll("[data-k]").forEach(function(e){e.addEventListener("input",function(){var k=e.dataset.k;S[k]=e.type==="checkbox"?e.checked:e.type==="range"?+e.value:e.value;if(k==="script")wc=null;var o=e.nextElementSibling;if(o&&o.tagName==="OUTPUT")o.textContent=e.value});e.addEventListener("change",commit)});
document.querySelectorAll("[data-s]").forEach(function(b){b.onclick=function(){S[b.dataset.s]=b.dataset.v;commit()}});
$("mp").oninput=function(){minP=+this.value;this.nextElementSibling.textContent=f1(minP)+" s"};$("bnv").oninput=function(){bestN=+this.value;this.nextElementSibling.textContent=bestN+" s"};
$("btr").onclick=function(){var L=detectCuts();if(!L){ask("Tira os silêncios");return}if(!L.length){toast("Nada a cortar: a fala já está limpa.");return}crOpen(L)};$("bbs").onclick=function(){ask("Deixe só os melhores "+bestN+" segundos")};$("brs").onclick=function(){if(!hasV)return toast("Adicione um vídeo primeiro.");restore();commit();toast("Vídeo completo restaurado.")};
$("tia").onclick=function(){if(!hasV)return toast("Adicione um vídeo primeiro.");if(addT($("ti").value)){$("ti").value="";commit();toast("Título adicionado.")}else toast("Escreva o texto do título.")};
$("af").onsubmit=function(e){e.preventDefault();var q=$("aq").value.trim();if(!q){toast("Escreva o que você quer fazer. Ex.: “tira os silêncios”.");$("aq").focus();return}$("aq").value="";ask(q)};
document.querySelectorAll("#qp button").forEach(function(b){b.onclick=function(){ask(b.dataset.q)}});
document.addEventListener("keydown",function(e){var tg=e.target.tagName;if(tg==="INPUT"||tg==="TEXTAREA")return;var m=e.metaKey||e.ctrlKey;if(m&&e.key.toLowerCase()==="a"&&hasV&&words().length){e.preventDefault();cAll();return}if(m&&e.key.toLowerCase()==="z"){e.preventDefault();go(e.shiftKey?1:-1)}else if(e.code==="Space"){e.preventDefault();playing?pause():play()}else if(e.key==="s"||e.key==="S")splitAt(t);else if(e.key==="Delete"||e.key==="Backspace"){if(e.shiftKey){if(sel<0)return toast("Toque num trecho para apagar com ripple.");var _g=S.segs[sel],_d=_g.b-_g.a;S.segs.splice(sel,1);for(var _i=sel;_i<S.segs.length;_i++){S.segs[_i].a-=_d;S.segs[_i].b-=_d}sel=-1;selSet=[];commit();toast("Trecho apagado e vão fechado (ripple).")}else del()}else if(e.key==="d"||e.key==="D")dupClip();else if(e.key===",")nudgeClip(-1/(S.fps||30));else if(e.key===".")nudgeClip(1/(S.fps||30));else if(e.key==="<")nudgeClip(-1);else if(e.key===">")nudgeClip(1);else if(e.key==="[")cutJump(-1);else if(e.key==="]")cutJump(1);else if(e.key==="+"||e.key==="="){PXS=Math.min(320,PXS*1.4);tld()}else if(e.key==="-"||e.key==="_"){PXS=Math.max(24,PXS/1.4);tld()}else if(e.key==="0"){PXS=Math.max(24,Math.min(320,20*(S.fps||30)));tld();toast("Zoom até o quadro.")}else if(e.key==="n"||e.key==="N"){S.snap=S.snap===0?1:0;commit();toast(S.snap===0?"Ímã desligado.":"Ímã ligado.")}else if(e.key==="m"||e.key==="M"){if(e.shiftKey)nextMark();else addMark()}else if(e.key==="ArrowUp"||e.key==="ArrowDown"){e.preventDefault();if(!S.segs.length)return;sel=sel<0?0:Math.max(0,Math.min(S.segs.length-1,sel+(e.key==="ArrowDown"?1:-1)));selSet=[sel];V.currentTime=S.segs[sel].a;t=V.currentTime;sync();tlAccSync();toast("Clipe "+(sel+1)+" de "+S.segs.length+", início "+tlFmt(S.segs[sel].a)+".")}});
/* ===== mídia: áudio extra, filtros, camada extra, capa, conferência ===== */
var AB={},PV=null,MS=[],MG=null,mRef=null,CVimg=null,FXOK=(function(){try{var c=document.createElement("canvas").getContext("2d");c.filter="grayscale(1)";return c.filter==="grayscale(1)"}catch(e){return false}})();
var FXP={none:{},viv:{co:12,sa:35,br:4},cin:{co:18,sa:-12,te:-14,vg:35},que:{te:30,sa:10,br:4},fri:{te:-30,sa:-6},pb:{sa:-100,co:14},vin:{sa:-28,te:20,co:-8,vg:30},sua:{co:-14,br:8,sa:-10}};
var FXN=[["none","Original"],["viv","Vívido"],["cin","Cinema"],["que","Quente"],["fri","Frio"],["pb","P&B"],["vin","Vintage"],["sua","Suave"]];
function dlF(b,nm){(window.claude&&claude.use?claude.use("downloads"):Promise.resolve(null)).then(function(d){if(!d){var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=nm;a.click();setTimeout(function(){try{URL.revokeObjectURL(a.href)}catch(e){window.cutaiErr&&cutaiErr(e)}},60000);return}return d.save({filename:nm,data:b})}).catch(function(){toast("Não foi possível salvar.")})}
/* fades */
function fadeF(){var e=et(V.currentTime||0),T=tot(),fi=+S.fi||0,fo=+S.fo||0,f=1;if(fi>0)f=Math.min(f,e/fi);if(fo>0)f=Math.min(f,(T-e)/fo);return Math.max(0,Math.min(1,f))}
/* filtros */
function fxP(fl){var main=fl===undefined;fl=fl||S.fl||{};var p=FXP[fl.p]||{},k=(fl.i==null?100:fl.i)/100,o={};["br","co","sa","te","sh","vg"].forEach(function(q){o[q]=(p[q]||0)*k+(+fl[q]||0)});if(main)qFx(o);return o}
var QCMP=false;
function qFx(o){o.shq=0;if(QCMP||!(S.sq||S.up2))return;var k=(S.qs==null?50:S.qs)/100,lock=S.idl!==0,br=0,co=0,sa=0,sh=0;if(S.sq){br+=3*k;co+=8*k;sa+=9*k;sh+=14*k}if(S.up2)sh+=18*k;if(lock){co=Math.min(co,8);sa=Math.min(sa,8);sh=Math.min(sh,26)}else{br*=1.5;co*=1.5;sa*=1.5;sh*=1.5}o.br+=br;o.co+=co;o.sa+=sa;o.sh+=sh;o.shq=sh}
function fxZ(o){return !o.br&&!o.co&&!o.sa&&!o.te&&!o.sh&&!o.vg}
function FXp(c){var o=fxP();if(FXOK&&(o.br||o.co||o.sa))c.filter="brightness("+(1+o.br/100)+") contrast("+(1+o.co/100)+") saturate("+(1+o.sa/100)+")"}
function fxSharp(c,a){try{var w=c.canvas.width,h=c.canvas.height,im=c.getImageData(0,0,w,h),s=im.data,o=new Uint8ClampedArray(s),k=a*.9;for(var y=1;y<h-1;y++)for(var x=1;x<w-1;x++){var i=(y*w+x)*4;for(var q=0;q<3;q++){var v=s[i+q],n=s[i+q-4]+s[i+q+4]+s[i+q-w*4]+s[i+q+w*4];o[i+q]=v+k*(4*v-n)}}im.data.set(o);c.putImageData(im,0,0)}catch(e){window.cutaiErr&&cutaiErr(e)}}
function FXq(c,w,h,o,main){if(fxZ(o))return;c.save();
if(!FXOK){if(o.br){c.globalAlpha=Math.min(.5,Math.abs(o.br)/100*1.2);c.fillStyle=o.br>0?"#fff":"#000";c.fillRect(0,0,w,h);c.globalAlpha=1}if(o.sa<0){c.globalCompositeOperation="saturation";c.globalAlpha=Math.min(1,-o.sa/100);c.fillStyle="#808080";c.fillRect(0,0,w,h)}c.globalCompositeOperation="source-over";c.globalAlpha=1}
if(o.te){c.globalCompositeOperation="soft-light";c.globalAlpha=Math.min(1,Math.abs(o.te)/60);c.fillStyle=o.te>0?"#ff9a2e":"#2e8fff";c.fillRect(0,0,w,h)}
if(o.vg){c.globalCompositeOperation="source-over";c.globalAlpha=1;var g=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.25,w/2,h/2,Math.max(w,h)*.7);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,0,"+Math.min(.9,o.vg/100*1.1)+")");c.fillStyle=g;c.fillRect(0,0,w,h)}
c.restore();var sh0=o.sh-((playing&&!exp)?(o.shq||0):0);if(main&&sh0>0)fxSharp(c,sh0/100)}
var FXF=null,FXk="";
function fxFrame(){if(!hasV||!V.src||FXk===V.src)return;FXk=V.src;FXF=null;var v=document.createElement("video"),dn=false;v.muted=true;v.playsInline=true;v.setAttribute("playsinline","");v.preload="auto";
function fin(){if(dn)return;dn=true;try{if(v.videoWidth){var c=document.createElement("canvas");c.width=144;c.height=192;var g=c.getContext("2d"),k=Math.max(144/v.videoWidth,192/v.videoHeight);g.drawImage(v,(144-v.videoWidth*k)/2,(192-v.videoHeight*k)/2,v.videoWidth*k,v.videoHeight*k);FXF=c;var gg=$("mfg");if(gg)gg._vt=null;fxThumbs()}}catch(e){window.cutaiErr&&cutaiErr(e)}try{v.removeAttribute("src");v.load()}catch(e){window.cutaiErr&&cutaiErr(e)}}
v.addEventListener("loadeddata",function(){try{var d=v.duration||2;v.currentTime=Math.max(0,Math.min(d*.35,d-.1))}catch(e){fin()}});v.addEventListener("seeked",fin);v.addEventListener("error",function(){dn=true});setTimeout(fin,6000);v.src=V.src;try{v.load()}catch(e){window.cutaiErr&&cutaiErr(e)}}
function fxThumbs(){var g=$("mfg");if(!g)return;if(!g.children.length){FXN.forEach(function(q){var b=document.createElement("button");b.type="button";b.dataset.flp=q[0];b.setAttribute("aria-label","Filtro "+q[1]);b.innerHTML='<canvas width="144" height="192"></canvas><span>'+q[1]+'</span>';g.appendChild(b)})}
if(!hasV||!V.videoWidth||tab!=="an")return;fxFrame();var SR=FXF||(V.readyState>1?V:null);if(!SR)return;var SW=SR.videoWidth||SR.width,SH=SR.videoHeight||SR.height,vt=FXF?-1:V.currentTime;if(g._vt===vt&&g._n===S.id&&g._f===!!FXF)return;g._vt=vt;g._n=S.id;g._f=!!FXF;g.querySelectorAll("button").forEach(function(b){var cv=b.firstChild,c=cv.getContext("2d"),s=Math.max(144/SW,192/SH),o=fxP({p:b.dataset.flp,i:100});c.clearRect(0,0,144,192);if(FXOK&&(o.br||o.co||o.sa))c.filter="brightness("+(1+o.br/100)+") contrast("+(1+o.co/100)+") saturate("+(1+o.sa/100)+")";c.drawImage(SR,(144-SW*s)/2,(192-SH*s)/2,SW*s,SH*s);c.filter="none";FXq(c,144,192,o,0)})}
/* camada extra */
function PIPd(){if(!PV||!S.pp)return;var p=S.pp,iw=PV.videoWidth||PV.naturalWidth,ih=PV.videoHeight||PV.naturalHeight;if(!iw||!ih)return;var w=W0*p.s/100,h=w*ih/iw;X.save();X.globalAlpha=Math.max(.05,p.o/100);X.translate(W0*p.x/100,H0*p.y/100);rrC(X,-w/2,-h/2,w,h,14);X.clip();try{X.drawImage(PV,-w/2,-h/2,w,h)}catch(e){window.cutaiErr&&cutaiErr(e)}X.restore()}
/* áudio extra */
function mStop(){MS.forEach(function(s){try{s.stop()}catch(e){window.cutaiErr&&cutaiErr(e)}});MS=[];mRef=null}
function mStart(){mStop();if(exp)return;if(!hasV||!S.au||!S.au.length||!AC)return;audio();if(!AC||!GN||!DST)return;if(!MG){MG=AC.createGain();MG.connect(GN);MG.connect(DST)}var e0=et(V.currentTime);S.au.forEach(function(c){var b=AB[c.id];if(!b)return;var off=e0-c.s;if(off>=b.duration)return;var s=AC.createBufferSource();s.buffer=b;var g=AC.createGain();g.gain.value=(c.v==null?100:c.v)/100;s.connect(g);g.connect(MG);s.start(AC.currentTime+Math.max(0,-off),Math.max(0,off));MS.push(s)});mRef={c:AC.currentTime,e:e0}}
var _pl=play,_pa=pause;play=function(){_pl();if(hasV)mStart()};pause=function(){_pa();mStop()};
function audUp(){if(exp)return;if(MG)MG.gain.value=S.mu?0:fadeF();if(playing&&mRef&&AC&&Math.abs(AC.currentTime-mRef.c+mRef.e-et(V.currentTime))>.3)mStart();
if(PV&&PV.tagName==="VIDEO"&&PV.duration){var e=et(V.currentTime)%PV.duration;if(playing){if(PV.paused)PV.play().catch(function(){});if(Math.abs(PV.currentTime-e)>.35)PV.currentTime=e}else{if(!PV.paused)PV.pause();if(Math.abs(PV.currentTime-e)>.1)PV.currentTime=e}}}
function aDec(buf,ctx){return new Promise(function(r,j){var p=ctx.decodeAudioData(buf,r,j);if(p&&p.catch)p.catch(j)})}
async function aAdd(f){if(!hasV)return toast("Adicione um vídeo primeiro.");if(f.size>2e8)return toast("Arquivo de áudio grande demais.");try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();var b=await aDec(await f.arrayBuffer(),AC),id="a"+Date.now();AB[id]=b;S.au=S.au||[];S.au.push({id:id,n:f.name.slice(0,28),s:Math.round(et(V.currentTime)*10)/10,v:100});commit();if(playing)mStart();toast("Áudio adicionado no cursor.")}catch(e){toast("Não consegui abrir este áudio.")}}
function wavEnc(ab){var n=ab.length,ch=ab.numberOfChannels,sr=ab.sampleRate,buf=new ArrayBuffer(44+n*ch*2),v=new DataView(buf),w=function(o,s){for(var i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};w(0,"RIFF");v.setUint32(4,36+n*ch*2,true);w(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,ch,true);v.setUint32(24,sr,true);v.setUint32(28,sr*ch*2,true);v.setUint16(32,ch*2,true);v.setUint16(34,16,true);w(36,"data");v.setUint32(40,n*ch*2,true);var d=[];for(var c=0;c<ch;c++)d.push(ab.getChannelData(c));var o=44;for(var i=0;i<n;i++)for(c=0;c<ch;c++){var x=Math.max(-1,Math.min(1,d[c][i]));v.setInt16(o,x<0?x*32768:x*32767,true);o+=2}return new Blob([buf],{type:"audio/wav"})}
async function aRender(){var sr=44100,T=Math.max(.1,tot()),oc=new OfflineAudioContext(2,Math.ceil(T*sr),sr),src=await aDec(await FILE.arrayBuffer(),oc),mg=oc.createGain();
/* Fase 14: normalização de volume (alvo ~-14 LUFS p/ redes sociais, via RMS da fala) + limitador contra estouro */
var loudG=1;if(S.loud!==0){try{var d0=src.getChannelData(0),sum=0,cnt=0;S.segs.forEach(function(g){var i0=Math.floor(g.a*src.sampleRate),i1=Math.min(d0.length,Math.ceil(g.b*src.sampleRate));for(var i=i0;i<i1;i+=4){var _av=Math.abs(d0[i]);if(_av>.012){sum+=d0[i]*d0[i];cnt++}}});
var rms=cnt?Math.sqrt(sum/cnt):0;if(rms>0.0005){loudG=Math.pow(10,(-15-20*Math.log10(rms))/20);loudG=Math.max(.25,Math.min(4,loudG))}}catch(e){window.cutaiErr&&cutaiErr(e)}}
var lim=oc.createDynamicsCompressor();lim.threshold.value=-1.5;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.002;lim.release.value=.12;
if(S.voz!==0){var hp=oc.createBiquadFilter();hp.type="highpass";hp.frequency.value=80;hp.Q.value=.7;
var cp=oc.createDynamicsCompressor();cp.threshold.value=-18;cp.knee.value=18;cp.ratio.value=3;cp.attack.value=.004;cp.release.value=.18;
mg.connect(hp);hp.connect(cp);cp.connect(lim)}else mg.connect(lim);
lim.connect(oc.destination);
var fi=+S.fi||0,fo=+S.fo||0;mg.gain.setValueAtTime((fi>0?0:1)*loudG,0);if(fi>0)mg.gain.linearRampToValueAtTime(loudG,fi);if(fo>0){mg.gain.setValueAtTime(loudG,Math.max(fi,T-fo));mg.gain.linearRampToValueAtTime(0,T)}
/* Fase 14: micro-fade de 12 ms em toda emenda (crossfade) + J-cut opcional (áudio da próxima fala entra antes do corte de vídeo) */
var pos=0,J=Math.min(+S.jc||0,.066),segPos=[];S.segs.forEach(function(g,gi){var sp=g.sp||1,s=oc.createBufferSource();s.buffer=src;s.playbackRate.value=sp;var gg=oc.createGain();var vol=g.vol==null?1:g.vol;
var dur2=(g.b-g.a)/sp,ant=(gi>0&&J>0)?Math.min(J,g.a,0.8):0,st=Math.max(0,pos-ant),off=g.a-ant*sp;
gg.gain.setValueAtTime(0,st);gg.gain.linearRampToValueAtTime(vol,st+Math.max(.012,ant));
gg.gain.setValueAtTime(vol,Math.max(st+.012,pos+dur2-.012));gg.gain.linearRampToValueAtTime(0,pos+dur2);
s.connect(gg);gg.connect(mg);s.start(st,off,(g.b-off));segPos.push([pos,pos+dur2]);pos+=dur2+(g.hold||0)});
/* Fase 14: ducking — música abaixa ~12 dB sob a fala */
(S.au||[]).forEach(function(c){var b=AB[c.id];if(!b)return;var s=oc.createBufferSource();s.buffer=b;var gg=oc.createGain();var base=(c.v==null?100:c.v)/100;gg.gain.value=base;
if(S.duck!==0&&segPos.length){segPos.forEach(function(p){gg.gain.setTargetAtTime(base*.25,Math.max(0,p[0]-.08),.05);gg.gain.setTargetAtTime(base,p[1]+.05,.12)})}
s.connect(gg);gg.connect(mg);s.start(c.s)});
return oc.startRendering()}
async function aExtract(){if(!hasV||!FILE)return toast("Adicione um vídeo primeiro.");var bt=$("aex");bt.disabled=true;toast("Extraindo áudio…");try{var ab=await aRender();dlF(wavEnc(ab),(S.name||"cutai")+"-audio.wav");toast("Áudio extraído.")}catch(e){toast("Este vídeo não tem áudio para extrair.")}bt.disabled=false}
/* capa */
function cvDraw(){var cv=$("cvp");if(!cv)return;var c=cv.getContext("2d"),w=cv.width,h=cv.height;c.clearRect(0,0,w,h);if(!CVimg){c.fillStyle="#222";c.fillRect(0,0,w,h);return}c.drawImage(CVimg,0,0,w,h);cvTxt(c,w,h)}
function cvTxt(c,w,h){var q=S.cv;if(!q||!q.tx)return;var sz=Math.round(w*.11);c.save();c.font="800 "+sz+"px Sora,system-ui,sans-serif";c.textAlign="center";c.textBaseline="middle";c.lineJoin="round";c.lineWidth=sz*.22;c.strokeStyle="#000";c.fillStyle="#fff";var words=q.tx.split(" "),L=[],cur="";words.forEach(function(x){var n=cur?cur+" "+x:x;if(c.measureText(n).width>w*.86&&cur){L.push(cur);cur=x}else cur=n});if(cur)L.push(cur);var y0=h*(q.py==null?50:q.py)/100-(L.length-1)*sz*.6;L.forEach(function(l,i){c.strokeText(l,w/2,y0+i*sz*1.2);c.fillText(l,w/2,y0+i*sz*1.2)});c.restore()}
function cvGrab(){if(!hasV)return toast("Adicione um vídeo primeiro.");var h1=S.hc,h2=S.ht;S.hc=true;S.ht=true;draw();var o=document.createElement("canvas");o.width=C.width;o.height=C.height;o.getContext("2d").drawImage(C,0,0);S.hc=h1;S.ht=h2;draw();CVimg=o;S.cv=Object.assign({tx:"",py:50},S.cv||{});S.cv.t=V.currentTime;commit();cvDraw();toast("Quadro escolhido para a capa.")}
function cvSave(){if(!CVimg)return toast("Escolha o quadro da capa.");var o=document.createElement("canvas");o.width=CVimg.width;o.height=CVimg.height;var c=o.getContext("2d");c.drawImage(CVimg,0,0);cvTxt(c,o.width,o.height);o.toBlob(function(b){if(b)dlF(b,(S.name||"cutai")+"-capa.png")},"image/png")}
/* conferência do arquivo exportado */
function vfy(b){try{var v=document.createElement("video"),u=URL.createObjectURL(b),e=tot(),fin=function(){var d=v.duration,ok=isFinite(d)&&Math.abs(d-e)<=Math.max(1.5,e*.08),m=$("xi");if(m)m.textContent=ok?"Conferido: "+f1(d)+" s, igual à prévia.":"Atenção: o arquivo tem "+f1(d)+" s e a prévia "+f1(e)+" s.";URL.revokeObjectURL(u)};v.preload="metadata";v.muted=true;v.onloadedmetadata=function(){if(v.duration===Infinity){v.onseeked=fin;v.currentTime=1e7}else fin()};v.onerror=function(){URL.revokeObjectURL(u)};v.src=u}catch(er){window.cutaiErr&&cutaiErr(er)}}
/* 4K só quando o aparelho aguenta */
function bigOK(r){try{var k=r/Math.min(W0,H0),c=document.createElement("canvas");c.width=Math.round(W0*k);c.height=Math.round(H0*k);var x=c.getContext("2d");x.fillRect(0,0,4,4);return x.getImageData(0,0,1,1).data[3]===255}catch(e){return false}}
/* interface */
function mSet(i,v){var e=$(i);if(!e)return;if(e.type==="checkbox")e.checked=!!v;else if(e!==document.activeElement)e.value=v;var o=e.nextElementSibling;if(o&&o.tagName==="OUTPUT"){var val=e.value;if(i==="afi"||i==="afo")o.textContent=String(val).replace(".",",")+" s";else if(i==="tsw")o.textContent=val==0?"Sem contorno":val<5?"Fino":val<9?"Médio":"Grosso";else if(i==="tsh")o.textContent=val==0?"Sem sombra":val<10?"Suave":val<20?"Média":"Forte";else o.textContent=val+"%"}}
function mediaSync(){mSet("afi",S.fi||0);mSet("afo",S.fo||0);var L=$("all");if(L){var h="";(S.au||[]).forEach(function(c,i){h+='<div class="r"><span>'+esc(c.n)+" · "+fmt(c.s)+(AB[c.id]?"":" (arquivo ausente)")+'</span><input type="range" min="0" max="150" value="'+(c.v==null?100:c.v)+'" data-av="'+i+'" aria-label="Volume de '+esc(c.n)+'"><button class="ib" type="button" data-ad="'+i+'" aria-label="Remover '+esc(c.n)+'"><svg class="i"><use href="#i-trash"/></svg></button></div>'});if(L._h!==h){L._h=h;L.innerHTML=h}}
var f=S.fl||{p:"none",i:100};mSet("mfi",f.i==null?100:f.i);["br","co","sa","te","sh","vg"].forEach(function(k){mSet("m"+k,f[k]||0)});document.querySelectorAll("#mfg [data-flp]").forEach(function(b){b.setAttribute("aria-pressed",String((f.p||"none")===b.dataset.flp))});fxThumbs();
var p=S.pp;$("mpr").disabled=!p;["s","o","x","y"].forEach(function(k){mSet("mp"+k,p?p[k]:({s:38,o:100,x:72,y:22})[k])});
var T=S.titles[selT];if(T){var fn=$("tfn");if(fn!==document.activeElement)fn.value=T.f||"Sora";mSet("tsw",T.sw||0);mSet("tsh",T.sh||0);mSet("top",T.op==null?100:T.op);mSet("tbg",T.bg!==false);document.querySelectorAll("#tan [data-ta]").forEach(function(b){b.setAttribute("aria-pressed",String((T.an||"pop")===b.dataset.ta))})}
var q=S.cv||{};if($("cvt")!==document.activeElement)$("cvt").value=q.tx||"";document.querySelectorAll("#cvg [data-cv2]").forEach(function(b){b.setAttribute("aria-pressed",String(+b.dataset.cv2===(q.py==null?50:q.py)))});cvDraw()}
var _sm=sync;sync=function(){_sm();mediaSync()};
(function(){
function bind(id,fn,ch){var e=$(id);e.addEventListener("input",function(){fn(e);var o=e.nextElementSibling;if(o&&o.tagName==="OUTPUT")o.textContent=e.value;if(e.type==="checkbox")commit()});if(ch!==false)e.addEventListener("change",commit)}
bind("afi",function(e){S.fi=+e.value});bind("afo",function(e){S.fo=+e.value});
$("amu").onclick=function(){$("afl").click()};$("afl").onchange=function(e){var f=e.target.files[0];e.target.value="";if(f)aAdd(f)};$("aex").onclick=aExtract;
$("all").addEventListener("input",function(e){var i=e.target.dataset.av;if(i==null)return;S.au[+i].v=+e.target.value});$("all").addEventListener("change",function(){commit();if(playing)mStart()});
$("all").addEventListener("click",function(e){var b=e.target.closest("[data-ad]");if(!b)return;var c=S.au.splice(+b.dataset.ad,1)[0];if(c)delete AB[c.id];commit();if(playing)mStart()});
$("mfg").addEventListener("click",function(e){var b=e.target.closest("[data-flp]");if(!b)return;S.fl=Object.assign({p:"none",i:100},S.fl||{},{p:b.dataset.flp});commit()});
bind("mfi",function(e){S.fl=Object.assign({p:"none",i:100},S.fl||{});S.fl.i=+e.value});
document.querySelectorAll("[data-fx]").forEach(function(e){e.addEventListener("input",function(){S.fl=Object.assign({p:"none",i:100},S.fl||{});S.fl[e.dataset.fx]=+e.value;var o=e.nextElementSibling;if(o)o.textContent=e.value});e.addEventListener("change",commit)});
$("mfr").onclick=function(){S.fl=null;commit()};
$("mpa").onclick=function(){$("mpf").click()};$("mpf").onchange=function(e){var f=e.target.files[0];e.target.value="";if(!f)return;if(f.size>3e8)return toast("Arquivo grande demais.");var u=URL.createObjectURL(f),im=f.type.indexOf("image")===0,el=im?new Image():document.createElement("video");if(!im){el.muted=true;el.loop=true;el.playsInline=true;el.setAttribute("playsinline","");el.preload="auto"}el.onerror=function(){toast("Não consegui abrir este arquivo.")};el.src=u;PV=el;S.pp={x:72,y:22,s:38,o:100,k:im?"i":"v",n:f.name.slice(0,24)};commit()};
document.querySelectorAll("[data-pp]").forEach(function(e){e.addEventListener("input",function(){if(!S.pp)return;S.pp[e.dataset.pp]=+e.value;var o=e.nextElementSibling;if(o)o.textContent=e.value});e.addEventListener("change",commit)});
$("mpr").onclick=function(){PV=null;S.pp=null;commit()};
function tt(fn){var T=S.titles[selT];if(T)fn(T)}
$("tfn").addEventListener("change",function(){var f=this.value;tt(function(T){T.f=f});try{document.fonts.load('800 40px "'+f+'"')}catch(e){window.cutaiErr&&cutaiErr(e)}commit()});
bind("tsw",function(e){tt(function(T){T.sw=+e.value})});bind("tsh",function(e){tt(function(T){T.sh=+e.value})});bind("top",function(e){tt(function(T){T.op=+e.value})});
$("tbg").addEventListener("change",function(){var v=this.checked;tt(function(T){T.bg=v});commit()});
$("tan").addEventListener("click",function(e){var b=e.target.closest("[data-ta]");if(!b)return;tt(function(T){T.an=b.dataset.ta});commit()});
$("cvu").onclick=cvGrab;$("cvd").onclick=cvSave;$("cvt").addEventListener("input",function(){S.cv=Object.assign({py:50},S.cv||{});S.cv.tx=this.value;cvDraw()});$("cvt").addEventListener("change",commit);
$("cvg").addEventListener("click",function(e){var b=e.target.closest("[data-cv2]");if(!b)return;S.cv=Object.assign({tx:""},S.cv||{});S.cv.py=+b.dataset.cv2;commit()});
document.querySelectorAll("#rsg [data-rs]").forEach(function(b){if(+b.dataset.rs>=1440&&!bigOK(+b.dataset.rs)){b.disabled=true;b.title="Este aparelho não aguenta"}});
})();
msg("Como posso ajudar?","a");
setTab("ai");commit();requestAnimationFrame(loop);

$("gs").onclick=function(){if(!hasV)return;V.currentTime=S.segs.length?S.segs[0].a:0;t=V.currentTime};
$("ge").onclick=function(){if(!hasV)return;var g=S.segs[S.segs.length-1];V.currentTime=g?Math.max(g.a,g.b-.05):dur;t=V.currentTime};
/* Fase 13b: iPhone não tem requestFullscreen em elementos; sem ele (ou se falhar), usamos tela cheia do próprio app (prévia sobre tudo) */
function gfx(on){document.documentElement.classList.toggle("pfs",on);var x=$("gfx");if(on&&!x){x=document.createElement("button");x.id="gfx";x.type="button";x.className="ib";x.setAttribute("aria-label","Sair da tela cheia");x.innerHTML='<svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';x.onclick=function(ev){ev.stopPropagation();gfx(false)};$("sw").appendChild(x)}}
addEventListener("keydown",function(ev){if(ev.key==="Escape"&&document.documentElement.classList.contains("pfs"))gfx(false)});
$("gf").onclick=function(){var e=$("sw"),f=e.requestFullscreen||e.webkitRequestFullscreen;if(!f)return gfx(true);try{var r=f.call(e);if(r&&r.catch)r.catch(function(){gfx(true)})}catch(x){gfx(true)}};
Array.prototype.forEach.call(document.querySelectorAll(".t"),function(h){var n=h.nextElementSibling;if(!n||!/\b(g|card)\b/.test(n.className))return;h.setAttribute("role","button");h.tabIndex=0;h.setAttribute("aria-expanded","true");var tg=function(){var c=h.classList.toggle("cl");h.setAttribute("aria-expanded",c?"false":"true")};h.onclick=tg;h.onkeydown=function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();tg()}}});
(function(){var $=function(i){return document.getElementById(i)},P=document.querySelector('.pa[data-p="cp"]'),G={"Substituir":"f","Estilo":"s","Estilos":"s","Editar legenda":"e","Trechos (toque para corrigir)":"g","Fonte, cores e espaçamento":"n","Ajustes":"s","Opacidade e brilho":"s","Editar palavras":"e","Posição e tamanho":"e"},g="g";
Array.prototype.forEach.call(P.children,function(el){if(el.id==="csub")return;if(el.classList.contains("t")){var k=el.textContent.trim();g=k.indexOf("Modelos")===0?"m":G[k]||g}el.dataset.g=g});P.dataset.sub="g";
$("csub").onclick=function(e){var b=e.target.closest("button[data-u]");if(!b)return;P.dataset.sub=b.dataset.u;this.querySelectorAll("button[data-u]").forEach(function(x){x.setAttribute("aria-pressed",String(x===b))});var _sc=P.querySelector(".pa-scroll");if(_sc)_sc.scrollTop=0};
$("shx").onclick=function(){$("app").classList.remove("open")};
(function(){function ovBar(cid,mid){var c=$(cid);if(!c)return;var busy=false;
function ovf(){if(busy)return;busy=true;var m=$(mid);if(!m){m=document.createElement("button");m.id=mid;m.type="button";m.setAttribute("aria-label","Mais ações");m.innerHTML='<svg class="i" viewBox="0 0 24 24"><path d="M5 12h.01M12 12h.01M19 12h.01"/></svg>Mais';c.appendChild(m);m.onclick=function(){var ex=[].filter.call(c.querySelectorAll("button.ov"),function(b){return!b.hidden});$("cxl").innerHTML=ex.map(function(b,i){return'<button type="button" class="edp" data-i="'+i+'">'+(b.querySelector("svg")?b.querySelector("svg").outerHTML:"")+'<span>'+(b.textContent.trim()||b.getAttribute("aria-label")||"Ação")+'</span></button>'}).join("");$("cxl").onclick=function(e){var q=e.target.closest("[data-i]");if(!q)return;$("cxd").close();ex[+q.dataset.i].click()};$("cxd").showModal()}}
var bs=[].slice.call(c.querySelectorAll("button")).filter(function(b){return b.id!==mid});bs.forEach(function(b){b.classList.remove("ov")});
var vis=bs.filter(function(b){return!b.hidden&&getComputedStyle(b).display!=="none"});
/* Fase 13b: como na referência, a barra rola na horizontal; não há mais menu "Mais" */if(!m.hidden)m.hidden=true;
busy=false}
new MutationObserver(function(r){if(r.some(function(x){return x.target!==c||x.type==="childList"}))ovf()}).observe(c,{subtree:true,attributes:true,attributeFilter:["hidden","style"],childList:true});
setInterval(ovf,600);ovf()}
ovBar("ctx","cxm");ovBar("ctc","ctm")})();
var mq=matchMedia("(max-width:899.98px)");function place(){var u=$("ur");if(!u){u=document.createElement("div");u.id="ur"}if(mq.matches&&$("fs")){$("fs").appendChild($("un"));$("fs").appendChild($("re"))}else{$("h").insertBefore($("un"),$("ex"));$("h").insertBefore($("re"),$("ex"))}u.remove();
if(!$("fs")){var fs=document.createElement("div");fs.id="fs";fs.innerHTML='<button class="ib" id="fb" type="button" aria-label="Quadro anterior"><svg class="i" viewBox="0 0 24 24"><path d="M11 6 5 12l6 6M19 6l-6 6 6 6"/></svg></button><button class="ib" id="ff" type="button" aria-label="Próximo quadro"><svg class="i" viewBox="0 0 24 24"><path d="M13 6l6 6-6 6M5 6l6 6-6 6"/></svg></button>';$("ct").appendChild(fs);fs.insertBefore($("asb"),$("fb"));var stp=function(d){if(!hasV)return;pause();V.currentTime=Math.max(0,Math.min(V.duration||0,V.currentTime+d/(S.fps||30)));t=V.currentTime};$("fb").onclick=function(){stp(-1)};$("ff").onclick=function(){stp(1)}}}
place();(mq.addEventListener?mq.addEventListener("change",place):mq.addListener(place))})();
(function(){var en=document.getElementById("en"),row=document.getElementById("enr");if(en&&row){var old=en.closest(".r");row.appendChild(en);if(old&&old!==row&&!old.querySelector("input,select,button"))old.remove()}})();
(function(){function chips(p,list,map,d){var P=document.querySelector('.pa[data-p="'+p+'"]'),g=d,bar=document.createElement("div");bar.className="csub";list.forEach(function(x,i){var b=document.createElement("button");b.type="button";b.dataset.u=x[0];b.textContent=x[1];b.setAttribute("aria-pressed",String(i===0));bar.appendChild(b)});
Array.prototype.forEach.call(P.children,function(el){if(el.classList.contains("t"))g=map[el.textContent.trim()]||g;el.dataset.g=g});P.insertBefore(bar,P.firstChild);
function show(u){var host=P.querySelector(".pa-scroll")||P;Array.prototype.forEach.call(host.children,function(el){if(el!==bar)el.classList.toggle("gh",el.dataset.g!==u)});P.querySelectorAll(".pa-head,.pa-scroll").forEach(function(el){el.classList.remove("gh")})}show(list[0][0]);
bar.onclick=function(e){var b=e.target.closest("button");if(!b)return;show(b.dataset.u);Array.prototype.forEach.call(bar.children,function(x){x.setAttribute("aria-pressed",String(x===b))});var _sc=P.querySelector(".pa-scroll");if(_sc)_sc.scrollTop=0}}
chips("cu",[["c","Cortes"],["v","Velocidade"]],{"Velocidade":"v","Velocidade geral":"v"},"c");
chips("an",[["f","Filtros"],["j","Ajustar"],["q","Enquadramento"]],{"Filtros":"f","Ajustar":"j","Camada extra":"f","Enquadramento":"q","Movimento":"q"},"f") /* Fase 12: Filtros e Ajustar são abas do mesmo painel, como no CapCut */})();

/* ===== Etapa 2: cabeçalho, atalhos, gestos da linha do tempo ===== */
(function(){

$("hm").setAttribute("aria-label","Fechar projeto");$("hm").innerHTML='<svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>';
$("mai").onclick=function(){openTab("ai")};$("mai-pj").onclick=function(){openTab("ai")};$("mtr").onclick=function(){$("fi").click()};$("mhp").onclick=function(){$("hp").click()};
/* latência do áudio: calibração manual por bipe + flash */
var LD=null,LDi=0,LDr=0;
function latStop(){clearInterval(LDi);cancelAnimationFrame(LDr);LDi=0}
function latOpen(){var a=latAC();if(!a)return toast("Este navegador não permite o teste de áudio.");try{a.resume()}catch(e){window.cutaiErr&&cutaiErr(e)}
if(!LD){LD=document.createElement("div");LD.id="latd";LD.className="crv";LD.setAttribute("role","dialog");LD.setAttribute("aria-modal","true");LD.setAttribute("aria-label","Latência do áudio");document.body.appendChild(LD)}
var ms=LATM?LATM.ms:Math.round(AL()*1000),auto=Math.round(((a.outputLatency||0)+(a.baseLatency||0))*1000);
LD.hidden=false;LD.innerHTML='<div class="crc"><div class="crh"><b>Latência do áudio</b></div><p class="crs">Use com o fone que vai usar. Ajuste até o clarão da tela coincidir com o bipe que você ouve.</p><div id="latf" style="height:64px;border-radius:var(--r2);background:var(--s2);margin:8px 0"></div><label style="display:block;margin:8px 0">Atraso do clarão: <b id="latv">'+ms+' ms</b><input id="lati" type="range" min="0" max="600" step="10" value="'+ms+'" style="width:100%"></label><p class="crs">'+(auto>0?'O aparelho informa cerca de '+auto+' ms.':'Este aparelho não informa a latência; use o ajuste manual.')+'</p><div class="r"><button class="btn" data-l="auto" type="button">Usar automático</button><button class="btn" data-l="x" type="button">Cancelar</button><button class="btn pr" data-l="ok" type="button">Salvar</button></div></div>';
var f=LD.querySelector("#latf"),sl=LD.querySelector("#lati"),T=0;
function beep(){var o=a.createOscillator(),g=a.createGain();o.frequency.value=1000;g.gain.value=.25;o.connect(g);g.connect(a.destination);T=a.currentTime+.15;o.start(T);o.stop(T+.06)}
function tick(){var d=(+sl.value)/1000;f.style.background=T&&a.currentTime>=T+d&&a.currentTime<T+d+.09?"var(--white)":"var(--s2)";LDr=requestAnimationFrame(tick)}
latStop();beep();LDi=setInterval(beep,1100);tick();
sl.oninput=function(){LD.querySelector("#latv").textContent=sl.value+" ms"};
LD.onclick=function(e){var b=e.target.closest("[data-l]");if(!b)return;var k=b.dataset.l;latStop();LD.hidden=true;
if(k==="ok"){LATM={ms:+sl.value,at:Date.now()};LATneed=false;try{localStorage.setItem(LATK,JSON.stringify(LATM))}catch(x){window.cutaiErr&&cutaiErr(x)}toast("Latência salva: "+sl.value+" ms.")}
else if(k==="auto"){LATM=null;LATneed=false;try{localStorage.removeItem(LATK)}catch(x){window.cutaiErr&&cutaiErr(x)}toast("Usando a latência informada pelo aparelho.")}}}
$("mlt").onclick=latOpen;

/* tempo no transporte */
var ct=$("ct"),gf=$("gf"),tm=$("tm"),box=document.createElement("div");box.id="tl0";ct.insertBefore(box,ct.firstChild);box.appendChild(gf);box.appendChild(tm);
/* pinça, inércia e ímã */
var ptr={},d0=0,z0=PXS,vel=0,lastX=0,lastT=0,inr=0,wasEd=false;
function buzz(){try{navigator.vibrate&&navigator.vibrate(6)}catch(e){window.cutaiErr&&cutaiErr(e)}}
function stopInr(){if(inr){cancelAnimationFrame(inr);inr=0}}
function bounds(){var b=[];S.segs.forEach(function(g){b.push(g.a,g.b)});return b}
var lastSnap=-1;
function magnet(){if(!hasV||playing||S.snap===0)return;var th=6/PXS,cur=V.currentTime,best=-1,bd=th;bounds().forEach(function(x){var d=Math.abs(x-cur);if(d<bd){bd=d;best=x}});if(best>=0){if(best!==lastSnap)buzz();lastSnap=best;V.currentTime=best;t=best}else lastSnap=-1}
window.CutAISnap=function(o){var bs=bounds(),b=bs.length>1?bs[1]:bs[0];V.pause();playing=false;V.currentTime=b-o/PXS;t=V.currentTime;magnet();return Math.abs(V.currentTime-b)*PXS};
function attach(el,isDown,cancel){
 el.addEventListener("pointerdown",function(e){stopInr();ptr[e.pointerId]=e.clientX;var ids=Object.keys(ptr);if(ids.length===2){cancel();d0=Math.abs(ptr[ids[0]]-ptr[ids[1]])||1;z0=PXS}wasEd=(typeof ed!=="undefined"&&!!ed);lastX=e.clientX;lastT=performance.now();vel=0},true);
 el.addEventListener("pointermove",function(e){if(!(e.pointerId in ptr))return;ptr[e.pointerId]=e.clientX;var ids=Object.keys(ptr);if(ids.length>=2){e.stopImmediatePropagation();var d=Math.abs(ptr[ids[0]]-ptr[ids[1]])||1;PXS=Math.max(24,Math.min(320,z0*d/d0));return}var n=performance.now(),dt=n-lastT;if(dt>0){vel=.8*vel+.2*((e.clientX-lastX)/dt)}lastX=e.clientX;lastT=n},true);
 el.addEventListener("pointermove",function(e){if(Object.keys(ptr).length<2&&isDown()&&!(typeof ed!=="undefined"&&ed))magnet()});
 function up(e){var multi=Object.keys(ptr).length>1;delete ptr[e.pointerId];if(multi||wasEd||!hasV)return;if(performance.now()-lastT>80)vel=0;if(Math.abs(vel)<.25)return;var v=vel;(function step(){v*=.94;if(Math.abs(v)<.02){inr=0;magnet();return}var nt=OP(EP(V.currentTime)-v*16/PXS);V.currentTime=nt;t=nt;if(nt<=0||nt>=dur){inr=0;return}inr=requestAnimationFrame(step)})()}
 el.addEventListener("pointerup",up);el.addEventListener("pointercancel",function(e){delete ptr[e.pointerId]});
}
attach(TL,function(){return down},function(){down=false;ed=null});
attach(TK,function(){return kd},function(){kd=false});
})();

/* ===== Fase 2: legendas (item 1 e substituição em lote) ===== */
(function(){
var LG=[["auto","Detectar automaticamente"],["pt","Português"],["en","Inglês"],["es","Espanhol"],["fr","Francês"],["de","Alemão"],["it","Italiano"],["ja","Japonês"],["ko","Coreano"],["zh","Chinês"],["ru","Russo"],["ar","Árabe"],["hi","Hindi"],["tr","Turco"],["nl","Holandês"],["pl","Polonês"],["uk","Ucraniano"],["sv","Sueco"],["id","Indonésio"],["vi","Vietnamita"]];
var nf=function(x){return x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")};
var bt=$("glg"),pn=$("glp"),q=$("glq"),ls=$("gll");
function nm(c){for(var i=0;i<LG.length;i++)if(LG[i][0]===c)return LG[i][1];return"Detectar automaticamente"}
function lab(){var c=S.lang||"auto";bt.textContent=c==="auto"?"Detectar":nm(c)}
function list(){var f=nf(q.value.trim());ls.innerHTML="";LG.filter(function(l){return!f||nf(l[1]).indexOf(f)>-1}).forEach(function(l){var b=document.createElement("button");b.type="button";b.setAttribute("role","option");b.dataset.l=l[0];b.setAttribute("aria-selected",String((S.lang||"auto")===l[0]));b.textContent=l[1];ls.appendChild(b)});if(!ls.children.length){var e=document.createElement("div");e.className="gn";e.textContent="Nenhum idioma";ls.appendChild(e)}}
bt.onclick=function(){var o=pn.hidden;pn.hidden=!o;bt.setAttribute("aria-expanded",String(o));if(o){q.value="";list();q.focus({preventScroll:true})}};
q.oninput=list;
ls.onclick=function(e){var b=e.target.closest("[data-l]");if(!b)return;S.lang=b.dataset.l;commit();lab();pn.hidden=true;bt.setAttribute("aria-expanded","false")};
var _sy=sync;lab();setInterval(lab,1000);
/* apagar legendas atuais (com confirmação) */
$("gdl").onclick=function(){if(!(S.tw&&S.tw.length)&&!S.script.trim())return toast("Não há legendas.");window.cfm("Apagar as legendas atuais?","Apagar",function(){S.tw=null;S.script="";S.twS="";wc=null;commit();$("gm").textContent="";toast("Legendas apagadas.")})};
$("gre").onclick=function(){$("gen").click()};
/* carrossel de modelos: miniaturas copiadas do painel Modelos */
/* substituir palavras em lote */
$("rgo").onclick=function(){var a=$("rfa").value.trim(),b=$("rfb").value.trim();if(!a)return toast("Digite a palavra.");if(!(S.tw&&S.tw.length))return toast("Gere as legendas antes.");var n=0,fa=nf(a);S.tw=S.tw.map(function(x){var core=x.w.replace(/[.,;:!?…*]+/g,"");if(nf(core)===fa){n++;return{w:x.w.replace(core,b),s:x.s,e:x.e}}return x});if(!n)return toast("Palavra não encontrada.");S.script=S.tw.map(function(x){return x.w}).join(" ");S.twS=S.script;wc=null;commit();toast(n+" trocada"+(n>1?"s":"")+".")};
})();

/* ===== Fase 2b: clipes de legenda, caixa na prévia, lista de falas ===== */
var CBn=null,CBr=null;
(function(){var ft=Object.getPrototypeOf(X).fillText;
function rec(c,tx,x,y,b){tx=String(tx);if(!tx.trim()||Math.abs(x)>1500)return;var m=c.measureText(tx),M=c.getTransform(),k=EK||1,a=0,co=1,si=0,L=x-m.actualBoundingBoxLeft,R=x+m.actualBoundingBoxRight,T=y-m.actualBoundingBoxAscent,B=y+m.actualBoundingBoxDescent;
[[L,T],[R,T],[R,B],[L,B]].forEach(function(p){var X1=(M.a*p[0]+M.c*p[1]+M.e)/k,Y1=(M.b*p[0]+M.d*p[1]+M.f)/k,dx=X1-b.cx,dy=Y1-b.cy,u=b.cx+dx*co-dy*si,v=b.cy+dx*si+dy*co;if(u<b.x0)b.x0=u;if(u>b.x1)b.x1=u;if(v<b.y0)b.y0=v;if(v>b.y1)b.y1=v});b.n++}
X.fillText=function(tx,x,y,m){var b=CBn;if(b){try{rec(this,tx,x,y,b)}catch(e){window.cutaiErr&&cutaiErr(e)}}return ft.call(this,tx,x,y,m)}})();
var _cD=capD;capD=function(){var cx=W0*S.leg.pos.cx,cy=H0*S.leg.pos.cy;X.save();CBn=exp?null:{x0:1e9,y0:1e9,x1:-1e9,y1:-1e9,n:0,cx:cx,cy:cy};try{_cD()}finally{CBr=CBn&&CBn.n?CBn:null;CBn=null}X.restore()};
(function(){
$("cc0").onclick=function(){cSel(-1)};$("cc6").onclick=function(){if(selAll)cSel(selC>=0?selC:0);else cAll()};$("gsa").onclick=cAll;$("cc1").onclick=cSplit;$("cc2").onclick=cMerge;$("cc3").onclick=cDup;$("cc5").onclick=function(){cDel()};
$("cc4").onclick=function(){openTab("cp");var b=document.querySelector("#csub [data-u=s]");if(b)b.click()};
setInterval(function(){["cc1","cc2","cc3"].forEach(function(i){var e=$(i);e.disabled=false;e.setAttribute("aria-disabled",String(selAll))});$("cc6").setAttribute("aria-pressed",String(selAll));var on=selC>=0;if($("app").classList.contains("selc")!==on)$("app").classList.toggle("selc",on)},150);
TL.addEventListener("pointerdown",function(){if(selC>=0)cSel(-1)},true);
/* arrastar e esticar clipe na faixa de legendas */
TK.addEventListener("pointerdown",function(e){if(!CP||!hasV)return;var r=TK.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(x<GW)return;for(var kq=0;kq<KT.length;kq++){var kb=KT[kq];if(x>=kb.x0-4&&x<=kb.x1+4&&y>=kb.y0-4&&y<=kb.y1+4){openTab(kb.k==="txt"?"tx":"cp");return}}var tt=OP(EP(t)+(x-r.width/2)/PXS),j=(y>=10&&y<=54)?clipAt(tt):-1;if(j<0){if(selC>=0)cSel(-1);return}
var W=words(),C=CL(),s0=W[C[j][0]].s,e0=W[C[j][1]-1].e,Px=function(q){return r.width/2+(EP(q)-EP(t))*PXS},mode="m";if(j===selC){if(Math.abs(x-Px(s0))<22)mode="l";else if(Math.abs(x-Px(e0))<22)mode="r"}
if(j!==selC||selAll){mat();cSel(j);if(!(t>=s0&&t<=e0)){t=s0+.05;try{V.currentTime=t}catch(_){window.cutaiErr&&cutaiErr(_)}}}CDR={j:j,mode:mode,x0:e.clientX,s0:s0,e0:e0,moved:false};try{TK.setPointerCapture(e.pointerId)}catch(_){window.cutaiErr&&cutaiErr(_)}},false);
TK.addEventListener("pointermove",function(e){if(!CDR)return;var d=(e.clientX-CDR.x0)/PXS;if(Math.abs(e.clientX-CDR.x0)>4)CDR.moved=true;if(!CDR.moved)return;var ns=CDR.s0,ne=CDR.e0;if(CDR.mode==="m"){ns+=d;ne+=d;var len=CDR.e0-CDR.s0,W=words(),C=CL(),i0=C[CDR.j][0],i1=C[CDR.j][1],lo=i0>0?W[i0-1].e+.02:0,hi=i1<W.length?W[i1].s-.02:dur;ns=Math.max(lo,Math.min(hi-len,ns));ne=ns+len}else if(CDR.mode==="l"){ns+=d;if(ne-ns<.2)ns=ne-.2}else{ne+=d;if(ne-ns<.2)ne=ns+.2}
var W2=words(),C2=CL(),k=CDR.j;
/* reaplica a partir dos tempos originais guardados no início */
if(!CDR.base){CDR.base=W2.map(function(x){return{w:x.w,s:x.s,e:x.e}})}S.tw=CDR.base.map(function(x){return{w:x.w,s:x.s,e:x.e}});wc=null;cTimes(k,ns,ne,true)},false);
TK.addEventListener("pointerup",function(){if(CDR){if(CDR.moved){S.twS=S.script;commit()}setTimeout(function(){CDR=null},0)}},false);
TK.addEventListener("pointercancel",function(){CDR=null},false);
/* caixa de seleção na prévia */
var sw=$("sw"),bx=document.createElement("div");bx.id="sbx";bx.hidden=true;bx.innerHTML='<button class="sx" type="button" aria-label="Excluir legenda"><svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button><button class="sr" type="button" aria-label="Editar legenda"><svg class="i" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></button><button class="ss" type="button" aria-label="Redimensionar"><svg class="i" viewBox="0 0 24 24"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg></button><button class="sm" type="button" aria-label="Mover"><svg class="i" viewBox="0 0 24 24"><path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/></svg></button>';sw.appendChild(bx);
var sbm=document.createElement("div");sbm.id="sbm";sbm.hidden=true;sbm.innerHTML='<button type="button" data-sc="c">Este trecho</button><button type="button" data-sc="a">Todas</button><button type="button" data-sc="r" hidden>Redefinir</button>';sw.appendChild(sbm);
sbm.addEventListener("pointerdown",function(e){e.stopPropagation()});
sbm.addEventListener("click",function(e){e.stopPropagation();var b=e.target.closest("button");if(!b)return;var a=b.dataset.sc;if(a==="c"){selAll=false;toast("Mudanças valem só para este trecho.")}else if(a==="a"){selAll=true;toast("Mudanças valem para todas as legendas.")}else if(a==="r"){var K=cpoKey();if(K!=null&&S.cpo){delete S.cpo[K];commit();toast("Trecho voltou ao estilo geral.")}}sbk="";sync()});
/* Fase 11 (defeito 11): os botões da caixa de seleção existiam sem nenhum handler.
   Excluir apaga o trecho; Editar abre a folha; a alça de canto redimensiona arrastando;
   a alça de mover arrasta a legenda (o gesto já existia no canvas e continua valendo). */
var RSZ=null;
bx.addEventListener("pointerdown",function(e){var b=e.target.closest("button");if(!b)return;if(b.classList.contains("ss")){e.stopPropagation();RSZ={x:e.clientX,y:e.clientY,s:eff().size};try{bx.setPointerCapture(e.pointerId)}catch(_){window.cutaiErr&&cutaiErr(_)}}else if(b.classList.contains("sx")||b.classList.contains("sr")){e.stopPropagation()}});
bx.addEventListener("pointermove",function(e){if(!RSZ)return;var d=Math.max(e.clientX-RSZ.x,e.clientY-RSZ.y);var nz=Math.max(20,Math.min(120,RSZ.s+d*.25));setEff(null,null,Math.round(nz));syncPosUI()});
bx.addEventListener("pointerup",function(e){if(RSZ){RSZ=null;commit()}});
/* Fase 12: o clique do toque na legenda caía SOBRE a #sbx (que o plc() mostra
   no mesmo quadro) e a captura do #sw o isenta (#sbx/#sbm) — o clique borbulhava
   até o $("sw").onclick e ligava o vídeo, e o playhead avançava para fora da
   legenda e o plc() escondia a caixa. A #sbx engole agora todos os seus cliques
   (os botões continuam a funcionar) e limpa o tapSel do toque. */
bx.addEventListener("click",function(e){e.stopPropagation();tapSel=false;var b=e.target.closest("button");if(!b)return;if(b.classList.contains("sx")){cDel(selC)}else if(b.classList.contains("sr")){openEdLeg()}});
var sbk="";window.CutAISb=function(){sbk=""};
var PBk="",PBb=null,PBc=null,PLj=-1,PLs="";window.CutAIPB=function(){PBk=""};
function blockBox(j){if(j==null||j<0||!hasV||exp)return null;var C=CL(),W=words();if(!C[j]||!W[C[j][0]])return null;var c=C[j],f=W[c[0]],l=W[c[1]-1];
var sg=[S.leg.preset,JSON.stringify(S.leg.ov),S.leg.B,S.leg.pos.cx,S.leg.pos.cy,S.leg.per,S.hc,S.zk,JSON.stringify(S.cpo||0),JSON.stringify(S.hw||0),W.length,j,f.s,l.e,f.w,l.w,W0,H0].join("|");if(sg===PBk)return PBb;
var ts=t,Xs=X,Es=EK,cb=CBr,bb=null,k;
try{if(!PBc){PBc=document.createElement("canvas");PBc.width=135;PBc.height=240}EK=.25;var px=PBc.getContext("2d");if(!px.__p){px.fillText=Xs.fillText;px.__p=1}X=px;
for(k=c[0];k<c[1];k++){var tp=Math.max(W[k].s+.01,Math.min(W[k].e-.01,W[k].s+.3));t=tp;px.setTransform(.25,0,0,.25,0,0);px.clearRect(0,0,W0,H0);CBr=null;capD();var q=CBr;if(q&&q.n){if(!bb)bb={x0:q.x0,y0:q.y0,x1:q.x1,y1:q.y1,cx:q.cx,cy:q.cy};else{bb.x0=Math.min(bb.x0,q.x0);bb.y0=Math.min(bb.y0,q.y0);bb.x1=Math.max(bb.x1,q.x1);bb.y1=Math.max(bb.y1,q.y1)}}} /* Fase 12: cx/cy é o CENTRO da caixa unida, não a âncora da 1ª palavra — depois de arrastar (override por trecho), a âncora ficava na posição antiga enquanto a caixa desenhada mudava, e o teste de toque/pinça (que usa cx/cy) errava a legenda. */
if(bb){bb.cx=(bb.x0+bb.x1)/2;bb.cy=(bb.y0+bb.y1)/2}}
catch(e){bb=null}finally{t=ts;X=Xs;EK=Es;CBr=cb}
PBk=sg;PBb=bb;return bb}
window.__cutaiBB=function(){return blockBox(clipAt(t))};
/* Fase 11 (defeito 11): a caixa de seleção #sbx existia (HTML/CSS/botões) mas plc()
   a escondia em TODOS os frames e nenhum código a exibia — por isso tocar na legenda
   não mostrava nada. Agora ela aparece sobre a legenda selecionada, com borda + alças. */
function plc(){var show=false,bb=null;if(selC>=0&&hasV&&!exp){var j=clipAt(t);if(j===selC){bb=blockBox(j);if(bb)show=true}}
if(!show){if(!bx.hidden)bx.hidden=true;if(!sbm.hidden)sbm.hidden=true;PLs="";return}
var r=$("sw").getBoundingClientRect(),cr=C.getBoundingClientRect();var sx=cr.width/W0,sy=cr.height/H0,ox=cr.left-r.left,oy=cr.top-r.top,pad=8;
bx.style.left=Math.max(0,ox+bb.x0*sx-pad)+"px";bx.style.top=Math.max(0,oy+bb.y0*sy-pad)+"px";
bx.style.width=((bb.x1-bb.x0)*sx+pad*2)+"px";bx.style.height=((bb.y1-bb.y0)*sy+pad*2)+"px";
if(bx.hidden)bx.hidden=false;if(sbm.hidden)sbm.hidden=false;
var sc=sbm.querySelectorAll("button");if(sc[0])sc[0].setAttribute("aria-pressed",String(!selAll));if(sc[1])sc[1].setAttribute("aria-pressed",String(!!selAll));if(sc[2])sc[2].hidden=cpoKey()==null;
syncPosUI()}

(function(){var c=document.getElementById("csub");if(!c)return;function f(){c.classList.toggle("ini",c.scrollLeft+c.clientWidth>=c.scrollWidth-4||c.scrollWidth<=c.clientWidth+2)}c.addEventListener("scroll",f,{passive:true});window.addEventListener("resize",f);setTimeout(f,300);setInterval(f,1000)})();
if(TM)window.__cutaiT={tw:function(){return words().map(function(w){return{w:w.w,s:w.s,e:w.e}})},sy:function(){return S.sy||0},ex:function(){return exp?exp.state:null},presets:function(){return(CutAILeg.presets||[]).map(function(p){return p.id})},leg:function(){return S.leg},col:function(k,v){if(k==="tc"){S.leg.ov.global.cor=v}else if(k==="ac"){S.leg.ov.global.corDestaque=v}else if(k==="f2"){S.leg.ov.global.fonteDestaque=v}else if(k==="font"){S.leg.ov.global.fonte=v}else{S[k]=v;S[k+"Set"]=true}PBk="";draw()},mode:function(b){if(b===true){S.leg.preset="dinamica-classica"}else if(b===false){S.leg.preset="branco-1"}delete S.leg.perUser;var _pm=(window.CutAILeg&&CutAILeg.presetById(S.leg.preset));if(_pm&&_pm.per)S.leg.per=_pm.per;PBk="";draw();return"leg"},mutTx:function(){if(S.tw&&S.tw[0])S.tw[0].w=S.tw[0].w+"x"},dyn:function(id){if(typeof id==="string"&&window.CutAILeg&&CutAILeg.DYS_MAP[id]){S.leg.preset=CutAILeg.DYS_MAP[id];delete S.leg.perUser;var _py=CutAILeg.presetById(S.leg.preset);if(_py&&_py.per)S.leg.per=_py.per;PBk="";draw();return true}return false},mut:function(){var g=S.segs[S.segs.length-1];S.segs=S.segs.slice(0,-1).concat([{a:g.a,b:g.b-.2}])},cs:function(i){cSel(i)},pxs:function(){return PXS},big:function(f){if(f){EK=RK();C.width=Math.round(W0*EK);C.height=Math.round(H0*EK);PBk="";draw();return[C.width,C.height]}restoreC();PBk="";draw();return[C.width,C.height]},undo:function(){document.getElementById("un").click()},rk:function(){var k=RK();return{k:k,w:Math.round(W0*k),h:Math.round(H0*k)}},res:function(v){if(v!=null){S.res=+v;PBk="";sync();draw()}return{k:RK(),w:Math.round(W0*RK()),h:Math.round(H0*RK()),res:+S.res||0,bitrate:BR(),hevc:MediaRecorder.isTypeSupported("video/mp4;codecs=hev1")||MediaRecorder.isTypeSupported("video/mp4;codecs=hvc1")}},exp4k:function(){return window.__exp4k||null},qset:function(sq,up,idl,qs){S.sq=sq?1:0;S.up2=up?1:0;S.idl=idl?1:0;S.qs=qs==null?50:qs;PBk="";sync();draw()},snapPx:function(o){return window.CutAISnap(o)},ph:function(){var r=TK.getBoundingClientRect();return KT.map(function(b){return{k:b.k,w:b.x1-b.x0,h:b.y1-b.y0,cx:r.left+(b.x0+b.x1)/2,cy:r.top+(b.y0+b.y1)/2}})},tlGeo:function(){var w=TL.clientWidth,Et=EP(t),P=function(x){return w/2+(EP(x)-Et)*PXS},rc=TL.getBoundingClientRect(),kc=TK.getBoundingClientRect(),o={GW:GW,left:rc.left,top:rc.top,w:w,VY:30,VH:64,AY:102,AH:40,clips:S.segs.map(function(g){return[P(g.a),P(g.b)]}),botoes:GB.map(function(b){return{k:b.k,x0:b.x0,x1:b.x1,y0:b.y0,y1:b.y1}})};if(selC>=0){var W=words(),C=CL();if(C[selC]){var s0=W[C[selC][0]].s,e0=W[C[selC][1]-1].e,Q=function(q){return kc.width/2+(EP(q)-Et)*PXS};o.cap={x0:kc.left+Q(s0),x1:kc.left+Q(e0),y:kc.top+32,s0:s0,e0:e0}}}return o},sty:function(c,tp){var m={accent:"marcador",karaoke:"karaoke",outline:"contorno",marker:"marcador",stack:"empilhado",plain:"simples",box:"caixa-vermelha"};if(tp)S.leg.preset=tp;else if(c&&m[c])S.leg.preset=m[c];delete S.leg.perUser;var _ps=(window.CutAILeg&&CutAILeg.presetById(S.leg.preset));if(_ps&&_ps.per)S.leg.per=_ps.per;PBk="";draw()},snap:function(nx,ny,w,h){return JSON.stringify([snapMove(nx,ny,blockBox(clipAt(t)),{width:w,height:h},false),blockBox(clipAt(t))])},eff:function(){return eff()},set:function(x,y,z){setEff(x,y,z)},w3:function(){return JSON.stringify(words().slice(0,4))+"|"+JSON.stringify(CL().slice(0,3))+"|t="+t},st:function(){return{segs:JSON.parse(JSON.stringify(S.segs)),tot:tot(),ep:EP(dur),n:S.tw?S.tw.length:0,words:words().length,blocks:CL().length,wsig:words().map(function(x){return x.w+"|"+x.s.toFixed(2)+"|"+x.e.toFixed(2)}).join(";"),hi:hi,hl:H.length}},sel:function(i){sel=i;selC=-1;sync()},th:function(){return[TH.length,!!TH.fromFallback]},lb:function(){return window.__lb||[]},op:function(e){return OP(e)},tl:function(){return{tot:tot(),epEnd:EP(dur),clips:S.segs.map(function(g){return[EP(g.a),EP(g.a)+(g.b-g.a)/(g.sp||1)]}),sk:EP(S.segs.length?S.segs[S.segs.length-1].b:0)}},wf:function(i,ov){var w=words();if(!w[i])return null;S.wf=S.wf||{};S.wf[hk(w[i].s)]=ov;PBk="";draw();return{palavra:w[i].w,s:w[i].s}},tl2:function(){return{sel:sel,selSet:selSet.slice(),snap:S.snap===0?0:1,fps:S.fps||30,marks:(S.marks||[]).slice(),acc:(document.getElementById("tlacc")||{children:[]}).children.length,bub:!!(document.getElementById("tlbub")&&!document.getElementById("tlbub").hidden)}},xf:function(){return{trocas:window.__xf||0,espera:!!XW}},tlAct:function(a,v){if(a==="dup")dupClip();else if(a==="nudge")nudgeClip(v||0);else if(a==="mark")addMark();else if(a==="snap"){S.snap=S.snap===0?1:0;commit()}else if(a==="sel"){sel=v;selSet=[v];sync();tlAccSync()}else if(a==="multi"){selSet=v||[];sel=selSet[0]!=null?selSet[0]:-1;sync();tlAccSync()}else if(a==="qf")return qF(v);else if(a==="cut")cutJump(v||1);return{sel:sel,selSet:selSet.slice(),segs:JSON.parse(JSON.stringify(S.segs)),marks:(S.marks||[]).slice()}},lat:function(){return AL()},latx:function(){return latExtra()},need:function(){return LATneed},bb:function(){return blockBox(clipAt(t))},t:function(){return t},cl:function(){return clipAt(t)},n:function(){return CL().length}};
(function lp(){plc();requestAnimationFrame(lp)})();
var GD=null,GDk="",GDo=false;
function gdBuild(){if(GD)return;GD=document.createElement("div");GD.id="gd";GD.setAttribute("aria-hidden","true");GD.innerHTML='<i class="gv"></i><i class="gh"></i><b class="gl"></b>';sw.appendChild(GD)}
function gdShow(gx,gy,lab,lx,ly){gdBuild();var v=GD.querySelector(".gv"),h=GD.querySelector(".gh"),l=GD.querySelector(".gl");v.style.display=gx==null?"none":"block";h.style.display=gy==null?"none":"block";if(gx!=null)v.style.left=gx+"%";if(gy!=null)h.style.top=gy+"%";if(lab){l.textContent=lab;l.style.left=Math.min(88,Math.max(12,lx))+"%";l.style.top=Math.min(94,Math.max(4,ly))+"%";l.style.display="block"}else l.style.display="none";GD.classList.add("on")}
function gdHide(){if(GD)GD.classList.remove("on");GDk=""}
/* encaixe: bordas e centro da caixa contra centro, margens seguras e terços; até 6 px; tecla Alt ou 2 dedos desliga */
function snapMove(nx,ny,B,r,off){var res={x:nx,y:ny,gx:null,gy:null,lab:""};if(off||!B)return res;var tol=6,xs=[(B.x0-B.cx)/W0*100,((B.x0+B.x1)/2-B.cx)/W0*100,(B.x1-B.cx)/W0*100],ys=[(B.y0-B.cy)/H0*100,((B.y0+B.y1)/2-B.cy)/H0*100,(B.y1-B.cy)/H0*100],GX=[50,6,94,100/3,200/3],GY=[50,8,92,100/3,200/3];
S.titles.forEach(function(T){if(t>=T.s&&t<T.s+(T.d||3)){GX.push((T.x||.5)*100);GY.push((T.y||.3)*100)}});
var bx_=null,by_=null,i,j;for(i=0;i<3;i++)for(j=0;j<GX.length;j++){var d=GX[j]-(nx+xs[i]),dp=Math.abs(d)*r.width/100,sc=dp-(i===1&&GX[j]===50?3:0);if(!bx_||sc<bx_.sc)bx_={d:d,dp:dp,g:GX[j],sc:sc}}
for(i=0;i<3;i++)for(j=0;j<GY.length;j++){var d2=GY[j]-(ny+ys[i]),dq=Math.abs(d2)*r.height/100,sq=dq-(i===1&&GY[j]===50?3:0);if(!by_||sq<by_.sc)by_={d:d2,dp:dq,g:GY[j],sc:sq}}
var lab="";if(bx_.dp<=tol){res.x=nx+bx_.d;res.gx=bx_.g}if(by_.dp<=tol){res.y=ny+by_.d;res.gy=by_.g}
var m=Math.min(bx_.dp,by_.dp);if(res.gx!=null||res.gy!=null)lab=m<.5?"0 px":Math.round(m)+" px";else if(m<=24)lab=Math.round(m)+" px";res.lab=lab;res.lx=res.x;res.ly=res.y+((ys[2]||0)+4);return res}
window.CutAI14={S:function(){return S},sel:function(){return sel},selC:function(){return selC},t:function(){return t},words:words,CL:CL,commit:commit,sync:sync,draw:draw,openTab:openTab,detectCuts:detectCuts,crOpen:crOpen,ask:ask,toast:toast,hasV:function(){return hasV},dur:function(){return dur},seek:function(x){V.currentTime=x},play:play,pause:pause,aRender:function(){return aRender()},tot:tot,setSelC:function(v){selC=v;sync()}};
window.CutAICapSnap=snapMove;window.CutAIGdShow=gdShow;window.CutAIGdHide=gdHide;
/* lista de falas: horário e texto por legenda */
var gsig="";window.CutAIGsig=function(){gsig=""};
GL2=function(){var el=$("gl"),W=words();var sg=S.script+"|"+W.length+"|"+(exOK(W)?S.gb.join(","):"")+"|"+S.leg.per+"|"+W.reduce(function(a,x){return a+x.s+x.e},0).toFixed(2)+"|"+(S.hw?Object.keys(S.hw).length:0);if(sg===gsig)return;gsig=sg;
if(!W.length){el.innerHTML='<p class="hint" style="display:block;padding:12px;margin:0">Sem legendas.</p>';return}
var C=CL(),h="";for(var j=0;j<C.length&&j<400;j++){var i0=C[j][0],i1=C[j][1],g=W.slice(i0,i1);h+='<div class="cr" data-c="'+j+'"><div class="cr1"><input type="number" inputmode="decimal" step="0.1" min="0" value="'+g[0].s.toFixed(1)+'" data-ts aria-label="Início"><input type="number" inputmode="decimal" step="0.1" min="0" value="'+g[g.length-1].e.toFixed(1)+'" data-te aria-label="Fim"><button type="button" class="btn" data-act="m" aria-label="Juntar com a próxima">Juntar</button><button type="button" class="btn" data-act="d" aria-label="Dividir ao meio">Dividir</button></div><input type="text" data-tx value="'+esc(g.map(function(x){return S.hw&&S.hw[hk(x.s)]?"*"+x.w+"*":x.w}).join(" "))+'" aria-label="Texto da fala em '+fmt(g[0].s)+'"></div>'}el.innerHTML=h};
$("gl").addEventListener("focusin",function(e){var r=e.target.closest(".cr");if(!r||!e.target.matches("[data-tx]"))return;var W=words(),C=CL(),c=C[+r.dataset.c];if(c){pause();V.currentTime=W[c[0]].s;t=W[c[0]].s}});
$("gl").addEventListener("click",function(e){var b=e.target.closest("[data-act]");if(!b)return;var j=+b.closest(".cr").dataset.c;if(!mat())return;if(b.dataset.act==="m"){if(j+1>=S.gb.length)return toast("Não há fala seguinte.");S.gb.splice(j+1,1);commit()}else{var C=CL(),n=C[j][1]-C[j][0];if(n<2)return toast("Só há uma palavra.");S.gb.push(C[j][0]+Math.ceil(n/2));S.gb.sort(function(a,b){return a-b});commit()}gsig=""});
$("gl").addEventListener("change",function(e){var r=e.target.closest(".cr");if(!r)return;var j=+r.dataset.c;if(!mat())return;var C=CL(),W=words().slice(),i0=C[j][0],i1=C[j][1];
if(e.target.matches("[data-ts],[data-te]")){var ts=parseFloat(r.querySelector("[data-ts]").value),te=parseFloat(r.querySelector("[data-te]").value);if(isNaN(ts)||isNaN(te)||!cTimes(j,ts,te)){gsig="";GL2();return toast("Horário inválido.")}commit();gsig="";return}
if(e.target.matches("[data-tx]")){var n=i1-i0,nw=e.target.value.trim().split(/\s+/).filter(Boolean);if(!nw.length){cDel(j);gsig="";return}var s0=W[i0].s,e0=W[i1-1].e,L=nw.reduce(function(a,x){return a+x.replace(/\*/g,"").length+1},0),c=s0;S.hw=S.hw||{};W.slice(i0,i1).forEach(function(q){delete S.hw[hk(q.s)]});var rep=nw.map(function(x){var mk=x.indexOf("*")>-1,w2=x.replace(/\*/g,"")||"·",d=(e0-s0)*(w2.length+1)/L,o={w:w2,s:c,e:c+d};if(mk)S.hw[hk(c)]=1;c+=d;return o});W.splice.apply(W,[i0,n].concat(rep));var dl=rep.length-n;for(var q=0;q<S.gb.length;q++)if(S.gb[q]>i0)S.gb[q]+=dl;setW(W);S.gbN=W.length;commit();gsig=""}});
})();

/* ===== Etapa 4: gesto de fechar a folha e resposta tátil ===== */
(function(){
var pn=$("pn"),dg=null;
function buzz(n){try{navigator.vibrate&&navigator.vibrate(n||6)}catch(e){window.cutaiErr&&cutaiErr(e)}}
pn.addEventListener("pointerdown",function(e){if(!CP||e.pointerType==="mouse")return;var r=pn.getBoundingClientRect();if(e.clientY-r.top>64||e.target.closest("input,textarea,select"))return;dg={y:e.clientY,t:performance.now(),dy:0,id:e.pointerId,v:0};pn.classList.add("dg");try{pn.setPointerCapture(e.pointerId)}catch(_){window.cutaiErr&&cutaiErr(_)}});
pn.addEventListener("pointermove",function(e){if(!dg||e.pointerId!==dg.id)return;var dy=Math.max(0,e.clientY-dg.y),n=performance.now();dg.v=(dy-dg.dy)/Math.max(1,n-dg.t);dg.dy=dy;dg.t=n;pn.style.transform="translateY("+dy+"px)"});
function end(e){if(!dg||e.pointerId!==dg.id)return;var close=dg.dy>90||dg.v>.6;pn.classList.remove("dg");pn.style.transform="";dg=null;if(close){buzz(8);$("shx").click()}}
pn.addEventListener("pointerup",end);pn.addEventListener("pointercancel",end);
document.addEventListener("click",function(e){if(e.target.closest("#nv button,#ctx button,#shx"))buzz(6)},true);
})();

/* ===== Etapa 4: acabamento (teclado, acessibilidade, worker, esqueleto, vibração) ===== */
var SKT0=0;
function AMSG(r){var mx=0;for(var i=0;i<r.length;i++)if(r[i]>mx)mx=r[i];return mx<1e-4?"Este vídeo não tem áudio.":(VO.length?"Áudio analisado: "+VO.length+" trechos de fala.":"Áudio analisado: não achei fala clara.")}
function SKL(x,y,w,h){if(!SKT0)SKT0=performance.now();var el=performance.now()-SKT0;if(el>8000)return;var t=(el/1200)%1,g=TX.createLinearGradient(x+(t*2-1)*w,0,x+t*2*w,0);g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(.5,"rgba(255,255,255,.08)");g.addColorStop(1,"rgba(255,255,255,0)");TX.fillStyle=g;TX.fillRect(x,y,w,h);requestAnimationFrame(tld)}
function WRMS(ch,win,n){return new Promise(function(res){
function inline(){var r=new Float32Array(n);for(var i=0;i<n;i++){var s=0,o=i*win;for(var j=0;j<win;j+=4){var v=ch[o+j];s+=v*v}r[i]=Math.sqrt(s/(win/4))}res(r)}
try{if(!window.Worker||!window.Blob||!URL.createObjectURL)return inline();
var src="onmessage=function(e){var d=e.data,c=d.c,win=d.win,k=Math.floor(c.length/win),r=new Float32Array(k);for(var i=0;i<k;i++){var s=0,o=i*win;for(var j=0;j<win;j+=4){var v=c[o+j];s+=v*v}r[i]=Math.sqrt(s/(win/4))}postMessage({r:r},[r.buffer])}";
var u=URL.createObjectURL(new Blob([src],{type:"text/javascript"})),w=new Worker(u),out=new Float32Array(n),pos=0,step=600,done=false;
function fin(f){if(done)return;done=true;try{w.terminate();URL.revokeObjectURL(u)}catch(e){window.cutaiErr&&cutaiErr(e)}f()}
function next(){if(pos>=n)return fin(function(){res(out)});var cnt=Math.min(step,n-pos),c=ch.slice(pos*win,(pos+cnt)*win);w.postMessage({c:c,win:win},[c.buffer])}
w.onmessage=function(e){var r=e.data.r;out.set(r,pos);pos+=r.length;next()};
w.onerror=function(){fin(inline)};next()}catch(e){inline()}})}
(function(){
var root=document.documentElement,vv=window.visualViewport;
function kb(){var h=vv?Math.max(0,Math.round(window.innerHeight-vv.height-vv.offsetTop)):0;root.style.setProperty("--kb",(h>80?h:0)+"px")}
if(vv){vv.addEventListener("resize",kb);vv.addEventListener("scroll",kb)}
document.addEventListener("focusin",function(e){var t=e.target;if(!t.matches||!t.matches("input:not([type=range]):not([type=checkbox]):not([type=color]),textarea,select"))return;setTimeout(function(){try{t.scrollIntoView({block:"center",behavior:"smooth"})}catch(_){window.cutaiErr&&cutaiErr(_)}},280)});
function nm(){var seen=new Map();document.querySelectorAll("input:not([type=hidden]),select,textarea,button").forEach(function(el){
if(el.getAttribute("aria-label")||el.getAttribute("aria-labelledby")||(el.labels&&el.labels.length)||el.title)return;
if(el.tagName==="BUTTON"&&el.textContent.trim())return;
var row=el.closest(".r,.cr,.gr,.tli"),t="";
if(row){var l=row.querySelector("label,span:not(.tp):not(.cp):not(.sd):not(.sw)");t=l?l.textContent.trim():""}
if(!t)t=el.placeholder||(el.dataset&&(el.dataset.k||el.dataset.tk||el.dataset.fx||el.dataset.pp))||el.id||"Campo";
if(el.type==="color")t+=" (cor)";else if(el.type==="text"&&row&&row.querySelector("input[type=color]"))t+=" (código)";
var key=t+"|"+el.type,c=(seen.get(key)||0)+1;seen.set(key,c);el.setAttribute("aria-label",c>1?t+" "+c:t)})}
nm();var mo=new MutationObserver(function(){clearTimeout(nm.h);nm.h=setTimeout(nm,120)});mo.observe(document.getElementById("pn"),{childList:true,subtree:true});
var xb=document.getElementById("xb"),xp=document.getElementById("xp");if(xb&&xp)new MutationObserver(function(){var w=parseFloat(xb.style.width)||0;xp.setAttribute("aria-valuenow",String(Math.round(w)))}).observe(xb,{attributes:true,attributeFilter:["style"]});
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("#ctc button,.acc,.pb");if(b)try{navigator.vibrate&&navigator.vibrate(4)}catch(_){window.cutaiErr&&cutaiErr(_)}},true);
})();

window.addEventListener('load',function(){window.ensureFonts()});
/* ===== Legenda: maiúscula só no começo do parágrafo + sincronia com a fala ===== */
var CLEAD=.12,SE=/[.?!…]["'”)\]]*$/;
function CF(w,up){w=String(w);if(up)return w.replace(/^([^A-Za-zÀ-ÿ]*)([a-zà-ÿ])/,function(m,a,b){return a+b.toUpperCase()});
var L=w.replace(/[^A-Za-zÀ-ÿ]/g,"");if(!L)return w;if(L.length===1&&!/^[AEO]$/.test(L))return w;
return /^[^A-Za-zÀ-ÿ]*[A-ZÀ-ÖØ-Þ][a-zà-öø-ÿ'’-]*[^A-Za-zÀ-ÿ]*$/.test(w)?w.replace(/[A-ZÀ-ÖØ-Þ]/,function(c){return c.toLowerCase()}):w}
function SC(arr,prev){return arr.map(function(x,i){var pv=i?arr[i-1]:prev;return{w:CF(x.w,!pv||SE.test(pv.w)),s:x.s,e:x.e}})}
function snapW(all,pcm,SR){try{var hop=Math.round(SR*.01),n=Math.floor(pcm.length/hop),e=new Float32Array(n),i,j;
for(i=0;i<n;i++){var q=0,o=i*hop;for(j=0;j<hop*2&&o+j<pcm.length;j+=2){var v=pcm[o+j];q+=v*v}e[i]=Math.sqrt(q/hop)}
var so=Array.prototype.slice.call(e).sort(function(a,b){return a-b}),nf=so[Math.floor(n*.1)]||0,pk=so[Math.floor(n*.95)]||0,thr=Math.max(nf+(pk-nf)*.12,.003),on=[];
for(i=3;i<n;i++)if(e[i]>thr&&e[i-1]<=thr){var c=0;for(j=Math.max(0,i-8);j<i;j++)if(e[j]>thr)c++;if(c<=2)on.push(i*.01)}
var out=all.map(function(x){return{w:x.w,s:x.s,e:x.e}}),N=out.length,anc=[],k;
on.forEach(function(tt){var bk=-1,bd=9;for(k=0;k<N;k++){var d=out[k].s-tt;if(d>-.35&&d<.6&&Math.abs(d)<bd){bd=Math.abs(d);bk=k}}if(bk<0)return;
var bo=9,bt=null;on.forEach(function(u){var dd=Math.abs(out[bk].s-u);if(dd<bo){bo=dd;bt=u}});if(bt!==tt)return;
if(anc.length&&anc[anc.length-1].k>=bk)return;anc.push({k:bk,off:tt-.02-out[bk].s,t:out[bk].s})});
if(anc.length){for(k=0;k<N;k++){var a0=null,a1=null,off=0;for(var z=0;z<anc.length;z++){if(anc[z].k<=k)a0=anc[z];if(anc[z].k>=k){a1=anc[z];break}}
if(a0&&a1&&a0!==a1)off=a0.off+(a1.off-a0.off)*(k-a0.k)/(a1.k-a0.k);else if(a0&&a1)off=a0.off;else if(a0)off=Math.abs(out[k].s-a0.t)<2?a0.off:0;else if(a1)off=Math.abs(a1.t-out[k].s)<2?a1.off:0;
off=Math.max(-.5,Math.min(.5,off));out[k].s=all[k].s+off;out[k].e=all[k].e+off}}
for(k=1;k<N;k++)if(out[k].s<out[k-1].s+.03)out[k].s=out[k-1].s+.03;
for(k=0;k<N;k++){var nx=out[k+1];out[k].e=Math.max(out[k].s+.06,nx?Math.min(out[k].e,nx.s):out[k].e)}
return out}catch(er){return all}}
window.__cutai={T:{S:function(){return S},capD:capD,setT:function(v){t=v},cpoNow:cpoNow,eff:eff,setEff:setEff,words:words,X:function(){return X},fxP:fxP,mf:mf,hk:hk,setSel:function(v){selC=v},CL:CL,sync:function(){sync()},commit:function(){commit()},QC:function(v){QCMP=v}},st:function(){return{cx:S.leg.pos.cx*100,cy:S.leg.pos.cy*100,selC:selC}},CF:CF,SC:SC,snapW:snapW,leg:function(){return S.leg},cap:function(tt){var w=words(),C=CL(),g=null;for(var j=0;j<C.length;j++){if(tt>=w[C[j][0]].s&&tt<=w[C[j][1]-1].e){g=C[j];break}}return g?w.slice(g[0],g[1]).map(function(x){return x.w}).join(" "):""},set:function(tw){S.tw=tw;S.script=tw.map(function(x){return x.w}).join(" ");S.twS=S.script;wc=null;commit()}};

/* ===== Assistente guiado (5 etapas) ===== */
(function(){
var st=0,busy=false,ok=[false,false,false,false,false],xtra={sil:false,zoom:false,jc:false,jd:.35,q:false},pvT=null;
var NAMES=["Vídeo","Legenda","Extras","Processar","Resultado"];
var TITLES=["Escolha o vídeo","Escolha o estilo da legenda","Extras","Processar","Seu vídeo"];
var ABOUT=["Arraste o arquivo ou clique em Escolher vídeo.","Escolha o estilo e ajuste se quiser. É só isso para criar as legendas.","Ligue só o que quiser. Tudo pode ser ajustado depois no editor.","O processamento usa o áudio real do seu vídeo e pode levar alguns minutos. Mantenha esta tela aberta.","Revise no editor ou exporte direto. A qualidade vem do menu no topo."];
var TIPS=[[],["Toque num estilo para aplicá-lo.","A prévia mostra o quadro atual do vídeo."],[],[],[]];
var STG=["Preparando o seu vídeo","Analisando o áudio","Transcrevendo a fala","Organizando as frases em blocos","Escolhendo as palavras em destaque","Montando a prévia"];
var IC=['<path d="M3 7a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM16 10l5-3v10l-5-3"/>','<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 11h4M13 11h4M7 15h6"/>','<path d="M5 3l9 5-4 1.5L8.5 14zM17 13l.8 2.2L20 16l-2.2.8L17 19l-.8-2.2L14 16l2.2-.8z"/>','<path d="M7 5v14l12-7z"/>','<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'];
var sleep=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
function fo(v){v=+v||0;return(v>0?"+":"")+v.toFixed(2).replace(".",",")+" s"}
function mmss(x){x=Math.max(0,Math.round(x));return Math.floor(x/60)+":"+("0"+x%60).slice(-2)}
function fsz(n){return n>1048576?(n/1048576).toFixed(1).replace(".",",")+" MB":Math.max(1,Math.round(n/1024))+" KB"}
var root=document.createElement("div");root.id="wz";root.hidden=true;root.setAttribute("role","dialog");root.setAttribute("aria-modal","true");root.setAttribute("aria-label","CutAI");
root.innerHTML='<div class="wzc"><nav class="wzside" id="wzs" aria-label="Etapas"></nav><section class="wzmain"><button type="button" class="wzclose" id="wzcl" aria-label="Fechar">×</button><h2 id="wzt"></h2><div class="wzbody" id="wzb2"></div><div class="wzf"><button type="button" class="wzbtn" id="wzv">Voltar</button><button type="button" class="wzbtn y" id="wzn">Continuar</button></div></section></div>';
document.body.appendChild(root);
var q=function(i){return document.getElementById(i)};
function fname(){var n=FILE&&FILE.name||"vídeo",m=/\.([a-z0-9]{2,4})$/i.exec(n);return/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(n)?"Vídeo"+(m?" ."+m[1].toLowerCase():""):n}
function fmt0(){var t=(FILE&&FILE.type||"").replace("video/","");return{quicktime:"MOV (iPhone)",mp4:"MP4",webm:"WebM","x-matroska":"MKV"}[t]||t.toUpperCase()}
function vinfo(){var m=Math.floor(dur/60),s=Math.round(dur%60);return{d:(m?m+" min ":"")+s+" s",r:V.videoWidth+"×"+V.videoHeight,o:V.videoHeight>=V.videoWidth?"vertical":"horizontal"}}
function side(){q("wzs").innerHTML='<div class="wzbrand"><b>Cut</b><span>AI</span></div>'+NAMES.map(function(n,i){var cur=i===st,dn=ok[i]&&!cur,can=i<=st||ok[i-1];return'<button type="button" class="wzst'+(cur?" on":"")+(dn?" dn":"")+'" data-st="'+i+'" title="'+n+'"'+(cur?' aria-current="step"':"")+(can&&!busy?"":" disabled")+'>'+(dn?'<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>':'<svg viewBox="0 0 24 24">'+IC[i]+'</svg>')+'<em>'+n+'</em><small>'+(i+1)+'</small></button>'}).join("")+'<button type="button" class="wzst ed" data-st="e"'+(busy?" disabled":"")+'><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/></svg><em>Editor</em></button>'}
function swr(on,id,t,d){return'<label class="wzrow"><span class="wzsw"><input type="checkbox" id="'+id+'"'+(on?" checked":"")+'><i></i></span><span><b>'+t+'</b><small>'+d+'</small></span></label>'}
function opt(on,name,id,t,d,extra){return'<label class="wzopt'+(on?" on":"")+'"><input type="radio" name="'+name+'" id="'+id+'"'+(on?" checked":"")+'><i class="wzrad"></i><span><b>'+t+'</b><small>'+d+'</small>'+(extra||"")+'</span></label>'}
function hv(){return Math.round((.7-S.leg.pos.cy)*100)}
function gallery(){var all=(window.CutAILeg&&CutAILeg.presets)||[];if(!all.length)return"";return all.map(function(P){return'<button type="button" class="wzcard" data-p="'+P.id+'" aria-pressed="'+(S.leg.preset===P.id)+'"><canvas width="240" height="240"></canvas><small>'+(P.nome||P.id)+'</small></button>'}).join("")}
function thumbs(){var _all=(window.CutAILeg&&CutAILeg.presets)||[];if(!_all.length||!window.Legendas)return;var _rw=words(),_sig=S.leg.preset+"|"+(_rw.length?_rw.length+"|"+_rw[0].s:"demo");if(_sig===thumbs.k)return;thumbs.k=_sig;document.querySelectorAll("#wzg .wzcard").forEach(function(b){var P=CutAILeg.presetById(b.dataset.p);if(!P)return;var c=b.querySelector("canvas");if(!c)return;var g=c.getContext("2d");g.clearRect(0,0,360,200);g.fillStyle="#0b0b0e";g.fillRect(0,0,360,200);var ws,tt;if(_rw.length){var gs=CutAILeg.groupsFor(_rw,{preset:P.id,ov:{},pos:{cx:.5,cy:.5},B:.09,per:P.per||3},[]);ws=(gs[0]&&gs[0].length)?gs[0]:_rw.slice(0,3);tt=(ws[0].s+ws[ws.length-1].e)/2}else{ws=Legendas.chunk("sua legenda aqui",{});tt=.6}var _bz=(P.st&&P.st.base&&P.st.base.z)||1,_Bn=Math.min(64,36/Math.max(.5,_bz));try{Legendas.render(g,P,[ws],tt,360,200,{cx:180,cy:100,B:_Bn})}catch(e){window.cutaiErr&&cutaiErr(e)}b.setAttribute("aria-pressed",String(S.leg.preset===P.id))})}
var TXP=null;function txStart(){if(S.tw&&S.tw.length)return Promise.resolve();if(TXP)return TXP;if(GENm||WB){q("gen").click();return Promise.resolve()}TXP=Promise.resolve(whisper()).catch(function(){}).then(function(){TXP=null});return TXP}
var PVP=false,TS=0,ATk="",PO=null,POk="",PVV=null,PVk="",pvR=0,SMP=["Essa","é","a","sua","legenda","em","movimento","no","seu","vídeo"];
function poster(){if(!hasV||!V.src||POk===V.src)return;POk=V.src;PO=null;var v=document.createElement("video"),dn=false;v.muted=true;v.playsInline=true;v.setAttribute("playsinline","");v.preload="auto";
var fin=function(){if(dn)return;dn=true;try{if(v.videoWidth){var c=document.createElement("canvas"),k=Math.min(1,540/v.videoWidth);c.width=Math.round(v.videoWidth*k);c.height=Math.round(v.videoHeight*k);c.getContext("2d").drawImage(v,0,0,c.width,c.height);PO=c}}catch(e){window.cutaiErr&&cutaiErr(e)}try{v.removeAttribute("src");v.load()}catch(e){window.cutaiErr&&cutaiErr(e)}};
v.addEventListener("loadeddata",function(){try{v.currentTime=Math.min(1,(v.duration||2)/3)}catch(e){fin()}});v.addEventListener("seeked",fin);v.addEventListener("error",function(){dn=true});setTimeout(fin,6000);v.src=V.src;try{v.load()}catch(e){window.cutaiErr&&cutaiErr(e)}}
function pvPlay(){if(PVP)return;if(PVV&&PVV.paused){var p=PVV.play();if(p&&p.catch)p.catch(function(){})}}
function pvStart(){if(!hasV||!V.src)return;if(PVV&&PVk===V.src){pvPlay();return}pvStop();var v=document.createElement("video");v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.setAttribute("playsinline","");v.setAttribute("muted","");v.preload="auto";v.src=V.src;PVV=v;PVk=V.src;pvPlay()}
function pvStop(){if(PVV){try{PVV.pause();PVV.removeAttribute("src");PVV.load()}catch(e){window.cutaiErr&&cutaiErr(e)}}PVV=null;PVk=""}
function pvUI(){var k=q("wzsk");if(!k)return;var p=q("wzpp"),m=q("wzmu"),t=q("wzts");if(PVV&&PVV.duration&&document.activeElement!==k)k.value=Math.round(PVV.currentTime/PVV.duration*1000);var a=PVP||(PVV&&PVV.paused)?"Tocar":"Pausar";if(p&&p.textContent!==a)p.textContent=a;var b=PVV&&!PVV.muted?"Som ligado":"Som desligado";if(m&&m.textContent!==b)m.textContent=b;if(t){var rw=words(),g=q("gen"),bz=g&&(g.disabled||!q("pg").hidden),h;if(rw.length)h="Legenda real pronta";else if(bz)h="Transcrevendo a fala… "+Math.round(GPV||0)+'% <button type="button" class="wzpb" id="wzcn">Cancelar</button>';else if(Date.now()-TS<2500)h="Preparando a transcrição…";else h=((q("gm")&&q("gm").textContent)||"A transcrição não terminou.")+' <button type="button" class="wzpb" id="wzrt">Tentar de novo</button>';if(t.dataset.h!==h){t.dataset.h=h;t.innerHTML=h}}}
function pvLoop(){if(st===4&&PVV&&S.segs&&S.segs.length&&!PVV.paused){var ct0=PVV.currentTime;if(segAt(ct0)<0){var nx=S.segs.filter(function(g){return g.a>ct0})[0];try{PVV.currentTime=nx?nx.a:S.segs[0].a}catch(e){window.cutaiErr&&cutaiErr(e)}}}pv();try{pvUI()}catch(e){window.cutaiErr&&cutaiErr(e)}if((st===1||st===4)&&!root.hidden)pvR=requestAnimationFrame(pvLoop)}
function pv(){var c=q("wzp2");if(!c||root.hidden)return;var sv=S.wf;try{var W=270,H=Math.round(W*H0/W0);if(c.height!==H){c.height=H;c.style.aspectRatio=W0+" / "+H0}var g=c.getContext("2d"),pw=PVV&&PVV.videoWidth&&PVV.readyState>1?PVV:null,lv=hasV&&V.videoWidth&&V.readyState>1,src=pw||(lv?V:PO),sw0=pw?pw.videoWidth:lv?V.videoWidth:(PO&&PO.width),sh0=pw?pw.videoHeight:lv?V.videoHeight:(PO&&PO.height);
g.fillStyle="#000";g.fillRect(0,0,c.width,c.height);
if(src&&sw0){var k=Math.max(c.width/sw0,c.height/sh0);g.drawImage(src,(c.width-sw0*k)/2,(c.height-sh0*k)/2,sw0*k,sh0*k)}else{poster();g.fillStyle="#888";g.font="13px system-ui";g.textAlign="center";g.fillText("Carregando prévia…",c.width/2,c.height/2)}
var rw=words();
if(rw.length){try{var _leg=legEff();CutAILeg.drawLegenda(g,_leg,wordsEm(rw),pw?pw.currentTime:(performance.now()/1000)%4,c.width,c.height,null)}catch(e){window.cutaiErr&&cutaiErr(e)}}
else{var _bx=c.width*.14,_bw=c.width*.72;g.fillStyle="rgba(255,255,255,.10)";g.font="600 11px system-ui";g.textAlign="center";g.fillText("Transcrevendo…",c.width/2,c.height*.62-12);g.fillStyle="rgba(255,255,255,.16)";g.beginPath();g.moveTo(_bx+5,c.height*.62);g.arcTo(_bx+_bw*.7,c.height*.62,_bx+_bw*.7,c.height*.62+10,5);g.arcTo(_bx+_bw*.7,c.height*.62+10,_bx,c.height*.62+10,5);g.arcTo(_bx,c.height*.62+10,_bx,c.height*.62,5);g.arcTo(_bx,c.height*.62,_bx+_bw*.7,c.height*.62,5);g.closePath();g.fill();g.beginPath();g.moveTo(_bx+5,c.height*.62+16);g.arcTo(_bx+_bw,c.height*.62+16,_bx+_bw,c.height*.62+26,5);g.arcTo(_bx+_bw,c.height*.62+26,_bx,c.height*.62+26,5);g.arcTo(_bx,c.height*.62+26,_bx,c.height*.62+16,5);g.arcTo(_bx,c.height*.62+16,_bx+_bw,c.height*.62+16,5);g.closePath();g.fill()}
}catch(e){window.cutaiErr&&cutaiErr(e)}finally{S.wf=sv}}
function draw(){navMark();side();q("wzt").textContent=TITLES[st];var b=q("wzb2"),h="";
if(st===0){var i=vinfo();if(hasV){h='<div class="wzbox good"><div class="wzbh"><span class="wzok"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg></span><div><b>Vídeo importado com sucesso!</b><small>'+fname()+'</small></div><button type="button" class="wzbtn" id="wzld">Trocar vídeo</button></div><dl class="wzdl"><div><dt>Duração</dt><dd>'+i.d+'</dd></div><div><dt>Resolução</dt><dd>'+i.r+' ('+i.o+')</dd></div>'+(FILE&&FILE.size?'<div><dt>Tamanho</dt><dd>'+fsz(FILE.size)+'</dd></div>':'')+(FILE&&FILE.type?'<div><dt>Formato</dt><dd>'+fmt0()+'</dd></div>':'')+'</dl><p class="wzhint">Para usar outro arquivo, clique em “Trocar vídeo” ou solte-o aqui.</p></div>'}else h='<div class="wzdrop" id="wzdr"><span class="wzlogo"><svg viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z"/></svg></span><b>Arraste um vídeo aqui</b><small>ou</small><button type="button" class="wzbtn y" id="wzld">Escolher vídeo…</button>'+(function(){try{return localStorage.getItem("cutai5")?'<button type="button" class="wzbtn" id="wzrs">Continuar projeto salvo</button>':""}catch(e){return""}})()+'</div>'}
if(st===1)h='<div class="wzprev"><canvas id="wzp2" width="270" height="480" aria-label="Prévia do vídeo com a legenda"></canvas><div class="wzpc2"><button type="button" class="wzpb" id="wzpp">Pausar</button><input type="range" id="wzsk" min="0" max="1000" value="0" aria-label="Posição do vídeo"><button type="button" class="wzpb" id="wzmu">Som desligado</button></div><div class="wzts" id="wzts" aria-live="polite"></div></div><div class="wzgal" id="wzg">'+gallery()+'</div><div class="wzbox"><div class="wzbh2"><b>Ajustar legenda</b><span class="wzpill">Prévia ao vivo</span></div><div class="wzadj"><div class="wzctl"><label class="wzr"><span>Altura da legenda <b id="wzhv">'+(hv()?Math.abs(hv())+"% "+(hv()>0?"mais alto":"mais baixo"):"padrão")+'</b></span><input type="range" id="wzh" min="-30" max="30" step="1" value="'+hv()+'"></label><div class="wzchips"><button type="button" class="wzchip" data-h="-10">Mais baixo</button><button type="button" class="wzchip" data-h="0">Padrão</button><button type="button" class="wzchip" data-h="10">Mais alto</button></div><label class="wzr"><span>Tempo da legenda <b id="wzso">'+fo(S.so)+'</b></span><input type="range" id="wzsl" min="-0.5" max="0.5" step="0.05" value="'+(+S.so||0)+'"><small>Se a legenda aparece antes da fala, mova para a direita. Se aparece depois, mova para a esquerda.</small></label><button type="button" class="wzbtn" id="wzrh">Restaurar padrão</button></div></div></div>';
if(st===2)h=swr(xtra.sil,"wzx1","Remover silêncios e erros","Tira pausas, hesitações (hum, ahn) e palavras repetidas, e mantém o que você quis dizer.")+'<div class="wzopts">'+opt(!xtra.jc,"wzm","wzm1","Corte Normal","Cortes rápidos e diretos, com áudio e imagem sincronizados.")+opt(xtra.jc,"wzm","wzm2","J-Cut Profissional","A próxima fala pode começar antes da troca de imagem.",'<label class="wzr wzin"><span>Antecipação <b id="wzjv">'+xtra.jd.toFixed(2).replace(".",",")+' s</b></span><input type="range" id="wzjd" min="0.15" max="0.8" step="0.05" value="'+xtra.jd+'"></label>')+'</div>'+swr(xtra.zoom,"wzx2","Zoom dinâmico","Aproxima nas palavras de destaque.")+swr(xtra.q,"wzx3","Realçar cores","Contraste e saturação leves.");
if(st===3)h='<div class="wzst2"><b id="wzm">'+(ok[3]?"Pronto.":busy?"Preparando o seu vídeo…":"Tudo certo para começar.")+'</b><span id="wzpc">'+(ok[3]?"100%":"0%")+'</span></div><div class="wzbar"><div id="wzp"'+(ok[3]?' style="width:100%"':"")+'></div></div><ul class="wzl" id="wzl">'+STG.map(function(s,i){return'<li data-i="'+i+'" class="'+(ok[3]?"ok":"")+'"><i></i>'+s+'</li>'}).join("")+'</ul><p class="wzhint err" id="wze" hidden></p><div class="wzrowb"><button type="button" class="wzbtn y" id="wzgo"'+(busy?" disabled":"")+'>'+(ok[3]?"Processar de novo":"Iniciar")+'</button><button type="button" class="wzbtn" id="wzcx" hidden>Cancelar</button></div>';
if(st===4){var o1=Math.round(dur),f1=Math.round(tot()),nc=Math.max(0,(S.segs||[]).length-1);h='<div class="wzprev"><canvas id="wzp2" width="270" height="480" aria-label="Prévia do vídeo"></canvas><div class="wzpc2"><button type="button" class="wzpb" id="wzpp">Pausar</button><input type="range" id="wzsk" min="0" max="1000" value="0" aria-label="Posição do vídeo"><button type="button" class="wzpb" id="wzmu">Som desligado</button></div></div><dl class="wzdl"><div><dt>Original</dt><dd>'+mmss(o1)+'</dd></div><div><dt>Final</dt><dd>'+mmss(f1)+'</dd></div><div><dt>Cortado</dt><dd>'+mmss(Math.max(0,o1-f1))+'</dd></div><div><dt>Cortes</dt><dd>'+nc+'</dd></div></dl><div class="wzrowb"><button type="button" class="wzbtn y" id="wzex">Exportar</button><button type="button" class="wzbtn" id="wzed">Rever no editor</button></div>'}
b.innerHTML=h;
q("wzv").hidden=st===0;var n=q("wzn");n.hidden=st===4;n.disabled=busy||(st===0&&!hasV)||(st===3&&!ok[3]);n.textContent=st===2?"Processar":"Continuar";
clearInterval(pvT);cancelAnimationFrame(pvR);if(st===1&&hasV&&V.src&&ATk!==V.src&&!(S.tw&&S.tw.length)){ATk=V.src;TS=Date.now();try{audio()}catch(e){window.cutaiErr&&cutaiErr(e)}setTimeout(function(){txStart()},400)}if(st===1||st===4){if(st===1)thumbs();pvStart();pvLoop()}else pvStop();try{rtSet()}catch(e){window.cutaiErr&&cutaiErr(e)}}
function setS(i,s){var li=q("wzl")&&q("wzl").children[i];if(li)li.className=s}
function prog(p,m){var e=q("wzp");if(e)e.style.width=Math.min(100,p)+"%";if(q("wzpc"))q("wzpc").textContent=Math.round(Math.min(100,p))+"%";if(m!=null&&q("wzm"))q("wzm").textContent=m}
async function run(){try{audio();var _m=V.muted;V.muted=true;var _p=V.play();if(_p&&_p.then)_p.then(function(){V.pause();V.muted=_m}).catch(function(){V.muted=_m});else{V.pause();V.muted=_m}}catch(e){window.cutaiErr&&cutaiErr(e)}busy=true;ok[3]=false;draw();q("wzgo").disabled=true;q("wzcx").hidden=false;q("wzcx").onclick=function(){WCAN=true};
var fail=function(m){busy=false;draw();var e=q("wze");if(e){e.hidden=false;e.textContent=m}};
try{
setS(0,"run");prog(2,"Preparando o seu vídeo…");if(!hasV)return fail("Adicione um vídeo primeiro.");await sleep(250);setS(0,"ok");
setS(1,"run");prog(8,"Analisando o áudio…");if(ANP)await Promise.race([ANP,sleep(8000)]);setS(1,"ok");
setS(2,"run");prog(15,"Transcrevendo a fala…");
if(!(S.tw&&S.tw.length)){var _pi=setInterval(function(){prog(15+(GPV||0)*.55,"Transcrevendo a fala…")},400);try{await txStart()}finally{clearInterval(_pi)}var T0=Date.now();
while(q("gen").disabled||!q("pg").hidden){prog(15+GPV*.55,"Transcrevendo a fala…");if(Date.now()-T0>9e5)return fail("A transcrição demorou demais. Tente de novo.");await sleep(400)}}
if(!(S.tw&&S.tw.length))return fail((q("gm").textContent||"Não consegui transcrever.")+" Nada foi marcado como concluído.");
setS(2,"ok");
setS(3,"run");prog(75,"Organizando as frases em blocos…");if(S.leg.preset){commit();tfonts()}await sleep(250);setS(3,"ok");
setS(4,"run");prog(85,"Escolhendo as palavras em destaque…");S.zk=xtra.zoom;var z=q("zk");if(z)z.checked=xtra.zoom;
if(xtra.sil){var rr=smartCut();if(rr<0)rr=trim()}S.jc=xtra.jc?xtra.jd:0;if(xtra.q&&window.cutaiQ)window.cutaiQ(1);commit();setS(4,"ok");
setS(5,"run");prog(95,"Montando a prévia…");V.currentTime=0;await sleep(400);if(!(S.au&&S.au.length)){try{freshVideo()}catch(e9){window.cutaiErr&&cutaiErr(e9)}}setS(5,"ok");prog(100,"Pronto.");
ok[3]=true;busy=false;WZSNAP=sig();draw()
}catch(e){fail("Erro: "+(e&&e.message||e))}}
function navMark(){window.CutAIMark&&window.CutAIMark()}
var RT=["importar","estilo","extras","processar","pronto"],RTq=false,RTf=true;
function rtSet(){if(RTq)return;var d9=document.getElementById("db");if(d9&&!d9.hidden)return;var ed=window.CutAIEd,h=root.hidden?"#/editor/"+(ed?ed.tab():"cu"):"#/assistente/"+RT[st];if(location.hash===h)return;try{if(RTf)history.replaceState(null,"",h);else history.pushState(null,"",h)}catch(e){window.cutaiErr&&cutaiErr(e)}RTf=false;navMark()}
window.CutAIRt=rtSet;document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-rc]");if(b&&window.CutAILib)window.CutAILib.abrir(b.dataset.rc,false)});
window.addEventListener("popstate",function(){var m=/^#\/(\w+)(?:\/(\w+))?/.exec(location.hash||""),r=m&&m[1],r2=m&&m[2];if(!r||busy)return;RTq=true;try{if(r==="editor"){if(!root.hidden)close();if(r2&&window.CutAIEd)window.CutAIEd.set(r2);return}var k=RT.indexOf(r==="assistente"?r2:r);if(k<0)return;if(root.hidden){if(hasV&&S.segs&&S.segs.length)return; /* Fase 11 (defeito 7): projeto em edição — o botão voltar não pode jogar o usuário de volta para "Escolha o vídeo" e parecer que o projeto sumiu */open();}st=hasV?Math.max(1,Math.min(k,ok[3]?4:3)):0;draw()}finally{RTq=false;navMark()}});
var WZSNAP="";function sig(){try{return JSON.stringify([S.segs,S.cpo||0,S.tw||0,S.wf||0,S.rl||0])}catch(e){return""}}
function open(){var db0=document.getElementById("db");if(db0&&location.hash!=="#/projetos")db0.hidden=true;st=hasV?1:0;ok[0]=hasV;root.hidden=false;draw()}
root.addEventListener("pointerdown",function(e){if(e.target.closest&&e.target.closest(".wzpc2"))return;pvPlay()},true);root.addEventListener("input",function(e){if(e.target&&e.target.id==="wzsk"&&PVV&&PVV.duration)PVV.currentTime=e.target.value/1000*PVV.duration});
window.CutAIWz={ocultar:function(){root.hidden=true;navMark()},passos:function(){return NAMES.map(function(n,i){return{n:n,i:i,ok:!!ok[i],ic:IC[i]}})},inicio:function(){var d0=document.getElementById("db");if(d0)d0.hidden=true;root.hidden=true;document.body.classList.add("inicio");navMark()},visivel:function(){return !root.hidden},editor:function(){if(hasV)close()},pronto:function(){return !!(hasV&&V.readyState>0)},abrir:function(i){if(!hasV)return;st=Math.max(1,Math.min(i==null?4:i,ok[3]?4:3));var d0=document.getElementById("db");if(d0)d0.hidden=true;root.hidden=false;draw();try{rtSet()}catch(e){window.cutaiErr&&cutaiErr(e)}}};
function close(){root.hidden=true;try{rtSet()}catch(e){window.cutaiErr&&cutaiErr(e)}navMark();if(GN&&!busy&&!PGLOCK&&!exp&&!(S.au&&S.au.length)){try{freshVideo()}catch(e9){window.cutaiErr&&cutaiErr(e9)}}clearInterval(pvT);cancelAnimationFrame(pvR);pvStop();var db0=document.getElementById("db");if(db0)db0.hidden=true}
function setH(v){v=+v;S.leg.pos.cy=Math.max(.05,Math.min(.95,.7-v/100));var e=q("wzhv");if(e)e.textContent=v?Math.abs(v)+"% "+(v>0?"mais alto":"mais baixo"):"padrão";var r=q("wzh");if(r)r.value=v}
root.addEventListener("click",function(e){var t=e.target.closest("button,.wzdrop");if(!t)return;var id=t.id;
if(id==="wzld"){q("ld").click()}else if(id==="wzrs"){q("rsm").click()}
else if(id==="wzgo"){var rp=document.getElementById("rpd");if(ok[3]&&WZSNAP&&sig()!==WZSNAP&&rp&&rp.showModal){rp.showModal();document.getElementById("rpk").onclick=function(){rp.close();close()};document.getElementById("rpr").onclick=function(){rp.close();S.segs=[{a:0,b:dur}];run()}}else run()}
else if(id==="wzex"){close();q("ex").click()}
else if(id==="wzed"||id==="wzcl")close();
else if(id==="wzpp"){PVP=!(PVP||(PVV&&PVV.paused));if(PVV){if(PVP)PVV.pause();else{var _p=PVV.play();if(_p&&_p.catch)_p.catch(function(){})}}}
else if(id==="wzmu"){if(PVV){PVV.muted=!PVV.muted;if(!PVV.muted){var _q=PVV.play();if(_q&&_q.catch)_q.catch(function(){})}}}
else if(id==="wzrt"){ATk="";TS=Date.now();txStart()}
else if(id==="wzcn"){WCAN=true}
else if(id==="wzrh"){setH(0);S.so=0;commit();draw()}
else if(t.dataset.h!=null){setH(t.dataset.h);commit()}
else if(t.dataset.st==="e"&&!busy)close();else if(t.dataset.st!=null&&!busy){st=+t.dataset.st;draw()}
else if(t.dataset.p){S.leg.preset=t.dataset.p;delete S.leg.perUser;var _pw=(window.CutAILeg&&CutAILeg.presetById(t.dataset.p));if(_pw&&_pw.per)S.leg.per=_pw.per;wc=null;commit();thumbs.k="";thumbs();draw();document.querySelectorAll("#wzg [data-p]").forEach(function(x){x.setAttribute("aria-pressed",String(x.dataset.p===t.dataset.p))})}});
root.addEventListener("input",function(e){var i=e.target.id;if(i==="wzsl"){S.so=+e.target.value;q("wzso").textContent=fo(S.so)}if(i==="wzh")setH(e.target.value);if(i==="wzjd"){xtra.jd=+e.target.value;q("wzjv").textContent=xtra.jd.toFixed(2).replace(".",",")+" s"}});
root.addEventListener("change",function(e){var i=e.target.id;if(i==="wzsl"||i==="wzh")commit();if(i==="wzx1")xtra.sil=e.target.checked;if(i==="wzx2")xtra.zoom=e.target.checked;if(i==="wzx3")xtra.q=e.target.checked;if(i==="wzm1"||i==="wzm2"){xtra.jc=i==="wzm2";draw()}});
["dragover","dragenter"].forEach(function(n){root.addEventListener(n,function(e){if(e.target.closest&&e.target.closest("#wzdr")){e.preventDefault();q("wzdr").classList.add("hot")}})});
root.addEventListener("dragleave",function(){var d=q("wzdr");if(d)d.classList.remove("hot")});
root.addEventListener("drop",function(e){if(!(e.target.closest&&e.target.closest("#wzdr")))return;e.preventDefault();var f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0],fi=q("fi");if(!f||!/^video\//.test(f.type)||!fi)return;try{var dt=new DataTransfer();dt.items.add(f);fi.files=dt.files;fi.dispatchEvent(new Event("change",{bubbles:true}))}catch(x){window.cutaiErr&&cutaiErr(x)}});
q("wzv").onclick=function(){if(!busy&&st>0){st--;draw()}};
q("wzn").onclick=function(){if(busy||q("wzn").disabled)return;ok[st]=true;if(st===2){st=3;draw();run();return}if(st<4){st++;draw()}};
var hb=q("wzb");if(!hb){hb=document.createElement("button");hb.id="wzb";hb.type="button";hb.className="acc wzhb";hb.textContent="Assistente";hb.setAttribute("aria-label","Voltar às etapas");q("ex").parentNode.insertBefore(hb,q("ex"))}
hb.onclick=function(){q("fi").click()};hb.hidden=true;hb.style.display="none";
var eb=document.createElement("button");eb.type="button";eb.className="btn wzem";eb.textContent="Voltar às etapas";eb.onclick=function(e){e.stopPropagation();q("fi").click()};eb.hidden=true;eb.style.display="none";
var em=q("em");if(em)em.appendChild(eb);
setInterval(function(){if(window.cutaiResumed&&hasV&&!busy){window.cutaiResumed=false;ok[0]=ok[1]=ok[2]=ok[3]=true;root.hidden=true;navMark();return}if(root.hidden||busy)return;if(hasV&&!ok[0]){ok[0]=true;if(st===0){st=1}draw()}else if(!hasV&&ok[0]){ok[0]=false;st=0;draw()}},500);
root.hidden=true;navMark();/* Fase 13b-2: sem assistente de 6 passos; o editor abre direto */
/* ===== Zonas seguras (só na tela, nunca no vídeo exportado) ===== */
var ZS=[{n:"Instagram",t:14,b:35,l:6,r:6},{n:"TikTok",t:13,b:25,l:6,r:18},{n:"Shorts",t:15,b:20,l:6,r:14}],zi=-1,zt=null,zo=document.createElement("div");
zo.id="zsf";zo.hidden=true;zo.setAttribute("aria-hidden","true");zo.innerHTML='<i class="zt"></i><i class="zb"></i><i class="zl"></i><i class="zr"></i><span class="zlb"></span>';
var sw=q("sw");if(getComputedStyle(sw).position==="static")sw.style.position="relative";sw.appendChild(zo);
function zlab(){var Z=ZS[zi],lb=zo.querySelector(".zlb");if(S.ar&&S.ar!=="9:16"){lb.textContent=Z.n+": guias valem para 9:16";return}
var y=Math.round(S.leg.pos.cy*100),bad=y!=null&&(y<Z.t||y>100-Z.b);lb.textContent=Z.n+(bad?" · legenda em área coberta":" · aproximado");lb.className="zlb"+(bad?" bad":"")}
function zap(){var Z=ZS[zi];zo.hidden=zi<0;if(zi<0){clearInterval(zt);return}
zo.querySelector(".zt").style.height=Z.t+"%";zo.querySelector(".zb").style.height=Z.b+"%";zo.querySelector(".zl").style.width=Z.l+"%";zo.querySelector(".zr").style.width=Z.r+"%";zlab()}
var zb=document.createElement("button");zb.id="zsb";zb.type="button";zb.className="btn wzhb";zb.textContent="Zonas";zb.setAttribute("aria-label","Zonas seguras das plataformas");zb.setAttribute("aria-pressed","false");
q("ex").parentNode.insertBefore(zb,q("wzb"));
zb.onclick=function(){zi=zi>=ZS.length-1?-1:zi+1;zb.setAttribute("aria-pressed",String(zi>=0));zb.textContent=zi<0?"Zonas":ZS[zi].n;clearInterval(zt);if(zi>=0)zt=setInterval(zlab,500);zap()};
})();

/* transições de corte (estava fora do escopo e quebrava ao carregar) */
(function(){var g=$("trg");function ss(){g.querySelectorAll("button").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.trv===(S.tr||"none")))});$("trd").value=S.trd||25;$("trdo").textContent=((S.trd||25)/100).toFixed(2).replace(".",",")+" s";$("tra").checked=!!S.trAll}
g.onclick=function(e){var b=e.target.closest("button");if(!b)return;S.tr=b.dataset.trv;commit();ss();if(hasV&&S.segs.length>1){t=Math.max(0,S.segs[1].a-.1);try{V.currentTime=t}catch(x){window.cutaiErr&&cutaiErr(x)}play()}};
$("trd").oninput=function(){S.trd=+this.value;ss()};$("trd").onchange=function(){commit()};$("tra").onchange=function(){S.trAll=this.checked;commit()};
var _s9=sync;sync=function(){_s9();ss()};ss()})();
/* ===== Realçar cores ===== */
(function(){
function qi(){return S.qs==null?50:S.qs}
function qSync(){var a=$("qsq");if(!a)return;a.checked=!!S.sq;var r=$("qst");if(document.activeElement!==r)r.value=qi();r.nextElementSibling.textContent=qi()+"%";}
$("qsq").onchange=function(){S.sq=this.checked?1:0;commit()};
$("qst").oninput=function(){S.qs=+this.value;qSync()};$("qst").onchange=function(){commit()};
function on1(){S.sq=1;if(S.qs==null)S.qs=50}
var c=$("qcmp"),dn=function(e){e.preventDefault&&e.preventDefault();QCMP=true},up=function(){QCMP=false};
c.addEventListener("pointerdown",dn);["pointerup","pointerleave","pointercancel"].forEach(function(n){c.addEventListener(n,up)});c.addEventListener("contextmenu",function(e){e.preventDefault()});
window.cutaiQ=function(){if(!hasV)return;on1();qSync()};
var _s=sync;sync=function(){_s();qSync()};qSync();
})();



/* Efeitos: botão de redefinir em cada controle */
(function(){var rows=document.querySelectorAll('.pa[data-p=an] .r');[].forEach.call(rows,function(r){var i=r.querySelector("input[data-fx]");if(!i)return;var b=document.createElement("button");b.type="button";b.className="rst";b.textContent="\u21ba";var n=r.querySelector("label");b.setAttribute("aria-label","Redefinir "+(n?n.textContent:"controle"));b.onclick=function(){i.value=0;i.dispatchEvent(new Event("input",{bubbles:true}));i.dispatchEvent(new Event("change",{bubbles:true}))};(r.querySelector(".tp")||r).appendChild(b)})})();

/* Estilos: cartões Principal e Destaque (papéis) */
(function(){var tt=[].filter.call(document.querySelectorAll(".pa[data-p=cp] .t"),function(x){return x.textContent.trim()==="Cores e fonte"})[0];if(!tt)return;var g=tt.nextElementSibling;
var box=document.createElement("div");box.id="rlc";if(g&&g.dataset.g)box.dataset.g=g.dataset.g;box.className="g";
function card(rk,nm){return'<div class="rlc" data-rl="'+rk+'"><b>'+nm+'</b><div class="rlr"><button type="button" data-rk="b" aria-label="Negrito '+nm+'"><b>B</b></button><button type="button" data-rk="i" aria-label="Itálico '+nm+'"><i>I</i></button><button type="button" data-rk="ul" aria-label="Sublinhado '+nm+'"><u>U</u></button><button type="button" data-rk="u" aria-label="Maiúsculas '+nm+'">Aa</button><button type="button" data-rk="zm" aria-label="Menor '+nm+'">A\u2212</button><button type="button" data-rk="zp" aria-label="Maior '+nm+'">A+</button><button type="button" data-rk="cpick" aria-label="Cor '+nm+'">Cor</button><button type="button" data-rk="r" aria-label="Redefinir '+nm+'">\u21ba</button></div></div>'}
box.innerHTML=card("m","Principal")+card("d","Destaque");(g||tt).insertAdjacentElement("afterend",box);
function apply(rk,k,val){S.rl=S.rl||{};var r=S.rl[rk]||(S.rl[rk]={});var cyc=function(v){return v===undefined?1:v===1?0:undefined};
if(k==="b"){var nb=cyc(r.b);if(nb===undefined)delete r.b;else r.b=nb}else if(k==="i"){var ni=cyc(r.i);if(ni===undefined)delete r.i;else r.i=ni}else if(k==="ul"){if(r.ul===1)delete r.ul;else r.ul=1}else if(k==="u"){var nu=r.u===undefined?1:r.u===1?2:undefined;if(nu===undefined)delete r.u;else r.u=nu}
else if(k==="zm"||k==="zp"){var z=Math.max(.5,Math.min(2.5,Math.round(((r.z||1)+(k==="zp"?.15:-.15))*100)/100));if(z===1)delete r.z;else r.z=z}else if(k==="c"){r.c=val}else if(k==="r"){Object.keys(r).forEach(function(x){delete r[x]})}
if(!Object.keys(r).length)delete S.rl[rk];window.CutAIPB&&window.CutAIPB();commit();sync()}
box.addEventListener("click",function(e){var b=e.target.closest("button[data-rk]");if(!b)return;apply(b.closest(".rlc").dataset.rl,b.dataset.rk)});
box.addEventListener("input",function(e){var i=e.target.closest("input[data-rk=c]");if(i)apply(i.closest(".rlc").dataset.rl,"c",i.value)});
var _s=sync;sync=function(){_s();[].forEach.call(box.querySelectorAll(".rlc"),function(c){var r=(S.rl&&S.rl[c.dataset.rl])||{};[].forEach.call(c.querySelectorAll("button[data-rk]"),function(b){var k=b.dataset.rk,on=(k==="b"||k==="i")?r[k]===1:(k==="ul")?r.ul===1:(k==="u")?r.u===1:false;b.setAttribute("aria-pressed",String(on))});var ci=c.querySelector("input[data-rk=c]");if(ci&&r.c)ci.value=r.c})};sync()})();

/* acessibilidade: linha do tempo por teclado e Esc fecha a folha */
(function(){var tl=$("tl");if(!tl)return;tl.setAttribute("role","slider");tl.setAttribute("tabindex","0");tl.setAttribute("aria-label","Linha do tempo");tl.setAttribute("aria-orientation","horizontal");
tl.addEventListener("keydown",function(e){if(!hasV)return;if(e.key==="Home"){V.currentTime=S.segs.length?S.segs[0].a:0;t=V.currentTime;e.preventDefault();return}else if(e.key==="End"){V.currentTime=S.segs.length?S.segs[S.segs.length-1].b:dur;t=V.currentTime;e.preventDefault();return}});
var _tlacc=document.createElement("div");_tlacc.id="tlacc";_tlacc.setAttribute("role","listbox");_tlacc.setAttribute("aria-label","Clipes de vídeo");(tl.parentNode||document.body).appendChild(_tlacc);
setInterval(function(){tlAccSync();tl.setAttribute("aria-valuemin","0");tl.setAttribute("aria-valuemax",String(Math.round(dur||0)));tl.setAttribute("aria-valuenow",String(Math.round((t||0)*10)/10));tl.setAttribute("aria-valuetext",(t||0).toFixed(1)+" de "+(dur||0).toFixed(1)+" segundos")},500);
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&$("app").classList.contains("open")&&!document.querySelector("dialog[open]")&&$("xs").hidden){var s=$("shx");if(s)s.click()}})})();
/* ===== Qualidade: Studio Quality, Upscale, Identity Lock ===== */
(function(){var c1=$("qa1"),c2=$("qa2"),c3=$("qa3"),hint=$("qah"),slot=$("qaslot");if(!c1)return;
slot.appendChild($("qcard"));var row=$("qsq").closest(".r");if(row)row.hidden=true;
function dim(){var k=RK();return Math.round(W0*k)+"\u00d7"+Math.round(H0*k)}
function qs(){c1.setAttribute("aria-pressed",String(!!S.sq));c2.setAttribute("aria-pressed",String(!!S.up2));c3.setAttribute("aria-pressed",String(S.idl!==0));
var on=[];if(S.sq)on.push("Qualidade de estúdio");if(S.up2)on.push("Ampliar resolução");if(on.length&&S.idl!==0)on.push("Rosto natural");
/* Fase 11 (defeito 9): antes o texto dizia "Studio Quality ligado. Exporta em 540x960" —
   incoerente com a promessa. Agora cada combinação diz a saída real e o que faz. */
var _out=dim();
if(S.up2)hint.textContent="Ampliar resolução ligado: saída real "+_out+" px (ampliada a partir de 540\u00d7960)."+(S.sq?" Qualidade de estúdio também ligada (cor e nitidez).":"");
else if(S.sq)hint.textContent="Qualidade de estúdio ligada (cor e nitidez melhores). Saída real: "+_out+" px — ligue Ampliar resolução para 1080\u00d71920.";
else hint.textContent="Desligado. Saída real: "+_out+" px.";
if(S.idl!==0)hint.textContent+=" Rosto natural ligado (preserva o rosto).";
var tb=document.querySelector('#nv [data-tab=qa]');if(tb)tb.dataset.state=(S.sq||S.up2)?"on":"off"}
c1.onclick=function(){$("qsq").checked=!S.sq;$("qsq").dispatchEvent(new Event("change"));if(S.sq&&S.qs==null)S.qs=50;qs();sync()};
c2.onclick=function(){S.up2=S.up2?0:1;if(S.up2&&S.qs==null)S.qs=50;commit();qs();sync()};
c3.onclick=function(){S.idl=S.idl===0?1:0;commit();qs();sync()};
var _sq=sync;sync=function(){_sq();qs()};qs()})();
/* ===== Editar legenda: palavras, formato, fonte, cor, tamanho e posição ===== */
(function(){
var box=$("wed"),pb=$("wpos"),WS={},sig="",last=-2,COL=["#ffffff","#ffe14a","#ff4d4d","#4dd2ff","#6ee787","#ff8ad8","#111111"];
function sel(){if(selC<0)return null;var C=CL(),c=C[selC];return c?{W:words().slice(c[0],c[1])}:null}
function ks(){return Object.keys(WS)}
var SCP="sel",REC=[];function rec(c){REC=[c].concat(REC.filter(function(x){return x!==c})).slice(0,6)}
function vcols(){try{var cv=document.createElement("canvas");cv.width=cv.height=24;var x=cv.getContext("2d");x.drawImage(V,0,0,24,24);var d=x.getImageData(0,0,24,24).data,m={};for(var i=0;i<d.length;i+=4){var k=(d[i]>>5)+","+(d[i+1]>>5)+","+(d[i+2]>>5);var e=m[k]||(m[k]={n:0,r:0,g:0,b:0});e.n++;e.r+=d[i];e.g+=d[i+1];e.b+=d[i+2]}var hx=function(v){return("0"+Math.round(v).toString(16)).slice(-2)};return Object.keys(m).map(function(k){return m[k]}).sort(function(p,q){return q.n-p.n}).slice(0,5).map(function(e){return"#"+hx(e.r/e.n)+hx(e.g/e.n)+hx(e.b/e.n)})}catch(e){return[]}}function nrm(w){return String(w).toLowerCase().replace(/[^\p{L}\p{N}]/gu,"")}
function cur(){if(SCP==="dest"||SCP==="main")return(S.rl&&S.rl[SCP==="dest"?"d":"m"])||{};var k=ks()[0];return(k!=null&&S.wf&&S.wf[k])||{}}
function ukeys(){var K=ks();if(SCP!=="same"||!K.length)return K;var W=words(),first=W.filter(function(x){return String(hk(x.s))===K[0]})[0];if(!first)return K;var n=nrm(first.w);return W.filter(function(x){return nrm(x.w)===n}).map(function(x){return String(hk(x.s))})}
function upd(fn){if(SCP==="dest"||SCP==="main"){var rk=SCP==="dest"?"d":"m";S.rl=S.rl||{};var r=S.rl[rk]||(S.rl[rk]={});fn(r);if(!Object.keys(r).length)delete S.rl[rk];toast(SCP==="dest"?"Aplicado a todos os destaques.":"Aplicado a todas as palavras principais.");return}var K=ukeys();if(!K.length)return;S.wf=S.wf||{};K.forEach(function(k){var o=S.wf[k]||(S.wf[k]={});fn(o);if(!Object.keys(o).length)delete S.wf[k]});if(SCP==="same")toast(K.length>1?"Aplicado a "+K.length+" palavras iguais.":"Aplicado a 1 palavra.")}
function btn(a,l,on,st){return'<button type="button" data-a="'+a+'" aria-pressed="'+!!on+'"'+(st?' style="'+st+'"':'')+'>'+l+'</button>'}
function rg(id,l,min,max,v,u){return'<div class="r"><label for="'+id+'">'+l+'</label><span class="tp"><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="1" value="'+v+'"><output>'+v+u+'</output></span></div>'}
function render(){
var E=sel();
if(!E){wfbSync();box.innerHTML='<p class="hint" style="display:block;padding:12px;margin:0">Toque numa legenda no vídeo, ou num trecho da aba Trechos, para editar as palavras dela.</p><div style="padding:0 12px 12px"><button class="btn" id="wpick" type="button" style="width:100%">Escolher a legenda deste momento</button></div>';pb.innerHTML='<p class="hint" style="display:block;padding:12px;margin:0">Escolha uma legenda para posicionar e redimensionar.</p>';return}
var o=cur(),n=ks().length,h='<div class="wchs">'+E.W.map(function(x){var k=String(hk(x.s));return'<button type="button" class="wch'+(S.wf&&S.wf[k]?' has':'')+'" data-k="'+k+'" aria-pressed="'+!!WS[k]+'">'+esc(x.w)+'</button>'}).join("")+'</div><div class="sg">'+btn("all","Todas")+btn("none","Nenhuma")+'</div>';
h+='<div class="sg" id="wscp" role="group" aria-label="Aplicar a">'+[["sel","Esta palavra"],["same","Todas iguais"],["dest","Destaques"],["main","Principais"]].map(function(p){return'<button type="button" data-sp="'+p[0]+'" aria-pressed="'+(SCP===p[0])+'">'+p[1]+'</button>'}).join("")+'</div>';
if(!n&&SCP!=="dest"&&SCP!=="main")h+='<p class="hint" style="display:block;padding:0 12px 12px;margin:0">Toque nas palavras que quer formatar.</p>';
else{
h+='<div class="sg wfmt">'+btn("b1","B",o.b===1,"font-weight:900")+btn("b0","Normal",o.b===0)+btn("i1","I",o.i===1,"font-style:italic;font-weight:700")+btn("i0","Reto",o.i===0)+btn("ul","U",o.ul===1,"text-decoration:underline")+'</div>';
h+='<div class="sg">'+btn("u1","ABC",o.u===1)+btn("u2","abc",o.u===2)+btn("u0","Original",!o.u)+'</div>';
h+='<div class="r wfr"><label for="wfn">Fonte</label><select class="sl" id="wfn" aria-label="Fonte das palavras" hidden><option value="">Padrão do estilo</option>'+FONTS33.map(function(f){return'<option'+(o.f===f?' selected':'')+'>'+f+'</option>'}).join("")+'</select></div><div class="wfl" role="listbox" aria-label="Fontes"><button type="button" class="wfc'+(!o.f?" on":"")+'" data-fc="">Padrão do estilo</button>'+FONTS33.map(function(f){return'<button type="button" class="wfc'+(o.f===f?" on":"")+'" data-fc="'+f+'" style="font-family:\''+f+'\',system-ui,sans-serif">'+f+'</button>'}).join("")+'</div>';
h+='<div class="r"><label>Cor</label><span class="wsw">'+COL.map(function(c){return'<button type="button" class="c" data-c="'+c+'" style="background:'+c+'" aria-label="Cor '+c+'" aria-pressed="'+(o.c===c)+'"></button>'}).join("")+'<input type="text" id="wch" maxlength="7" placeholder="#RRGGBB" aria-label="Cor em hexadecimal" value="'+(o.c||"")+'">'+btn("c0","Padrão",!o.c)+'</span></div>'+(REC.length?'<div class="r"><label>Recentes</label><span class="wsw" id="wrc">'+REC.map(function(c){return'<button type="button" class="c" data-c="'+c+'" style="background:'+c+'" aria-label="Cor recente '+c+'"></button>'}).join("")+'</span></div>':'')+'<div class="r"><label>Do vídeo</label><span class="wsw" id="wvc">'+vcols().map(function(c){return'<button type="button" class="c" data-c="'+c+'" style="background:'+c+'" aria-label="Cor do vídeo '+c+'"></button>'}).join("")+'</span></div>';
h+=rg("wsz","Tamanho",50,250,Math.round((o.z||1)*100),"%");
h+='<div style="padding:0 12px 12px"><button class="btn" data-a="clr" type="button" style="width:100%">Limpar formatação das palavras</button></div>'}
box.innerHTML=h;wfbSync();
var e=eff(),pk=Math.round(e.size/(S.leg.B*540)*100);
pb.innerHTML='<div class="sg" id="wsc"><button type="button" data-sc="c" aria-pressed="'+!selAll+'">Este trecho</button><button type="button" data-sc="a" aria-pressed="'+selAll+'">Todas</button></div>'+rg("wpx","Horizontal",5,95,Math.round(e.x),"%")+rg("wpy","Vertical",8,95,Math.round(e.y),"%")+rg("wpk","Tamanho",40,220,pk,"%")+'<div class="sg"><button type="button" id="wpc">Centralizar</button><button type="button" id="wpr">Redefinir trecho</button></div>'}
function ed(){if(selC!==last){last=selC;WS={}}var sg=[selC,selAll,ks().join(","),JSON.stringify(cur()),S.wf?Object.keys(S.wf).length:0,S.tw?S.tw.length:0].join("|");if(sg===sig)return;sig=sg;render()}
function redo(){sig="";render()}
var wfb=document.createElement("div");wfb.id="wfb";wfb.hidden=true;wfb.setAttribute("role","toolbar");wfb.setAttribute("aria-label","Formatar legenda");wfb.innerHTML='<button type="button" data-q="b" aria-label="Negrito"><b>B</b></button><button type="button" data-q="i" aria-label="Itálico"><i>I</i></button><button type="button" data-q="ul" aria-label="Sublinhado"><u>U</u></button><button type="button" data-q="u" aria-label="Maiúsculas">Aa</button><button type="button" data-q="zm" aria-label="Menor">A\u2212</button><button type="button" data-q="zp" aria-label="Maior">A+</button><button type="button" data-q="c" aria-label="Cor"><span class="wfd"></span></button><button type="button" data-q="r" aria-label="Redefinir">\u21ba</button>';
(document.getElementById("sw")||document.body).appendChild(wfb);
wfb.addEventListener("pointerdown",function(e){e.stopPropagation()});
wfb.addEventListener("click",function(e){e.stopPropagation();var b=e.target.closest("button");if(!b)return;var E=sel();if(!E)return;if(!ks().length&&SCP==="sel")E.W.forEach(function(x){WS[String(hk(x.s))]=1});var q=b.dataset.q,o=cur();
var cyc=function(v){return v===undefined?1:v===1?0:undefined};
if(q==="b"){var nb=cyc(o.b);upd(function(r){if(nb===undefined)delete r.b;else r.b=nb})}else if(q==="i"){var ni=cyc(o.i);upd(function(r){if(ni===undefined)delete r.i;else r.i=ni})}else if(q==="ul"){var v2=o.ul===1;upd(function(r){if(v2)delete r.ul;else r.ul=1})}else if(q==="u"){var nu=o.u===undefined?1:o.u===1?2:undefined;upd(function(r){if(nu===undefined)delete r.u;else r.u=nu})}
else if(q==="zm"||q==="zp"){var z=Math.max(.5,Math.min(2.5,Math.round(((o.z||1)+(q==="zp"?.15:-.15))*100)/100));upd(function(r){if(z===1)delete r.z;else r.z=z})}
else if(q==="c"){window.__cutaiWordSel={keys:ks(),scp:SCP};if(window.CutAIWordColor){window.CutAIWordColor();return}return}else if(q==="r"){upd(function(r){Object.keys(r).forEach(function(k){delete r[k]})})}
commit();redo()});
function wfbSync(){wfb.hidden=!sel()||S.hc}
box.addEventListener("click",function(e){var q=e.target.closest("[data-sp]");if(q){SCP=q.dataset.sp;redo();return}var c0=e.target.closest("[data-a=clr]");if(c0&&(SCP==="dest"||SCP==="main")){var rk=SCP==="dest"?"d":"m";if(S.rl)delete S.rl[rk];e.stopImmediatePropagation();toast("Papel redefinido.");commit();redo()}},true);
box.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
if(b.id==="wpick"){var j=clipAt(t);if(j>=0)cSel(j);else if(CL().length){cSel(0);var _w=words();if(_w.length){V.currentTime=_w[0].s+.01;t=V.currentTime}}else toast("Gere as legendas antes.");return}
if(b.dataset.k!=null){if(WS[b.dataset.k])delete WS[b.dataset.k];else WS[b.dataset.k]=1;return redo()}
var a=b.dataset.a,E=sel();if(!a||!E)return;
if(a==="all"){E.W.forEach(function(x){WS[String(hk(x.s))]=1});return redo()}
if(a==="none"){WS={};return redo()}
var o=cur();
if(a==="b1"){var v=o.b===1?undefined:1;upd(function(q){if(v===undefined)delete q.b;else q.b=1})}
else if(a==="b0"){var v0=o.b===0;upd(function(q){if(v0)delete q.b;else q.b=0})}
else if(a==="i1"){var v1=o.i===1;upd(function(q){if(v1)delete q.i;else q.i=1})}
else if(a==="i0"){var v2=o.i===0;upd(function(q){if(v2)delete q.i;else q.i=0})}
else if(a==="ul"){var v3=o.ul===1;upd(function(q){if(v3)delete q.ul;else q.ul=1})}
else if(a==="u1"||a==="u2"){var w=a==="u1"?1:2,v4=o.u===w;upd(function(q){if(v4)delete q.u;else q.u=w})}
else if(a==="u0"){upd(function(q){delete q.u})}
else if(a==="c0"){upd(function(q){delete q.c})}
else if(a==="clr"){upd(function(q){Object.keys(q).forEach(function(k){delete q[k]})})}
else return;
commit();redo()});
box.addEventListener("click",function(e){var b=e.target.closest("button.c");if(!b||!b.dataset.c)return;var c=b.dataset.c;rec(c);upd(function(q){q.c=c});commit();redo()});
box.addEventListener("click",function(e){var f=e.target.closest("[data-fc]");if(!f)return;var s=$("wfn");s.value=f.dataset.fc;s.dispatchEvent(new Event("change",{bubbles:true}))});
box.addEventListener("input",function(e){if(e.target.id==="wsz"){var v=+e.target.value;e.target.nextElementSibling.textContent=v+"%";upd(function(q){if(v===100)delete q.z;else q.z=v/100})}});
box.addEventListener("change",function(e){var i=e.target.id;if(i==="wfn"){var f=e.target.value;upd(function(q){if(f)q.f=f;else delete q.f});ld();commit();redo()}else if(i==="wch"){var hv=e.target.value.trim();if(hv&&hv[0]!=="#")hv="#"+hv;if(/^#[0-9a-fA-F]{6}$/.test(hv)){hv=hv.toLowerCase();rec(hv);upd(function(q){q.c=hv});commit();redo()}else toast("Use o formato #RRGGBB.")}else if(i==="wsz"){commit();redo()}});
function ld(){try{if(window.ensureFonts)ensureFonts()}catch(e){window.cutaiErr&&cutaiErr(e)}[900,400].forEach(function(w){Object.keys(S.wf||{}).forEach(function(k){var f=S.wf[k].f;if(f)document.fonts.load(w+' 24px "'+f+'"').catch(function(){})})})}
pb.addEventListener("input",function(e){var i=e.target.id,v=+e.target.value,u=e.target.nextElementSibling;if(!u)return;u.textContent=v+"%";if(i==="wpx")setEff(v,null,null);else if(i==="wpy")setEff(null,v,null);else if(i==="wpk")setEff(null,null,S.leg.B*540*v/100)});
pb.addEventListener("change",function(e){if(/^wp[xyk]$/.test(e.target.id))commit()});
pb.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;if(b.dataset.sc){selAll=b.dataset.sc==="a";return redo()}var K=cpoKey();
if(b.id==="wpc"){setEff(50,null,null)}else if(b.id==="wpr"){if(K!=null&&S.cpo)delete S.cpo[K]}else return;commit();redo()});
setInterval(function(){if(selC<0||pb.contains(document.activeElement))return;var e=eff(),m={wpx:Math.round(e.x),wpy:Math.round(e.y),wpk:Math.round(e.size/(S.leg.B*540)*100)};Object.keys(m).forEach(function(i){var r=$(i);if(r&&+r.value!==m[i]){r.value=m[i];r.nextElementSibling.textContent=m[i]+"%"}})},250);
var _s=sync;sync=function(){_s();ed()};render();
})();

/* ===== Trechos: emojis automáticos, vícios de linguagem e arquivo .srt ===== */
(function(){
var EM={amor:"❤️",coracao:"❤️",feliz:"😊",felicidade:"😊",alegria:"😄",triste:"😢",chorar:"😭",riso:"😂",rir:"😂",dinheiro:"💰",grana:"💰",lucro:"📈",vendas:"📈",crescer:"📈",crescimento:"📈",fogo:"🔥",incrivel:"🤯",absurdo:"🤯",segredo:"🤫",ideia:"💡",dica:"💡",atencao:"⚠️",cuidado:"⚠️",erro:"❌",certo:"✅",verdade:"✅",sucesso:"🏆",campeao:"🏆",tempo:"⏰",hora:"⏰",casa:"🏠",carro:"🚗",viagem:"✈️",praia:"🏖️",sol:"☀️",chuva:"🌧️",comida:"🍔",cafe:"☕",festa:"🎉",parabens:"🎉",musica:"🎵",video:"🎬",camera:"🎥",celular:"📱",computador:"💻",trabalho:"💼",estudar:"📚",livro:"📚",forca:"💪",treino:"🏋️",saude:"🩺",dormir:"😴",sono:"😴",medo:"😨",raiva:"😡",pensar:"🤔",duvida:"🤔",olha:"👀",olhe:"👀",veja:"👀",aqui:"👇",link:"🔗",novo:"🆕",gratis:"🆓",presente:"🎁",estrela:"⭐",top:"🔝",rapido:"⚡",energia:"⚡",luz:"💡",mundo:"🌍",deus:"🙏",obrigado:"🙏",obrigada:"🙏"},
FL={ne:1,hum:1,hmm:1,ahn:1,eh:1,eee:1,ehh:1,uhm:1,tipo:1};
function nz(w){return String(w).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]/g,"")}
function need(){var W=words();if(!W.length){toast("Gere a legenda primeiro.");return null}return W}
$("gem").onclick=function(){var W=need();if(!W)return;var n=0,seen={},hasE=/\p{Extended_Pictographic}/u,N=W.map(function(x,i){var z=nz(x.w),e=EM[z];if(e&&!hasE.test(x.w)&&!(seen[z]!=null&&i-seen[z]<12)){seen[z]=i;n++;return{w:x.w+e,s:x.s,e:x.e}}return{w:x.w,s:x.s,e:x.e}});if(!n)return toast("Nenhuma palavra combinou com emoji.");setW(N);commit();toast(n+" emojis adicionados. Edite em Trechos.")};
$("gfl").onclick=function(){var W=need();if(!W)return;var del=[];W.forEach(function(x,i){var z=nz(x.w);if(FL[z]&&!(z==="tipo"&&/^(de|do|da|um|uma|o|a)$/.test(nz((W[i+1]||{}).w||""))))del.push(i)});if(!del.length)return toast("Nenhum vício de linguagem encontrado.");if(del.length>=W.length)return;var left=W.length-del.length;if(S.gb)S.gb=S.gb.map(function(q){var d=0;del.forEach(function(i){if(i<q)d++});return q-d}).filter(function(q,ix,a){return q>=0&&q<left&&a.indexOf(q)===ix});setW(W.filter(function(_,i){return del.indexOf(i)<0}));S.gbN=S.tw.length;commit();toast(del.length+" palavras removidas da legenda.")};
$("gsr").onclick=function(){var W=need();if(!W)return;var C=CL(),T0=function(x){var v=et(x);return isFinite(v)?v:x},f=function(x){var ms=Math.round(Math.max(0,x)*1000),h=Math.floor(ms/36e5),m=Math.floor(ms%36e5/6e4),s2=Math.floor(ms%6e4/1e3);return[h,m,s2].map(function(v){return("0"+v).slice(-2)}).join(":")+","+("00"+ms%1e3).slice(-3)},out=C.map(function(c,j){var g=W.slice(c[0],c[1]);return(j+1)+"\n"+f(T0(g[0].s))+" --> "+f(T0(g[g.length-1].e))+"\n"+g.map(function(x){return x.w}).join(" ")+"\n"}).join("\n");dlF(new Blob([out],{type:"text/plain;charset=utf-8"}),(S.name||"legenda")+".srt");toast("Arquivo .srt gerado.")};
})();


/* menu Mais: título + uma linha de descrição por seção; Capa compacta (recolhida) e expande ao tocar */
(function(){var D={"Formato do vídeo":"Proporção para Reels, Feed ou Stories","Capa":"Escolha o quadro e o texto da capa","Ferramentas":"IA de edição e troca de vídeo","Aplicativo":"Tema, atalhos, latência do áudio e armazenamento"};
Array.prototype.forEach.call(document.querySelectorAll('.pa[data-p="pj"] .t'),function(h){var tx=h.textContent.trim();if(!D[tx]||h.querySelector(".tt"))return;h.innerHTML='<span class="tt"><b>'+tx+'</b><small>'+D[tx]+'</small></span>';if(tx==="Capa"&&h.onclick)h.onclick()})})();
/* ===== v3: motor premium — helpers de legenda (legEff / wordsEm / ovWf) ===== */
var FONTS33LIST = FONTS33;
function legEff() {
  var leg = JSON.parse(JSON.stringify(S.leg)); leg.ov = leg.ov || {}; leg.ov.global = leg.ov.global || {};
  /* Correção 2026-12-15: as quebras manuais (S.gb) vão para o desenho —
     timeline, lista, prévia e exportação com o MESMO agrupamento. */
  if (S.gb && S.gb.length && S.gbN === words().length) { leg.quebras = S.gb.slice(1); leg.quebrasExact = true; }
  ["m", "d"].forEach(function (rk) {
    var r = S.rl && S.rl[rk]; if (!r) return;
    var role = rk === "m" ? "base" : "hero";
    var o = leg.ov.global[role] = leg.ov.global[role] || {};
    if (r.b != null) o.w = r.b ? 900 : 400;
    if (r.i != null) o.i = r.i ? 1 : 0;
    if (r.u != null) o.tt = r.u === 1 ? "u" : r.u === 2 ? "l" : "n";
    if (r.z != null) o.z = r.z;
    if (r.c) o.c = r.c;
    if (r.f) o.f = r.f;
  });
  return leg;
}
var CAP_BRANDS = { whatsapp: "WhatsApp", instagram: "Instagram", iphone: "iPhone", pix: "Pix", capcut: "CapCut", cutai: "CutAI", youtube: "YouTube", tiktok: "TikTok", facebook: "Facebook", story: "Story", stories: "Stories", link: "link" };
function wordsEm(w) {
  return w.map(function (x, i) {
    var c = { w: x.w, s: x.s, e: x.e };
    if (S.hw && S.hw[hk(x.s)]) c.em = true;
    var o = S.wf && S.wf[hk(x.s)];
    if (o && (o.f || o.c || o.b != null || o.i != null || o.z || o.ul)) c.ov = o;
    if (o && o.u === 1) c.w = c.w.toUpperCase();
    else if (o && o.u === 2) c.w = c.w.toLowerCase();
    else {
      /* Regra do dono: maiúscula após . ! ? e em nomes próprios/marcas. */
      var bare = c.w.replace(/[^A-Za-zÀ-ÿ]/g, "").toLowerCase();
      if (CAP_BRANDS[bare] && CAP_BRANDS[bare] !== "link") c.w = c.w.replace(/[A-Za-zÀ-ÿ]+/, CAP_BRANDS[bare]);
      else if (i === 0 || /[.?!…]["'”)]*$/.test(w[i - 1].w)) c.w = c.w.charAt(0).toUpperCase() + c.w.slice(1);
    }
    return c;
  });
}
/* Sobreposição por palavra (S.wf: fonte/cor/negrito/itálico/tamanho/sublinhado).
   Usa o layout do próprio motor; só é exata quando o preset não tem variações
   (vars), porque a variação muda a geometria — nesse caso o override fica
   guardado e vale o papel (Principal/Destaque). */
function ovWf(leg, wE) {
  if (!S.wf || !window.Legendas || !Legendas._layout) return;
  try {
    var _P0 = CutAILeg.effectivePreset(leg);
    if (_P0 && _P0.st && ((_P0.st.base && _P0.st.base.cv) || (_P0.st.hero && _P0.st.hero.cv))) return;
  } catch(e){window.cutaiErr&&cutaiErr(e)}
  var P = CutAILeg.effectivePreset(leg);
  if (!P) return;
  var groups = CutAILeg.groupsFor(wE, leg, S.gb);
  if (!groups.length) return;
  var g = Legendas.at(groups, t);
  if (!g) return;
  /* Fase 10 (3): o grupo pode ter uma variação (vars) com geometria própria —
     o overlay tem de usar o mesmo preset variado que draw() usou, senão a
     palavra redesenhada cai no lugar errado. */
  if (window.Legendas.variedFor) { try { P = window.Legendas.variedFor(P, g) || P; } catch(e){window.cutaiErr&&cutaiErr(e)} }
  var o = { cx: leg.pos.cx * W0, cy: leg.pos.cy * H0, B: leg.B * W0 };
  var L; try { L = Legendas._layout(X, P, g, W0, H0, o); } catch (e) { return; }
  if (!L || !L.words) return;
  L.words.forEach(function (wd) {
    var src = wd.src; if (!src) return;
    var ov = S.wf[hk(src.s)];
    if (!ov || (!ov.f && !ov.c && ov.b == null && ov.i == null && !ov.z && !ov.ul)) return;
    var st = wd.st || {};
    var fam = ov.f || st.f || "Poppins";
    var wt = ov.b != null ? (ov.b ? 900 : 400) : (st.w || 700);
    var it = ov.i != null ? !!ov.i : !!st.i;
    var sz = wd.sz * (ov.z || 1);
    X.save();
    X.font = (it ? "italic " : "") + wt + " " + sz + 'px "' + fam + '",system-ui,sans-serif';
    X.textAlign = "center"; X.textBaseline = "alphabetic";
    X.fillStyle = ov.c || st.c || "#fff";
    X.fillText(wd.txt, wd.cx, wd.base);
    if (ov.ul) X.fillRect(wd.cx - wd.w / 2, wd.base + sz * .1, wd.w, Math.max(2, sz * .06));
    X.restore();
  });
}

/* ===== v3: galeria de estilos (45 presets) ===== */
var galKey = "";
function gal() {
  var el = $("gal"); if (!el) return;
  var all = (window.CutAILeg && CutAILeg.presets) || [];
  if (!all.length) return;
  var q = (($("qest") && $("qest").value) || "").toLowerCase();
  var cat = gal.cat || "";
  var wSig = (S.tw && S.tw.length) ? S.tw.length + "|" + S.tw[0].s + "|" + S.tw[S.tw.length - 1].e : "demo";
  var key = [all.length, q, cat, wSig, S.leg.preset].join("|");
  if (key === galKey) return;
  galKey = key;
  var list = all.filter(function (P) {
    if (cat && P.cat !== cat) return false;
    if (q && (P.nome || P.id).toLowerCase().indexOf(q) < 0 && P.id.toLowerCase().indexOf(q) < 0) return false;
    return true;
  });
  el.innerHTML = list.map(function (P) {
    return '<button type="button" data-p="' + P.id + '" role="option" aria-pressed="' + (S.leg.preset === P.id) + '" aria-label="Estilo ' + esc(P.nome || P.id) + '"><canvas width="240" height="240"></canvas><small>' + esc(P.nome || P.id) + '</small></button>';
  }).join("");
  galThumbs();
}
function galThumbs() {
  var all = (window.CutAILeg && CutAILeg.presets) || [];
  if (!all.length || !window.Legendas) return;
  var rw = words();
  Array.prototype.forEach.call(document.querySelectorAll("#gal [data-p]"), function (b) {
    var P = CutAILeg.presetById(b.dataset.p); if (!P) return;
    var c = b.querySelector("canvas"); if (!c) return;
    var g = c.getContext("2d");
    g.clearRect(0, 0, 360, 200); g.fillStyle = "#0b0b0e"; g.fillRect(0, 0, 360, 200);
    var ws, tt;
    if (rw.length) {
      var gs = CutAILeg.groupsFor(rw, { preset: P.id, ov: {}, pos: { cx: .5, cy: .5 }, B: .09, per: P.per || 3 }, []);
      ws = (gs[0] && gs[0].length) ? gs[0] : rw.slice(0, 3); tt = (ws[0].s + ws[ws.length - 1].e) / 2; /* Fase 11: antes tt = início+0.05 s — animações tipo "letters" (0.75 s) mostravam só 1-2 letras */
    } else { ws = Legendas.chunk("sua legenda aqui", {}); tt = .6; }
    var _bz = (P.st && P.st.base && P.st.base.z) || 1, _Bn = Math.min(64, 36 / Math.max(.5, _bz)); /* Fase 11: normaliza o tamanho da prévia — presets com z pequeno (ex.: 0.56) ficavam minúsculos */
    try { Legendas.render(g, P, [ws], tt, 360, 200, { cx: 180, cy: 100, B: _Bn }); } catch(e){window.cutaiErr&&cutaiErr(e)}
    b.setAttribute("aria-pressed", String(S.leg.preset === P.id));
  });
}
function tgal() { /* v3: sem #tgl — a galeria do assistente é desenhada por thumbs() */ }
function tfonts() { try { if (window.ensureFonts) ensureFonts(); } catch(e){window.cutaiErr&&cutaiErr(e)} }

/* ===== v3: Editar legenda (#edleg) ===== */
var edEsc = "all", edPapel = "base", edWord = null, edGrad = false, pickerMode = null;
var REC2 = [];
/* Fase 14-cores: paleta e fileira idênticas à referência (medido nos frames:
   círculos Ø28, pitch 46, primeiro centro x=32; ordem branco→cinzas→preto→amarelo→cores). */
var PALETTE = (function () {
  function hsl(h, sat, li) {
    sat /= 100; li /= 100;
    var c = (1 - Math.abs(2 * li - 1)) * sat, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = li - c / 2, r, g, b;
    if (h < 60) { r = c; g = x; b = 0; } else if (h < 120) { r = x; g = c; b = 0; }
    else if (h < 180) { r = 0; g = c; b = x; } else if (h < 240) { r = 0; g = x; b = c; }
    else if (h < 300) { r = x; g = 0; b = c; } else { r = c; g = 0; b = x; }
    var hx = function (v) { return ("0" + Math.round((v + m) * 255).toString(16)).slice(-2); };
    return "#" + hx(r) + hx(g) + hx(b);
  }
  /* início idêntico ao medido; depois famílias completas na ordem da
     referência: amarelos → laranjas → rosas → vermelhos → verdes →
     ciano → azuis → roxos → magenta → tons de pele/marrons. */
  var out = ["#ffffff", "#aaaaaa", "#757575", "#373737", "#000000", "#ebc518", "#ff8a00", "#ff3b30", "#ff5da2", "#a259ff", "#2f7bff", "#22c55e"];
  [48, 28, 330, 0, 130, 185, 215, 270, 305].forEach(function (h) {
    [[95, 85], [92, 72], [88, 60], [84, 50], [78, 42], [70, 34], [60, 26], [48, 18]].forEach(function (sl) {
      var c = hsl(h, sl[0], sl[1]); if (out.indexOf(c) < 0) out.push(c);
    });
  });
  ["#ffe0bd", "#f1c27d", "#e0ac69", "#c68642", "#8d5524", "#6b4423", "#a9714b", "#7b4b2a",
   "#d2a679", "#b08968", "#96613a", "#5c3d2e", "#e8c39e", "#c89b7b", "#9c6644", "#4a2f23"].forEach(function (c) {
    if (out.indexOf(c) < 0) out.push(c);
  });
  return out;
})();
var ICO_PIPETA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 5.8a2.12 2.12 0 0 0-3 0l-1.7 1.7-1.4-1.4-1.8 1.8 1.4 1.4-7.9 7.9-1.6 4.6 4.6-1.6 7.9-7.9 1.4 1.4 1.8-1.8-1.4-1.4 1.7-1.7a2.12 2.12 0 0 0 0-3Z" fill="currentColor"/></svg>';
var ICO_NENHUM = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M6.2 6.2 17.8 17.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
function corRowHTML(role, attr, comNenhum, ids) {
  var a = attr ? ' data-attr="' + attr + '"' : "";
  var h = "";
  if (comNenhum) h += '<button type="button" class="c ctool" data-nenhum="1" data-role="' + role + '"' + a + ' aria-label="Nenhum" aria-pressed="false">' + ICO_NENHUM + "</button>";
  h += '<button type="button" class="c ctool" data-pipeta="1" data-role="' + role + '"' + a + ' aria-label="Pipeta: pegar cor do vídeo">' + ICO_PIPETA + "</button>";
  h += '<button type="button" class="c crainbow"' + (ids ? ' id="corcustom"' : "") + ' data-rainbow="1" data-plus="1" data-role="' + role + '"' + a + ' aria-label="Cor personalizada"></button>';
  h += '<i class="cdiv" aria-hidden="true"></i>';
  h += '<div class="sd" id="' + (attr ? "" : (role === "hero" ? "corhero" : "corbase")) + '" data-role="' + role + '"' + a + ' role="group" aria-label="' + (attr ? "Cores" : (role === "hero" ? "Cor de destaque" : "Cor principal")) + '">';
  h += PALETTE.map(function (c) {
    return '<button type="button" class="c" data-cor="' + c + '" data-role="' + role + '"' + a + ' style="background:' + c + '" aria-label="Cor ' + c + '" aria-pressed="false"></button>';
  }).join("");
  h += "</div>";
  if (!attr) h += '<button type="button" class="c cgrad"' + (ids ? ' id="corgrad"' : "") + ' data-grad="1" data-role="' + role + '" aria-label="Degradê" aria-pressed="false"></button>';
  return h;
}
function edTrechoKey() {
  var k = cpoKey();
  if (k != null) return String(k);
  var C = CL(), j = clipAt(t), W = words();
  if (j >= 0 && C[j] && W[C[j][0]]) return String(hk(W[C[j][0]].s));
  return null;
}
function ovTarget() {
  if (edEsc === "trecho") { var k = edTrechoKey(); return k != null ? { kind: "trecho", key: k } : { kind: "global" }; }
  if (edEsc === "palavra" && edWord) return { kind: "palavra", key: String(edWord) };
  return { kind: "global" };
}
function ovPut(patch) {
  var tg = ovTarget();
  S.leg.ov = S.leg.ov || {};
  var o;
  if (tg.kind === "global") { o = S.leg.ov.global = S.leg.ov.global || {}; }
  else if (tg.kind === "trecho") { S.leg.ov.trechos = S.leg.ov.trechos || {}; o = S.leg.ov.trechos[tg.key] = S.leg.ov.trechos[tg.key] || {}; }
  else { S.leg.ov.palavras = S.leg.ov.palavras || {}; o = S.leg.ov.palavras[tg.key] = S.leg.ov.palavras[tg.key] || {}; }
  Object.keys(patch).forEach(function (k) {
    if (patch[k] && typeof patch[k] === "object" && !Array.isArray(patch[k])) { o[k] = o[k] || {}; Object.assign(o[k], patch[k]); }
    else o[k] = patch[k];
  });
}
function edRolePatch() { return edPapel === "hero" ? "hero" : "base"; }
function edApplyAndDraw() { commit(); try { draw(); } catch(e){window.cutaiErr&&cutaiErr(e)} edlegSync(true); }
function setTrechoText(txt) {
  var W = words(), C = CL(), j = selC >= 0 ? selC : clipAt(t);
  if (j < 0 || !C[j]) return;
  var i0 = C[j][0], i1 = C[j][1];
  var ws = txt.trim().split(/\s+/).filter(Boolean);
  if (!ws.length) return;
  var s0 = W[i0].s, e0 = W[i1 - 1].e, span = e0 - s0;
  var nw = ws.map(function (w, i) {
    var a = s0 + span * i / ws.length, b = s0 + span * (i + 1) / ws.length;
    return { w: w, s: Math.round(a * 100) / 100, e: Math.round((b - .02) * 100) / 100 };
  });
  var W2 = W.slice();
  W2.splice.apply(W2, [i0, i1 - i0].concat(nw));
  setW(W2); mat();
}
function toggleStar() {
  var W = words(), C = CL(), j = selC >= 0 ? selC : clipAt(t);
  if (j < 0 || !C[j]) return toast("Toque numa legenda primeiro.");
  var g = C[j]; S.hw = S.hw || {};
  var all = true, i;
  for (i = g[0]; i < g[1]; i++) if (!S.hw[hk(W[i].s)]) { all = false; break; }
  for (i = g[0]; i < g[1]; i++) { if (all) delete S.hw[hk(W[i].s)]; else S.hw[hk(W[i].s)] = 1; }
  commit(); try { draw(); } catch(e){window.cutaiErr&&cutaiErr(e)} edlegSync(true);
}
function normalizeHex(v) {
  var m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(v || "").trim());
  if (!m) return null;
  var h = m[1].toLowerCase();
  if (h.length === 3) h = h.split("").map(function (c) { return c + c; }).join("");
  return "#" + h;
}
function hexToHsl(hex) {
  var m = /^#?([0-9a-f]{6})$/i.exec(hex || ""); if (!m) return { h: 48, s: 100, l: 50 };
  var n = parseInt(m[1], 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn, h = 0, s = 0;
  if (d) { s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60; else if (mx === g) h = ((b - r) / d + 2) * 60; else h = ((r - g) / d + 4) * 60; }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}
function hslToHex(h, s, l) {
  h = ((+h || 0) % 360) / 360; s = Math.max(0, Math.min(100, +s || 0)) / 100; l = Math.max(0, Math.min(100, +l || 0)) / 100;
  var q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  function f(t) { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; }
  var hx = function (v) { return ("0" + Math.round(v * 255).toString(16)).slice(-2); };
  return "#" + hx(f(h + 1 / 3)) + hx(f(h)) + hx(f(h - 1 / 3));
}
function pickerHex() {
  var h = +($("corhue").value || 48), s = +($("corsat").value || 100), l = +($("corlum").value || 50);
  return hslToHex(h, s, l);
}
function hexToHsv(hex) {
  var m = /^#?([0-9a-f]{6})$/i.exec(hex || ""); if (!m) return { h: 48, s: 100, v: 100 };
  var n = parseInt(m[1], 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, h = 0;
  if (d) { if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60; else if (mx === g) h = ((b - r) / d + 2) * 60; else h = ((r - g) / d + 4) * 60; }
  return { h: Math.round(h), s: mx ? Math.round(d / mx * 100) : 0, v: Math.round(mx * 100) };
}
function hsvToHex(h, s, v) {
  h = ((+h || 0) % 360 + 360) % 360; s = Math.max(0, Math.min(100, +s || 0)) / 100; v = Math.max(0, Math.min(100, +v || 0)) / 100;
  var c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c, r = 0, g = 0, b = 0;
  if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; } else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; } else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
  var hx = function (q) { return ("0" + Math.round((q + m) * 255).toString(16)).slice(-2); };
  return "#" + hx(r) + hx(g) + hx(b);
}
function pickerSyncFromHex(hex, keepInput) {
  var o = hexToHsl(hex);
  if ($("corhue")) $("corhue").value = o.h;
  if ($("corsat")) $("corsat").value = o.s;
  if ($("corlum")) $("corlum").value = o.l;
  if ($("corhueo")) $("corhueo").textContent = o.h + "°";
  if ($("corsato")) $("corsato").textContent = o.s + "%";
  if ($("corlumo")) $("corlumo").textContent = o.l + "%";
  if ($("corhex") && !keepInput) $("corhex").value = hex;
  var hsv = hexToHsv(hex), sv = $("corsv"), k = $("corsvk");
  if (sv) sv.style.background = "linear-gradient(to top,#000,rgba(0,0,0,0)),linear-gradient(to right,#fff,hsl(" + hsv.h + ",100%,50%))";
  if (k) { k.style.left = hsv.s + "%"; k.style.top = (100 - hsv.v) + "%"; k.style.background = hex; }
  if ($("corprev")) $("corprev").style.background = hex;
}
var pickerSnap = null;
function openPicker(mode) {
  pickerMode = mode || { role: edRolePatch() };
  try { pickerSnap = JSON.stringify(S); } catch (e) { pickerSnap = null; }
  edGrad = !!mode.grad && !pickerMode.attr; /* Fase 12: degradê só vale para a cor do texto */
  var cur = "#ffe14a";
  if (pickerMode.word) cur = "#ffffff";
  else {
    var P = CutAILeg.effectivePreset(S.leg);
    if (P && P.st) { var st = P.st[pickerMode.role === "hero" ? "hero" : "base"];
      if (pickerMode.attr === "traco" && st.s && st.s.c) cur = st.s.c;
      else if (pickerMode.attr === "brilho" && st.gl && st.gl.c) cur = st.gl.c;
      else if (pickerMode.attr === "sombra" && st.sh && st.sh.c) cur = st.sh.c;
      else if (pickerMode.attr === "fundo" && P.box && P.box.c && typeof P.box.c === "string") cur = P.box.c;
      else if (st && st.c && typeof st.c === "string") cur = st.c; }
  }
  pickerSyncFromHex(cur);
  if ($("corok")) { $("corok").textContent = "✓"; $("corok").setAttribute("aria-label", edGrad ? "Usar degradê" : "Usar esta cor"); }
  if ($("corcancel")) { $("corcancel").textContent = "✕"; $("corcancel").setAttribute("aria-label", "Cancelar"); }
  document.body.classList.add("picker-on");
  if ($("cpg")) { $("cpg").hidden = false; }
  renderRecents();
}
function closePicker() { if ($("cpg")) $("cpg").hidden = true; document.body.classList.remove("picker-on"); pickerMode = null; edGrad = false; pickerSnap = null; }
function cancelPicker() {
  if (pickerSnap) {
    try { S = JSON.parse(pickerSnap); } catch(e){window.cutaiErr&&cutaiErr(e)}
    commit(); try { draw(); } catch(e){window.cutaiErr&&cutaiErr(e)} edlegSync(true);
  }
  closePicker();
}
function renderRecents() {
  var el = $("correcentes"); if (!el) return;
  el.innerHTML = REC2.map(function (c) { return '<button type="button" class="c" data-rc="' + c + '" style="background:' + c + '" aria-label="Cor recente ' + c + '"></button>'; }).join("");
}
function applyPickedColor(hex) {
  if (!hex) return;
  REC2 = [hex].concat(REC2.filter(function (x) { return x !== hex; })).slice(0, 6);
  if (pickerMode && pickerMode.word) {
    var keys = (window.__cutaiWordSel && window.__cutaiWordSel.keys) || [];
    var scp = (window.__cutaiWordSel && window.__cutaiWordSel.scp) || "sel";
    if (scp === "dest" || scp === "main") {
      var rk = scp === "dest" ? "d" : "m";
      S.rl = S.rl || {}; var r = S.rl[rk] = S.rl[rk] || {}; r.c = hex;
    } else if (keys.length) {
      S.wf = S.wf || {};
      keys.forEach(function (k) { var o = S.wf[k] = S.wf[k] || {}; o.c = hex; });
    }
    commit(); try { draw(); } catch(e){window.cutaiErr&&cutaiErr(e)}
    return;
  }
  var role = (pickerMode && pickerMode.role) || edRolePatch();
  /* Fase 12: cor de Traço/Brilho/Sombra/Fundo (Principal e Destaque). */
  if (pickerMode && pickerMode.attr && pickerMode.attr !== "cor") {
    if (window.CutAIF12 && window.CutAIF12.aplicarCorAttr) window.CutAIF12.aplicarCorAttr(role, pickerMode.attr, hex);
    return;
  }
  var patch = {};
  if (edGrad) {
    var first = "#ffffff";
    var P = CutAILeg.effectivePreset(S.leg);
    if (P && P.st) { var st = P.st[role]; if (st && st.c && typeof st.c === "string") first = st.c; }
    patch[role] = { c: [first, hex] };
  } else {
    patch[role] = { c: hex };
    if (role === "hero") patch.act = window.CutAIHeroAct ? window.CutAIHeroAct(hex) : { mode: "color", c: hex };
  }
  ovPut(patch);
  edApplyAndDraw();
}
window.CutAIWordColor = function () { openPicker({ word: true }); };

var edSig = "";
function edlegSync(force) {
  var el = $("edleg"); if (!el || !window.CutAILeg) return;
  var W = words(), C = CL(), j = selC >= 0 ? selC : clipAt(t);
  var sg = [selC, selAll, edEsc, edPapel, S.leg.preset, JSON.stringify(S.leg.ov), S.leg.B, S.leg.pos.cx, S.leg.pos.cy, S.leg.per, W.length, j, S.tw ? S.tw.length : 0].join("|");
  if (!force && sg === edSig) return;
  edSig = sg;
  var P = CutAILeg.effectivePreset(S.leg, edTrechoKey(), edWord);
  var edescEl = $("edesc");
  if (edescEl) edescEl.textContent = edEsc === "trecho" ? "Esta legenda" : edEsc === "palavra" ? "Esta palavra" : "Todas as legendas";
  Array.prototype.forEach.call(document.querySelectorAll("#escopo [data-esc]"), function (b) { b.setAttribute("aria-pressed", String(b.dataset.esc === edEsc)); });
  Array.prototype.forEach.call(document.querySelectorAll("#papel [data-papel]"), function (b) { b.setAttribute("aria-pressed", String(b.dataset.papel === edPapel)); });
  var ew = $("edwords");
  if (ew) {
    if (j >= 0 && C[j]) {
      var g = C[j];
      ew.innerHTML = W.slice(g[0], g[1]).map(function (x) {
        var k = String(hk(x.s));
        return '<button type="button" class="wch' + (edWord === k ? " on" : "") + '" data-k="' + k + '" aria-pressed="' + (edWord === k) + '">' + esc(x.w) + '</button>';
      }).join("");
    } else ew.innerHTML = '<p class="hint" style="display:block;padding:8px 0;margin:0">Toque numa legenda no vídeo para editar as palavras dela.</p>';
  }
  var tx = $("edtxt");
  if (tx && document.activeElement !== tx) {
    tx.value = (j >= 0 && C[j]) ? W.slice(C[j][0], C[j][1]).map(function (x) { return x.w; }).join(" ") : "";
  }
  var star = $("edstar");
  if (star && j >= 0 && C[j]) {
    var all = true;
    for (var i = C[j][0]; i < C[j][1]; i++) if (!(S.hw && S.hw[hk(W[i].s)])) { all = false; break; }
    star.setAttribute("aria-pressed", String(all));
  }
  if (P && P.st) {
    var role = edPapel === "hero" ? "hero" : "base";
    var st = P.st[role] || {};
    var curF = st.f || "";
    Array.prototype.forEach.call(document.querySelectorAll("#fontlist [data-f]"), function (b) { b.setAttribute("aria-pressed", String(b.dataset.f === curF)); });
    var bB = $("edbold"), bI = $("edital"), bM = $("edmai");
    if (bB) bB.setAttribute("aria-pressed", String((st.w || 700) >= 800));
    if (bI) bI.setAttribute("aria-pressed", String(!!st.i));
    if (bM) bM.setAttribute("aria-pressed", String(st.tt === "u"));
    var an = $("edan"); if (an) an.value = st.an || "rise";
    var sw = $("edcont"), sh = $("edsomb"), gl = $("edbril"), ls = $("edls");
    if (sw) { var v = st.s ? Math.round(st.s.w * 400) : 0; sw.value = Math.max(0, Math.min(30, v)); if ($("edconto")) $("edconto").textContent = CutAILeg.humanLabel("sw", +sw.value); }
    if (sh) { var v2 = st.sh ? Math.round(st.sh.b * 100) : 0; sh.value = Math.max(0, Math.min(40, v2)); if ($("edsombo")) $("edsombo").textContent = CutAILeg.humanLabel("sh", +sh.value); }
    if (gl) { var v3 = st.gl ? Math.round(st.gl.b * 100) : 0; gl.value = Math.max(0, Math.min(30, v3)); if ($("edbrilo")) $("edbrilo").textContent = +gl.value === 0 ? "Sem brilho" : +gl.value < 10 ? "Suave" : +gl.value < 20 ? "Médio" : "Forte"; }
    if (ls) { var v4 = st.ls != null ? Math.round(st.ls * 100) : 0; ls.value = Math.max(-2, Math.min(12, v4)); if ($("edlso")) $("edlso").textContent = CutAILeg.humanLabel("ls", +ls.value); }
    var cx = $("edcaixa"); if (cx) cx.checked = !!P.box;
  }
  var _ef = eff(), sz = $("edsize"), so = $("edsizeo");
  if (sz) { var _szv = Math.round(_ef.size / 540 * 100); sz.value = _szv; if (so) so.textContent = _szv + "%"; } /* Fase 11: tamanho efetivo (trecho selecionado) e não só o global */
  var pe = $("edper"), po = $("edpero");
  if (pe) { var _pv = S.leg.perUser ? (S.leg.per || 3) : (((window.CutAILeg && CutAILeg.presetById(S.leg.preset)) || {}).per || S.leg.per || 3); pe.value = _pv; if (po) po.textContent = _pv + (_pv === 1 ? " palavra" : " palavras"); }
  Array.prototype.forEach.call(document.querySelectorAll("#edleg [data-pos]"), function (b) {
    var cy = b.dataset.pos === "top" ? .24 : b.dataset.pos === "center" ? .5 : .65;
    b.setAttribute("aria-pressed", String(Math.abs(_ef.y / 100 - cy) < .06)); /* Fase 11: posição efetiva (trecho selecionado) */
  });
}
function buildCats() {
  var el = $("catest"); if (!el) return;
  var all = (window.CutAILeg && CutAILeg.presets) || [];
  var cats = [];
  all.forEach(function (P) { if (P.cat && cats.indexOf(P.cat) < 0) cats.push(P.cat); });
  el.innerHTML = '<button type="button" data-cat="" aria-pressed="' + (!gal.cat) + '">Todas</button>' + cats.map(function (c) { return '<button type="button" data-cat="' + esc(c) + '" aria-pressed="' + (gal.cat === c) + '">' + esc(c) + '</button>'; }).join("");
}
function buildFontList() {
  var el = $("fontlist"); if (!el) return;
  var q = (($("qfon") && $("qfon").value) || "").toLowerCase();
  var list = FONTS33.filter(function (f) { return !q || f.toLowerCase().indexOf(q) >= 0; });
  el.innerHTML = list.map(function (f) {
    return '<button type="button" class="wfc" data-f="' + esc(f) + '" style="font-family:\'' + esc(f) + '\',system-ui,sans-serif">' + esc(f) + '</button>';
  }).join("");
  edlegSync(true);
}
function buildSwatches() {
  [["crowbase", "base"], ["crowhero", "hero"]].forEach(function (pair) {
    var el = $(pair[0]); if (!el) return;
    el.innerHTML = corRowHTML(pair[1], null, false, pair[1] === "base");
  });
}
(function edlegInit() {
  var lhm = $("edlhm");
  if (lhm && lhm.closest) { var row = lhm.closest(".r"); if (row) row.hidden = true; }
  buildSwatches();
  buildFontList();
  if (window.CutAILeg) CutAILeg.loadPresets().then(function () { buildCats(); galKey = ""; gal(); buildFontList(); });
  var gal_el = $("gal");
  if (gal_el) gal_el.addEventListener("click", function (e) {
    var b = e.target.closest("[data-p]"); if (!b) return;
    S.leg.preset = b.dataset.p; delete S.leg.perUser; var _pg = (window.CutAILeg && CutAILeg.presetById(b.dataset.p)); if (_pg && _pg.per) S.leg.per = _pg.per;
    try { if (window.ensureFonts) ensureFonts(); } catch(err){window.cutaiErr&&cutaiErr(err)}
    edApplyAndDraw(); galKey = ""; gal();
  });
  var qest = $("qest");
  if (qest) qest.addEventListener("input", function () { galKey = ""; gal(); });
  var catest = $("catest");
  if (catest) catest.addEventListener("click", function (e) {
    var b = e.target.closest("[data-cat]"); if (!b) return;
    gal.cat = b.dataset.cat || ""; galKey = ""; gal(); buildCats();
  });
  var qfon = $("qfon");
  if (qfon) qfon.addEventListener("input", buildFontList);
  var fl = $("fontlist");
  if (fl) fl.addEventListener("click", function (e) {
    var b = e.target.closest("[data-f]"); if (!b) return;
    var role = edRolePatch(), patch = {};
    patch[role] = { f: b.dataset.f };
    ovPut(patch);
    try { if (window.ensureFonts) ensureFonts(); } catch(err){window.cutaiErr&&cutaiErr(err)}
    edApplyAndDraw();
  });
  var escopo = $("escopo");
  if (escopo) escopo.addEventListener("click", function (e) {
    var b = e.target.closest("[data-esc]"); if (!b) return;
    edEsc = b.dataset.esc; edlegSync(true);
  });
  var papel = $("papel");
  if (papel) papel.addEventListener("click", function (e) {
    var b = e.target.closest("[data-papel]"); if (!b) return;
    edPapel = b.dataset.papel; edlegSync(true);
  });
  var ew = $("edwords");
  if (ew) ew.addEventListener("click", function (e) {
    var b = e.target.closest("[data-k]"); if (!b) return;
    edWord = b.dataset.k; edEsc = "palavra"; edlegSync(true);
  });
  var edtxt = $("edtxt");
  if (edtxt) {
    edtxt.addEventListener("input", function () { setTrechoText(edtxt.value); try { draw(); } catch(e){window.cutaiErr&&cutaiErr(e)} });
    edtxt.addEventListener("change", function () { commit(); });
  }
  function bindBtn(id, fn) { var b = $(id); if (b) b.addEventListener("click", fn); }
  bindBtn("eddiv", function () { cSplit(); edlegSync(true); });
  bindBtn("edjun", function () { cMerge(); edlegSync(true); });
  bindBtn("eddup", function () { cDup(); edlegSync(true); });
  bindBtn("eddel", function () { cDel(); edlegSync(true); });
  bindBtn("edstar", toggleStar);
  bindBtn("edundo", function () { go(-1); });
  bindBtn("edrest", function () {
    var tg = ovTarget();
    if (tg.kind === "global") {
      S.leg.ov.global = {};
      S.leg.B = .09; S.leg.pos = { cx: .5, cy: .65 };
      var P = CutAILeg.presetById(S.leg.preset); S.leg.per = (P && P.per) || 3;
    } else if (tg.kind === "trecho" && S.leg.ov.trechos) delete S.leg.ov.trechos[tg.key];
    else if (tg.kind === "palavra" && S.leg.ov.palavras) delete S.leg.ov.palavras[tg.key];
    edApplyAndDraw();
  });
  bindBtn("edok", function () { commit(); var s = $("shx"); if (s) s.click(); });
  bindBtn("edbold", function () {
    var P = CutAILeg.effectivePreset(S.leg), role = edRolePatch();
    var cur = P && P.st && P.st[role] ? (P.st[role].w || 700) : 700;
    var patch = {}; patch[role] = { w: cur >= 800 ? 400 : 900 };
    ovPut(patch); edApplyAndDraw();
  });
  bindBtn("edital", function () {
    var P = CutAILeg.effectivePreset(S.leg), role = edRolePatch();
    var cur = P && P.st && P.st[role] ? !!P.st[role].i : false;
    var patch = {}; patch[role] = { i: cur ? 0 : 1 };
    ovPut(patch); edApplyAndDraw();
  });
  bindBtn("edmai", function () {
    var P = CutAILeg.effectivePreset(S.leg), role = edRolePatch();
    var cur = P && P.st && P.st[role] ? P.st[role].tt : "n";
    var patch = {}; patch[role] = { tt: cur === "u" ? "n" : "u" };
    ovPut(patch); edApplyAndDraw();
  });
  /* Fase 13b: a cor Destaque só aparece quando há um efeito de palavra ativa; sem ele, tocar na cor "não fazia nada".
     Agora, sem efeito ligado, ligamos o efeito "Cor" (a palavra falada fica com a cor de Destaque) e avisamos. */
  function heroAct(hex) {
    var cur = null;
    try { var P = CutAILeg.effectivePreset(S.leg); cur = P && P.act; } catch(e){window.cutaiErr&&cutaiErr(e)}
    /* preserva o efeito já ativo (modo, intensidade…): antes só a cor era gravada e o modo se perdia */
    var a = Object.assign({}, cur || {}, { c: hex });
    /* "dim" (escurecer o resto) e "none" não usam cor: ligamos "Cor" para o Destaque ficar visível */
    if (!a.mode || a.mode === "none" || a.mode === "dim") { a.mode = "color"; delete a.dim; try { toast("Destaque aplicado à palavra que está sendo falada."); } catch(e){window.cutaiErr&&cutaiErr(e)} }
    return a;
  }
  window.CutAIHeroAct = heroAct;
  function swatchClick(e) {
    var b = e.target.closest("[data-cor]"); if (!b) return;
    var role = b.dataset.role || edRolePatch();
    var patch = {};
    patch[role] = { c: b.dataset.cor };
    if (role === "hero") patch.act = heroAct(b.dataset.cor);
    ovPut(patch); edApplyAndDraw();
  }
  var cb = $("corbase"), ch = $("corhero");
  if (cb) cb.addEventListener("click", swatchClick);
  if (ch) ch.addEventListener("click", swatchClick);
  /* Fase 14-cores: arco-íris/degradê/pipeta/⊘ são delegados no #edleg (fileiras da referência). */
  bindBtn("corok", function () {
    var inp = $("corhex"), hex = normalizeHex(inp && inp.value);
    if (!hex) {
      if (inp) { inp.setAttribute("aria-invalid", "true"); inp.focus(); inp.select(); }
      toast("Código inválido. Use #RGB ou #RRGGBB.");
      return;
    }
    if (inp) { inp.removeAttribute("aria-invalid"); inp.value = hex; }
    pickerSyncFromHex(hex); applyPickedColor(hex);
    closePicker(); renderRecents(); edlegSync(true);
  });
  bindBtn("corcancel", cancelPicker);
  var cr = $("correcentes");
  if (cr) cr.addEventListener("click", function (e) {
    var b = e.target.closest("[data-rc]"); if (!b) return;
    pickerSyncFromHex(b.dataset.rc);
  });
  ["corhue", "corsat", "corlum"].forEach(function (id) {
    var s = $(id);
    if (!s) return;
    s.addEventListener("input", function () {
      var hex = pickerHex();
      if ($("corhueo")) $("corhueo").textContent = $("corhue").value + "°";
      if ($("corsato")) $("corsato").textContent = $("corsat").value + "%";
      if ($("corlumo")) $("corlumo").textContent = $("corlum").value + "%";
      if ($("corhex")) $("corhex").value = hex;
      applyPickedColor(hex);
    });
    s.addEventListener("change", function () { commit(); });
  });
  var chx = $("corhex");
  if (chx) {
    chx.addEventListener("input", function () {
      var hex = normalizeHex(chx.value), seis = /^#?[0-9a-f]{6}$/i.test(chx.value.trim());
      if (hex) {
        chx.removeAttribute("aria-invalid");
        pickerSyncFromHex(hex, true);
        if (seis) applyPickedColor(hex);
      } else if (chx.value.trim()) chx.setAttribute("aria-invalid", "true");
    });
    chx.addEventListener("change", function () {
      var hex = normalizeHex(chx.value);
      if (hex) { chx.removeAttribute("aria-invalid"); chx.value = hex; pickerSyncFromHex(hex); applyPickedColor(hex); commit(); }
      else { chx.setAttribute("aria-invalid", "true"); toast("Código inválido. Use #RGB ou #RRGGBB."); }
    });
    chx.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); $("corok").click(); } });
  }
  var corsv = $("corsv");
  if (corsv) {
    var svDrag = function (e) {
      var r = corsv.getBoundingClientRect(); if (!r.width) return;
      var px = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      var py = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
      var hex = hsvToHex(+($("corhue") && $("corhue").value || 48), px * 100, (1 - py) * 100);
      pickerSyncFromHex(hex); applyPickedColor(hex);
    };
    corsv.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      try { corsv.setPointerCapture(e.pointerId); } catch(err){window.cutaiErr&&cutaiErr(err)}
      svDrag(e);
      var mv = function (ev) { svDrag(ev); };
      var up = function () {
        corsv.removeEventListener("pointermove", mv);
        corsv.removeEventListener("pointerup", up);
        corsv.removeEventListener("pointercancel", up);
        commit();
      };
      corsv.addEventListener("pointermove", mv);
      corsv.addEventListener("pointerup", up);
      corsv.addEventListener("pointercancel", up);
    });
  }
  var edsize = $("edsize");
  if (edsize) {
    edsize.addEventListener("input", function () { setEff(null, null, +edsize.value / 100 * 540); if ($("edsizeo")) $("edsizeo").textContent = edsize.value + "%"; try { draw(); } catch(e){window.cutaiErr&&cutaiErr(e)} }); /* Fase 11: slider edita o tamanho efetivo (trecho ou global) */
    edsize.addEventListener("change", function () { commit(); });
  }
  var edper = $("edper");
  if (edper) {
    edper.addEventListener("input", function () { S.leg.per = +edper.value; S.leg.perUser = true; if ($("edpero")) $("edpero").textContent = edper.value + (+edper.value === 1 ? " palavra" : " palavras"); try { draw(); } catch(e){window.cutaiErr&&cutaiErr(e)} });
    edper.addEventListener("change", function () { commit(); });
  }
  Array.prototype.forEach.call(document.querySelectorAll("#edleg [data-pos]"), function (b) {
    b.addEventListener("click", function () {
      setEff(50, b.dataset.pos === "top" ? 24 : b.dataset.pos === "center" ? 50 : 65, null); /* Fase 11: posição efetiva (trecho ou global) */
      edApplyAndDraw();
    });
  });
  var edcont = $("edcont");
  if (edcont) {
    edcont.addEventListener("input", function () {
      var v = +edcont.value, patch = {};
      var P = CutAILeg.effectivePreset(S.leg);
      var col = (P && P.st && P.st.base && P.st.base.s) ? P.st.base.s.c : "#000000";
      patch.base = { s: v === 0 ? null : { w: v / 400, c: col } };
      patch.hero = { s: v === 0 ? null : { w: v / 400, c: col } };
      ovPut(patch);
      if ($("edconto")) $("edconto").textContent = CutAILeg.humanLabel("sw", v);
      try { draw(); } catch(e){window.cutaiErr&&cutaiErr(e)}
    });
    edcont.addEventListener("change", function () { commit(); });
  }
  /* Sombra: os 4 sliders (Opacidade/Desfocar/Distância/Ângulo) são ligados
     no bloco Sombra, com escritor único que preserva a cor de cada papel. */
  var edbril = $("edbril");
  if (edbril) {
    edbril.addEventListener("input", function () {
      var v = +edbril.value, patch = {};
      var P = CutAILeg.effectivePreset(S.leg);
      var col = (P && P.st && P.st.base && P.st.base.gl) ? P.st.base.gl.c : "#ffd000";
      patch.base = { gl: v === 0 ? null : { c: col, b: v / 100 } };
      patch.hero = { gl: v === 0 ? null : { c: col, b: v / 100 } };
      ovPut(patch);
      if ($("edbrilo")) $("edbrilo").textContent = v === 0 ? "Sem brilho" : v < 10 ? "Suave" : v < 20 ? "Médio" : "Forte";
      try { draw(); } catch(e){window.cutaiErr&&cutaiErr(e)}
    });
    edbril.addEventListener("change", function () { commit(); });
  }
  var edcaixa = $("edcaixa");
  if (edcaixa) edcaixa.addEventListener("change", function () {
    ovPut({ box: edcaixa.checked ? { scope: "block", c: "rgba(0,0,0,.55)", px: .55, py: .3, r: .14 } : null });
    edApplyAndDraw();
  });
  var edls = $("edls");
  if (edls) {
    edls.addEventListener("input", function () {
      var v = +edls.value, patch = {};
      patch.base = { ls: v / 100 }; patch.hero = { ls: v / 100 };
      ovPut(patch);
      if ($("edlso")) $("edlso").textContent = CutAILeg.humanLabel("ls", v);
      try { draw(); } catch(e){window.cutaiErr&&cutaiErr(e)}
    });
    edls.addEventListener("change", function () { commit(); });
  }
  /* Refinamento Fase 14: sem seletor nativo — a grade de Animações aplica
     direto por aqui (mesmo ovPut base/hero de antes). */
  window.CutAIApplyAnim = function (id) {
    var patch = {};
    patch.base = { an: id }; patch.hero = { an: id };
    ovPut(patch); edApplyAndDraw();
  };
  var csub = $("csub");
  if (csub) csub.addEventListener("click", function (e) {
    var b = e.target.closest("[data-u]"); if (!b) return;
    Array.prototype.forEach.call(csub.querySelectorAll("[data-u]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    /* Correção 2026-12-15: sem scrollIntoView — ele rolava a folha de volta
       e brigava com o reset de scroll (fantasmas no Safari). Quem reseta é
       o controlador único em fix15.js. */
  });
  var _sE = sync;
  sync = function () { _sE(); edlegSync(); };
  edlegSync(true);
})();

/* ===== Fase 12 — layout CapCut + prévias ao vivo + animações/efeitos reais =====
   Tudo aqui é aditivo: não muda os 45 presets, não toca no motor (só o usa),
   não regride a Fase 11 (Destaque fora de "Mais opções", seleção na prévia,
   timeline, nuvem). O que o CapCut tem e o CutAI não tem de verdade fica fora
   e documentado no relatório — sem botão morto. */
(function () {
"use strict";
var Pcp = document.querySelector('.pa[data-p="cp"]');
if (!Pcp || !window.Legendas || !window.CutAILeg) return;

/* ---------- 1. Prévias AO VIVO (Adendo A) ---------- */
var DEMO_WS = null;
try { DEMO_WS = Legendas.chunk("sua legenda aqui", {}); } catch (e) { DEMO_WS = []; }
function demoPrep(presetId, ov) {
  /* Pré-computa grupos + preset efetivo UMA vez por card; o loop só renderiza. */
  try {
    var leg = { preset: presetId, ov: { global: ov || {} }, B: .09, pos: { cx: .5, cy: .5 }, per: 3 };
    var groups = CutAILeg.groupsFor(DEMO_WS, leg, []);
    var P = CutAILeg.effectivePreset(leg);
    /* Os presets chegam por fetch (loadPresets, assíncrono): antes de carregarem,
       effectivePreset devolve null e a prévia ficaria em branco para sempre
       (o loop apagava o quadro estático e o render lançava, silenciado). */
    if (!P || !groups || !groups.length) return null;
    var z = (P && P.st && P.st.base && P.st.base.z) || 1;
    return { groups: groups, P: P, B: Math.min(64, 36 / Math.max(.5, z)), t0: DEMO_WS[0].s - .1, t1: DEMO_WS[DEMO_WS.length - 1].e + .5 };
  } catch (e) { return null; }
}
function demoFrame(g, W, H, t, demo) {
  if (!demo || !demo.P || !demo.groups.length) return;
  g.clearRect(0, 0, W, H); g.fillStyle = "#0b0b0e"; g.fillRect(0, 0, W, H);
  var cyc = 2.4, span = demo.t1 - demo.t0;
  var tq = demo.t0 + ((t % cyc) / cyc) * span;
  try { Legendas.render(g, demo.P, demo.groups, tq, W, H, { cx: W / 2, cy: H / 2, B: demo.B }); } catch(e){window.cutaiErr&&cutaiErr(e)}
}
var LivePrev = (function () {
  var items = [], io = null, raf = 0, reduced = false;
  try { reduced = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); } catch(e){window.cutaiErr&&cutaiErr(e)}
  function kick() { if (raf || reduced) return; raf = requestAnimationFrame(loop); }
  function loop(now) {
    raf = 0; var n = 0, anyVis = false;
    /* Fase 13b: sem gastar bateria à toa — com o vídeo tocando ou o app em segundo plano, as prévias param */
    var parado = (typeof playing !== "undefined" && playing) || document.hidden || (window.__cutaiScrollUntil && performance.now() < window.__cutaiScrollUntil);
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (!it.cv.isConnected) continue;
      if (!it.vis) continue;
      anyVis = true;
      if (parado || now < it.next || n >= 2) continue;
      n++; it.t += .13;
      try { demoFrame(it.cv.getContext("2d"), it.cv.width, it.cv.height, it.t, it.demo); } catch(e){window.cutaiErr&&cutaiErr(e)}
      it.next = now + 140 + (i % 3) * 30;
    }
    if (anyVis) raf = parado ? (setTimeout(function () { kick(); }, 250), 0) : requestAnimationFrame(loop);
  }
  var pend = [], pendTimer = 0;
  function pendTick() {
    pendTimer = 0;
    var rest = [];
    pend.forEach(function (q) {
      if (!q.cv.isConnected) return;
      var demo = demoPrep(q.presetId, q.ov);
      if (demo) { try { regDo(q.cv, demo); } catch(e){window.cutaiErr&&cutaiErr(e)} return; }
      if (++q.n < 30) rest.push(q);
    });
    pend = rest;
    if (pend.length) pendTimer = setTimeout(pendTick, 400);
  }
  function reg(cv, presetId, ov) {
    if (!cv || cv.__live) return;
    if (pend.some(function (q) { return q.cv === cv; })) return;
    var demo = demoPrep(presetId, ov);
    if (!demo) { pend.push({ cv: cv, presetId: presetId, ov: ov, n: 0 }); if (!pendTimer) pendTimer = setTimeout(pendTick, 400); return; }
    regDo(cv, demo);
  }
  function regDo(cv, demo) {
    if (cv.__live) return;
    if (!io) {
      io = new IntersectionObserver(function (es) {
        es.forEach(function (en) { var it = en.target.__live; if (it) { it.vis = en.isIntersecting; if (it.vis) kick(); } });
      }, { rootMargin: "80px" });
    }
    var it = { cv: cv, demo: demo, vis: false, t: Math.random() * 2.4, next: 0 };
    cv.__live = it; items.push(it); io.observe(cv);
    if (reduced) { try { demoFrame(cv.getContext("2d"), cv.width, cv.height, 1.2, demo); } catch(e){window.cutaiErr&&cutaiErr(e)} }
  }
  return { reg: reg, reduced: reduced };
})();
/* Carrega as fontes dos 45 presets uma vez, para os cards renderizarem certos. */
try {
  CutAILeg.loadPresets().then(function (all) {
    try { if (window.Legendas) Legendas.load(all); } catch(e){window.cutaiErr&&cutaiErr(e)}
    try { gcarFill(); } catch(e){window.cutaiErr&&cutaiErr(e)}
  });
} catch(e){window.cutaiErr&&cutaiErr(e)}

/* ---------- 2. Favoritos (long-press) ---------- */
var FAVK = "cutai.fav12", favSet = {}, favHintShown = false;
try { JSON.parse(localStorage.getItem(FAVK) || "[]").forEach(function (id) { favSet[id] = 1; }); } catch(e){window.cutaiErr&&cutaiErr(e)}
function favSave() { try { localStorage.setItem(FAVK, JSON.stringify(Object.keys(favSet))); } catch(e){window.cutaiErr&&cutaiErr(e)} }
function toggleFav(pid) {
  if (favSet[pid]) { delete favSet[pid]; toast("Removido dos Favoritos."); }
  else { favSet[pid] = 1; toast("Adicionado aos Favoritos."); }
  favSave(); galKey = ""; gal();
}
var galEl = $("gal");
if (galEl) {
  var lpTimer = 0, lpPid = null, lpFired = false, lpX = 0, lpY = 0;
  galEl.addEventListener("pointerdown", function (e) {
    var b = e.target.closest("[data-p]"); if (!b) return;
    lpPid = b.dataset.p; lpFired = false; lpX = e.clientX; lpY = e.clientY;
    clearTimeout(lpTimer);
    lpTimer = setTimeout(function () { lpFired = true; try { navigator.vibrate && navigator.vibrate(10); } catch(x){window.cutaiErr&&cutaiErr(x)} toggleFav(lpPid); }, 600);
  });
  ["pointerup", "pointercancel"].forEach(function (n) {
    galEl.addEventListener(n, function () { clearTimeout(lpTimer); });
  });
  galEl.addEventListener("pointermove", function (e) {
    if (lpTimer && Math.hypot(e.clientX - lpX, e.clientY - lpY) > 10) clearTimeout(lpTimer);
  });
  galEl.parentNode.addEventListener("click", function (e) {
    if (lpFired) { lpFired = false; e.stopPropagation(); e.preventDefault(); }
  }, true);
}
var _galF12 = gal;
gal = function () {
  _galF12();
  if (!galEl) return;
  /* Favoritos primeiro + estrela; filtro "Favoritos" esconde os outros. */
  var btns = Array.prototype.slice.call(galEl.querySelectorAll("[data-p]"));
  btns.sort(function (a, b) { return ((favSet[b.dataset.p] ? 1 : 0) - (favSet[a.dataset.p] ? 1 : 0)); });
  btns.forEach(function (b) {
    galEl.appendChild(b);
    var star = b.querySelector(".fav");
    if (favSet[b.dataset.p]) {
      if (!star) { star = document.createElement("i"); star.className = "fav"; star.textContent = "★"; b.appendChild(star); }
    } else if (star) star.remove();
  });
  if (gal.cat === "__fav") {
    var vis = 0;
    btns.forEach(function (b) { var on = !!favSet[b.dataset.p]; b.style.display = on ? "" : "none"; if (on) vis++; });
    var hint = galEl.querySelector("[data-fav0]");
    if (!vis) {
      if (!hint) { hint = document.createElement("p"); hint.setAttribute("data-fav0", "1"); hint.className = "hint"; hint.style.display = "block"; hint.style.padding = "12px"; hint.textContent = "Nenhum favorito ainda. Mantenha um estilo pressionado para favoritar."; galEl.appendChild(hint); }
    } else if (hint) hint.remove();
  } else {
    btns.forEach(function (b) { b.style.display = ""; });
    var h0 = galEl.querySelector("[data-fav0]"); if (h0) h0.remove();
  }
  /* Prévia ao vivo em cada card visível. */
  btns.forEach(function (b) {
    var cv = b.querySelector("canvas");
    if (cv) LivePrev.reg(cv, b.dataset.p, {});
  });
};
var _buildCatsF12 = buildCats;
buildCats = function () {
  _buildCatsF12();
  var el = $("catest"); if (!el) return;
  if (!el.querySelector('[data-cat="__fav"]')) {
    var b = document.createElement("button");
    b.type = "button"; b.dataset.cat = "__fav"; b.textContent = "★ Favoritos";
    el.insertBefore(b, el.firstChild);
  }
  el.querySelector('[data-cat="__fav"]').setAttribute("aria-pressed", String(gal.cat === "__fav"));
};
/* Carrossel de modelos animados na folha Gerar (#gcar, antes vazia). */
var gcarEl = $("gcar");
function gcarFill() {
  if (!gcarEl) return;
  var _all = (window.CutAILeg && CutAILeg.presets) || [];
  if (!_all.length) return; /* presets ainda a carregar: o .then da secção 1 preenche */
  /* gallery() vive dentro do IIFE do assistente e NÃO é visível daqui (o
     try/catch engolia o ReferenceError e o carrossel ficava vazio) — montar
     o HTML aqui, com o mesmo mapa (esc() como o gal()). */
  try {
    gcarEl.innerHTML = _all.map(function (P) {
      return '<button type="button" class="wzcard" data-p="' + P.id + '" aria-pressed="' + (S.leg.preset === P.id) + '"><canvas width="240" height="240"></canvas><small>' + esc(P.nome || P.id) + '</small></button>';
    }).join("");
  } catch (e) { return; }
  Array.prototype.forEach.call(gcarEl.querySelectorAll("[data-p]"), function (b) {
    var cv = b.querySelector("canvas");
    if (cv) LivePrev.reg(cv, b.dataset.p, {});
    b.setAttribute("aria-pressed", String(S.leg.preset === b.dataset.p));
  });
}
if (gcarEl) {
  gcarFill();
  gcarEl.addEventListener("click", function (e) {
    var b = e.target.closest("[data-p]"); if (!b) return;
    S.leg.preset = b.dataset.p; delete S.leg.perUser;
    var _pg = (window.CutAILeg && CutAILeg.presetById(b.dataset.p));
    if (_pg && _pg.per) S.leg.per = _pg.per;
    try { if (window.ensureFonts) ensureFonts(); } catch(err){window.cutaiErr&&cutaiErr(err)}
    edApplyAndDraw(); galKey = ""; gal(); gcarFill();
  });
}
/* O assistente (#wzg) também ganha prévias ao vivo. */
var _thumbsF12 = thumbs;
thumbs = function () {
  _thumbsF12();
  document.querySelectorAll("#wzg .wzcard").forEach(function (b) {
    var cv = b.querySelector("canvas");
    if (cv) LivePrev.reg(cv, b.dataset.p, {});
  });
};

/* ---------- 3. Efeitos e Animações (Adendo B) ---------- */
function efeitoOv(id) {
  switch (id) {
    case "none": return {};
    case "color": return { act: { mode: "color", c: "#ffe14a" } };
    case "marker": return { act: { mode: "marker", c: "#ffe14a" } };
    case "underline": return { act: { mode: "underline", c: "#ffe14a" } };
    case "pill": return { act: { mode: "pill", c: "#ffe14a" } };
    case "dim": return { act: { mode: "dim", dim: .45 } };
    case "karaoke": return { act: { mode: "karaoke", c: "#ffe14a" } };
    case "glow": return { base: { gl: { c: "#59e0ff", b: .5 } }, hero: { gl: { c: "#59e0ff", b: .5 } } };
    case "stroke": return { base: { s: { w: .06, c: "#111111" } }, hero: { s: { w: .06, c: "#111111" } } };
    case "shadow": return { base: { sh: { c: "rgba(0,0,0,.6)", b: .3, y: .08 } }, hero: { sh: { c: "rgba(0,0,0,.6)", b: .3, y: .08 } } };
    case "fire": return { act: { mode: "fire", c: "#ff9f1c" } };
    case "neon": return { act: { mode: "neon", c: "#59e0ff" } };
    default: return null;
  }
}
var efeitoAtual = null, efeitoSalvo = null;
function ovScopeObj() {
  var tg = ovTarget();
  S.leg.ov = S.leg.ov || {};
  if (tg.kind === "global") return (S.leg.ov.global = S.leg.ov.global || {});
  if (tg.kind === "trecho") { S.leg.ov.trechos = S.leg.ov.trechos || {}; return (S.leg.ov.trechos[tg.key] = S.leg.ov.trechos[tg.key] || {}); }
  S.leg.ov.palavras = S.leg.ov.palavras || {}; return (S.leg.ov.palavras[tg.key] = S.leg.ov.palavras[tg.key] || {});
}
function efeitoRestaurar() {
  if (!efeitoSalvo) return;
  var o = ovScopeObj();
  ["base", "hero"].forEach(function (r) {
    var g = o[r];
    if (!g) return;
    ["gl", "s", "sh"].forEach(function (k) {
      if (efeitoSalvo[r] && efeitoSalvo[r][k] !== undefined) g[k] = efeitoSalvo[r][k];
      else delete g[k];
    });
  });
  efeitoSalvo = null;
}
function aplicarEfeito(id) {
  var ov = efeitoOv(id);
  if (ov === null) return;
  efeitoRestaurar();
  efeitoAtual = id;
  if (id === "none") {
    delete ovScopeObj().act;
  } else if (ov.act) {
    ovPut({ act: ov.act });
  } else {
    efeitoSalvo = {};
    var o = ovScopeObj();
    ["base", "hero"].forEach(function (r) {
      var g = o[r];
      efeitoSalvo[r] = {};
      ["gl", "s", "sh"].forEach(function (k) { if (g && g[k] !== undefined) efeitoSalvo[r][k] = JSON.parse(JSON.stringify(g[k])); });
    });
    ovPut(ov);
  }
  edApplyAndDraw(); syncFxPressed();
}
function syncFxPressed() {
  var cur = efeitoAtual;
  if (!cur) {
    var a = null;
    try { var _o = ovScopeObj(); a = _o && _o.act; } catch(e){window.cutaiErr&&cutaiErr(e)}
    cur = (a && a.mode) || "none";
  }
  document.querySelectorAll("#fxgrid [data-fx]").forEach(function (b) {
    b.setAttribute("aria-pressed", String(b.dataset.fx === cur));
  });
}
function aplicarAnimacao(id) {
  var patch = {};
  patch.base = { an: id }; patch.hero = { an: id };
  ovPut(patch); edApplyAndDraw(); syncAnPressed();
}
function syncAnPressed() {
  var cur = "rise";
  try { var P = CutAILeg.effectivePreset(S.leg); if (P && P.st && P.st.base && P.st.base.an) cur = P.st.base.an; } catch(e){window.cutaiErr&&cutaiErr(e)}
  document.querySelectorAll("#angrid [data-an]").forEach(function (b) {
    b.setAttribute("aria-pressed", String(b.dataset.an === cur));
  });
}
function buildGrid(gridEl, items, keyAttr, liveOvFn) {
  if (!gridEl) return;
  gridEl.innerHTML = items.map(function (it) {
    return '<button type="button" data-' + keyAttr + '="' + it[0] + '" aria-label="' + esc(it[1]) + '"><canvas width="240" height="240"></canvas><small>' + esc(it[1]) + '</small></button>';
  }).join("");
  gridEl.querySelectorAll("button").forEach(function (b) {
    var cv = b.querySelector("canvas");
    if (cv) LivePrev.reg(cv, "dynamic-bold", liveOvFn(b.dataset[keyAttr]));
  });
}

/* ---------- 4. Reestruturação da folha de legendas ---------- */
var G12 = { "Trechos (toque para corrigir)": "g", "Substituir": "e", "Texto completo": "e", "Editar palavras": "e", "Posição e tamanho": "e", "Modelos": "m", "Estilos": "m", "Editar legenda": "e", "Fontes": "n", "Efeitos": "f", "Animações": "a" };
var g12 = "g";
Array.prototype.forEach.call(Pcp.children, function (el) {
  if (el.id === "csub") return;
  if (el.classList.contains("t")) {
    var k = el.textContent.trim();
    if (k === "Estilos") { el.textContent = "Modelos"; k = "Modelos"; }
    g12 = G12[k] || g12;
  }
  el.dataset.g = g12;
});
/* Seção Fontes: busca + categorias + grade 3 colunas (tira qfon/fontlist de dentro do #edleg). */
var fontsec = document.createElement("div");
fontsec.className = "g"; fontsec.id = "fontsec"; fontsec.dataset.g = "n";
var fontT = document.createElement("div");
fontT.className = "t"; fontT.textContent = "Fontes"; fontT.dataset.g = "n";
var fontCats = document.createElement("div");
fontCats.className = "sg"; fontCats.id = "fontcats"; fontCats.setAttribute("role", "group"); fontCats.setAttribute("aria-label", "Categoria de fonte");
fontCats.innerHTML = '<button type="button" data-fcat="" aria-pressed="true">Todas</button><button type="button" data-fcat="serif" aria-pressed="false">Serifadas</button><button type="button" data-fcat="sans-serif" aria-pressed="false">Sem serifa</button><button type="button" data-fcat="cursive" aria-pressed="false">Manuscritas</button>';
var qfonRow = null, fontlistEl = $("fontlist");
if (fontlistEl && fontlistEl.parentNode) {
  var qfonEl = $("qfon");
  if (qfonEl && qfonEl.closest) qfonRow = qfonEl.closest(".r");
}
fontsec.appendChild(fontCats);
if (qfonRow) fontsec.appendChild(qfonRow);
if (fontlistEl) fontsec.appendChild(fontlistEl);
var modelosT = null;
Array.prototype.forEach.call(Pcp.children, function (el) {
  if (el.classList.contains("t") && el.textContent.trim() === "Modelos") modelosT = el;
});
if (modelosT) { Pcp.insertBefore(fontT, modelosT); Pcp.insertBefore(fontsec, modelosT); }
var fontCat = "";
fontCats.addEventListener("click", function (e) {
  var b = e.target.closest("[data-fcat]"); if (!b) return;
  fontCat = b.dataset.fcat || "";
  Array.prototype.forEach.call(fontCats.children, function (x) { x.setAttribute("aria-pressed", String(x === b)); });
  buildFontList();
});
var _buildFontListF12 = buildFontList;
buildFontList = function () {
  _buildFontListF12();
  if (!fontCat) return;
  var el = $("fontlist"); if (!el) return;
  el.querySelectorAll("[data-f]").forEach(function (b) {
    var gen = (Legendas.fonts && Legendas.fonts[b.dataset.f] && Legendas.fonts[b.dataset.f].gen) || "";
    b.style.display = (gen === fontCat) ? "" : "none";
  });
};
/* Seções Efeitos e Animações (depois de Modelos, antes de Editar legenda). */
function novaSecao(titulo, sub, gridId) {
  var tEl = document.createElement("div");
  tEl.className = "t"; tEl.textContent = titulo; tEl.dataset.g = sub;
  var gEl = document.createElement("div");
  gEl.className = "g"; gEl.dataset.g = sub;
  var gal2 = document.createElement("div");
  gal2.className = "gal"; gal2.id = gridId; gal2.setAttribute("role", "listbox"); gal2.setAttribute("aria-label", titulo + " de legenda");
  gEl.appendChild(gal2);
  var edT = null;
  Array.prototype.forEach.call(Pcp.children, function (el) {
    if (el.classList.contains("t") && el.textContent.trim() === "Editar legenda") edT = el;
  });
  if (edT) { Pcp.insertBefore(tEl, edT); Pcp.insertBefore(gEl, edT); }
  else { Pcp.appendChild(tEl); Pcp.appendChild(gEl); }
  return gal2;
}
var fxgrid = novaSecao("Efeitos", "f", "fxgrid");
var angrid = novaSecao("Animações", "a", "angrid");
buildGrid(fxgrid, Legendas.efeitos || [], "fx", efeitoOv);
/* 4ª gravação: Efeitos com busca, favorito e categorias — só categorias
   reais do motor (nada de Natal/Ano Novo de servidor). */
var FX_CATS = {
  populares: ["color", "marker", "pill", "karaoke", "glow", "neon", "fire", "underline"],
  ativa: ["color", "marker", "underline", "pill", "dim", "karaoke", "fire", "neon"],
  texto: ["glow", "stroke", "shadow"]
};
var fxCat = "populares", fxQuery = "";
var fxFav = {};
try { fxFav = JSON.parse(localStorage.getItem("cutai.favFx") || "{}") || {}; } catch (e) { fxFav = {}; }
function fxNorm(x) { return String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
function fxFilter() {
  fxgrid.querySelectorAll("[data-fx]").forEach(function (b) {
    var id = b.dataset.fx, nome = fxNorm(b.getAttribute("aria-label") || id);
    var okCat = fxCat === "todos" || (fxCat === "favoritos" ? !!fxFav[id] : (FX_CATS[fxCat] || []).indexOf(id) >= 0);
    var okQ = !fxQuery || nome.indexOf(fxNorm(fxQuery)) >= 0 || id.indexOf(fxNorm(fxQuery)) >= 0;
    var wrap = b.closest(".fxwrap") || b;
    wrap.style.display = okCat && okQ ? "" : "none";
    var star = wrap.querySelector && wrap.querySelector(".fxfav");
    if (star) { star.textContent = fxFav[id] ? "★" : "☆"; star.setAttribute("aria-pressed", String(!!fxFav[id])); }
  });
}
(function () {
  var bar = document.createElement("div");
  bar.id = "fxbar";
  bar.innerHTML = '<div class="r"><input id="qfxleg" type="search" placeholder="Buscar efeito" aria-label="Buscar efeito" autocomplete="off"></div>' +
    '<div class="csub" id="fxcats" role="group" aria-label="Categorias de efeitos">' +
    [["populares", "Populares"], ["todos", "Todos"], ["favoritos", "★ Favoritos"], ["ativa", "Palavra ativa"], ["texto", "Texto"]].map(function (c) {
      return '<button type="button" data-fxcat="' + c[0] + '" aria-pressed="' + (c[0] === fxCat) + '">' + c[1] + "</button>";
    }).join("") + "</div>";
  fxgrid.parentNode.insertBefore(bar, fxgrid);
  bar.querySelector("#qfxleg").addEventListener("input", function (e) { fxQuery = e.target.value; fxFilter(); });
  bar.querySelector("#fxcats").addEventListener("click", function (e) {
    var b = e.target.closest("[data-fxcat]"); if (!b) return;
    fxCat = b.dataset.fxcat;
    bar.querySelectorAll("[data-fxcat]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    fxFilter();
  });
  Array.prototype.slice.call(fxgrid.children).forEach(function (b) {
    var wrap = document.createElement("div"); wrap.className = "fxwrap";
    fxgrid.insertBefore(wrap, b); wrap.appendChild(b);
    var star = document.createElement("button");
    star.type = "button"; star.className = "fxfav"; star.dataset.fxfav = b.dataset.fx;
    star.setAttribute("aria-label", "Favoritar efeito " + (b.getAttribute("aria-label") || b.dataset.fx));
    star.textContent = fxFav[b.dataset.fx] ? "★" : "☆";
    wrap.appendChild(star);
  });
  fxFilter();
})();
fxgrid.addEventListener("click", function (e) {
  var star = e.target.closest("[data-fxfav]");
  if (star) {
    var id = star.dataset.fxfav;
    if (fxFav[id]) delete fxFav[id]; else fxFav[id] = 1;
    try { localStorage.setItem("cutai.favFx", JSON.stringify(fxFav)); } catch(err){window.cutaiErr&&cutaiErr(err)}
    fxFilter();
    toast(fxFav[id] ? "Adicionado aos Favoritos." : "Removido dos Favoritos.");
    return;
  }
  var b = e.target.closest("[data-fx]"); if (!b) return;
  aplicarEfeito(b.dataset.fx);
});
/* A grade de Animações é do anim-grid.js (Adendo 3, 21 itens do usuário, com
   prévia ao vivo do motor): a IIFE só cria o contentor #angrid acima. */

syncFxPressed(); syncAnPressed();

/* ---------- 5. Aba Estilos: sub-abas + Principal E Destaque em tudo ---------- */
var edleg = $("edleg");
var estilosSub = "cores";
/* Barra de sub-abas no topo do #edleg. */
var estilosub = document.createElement("div");
estilosub.id = "estilosub"; estilosub.className = "csub"; estilosub.dataset.eg = "estilos";
estilosub.innerHTML = ["todos|Todos", "cores|Texto", "traco|Traço", "brilho|Brilho", "fundo|Plano de fundo", "sombra|Sombra", "curva|Curva", "espacamento|Espaçamento", "negrito|Negrito", "italico|Itálico", "caixa|Caixa"].map(function (x) {
  var p = x.split("|");
  return '<button type="button" data-es="' + p[0] + '" aria-pressed="' + (p[0] === "cores") + '">' + p[1] + "</button>";
}).join("");
if (edleg) edleg.insertBefore(estilosub, edleg.firstChild);
/* Fase 14-cores: chips "Aa" de estilo rápido, idênticos à referência
   (medido: chip 32×32, raio 8, pitch 42, primeiro x=15, ⊘ primeiro).
   Cada chip aplica o visual inteiro (Principal/Destaque/traço/sombra/fundo)
   com combinações reais do motor, sem tocar nos 45 presets. */
var AA_CHIPS = [
  { id: "nenhum", nome: "Nenhum estilo", nenhum: true },
  { id: "branco", nome: "Branco com traço", base: "#ffffff", hero: "#ffffff", traco: ["#000000", .05], sombra: .22, css: "color:#fff;-webkit-text-stroke:.9px #000;text-shadow:0 1px 2px rgba(0,0,0,.45)" },
  { id: "contorno", nome: "Branco contornado", base: "#ffffff", hero: "#ffffff", traco: ["#000000", .14], sombra: 0, css: "color:#101012;-webkit-text-stroke:1.1px #fff" },
  { id: "sombra", nome: "Branco com sombra", base: "#ffffff", hero: "#ffe14a", traco: null, sombra: .45, css: "color:#fff;text-shadow:2.5px 2.5px 0 rgba(0,0,0,.9)" },
  { id: "amarelo", nome: "Amarelo", base: "#ebc518", hero: "#ffffff", traco: ["#000000", .06], sombra: .22, css: "color:#f2df16;-webkit-text-stroke:.9px #000" },
  { id: "vermelho", nome: "Vermelho", base: "#ff3b30", hero: "#ffffff", traco: ["#ffffff", .08], sombra: .22, css: "color:#ff3b30;-webkit-text-stroke:.9px #fff" },
  { id: "laranja", nome: "Laranja", base: "#ff8a00", hero: "#ffffff", traco: ["#ffffff", .08], sombra: .22, css: "color:#ff8a00;-webkit-text-stroke:.9px #fff" },
  { id: "azul", nome: "Azul", base: "#2f7bff", hero: "#ffffff", traco: ["#ffffff", .08], sombra: .22, css: "color:#1597ff;-webkit-text-stroke:.9px #fff" },
  { id: "verde", nome: "Verde", base: "#22c55e", hero: "#ffffff", traco: ["#000000", .06], sombra: .22, css: "color:#22c55e;-webkit-text-stroke:.9px #000" },
  { id: "rosa", nome: "Rosa", base: "#ff5da2", hero: "#ffffff", traco: ["#ffffff", .08], sombra: .22, css: "color:#ff5da2;-webkit-text-stroke:.9px #fff" },
  { id: "fundo-preto", nome: "Fundo preto", base: "#ffffff", hero: "#ffe14a", traco: null, sombra: 0, box: "rgba(0,0,0,.55)", css: "color:#fff;background:rgba(0,0,0,.82);border-radius:3px;padding:1px 3px" },
  { id: "fundo-amarelo", nome: "Fundo amarelo", base: "#111111", hero: "#111111", traco: null, sombra: 0, box: "#ebc518", css: "color:#111;background:#ebc518;border-radius:3px;padding:1px 3px" }
];
/* Coleção expandida (4ª gravação: dezenas de Aa rolando — fundos coloridos,
   contornos, sombras e brilhos). Combinações reais do motor, geradas. */
(function () {
  var CORES = [["amarelo", "#ebc518", "#111111"], ["vermelho", "#ff3b30", "#ffffff"], ["laranja", "#ff8a00", "#ffffff"],
    ["rosa", "#ff5da2", "#ffffff"], ["roxo", "#a259ff", "#ffffff"], ["azul", "#2f7bff", "#ffffff"],
    ["ciano", "#00b7d4", "#ffffff"], ["verde", "#22c55e", "#ffffff"], ["preto", "#111111", "#ffffff"],
    ["branco", "#ffffff", "#111111"]];
  CORES.forEach(function (c) {
    AA_CHIPS.push({ id: "fundo-" + c[0] + "-2", nome: "Fundo " + c[0], base: c[2], hero: c[2], traco: null, sombra: 0,
      box: c[1], css: "color:" + c[2] + ";background:" + c[1] + ";border-radius:3px;padding:1px 3px" });
  });
  CORES.slice(0, 8).forEach(function (c) {
    AA_CHIPS.push({ id: "sombra-" + c[0], nome: "Sombra " + c[0], base: "#ffffff", hero: c[1], traco: ["#000000", .05],
      sombra: .12, shColor: c[1], css: "color:#fff;text-shadow:2.5px 2.5px 0 " + c[1] });
    AA_CHIPS.push({ id: "brilho-" + c[0], nome: "Brilho " + c[0], base: "#ffffff", hero: c[1], traco: null,
      sombra: 0, gl: c[1], css: "color:#fff;text-shadow:0 0 7px " + c[1] + ",0 0 3px " + c[1] });
  });
  CORES.forEach(function (c) {
    AA_CHIPS.push({ id: "contorno-" + c[0], nome: c[0] + " contornado", base: c[1], hero: "#ffffff",
      traco: ["#000000", .1], sombra: .18, css: "color:" + c[1] + ";-webkit-text-stroke:.9px #000" });
  });
  AA_CHIPS.push({ id: "fundo-vermelho-branco", nome: "Branco no vermelho", base: "#ffffff", hero: "#ffe14a", traco: null, sombra: 0, box: "#d90429", css: "color:#fff;background:#d90429;border-radius:3px;padding:1px 3px" });
  AA_CHIPS.push({ id: "neon-ciano", nome: "Neon ciano", base: "#bffbff", hero: "#59e0ff", traco: null, sombra: 0, gl: "#59e0ff", css: "color:#dffbff;text-shadow:0 0 8px #59e0ff,0 0 3px #59e0ff" });
})();
var aachips = document.createElement("div");
aachips.id = "aachips"; aachips.dataset.eg = "estilos";
aachips.setAttribute("role", "group"); aachips.setAttribute("aria-label", "Estilos rápidos");
aachips.innerHTML = AA_CHIPS.map(function (ch) {
  if (ch.nenhum) return '<button type="button" class="aachip" data-aa="' + ch.id + '" aria-label="' + ch.nome + '" aria-pressed="false">' + ICO_NENHUM + "</button>";
  return '<button type="button" class="aachip" data-aa="' + ch.id + '" aria-label="Estilo ' + ch.nome + '" aria-pressed="false"><span style="' + ch.css + '">Aa</span></button>';
}).join("");
if (edleg) edleg.insertBefore(aachips, estilosub);
function aaSync() {
  var cur = (S.leg && S.leg.aaChip) || "";
  aachips.querySelectorAll("[data-aa]").forEach(function (b) {
    b.setAttribute("aria-pressed", String(b.dataset.aa === cur));
  });
}
aachips.addEventListener("click", function (e) {
  var b = e.target.closest("[data-aa]"); if (!b) return;
  var ch = AA_CHIPS.filter(function (x) { return x.id === b.dataset.aa; })[0];
  if (!ch) return;
  if (ch.nenhum) {
    var tg = ovTarget();
    S.leg.ov = S.leg.ov || {};
    var o = tg.kind === "global" ? (S.leg.ov.global = S.leg.ov.global || {})
      : tg.kind === "trecho" ? ((S.leg.ov.trechos = S.leg.ov.trechos || {})[tg.key] = (S.leg.ov.trechos[tg.key] || {}))
      : ((S.leg.ov.palavras = S.leg.ov.palavras || {})[tg.key] = (S.leg.ov.palavras[tg.key] || {}));
    delete o.base; delete o.hero; delete o.box; delete o.act;
    /* ⊘ = restaurar estilo (função do antigo botão escrito, removido):
       global também volta tamanho/posição/palavras por tela ao padrão. */
    if (tg.kind === "global") {
      S.leg.ov.global = {};
      S.leg.B = .09; S.leg.pos = { cx: .5, cy: .65 };
      var P0 = CutAILeg.presetById(S.leg.preset); S.leg.per = (P0 && P0.per) || 3;
    } else if (tg.kind === "trecho" && S.leg.ov.trechos) delete S.leg.ov.trechos[tg.key];
    else if (tg.kind === "palavra" && S.leg.ov.palavras) delete S.leg.ov.palavras[tg.key];
    S.leg.aaChip = "nenhum";
    edApplyAndDraw(); aaSync(); return;
  }
  var tr = ch.traco ? { s: { c: ch.traco[0], w: ch.traco[1] } } : { s: { w: 0 } };
  var sh = { sh: { c: ch.shColor || "rgba(0,0,0,.5)", b: ch.sombra || 0, x: ch.shColor ? .07 : 0, y: ch.shColor ? .07 : .05, o: 1 } };
  var gl = { gl: ch.gl ? { c: ch.gl, b: .45 } : { b: 0 } };
  var patch = {
    base: Object.assign({ c: ch.base }, gl, tr, sh),
    hero: Object.assign({ c: ch.hero }, JSON.parse(JSON.stringify(gl)), JSON.parse(JSON.stringify(tr)), JSON.parse(JSON.stringify(sh))),
    box: ch.box ? { scope: "block", c: ch.box, px: .55, py: .3, r: .14 } : null,
    act: window.CutAIHeroAct ? window.CutAIHeroAct(ch.hero) : { mode: "color", c: ch.hero }
  };
  ovPut(patch);
  S.leg.aaChip = ch.id;
  edApplyAndDraw(); aaSync();
});
estilosub.addEventListener("click", function (e) {
  var b = e.target.closest("[data-es]"); if (!b) return;
  estilosSub = b.dataset.es;
  Array.prototype.forEach.call(estilosub.children, function (x) { x.setAttribute("aria-pressed", String(x === b)); });
  syncEg();
});
function syncEg() {
  if (!edleg) return;
  var sub = Pcp.dataset.sub;
  var sEst = sub === "s", sEd = sub === "e";
  Array.prototype.forEach.call(edleg.children, function (el) {
    var eg = el.dataset.eg; if (!eg) return;
    var vis = false;
    if (eg === "ambos") vis = sEd || (sEst && (!el.dataset.estilo || estilosSub === "todos" || el.dataset.estilo.split(" ").indexOf(estilosSub) >= 0));
    else if (eg === "estilos") vis = sEst && (estilosSub === "todos" || !el.dataset.estilo || el.dataset.estilo.split(" ").indexOf(estilosSub) >= 0);
    else if (eg === "editar") vis = sEd;
    el.style.display = vis ? "" : "none";
  });
}
/* Classifica os grupos internos do #edleg (Estilos x Editar). */
if (edleg) {
  var curEg = "editar", curEst = "";
  Array.prototype.forEach.call(edleg.children, function (el) {
    if (el.id === "estilosub" || el.id === "aachips") return;
    if (el.classList.contains("t")) {
      var k = el.textContent.trim();
      if (k === "Texto") { curEg = "editar"; curEst = ""; }
      else if (k === "Fonte") { curEg = "estilos"; curEst = "negrito italico"; }
      else if (k === "Cor") { curEg = "ambos"; curEst = "cores"; } /* Fase 12: a cor (Principal/Destaque) fica visível em Estilos E em Editar — quando o usuário toca na legenda, cai no Editar e a cor tem de estar lá (Fase 11, defeito 1). */
      else if (k === "Tamanho e posição") { curEg = "estilos"; curEst = "cores"; }
      else { curEg = "estilos"; curEst = "todos"; }
      el.dataset.eg = curEg; if (curEst) el.dataset.estilo = curEst;
      return;
    }
    if (el.tagName === "DETAILS") { el.dataset.eg = "estilos"; el.dataset.estilo = "todos"; return; }
    if (el.classList.contains("sg") && el.querySelector("#edundo")) { el.dataset.eg = "ambos"; return; }
    el.dataset.eg = curEg; if (curEst) el.dataset.estilo = curEst;
  });
}
var csubEl = $("csub");
if (csubEl) csubEl.addEventListener("click", function (e) {
  var b = e.target.closest("[data-u]"); if (!b) return;
  syncEg();
  if (b.dataset.u === "m" && !favHintShown) {
    favHintShown = true;
    toast("Adicionado aos Favoritos.");
  }
});
/* Blocos novos de Estilos (Traço/Brilho/Fundo/Sombra/Curva/Espaçamento/Caixa). */
function novoBlocoEstilo(titulo, estilo) {
  var tEl = document.createElement("div");
  tEl.className = "t"; tEl.textContent = titulo;
  tEl.dataset.eg = "estilos"; tEl.dataset.estilo = estilo;
  var gEl = document.createElement("div");
  gEl.className = "g";
  gEl.dataset.eg = "estilos"; gEl.dataset.estilo = estilo;
  var edmais = $("edmais");
  edleg.insertBefore(tEl, edmais); edleg.insertBefore(gEl, edmais);
  return gEl;
}
function linhaCorAttr(gEl, rotulo, role, attr) {
  var r = document.createElement("div");
  r.className = "crow";
  r.innerHTML = '<span class="crow-lb">' + rotulo + '</span><div class="crow-scroll"><div class="crow-in">' +
    corRowHTML(role, attr, true, false) + "</div></div>";
  gEl.appendChild(r);
}
function moverLinha(inputId, gEl) {
  var el = $(inputId);
  if (el && el.closest) { var row = el.closest(".r"); if (row) gEl.appendChild(row); }
}
(function () {
  var sz = $("edsize"); if (!sz) return;
  var row = sz.closest(".r"); if (!row || $("edopacidade")) return;
  var r = document.createElement("div"); r.className = "r";
  r.innerHTML = '<label for="edopacidade">Opacidade</label><span class="tp"><input type="range" id="edopacidade" min="0" max="100" step="1" value="100" aria-label="Opacidade da legenda"><output id="edopacidadeo">100%</output></span>';
  row.parentNode.insertBefore(r, row.nextSibling);
  var el = r.querySelector("#edopacidade");
  el.addEventListener("input", function () {
    var patch = {}; patch.base = { op: +el.value / 100 }; patch.hero = { op: +el.value / 100 };
    ovPut(patch);
    var o = $("edopacidadeo"); if (o) o.textContent = el.value + "%";
    try { draw(); } catch(e){window.cutaiErr&&cutaiErr(e)}
  });
  el.addEventListener("change", function () { commit(); });
})();
var blkTraco = novoBlocoEstilo("Traço", "traco");
moverLinha("edcont", blkTraco);
linhaCorAttr(blkTraco, "Principal", "base", "traco");
linhaCorAttr(blkTraco, "Destaque", "hero", "traco");
var blkBrilho = novoBlocoEstilo("Brilho", "brilho");
blkBrilho.insertAdjacentHTML("beforeend",
  '<div class="aaopts" role="group" aria-label="Intensidade do brilho">' +
  '<button type="button" data-glopt="0" aria-label="Sem brilho">' + ICO_NENHUM + '</button>' +
  '<button type="button" data-glopt=".25" aria-label="Brilho suave"><span style="color:#fff;text-shadow:0 0 5px #59e0ff">Aa</span></button>' +
  '<button type="button" data-glopt=".5" aria-label="Brilho forte"><span style="color:#fff;text-shadow:0 0 9px #59e0ff,0 0 4px #59e0ff">Aa</span></button>' +
  '<button type="button" data-glopt=".8" aria-label="Brilho neon"><span style="color:#dffbff;text-shadow:0 0 12px #ff5da2,0 0 5px #ff5da2">Aa</span></button></div>');
blkBrilho.addEventListener("click", function (e) {
  var b = e.target.closest("[data-glopt]"); if (!b) return;
  var v = +b.dataset.glopt, patch = {};
  patch.base = { gl: v === 0 ? { b: 0 } : { c: "#59e0ff", b: v } };
  patch.hero = { gl: v === 0 ? { b: 0 } : { c: "#59e0ff", b: v } };
  ovPut(patch); edApplyAndDraw();
});
moverLinha("edbril", blkBrilho);
linhaCorAttr(blkBrilho, "Principal", "base", "brilho");
linhaCorAttr(blkBrilho, "Destaque", "hero", "brilho");
var blkFundo = novoBlocoEstilo("Plano de fundo", "fundo");
blkFundo.insertAdjacentHTML("beforeend",
  '<div class="aaopts" role="group" aria-label="Fundo rápido">' +
  '<button type="button" data-boxopt="" aria-label="Sem fundo">' + ICO_NENHUM + '</button>' +
  '<button type="button" data-boxopt="rgba(0,0,0,.55)" aria-label="Fundo preto"><span style="color:#fff;background:rgba(0,0,0,.85);border-radius:3px;padding:1px 3px">Aa</span></button>' +
  '<button type="button" data-boxopt="#ffffff" aria-label="Fundo branco"><span style="color:#111;background:#fff;border-radius:3px;padding:1px 3px">Aa</span></button>' +
  '<button type="button" data-boxopt="#ebc518" aria-label="Fundo amarelo"><span style="color:#111;background:#ebc518;border-radius:3px;padding:1px 3px">Aa</span></button>' +
  '<button type="button" data-boxopt="#d90429" aria-label="Fundo vermelho"><span style="color:#fff;background:#d90429;border-radius:3px;padding:1px 3px">Aa</span></button></div>');
blkFundo.addEventListener("click", function (e) {
  var b = e.target.closest("[data-boxopt]"); if (!b) return;
  ovPut({ box: b.dataset.boxopt ? { scope: "block", c: b.dataset.boxopt, px: .55, py: .3, r: .14 } : null });
  edApplyAndDraw();
});
moverLinha("edcaixa", blkFundo);
linhaCorAttr(blkFundo, "Principal", "base", "fundo");
linhaCorAttr(blkFundo, "Destaque", "hero", "fundo");
var blkSombra = novoBlocoEstilo("Sombra", "sombra");
blkSombra.insertAdjacentHTML("beforeend",
  '<div class="r"><label for="edshop">Opacidade</label><span class="tp"><input type="range" id="edshop" min="0" max="100" step="1" value="50" aria-label="Opacidade da sombra"><output id="edshopo">50%</output></span></div>');
moverLinha("edsomb", blkSombra);
blkSombra.insertAdjacentHTML("beforeend",
  '<div class="r"><label for="edshdist">Distância</label><span class="tp"><input type="range" id="edshdist" min="0" max="30" step="1" value="5" aria-label="Distância da sombra"><output id="edshdisto">5%</output></span></div>' +
  '<div class="r"><label for="edshang">Ângulo</label><span class="tp"><input type="range" id="edshang" min="-180" max="180" step="1" value="90" aria-label="Ângulo da sombra"><output id="edshango">90°</output></span></div>');
(function () {
  var des = $("edsomb");
  if (des) {
    des.max = "60";
    var lb = des.closest(".r") && des.closest(".r").querySelector("label");
    if (lb) lb.textContent = "Desfocar";
  }
  function alphaOf(c) {
    var m = /rgba?\([^)]*,\s*([0-9.]+)\s*\)/.exec(String(c || ""));
    return m ? parseFloat(m[1]) : 1;
  }
  function rgbHex(c) {
    var m = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(String(c || ""));
    if (!m) return /^#[0-9a-f]{6}$/i.test(String(c || "")) ? c : "#000000";
    var hx = function (v) { return ("0" + (+v).toString(16)).slice(-2); };
    return "#" + hx(m[1]) + hx(m[2]) + hx(m[3]);
  }
  window.CutAIShadowNorm = function (sh) {
    if (!sh) return { c: "#000000", b: .22, x: 0, y: .05, o: .5 };
    return { c: rgbHex(sh.c), b: sh.b || 0, x: sh.x || 0, y: sh.y || 0,
      o: Math.max(0, Math.min(1, alphaOf(sh.c) * (sh.o == null ? 1 : sh.o))) };
  };
  function resolvedSh(role) {
    var P = null;
    try { P = CutAILeg.effectivePreset(S.leg, edTrechoKey(), edWord); } catch(e){window.cutaiErr&&cutaiErr(e)}
    if (P && window.Legendas && Legendas._prep) { try { Legendas._prep(P); } catch(e){window.cutaiErr&&cutaiErr(e)} }
    var st = P && P._R && P._R[role];
    return window.CutAIShadowNorm(st && st.sh);
  }
  window.CutAIShadowResolved = resolvedSh;
  function shadowWrite(mut) {
    var patch = {};
    ["base", "hero"].forEach(function (role) {
      var sh = resolvedSh(role); mut(sh); patch[role] = { sh: sh };
    });
    ovPut(patch);
    try { draw(); } catch(e){window.cutaiErr&&cutaiErr(e)}
  }
  [["edshop", function (sh, v) { sh.o = v / 100; }, "%"],
   ["edsomb", function (sh, v) { sh.b = v / 100; }, "%"],
   ["edshdist", null, "%"],
   ["edshang", null, "°"]].forEach(function (pr) {
    var el = $(pr[0]); if (!el) return;
    el.addEventListener("input", function () {
      var v = +el.value;
      if (pr[1]) shadowWrite(function (sh) { pr[1](sh, v); });
      else shadowWrite(function (sh) {
        var d = Math.hypot(sh.x, sh.y), ang = Math.atan2(sh.y, sh.x);
        if (pr[0] === "edshdist") d = v / 100; else ang = v * Math.PI / 180;
        sh.x = Math.round(d * Math.cos(ang) * 1000) / 1000;
        sh.y = Math.round(d * Math.sin(ang) * 1000) / 1000;
      });
      var o = $(pr[0] + "o"); if (o) o.textContent = v + pr[2];
    });
    el.addEventListener("change", function () { commit(); edlegSync(true); });
  });
})();
linhaCorAttr(blkSombra, "Principal", "base", "sombra");
linhaCorAttr(blkSombra, "Destaque", "hero", "sombra");
/* referência: fileiras de cor primeiro, sliders depois */
["edshop", "edsomb", "edshdist", "edshang"].forEach(function (id) {
  var el = $(id); if (el && el.closest(".r")) blkSombra.appendChild(el.closest(".r"));
});
var blkCurva = novoBlocoEstilo("Curvo", "curva");
blkCurva.insertAdjacentHTML("beforeend",
  '<div class="aaopts" role="group" aria-label="Curvo">' +
  '<button type="button" data-cvopt="0" aria-label="Sem curva">' + ICO_NENHUM + '</button>' +
  '<button type="button" class="abcde" data-cvopt="65" aria-label="Texto curvo"><span><i>A</i><i>B</i><i>C</i><i>D</i><i>E</i></span></button></div>' +
  '<div class="r"><label for="edcurve">Intensidade</label><span class="tp"><input type="range" id="edcurve" min="-100" max="100" step="1" value="0" aria-label="Intensidade da curva"><output id="edcurveo">0%</output></span></div>' +
  '<div class="r"><label>Rotação</label><span class="tp"><input type="range" id="edrot" min="-15" max="15" step="1" value="0" aria-label="Rotação da legenda"><output id="edroto">0°</output></span></div>');
function curveWrite(v) {
  var patch = {}; patch.base = { cv: v / 100 }; patch.hero = { cv: v / 100 };
  ovPut(patch);
  var el = $("edcurve"); if (el && document.activeElement !== el) el.value = v;
  var o = $("edcurveo"); if (o) o.textContent = v + "%";
  blkCurva.querySelectorAll("[data-cvopt]").forEach(function (b) {
    b.setAttribute("aria-pressed", String((+b.dataset.cvopt === 0) === (v === 0)));
  });
  try { draw(); } catch(e){window.cutaiErr&&cutaiErr(e)}
}
blkCurva.addEventListener("click", function (e) {
  var b = e.target.closest("[data-cvopt]"); if (!b) return;
  curveWrite(+b.dataset.cvopt); commit(); edlegSync(true);
});
(function () {
  var el = $("edcurve"); if (!el) return;
  el.addEventListener("input", function () { curveWrite(+el.value); });
  el.addEventListener("change", function () { commit(); });
})();
var blkEsp = novoBlocoEstilo("Espaçamento", "espacamento");
blkEsp.insertAdjacentHTML("beforeend",
  '<div class="sg alnrow" role="group" aria-label="Alinhamento horizontal">' +
  '<button type="button" data-aln="l" aria-label="Alinhar à esquerda"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h10M4 18h13" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg></button>' +
  '<button type="button" data-aln="c" aria-label="Centralizar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M5.5 18h13" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg></button>' +
  '<button type="button" data-aln="r" aria-label="Alinhar à direita"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M10 12h10M7 18h13" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg></button>' +
  '<button type="button" data-aln="j" aria-label="Justificar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg></button></div>' +
  '<div class="r"><label for="edscale">Escala</label><span class="tp"><input type="range" id="edscale" min="50" max="150" step="1" value="100" aria-label="Escala horizontal do texto"><output id="edscaleo">100%</output></span></div>');
blkEsp.addEventListener("click", function (e) {
  var b = e.target.closest("[data-aln]"); if (!b) return;
  ovPut({ aln: b.dataset.aln });
  blkEsp.querySelectorAll("[data-aln]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
  edApplyAndDraw();
});
(function () {
  var el = $("edscale"); if (!el) return;
  el.addEventListener("input", function () {
    var patch = {}; patch.base = { sx: +el.value / 100 }; patch.hero = { sx: +el.value / 100 };
    ovPut(patch);
    var o = $("edscaleo"); if (o) o.textContent = el.value + "%";
    try { draw(); } catch(e){window.cutaiErr&&cutaiErr(e)}
  });
  el.addEventListener("change", function () { commit(); });
})();
moverLinha("edls", blkEsp);
(function () {
  var el = $("edls"); if (!el) return;
  el.min = "-5"; el.max = "20";
  var lb = el.closest(".r") && el.closest(".r").querySelector("label");
  if (lb) lb.textContent = "Caractere";
})();
var blkCaixa = novoBlocoEstilo("Caixa", "caixa");
blkCaixa.insertAdjacentHTML("beforeend",
  '<div class="sg ttrow" role="group" aria-label="Caixa do texto">' +
  '<button type="button" data-tt="u" aria-label="Maiúsculas">TT</button>' +
  '<button type="button" data-tt="l" aria-label="Minúsculas">tt</button>' +
  '<button type="button" data-tt="t" aria-label="Primeira maiúscula">Tt</button></div>');
blkCaixa.addEventListener("click", function (e) {
  var b = e.target.closest("[data-tt]"); if (!b) return;
  var patch = {}; patch.base = { tt: b.dataset.tt }; patch.hero = { tt: b.dataset.tt };
  ovPut(patch); edApplyAndDraw();
});
blkCaixa.insertAdjacentHTML("beforeend",
  '<div class="r"><label>Espaço lateral</label><span class="tp"><input type="range" id="edboxpx" min="0" max="100" step="1" value="55" aria-label="Espaço lateral da caixa"><output id="edboxpxo">55%</output></span></div>' +
  '<div class="r"><label>Espaço vertical</label><span class="tp"><input type="range" id="edboxpy" min="0" max="100" step="1" value="30" aria-label="Espaço vertical da caixa"><output id="edboxpyo">30%</output></span></div>' +
  '<div class="r"><label>Arredondamento</label><span class="tp"><input type="range" id="edboxr" min="0" max="50" step="1" value="14" aria-label="Arredondamento da caixa"><output id="edboxro">14%</output></span></div>');
/* Cor de Traço/Brilho/Sombra/Fundo, por papel (Principal/Destaque). */
function aplicarCorAttr(role, attr, hex) {
  /* Fase 13b: o estilo de Destaque só aparece em palavras marcadas com ★; sem nenhuma, explicar em vez de parecer quebrado */
  if (role === "hero" && !(S.hw && Object.keys(S.hw).length)) { try { toast("O estilo de Destaque aparece nas palavras marcadas com ★ (aba Editar)."); } catch(e){window.cutaiErr&&cutaiErr(e)} }
  var P = null;
  try { P = CutAILeg.effectivePreset(S.leg); } catch(e){window.cutaiErr&&cutaiErr(e)}
  if (!P || !P.st) return;
  var st = P.st[role] || {};
  var patch = {};
  if (attr === "traco") {
    patch[role] = { s: { w: (st.s && st.s.w) || .08, c: hex } };
  } else if (attr === "brilho") {
    patch[role] = { gl: { c: hex, b: (st.gl && st.gl.b) || .3 } };
  } else if (attr === "sombra") {
    var curSh = window.CutAIShadowResolved ? window.CutAIShadowResolved(role) : null;
    patch[role] = { sh: curSh ? { c: hex, b: curSh.b, x: curSh.x, y: curSh.y, o: curSh.o }
      : { c: hex, b: .22, x: 0, y: .05, o: 1 } };
  } else if (attr === "fundo") {
    /* A caixa é do grupo inteiro no motor: Principal = cor de fundo,
       Destaque = cor da borda. */
    var box = P.box ? JSON.parse(JSON.stringify(P.box)) : { scope: "block", c: "rgba(0,0,0,.55)", px: .55, py: .3, r: .14 };
    if (role === "base") box.c = hex;
    else { box.b = hex; if (box.bw == null) box.bw = .03; }
    ovPut({ box: box });
    REC2 = [hex].concat(REC2.filter(function (x) { return x !== hex; })).slice(0, 6);
    edApplyAndDraw(); return;
  } else return;
  ovPut(patch);
  REC2 = [hex].concat(REC2.filter(function (x) { return x !== hex; })).slice(0, 6);
  edApplyAndDraw();
}
/* ⊘ "nenhum": remove o atributo (Traço/Brilho/Fundo/Sombra), como na referência. */
function aplicarNenhum(role, attr) {
  var patch = {};
  if (attr === "traco") patch[role] = { s: { w: 0 } };
  else if (attr === "brilho") patch[role] = { gl: { b: 0 } };
  else if (attr === "sombra") patch[role] = { sh: null };
  else if (attr === "fundo") {
    if (role === "base") { ovPut({ box: null }); edApplyAndDraw(); return; }
    var box = curBox(); delete box.b; delete box.bw;
    ovPut({ box: box }); edApplyAndDraw(); return;
  } else return;
  ovPut(patch); edApplyAndDraw();
}
/* ---------- Pipeta: pega a cor do vídeo (conta-gotas sobre a prévia) ---------- */
var pip = null;
function pipSampler() {
  /* Desenha o frame atual com a MESMA transformada da prévia (cover/zoom/pan/rotação),
     sem a legenda por cima — a cor amostrada é a do vídeo, como na referência. */
  var cv = document.createElement("canvas"); cv.width = W0; cv.height = H0;
  var x = cv.getContext("2d", { willReadFrequently: true });
  x.fillStyle = "#000"; x.fillRect(0, 0, W0, H0);
  if (hasV && V.videoWidth && V.readyState > 1) {
    var i = Math.max(0, segAt(t)), g = S.segs[i] || { a: 0, b: 1 }, z = 1;
    if (S.zk) z *= pz();
    else if (S.zoom) z = 1 + .05 * (i % 2) + .05 * Math.min(1, Math.max(0, (t - g.a) / Math.max(.5, g.b - g.a)));
    var vw = V.videoWidth, vh = V.videoHeight, rt = g.rot || 0;
    var sCov = Math.max(W0 / (rt % 180 ? vh : vw), H0 / (rt % 180 ? vw : vh));
    var sc = sCov * z * S.vz * (g.zm || 1);
    var dw = (rt % 180 ? vh : vw) * sc, dh = (rt % 180 ? vw : vh) * sc;
    var tx = Math.max(-Math.max(0, (dw - W0) / 2), Math.min(Math.max(0, (dw - W0) / 2), S.vx * 3 + (g.px || 0) * W0));
    var ty = Math.max(-Math.max(0, (dh - H0) / 2), Math.min(Math.max(0, (dh - H0) / 2), S.vy * 5 + (g.py || 0) * H0));
    x.save(); x.translate(W0 / 2 + tx, H0 / 2 + ty);
    if (rt) x.rotate(rt * Math.PI / 180);
    if (g.mir) x.scale(-1, 1);
    x.drawImage(V, -vw * sc / 2, -vh * sc / 2, vw * sc, vh * sc);
    x.restore();
  }
  return cv;
}
function pipHexAt(cv, fx, fy) {
  var px = Math.max(0, Math.min(W0 - 1, Math.round(fx * W0)));
  var py = Math.max(0, Math.min(H0 - 1, Math.round(fy * H0)));
  var d = cv.getContext("2d", { willReadFrequently: true }).getImageData(px, py, 1, 1).data;
  var hx = function (v) { return ("0" + v.toString(16)).slice(-2); };
  return "#" + hx(d[0]) + hx(d[1]) + hx(d[2]);
}
function pipFechar() {
  if (!pip) return;
  if (pip.el._bar) pip.el._bar.remove();
  pip.el.remove(); pip = null;
  document.body.classList.remove("pip-on");
}
function startPipette(role, attr) {
  if (!hasV || !V.videoWidth) return toast("Adicione um vídeo primeiro.");
  pipFechar(); closePicker(); pause();
  var sw = $("sw"); if (!sw) return;
  var cv = pipSampler();
  var el = document.createElement("div");
  el.id = "pipette";
  el.innerHTML = '<canvas id="pip-loupe" width="144" height="144" aria-hidden="true"></canvas>';
  sw.appendChild(el);
  var bar = document.createElement("div");
  bar.id = "pip-bar";
  bar.innerHTML = '<button type="button" id="pip-cancel">Cancelar</button>' +
    '<span id="pip-info"><i id="pip-dot"></i><input id="pip-hex" type="text" maxlength="12" placeholder="#RRGGBB" aria-label="Código hexadecimal da cor" autocomplete="off" autocapitalize="none" spellcheck="false"></span>' +
    '<button type="button" id="pip-ok">Usar cor</button>';
  document.body.appendChild(bar);
  el._bar = bar;
  document.body.classList.add("pip-on");
  pip = { el: el, cv: cv, role: role, attr: attr || null, hex: null, fx: null, fy: null, invalido: false };
  var loupe = el.querySelector("#pip-loupe"), lx = loupe.getContext("2d");
  var dot = bar.querySelector("#pip-dot"), hexEl = bar.querySelector("#pip-hex");
  dot.style.background = "transparent";
  function pipMostraCor() {
    dot.style.background = pip.hex || "transparent";
    if (document.activeElement !== hexEl) hexEl.value = pip.hex || "";
    hexEl.removeAttribute("aria-invalid"); pip.invalido = false;
    if (pip.fx == null || !pip.hex) return;
    var r = sw.getBoundingClientRect(); if (!r.width) return;
    var sx = pip.fx * W0 - 18, sy = pip.fy * H0 - 18;
    lx.clearRect(0, 0, 144, 144);
    lx.save();
    lx.beginPath(); lx.arc(72, 72, 70, 0, 7); lx.clip();
    lx.imageSmoothingEnabled = false;
    lx.drawImage(cv, sx, sy, 36, 36, 0, 0, 144, 144);
    lx.restore();
    lx.strokeStyle = pip.hex; lx.lineWidth = 6;
    lx.beginPath(); lx.arc(72, 72, 68, 0, 7); lx.stroke();
    lx.strokeStyle = "rgba(255,255,255,.9)"; lx.lineWidth = 1.5;
    lx.beginPath(); lx.arc(72, 72, 64, 0, 7); lx.stroke();
    lx.fillStyle = "#fff"; lx.fillRect(70.5, 62, 3, 20); lx.fillRect(62, 70.5, 20, 3);
    loupe.style.opacity = "1";
  }
  function amostra(e) {
    var r = sw.getBoundingClientRect(); if (!r.width) return;
    pip.fx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    pip.fy = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    pip.hex = pipHexAt(cv, pip.fx, pip.fy);
    if (document.activeElement === hexEl) hexEl.blur();
    pipMostraCor();
    var lxPos = Math.max(8, Math.min(r.width - 80, e.clientX - r.left - 36));
    var lyPos = Math.max(8, e.clientY - r.top - 96);
    loupe.style.left = lxPos + "px"; loupe.style.top = lyPos + "px";
  }
  hexEl.addEventListener("focus", function () { hexEl.select(); });
  hexEl.addEventListener("input", function () {
    var hex = normalizeHex(hexEl.value);
    if (hex) { pip.hex = hex; pipMostraCor(); }
    else {
      pip.invalido = !!hexEl.value.trim();
      if (pip.invalido) hexEl.setAttribute("aria-invalid", "true");
      else hexEl.removeAttribute("aria-invalid");
    }
  });
  hexEl.addEventListener("change", function () {
    var hex = normalizeHex(hexEl.value);
    if (hex) { pip.hex = hex; hexEl.value = hex; pipMostraCor(); }
    else if (hexEl.value.trim()) { pip.invalido = true; hexEl.setAttribute("aria-invalid", "true"); }
  });
  hexEl.addEventListener("keydown", function (e) {
    if (e.key === "Enter") { e.preventDefault(); bar.querySelector("#pip-ok").click(); }
    if (e.key === "Escape") { e.preventDefault(); pipFechar(); }
  });
  el.addEventListener("pointerdown", function (e) {
    if (e.target.closest("#pip-bar")) return; /* barra fica fora da prévia */
    e.preventDefault();
    try { el.setPointerCapture(e.pointerId); } catch(err){window.cutaiErr&&cutaiErr(err)}
    amostra(e);
  });
  el.addEventListener("pointermove", function (e) {
    if (e.buttons || e.pointerType === "touch") amostra(e);
  });
  bar.querySelector("#pip-cancel").addEventListener("click", function () { pipFechar(); });
  bar.querySelector("#pip-ok").addEventListener("click", function () {
    if (!pip) return;
    var digitado = normalizeHex(hexEl.value);
    if (hexEl.value.trim() && !digitado) {
      pip.invalido = true; hexEl.setAttribute("aria-invalid", "true");
      toast("Código inválido. Use #RGB ou #RRGGBB."); hexEl.focus(); hexEl.select(); return;
    }
    if (digitado) pip.hex = digitado;
    if (!pip.hex) { toast("Toque no vídeo ou digite um código de cor."); hexEl.focus(); return; }
    var hex = pip.hex, r2 = pip.role, a2 = pip.attr;
    pipFechar();
    pickerMode = { role: r2, attr: a2 }; edGrad = false;
    applyPickedColor(hex); pickerMode = null;
    renderRecents(); edlegSync(true);
    toast("Cor " + hex + " aplicada.");
  });
  toast("Toque no vídeo para pegar a cor.");
}
window.CutAIPipette = { start: startPipette, fechar: pipFechar, ativa: function () { return !!pip; } };
if (edleg) edleg.addEventListener("click", function (e) {
  var pipB = e.target.closest("[data-pipeta]");
  if (pipB) { startPipette(pipB.dataset.role || "base", pipB.dataset.attr || null); return; }
  var nen = e.target.closest("[data-nenhum]");
  if (nen) { aplicarNenhum(nen.dataset.role || "base", nen.dataset.attr); return; }
  var grad = e.target.closest("[data-grad]");
  if (grad) { openPicker({ role: grad.dataset.role || "base", grad: true }); return; }
  var plus = e.target.closest("[data-plus]");
  if (plus) { openPicker({ role: plus.dataset.role || "base", attr: plus.dataset.attr }); return; }
  var b = e.target.closest("[data-cor][data-attr]");
  if (b) aplicarCorAttr(b.dataset.role || "base", b.dataset.attr, b.dataset.cor);
});
/* Rotação (Curva) e controles da caixa. */
var edrot = $("edrot");
if (edrot) {
  edrot.addEventListener("input", function () {
    var v = +edrot.value, patch = {};
    patch.base = { rot: v }; patch.hero = { rot: v };
    ovPut(patch);
    if ($("edroto")) $("edroto").textContent = v + "°";
    try { draw(); } catch(e){window.cutaiErr&&cutaiErr(e)}
  });
  edrot.addEventListener("change", function () { commit(); });
}
function curBox() {
  var P = null;
  try { P = CutAILeg.effectivePreset(S.leg); } catch(e){window.cutaiErr&&cutaiErr(e)}
  if (P && P.box) return JSON.parse(JSON.stringify(P.box));
  return { scope: "block", c: "rgba(0,0,0,.55)", px: .55, py: .3, r: .14 };
}
[["edboxpx", "px"], ["edboxpy", "py"], ["edboxr", "r"]].forEach(function (pr) {
  var el = $(pr[0]);
  if (!el) return;
  el.addEventListener("input", function () {
    var box = curBox(); box[pr[1]] = +el.value / 100;
    ovPut({ box: box });
    var o = $(pr[0] + "o"); if (o) o.textContent = el.value + "%";
    try { draw(); } catch(e){window.cutaiErr&&cutaiErr(e)}
  });
  el.addEventListener("change", function () { commit(); });
});
/* Sincroniza os controles novos com o preset efetivo. */
function f12SyncAttr() {
  var P = null;
  try { P = CutAILeg.effectivePreset(S.leg, edTrechoKey(), edWord); } catch(e){window.cutaiErr&&cutaiErr(e)}
  if (!P) return;
  document.querySelectorAll("#edleg .sd[data-attr]").forEach(function (sd) {
    var role = sd.dataset.role, attr = sd.dataset.attr, st = (P.st && P.st[role]) || {};
    var cur = null;
    if (attr === "traco") cur = st.s && st.s.c;
    else if (attr === "brilho") cur = st.gl && st.gl.c;
    else if (attr === "sombra") cur = st.sh && st.sh.c;
    else if (attr === "fundo") cur = role === "base" ? (P.box && P.box.c) : (P.box && P.box.b);
    var curN = typeof cur === "string" && /^rgba\(0,0,0/.test(cur) ? "#000000" : cur;
    sd.querySelectorAll("[data-cor]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(!!curN && typeof curN === "string" && b.dataset.cor.toLowerCase() === curN.toLowerCase()));
    });
  });
  /* Fase 14-cores: anel de selecionado nas fileiras Principal/Destaque e ⊘ */
  ["base", "hero"].forEach(function (role) {
    var st2 = (P.st && P.st[role]) || {};
    var cur2 = st2.c || (role === "hero" ? ((P.st && P.st.base && P.st.base.c) || "#ffffff") : "#ffffff");
    var sdEl = $(role === "hero" ? "corhero" : "corbase");
    if (sdEl) sdEl.querySelectorAll("[data-cor]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(typeof cur2 === "string" && b.dataset.cor.toLowerCase() === cur2.toLowerCase()));
    });
    var gd = document.querySelector('[data-grad][data-role="' + role + '"]');
    if (gd) gd.setAttribute("aria-pressed", String(Array.isArray(cur2)));
  });
  document.querySelectorAll("#edleg [data-nenhum]").forEach(function (b) {
    var st3 = (P.st && P.st[b.dataset.role]) || {}, off = false;
    if (b.dataset.attr === "traco") off = !st3.s || !st3.s.w;
    else if (b.dataset.attr === "brilho") off = !st3.gl || !st3.gl.b;
    else if (b.dataset.attr === "sombra") off = !st3.sh || st3.sh.o === 0 || (!st3.sh.b && !st3.sh.x && !st3.sh.y);
    else if (b.dataset.attr === "fundo") off = b.dataset.role === "base" ? !P.box : !(P.box && P.box.b);
    b.setAttribute("aria-pressed", String(off));
  });
  aaSync();
  var rot = $("edrot");
  if (rot) {
    var rv = (P.st && P.st.base && P.st.base.rot) || 0;
    if (document.activeElement !== rot) rot.value = rv;
    var ro = $("edroto"); if (ro) ro.textContent = rv + "°";
  }
  var hasBox = !!P.box;
  [["edboxpx", "px", 55], ["edboxpy", "py", 30], ["edboxr", "r", 14]].forEach(function (pr) {
    var el = $(pr[0]); if (!el) return;
    var v = (hasBox && P.box[pr[1]] != null) ? Math.round(P.box[pr[1]] * 100) : pr[2];
    if (document.activeElement !== el) el.value = v;
    el.disabled = !hasBox;
    var o = $(pr[0] + "o"); if (o) o.textContent = v + "%";
  });
  /* 4ª gravação: sincroniza sombra (4), curvo, espaçamento, caixa, opacidade */
  (function () {
    var R = null;
    try { var PP = CutAILeg.effectivePreset(S.leg, edTrechoKey(), edWord); if (PP && window.Legendas && Legendas._prep) { Legendas._prep(PP); R = PP._R; } } catch(e){window.cutaiErr&&cutaiErr(e)}
    if (!R) return;
    var sh = window.CutAIShadowNorm ? window.CutAIShadowNorm(R.base && R.base.sh) : null;
    if (sh) {
      var d = Math.hypot(sh.x, sh.y), ang = Math.round(Math.atan2(sh.y, sh.x) * 180 / Math.PI);
      [["edshop", Math.round(sh.o * 100), "%"], ["edsomb", Math.round(sh.b * 100), "%"],
       ["edshdist", Math.round(d * 100), "%"], ["edshang", ang, "°"]].forEach(function (pr) {
        var el = $(pr[0]); if (!el) return;
        if (document.activeElement !== el) el.value = pr[1];
        var o = $(pr[0] + "o"); if (o) o.textContent = pr[1] + pr[2];
      });
    }
    var cv = Math.round(((R.base && R.base.cv) || 0) * 100);
    var cel = $("edcurve");
    if (cel && document.activeElement !== cel) cel.value = cv;
    var co = $("edcurveo"); if (co) co.textContent = cv + "%";
    document.querySelectorAll("[data-cvopt]").forEach(function (b) {
      b.setAttribute("aria-pressed", String((+b.dataset.cvopt === 0) === (cv === 0)));
    });
    var aln = P.aln || "c";
    document.querySelectorAll("[data-aln]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.aln === aln));
    });
    var sx = Math.round(((R.base && R.base.sx) || 1) * 100);
    var sel = $("edscale");
    if (sel && document.activeElement !== sel) sel.value = sx;
    var so = $("edscaleo"); if (so) so.textContent = sx + "%";
    var tt = (R.base && R.base.tt) || "n";
    document.querySelectorAll("[data-tt]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.tt === tt));
    });
    var op = Math.round(((R.base && R.base.op) == null ? 1 : R.base.op) * 100);
    var oel = $("edopacidade");
    if (oel && document.activeElement !== oel) oel.value = op;
    var oo = $("edopacidadeo"); if (oo) oo.textContent = op + "%";
  })();
  syncFxPressed(); syncAnPressed();
}
var _edlegSyncF12 = edlegSync;
edlegSync = function (f) { _edlegSyncF12(f); f12SyncAttr(); };
syncEg();

/* ---------- 6. Lista de legendas: seleção múltipla + marcar extras ---------- */
var glSel = new Set();
var FL12 = { ne: 1, hum: 1, hmm: 1, ahn: 1, eh: 1, eee: 1, ehh: 1, uhm: 1, tipo: 1 };
function nz12(w) { return String(w).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, ""); }
function temExtra(g) {
  for (var i = 0; i < g.length; i++) {
    var z = nz12(g[i].w);
    if (FL12[z] && !(z === "tipo" && /^(de|do|da|um|uma|o|a)$/.test(nz12((g[i + 1] || {}).w || "")))) return true;
  }
  return false;
}
function glSelUI() {
  var el = $("gl"); if (!el) return;
  var W = words(), C = CL(), gx = $("gxflag");
  Array.prototype.forEach.call(el.querySelectorAll(".cr[data-c]"), function (row) {
    var j = +row.dataset.c;
    var cr1 = row.querySelector(".cr1");
    if (cr1 && !cr1.querySelector("[data-gsel]")) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "gsel"; b.dataset.gsel = String(j);
      b.setAttribute("aria-label", "Selecionar fala");
      cr1.insertBefore(b, cr1.firstChild);
    }
    var btn = cr1 && cr1.querySelector("[data-gsel]");
    if (btn) {
      btn.setAttribute("aria-pressed", String(glSel.has(j)));
      btn.textContent = glSel.has(j) ? "●" : "○";
    }
    if (gx && gx.checked && C[j]) row.classList.toggle("fx", temExtra(W.slice(C[j][0], C[j][1])));
    else row.classList.remove("fx");
  });
  var cnt = $("gcnt");
  if (cnt) {
    if (glSel.size) { cnt.style.display = "block"; cnt.textContent = glSel.size + (glSel.size === 1 ? " selecionada" : " selecionadas"); }
    else cnt.style.display = "none";
  }
}
var _glF12 = gl;
gl = function () { _glF12(); glSelUI(); };
var glEl = $("gl");
if (glEl) glEl.addEventListener("click", function (e) {
  var b = e.target.closest("[data-gsel]"); if (!b) return;
  var j = +b.dataset.gsel;
  if (glSel.has(j)) glSel.delete(j); else glSel.add(j);
  glSelUI();
});
var gsaBtn = $("gsa");
if (gsaBtn) gsaBtn.onclick = function () {
  var C = CL();
  if (!C.length) return toast("Gere as legendas antes.");
  glSel = new Set(C.map(function (_, j) { return j; }));
  glSelUI();
  toast(C.length + " falas selecionadas.");
};
var gdxBtn = $("gdx");
if (gdxBtn) gdxBtn.onclick = function () {
  if (!glSel.size) return toast("Selecione pelo menos uma fala na lista.");
  var js = Array.prototype.slice.call(glSel).sort(function (a, b) { return b - a; });
  js.forEach(function (j) { try { cDel(j); } catch(e){window.cutaiErr&&cutaiErr(e)} });
  glSel.clear(); gsig = ""; gl(); cSel(-1);
  toast("Falas selecionadas apagadas.");
};
var gstBtn = $("gst");
if (gstBtn) gstBtn.onclick = function () {
  openTab("cp");
  var b = document.querySelector('#csub [data-u="m"]');
  if (b) b.click();
};
var cc7 = $("cc7");
if (cc7) cc7.onclick = function () { openEdLeg(); };
var cc8 = $("cc8");
if (cc8) cc8.onclick = function () {
  var gfl = $("gfl");
  if (gfl) gfl.click();
  else toast("Nada para remover.");
};

/* ---------- 7. Topo, busca de filtros, limite real ---------- */
var hqBtn = $("hq");
function hqSync() {
  if (!hqBtn) return;
  try { var _p = Math.round(Math.min(W0, H0) * RK()); hqBtn.textContent = (_p >= 2160 ? "4K" : _p + "p") + " ▾"; hqBtn.title = Math.round(W0 * RK()) + "×" + Math.round(H0 * RK()); } catch(e){window.cutaiErr&&cutaiErr(e)}
}
if (hqBtn) hqBtn.onclick = function () { openTab("qa"); };
var _syncF12 = sync;
sync = function () { _syncF12(); hqSync(); glSelUI(); };
hqSync();
var qfx = $("qfx");
if (qfx) qfx.addEventListener("input", function () {
  var q = (qfx.value || "").toLowerCase();
  document.querySelectorAll("#mfg [data-flp]").forEach(function (b) {
    b.style.display = (!q || (b.textContent || "").toLowerCase().indexOf(q) >= 0) ? "" : "none";
  });
});
var gmEl = $("gm");


/* API para os testes automatizados. */
window.CutAIF12 = {
  registrarPrevia: function (cv, presetId, ov) { LivePrev.reg(cv, presetId, ov); },
  efeitoOv: efeitoOv, aplicarEfeito: aplicarEfeito, aplicarAnimacao: aplicarAnimacao,
  aplicarCorAttr: aplicarCorAttr, anims: function () { return Legendas.anims || []; },
  efeitos: function () { return Legendas.efeitos || []; },
  favs: function () { return Object.keys(favSet); },
  glSel: function () { return Array.prototype.slice.call(glSel); }
};
})();

/* Fase 13b-5: busca na fala (🔍 do topo) e quadro a quadro dentro do painel Editar */
(function(){
  var sq=$("sq"),si=$("sqi"),sl=$("sql"),hs=$("hsq");if(!sq||!si||!sl||!hs)return;
  if(matchMedia("(max-width:899.98px)").matches&&$("fs")&&$("un")&&$("re")){$("fs").appendChild($("un"));$("fs").appendChild($("re"))}
  function norm(s){return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")}
  function render(){
    var q=norm(si.value.trim()),W=words();sl.innerHTML="";
    if(!hasV){sl.innerHTML='<p class="hint" style="display:block">Adicione um vídeo primeiro.</p>';return}
    if(!W.length){sl.innerHTML='<p class="hint" style="display:block">Gere a legenda primeiro para buscar na fala.</p>';return}
    var n=0;CL().forEach(function(g){var tx=W.slice(g[0],g[1]).map(function(w){return w.w}).join(" ");if(q&&norm(tx).indexOf(q)<0)return;if(++n>80)return;
      var b=document.createElement("button");b.type="button";b.className="sqr";var tm=document.createElement("b");tm.textContent=fmt(W[g[0]].s);var sp=document.createElement("span");sp.textContent=tx;b.appendChild(tm);b.appendChild(sp);
      b.onclick=function(){sq.close();pause();V.currentTime=W[g[0]].s;t=V.currentTime};sl.appendChild(b)});
    if(!n)sl.innerHTML='<p class="hint" style="display:block">Nada encontrado para “'+String(si.value).replace(/[<>&]/g,"")+'”.</p>'
  }
  hs.onclick=function(){si.value="";render();sq.showModal();setTimeout(function(){si.focus()},60)};
  si.oninput=render;$("sqx").onclick=function(){sq.close()};
  var qb=$("qb2"),qf=$("qf2");if(qb)qb.onclick=function(){$("fb").click()};if(qf)qf.onclick=function(){$("ff").click()};
})();
/* Fase 13b: Home — atalhos de ferramentas: abre o seletor de vídeo e, quando o vídeo carrega, vai direto para a ferramenta */
(function(){
  var g=document.querySelector(".htl");if(!g)return;
  g.addEventListener("click",function(e){var b=e.target.closest("[data-go]");if(!b)return;window.CutAIAfter=b.dataset.go;var f=$("fi");if(f)f.click()});
  function tool(nome){var b=[].slice.call(document.querySelectorAll("#nv button")).find(function(x){return x.textContent.trim()===nome});if(b)b.click()}
  function ia(q){var f=$("fab");if(f)f.click();var s=document.querySelector('#qp button[data-q="'+q+'"]');if(s)setTimeout(function(){s.click()},300)}
  setInterval(function(){var a=window.CutAIAfter;if(!a||!hasV||exp||!(V.readyState>0))return;window.CutAIAfter=null;
    setTimeout(function(){
      if(a==="leg")tool("Legendas");
      else if(a==="sil")ia("Tira os silêncios");
      else if(a==="best")ia("Deixe só os melhores 60 segundos");
      else if(a==="cap"){tool("Mais")}else if(a==="filtros"){tool("Filtros")}else if(a==="ajustar"){tool("Ajustar")}else if(a==="qualidade"){tool("Qualidade")}else if(a==="texto"){tool("Texto")}
    },700)},500);
})();
/* Fase 13b: sincronia da legenda — desloca TODAS as palavras (±50 ms por toque), com desfazer e sem perder estilos por palavra */
(function(){
  var M=document.getElementById("syM"),P=document.getElementById("syP"),V2=document.getElementById("syV");if(!M||!P||!V2)return;
  function lab(){var s=Math.round((S.sy||0));V2.textContent=s===0?"0 ms":(s<0?"adiantada ":"atrasada ")+Math.abs(s)+" ms"}
  function remap(m,oldK,N){if(!m)return m;var o=Object.assign({},m),n={};oldK.forEach(function(k,i){if(Object.prototype.hasOwnProperty.call(o,k)){n[hk(N[i].s)]=o[k];delete o[k]}});return Object.assign(o,n)}
  function shift(ms){
    if(!hasV)return toast("Adicione um vídeo primeiro.");
    if(!mat())return toast("Gere a legenda primeiro.");
    var W=words();if(!W.length)return toast("Gere a legenda primeiro.");
    var d=ms/1000,lo=-W[0].s,hi=dur-W[W.length-1].e;d=Math.max(lo,Math.min(d,hi));
    if(Math.abs(d)<.001)return toast("Não dá para mover mais nessa direção.");
    var oldK=W.map(function(x){return hk(x.s)}),N=W.map(function(x){return{w:x.w,s:x.s+d,e:x.e+d}});
    S.wf=remap(S.wf,oldK,N);S.cpo=remap(S.cpo,oldK,N);S.hw=remap(S.hw,oldK,N);
    S.tw=N;wc=null;S.sy=(S.sy||0)+Math.round(d*1000);
    commit();if(window.CutAIGsig)window.CutAIGsig();sync();lab();
  }
  M.onclick=function(){shift(-50)};P.onclick=function(){shift(50)};lab();var L2=document.getElementById("syL");if(L2)L2.onclick=function(){var m=document.getElementById("mlt");if(m)m.click()};
  setInterval(lab,800);
})();

})();

/* Fase 13b-2: no editor existe UMA barra (a de ferramentas); a navegação global só aparece fora dele. */
setInterval(function(){if(window.CutAIMark)window.CutAIMark()},400);

/* Fase 13b-4: Home — "Meus projetos" abre a lista de projetos */
(function(){var b=document.getElementById("hmp");if(b)b.onclick=function(){var p=document.getElementById("bnp");if(p)p.click()}})();



;document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("#bnp,#bne,#ld,#hmp,#rsm,#em [data-go]"))document.body.classList.remove("inicio")},true);
;(function(){var em=document.getElementById("em");if(!em)return;var casa=document.createComment("em");
new MutationObserver(function(){var on=document.body.classList.contains("inicio");if(on&&em.parentNode!==document.body){em.parentNode.insertBefore(casa,em);document.body.appendChild(em)}else if(!on&&casa.parentNode){casa.parentNode.insertBefore(em,casa);casa.remove()}}).observe(document.body,{attributes:true,attributeFilter:["class"]})})();
;(function(){var em=document.getElementById("em");if(!em)return;var b=document.createElement("button");b.id="emv";b.type="button";b.textContent="Voltar ao editor";b.onclick=function(){document.body.classList.remove("inicio")};em.appendChild(b)})();
