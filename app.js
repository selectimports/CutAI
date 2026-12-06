window.__h0=location.hash;window.cfm=function(msg,ok,cb){var d=document.getElementById("cfd");document.getElementById("cfm").textContent=msg;var y=document.getElementById("cfy");y.textContent=ok||"Confirmar";y.onclick=function(){d.close();cb()};document.getElementById("cfn").onclick=function(){d.close()};d.showModal()};(function(){"use strict";
var $=function(i){return document.getElementById(i)},V=$("v"),C=$("c"),X=C.getContext("2d"),TL=$("tl"),TX=TL.getContext("2d"),W0=540,H0=960;
var def=function(){return{segs:[],cap:"karaoke",dyn:true,dys:"",zk:false,ver:2,tr:"punch",trd:25,trAll:true,enh:0,an:"none",per:3,size:52,pos:"bottom",up:true,zoom:false,script:"",titles:[],spd:"1",tc:"#ffffff",ac:"#ffd84d",font:"Sora",f2:"Playfair Display",ls:0,lhm:120,sw:20,sh:0,cy:70,cx:50,sk:"#000000",ent:true,vz:1,vx:0,vy:0,tw:null,twS:"",gb:null,gbN:0,op:100,gl:0,rot:0,tpl:"",tdec:true,name:"",id:"",ar:"9:16",fps:30,q:"alta",res:0,hc:false,ht:false,so:0,fl:null,pp:null,au:[],fi:0,fo:0,cv:null}};
var S=def(),H=[],hi=-1,dur=0,hasV=false,RMS=null,ENV=null,PK=.1,VO=[],sel=-1,tool="sel",t=0,playing=false,exp=null,AC,GN,DST,wc=null,wk="",minP=.4,bestN=60,tab="ai";
function toast(m){var e=$("toast");e.textContent=m;e.style.display="block";e.style.bottom=$("app").classList.contains("open")?"calc(40dvh + 12px)":"";clearTimeout(toast.h);toast.h=setTimeout(function(){e.style.display="none"},1800)}
var fmt=function(x){x=Math.max(0,x);return Math.floor(x/60)+":"+("0"+Math.floor(x%60)).slice(-2)},f1=function(x){return x.toFixed(1).replace(".",",")};
var tot=function(){return S.segs.reduce(function(s,g){return s+(g.b-g.a)/(g.sp||1)+(g.hold||0)},0)};
var et=function(x){var a=0;for(var i=0;i<S.segs.length;i++){var g=S.segs[i],sp=g.sp||1;if(x<g.a)return a;if(x<g.b)return a+(x-g.a)/sp;a+=(g.b-g.a)/sp+(g.hold||0)}return a},EP=et;
/* inverso: tempo editado -> instante original (nunca cai num vazio cortado) */
var OP=function(e){var a=0,n=S.segs.length;if(!n)return 0;for(var i=0;i<n;i++){var g=S.segs[i],sp=g.sp||1,len=(g.b-g.a)/sp;if(e<a+len)return g.a+Math.max(0,e-a)*sp;a+=len;var h=g.hold||0;if(e<a+h)return g.b-.001;a+=h}return S.segs[n-1].b-.001};
var segAt=function(x){for(var i=0;i<S.segs.length;i++)if(x>=S.segs[i].a-.001&&x<S.segs[i].b)return i;return -1};
function commit(){var j=JSON.stringify(S);if(j===H[hi])return;H.length=hi+1;H.push(j);hi++;if(H.length>100){H.shift();hi--}if(S.segs.length){try{localStorage.setItem("cutai5",j);svOK(1)}catch(e){svOK(0)}}sync()}
function BR(){return({baixa:3,media:6,alta:12}[S.q||"alta"]||12)*1e6}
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
var wd=words(),per=Math.max(1,S.per||3);for(i=0;i<wd.length;i+=per){var g=wd.slice(i,i+per);blk(g[0].s,g[g.length-1].e,L[0].y,a2,g.map(function(o){return o.w}).join(" "),t>=g[0].s&&t<=g[g.length-1].e,S.hc)}
S.titles.forEach(function(T,j){blk(T.s,T.s+(T.d||3),L[1].y,ac,T.text,j===selT,S.ht)});
KX.fillStyle=ac;KX.fillRect(P(t)-1,0,2,h);var ft=fmt(t),fw=KX.measureText(ft).width+10,fx=Math.max(0,Math.min(w-fw,P(t)-fw/2));KX.fillRect(fx,0,fw,14);KX.fillStyle=ink(ac);KX.fillText(ft,fx+5,7)}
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
function audio(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(!GN){var s=SN=AC.createMediaElementSource(V);GN=AC.createGain();DST=AC.createMediaStreamDestination();VG=AC.createGain();var gA=AC.createGain();s.connect(gA);gA.connect(VG);V._g=gA;VB=null;VBk="";VBt=-1;VG.connect(GN);GN.connect(AC.destination);VG.connect(DST)}if(AC.state==="suspended")AC.resume()}catch(e){}}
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
var end=function(good){if(!LV)return;LV=false;$("pg").hidden=true;clearInterval(iv);clearTimeout(wd);try{a.pause();if(src)src.disconnect()}catch(e){}var mx=0;for(var i=0;i<n;i++)mx=Math.max(mx,r[i]);if(good&&mx>1e-5){det(r);if(PQ){var q=PQ;PQ=null;ask(q,1)}}else{PQ=null;var NA=good&&mx<=1e-5;m.textContent=NA?"Este vídeo não tem áudio.":"Não consegui ouvir o áudio deste vídeo. Toque em “Analisar áudio” para tentar de novo.";msg(NA?"Este vídeo não tem áudio.":"Não consegui ouvir o áudio deste vídeo. Toque em “Analisar áudio” na aba Cortes.","a")}};
try{ac=AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(ac.resume)ac.resume();an=ac.createAnalyser();an.fftSize=1024;a.src=V.src;a.playsInline=true;a.setAttribute("playsinline","");a.preload="auto";src=ac.createMediaElementSource(a);src.connect(an);a.playbackRate=4;
var arm=function(){clearTimeout(wd);wd=setTimeout(function(){end(false)},8000)};arm();
iv=setInterval(function(){an.getFloatTimeDomainData(buf);var s=0;for(var i=0;i<1024;i++)s+=buf[i]*buf[i];var v=Math.sqrt(s/1024),k=Math.min(n-1,Math.floor(a.currentTime*20));for(var j=last;j<=k;j++)r[j]=Math.max(r[j],v);last=Math.max(last,k);if(a.currentTime>0)arm();if(v>m0)m0=v;if(a.currentTime>1.5&&m0<1e-5&&a.playbackRate>2){a.playbackRate=2;a.currentTime=0;last=0;m0=1}var pc=Math.round(a.currentTime/dur*100);if(!PGLOCK)$("pgb").style.width=pc+"%";m.textContent="Ouvindo o vídeo… "+pc+"%";if(a.currentTime>=dur-.15)end(true)},20);
a.onended=function(){end(true)};a.onerror=function(){end(false)};var p=a.play();if(p&&p.catch)p.catch(function(){end(false)})}catch(e){end(false)}}
$("ban").onclick=function(){if(!hasV)return toast("Adicione um vídeo primeiro.");PQ=null;live()};
/* cortes */
function trim(){if(!VO.length)return -1;var before=tot(),g=[];VO.forEach(function(r){var a=Math.max(0,r[0]-.1),b=Math.min(dur,r[1]+.15),l=g[g.length-1];if(l&&a-l.b<minP)l.b=Math.max(l.b,b);else g.push({a:a,b:b})});S.segs=g;sel=-1;return before-tot()}
function best(n){if(!RMS)return -1;if(n>=dur)return 0;var L=3,w=Math.ceil(dur/L),sc=[];for(var i=0;i<w;i++){var s=0,c=0;for(var j=i*L*20;j<Math.min(RMS.length,(i+1)*L*20);j++){s+=RMS[j];c++}sc.push([i,c?s/c:0])}
var k=Math.max(1,Math.round(n/L)),pk=sc.sort(function(a,b){return b[1]-a[1]}).slice(0,k).map(function(x){return x[0]}).sort(function(a,b){return a-b}),g=[];
pk.forEach(function(i){var a=i*L,b=Math.min(dur,a+L),l=g[g.length-1];if(l&&a-l.b<.01)l.b=b;else g.push({a:a,b:b})});S.segs=g;sel=-1;return tot()}
function splitAt(x){var i=segAt(x);if(i<0)return toast("Toque dentro de um trecho mantido.");var g=S.segs[i];if(x-g.a<.1||g.b-x<.1)return toast("Cursor muito perto da borda do trecho.");S.segs.splice(i,1,Object.assign({},g,{a:g.a,b:x}),Object.assign({},g,{a:x,b:g.b}));sel=i+1;commit()}
function del(){if(sel<0)return toast("Toque num trecho para escolher.");if(S.segs.length<2)return toast("Mantenha ao menos um trecho.");S.segs.splice(sel,1);sel=-1;commit()}
function restore(){S.segs=[{a:0,b:dur}];sel=-1}
/* legenda */
function mp(R,o){for(var i=0;i<R.length;i++){var l=R[i][1]-R[i][0];if(o<=l)return R[i][0]+o;o-=l}return R[R.length-1][1]}
function words(){if(S.tw&&S.tw.length){if(S.twS===S.script)return S.tw;var ns=S.script.trim().split(/\s+/);if(ns.length===S.tw.length)return S.tw.map(function(x,i){return{w:ns[i],s:x.s,e:x.e}})}var k=S.script+"|"+VO.length+"|"+dur;if(wc&&wk===k)return wc;wk=k;var raw=S.script.trim().split(/\s+/).filter(Boolean);if(!raw.length||!dur)return wc=[];var R=VO.length?VO:[[.3,Math.max(1,dur-.3)]],wt=raw.map(function(w){return w.length+3}),sum=wt.reduce(function(a,b){return a+b},0),tv=R.reduce(function(s,r){return s+r[1]-r[0]},0),acc=0;
return wc=raw.map(function(r,i){var d=tv*wt[i]/sum,a=mp(R,acc),b=mp(R,acc+d);acc+=d;return{w:r.replace(/[.,;:!?…]+$/,""),s:a,e:Math.max(b,a+.12)}})}
function rr(x,y,w,h,r){X.beginPath();X.moveTo(x+r,y);X.arcTo(x+w,y,x+w,y+h,r);X.arcTo(x+w,y+h,x,y+h,r);X.arcTo(x,y+h,x,y,r);X.arcTo(x,y,x+w,y,r);X.closePath()}
function ink(c){var m=/^#?([0-9a-f]{6})$/i.exec(c||"");if(!m)return"#111";var n=parseInt(m[1],16),l=.2126*(n>>16)+.7152*(n>>8&255)+.0722*(n&255);return l>150?"#111":"#fff"}
/* ===== formatação por palavra e posição por legenda ===== */
var WFN=["Poppins","Montserrat","Inter","Sora","Rubik","Oswald","Anton","Bebas Neue","Archivo Black","Bowlby One","Bangers","Permanent Marker","Playfair Display","DM Serif Display","Caveat","Lobster","Pacifico","Plus Jakarta Sans","Outfit"];
function wo(x){var m=S.wf;return m&&x&&x.s!=null?(m[hk(x.s)]||null):null}
function wo2(x,role){var w=wo(x),r=S.rl&&S.rl[role];if(!r||!Object.keys(r).length)return w;return Object.assign({},r,w||{})}
function mf(f,o){if(!o)return f;var m=/^(italic |oblique )?(?:(\d{3}|normal|bold) )?([\d.]+)px (.+)$/.exec(f);if(!m)return f;var it=!!m[1],wt=m[2]==="bold"?700:(m[2]&&m[2]!=="normal"?+m[2]:400),sz=+m[3],fam=m[4];if(o.i!=null)it=!!o.i;if(o.b!=null)wt=o.b?900:400;if(o.z)sz=sz*o.z;if(o.f)fam='"'+o.f+'",system-ui,sans-serif';return(it?"italic ":"")+wt+" "+sz+"px "+fam}
function wT(s,o){return o&&o.u===1?s.toUpperCase():o&&o.u===2?s.toLowerCase():s}
function cpoNow(){if(S.hc||!S.cpo)return null;var w=words();if(!w.length)return null;var f=null;if(S.dyn){var p=dyA(t);f=p&&p.w[0]}else{var k=-1;for(var q=0;q<w.length;q++){if(t>=w[q].s&&t<w[q].e){k=q;break}if(w[q].e<=t&&t-w[q].e<.35)k=q}if(k>=0){var gg=grpAt(w,Math.max(1,S.per||3),k);f=w[gg[0]]}}return f?(S.cpo[hk(f.s)]||null):null}
function capD(){var co=cpoNow();if(!co)return capD0();var a=S.cx,b=S.cy,c=S.size;if(co.x!=null)S.cx=co.x;if(co.y!=null)S.cy=co.y;if(co.k)S.size=c*co.k;try{capD0()}finally{S.cx=a;S.cy=b;S.size=c}}
function cpoKey(){if(selC<0||selAll)return null;var C=CL(),c=C[selC],W=words();return c&&W[c[0]]?hk(W[c[0]].s):null}
function eff(){var K=cpoKey(),co=K!=null&&S.cpo&&S.cpo[K];return{x:co&&co.x!=null?co.x:(S.cx==null?50:S.cx),y:co&&co.y!=null?co.y:(S.cy?S.cy:({top:24,center:50,bottom:70}[S.pos]||70)),size:S.size*((co&&co.k)||1),K:K}}
function setEff(x,y,z){var K=cpoKey();if(K==null){if(x!=null)S.cx=x;if(y!=null)S.cy=y;if(z!=null)S.size=z;return}S.cpo=S.cpo||{};var co=S.cpo[K]=S.cpo[K]||{};if(x!=null)co.x=x;if(y!=null)co.y=y;if(z!=null)co.k=z/S.size}
function capD0(){if(S.hc)return;if(S.dyn){if(S.dys&&DYS[S.dys]){var dp=dyA(t);if(dp)dynS(X,dp,t,W0,H0,W0*(S.cx==null?50:S.cx)/100,H0*(S.cy?S.cy/100:{top:.24,center:.5,bottom:.7}[S.pos]),S.size*1.2)}else dynD();return}if(S.tpl&&TPI[S.tpl]){tplD();return}var w=words();if(!w.length)return;var k=-1;for(var q=0;q<w.length;q++){if(t>=w[q].s&&t<w[q].e){k=q;break}if(w[q].e<=t&&t-w[q].e<.35)k=q}if(k<0)return;
var gg=grpAt(w,S.per,k),g=gg[0],ws=SC(w.slice(g,gg[1]),w[g-1]),fs=S.size*1.2*(S.cap==="plain"?.62:1),st=S.cap,an=S.an,ac=S.ac;
X.save();if(S.ent){var ep=Math.min(1,Math.max(0,(t-ws[0].s)/.12));X.globalAlpha=ep;X.translate(0,(1-ep)*22)}X.font=(FW[S.font]||800)+" "+fs+"px "+(an==="news"?"Georgia,serif":"\""+S.font+"\",system-ui,sans-serif");X.textBaseline="middle";X.textAlign="left";X.letterSpacing=(S.ls||0)+"px";X.translate(((S.cx==null?50:S.cx)-50)/100*W0,0);
var kk=0;ws.forEach(function(x,i){if(x.w.length>ws[kk].w.length)kk=i});var tx=function(s){return S.up&&st!=="plain"&&st!=="accent"?s.toUpperCase():s},sp=fs*.28,AF=(/Playfair|DM Serif|Caveat|Lobster|Pacifico/.test(S.f2||"Playfair Display")?"italic ":"")+(FW[S.f2||"Playfair Display"]||800)+" "+fs*1.3+"px \""+(S.f2||"Playfair Display")+"\",Georgia,serif",BF=X.font,ms=ws.map(function(x,i){var q=wo2(x,st==="accent"&&i===kk?"d":"m");X.font=mf(st==="accent"&&i===kk?AF:BF,q);var m=X.measureText(wT(tx(x.w),q)).width;X.font=BF;return m}),L=[],cur=[],cw=0,MW=W0*.84;
ws.forEach(function(x,i){if(st==="stack"||st==="accent"||(cur.length&&cw+sp+ms[i]>MW)){L.push(cur);cur=[];cw=0}cur.push(i);cw+=(cur.length>1?sp:0)+ms[i]});L.push(cur);if(L.length>1&&st!=="stack"&&st!=="accent"){var lst=L[L.length-1];if(lst.length===1){var pv=L[L.length-2];if(pv.length>1){lst.unshift(pv.pop())}}}
var lh=fs*(S.lhm||120)/100,cy=Math.max(H0*.08+L.length*lh/2,Math.min(H0*.86-L.length*lh/2,(S.cy?S.cy/100:{top:.24,center:.5,bottom:.7}[S.pos])*H0)),y0=cy-(L.length-1)*lh/2;
if(an==="glass"||an==="news"||st==="box"){var mw=0;L.forEach(function(ln){mw=Math.max(mw,ln.reduce(function(s,i){return s+ms[i]},0)+(ln.length-1)*sp)});var bw=Math.min(W0-20,mw+fs*.9),bh=L.length*lh+fs*.3;rr((W0-bw)/2,cy-bh/2+(L.length-1)*lh/2,bw,bh,an==="glass"?fs*.42:fs*.1);X.fillStyle=st==="box"?"#e5231b":an==="glass"?"rgba(20,20,20,.5)":"#f1f0ec";X.fill();X.lineWidth=an==="glass"?1.5:2;X.strokeStyle=st==="box"?"#e5231b":an==="glass"?"rgba(255,255,255,.24)":"#1a1a19";X.stroke()}
L.forEach(function(ln,li){var lw=ln.reduce(function(s,i){return s+ms[i]},0)+(ln.length-1)*sp,x=(W0-lw)/2,y=y0+li*lh;
ln.forEach(function(i){var o=ws[i],a=g+i===k,tw=ms[i],p=Math.min(1,Math.max(0,(t-o.s)/.18)),sc=a&&(an==="pop"||st==="stack")?1+(an==="pop"?.26:.16)*Math.sin(Math.PI*p)*(1-.3*p):a&&st==="karaoke"?1+.05*Math.sin(Math.PI*p):1,fill=S.tc,stk=S.sk||"#000",lw2=fs*(S.sw==null?20:S.sw)/100;
X.save();X.translate(x+tw/2,y);X.scale(sc,sc);X.translate(-tw/2,0);
if(st==="karaoke"){X.globalAlpha=a?1:(g+i<k?.95:.55);if(a){fill=ac;X.fillStyle=ac;rr(0,fs*.5,tw,Math.max(3,fs*.07),fs*.035);X.fill()}}
if(st==="stack"){X.globalAlpha=a?1:.6;if(a)fill=ac}
if(st==="outline"&&(an==="none"||!an)){X.shadowColor=stk;X.shadowOffsetY=fs*.07;X.shadowBlur=0}
if(st==="marker"&&a){X.fillStyle=ac;rr(-fs*.2,-fs*.6,tw+fs*.4,fs*1.2,fs*.16);X.fill();fill=ink(ac);lw2=0}
if(an==="news"){fill=a?"#9a2a22":"#1a1a19";lw2=0}
if(an==="glass"){stk="rgba(0,0,0,.4)";lw2=fs*.08}
if(an==="neon"){X.shadowColor=a?ac:"#7ee8ff";X.shadowBlur=fs*.42;lw2=0}
if(S.sh&&an!=="neon"){X.shadowColor="rgba(0,0,0,.6)";X.shadowBlur=fs*S.sh/50;X.shadowOffsetY=fs*S.sh/100}if(st==="accent"){X.font=i===kk?AF:BF;if(i===kk)fill=ac}var ov=wo2(o,st==="accent"&&i===kk?"d":"m");if(ov)X.font=mf(X.font,ov);var T1=wT(tx(o.w),ov);if(st==="box")lw2=0;if(lw2){X.lineJoin="round";X.miterLimit=2;X.lineWidth=Math.min(lw2,fs*.24);X.strokeStyle=stk;X.strokeText(T1,0,0)}
if(an==="neon"){X.fillStyle=a?ac:"#7ee8ff";X.fillText(T1,0,0);X.shadowBlur=fs*.1;fill=a?"#fff":"#eaf8ff"}X.fillStyle=ov&&ov.c?ov.c:fill;X.fillText(T1,0,0);if(ov&&ov.ul){X.shadowColor="transparent";X.fillRect(0,fs*(ov.z||1)*.42,tw,Math.max(2,fs*.06))}X.restore();x+=tw+sp})});X.restore()}
function titD(){if(S.ht)return;S.titles.forEach(function(T){var d=T.d||3;if(t<T.s||t>=T.s+d)return;var sz=T.sz||34,an=T.an||"pop",pd=an==="type"?.9:.25,p=Math.min(1,(t-T.s)/pd),e=1-Math.pow(1-p,3),tx=T.text;if(an==="type")tx=tx.slice(0,Math.max(1,Math.ceil(tx.length*p)));X.save();X.globalAlpha=(an==="type"?1:e)*Math.min(1,(T.s+d-t)/.25)*((T.op==null?100:T.op)/100);X.translate(W0*(T.x||.5),H0*(T.y||.3)+(an==="up"?(1-e)*40:0));if(an==="pop")X.scale(.8+.2*e,.8+.2*e);X.font="800 "+sz+"px \""+(T.f||"Sora")+"\",Sora,system-ui,sans-serif";X.textAlign="center";X.textBaseline="middle";var w=Math.min(510,X.measureText(T.text).width+sz*1.5),h=sz*2,fc=T.col||"#f2f2f0",bg=T.bg!==false;if(bg){X.fillStyle=fc;rr(-w/2,-h/2,w,h,h/2);X.fill()}if(T.sh){X.shadowColor="rgba(0,0,0,.6)";X.shadowBlur=T.sh;X.shadowOffsetY=T.sh/4}if(T.sw){X.lineJoin="round";X.lineWidth=T.sw;X.strokeStyle=bg?fc:ink(fc);X.strokeText(tx,0,sz*.06,w-sz*1.2)}X.fillStyle=bg?ink(fc):fc;X.fillText(tx,0,sz*.06,w-sz*1.2);X.restore()})}
/* ===== modelos de legenda do vídeo (31 estilos, motor próprio) ===== */
var TFAM={P:"Poppins",S:"Playfair Display",K:"Kaushan Script"};
var TP=[
{id:"b1",n:"Branco 1",per:3,l:[{s:"all",act:1,w:800,z:.9,ls:-.06,sp:.22,cs:"c",an:"blur"}]},
{id:"b2",n:"Branco 2",per:3,l:[{s:"all",act:1,w:800,z:.88,ls:-.03,sp:.2,cs:"u",an:"pop",ac:"#FFE14D",as:1.12}]},
{id:"fl",n:"Fernando Luz Style",per:3,sm:["Talvez você","esteja","aqui"],l:[
 {s:"all",w:800,z:.95,ls:-.045,sp:.22,cs:"l",an:"pop",hl:{i:1,w:400,c:"#ffffff"}}]},
{id:"dyb",n:"Dynamic Bold",per:3,sm:["isso","vale","meses"],l:[
 {s:"all",w:800,z:.7,ls:-.03,sp:.22,cs:"l",an:"pop",hl:{w:800,c:"#c8ff3c"}}]},
{id:"mnb",n:"Minimal Bold",per:3,sm:["você esteja","passando","aqui"],l:[
 {s:"all",w:700,z:.55,ls:.02,sp:.28,cs:"u",an:"rise"}]},
{id:"smt",n:"Smart Type",per:3,sm:["de","COMPARTILHAR","isso"],l:[
 {s:"big",w:800,z:1.15,ls:-.03,c:"#2cff48",gl:["#00ff22",.35],cs:"u",y:.1,an:"pop"},
 {s:"all",w:500,z:.3,y:-.55,an:"rise",d:.05,dec:1}]},
{id:"edi",n:"Editorial Amarelo",per:3,sm:["dois","meses","sem postar"],l:[
 {s:"all",f:"S",i:1,w:400,z:.55,cs:"l",c:"#ffffff",an:"blur",hl:{w:800,i:0,c:"#ffd23c"}}]},
{id:"mnp",n:"Mint Pop",per:3,sm:["uns dois","meses","e eu"],l:[
 {s:"all",w:400,z:.55,ls:-.01,sp:.26,cs:"l",c:"#e9fff0",an:"pop"}]},
{id:"cyg",n:"Coolvetica Yellow Glow",per:2,sm:["isso","vai mudar"],l:[
 {s:"all",w:800,z:1,ls:-.05,sp:.22,c:"#ffe14a",gl:["#ffd000",.5],cs:"l",an:"blur"}]}
];
var TPI={};TP.forEach(function(T){TPI[T.id]=T});
var TFS=(function(){try{var c=document.createElement("canvas").getContext("2d");c.filter="blur(1px)";return c.filter==="blur(1px)"}catch(e){return false}})();
function tcs(s,m){return m==="u"?s.toUpperCase():m==="l"?s.toLowerCase():s}
function tsrc(ws,s){var n=ws.length,W=ws.map(function(x){return x.w}),h=Math.floor(n/2);
if(s==="big"){var b=0;W.forEach(function(w,i){if(w.length>W[b].length)b=i});return[W[b]]}
if(s==="a")return n>1?W.slice(0,h):[];if(s==="b")return n>1?W.slice(h):W;
if(s==="p1")return n>=2?[W[0]]:[];if(s==="p2")return n===1?W:[W[1]];if(s==="p3")return n>=3?W.slice(2):[];return W}
function tfont(l,sz,it,wt){return(it?"italic ":"")+wt+" "+sz+'px "'+TFAM[l.f||"P"]+'",'+(l.f==="S"?"Georgia,serif":"system-ui,sans-serif")}
function tE(p,d){var q=Math.max(0,Math.min(1,p/d));return 1-Math.pow(1-q,3)}
function tAn(an,p,sz){var r={a:1,sc:1,bl:0,dx:0,dy:0,clip:1,ls:0},e;if(p<=0){r.a=0;r.clip=0;return r}
if(an==="blur"){e=tE(p,.5);r.a=e;r.sc=.88+.12*e;r.bl=(1-e)*sz*.32}
else if(an==="pop"){var q=Math.min(1,p/.4);r.sc=q>=1?1:Math.max(.01,1+2.70158*Math.pow(q-1,3)+1.70158*Math.pow(q-1,2));r.a=Math.min(1,p/.1)}
else if(an==="rise"){e=tE(p,.42);r.a=e;r.dy=(1-e)*sz*.55}
else if(an==="slide"){e=tE(p,.5);r.a=e;r.dx=-(1-e)*sz*1.2}
else if(an==="type"){r.clip=tE(p,.7)}
else if(an==="flick"){var f=[.9,.15,.8,.1,1,.35,1];r.a=p<.45?f[Math.min(6,Math.floor(p/.065))]:1;r.bl=(1-tE(p,.5))*sz*.15}
else if(an==="track"){e=tE(p,.6);r.a=e;r.ls=(1-e)*.16;r.bl=(1-e)*sz*.2}
return r}
function tw1(c,txt,x,y,sz,l,s,ws,out){c.save();c.font=mf(tfont(l,sz,ws.it,ws.wt),ws.ov);c.letterSpacing=((l.ls||0)+s.ls)*sz+"px";c.textAlign="center";c.textBaseline="middle";
c.globalAlpha=Math.max(0,Math.min(1,s.a*out));c.translate(x+s.dx,y+s.dy);if(l.r&&s.bl<.6)c.rotate(l.r*Math.PI/180);c.scale(s.sc,s.sc);
var fill=ws.hc||l.c||"#ffffff",solid=fill;
if(l.g){var gr=c.createLinearGradient(0,-sz*.55,0,sz*.55);gr.addColorStop(0,l.g[0]);gr.addColorStop(1,l.g[1]);fill=gr;solid=l.g[0]}
if(s.bl>.6){if(TFS){c.filter="blur("+s.bl+"px)";c.fillStyle=fill;c.fillText(txt,0,0)}else{c.shadowColor=solid;c.shadowBlur=s.bl*2;c.shadowOffsetX=3000;c.fillStyle=solid;c.fillText(txt,-3000/s.sc,0)}}
else if(l.gl){c.shadowColor=l.gl[0];c.shadowBlur=l.gl[1]*sz;c.fillStyle=fill;c.fillText(txt,0,0);c.fillText(txt,0,0)}
else{c.shadowColor="rgba(0,0,0,.4)";c.shadowBlur=sz*.14;c.shadowOffsetY=sz*.04;c.fillStyle=fill;c.fillText(txt,0,0)}
if(ws.ov&&ws.ov.ul){var uw=c.measureText(txt).width;c.shadowColor="transparent";c.fillStyle=solid;c.fillRect(-uw/2,sz*.42,uw,Math.max(2,sz*.06))}
c.restore()}
function tplDedupe(L){var big=L.some(function(x){return x.s==="big"}),seen=false;return L.filter(function(x){if(x.s!=="all")return true;if(big||seen)return false;seen=true;return true})}
function tplRender(c,T,ws,u,rem,W,H,o){var pw=o.tm!=null&&ws.length&&ws[0].s!=null,B=o.B,Ls=o.tm!=null?tplDedupe(T.l):T.l,G=[],fit=1,half=W*.47,out=Math.max(0,Math.min(1,rem/.18)),i,j;
c.save();c.textBaseline="middle";c.textAlign="left";
for(i=0;i<Ls.length;i++){var l=Ls[i];G[i]=null;if(!o.dec&&l.dec)continue;var ix=tsri(ws,l.s),arr=ix.map(function(q){return ws[q].w});if(!arr.length)continue;
arr=arr.map(function(w){return tcs(w,l.cs)});arr=arr.map(function(w,k){return wT(w,wo(ws[ix[k]]))});var hi=0;arr.forEach(function(w,k){if(w.length>arr[hi].length)hi=k});if(l.sf)arr[arr.length-1]+=l.sf;
var g={arr:arr,ix:ix,size:l.z*B,st:[],wd:[],wc:[]};c.letterSpacing=(l.ls||0)*g.size+"px";
arr.forEach(function(w,k){var s0={it:!!l.i,wt:l.w||400};if(l.hl&&k===hi){if(l.hl.i!=null)s0.it=!!l.hl.i;if(l.hl.w)s0.wt=l.hl.w;if(l.hl.c)s0.hc=l.hl.c}
var ov=wo2(ws[ix[k]],k===hi?"d":"m");if(ov){s0.ov=ov;if(ov.c)s0.hc=ov.c}c.font=mf(tfont(l,g.size,s0.it,s0.wt),ov);g.st.push(s0);g.wd.push(c.measureText(w).width)});
g.gap=(l.sp==null?.28:l.sp)*g.size;g.tw=g.wd.reduce(function(a,b){return a+b},0)+g.gap*(arr.length-1);
var ext=Math.abs(l.x||0)*B+g.tw/2;if(ext>half)fit=Math.min(fit,half/ext);G[i]=g}
c.restore();
for(i=0;i<Ls.length;i++){var g=G[i];if(!g)continue;var l=Ls[i],sz=g.size*fit,gap=g.gap*fit,tw=g.tw*fit,x0=o.cx+(l.x||0)*B*fit-tw/2;
g.wc=[];var cx=x0;for(j=0;j<g.arr.length;j++){g.wc.push(cx+g.wd[j]*fit/2);cx+=g.wd[j]*fit+gap}g.x0=x0;g.tws=tw}
c.save();
for(i=0;i<Ls.length;i++){var g=G[i];if(!g)continue;var l=Ls[i],sz=g.size*fit,y=o.cy+(l.y||0)*B*fit,an=l.an||"rise",p=u-(l.d||0),clipOn=false;
if(an==="type"&&!pw){var cs=tAn(an,p,sz).clip;if(cs<=0)continue;if(cs<1){c.save();clipOn=true;c.beginPath();c.rect(g.x0-6,y-sz,g.tws*cs+6,sz*2);c.clip()}}
for(j=0;j<g.arr.length;j++){var pj=pw?o.tm-ws[g.ix[j]].s:p-(an==="words"?j*.09:0),st=an==="type"&&!pw?tAn("none",p,sz):tAn(an==="words"?"rise":an,pj,sz);
if(an==="words"){st.bl=(1-st.a)*sz*.18}
if(an==="type"&&!pw){st={a:1,sc:1,bl:0,dx:0,dy:0,clip:1,ls:0}}
if(st.a<=0)continue;if(l.act&&pw&&g.ix[j]!==o.ak)st.a*=.62;var on=pw?g.ix[j]===o.ak:j===(o.pk!=null?o.pk:1)%g.arr.length,sj=g.st[j];if(l.ac&&on&&!(sj.ov&&sj.ov.c))sj=Object.assign({},sj,{hc:l.ac});if(l.as&&on)st.sc*=l.as;var xx=(l.ab!=null&&G[l.ab]&&G[l.ab].wc[j]!=null)?G[l.ab].wc[j]:g.wc[j];
var wcl=pw&&an==="type"&&st.clip<1;if(wcl){c.save();c.beginPath();c.rect(xx-g.wd[j]*fit/2-4,y-sz,g.wd[j]*fit*st.clip+8,sz*2);c.clip()}tw1(c,g.arr[j],xx,y,sz,l,st,sj,out);if(wcl)c.restore()}
if(clipOn)c.restore()}
c.restore()}
function tplD(){var T=TPI[S.tpl];if(!T)return;var w=words();if(!w.length)return;var k=-1;for(var q=0;q<w.length;q++){if(t>=w[q].s&&t<w[q].e){k=q;break}if(w[q].e<=t&&t-w[q].e<.35)k=q}if(k<0)return;
var per=Math.max(1,S.per||3),gg=grpAt(w,per,k),ws=SC(w.slice(gg[0],gg[1]),w[gg[0]-1]),end=ws[ws.length-1].e+.35;
tplRender(X,T,ws,Math.max(0,t-ws[0].s),end-t,W0,H0,{tm:t,ak:k-gg[0],cx:W0*(S.cx==null?50:S.cx)/100,cy:H0*(S.cy?S.cy/100:{top:.24,center:.5,bottom:.7}[S.pos]),B:S.size*1.2,dec:S.tdec!==false})}
var XFn=false,XFs=false,XFr=0,VB=null,VBk="",VBt=-1,VBon=false,XFOFF=false,WDc=-1,WDw=0,WDsw=0,WDpos=0,WDn=0,TM=/[?&]teste=1\b/.test(location.search);
function wdLog(m){if(TM)try{console.info("[cutai:emenda] "+m)}catch(e){}}
function xfRevert(pos){var o=V,w=VB;if(exp||!w||!w._old||!o.parentNode||w.error)return false;var g=!!GN;if(g&&(!o._g||!w._g))return false;try{w.pause();w.currentTime=pos;w.playbackRate=o.playbackRate;w.muted=g?false:!!S.mu;w.id="v";o.id="";o.parentNode.replaceChild(w,o);var p=w.play();if(p&&p.catch)p.catch(function(){});if(g){var T=AC.currentTime;o._g.gain.setTargetAtTime(0,T,.004);w._g.gain.setTargetAtTime(S.mu?0:1,T,.004)}o.pause();o.muted=true;o._old=false}catch(e){return false}V=w;VB=o;VBt=-1;VBon=false;XFs=false;return true}
function wdFall(why,pos){XFOFF=true;XFn=false;XFs=false;VBon=false;wdLog("queda para o caminho antigo: "+why);try{if(VB)VB.pause()}catch(e){}if(!xfRevert(pos)){try{V.muted=GN?false:!!S.mu;V.currentTime=pos;var p=V.play();if(p&&p.catch)p.catch(function(){})}catch(e){}}WDc=-1;WDw=performance.now();WDsw=0;WDn=0}
function wdTick(c){if(!playing||exp||GENm){WDc=-1;WDn=0;return}var n=performance.now();if(V.ended||V.seeking||V.readyState<2||Math.abs(c-WDc)>.004){WDc=c;WDw=n;if(!V.seeking&&V.readyState>=2)WDn=0;return}
var lim=n<WDsw?150:500;if(n-WDw<=lim)return;WDw=n;
if(n<WDsw||WDn>=1){wdFall(V.paused?"o vídeo parou ("+Math.round(n-WDw+lim)+" ms sem avançar, pausado)":"o relógio não avançou",Math.max(c,n<WDsw?WDpos:c));return}
WDn++;wdLog("relógio parado: tentando retomar");try{V.muted=GN?false:!!S.mu;var p=V.play();if(p&&p.catch)p.catch(function(){wdFall("play() recusado",c)})}catch(e){wdFall("erro ao retomar",c)}}
function vbUnlock(){try{var b=vbEnsure();if(b&&!b._ul){b._ul=1;b.muted=true;var q=b.play();if(q&&q.then)q.then(function(){if(!XFn&&!VBon)b.pause()}).catch(function(){})}}catch(e){}}
function vbEnsure(){if(!hasV||!V.src)return null;if(!VB){VB=document.createElement("video");VB.muted=true;VB.playsInline=true;VB.setAttribute("playsinline","");VB.preload="auto"}if(VBk!==V.src){VBk=V.src;VBt=-1;VB.src=V.src;try{VB.load()}catch(e){}}return VB}
function vbAudio(){if(!AC||!GN||!VG||!VB)return false;if(VB._g)return true;try{var q=AC.createMediaElementSource(VB),g=AC.createGain();g.gain.value=0;q.connect(g);g.connect(VG);VB._g=g}catch(e){return false}return true} function xfSwap(n){if(exp||XFOFF||!VB||VBt!==n.a||VB.readyState<2||VB.seeking||VB.paused||Math.abs(VB.currentTime-n.a)>.08)return false;var g=!!GN;if(g&&(!V._g||!VB._g))return false;var o=V,w=VB;try{w.playbackRate=o.playbackRate;w.muted=g?false:!!S.mu;w.id="v";o.id="";if(o.parentNode)o.parentNode.replaceChild(w,o);var p=w.play();if(p&&p.catch)p.catch(function(){wdFall("play() recusado no reserva",n.a)});if(g){var T=AC.currentTime;o._g.gain.setTargetAtTime(0,T,.004);w._g.gain.setTargetAtTime(S.mu?0:1,T,.004)}o.pause();o.muted=true;o._old=true}catch(e){return false}V=w;VB=o;VBt=-1;VBon=false;XFs=false;if(TM)window.__xf=(window.__xf||0)+1;WDsw=performance.now()+900;WDpos=n.a;WDc=-1;WDw=performance.now();WDn=0;return true} function xfPrep(i,c){XFn=false;if(exp)return;if(XFs&&!V.seeking&&V.readyState>1){XFs=false;XFr=performance.now()+40}if(VBon&&!XFs){VBon=false;try{VB.pause()}catch(e){}}if(i<0)return;var g=S.segs[i],n=S.segs[i+1];if(!n||n.a-g.b<=.04||g.b-c>.7)return;if(XFOFF)return;XFn=true;var b=vbEnsure();if(b){vbAudio();var _L=.4,_p0=Math.max(0,n.a-_L),_rt=Math.max(.25,V.playbackRate||1);if(VBt===n.a&&b.paused&&!b.seeking&&Math.abs(b.currentTime-_p0)>.03)VBt=-1;if(VBt!==n.a){VBt=n.a;try{b.pause();b.currentTime=_p0}catch(e){}}else if(b.paused){if(!b.seeking&&b.readyState>1&&(g.b-.03-c)/_rt<=(n.a-_p0)/_rt){try{b.playbackRate=_rt;var _q=b.play();if(_q&&_q.catch)_q.catch(function(){})}catch(e){}}}else{var _r=(g.b-.03-c)/_rt,_d=n.a-b.currentTime;if(_r>.03)try{b.playbackRate=Math.min(2,Math.max(.5,_d/_r))}catch(e){}}}} function xfJump(n){if(exp)return;XFs=true;if(VG)VG.gain.value=0;if(VB&&VBt===n.a&&VB.readyState>1&&!VB.seeking){VBon=true;try{var p=VB.play();if(p&&p.catch)p.catch(function(){})}catch(e){}}}
var LFc=null;function draw(){X.setTransform(EK,0,0,EK,0,0);X.fillStyle="#000";X.fillRect(0,0,W0,H0);if(!exp&&!VBon&&V.seeking&&LFc&&LFc.width){X.drawImage(LFc,0,0,W0,H0)}else if(hasV&&V.videoWidth&&V.readyState>1){var VS=(!exp&&VBon&&VB&&VB.readyState>1)?VB:V,i=Math.max(0,segAt(t)),g=S.segs[i]||{a:0,b:1},z=1;if(S.zk&&S.dyn){z*=pz()}else if(S.zoom)z=1+.05*(i%2)+.05*Math.min(1,Math.max(0,(t-g.a)/Math.max(.5,g.b-g.a)));var TRo=null;if(S.tr&&S.tr!=="none"&&i>0&&(S.trAll||g.a-(S.segs[i-1]||{b:g.a}).b>.04)){var td=(S.trd||25)/100,cq=t-g.a;if(cq>=0&&cq<td){var k0=1-cq/td;TRo={k:k0,e:k0*k0}}}if(S.tr==="punch"&&i>0&&(S.trAll||g.a-(S.segs[i-1]||{b:g.a}).b>.04)){var pd=Math.max(.12,(S.trd||25)/100),pp=Math.min(1,Math.max(0,(t-g.a)/pd)),pe=1-Math.pow(1-pp,3);z*=i%2?1+.12*(1-pe):1+.12*pe}if(TRo){if(S.tr==="zin")z*=1+.08*TRo.e;else if(S.tr==="zout")z*=1+.18*TRo.e}if(S.tr==="alt"&&i%2)z*=1.06;var vw=V.videoWidth,vh=V.videoHeight,rt=g.rot||0,s=Math.max(W0/(rt%180?vh:vw),H0/(rt%180?vw:vh))*z*S.vz*(g.zm||1);X.save();X.translate(W0/2+S.vx*3+(g.px||0)*W0+(TRo&&S.tr==="slide"?W0*.09*TRo.e:0),H0/2+S.vy*5+(g.py||0)*H0);if(rt)X.rotate(rt*Math.PI/180);if(g.mir)X.scale(-1,1);FXp(X);X.imageSmoothingEnabled=true;X.imageSmoothingQuality="high";if(S.enh&&TFS&&X.filter==="none")X.filter="contrast(1.06) saturate(1.1) brightness(1.02)";if(TRo){if(S.tr==="fade")X.globalAlpha=1-TRo.k;if(S.tr==="blur"&&TFS)X.filter="blur("+(14*TRo.e)+"px)"}X.drawImage(VS,-vw*s/2,-vh*s/2,vw*s,vh*s);if(TRo&&S.tr==="flash"){X.setTransform(EK,0,0,EK,0,0);X.fillStyle="rgba(255,255,255,"+.85*TRo.e+")";X.fillRect(0,0,W0,H0)}X.restore();FXq(X,W0,H0,fxP(),1);if(!exp&&playing&&XFn){try{if(!LFc)LFc=document.createElement("canvas");if(LFc.width!==W0||LFc.height!==H0){LFc.width=W0;LFc.height=H0}LFc.getContext("2d").drawImage(X.canvas,0,0,W0,H0)}catch(e){}}}PIPd();audUp();var t0=t;t=Math.max(0,t0+CLEAD-(+S.so||0)-latExtra());capD();t=Math.max(0,t0-LAT());titD();t=t0}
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
function pause(){V.pause();if(VB)try{VB.pause()}catch(e){}playing=false;JX();sync()}
var LT=0,TMS="",CP=matchMedia("(max-width:899.98px)").matches,PXS=120,GW=52,selC=-1,CDR=null,GL2=null,WCAN=false,FM=-1,FMt=0,EH=0;
matchMedia("(max-width:899.98px)").addEventListener("change",function(e){CP=e.matches});

function openTab(n){setTab(n);$("app").classList.add("open")}
var GB=[],KT=[],SLC=false;
function rrC(c,x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)}
function icoC(c,d,x,y,z,col,lw){c.save();c.translate(x,y);c.scale(z/24,z/24);c.strokeStyle=col;c.lineWidth=lw||1.8;c.lineCap="round";c.lineJoin="round";c.stroke(new Path2D(d));c.restore()}
var IC={mus:"M9 18V5l12-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3zM21 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3z",T:"M5 6V4h14v2M12 4v16M9 20h6",cc:"M3 6h18v12H3zM7 11h3M13 11h4M7 14h6",spk:"M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13",mut:"M11 5 6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6",cut:"M6 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12",pl:"M12 5v14M5 12h14",img:"M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M9 9h.01"};
var p2=function(x){x=Math.max(0,Math.floor(x));return("0"+Math.floor(x/60)).slice(-2)+":"+("0"+x%60).slice(-2)};
var TC=null,TC2=null,TCs="";
function tcBuild(){if(TC)return;TC=document.createElement("div");TC.id="tcol";TC.setAttribute("role","toolbar");TC.setAttribute("aria-label","Ferramentas da linha do tempo");
[["mute","Mudo","Silenciar o áudio do clipe",IC.spk],["cut","Cortar","Cortar silêncios com IA",IC.cut],["cover","Capa","Definir a capa neste quadro",IC.img]].forEach(function(d){var b=document.createElement("button");b.type="button";b.className="tcb";b.dataset.k=d[0];b.setAttribute("aria-label",d[2]);b.innerHTML='<svg class="ti" viewBox="0 0 24 24" aria-hidden="true"><path d="'+d[3]+'"/></svg><span>'+d[1]+'</span>';TC.appendChild(b)});
TC.addEventListener("click",function(e){var b=e.target.closest(".tcb");if(!b)return;var k=b.dataset.k;if(k==="cut")ask("Tira os silêncios");else if(k==="cover"){S.cover=t;commit();toast("Capa definida neste quadro.")}else{S.mu=!S.mu;V.muted=!!S.mu;if(GN)GN.gain.value=S.mu?0:1;commit();toast(S.mu?"Áudio do clipe silenciado.":"Áudio do clipe ativado.")}});
(TL.parentNode).insertBefore(TC,TL.nextSibling);TC2=document.createElement("div");TC2.id="tcol2";TC2.className="tcc";TC2.setAttribute("role","toolbar");TC2.setAttribute("aria-label","Faixas de legenda e texto");
[["caps","Legenda","Abrir as legendas",IC.cc],["txt","Texto","Abrir os textos",IC.T]].forEach(function(d){var b=document.createElement("button");b.type="button";b.className="tcb";b.dataset.k=d[0];b.setAttribute("aria-label",d[2]);b.innerHTML='<svg class="ti" viewBox="0 0 24 24" aria-hidden="true"><path d="'+d[3]+'"/></svg><span>'+d[1]+'</span>';TC2.appendChild(b)});TC2.addEventListener("click",function(e){var b=e.target.closest(".tcb");if(!b)return;openTab(b.dataset.k==="caps"?"cp":"tx")});TL.parentNode.insertBefore(TC2,TC.nextSibling)}
function tcSync(){tcBuild();var on=CP&&hasV&&dur>0;if(TC.hidden!==!on){TC.hidden=!on;TC2.hidden=!on}if(!on)return;var par=TC.offsetParent||document.body,a=TL.getBoundingClientRect(),b=par.getBoundingClientRect(),key=Math.round(a.left-b.left)+"|"+Math.round(a.top-b.top)+"|"+Math.round(TK.getBoundingClientRect().top-b.top)+"|"+(S.mu?1:0);if(key===TCs)return;TCs=key;TC.style.left=(a.left-b.left)+"px";TC.style.top=(a.top-b.top+24)+"px";var k2=TK.getBoundingClientRect();TC2.style.left=(k2.left-b.left)+"px";TC2.style.top=(k2.top-b.top+6)+"px";var m=TC.querySelector('[data-k="mute"]');m.setAttribute("aria-pressed",String(!!S.mu));m.querySelector("path").setAttribute("d",S.mu?IC.mut:IC.spk)}
function gbHit(e){var r=TL.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;for(var i=0;i<GB.length;i++){var b=GB[i];if(x>=b.x0&&x<=b.x1&&y>=b.y0&&y<=b.y1){if(b.k==="cut")ask("Tira os silêncios");else if(b.k==="add")$("fi").click();else if(b.k==="cover"){S.cover=t;commit();toast("Capa definida neste quadro.")}else if(b.k==="aud")openTab("cu");else if(b.k==="zi"){PXS=Math.min(320,PXS*1.4);tld()}else if(b.k==="zo"){PXS=Math.max(24,PXS/1.4);tld()}else{S.mu=!S.mu;V.muted=!!S.mu;if(GN)GN.gain.value=S.mu?0:1;commit();toast(S.mu?"Áudio do clipe silenciado.":"Áudio do clipe ativado.")}return true}}return false}
function tldC(){var r=window.devicePixelRatio||1,w=TL.clientWidth,h=TL.clientHeight;if(!w||!h)return;if(TL.width!==Math.round(w*r)||TL.height!==Math.round(h*r)){TL.width=Math.round(w*r);TL.height=Math.round(h*r)}
TX.setTransform(r,0,0,r,0,0);TX.clearRect(0,0,w,h);GB=[];var nw=Date.now();if(nw-CCt>1000){CCt=nw;var cs=getComputedStyle(document.documentElement);["--ac","--ac2","--mu","--tx","--s2","--sf"].forEach(function(q){CCv[q]=cs.getPropertyValue(q).trim()})}
if(!dur)return;var sf=CCv["--sf"]||"#1a1a1a",ac=CCv["--ac"]||"#ffe14a",Et=EP(t),TT=tot(),P=function(x){return w/2+(EP(x)-Et)*PXS},VY=30,VH=64,AY=102,AH=40,cl=P(0);
TX.font="500 12px Geist,Inter,system-ui,sans-serif";TX.textBaseline="middle";TX.textAlign="center";
var s0=Math.max(0,Math.floor(Et-w/2/PXS)-1),s1=Math.min(Math.ceil(TT),Math.ceil(Et+w/2/PXS)+1);
var rst=PXS>=160?1:PXS>=80?2:PXS>=40?5:10;
for(var q=s0;q<=s1;q++){var x=w/2+(q-Et)*PXS;if(q%rst===0){TX.fillStyle="#8c8c88";TX.fillText(p2(q),x,14)}else{TX.fillStyle="#66665f";TX.beginPath();TX.arc(x,14,1.7,0,7);TX.fill()}}
if(PXS>=240){var f0=Math.floor((Et-w/2/PXS)*30),f1=Math.ceil((Et+w/2/PXS)*30);TX.fillStyle="#66665f";for(var f=f0;f<=f1;f++){if(f%30===0)continue;var xf=w/2+(f/30-Et)*PXS,mj=f%5===0;TX.fillRect(xf,mj?22:25,1,mj?6:3)}}
S.segs.forEach(function(g,i){var xa=P(g.a)+1,xb=P(g.b)-1,ww=xb-xa;if(xb<0||xa>w||ww<2)return;TX.save();rrC(TX,xa,VY,ww,VH,8);TX.clip();TX.fillStyle="#262626";TX.fillRect(xa,VY,ww,VH);
if(TH.length){var k0=Math.max(0,Math.floor(-xa/VH)),k1=Math.min(Math.ceil(ww/VH),Math.ceil((w-xa)/VH));for(var k=k0;k<k1;k++){var tm=g.a+(k+.5)*VH/PXS*(g.sp||1),ix=Math.max(0,Math.min(TH.length-1,Math.floor(tm/dur*TH.length)));TX.drawImage(TH[ix],0,10,64,64,xa+k*VH,VY,VH+.5,VH)}}else{SKL(xa,VY,ww,VH)}TX.restore();
if(i===sel){rrC(TX,xa+1,VY+1,ww-2,VH-2,8);TX.strokeStyle="#fff";TX.lineWidth=2.5;TX.stroke();TX.fillStyle="#fff";rrC(TX,xa,VY,14,VH,6);TX.fill();rrC(TX,xb-14,VY,14,VH,6);TX.fill();TX.fillStyle="#222";TX.fillRect(xa+6,VY+VH/2-8,2,16);TX.fillRect(xb-8,VY+VH/2-8,2,16)}});
var ax=P(0)+1,ae=P(dur)-1;/* o áudio acompanha só o que ficou */
var _cm=$("crv");if(_cm&&!_cm.hidden&&typeof CRL!=="undefined"&&CRL&&CRL.length&&!CRd){CRL.forEach(function(c){if(!c.on)return;var x1=P(c.a),x2=P(c.b);if(x2<0||x1>w)return;TX.save();TX.globalAlpha=.55;TX.fillStyle="#0e0e10";TX.fillRect(x1,VY,Math.max(2,x2-x1),VH);TX.fillRect(x1,AY,Math.max(2,x2-x1),AH);TX.globalAlpha=1;TX.strokeStyle="#e07a72";TX.lineWidth=2;TX.beginPath();TX.moveTo(x1,VY);TX.lineTo(x1,AY+AH);TX.moveTo(x2,VY);TX.lineTo(x2,AY+AH);TX.stroke();TX.restore()})}rrC(TX,ax,AY,ae-ax,AH,8);TX.fillStyle="#262626";TX.fill();
if(RMS){var n=RMS.length;TX.save();rrC(TX,ax,AY,ae-ax,AH,8);TX.clip();for(var x2=0;x2<w;x2+=3){var xe=Et+(x2-w/2)/PXS;if(xe<0||xe>=TT)continue;var xt=OP(xe);var v=Math.min(1,RMS[Math.floor(xt/dur*n)]/PK),kk=segAt(xt)>=0,bh=Math.max(2,v*(AH-10));TX.fillStyle=S.mu?"#555":ac;TX.globalAlpha=kk?.8:.25;TX.fillRect(x2,AY+(AH-bh)/2,1.8,bh)}TX.restore();TX.globalAlpha=1}
var ex=P(dur)+10;if(ex<w&&ex+36>GW){rrC(TX,ex,VY+14,36,36,8);TX.fillStyle="#fff";TX.fill();icoC(TX,IC.pl,ex+9,VY+23,18,"#111",2.4);if(ex>=GW)GB.push({x0:ex-4,x1:ex+40,y0:VY+10,y1:VY+54,k:"add"})}
TX.fillStyle=sf;TX.fillRect(0,0,GW,h);TX.fillStyle="rgba(255,255,255,.08)";TX.fillRect(GW-1,0,1,h);
function gbn(y,ic,lab,col,k){icoC(TX,ic,(GW-24)/2,y+3,24,col,1.7);TX.font="500 10px Geist,Inter,system-ui,sans-serif";TX.textAlign="center";TX.fillStyle="#d8d8d4";TX.fillText(lab,GW/2,y+37);GB.push({x0:0,x1:GW,y0:y,y1:y+44,k:k})}
tcSync();
TX.fillStyle="#fff";TX.fillRect(w/2-1,0,2,h);var _ts=Math.max(0,Et),_mm=Math.floor(_ts/60),_ss=(_ts%60).toFixed(1),_tt=_mm+":"+(_ss<10?"0":"")+_ss;TX.font="600 11px Geist,Inter,system-ui,sans-serif";TX.textAlign="center";TX.textBaseline="middle";var _bw=TX.measureText(_tt).width+14;rrC(TX,w/2-_bw/2,3,_bw,18,9);TX.fillStyle="#ffe14a";TX.fill();TX.fillStyle="#1a1500";TX.fillText(_tt,w/2,12.5);
var zb=function(x0,lab,k){rrC(TX,x0,4,30,20,8);TX.fillStyle="#232329";TX.fill();TX.fillStyle="#f4f4f5";TX.font="600 15px Geist,Inter,system-ui,sans-serif";TX.fillText(lab,x0+15,14);GB.push({x0:x0-4,x1:x0+34,y0:0,y1:30,k:k})};zb(w-70,"\u2212","zo");zb(w-36,"+","zi");
tkd()}
function tkdC(){var r=window.devicePixelRatio||1,w=TK.clientWidth,h=TK.clientHeight;if(!w||!h)return;if(TK.width!==Math.round(w*r)||TK.height!==Math.round(h*r)){TK.width=Math.round(w*r);TK.height=Math.round(h*r)}
KX.setTransform(r,0,0,r,0,0);KX.clearRect(0,0,w,h);KB=[];KT=[];if(!dur)return;var Et=EP(t),P=function(x){return w/2+(EP(x)-Et)*PXS},L1=14,L2=59,LH=36,cl=P(0),wd=words(),per=Math.max(1,S.per||3),i;
function blk(a,b,y,c,tc,txt,on,hid){var x0=P(a),bw=Math.max(3,P(b)-x0)-1.5;if(x0+bw<0||x0>w)return;rrC(KX,x0,y,bw,LH,6);KX.globalAlpha=hid?.25:1;KX.fillStyle=c;KX.fill();if(on){KX.strokeStyle="#fff";KX.lineWidth=2;KX.stroke()}KX.save();rrC(KX,x0,y,bw,LH,6);KX.clip();KX.font="600 15px Geist,Inter,sans-serif";KX.textAlign="left";KX.textBaseline="middle";KX.fillStyle=tc;var av=bw-18,s2=String(txt),wq=s2.split(" ");if(bw<48)s2="";else if(KX.measureText(s2).width>av){var f2="";for(var qq=wq.length-1;qq>=1;qq--){var c2=wq.slice(0,qq).join(" ");if(KX.measureText(c2).width<=av){f2=c2;break}}if(!f2&&KX.measureText(wq[0]).width<=av)f2=wq[0];s2=f2}if(TM&&y===L1){(window.__lb=window.__lb||[]).push([String(txt),s2,on?1:0])}if(s2)KX.fillText(s2,x0+9,y+LH/2+1);KX.restore();KX.globalAlpha=1}
function ph(y,txt){var x0=Math.max(cl+1,GW+8);rrC(KX,x0,y,44,LH,8);KX.fillStyle="#262626";KX.fill();icoC(KX,IC.pl,x0+13,y+LH/2-9,18,"#c9c9c6",2);KT.push({x0:x0,x1:x0+44,y0:y,y1:y+LH,k:txt==="Adicionar texto"?"txt":"cap"})}
function gi(y,d){var gx=cl-14-30;if(gx+30<0)return;rrC(KX,gx,y,30,LH,8);KX.fillStyle="#262626";KX.fill();icoC(KX,d,gx+6,y+LH/2-9,18,"#c9c9c6",1.8)}

if(wd.length){var CLs=CL();if(selC>=CLs.length)selC=-1;CLs.forEach(function(c,j){var g=wd.slice(c[0],c[1]);var _on=(selAll||j===selC);blk(g[0].s,g[g.length-1].e,L1,_on?(getComputedStyle(document.documentElement).getPropertyValue("--dk-ac").trim()||"#ffe14a"):"#2a2a31",_on?"#1a1500":"#e8e8ea",g.map(function(o){return o.w}).join(" "),_on,S.hc);if(j===selC&&!selAll){var xa=P(g[0].s),xb=P(g[g.length-1].e)-1.5;KX.fillStyle="#fff";rrC(KX,xa,L1,8,LH,4);KX.fill();rrC(KX,xb-8,L1,8,LH,4);KX.fill()}})}else ph(L1,"Legendas automáticas");
if(S.titles.length){S.titles.forEach(function(T,j){blk(T.s,T.s+(T.d||3),L2,"#e3a73c","#2a1d05",T.text,j===selT,S.ht)})}else ph(L2,"Adicionar texto");
var sfc=CCv["--sf"]||"#1a1a1a";KX.fillStyle=sfc;KX.fillRect(0,0,GW,h);KX.fillStyle="rgba(255,255,255,.08)";KX.fillRect(GW-1,0,1,h);tcSync();
KX.fillStyle="#fff";KX.fillRect(w/2-1,0,2,h)}
$("fab").onclick=function(){openTab("ai")};
$("cx1").onclick=function(){$("tsp").click()};$("cx2").onclick=function(){$("tdl").click();sel=-1};$("cx3").onclick=function(){sel=-1;selT=-1;sync()};$("cx4").onclick=function(){openTab("cp");var b=document.querySelector("#csub [data-u=s]");if(b)b.click()};$("cx5").onclick=function(){openTab("cp");var b=document.querySelector("#csub [data-u=f]");if(b)b.click()};
if(V.requestVideoFrameCallback){var vf=function(n,m){FM=m.mediaTime;FMt=performance.now();V.requestVideoFrameCallback(vf)};V.requestVideoFrameCallback(vf)}
(function(){var pg=$("pg"),pb=$("pgb"),gp=$("gp");function up(){var on=!pg.hidden&&($("gen").disabled||GENm);gp.hidden=!on;if(on)$("gpt").textContent=WCAN?"Cancelando…":"Gerando legendas… "+Math.round(parseFloat(pb.style.width)||0)+"%"}
new MutationObserver(up).observe(pg,{attributes:true,attributeFilter:["hidden"]});new MutationObserver(up).observe(pb,{attributes:true,attributeFilter:["style"]});
$("gpx").onclick=function(){WCAN=true;up();if(GENm){pause();finishGen()}}})();var JV=null,jOn=false,jI=-1;
function JX(){if(JV){try{JV.pause()}catch(e){}}if(jOn){jOn=false;jI=-1;V.muted=!!S.mu}}
function JC(i,c){var J=+S.jc||0;if(!J||GENm||i<0||!playing){if(jOn)JX();return}
var g=S.segs[i],nx=S.segs[i+1];if(!nx||g.hold||Math.abs(nx.a-g.b)<.05){if(jOn)JX();return}
var rem=g.b-c;
if(jOn){if(i!==jI||rem>J+.1)JX();return}
if(rem>.05&&rem<=J){try{if(!GN||!AC||!VG)return;var u=V.currentSrc||V.src;if(!JV){JV=document.createElement("video");JV.playsInline=true;JV.preload="auto";JV.dataset.u="";var js=AC.createMediaElementSource(JV);js.connect(VG)}
if(JV.dataset.u!==u){JV.src=u;JV.dataset.u=u}
JV.currentTime=nx.a;var pr=JV.play();if(pr&&pr.catch)pr.catch(function(){JX()});V.muted=true;jOn=true;jI=i}catch(e){jOn=false}}}
function JE(a){if(jOn&&JV){var x=JV.currentTime;JX();if(x>=a&&x<a+1)return x}return a}
var LATK="cutai.lat",LATM=null,LATneed=false,LAC=null;
try{var _lo=JSON.parse(localStorage.getItem(LATK)||"null");if(_lo&&typeof _lo.ms==="number")LATM=_lo}catch(e){}
function latAC(){if(AC)return AC;if(!LAC){try{LAC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}return LAC}
function AL(){if(LATM&&!LATneed)return Math.min(.6,Math.max(0,LATM.ms/1000));var a=latAC();return Math.min(.6,a?(a.outputLatency||0)+(a.baseLatency||0):0)}
function LAT(){if(exp||!playing)return 0;if(!GN||!AC)return LATM&&!LATneed?AL():0;return Math.min(.5,Math.max(AL(),.08))}
function latExtra(){return LATM&&!LATneed&&playing&&!exp?Math.max(0,AL()-.06):0}
try{navigator.mediaDevices&&navigator.mediaDevices.addEventListener("devicechange",function(){if(LATM&&!LATneed){LATneed=true;toast("A saída de áudio mudou. Se o som atrasar, refaça o ajuste em Mais > Latência do áudio.")}})}catch(e){}
function loop(){if(sel!==CPi){CPi=sel;cpSync()}var _sl=sel>=0;if(_sl!==SLC){SLC=_sl;$("app").classList.toggle("sel",_sl)}if(playing&&S.segs.length){var c=V.currentTime,i=segAt(c);wdTick(c);JC(i,c);xfPrep(i,c);if(i<0){var n=S.segs.filter(function(g){return g.a>c})[0];if(n)V.currentTime=n.a;else endPlay()}else if(cpA(S.segs[i]),c>=S.segs[i].b-(S.segs[i].hold?.08:.03)){if(cpH(i)){}else if(S.segs[i+1]){var _nx=S.segs[i+1];var _sw=_nx.a-S.segs[i].b>.04&&xfSwap(_nx);if(!_sw){if(_nx.a-S.segs[i].b>.04)xfJump(_nx);V.currentTime=JE(_nx.a)}}else endPlay()}}
t=playing&&FM>=0&&performance.now()-FMt<120&&Math.abs(FM-V.currentTime)<.15?FM:(V.currentTime||0);draw();var _n=performance.now();if(!playing||CP||_n-LT>45){LT=_n;tld()}if(hasV){var _s="<b>"+fmt(et(t))+"</b> / "+fmt(tot());if(_s!==TMS){TMS=_s;$("tm").innerHTML=_s}}if(GENm&&!PGLOCK){$("pg").hidden=false;$("pgb").style.width=Math.min(100,et(t)/Math.max(.1,tot())*100)+"%"}if(exp)$("xb").style.width=Math.min(100,et(t)/Math.max(.1,tot())*100)+"%";requestAnimationFrame(loop)}
function endPlay(){pause();if(exp){exp.stop()}if(GENm)finishGen()}
var WL=null,EXPp=false;
async function wlGet(){try{if(navigator.wakeLock)WL=await navigator.wakeLock.request("screen")}catch(e){}if(TM)window.__wl=(window.__wl||0)+1}
function wlRel(){try{WL&&WL.release()}catch(e){}WL=null;if(TM)window.__wlr=(window.__wlr||0)+1}
document.addEventListener("visibilitychange",function(){if(!exp)return;if(document.hidden){try{exp.pause()}catch(e){}pause();EXPp=true}else if(EXPp){EXPp=false;wlGet();try{exp.resume()}catch(e){}play();toast("Exportação retomada.")}});
function xName(){var v=($("xnm")&&$("xnm").value||S.name||"").trim().replace(/[\\/:*?"<>|]+/g,"-").slice(0,60);return v||"cutai-edicao"}
function xDone(b,nm){var u=URL.createObjectURL(b),v=$("xvp");v.src=u;$("xin").textContent=nm+" · "+(b.size/1048576).toFixed(1)+" MB";var f=new File([b],nm,{type:b.type}),can=!!(navigator.canShare&&navigator.canShare({files:[f]}));$("xsh").hidden=!can;
$("xsv").onclick=function(){(window.claude&&claude.use?claude.use("downloads"):Promise.resolve(null)).then(function(d){if(!d){var al=document.createElement("a");al.href=u;al.download=nm;al.click();toast("Vídeo salvo.");vfy(b);return}return d.save({filename:nm,data:b}).then(function(){toast("Vídeo salvo.");vfy(b)})}).catch(function(e){toast(e&&e.code==="declined"?"Download cancelado.":"Não foi possível salvar o vídeo.")})};
$("xsh").onclick=function(){navigator.share({files:[f],title:nm}).catch(function(){})};
$("xcl").onclick=function(){$("xok").close();v.pause();v.removeAttribute("src");setTimeout(function(){try{URL.revokeObjectURL(u)}catch(e){}},1000)};
$("xok").showModal();window.__xlast={nm:nm,size:b.size}}
async function exportV(){if(!hasV)return toast("Adicione um vídeo primeiro.");if(!window.MediaRecorder||!C.captureStream)return toast("Este navegador não exporta vídeo. Use Chrome, Edge ou Safari atualizado.");pause();audio();await window.ensureFonts();EK=RK();C.width=Math.round(W0*EK);C.height=Math.round(H0*EK);var st=C.captureStream(S.fps||30);if(DST&&!S.mu)DST.stream.getAudioTracks().forEach(function(a){st.addTrack(a)});
var mt=["video/mp4;codecs=avc1","video/mp4","video/webm;codecs=vp9,opus","video/webm"].filter(function(m){return MediaRecorder.isTypeSupported(m)})[0]||"",ch=[],rc;try{rc=new MediaRecorder(st,mt?{mimeType:mt,videoBitsPerSecond:BR()}:{videoBitsPerSecond:BR()})}catch(e){restoreC();return toast("Não foi possível iniciar a exportação nesta resolução. Tente uma menor.")}
rc.ondataavailable=function(e){if(e.data.size)ch.push(e.data)};rc.onerror=function(){restoreC();toast("A exportação falhou. Tente uma resolução ou qualidade menor.")};rc.onstop=function(){restoreC();exp=null;wlRel();$("xo").hidden=true;freshVideo();if(GN)GN.gain.value=1;if(rc.cancel)return;var ty=rc.mimeType||"video/webm",b=new Blob(ch,{type:ty}),nm=xName()+".".concat("")+(ty.indexOf("mp4")>-1?"mp4":"webm");xDone(b,nm)};
if(GN)GN.gain.value=0;V.currentTime=S.segs[0].a;await new Promise(function(r){V.onseeked=r;setTimeout(r,600)});exp=rc;rc.start(250);wlGet();$("xo").hidden=false;play()}
/* interface */
function sync(){document.querySelectorAll("[data-s]").forEach(function(b){b.setAttribute("aria-pressed",String(S[b.dataset.s]===b.dataset.v))});
document.querySelectorAll("[data-k]").forEach(function(e){var k=e.dataset.k;if(e.type==="checkbox")e.checked=!!S[k];else if(e!==document.activeElement){e.value=S[k]}var o=e.nextElementSibling;if(o&&o.tagName==="OUTPUT")o.textContent=e.value});
document.querySelectorAll("[data-c]").forEach(function(b){b.setAttribute("aria-pressed",String(S[b.dataset.c]===b.dataset.v))});V.playbackRate=+S.spd||1;var pe9=document.querySelector("[data-k=per]"),pr9=pe9&&pe9.closest(".r");if(pr9)pr9.hidden=!!(S.dyn&&S.dys&&DYS[S.dys]);$("un").disabled=hi<1;$("re").disabled=hi>=H.length-1;$("pp").innerHTML='<svg class="i"><use href="#i-'+(playing?"pause":"play")+'"/></svg>';
$("tsel").setAttribute("aria-pressed",String(tool==="sel"));$("trz").setAttribute("aria-pressed",String(tool==="raz"));
$("s1").textContent=hasV?fmt(dur):"–";$("s2").textContent=hasV?fmt(tot()):"–";$("s3").textContent=hasV?f1(Math.max(0,dur-tot()))+" s":"–";
var l=$("tll");l.innerHTML="";if(!S.titles.length){l.innerHTML='<div class="tli"><span style="color:var(--mu)">Nenhum título ainda.</span></div>'}S.titles.forEach(function(T,i){var d=document.createElement("div");d.className="tli";d.innerHTML="<span></span><button class=\"ib\" aria-label=\"Remover título\"><svg class=\"i\"><use href=\"#i-x\"/></svg></button>";d.firstChild.textContent=fmt(T.s)+"  "+T.text;d.firstChild.style.cursor="pointer";if(i===selT)d.style.background="rgba(129,86,161,.2)";d.firstChild.onclick=function(){selT=i;sync()};d.lastChild.onclick=function(){S.titles.splice(i,1);selT=-1;commit()};l.appendChild(d)});var TT=S.titles[selT];$("te").hidden=!TT;if(TT)document.querySelectorAll("[data-tk]").forEach(function(e){e.value=TT[e.dataset.tk]||({sz:34,d:3,y:.3})[e.dataset.tk]})}
document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("#mai"))setTab("ai")});
function setTab(n){tab=n;window.CutAIEd={tab:function(){return tab},set:function(x){setTab(x)},open:function(x){openTab(x)}};setTimeout(function(){window.CutAIRt&&window.CutAIRt()},0);$("pn").dataset.t=n;document.querySelectorAll("#nv button").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.tab===n||(n==="ai"&&b.dataset.tab==="pj")))});document.querySelectorAll(".pa").forEach(function(p){p.classList.toggle("on",p.dataset.p===n)});var _b=document.querySelector('#nv [data-tab="'+n+'"]');$("sht").textContent=_b?_b.textContent:"";if(n==="an")setTimeout(function(){sync()},0)}
function addT(tx){tx=tx.trim().slice(0,40);if(!tx)return false;S.titles.push({text:tx,s:Math.max(0,t)});selT=S.titles.length-1;return true}
function msg(x,w){var d=document.createElement("div");d.className="b "+w;d.textContent=x;$("cm").appendChild(d);$("cm").scrollTop=1e5;return d}
function ask(q,qq){if(!qq)msg(q,"u");var n=q.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,""),done=[],snap=JSON.stringify(S);
if(/desfaz|desfazer/.test(n)){go(-1);return msg("Desfeito.","a")}
if(!hasV&&/silenc|pausa|melhor|divid|corta aqui|restaur/.test(n))return msg("Adicione um vídeo primeiro. Toque em “Escolher vídeo”.","a");
if(hasV&&!RMS&&/silenc|pausa|corte limpo|erro|melhor/.test(n)&&!/restaur/.test(n)){PQ=q;msg("Preciso ouvir o vídeo antes. Analisando a fala agora…","a");live();return}
if(/silenc|pausa|corte limpo|erro/.test(n)){var r=smartCut();if(r<0)r=trim();done.push(r<0?"Não consegui cortar: o áudio não foi analisado.":"Removi silêncios e erros: "+f1(Math.max(0,r))+" s a menos.")}
if(/melhor/.test(n)){var m=n.match(/(\d+)/),b=best(m?+m[1]:60);done.push(b<0?"Não consegui achar os melhores momentos: o áudio não foi analisado.":b===0?"O vídeo já é mais curto que isso.":"Deixei só os melhores "+f1(b)+" s.")}
if(/restaur|original|volta/.test(n)){restore();done.push("Vídeo completo restaurado.")}
if(/divid|corta aqui/.test(n)){var i=segAt(t);if(i>=0&&t-S.segs[i].a>.1&&S.segs[i].b-t>.1){S.segs.splice(i,1,{a:S.segs[i].a,b:t},{a:t,b:S.segs[i].b});done.push("Dividi no cursor.")}}
if(/dinamic/.test(n)){S.dyn=!/tira|sem|desativ|remov/.test(n);if(S.dyn)S.tpl="";done.push("Legenda dinâmica "+(S.dyn?"ligada":"desligada")+".")}var cs={contorno:"outline",basico:"outline",marcador:"marker",karaoke:"karaoke",empilhad:"stack"};Object.keys(cs).forEach(function(k){if(n.indexOf(k)>-1){S.cap=cs[k];done.push("Legenda: "+k+".")}});
var an={vidro:"glass",neon:"neon",pop:"pop",jornal:"news"};Object.keys(an).forEach(function(k){if(n.indexOf(k)>-1){S.an=an[k];done.push("Identidade: "+k+".")}});
if(/sem animac/.test(n)){S.an="none";done.push("Animação removida.")}
if(/zoom/.test(n)){S.zoom=!/tira|sem|desativ|remov/.test(n);done.push("Zoom automático "+(S.zoom?"ligado":"desligado")+".")}
if(/maiuscul/.test(n)){S.up=!/sem|minuscul/.test(n);done.push("Maiúsculas "+(S.up?"ligadas":"desligadas")+".")}
if(/modelo/.test(n)){var tm=TP.filter(function(T){return n.indexOf(T.n.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,""))>-1})[0];if(tm){S.tpl=tm.id;S.per=tm.per||3;tfonts();done.push("Modelo "+tm.n+" aplicado.")}}
if(/legenda|posic/.test(n)){if(/topo|alto/.test(n)){S.pos="top";done.push("Legenda no alto.")}else if(/centro|meio/.test(n)){S.pos="center";done.push("Legenda no centro.")}else if(/base|baixo/.test(n)){S.pos="bottom";done.push("Legenda na base.")}}
var tm=q.match(/(?:t[ií]tulo|texto)\s*[:\-]\s*(.+)$/i);if(tm&&addT(tm[1]))done.push("Título adicionado em "+fmt(t)+".");
if(!done.length){aiAsk(q);return}

wc=null;commit();msg(done.join("\n")+(!words().length&&/karaok|neon|legenda|marcador|vidro|jornal|pop/.test(n)?"\nAinda não há texto: toque em “Gerar legenda” na aba Legendas.":""),"a");flash()}
/* IA real (Claude) */
var PROMPT=`Você é a IA de edição do CutAI, editor de vídeo vertical. Responda em português do Brasil, só JSON: {"reply":"até 3 frases","ops":[...]}. Ops permitidos: {"op":"trim"}, {"op":"best","seconds":15-120}, {"op":"restore"}, {"op":"split"}, {"op":"cap","value":"outline|marker|karaoke|stack"}, {"op":"an","value":"none|glass|neon|pop|news"}, {"op":"pos","value":"top|center|bottom"}, {"op":"per","value":1-4}, {"op":"size","value":28-70}, {"op":"up","value":true|false}, {"op":"zoom","value":true|false}, {"op":"dyn","value":true|false}, {"op":"speed","value":"0.5|1|1.5|2"}, {"op":"title","text":"até 40 caracteres"}, {"op":"tpl","value":"${TP.map(function(T){return T.id}).join("|")}|none"}, {"op":"script","text":"roteiro da legenda"}. Você não ouve o vídeo: só use o roteiro que o usuário colou ou ditou. Nunca diga que fez algo que não esteja em ops. Se faltar informação, pergunte em reply e deixe ops vazio.`;
function applyOp(o){var v=o.value;switch(o.op){
case"trim":{if(!RMS)return"Preciso analisar o áudio antes: use Analisar áudio, na aba Cortes.";var r=trim();return"Pausas removidas: "+f1(Math.max(0,r))+" s a menos."}
case"best":{var b=best(+o.seconds||60);return b<0?"Preciso analisar o áudio antes.":b===0?"O vídeo já é mais curto que isso.":"Deixei só os melhores "+f1(b)+" s."}
case"restore":restore();return"Vídeo completo restaurado.";
case"split":{var i=segAt(t);if(i<0||t-S.segs[i].a<.1||S.segs[i].b-t<.1)return null;S.segs.splice(i,1,{a:S.segs[i].a,b:t},{a:t,b:S.segs[i].b});return"Dividi no cursor."}
case"dyn":S.dyn=!!v;if(S.dyn)S.tpl="";return"Legenda dinâmica "+(S.dyn?"ligada":"desligada")+".";case"cap":S.dyn=false;if(["outline","marker","karaoke","stack"].indexOf(v)>-1){S.cap=v;return"Estilo da legenda aplicado."}return null;
case"an":if(["none","glass","neon","pop","news"].indexOf(v)>-1){S.an=v;return"Identidade aplicada."}return null;
case"tpl":if(v==="none"||v===""){S.tpl="";return"Modelo removido."}if(TPI[v]){S.tpl=v;S.per=TPI[v].per||3;tfonts();return"Modelo "+TPI[v].n+" aplicado."}return null;
case"pos":if(["top","center","bottom"].indexOf(v)>-1){S.pos=v;return"Posição da legenda ajustada."}return null;
case"per":if(v>=1&&v<=4){S.per=Math.round(v);return"Palavras por tela: "+S.per+"."}return null;
case"size":if(v>=28&&v<=70){S.size=Math.round(v);return"Tamanho da legenda: "+S.size+"."}return null;
case"up":S.up=!!v;return"Maiúsculas "+(S.up?"ligadas":"desligadas")+".";
case"zoom":S.zoom=!!v;return"Zoom "+(S.zoom?"ligado":"desligado")+".";
case"speed":if(["0.5","1","1.5","2"].indexOf(String(v))>-1){S.spd=String(v);return"Velocidade "+S.spd+"x."}return null;
case"title":if(typeof o.text==="string"&&addT(o.text))return"Título adicionado em "+fmt(t)+".";return null;
case"script":if(typeof o.text==="string"&&o.text.trim()){S.script=o.text.trim().slice(0,3000);wc=null;return"Roteiro da legenda atualizado."}return null}
return null}
async function aiAsk(q){var sm=null;try{sm=window.claude&&await claude.use("sample")}catch(e){}
if(!sm)return msg("Ainda não entendi esse pedido. Posso tirar silêncios, deixar só os melhores N segundos, dividir no cursor, trocar estilo e identidade da legenda, ligar o zoom e adicionar “título: texto”.","a");
var th=document.createElement("div");th.className="b a";th.textContent="Pensando…";$("cm").appendChild(th);$("cm").scrollTop=1e5;
try{var ctx={duracaoOriginal:dur,duracaoFinal:tot(),trechos:S.segs.length,audioAnalisado:!!RMS,cursor:t,legenda:{estilo:S.cap,identidade:S.an,posicao:S.pos,palavrasPorTela:S.per,tamanho:S.size,maiusculas:S.up},zoom:S.zoom,velocidade:S.spd,roteiro:S.script.slice(0,1500),titulos:S.titles},o=await sm.json([{role:"user",content:PROMPT+"\nESTADO: "+JSON.stringify(ctx)+"\nPEDIDO: "+q}],{cache:false,modelTier:"quick"}),ns=[];o=o||{};
(Array.isArray(o.ops)?o.ops:[]).slice(0,8).forEach(function(p){var n=applyOp(p||{});if(n)ns.push(n)});if(ns.length){wc=null;commit();flash()}
th.remove();msg(((typeof o.reply==="string"?o.reply:"")+(ns.length?"\n"+ns.join("\n"):"")).trim()||"Pronto.","a")}
catch(e){th.remove();msg(e&&e.code==="not_granted"?"Permita o uso da IA para eu entender pedidos livres.":"A IA não respondeu agora. Tente de novo ou use um comando direto, como “tira os silêncios”.","a")}}
/* ditado por voz */
var DC=null;if(window.claude&&claude.use)claude.use("dictation").then(function(d){if(!d)return;DC=d;$("mic").hidden=false;d.onFinal(function(x){if(GENm){chunk(x.text);return}var q=$("aq");q.value=(q.value+" "+x.text).trim()});d.onState(function(s){$("mic").setAttribute("aria-pressed",String(s.state==="listening"))})}).catch(function(){});
$("mic").onclick=function(){if(!DC)return;if($("mic").getAttribute("aria-pressed")==="true")DC.stop();else DC.start().catch(function(){toast("Não consegui abrir o microfone.")})};

var TH=[],RS=null,selT=-1,ed=null,ti=0,TS=[["Escolha seu vídeo","Toque em Escolher vídeo. A edição acontece no seu aparelho."],["Peça no chat ou use as abas","Abra IA, Cortes, Legendas, Animações ou Títulos. O painel sobe e o vídeo continua visível."],["Exporte quando terminar","Toque em Exportar. O vídeo é gravado com legendas e títulos."]];
function thumbs(){TH=[];SKT0=0;var v=document.createElement("video"),N=Math.min(40,Math.max(14,Math.ceil(dur/1.5))),i=0,fb=function(){if(!hasV||TH.length>=N&&TH.every(Boolean))return;try{var k=document.createElement("canvas");k.width=64;k.height=84;var q=k.getContext("2d"),sx=Math.max(64/C.width,84/C.height);q.drawImage(C,(64-C.width*sx)/2,(84-C.height*sx)/2,C.width*sx,C.height*sx);var last=null,j;for(j=0;j<N;j++){if(TH[j])last=TH[j];else TH[j]=last||k}for(j=N-1;j>=0;j--)if(!TH[j])TH[j]=k;TH.fromFallback=true}catch(e){}};setTimeout(fb,8000);v.muted=true;v.playsInline=true;v.setAttribute("playsinline","");v.preload="auto";v.src=V.src;
var nx=function(){if(i>=N||!hasV)return;v.currentTime=Math.min(dur-.05,(i+.5)*dur/N)};
v.onseeked=function(){var c=document.createElement("canvas");c.width=64;c.height=84;var q=c.getContext("2d"),s=Math.max(64/v.videoWidth,84/v.videoHeight);q.drawImage(v,(64-v.videoWidth*s)/2,(84-v.videoHeight*s)/2,v.videoWidth*s,v.videoHeight*s);TH[i]=c;i++;nx()};v.onloadeddata=nx}
function idb(m,v){return new Promise(function(res){try{var r=indexedDB.open("cutai",1);r.onupgradeneeded=function(){r.result.createObjectStore("f")};r.onsuccess=function(){var d=r.result,tx=d.transaction("f",m==="g"?"readonly":"readwrite"),s=tx.objectStore("f"),q=m==="g"?s.get("v"):s.put(v,"v");q.onsuccess=function(){res(q.result)};q.onerror=tx.onabort=tx.onerror=function(){res(null)}};r.onerror=function(){res(null)}}catch(e){res(null)}})}
try{if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost"))navigator.serviceWorker.register("sw.js").catch(function(){})}catch(e){}
window.addEventListener("offline",function(){toast("Sem internet. Dá para editar; só a legenda automática precisa de conexão.")});window.addEventListener("online",function(){toast("De volta à internet.")});
var CRASH=false;try{CRASH=localStorage.getItem("cutai.sessao")==="1";localStorage.setItem("cutai.sessao","1");window.addEventListener("pagehide",function(){try{localStorage.removeItem("cutai.sessao")}catch(e){}})}catch(e){}
try{var sv=JSON.parse(localStorage.getItem("cutai5")||"null");if(sv&&sv.segs&&sv.segs.length)idb("g").then(function(b){if(b){$("rsm").hidden=false;if(CRASH){$("rsm").textContent="Recuperamos seu projeto. Continuar";toast("Recuperamos seu projeto da última sessão.")}$("rsm").onclick=function(ev){ev.stopPropagation();RS=sv;$("fi").onchange({target:{files:[b],value:""}})}}})}catch(e){}
function flash(){TL.classList.remove("fl");void TL.offsetWidth;TL.classList.add("fl");setTimeout(function(){var b=$("cm").lastChild;if(b&&b.classList.contains("a")&&!b.querySelector("button")){var u=document.createElement("button");u.type="button";u.className="ud";u.textContent="Desfazer";u.onclick=function(){go(-1);u.remove();toast("Desfeito.")};b.appendChild(u)}},0)}
function tour(){var o=$("tour");if(ti>=TS.length){o.hidden=true;try{localStorage.setItem("cutai_t","1")}catch(e){}return}o.hidden=false;o.querySelector("b").textContent=TS[ti][0];o.querySelector("span").textContent=TS[ti][1];$("tn").textContent=ti===TS.length-1?"Começar":"Próximo"}
$("tn").onclick=function(){ti++;tour()};$("tks").onclick=function(){ti=9;tour()};try{}catch(e){}
document.querySelectorAll("[data-tk]").forEach(function(e){e.addEventListener("input",function(){var T=S.titles[selT];if(T)T[e.dataset.tk]=+e.value});e.addEventListener("change",commit)});
document.querySelectorAll("[data-tc]").forEach(function(b){b.onclick=function(){var T=S.titles[selT];if(T){T.col=b.dataset.tc;commit()}}});
document.querySelectorAll("[data-c]").forEach(function(b){b.onclick=function(){S[b.dataset.c]=b.dataset.v;commit()}});
/* editor de legenda */
var FW={Anton:400,"Bebas Neue":400,Bangers:400,"Permanent Marker":400,"DM Serif Display":400,Lobster:400,Pacifico:400};
function ld(){[S.font,S.f2].forEach(function(f){if(f)document.fonts.load((FW[f]||800)+' 40px "'+f+'"').then(function(){wc=null})})}
document.querySelectorAll("select[data-k]").forEach(function(e){e.addEventListener("change",ld)});
function cols(){document.querySelectorAll("[data-cx]").forEach(function(i){var h=document.querySelector('[data-hx="'+i.dataset.cx+'"]'),v=S[i.dataset.cx]||"#000000";if(/^#[0-9a-f]{6}$/i.test(v))i.value=v;if(h!==document.activeElement)h.value=v})}
document.querySelectorAll("[data-cx]").forEach(function(i){i.addEventListener("input",function(){S[i.dataset.cx]=i.value;cols()});i.addEventListener("change",commit)});
document.querySelectorAll("[data-hx]").forEach(function(h){h.addEventListener("input",function(){var v=h.value.trim();if(v[0]!=="#")v="#"+v;if(/^#[0-9a-f]{6}$/i.test(v)){S[h.dataset.hx]=v;commit();cols()}})});
document.querySelectorAll('[data-s="pos"]').forEach(function(b){b.addEventListener("click",function(){S.cy={top:24,center:50,bottom:70}[b.dataset.v];S.cx=50;commit()})});
var _sy=sync;sync=function(){_sy();cols();ld()};sync();
/* legenda automática */
var GENm=false,gtw=[],glast=0;
function chunk(tx){var r=tx.trim().split(/\s+/).filter(Boolean);if(!r.length)return;var a=glast,b=Math.max(a+.3*r.length,V.currentTime-.4),wt=r.map(function(w){return w.length+2}),sm=wt.reduce(function(p,q){return p+q},0),c=a;r.forEach(function(w,i){var d=(b-a)*wt[i]/sm;gtw.push({w:w.replace(/[.,;:!?…]+$/,""),s:c,e:c+d});c+=d});glast=b}
function finishGen(){if(!GENm)return;GENm=false;$("pg").hidden=true;$("gen").textContent="Gerar legenda com IA";var done=function(){var gm=$("gm");if(gtw.length){S.tw=gtw;S.script=gtw.map(function(x){return x.w}).join(" ");S.twS=S.script;wc=null;commit();gm.textContent="Legenda pronta: "+gtw.length+" palavras. Revise o texto abaixo se precisar.";toast("Legenda gerada.")}else{gm.textContent="Não captei fala. Aumente o volume, tire o fone e tente de novo, ou cole o roteiro.";toast("Nenhuma fala captada.")}};DC.stop().then(done,done)}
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
function fin(err){clearInterval(tk);V.removeEventListener("ended",fin);sp.onaudioprocess=null;try{SN.disconnect(sp)}catch(e){}try{sp.disconnect()}catch(e){}GN.gain.value=g0;V.pause();V.currentTime=pt;if(err&&err.name)return rej(err);var n=0;bufs.forEach(function(b){n+=b.d.length});if(!n)return rej(new Error("nenhum áudio captado"));var al=null;try{al=alignCap(bufs,c.sampleRate)}catch(e9){al=null}var ab=c.createBuffer(1,al?al.length:n,c.sampleRate),ch=ab.getChannelData(0),o=0;if(al)ch.set(al);else bufs.forEach(function(b){ch.set(b.d,o);o+=b.d.length});res(ab)}
V.addEventListener("ended",fin);V.currentTime=0;V.playbackRate=1;var pr=V.play();if(pr&&pr.catch)pr.catch(fin)})}
function freshVideo(){if(!GN||exp||!hasV)return;var old=V,ct=old.currentTime||0,u=old.currentSrc||old.src,nv=document.createElement("video");
nv.id="v";nv.setAttribute("playsinline","");nv.playsInline=true;nv.preload="auto";
try{old.pause();old.removeAttribute("src");old.load()}catch(e){}
try{if(MG)MG.disconnect()}catch(e){}
old.parentNode.replaceChild(nv,old);V=nv;SN=null;VG=null;GN=null;DST=null;MG=null;if(VB){try{VB.pause();VB.removeAttribute("src");VB.load()}catch(e){}}VB=null;VBk="";VBt=-1;VBon=false;XFs=false;
nv.onerror=function(){toast("Não consegui abrir este vídeo.")};
nv.addEventListener("loadedmetadata",function(){try{nv.currentTime=Math.min(ct,(nv.duration||ct))}catch(e){}t=ct},{once:true});
nv.src=u;if(nv.requestVideoFrameCallback&&typeof vf==="function")nv.requestVideoFrameCallback(vf)}
var PGLOCK=false,GPV=0,GPI=0;function gpSet(p){GPV=Math.max(GPV,Math.min(100,p));$("pgb").style.width=GPV+"%"}
function TE(st,j){var e=new Error("http "+st);e.st=st;e.det=j&&(j.error||j.detalhe)||"";return e}
function TM2(e){if(!e)return"Não consegui gerar a legenda. Toque em Tentar de novo.";if(e.name==="NotAllowedError")return"O iPhone pediu um toque no ▶ do vídeo. Toque nele e tente de novo.";if(e.message==="cancelado")return"Geração cancelada.";
if(e.st===401||e.st===403||e.det==="sem_chave")return"A transcrição automática está indisponível agora. O app está sem a chave do serviço; avise quem cuida do app. Você ainda pode escrever a legenda à mão.";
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
gpSet(94);all=snapW(all.filter(function(x){return x.w}),pcm,SR);
if(!all.length){gm.textContent="Não achei fala clara neste vídeo."}else{S.tw=all;S.script=all.map(function(x){return x.w}).join(" ");S.twS=S.script;wc=null;commit();gm.textContent="Legenda pronta: "+all.length+" palavras. Toque numa fala para corrigir.";toast("Legenda gerada.")}}
catch(e){try{console.warn("[cutai] transcrição:",e&&e.message||e,e&&e.det||"")}catch(x){}gm.textContent=TM2(e);toast("A legenda não foi gerada.");$("gre").hidden=false}
clearInterval(GPI);gpSet(100);PGLOCK=false;freshVideo();b.disabled=false;$("pg").hidden=true}
$("gen").onclick=function(){var gm=$("gm");if(!hasV)return toast("Adicione um vídeo primeiro.");if(!GENm&&!WB){whisper();return}
if(GENm){pause();finishGen();return}
if(!DC){if(S.script.trim()){S.tw=null;wc=null;commit();gm.textContent="Legenda gerada do seu roteiro, encaixada nos trechos de fala.";toast("Legenda gerada.")}else{gm.textContent="Sem ditado por microfone aqui. Abra o CutAI fora do Claude para a transcrição automática."}return}
GENm=true;gtw=[];glast=S.segs[0].a;this.textContent="Parar e salvar legenda";gm.textContent="Aguardando o microfone…";
DC.start({language:"pt-BR"}).then(function(){gm.textContent="Ouvindo o vídeo… volume alto, sem fone.";pause();V.currentTime=S.segs[0].a;play()}).catch(function(e){GENm=false;$("gen").textContent="Gerar legenda com IA";gm.textContent=e&&e.code==="not_granted"?"Permita o microfone para transcrever.":"Não consegui iniciar a transcrição."})};
document.querySelectorAll("[data-cc]").forEach(function(i){i.onchange=function(){S[i.dataset.cc]=i.value;commit()}});
var dT=null,mv=false,dC=false,tapSel=false;
$("sw").addEventListener("click",function(e){if(mv){e.stopImmediatePropagation();mv=false;tapSel=false;return}if(tapSel){tapSel=false;e.stopImmediatePropagation();if(playing)pause()}},true);
$("sw").addEventListener("pointerdown",function(e){var r=C.getBoundingClientRect(),y=(e.clientY-r.top)/r.height;dT=null;mv=false;S.titles.forEach(function(T,i){if(t>=T.s&&t<T.s+(T.d||3)&&Math.abs(y-(T.y||.3))<.07)dT=i});dC=false;var _hb=dT===null&&window.__cutaiBB?window.__cutaiBB():null;if(dT===null&&_hb){var rr=$("sw").getBoundingClientRect(),kk=rr.width/W0,B=_hb,an=-(S.rot||0)*Math.PI/180,dx=(e.clientX-rr.left)/kk-B.cx,dy=(e.clientY-rr.top)/kk-B.cy,qx=B.cx+dx*Math.cos(an)-dy*Math.sin(an),qy=B.cy+dx*Math.sin(an)+dy*Math.cos(an),mg=14/kk;if(qx>=B.x0-mg&&qx<=B.x1+mg&&qy>=B.y0-mg&&qy<=B.y1+mg)dC=true}if(dT!==null||dC){if(dT!==null){selT=dT;sync()}$("sw").setPointerCapture(e.pointerId)}});
$("sw").addEventListener("pointermove",function(e){if(dT===null&&!dC)return;mv=true;var r=C.getBoundingClientRect();if(dC)return;var T=S.titles[dT];T.y=Math.min(.95,Math.max(.05,(e.clientY-r.top)/r.height));T.x=Math.min(.9,Math.max(.1,(e.clientX-r.left)/r.width))});
$("sw").addEventListener("pointerup",function(e){if(e.target.closest&&e.target.closest("#sbx,#sbm"))return;if((dT!==null||dC)&&mv)commit();if(dC&&!mv){var jj=clipAt(t);tapSel=true;if(jj>=0)cSel(jj);else editNow()}else if(!dC&&dT===null&&!mv&&selC>=0)cSel(-1);dT=null;dC=false});
/* 19 estilos + editor de falas */
var PS=[["Karaokê","karaoke","Montserrat","#ffffff","#FFD84D","#000000",20,0,1,3,"none"],["Palavra destacada","marker","Poppins","#ffffff","#ffd84d","#000000",0,0,0,3,"none"],["Contorno","outline","Anton","#ffffff","#ffffff","#000000",26,0,1,3,"none"],["Marcador","marker","Inter","#111111","#FFE14D","#000000",0,0,0,3,"none"],["Empilhada","stack","Bebas Neue","#ffffff","#FF4D8D","#000000",18,0,1,3,"none"],["Minimalista","plain","Inter","#ffffff","#ffffff","#000000",0,30,0,5,"none"],["Cinematográfica","plain","DM Serif Display","#f2f2f0","#ffd84d","#000000",0,40,0,6,"none"],["Neon","outline","Sora","#ffffff","#59e0ff","#000000",0,0,0,3,"neon"],["Glass","outline","Poppins","#ffffff","#ffd84d","#000000",0,0,0,4,"glass"],["Pop","karaoke","Bangers","#ffffff","#FFD84D","#000000",24,0,1,3,"pop"],["Jornal","outline","Georgia","#111111","#111111","#000000",0,0,0,4,"news"],["Editorial","accent","Playfair Display","#ffffff","#ffd84d","#000000",0,20,0,3,"none"],["Impacto","outline","Archivo Black","#ffffff","#ffffff","#000000",28,0,1,2,"none"],["Dinâmica","karaoke","Rubik","#ffffff","#2EE6A6","#000000",20,0,1,2,"pop"],["Palavra por palavra","outline","Montserrat","#ffffff","#ffffff","#000000",22,0,1,1,"pop"],["Duas linhas","stack","Poppins","#ffffff","#ffd84d","#000000",16,20,0,4,"none"],["Caixa colorida","box","Poppins","#ffffff","#E5231B","#000000",0,0,0,3,"none"],["Destaque alternado","accent","Montserrat","#ffffff","#FF5C8A","#000000",20,0,1,3,"none"],["Creator","karaoke","Bowlby One","#ffffff","#FFE14D","#000000",22,0,1,2,"pop"]];
function gal(){$("gal").innerHTML=PS.map(function(p,i){var f="font-family:'"+p[2]+"',sans-serif;font-size:15px;line-height:1.1;color:"+p[3]+";text-transform:"+(p[8]?"uppercase":"none")+";"+(p[6]?"-webkit-text-stroke:"+p[6]/9+"px "+p[5]+";paint-order:stroke fill;":"")+(p[7]?"text-shadow:0 2px "+p[7]/4+"px rgba(0,0,0,.7);":""),w='<span style="color:'+p[4]+'">texto</span>',h;
if(p[10]==="neon")f+="text-shadow:0 0 6px "+p[4]+",0 0 14px "+p[4]+";";
if(p[10]==="glass")f+="background:rgba(255,255,255,.2);border:1px solid rgba(255,255,255,.4);border-radius:10px;padding:5px 9px;";
if(p[10]==="news")f+="background:#f4eedb;border:2px solid #111;padding:4px 8px;font-family:Georgia,serif;";
h=p[1]==="marker"?'<span style="background:'+p[4]+';padding:0 5px;border-radius:4px">seu texto</span>':p[1]==="box"?'<span style="background:'+p[4]+';padding:3px 7px;border-radius:4px">seu texto</span>':p[1]==="stack"?"seu<br>"+w:p[1]==="accent"?'de <span style="color:'+p[4]+';font-style:italic;text-transform:none;font-size:19px">texto</span>':p[1]==="karaoke"?"seu "+w:"seu texto";
return '<button data-p="'+i+'" aria-pressed="'+(S.pid===i&&!S.tpl)+'"><i style="'+f+'">'+h+'</i><small>'+p[0]+'</small></button>'}).join("")}
$("gal").addEventListener("click",function(e){var b=e.target.closest("[data-p]");if(!b)return;var i=+b.dataset.p,p=PS[i];S.cap=p[1];S.font=p[2];S.tc=p[3];S.ac=p[4];S.fontSet=S.tcSet=S.acSet=S.swSet=S.shSet=true;S.sk=p[5];S.sw=p[6];S.sh=p[7];S.up=!!p[8];S.per=p[9];S.an=p[10];S.pid=i;S.tpl="";S.dyn=false;commit();ld()});
function fmt(x){var m=Math.floor(x/60),q=Math.floor(x%60);return m+":"+(q<10?"0":"")+q}
function esc(x){return String(x).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;")}
var gsg="";
function gl(){if(GL2)return GL2();var sg=(S.per||3)+"|"+S.script+"|"+(S.tw?S.tw.length:0);if(sg===gsg)return;gsg=sg;var el=$("gl");if(!S.tw||!S.tw.length){el.innerHTML='<p class="hint" style="display:block;padding:12px;margin:0">As falas aparecem aqui depois de gerar a legenda.</p>';return}
var W=words(),per=Math.max(1,S.per||3),h="";for(var i=0;i<W.length&&i<900;i+=per){var g=W.slice(i,i+per);h+='<div class="r gr"><span class="tc">'+fmt(g[0].s)+'</span><input type="text" value="'+esc(g.map(function(x){return S.hw&&S.hw[hk(x.s)]?"*"+x.w+"*":x.w}).join(" "))+'" data-g="'+i+'" aria-label="Fala em '+fmt(g[0].s)+'"></div>'}el.innerHTML=h}
$("gl").addEventListener("change",function(e){return;var i=+e.target.dataset.g;if(isNaN(i))return;var W=words().map(function(x){return{w:x.w,s:x.s,e:x.e}}),per=Math.max(1,S.per||3),n=Math.min(per,W.length-i),nw=e.target.value.trim().split(/\s+/).filter(Boolean),s0=W[i].s,e0=W[i+n-1].e,L=nw.reduce(function(a,x){return a+x.length+1},0),c=s0,rep=(S.hw=S.hw||{},W.slice(i,i+n).forEach(function(q){delete S.hw[hk(q.s)]}),nw.map(function(x){var mk=x.indexOf("*")>-1,w2=x.replace(/\*/g,"")||"·",d=(e0-s0)*(w2.length+1)/L,o={w:w2,s:c,e:c+d};if(mk)S.hw[hk(c)]=1;c+=d;return o}));W.splice.apply(W,[i,n].concat(rep));S.tw=W;S.script=W.map(function(x){return x.w}).join(" ");S.twS=S.script;wc=null;commit();gsg="";gl()});
function editNow(){mv=true;pause();document.querySelector("[data-tab=cp]").click();var W=words(),per=Math.max(1,S.per||3),k=0;for(var i=0;i<W.length;i++)if(W[i].s<=t)k=i;var el=document.querySelector('[data-g="'+Math.floor(k/per)*per+'"]');if(el){el.scrollIntoView({block:"center"});el.focus()}}
var _s2=sync;sync=function(){_s2();gal();gl()};sync();
/* galeria dos modelos do vídeo */
var tsg="",tfr=0;
function tfonts(){var f=["300 20px Poppins","400 20px Poppins","500 20px Poppins","600 20px Poppins","700 20px Poppins","800 20px Poppins","italic 700 20px Poppins","italic 800 20px Poppins",'400 20px "Playfair Display"','italic 400 20px "Playfair Display"','italic 500 20px "Playfair Display"','400 20px "Kaushan Script"'];
Promise.all(f.map(function(x){return document.fonts.load(x).catch(function(){})})).then(function(){tfr++;tgal()})}
function tgal(){var el=$("tgl");if(!el)return;var sg=(S.tpl||"")+"|"+tfr;if(sg===tsg)return;tsg=sg;
if(!el.children.length)el.innerHTML=TP.map(function(T){return'<button type="button" data-t="'+T.id+'" aria-label="Modelo '+T.n+'"><canvas width="360" height="200"></canvas><small>'+T.n+'</small></button>'}).join("");
Array.prototype.forEach.call(el.children,function(b,i){var T=TP[i],c=b.firstChild.getContext("2d");c.clearRect(0,0,360,200);c.fillStyle="#0b0b0e";c.fillRect(0,0,360,200);
tplRender(c,T,(T.sm||["sua","legenda","aqui"]).map(function(w){return{w:w}}),9,9,360,200,{cx:180,cy:98,B:36,dec:true});b.setAttribute("aria-pressed",String(S.tpl===T.id))})}
$("tgl").addEventListener("click",function(e){var b=e.target.closest("[data-t]");if(!b)return;var T=TPI[b.dataset.t];S.tpl=T.id;S.dys="";S.per=T.per||3;S.dyn=false;commit();tfonts()});
$("tdec").addEventListener("change",function(){S.tdec=this.checked;commit()});
$("tof").addEventListener("click",function(){if(!S.tpl)return;S.tpl="";commit();toast("Modelo removido.")});

var GB=null,GKy="";
function hk(x){return Math.round(x*100)/100}
function rmsW(a,b){if(!RMS||!dur)return 0;var n=RMS.length,i0=Math.floor(a/dur*n),i1=Math.max(i0+1,Math.floor(b/dur*n)),m=0;for(var i=i0;i<i1&&i<n;i++)m=Math.max(m,RMS[i]);return Math.min(1,m/(PK||.1))}
function tsri(ws,s){var n=ws.length,I=ws.map(function(x,i){return i}),h=Math.floor(n/2);
if(s==="big"){var b=0;ws.forEach(function(x,i){if(x.w.length>ws[b].w.length)b=i});return[b]}
if(s==="a")return n>1?I.slice(0,h):[];if(s==="b")return n>1?I.slice(h):I;if(s==="p1")return n>=2?[0]:[];if(s==="p2")return n===1?I:[1];if(s==="p3")return n>=3?I.slice(2):[];return I}
var CLk="",CLc=[];
function exOK(w){return!!(S.gb&&S.gb.length&&S.gbN===w.length)}
function CL(){var w=words(),ex=exOK(w),key=S.script+"|"+S.per+"|"+w.length+"|"+S.dyn+"|"+(ex?S.gb.join(","):"");if(key===CLk)return CLc;CLk=key;var r=[];if(!w.length)return CLc=r;
if(ex){for(var j=0;j<S.gb.length;j++)r.push([S.gb[j],j+1<S.gb.length?S.gb[j+1]:w.length])}
else if(S.dyn){var n=0;dyP(w).forEach(function(p){r.push([n,n+p.w.length]);n+=p.w.length})}
else{var st=0,per=S.per||3;for(var i=1;i<=w.length;i++){if(i===w.length||i-st>=per||/[.?!…]$/.test(w[i-1].w)||w[i].s-w[i-1].e>.35||(/[,;:]$/.test(w[i-1].w)&&i-st>=2)){r.push([st,i]);st=i}}}
return CLc=r}
function grpAt(w,per,k){var C=CL();for(var j=0;j<C.length;j++)if(k>=C[j][0]&&k<C[j][1])return C[j];return[k,k+1]}
function setW(W){S.tw=W;S.script=W.map(function(x){return x.w}).join(" ");S.twS=S.script;wc=null}
function mat(){var W=words();if(!W.length)return false;if(!exOK(W)){var st=CL().map(function(g){return g[0]});S.tw=W.map(function(c){return{w:c.w,s:c.s,e:c.e}});S.script=S.tw.map(function(c){return c.w}).join(" ");S.twS=S.script;S.gb=st;S.gbN=S.tw.length;wc=null}return true}
function clipAt(tt){var C=CL(),W=words();for(var j=0;j<C.length;j++)if(tt>=W[C[j][0]].s-.05&&tt<=W[C[j][1]-1].e+.05)return j;return-1}
var selAll=false;
function cSel(j){selAll=false;selC=j;if(j>=0){sel=-1;selT=-1}$("app").classList.toggle("selc",j>=0);sync()}
function cAll(){if(!hasV||!words().length||!mat())return toast("Gere as legendas antes.");var C=CL();if(!C.length)return toast("Gere as legendas antes.");pause();cSel(0);selAll=true;bz();toast("Todas as legendas selecionadas ("+C.length+").")}
function cDelAll(){window.cfm("Apagar todas as legendas?","Apagar",cDelAll0)}
function cDelAll0(){S.tw=null;S.script="";S.twS="";S.gb=null;S.gbN=0;wc=null;bz();commit();cSel(-1);$("gm").textContent="";toast("Legendas apagadas.")}
function bz(){try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}}
function cSplit(){if(selAll){selAll=false;window.CutAISb&&window.CutAISb();sync();return toast("Dividir age em um trecho: mudei para \"Este trecho\". Toque numa legenda.")}if(!mat())return toast("Gere as legendas antes.");var C=CL(),W=words(),j=selC>=0?selC:clipAt(t);if(j<0)return toast("Toque numa legenda.");var k=-1;for(var i=C[j][0]+1;i<C[j][1];i++)if(W[i].s>=t-.001){k=i;break}if(k<0)return toast("Posicione o cursor dentro da legenda.");S.gb.push(k);S.gb.sort(function(a,b){return a-b});bz();commit();cSel(j)}
function cMerge(){if(selAll){selAll=false;window.CutAISb&&window.CutAISb();sync();return toast("Juntar age em um trecho: mudei para \"Este trecho\". Toque numa legenda.")}if(!mat()||selC<0)return;if(selC+1>=S.gb.length)return toast("Não há legenda seguinte.");S.gb.splice(selC+1,1);bz();commit();cSel(selC)}
function cDel(j){if(selAll&&j==null)return cDelAll();if(j==null)j=selC;if(!mat()||j<0)return;var C=CL(),i0=C[j][0],i1=C[j][1],n=i1-i0,W=words().slice();W.splice(i0,n);S.gb.splice(j,1);for(var q=j;q<S.gb.length;q++)S.gb[q]-=n;if(W.length&&S.gb[0]!==0)S.gb.unshift(0);setW(W);S.gbN=W.length;if(!W.length)S.gb=null;bz();commit();cSel(-1)}
function cDup(){if(selAll){selAll=false;window.CutAISb&&window.CutAISb();sync();return toast("Duplicar age em um trecho: mudei para \"Este trecho\". Toque numa legenda.")}if(!mat()||selC<0)return;var C=CL(),W=words().slice(),i0=C[selC][0],i1=C[selC][1],s0=W[i0].s,e0=W[i1-1].e,len=e0-s0,ns=W[i1]?W[i1].s:dur,st=e0+.05;if(ns-st<len+.05)return toast("Sem espaço depois desta legenda.");var cp=W.slice(i0,i1).map(function(x){return{w:x.w,s:x.s-s0+st,e:x.e-s0+st}});W.splice.apply(W,[i1,0].concat(cp));var n=cp.length;for(var q=0;q<S.gb.length;q++)if(S.gb[q]>=i1)S.gb[q]+=n;S.gb.push(i1);S.gb.sort(function(a,b){return a-b});setW(W);S.gbN=W.length;bz();commit();cSel(selC+1)}
function cTimes(j,ns,ne,live){var C=CL(),W=words(),i0=C[j][0],i1=C[j][1],s0=W[i0].s,e0=W[i1-1].e,pe=i0>0?W[i0-1].e+.02:0,nx=i1<W.length?W[i1].s-.02:dur;ns=Math.max(pe,ns);ne=Math.min(nx,ne);if(ne-ns<.2)return false;var k=(ne-ns)/Math.max(.01,e0-s0);var oldK=[];for(var i=i0;i<i1;i++)oldK.push(hk(W[i].s));var wf0=S.wf?Object.assign({},S.wf):null,cp0=S.cpo&&S.cpo[hk(s0)];for(var i=i0;i<i1;i++){var x=W[i];W[i]={w:x.w,s:ns+(x.s-s0)*k,e:ns+(x.e-s0)*k}}if(wf0){oldK.forEach(function(ok,ix){if(wf0[ok]){delete S.wf[ok];S.wf[hk(W[i0+ix].s)]=wf0[ok]}})}if(cp0){delete S.cpo[hk(s0)];S.cpo[hk(W[i0].s)]=cp0}S.tw=W;wc=null;return true}
/* ===== legenda dinâmica: palavra grande + palavras pequenas, como nos editores profissionais ===== */
var DSW="a o as os um uma uns de da do das dos e em no na nos nas que com por para pra se ao à é era foi eu você tá mas ou isso esse essa essas esses nem já mais como meu minha seu sua lá aqui ele ela me te não sim vai vou tem nenhuma nenhum delas dela deles muito tudo todo toda todos todas ainda".split(" "),DPc=null,DPk="";
function nz(s){return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]/g,"")}
function dyP(w){var k=S.script+"|"+w.length+"|"+JSON.stringify(S.hw||{})+(RMS?1:0)+"|"+(exOK(w)?S.gb.join(","):"");if(DPc&&DPk===k)return DPc;DPk=k;var P=[],c=null;
var EX=exOK(w)?{}:null;if(EX)S.gb.forEach(function(q){EX[q]=1});w.forEach(function(x,ix){var pv=c&&c.w[c.w.length-1],br=pv&&(EX?!!EX[ix]:(x.s-pv.e>.45||c.w.length>=5||/[.?!…]$/.test(pv.w)||(/[,;:]$/.test(pv.w)&&c.w.length>=2)));if(!c||br){c={w:[],s:x.s};P.push(c)}c.w.push(x);c.e=x.e});
P.forEach(function(p,n){var a=p.w,b=0,sc=-1,h0,h1;a.forEach(function(x,i){var z=nz(x.w),v=z.length+(DSW.indexOf(z)<0?6:0)+(/[?!]$/.test(x.w)?2:0)+(RMS?4*rmsW(x.s,x.e):0);if(v>sc){sc=v;b=i}});
h0=h1=b;if(a.length<=2){h0=0;h1=a.length-1}else if(h1+1<a.length&&DSW.indexOf(nz(a[h1+1].w))<0&&nz(a[b].w).length+nz(a[h1+1].w).length<15)h1++;else if(h0>0&&DSW.indexOf(nz(a[h0-1].w))<0&&nz(a[b].w).length+nz(a[h0-1].w).length<15)h0--;
var mk=-1;a.forEach(function(x,i){if(S.hw&&S.hw[hk(x.s)]&&mk<0)mk=i});if(mk>=0){h0=h1=mk;while(h1+1<a.length&&S.hw[hk(a[h1+1].s)])h1++}var r=Math.sin((n+1)*12.9898)*43758.5453;p.h0=h0;p.h1=h1;p.r=r-Math.floor(r);p.hs=a[h0].s});
var UP=new Map();w.forEach(function(x,i){UP.set(x,i===0||SE.test(w[i-1].w))});P.forEach(function(p){p.w=p.w.map(function(x){return{w:CF(x.w,UP.get(x)),s:x.s,e:x.e}})});return DPc=P}
function dyA(t){var w=words();if(!w.length)return null;var P=dyP(w),p=null;for(var i=0;i<P.length;i++){if(P[i].s<=t+.001)p=P[i];else break}return p&&t<=p.e+.4?p:null}
function pz(){var p=dyA(t);if(!p||p.r<.35)return 1;var q=t-p.hs;return 1+(q>=0?.075*Math.pow(Math.max(0,1-q/.7),2):0)+.02*Math.min(1,(t-p.s)/Math.max(.5,p.e-p.s))}
function dyL(arr,sz,wt,it){var bf=(it?"italic ":"")+wt+" "+sz+"px Poppins,system-ui,sans-serif";X.font=bf;X.letterSpacing=(-.035*sz)+"px";var g=sz*.24,m=arr.map(function(x){var q=wo(x);X.font=mf(bf,q);return X.measureText(wT(x.w,q)).width});X.font=bf;var tw=m.reduce(function(a,b){return a+b},0)+g*(arr.length-1);return{m:m,g:g,tw:tw}}
function dynD(){var p=dyA(t);if(!p)return;var a=p.w,B=S.size*1.2,hs=B*(S.dyk||2.1)*(.82+.36*p.r),solo=p.h0===0&&p.h1===a.length-1,hz=solo?(a.length===1&&a[0].w.length<8?B*(.9+.9*p.r):hs*.8):hs,sz=B*.66,it=p.r>.7,cx=W0*(S.cx==null?50:S.cx)/100,cy=H0*(S.cy?S.cy/100:{top:.24,center:.5,bottom:.7}[S.pos]),out=Math.min(1,Math.max(0,(p.e+.4-t)/.2)),hr=a.slice(p.h0,p.h1+1),H=dyL(hr,hz,800,false);
if(H.tw>W0*.9){hz*=W0*.9/H.tw;H=dyL(hr,hz,800,false)}
var base=cy+hz*.36,off=(p.r*2-1)*.28*H.tw,Ls=[[hr,hz,800,false,cx,base,H],[a.slice(0,p.h0),sz,600,it,cx+off,base-hz*.74,0],[a.slice(p.h1+1),sz,600,it,cx-off*.8,base+sz*1.05+hz*.04,0]];
X.save();X.textBaseline="alphabetic";X.textAlign="left";
Ls.forEach(function(L,li){var arr=L[0];if(!arr.length)return;var z=L[1],M=L[6]||dyL(arr,z,L[2],L[3]);if(M.tw>W0*.92){z*=W0*.92/M.tw;M=dyL(arr,z,L[2],L[3])}
var x=Math.max(12,Math.min(W0-12-M.tw,L[4]-M.tw/2));
arr.forEach(function(o,i){var pr=Math.min(1,(t-o.s)/.14),e=1-Math.pow(1-pr,3);if(pr<=0){x+=M.m[i]+M.g;return}
var ov=wo(o),tx=wT(o.w,ov),wc=x+M.m[i]/2,y=L[5]+(1-e)*z*.22;X.save();X.globalAlpha=e*out;X.translate(wc,y);X.scale(.92+.08*e,.92+.08*e);X.translate(-wc,-y);
X.font=mf((L[3]?"italic ":"")+L[2]+" "+z+"px Poppins,system-ui,sans-serif",ov);X.letterSpacing=(-.035*z)+"px";
X.shadowColor="rgba(0,0,0,.55)";X.shadowBlur=z*.28;X.shadowOffsetY=z*.05;X.fillStyle=ov&&ov.c?ov.c:(li===0&&S.dyc?(S.ac||"#fff"):"#fff");X.fillText(tx,x,y);if(ov&&ov.ul)X.fillRect(x,y+z*.1,M.m[i],Math.max(2,z*.06));X.restore();x+=M.m[i]+M.g})});
X.restore()}

var DYS={essi:{n:"Essential Itálico",lc:0,sf:'"Inter Tight",Poppins,system-ui,sans-serif',sw:600,bw:900,it:1,bc:"#fff",ls:-.045,gl:0},
glws:{n:"Laranja Glow + Serifa",lc:1,sf:'Poppins,system-ui,sans-serif',sw:500,bw:800,it:0,bc:"#F09F20",ls:-.05,gl:1,ser:1}};
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-c]");if(b&&b.dataset.c)S[b.dataset.c+"Set"]=true},true);
["input","change"].forEach(function(n){document.addEventListener(n,function(e){var k=e.target&&e.target.dataset&&e.target.dataset.k;if(k==="tc"||k==="ac"||k==="font"||k==="f2"||k==="ls"||k==="sw"||k==="sh"||k==="lhm")S[k+"Set"]=true},true)});
function uSet(k,d){var f=S[k+"Set"];return f!==undefined?!!f:!!(S[k]&&S[k]!==d)}
function dynS(c,p,tm,W,H,cx,cy,B,fx){var P=DYS[S.dys]||DYS.essi,a=p.w.map(function(o){return{w:P.lc?o.w.toLowerCase():(S.up?o.w.toUpperCase():o.w),s:o.s,e:o.e}}),h0=p.h0,h1=p.h1;
var out=Math.min(1,Math.max(0,(p.e+.4-tm)/.2)),hz=B*2.1,sz=hz/2.7,hr=a.slice(h0,h1+1),bf=a.slice(0,h0),af=a.slice(h1+1),sr=null,sm=null;
if(P.ser){if(hr.length>=2){sr=hr.pop()}else if(af.length===1){sr=af.shift()}else if(af.length>1){sm=af;af=[]}}
var SF=uSet("font","Sora")?'"'+S.font+'",sans-serif':P.sf,F2=uSet("f2","Playfair Display")?'"'+S.f2+'",Georgia,serif':'"Playfair Display",Georgia,serif';
var FB=function(z){return(P.it?"italic ":"")+P.bw+" "+z+"px "+SF},FS=function(z){return(P.it?"italic ":"")+P.sw+" "+z+"px "+SF},FR=function(z){return'italic 800 '+z+'px '+F2};
var L=[];function add(arr,z,f,col,ls,y,xo,gl){if(arr.length)L.push({a:arr,z:z,f:f,c:col,ls:ls,y:y,xo:xo,gl:gl})}
var mc=uSet("tc","#ffffff")?S.tc:"#fff",hc=uSet("ac","#ffd84d")?S.ac:P.bc;/* cores escolhidas pelo usuário valem; o padrão mantém o visual do estilo */
var lsX=uSet("ls",0)?S.ls:0,swOn=uSet("sw",20)&&S.sw>0,shOn=uSet("sh",0)&&S.sh>0,lk=uSet("lhm",120)?S.lhm/120:1;
var base=cy+hz*.36;add(hr,hz,FB,hc,P.ls,base,0,P.gl);add(bf,sz,FS,mc,-.02,base-hz*.74*lk,-1,0);
if(sr)add([sr],hz*.95,FR,mc,-.02,base+hz*.62*lk,.12,0);add(af,sz,FS,mc,-.02,base+(sz*1.05+hz*.04)*lk,.05,0);if(sm)add(sm,sz*1.1,FR,"#F5C37A",-.01,base+hz*.62*lk,.12,0);
c.save();c.textBaseline="alphabetic";c.textAlign="left";var gap=.24,wd=function(l,k){var bf=l.f(l.z*k);c.font=bf;c.letterSpacing=(l.ls*l.z*k+lsX)+"px";var m=l.a.map(function(o){var q=wo2(o,l.a===hr?"d":"m");c.font=mf(bf,q);return c.measureText(wT(o.w,q)).width});c.font=bf;var q0=0,g=l.z*k*gap;return{m:m,g:g,t:m.reduce(function(x,y){return x+y},0)+g*(l.a.length-1)}};
var k=1;L.forEach(function(l){var t=wd(l,1).t;if(t>W*.9)k=Math.min(k,W*.9/t)});
var bw=wd(L[0],k).t,left=Math.max(10,Math.min(W-10-bw,cx-bw/2));
L.forEach(function(l){var z=l.z*k,M=wd(l,k),x;if(l.xo===0)x=cx-M.t/2;else x=Math.max(10,Math.min(W-10-M.t,l.xo<0?left+.04*bw:left+l.xo*bw));x=Math.max(10,Math.min(W-10-M.t,x));
l.a.forEach(function(o,i){var pr=Math.min(1,Math.max(0,(tm-o.s)/(l.gl?.45:.16))),e=1-Math.pow(1-pr,3);if(pr>0){var ov=wo2(o,l.a===hr?"d":"m"),bl=(1-e)*z*.32,sc=.88+.12*e,wc=x+M.m[i]/2,y=l.y+(1-e)*z*.2;
c.save();c.globalAlpha=e*out;c.translate(wc,y);c.scale(sc,sc);c.font=mf(l.f(z),ov);c.letterSpacing=(l.ls*z+lsX)+"px";c.fillStyle=ov&&ov.c?ov.c:l.c;if(swOn){c.lineJoin="round";c.lineWidth=z*S.sw/60;c.strokeStyle=S.sk||"#000";c.strokeText(wT(o.w,ov),-M.m[i]/2,0)}
if(bl>.6){if(TFS){c.filter="blur("+bl+"px)";c.fillText(wT(o.w,ov),-M.m[i]/2,0)}else{c.shadowColor=l.c;c.shadowBlur=bl*2;c.shadowOffsetX=3000;c.fillText(wT(o.w,ov),-M.m[i]/2-3000/sc,0)}}
else{if(l.gl){c.shadowColor="rgba(255,150,20,.75)";c.shadowBlur=.3*z*e;c.fillText(o.w,-M.m[i]/2,0)}else{c.shadowColor=shOn?"rgba(0,0,0,.6)":"rgba(0,0,0,.45)";c.shadowBlur=shOn?z*S.sh/50:z*.2;c.shadowOffsetY=shOn?z*S.sh/100:z*.04}c.fillText(wT(o.w,ov),-M.m[i]/2,0);if(ov&&ov.ul){c.shadowColor="transparent";c.fillRect(-M.m[i]/2,z*.1,M.m[i],Math.max(2,z*.06))}}
c.restore()}x+=M.m[i]+M.g})});c.restore()}
window.ensureFonts=function(){var AL=(typeof FW!=="undefined"?Object.keys(FW):[]).map(function(k){return (FW[k]||800)+" 20px \""+k+"\""});var f=AL.concat(['italic 600 20px "Inter Tight"','italic 900 20px "Inter Tight"','500 20px Poppins','800 20px Poppins','italic 800 20px "Playfair Display"']);return Promise.all(f.map(function(x){return document.fonts.load(x).catch(function(){})}))};
(function(){var tg=$("tgl"),bx=document.createElement("div");bx.className="tgl";bx.id="dysg";tg.parentNode.insertBefore(bx,tg);
var SM={essi:[["chamado","Essential","Captions."],1],glws:[["meio","vazio","simples demais?"],1]};
bx.innerHTML=Object.keys(DYS).map(function(k){return'<button type="button" data-y="'+k+'" aria-label="Modelo '+DYS[k].n+'"><canvas width="360" height="200"></canvas><small>'+DYS[k].n+'</small></button>'}).join("");
function th(){Array.prototype.forEach.call(bx.children,function(b){var k=b.dataset.y,c=b.firstChild.getContext("2d"),sv=S.dys;c.clearRect(0,0,360,200);c.fillStyle="#0b0b0e";c.fillRect(0,0,360,200);S.dys=k;
dynS(c,{w:SM[k][0].map(function(w){return{w:w,s:0,e:1}}),h0:1,h1:1,e:1},9,360,200,180,98,36);S.dys=sv})}
window.ensureFonts().then(th);
bx.addEventListener("click",function(e){var b=e.target.closest("[data-y]");if(!b)return;S.dys=b.dataset.y;S.dyn=true;S.tpl="";S.per=3;commit();window.ensureFonts().then(function(){th();draw()})});
var _s9=sync;sync=function(){_s9();Array.prototype.forEach.call(bx.children,function(b){b.setAttribute("aria-pressed",String(S.dyn&&S.dys===b.dataset.y))})}})();
var CRL=[],CRd=false,CRs="",CRr=0;
function envInfo(){if(ENV&&ENV.a&&ENV.a.length)return ENV;if(RMS&&RMS.length)return{a:RMS,h:.05};return null}
function detectCuts(){if(!dur||!S.segs.length)return null;var E=envInfo();if(!E)return null;
var a=E.a,h=E.h,n=a.length,i,k,so=Array.prototype.slice.call(a).sort(function(x,y){return x-y}),nf=so[Math.floor(n*.1)]||0,pk=Math.max(so[Math.floor(n*.95)]||0,.01),
thr=Math.max(nf+(pk-nf)*.12,.004),vth=Math.max(nf+(pk-nf)*.25,.006),PAD=.1,gm=Math.max(.3,(+$("scg").value/100)||.4),cs=[],W=(S.tw&&S.tw.length)?words():[];
function vmin(t0,t1,lo,hi){var i0=Math.max(0,Math.round(t0/h)),i1=Math.min(n-1,Math.round(t1/h)),b=-1,bv=1e9,j;for(j=i0;j<=i1;j++){var tt=(j+.5)*h;if(tt<lo||tt>hi)continue;if(a[j]<bv){bv=a[j];b=j}}return b<0?-1:(b+.5)*h}
function vale(t0){var i0=Math.max(0,Math.round((t0-.15)/h)),i1=Math.min(n-1,Math.round((t0+.15)/h)),b=-1,bv=1e9,j;for(j=i0;j<=i1;j++)if(a[j]<bv){bv=a[j];b=j}if(b<0||bv>=vth)return -1;var l=b,r=b;while(l>0&&a[l-1]<vth)l--;while(r<n-1&&a[r+1]<vth)r++;if((r-l+1)*h<.04-1e-9)return -1;return(l+r+1)/2*h}
/* 1) pausas: só onde o próprio sinal de áudio está em silêncio por tempo suficiente; corta o miolo e deixa 100 ms de respiro de cada lado */
var s0=-1;for(i=0;i<=n;i++){var lo=i<n&&a[i]<thr;if(lo&&s0<0)s0=i;if(!lo&&s0>=0){var ra=s0*h,rb=i*h,lead=s0===0,trail=i>=n-1||rb>=dur-.06,ca,cb;
if(rb-ra>=gm-1e-9||(lead&&rb-ra>=gm*.7)||(trail&&rb-ra>=gm*.7)){ca=lead?0:ra+PAD;cb=trail?dur:rb-PAD;
if(!lead){var m1=vmin(ca-.05,ca+.05,ra+.06,rb-.06);if(m1>0)ca=Math.max(ca,Math.min(m1,rb-.06))}
if(!trail){var m2=vmin(cb-.05,cb+.05,ra+.06,rb-.06);if(m2>0)cb=Math.min(cb,Math.max(m2,ra+.06))}
if(cb-ca>=.15)cs.push({a:ca,b:cb,ty:"silêncio",tx:"",rw:[]})}s0=-1}}
/* 2) erros e gagueira reais: só com transcrição e só se as duas bordas caírem num vale de energia (mínimo de 40 ms); na dúvida, não corta */
var rm=[];if(W.length){var fl=["hum","hmm","hmmm","humm","ahn","ahm","uhm","ehh","eee","eeee","ãh","aah","ahh","ér","uh"];
for(i=0;i<W.length;i++){var z=nz(W[i].w),nx=W[i+1],ty="",wl=W[i].e-W[i].s;if(fl.indexOf(z)>-1)ty="erro";
else if(nx&&nz(nx.w)===z&&nx.s-W[i].e<.25&&wl<=.4)ty="repetição";
else{var n2=W[i+2],n3=W[i+3];if(nx&&n2&&n3&&nz(n2.w)===z&&nz(n3.w)===nz(nx.w)&&nx.s-W[i].e<.25&&n2.s-nx.e<.25&&n3.s-n2.e<.25&&wl<=.4&&nx.e-nx.s<=.4)ty="repetição"}
if(!ty)continue;var j2=i;if(ty==="repetição"&&!(nx&&nz(nx.w)===z&&nx.s-W[i].e<.25)){j2=i+1}
var wa=W[i].s,wb=W[j2].e,ea=vale(wa),eb=vale(wb);if(ea<0||eb<0||eb-ea<.12||eb-ea>1.2)continue;
rm.push({a:ea,b:eb,ty:ty,tx:W.slice(i,j2+1).map(function(x){return x.w}).join(" "),rw:W.slice(i,j2+1).map(function(x){return{s:x.s,e:x.e}})});i=j2}}
/* 3) uma palavra inteira dentro de uma "pausa" = a energia errou (fala baixa): não corta */
function wm(w){var i0=Math.max(0,Math.floor(w.s/h)),i1=Math.min(n-1,Math.ceil(w.e/h)),q=0,j;for(j=i0;j<=i1;j++)q+=a[j];return q/Math.max(1,i1-i0+1)}
cs=cs.filter(function(c){return!W.some(function(w){return w.s>=c.a&&w.e<=c.b&&w.e-w.s>=.12&&wm(w)>nf+(thr-nf)*.5&&!rm.some(function(r){return r.rw.some(function(q){return q.s===w.s&&q.e===w.e})})})});
cs=cs.concat(rm).sort(function(x,y){return x.a-y.a});var mg=[];cs.forEach(function(c){var l=mg[mg.length-1];if(l&&c.a-l.b<.12){l.b=Math.max(l.b,c.b);if(c.ty!=="silêncio"){l.ty=l.ty==="repetição"||c.ty==="repetição"?"repetição":"erro";l.tx=(l.tx?l.tx+" ":"")+c.tx;l.rw=l.rw.concat(c.rw)}}else mg.push({a:c.a,b:c.b,ty:c.ty,tx:c.tx,rw:c.rw.slice()})});
var out=[];mg.forEach(function(c){S.segs.forEach(function(q){var x=Math.max(c.a,q.a),y=Math.min(c.b,q.b);if(y-x>.12)out.push({a:x,b:y,ty:c.ty,tx:c.tx,rw:c.rw,on:true})})});return out}
function applyCuts(L){var on=L.filter(function(c){return c.on});if(!on.length)return 0;var before=tot(),g=[];
S.segs.forEach(function(q){var ps=[{a:q.a,b:q.b}];on.forEach(function(c){var n=[];ps.forEach(function(p){if(c.b<=p.a||c.a>=p.b){n.push(p);return}if(c.a-p.a>.001)n.push({a:p.a,b:c.a});if(p.b-c.b>.001)n.push({a:c.b,b:p.b})});ps=n});ps.forEach(function(p){if(p.b-p.a>=.25||q.b-q.a<.25&&p.b-p.a>.12)g.push(Object.assign({},q,{a:p.a,b:p.b}))})});
if(!g.length)return 0;S.segs=g;sel=-1;var bad=on.filter(function(c){return c.ty!=="silêncio"});
if(S.tw&&S.tw.length&&bad.length){var nw=words().filter(function(x){return!bad.some(function(c){return(c.rw||[]).some(function(q){return q.s===x.s&&q.e===x.e})})});S.tw=nw.map(function(x){return{w:x.w,s:x.s,e:x.e}});S.script=nw.map(function(x){return x.w}).join(" ");S.twS=S.script;wc=null}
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

$("dyn").addEventListener("change",function(){S.dyn=this.checked;S.dys="";if(S.dyn){S.tpl="";tfonts()}commit()});
$("dyc").addEventListener("change",function(){S.dyc=this.checked;commit()});
$("zk").addEventListener("change",function(){S.zk=this.checked;commit()});
$("dyk").addEventListener("input",function(){S.dyk=this.value/10;$("dyo").textContent=(this.value/10).toString().replace(".",",")+"x";commit()});
$("bsc").onclick=function(){var r=smartCut();if(r<0){toast("Gere a legenda primeiro.");return}commit();toast(r>0.05?"Cortei "+f1(r)+" s de respiros e repetições.":"Nada a cortar: a fala já está limpa.")};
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

var _s3=sync;sync=function(){_s3();tgal();$("dyn").checked=!!S.dyn;$("dyc").checked=!!S.dyc;$("zk").checked=!!S.zk;$("tdec").checked=S.tdec!==false;$("tof").hidden=!S.tpl};
tfonts();sync();

/* barra superior, nome do projeto e painéis redimensionáveis */
(function(){var h=$("h"),lg=h.querySelector(".lg"),R=document.documentElement,u={};
lg.insertAdjacentHTML("afterend",'<input id="pj" type="text" maxlength="60" placeholder="Sem título" aria-label="Nome do projeto"><span id="sv" role="status">Salvo automaticamente</span>');
$("app").insertAdjacentHTML("beforeend",'<i class="rz" id="rz1" role="separator" aria-orientation="vertical" aria-label="Redimensionar painel"></i><i class="rz" id="rz2" role="separator" aria-orientation="horizontal" aria-label="Redimensionar linha do tempo"></i>');
var pj=$("pj");pj.addEventListener("input",function(){S.name=pj.value.slice(0,60)});pj.addEventListener("change",commit);pj.addEventListener("keydown",function(e){if(e.key==="Enter")pj.blur()});
try{u=JSON.parse(localStorage.getItem("cutai-ui")||"{}")}catch(e){}
function ap(){if(u.pw)R.style.setProperty("--pw",u.pw+"px");if(u.tl)R.style.setProperty("--tlh",u.tl+"px")}ap();
function sv(){try{localStorage.setItem("cutai-ui",JSON.stringify(u))}catch(e){}}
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
var mb=MB[S.q||"alta"]*(S.fps===60?1.4:S.fps===24?.85:1)*(dur?tot():0)/8;var D=Math.round(dur?tot():0);$("xi").textContent=dur?"Duração "+Math.floor(D/60)+":"+("0"+D%60).slice(-2)+" · tamanho estimado ~"+Math.max(.1,mb).toFixed(1).replace(".",",")+" MB":"";
if(dk.matches){if(sel!==ps){if(sel>=0)setTab("cu");else if(ps>=0&&selT<0)setTab("pj");ps=sel}if(selT!==pt){if(selT>=0)setTab("tx");else if(pt>=0&&sel<0)setTab("pj");pt=selT}}};
addEventListener("resize",fit);if(window.ResizeObserver)new ResizeObserver(fit).observe(document.querySelector(".pw"));
var hd=$("hd");$("hp").onclick=function(){hd.showModal()};$("hx").onclick=function(){hd.close()};
document.addEventListener("keydown",function(e){var tg=e.target.tagName;if(tg==="INPUT"||tg==="TEXTAREA"||tg==="SELECT"||!hasV)return;
if(e.key==="?"){hd.showModal();return}
if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();pause();var d=(e.shiftKey?1:1/30)*(e.key==="ArrowLeft"?-1:1);V.currentTime=Math.max(0,Math.min(dur,V.currentTime+d))}});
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
function save(){clearTimeout(tm);tm=setTimeout(function(){if(!S.id||!S.segs.length||!hasV)return;if(!S.name){rd();S.name="Projeto "+(lib.length+1)}var c=document.createElement("canvas"),th="";c.width=220;c.height=Math.round(220*H0/W0);try{var cx0=c.getContext("2d");if(V.videoWidth&&V.readyState>1){var k0=Math.max(c.width/V.videoWidth,c.height/V.videoHeight);cx0.drawImage(V,(c.width-V.videoWidth*k0)/2,(c.height-V.videoHeight*k0)/2,V.videoWidth*k0,V.videoHeight*k0)}else cx0.drawImage(C,0,0,c.width,c.height);th=c.toDataURL("image/jpeg",.6)}catch(e){}
var e={id:S.id,name:S.name||"Projeto sem título",state:JSON.stringify(S),t:Date.now(),d:tot(),w:W0,h:H0,th:th};rd();var i=lib.findIndex(function(x){return x.id===e.id});if(i>=0)lib[i]=e;else lib.push(e);
if(!stored[e.id]&&FILE){stored[e.id]=1;ik("p","v:"+e.id,FILE)}wr()},500)}
function render(){rd();var q=$("dq").value.trim().toLowerCase(),o=$("ds").value,a=lib.filter(function(e){return e.name.toLowerCase().indexOf(q)>-1&&!!e.del===tr});$d.querySelector("h2").textContent=tr?"Lixeira":"Seus projetos";a.sort(function(x,y){return o==="n"?x.name.localeCompare(y.name,"pt-BR"):y.t-x.t});
var h=new Date().getHours();$("dg").textContent=h<12?"Bom dia":h<18?"Boa tarde":"Boa noite";$("dl").className=ls?"ls":"";
$("dl").innerHTML=a.length?a.map(function(e){return'<article class="dc" data-id="'+e.id+'"><button class="th" data-a="'+(tr?"":"o")+'" aria-label="Abrir '+esc(e.name)+'" style="background-image:url('+e.th+')"></button><div class="in"><b>'+esc(e.name)+'</b><span>'+new Date(e.t).toLocaleDateString("pt-BR",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"})+" · "+fd(e.d)+" · "+e.w+"×"+e.h+'</span>'+(tr?'<div class="ac2"><button data-a="s">Restaurar</button><button class="dd" data-a="x">Excluir de vez</button></div>':'<div class="ac2"><button data-a="w">Assistente</button><button data-a="r">Renomear</button><button data-a="d">Duplicar</button><button class="dd" data-a="x">Excluir</button></div>')+'</div></article>'}).join(""):(tr?'<div class="de"><b>Lixeira vazia</b>Projetos excluídos ficam aqui por 30 dias.</div>':'<div class="de"><b>'+(lib.length?"Nada encontrado":"Nenhum projeto ainda")+'</b>'+(lib.length?"Tente outro nome.":"Importe um vídeo para começar a editar.")+'<br><button class="acc" data-a="n">Importar vídeo</button></div>')}
window.CutAILib={recentes:function(){rd();return lib.filter(function(e){return!e.del}).sort(function(x,y){return(y.t||0)-(x.t||0)}).slice(0,3).map(function(e){return{id:e.id,nome:esc(e.name||"Projeto"),etapa:stg(e)}})},abrir:function(id,wz){open(id,wz)}};
function stg(e){try{var s=JSON.parse(e.state);return s.segs&&s.segs.length>1?"Cortado":s.tw&&s.tw.length?"Transcrito":"Importado"}catch(x){return"Importado"}}
function show(){render();if(window.CutAIWz&&window.CutAIWz.ocultar)window.CutAIWz.ocultar();$d.hidden=false;if(window.CutAIMark)window.CutAIMark();try{if(location.hash!=="#/projetos")history.pushState(null,"","#/projetos")}catch(e){}}
function hide(){$d.hidden=true;if(window.CutAIMark)window.CutAIMark();try{if(location.hash==="#/projetos"){var w=document.getElementById("wz");history.replaceState(null,"",w&&!w.hidden?"#/importar":"#/editor")}}catch(e){}}
window.addEventListener("popstate",function(){if(location.hash==="#/projetos"){render();$d.hidden=false}else if(!$d.hidden)$d.hidden=true});
function open(id,wz){rd();var e=lib.find(function(x){return x.id===id});if(!e)return;ik("g","v:"+id).then(function(b){if(!b){toast("Vídeo ausente neste aparelho.");return}try{RS=JSON.parse(e.state)}catch(x){toast("Projeto corrompido.");return}stored[id]=1;hide();$("fi").onchange({target:{files:[b],value:""}});var n=0,iv=setInterval(function(){var z=window.CutAIWz;if(++n>120||(z&&z.pronto()&&window.cutaiResumed!==true)){clearInterval(iv);if(!z||!z.pronto())return;var go=function(){if(wz)z.abrir(4);else z.editor()};setTimeout(go,500);setTimeout(function(){if(wz?!z.visivel():z.visivel())go()},1600)}},150)})}
function ren(id){rd();var e=lib.find(function(x){return x.id===id});if(!e)return;var n=prompt("Nome do projeto",e.name);if(n===null)return;n=n.trim().slice(0,60)||"Projeto sem título";if(S.id===id){S.name=n;commit()}else{try{var st=JSON.parse(e.state);st.name=n;e.state=JSON.stringify(st)}catch(x){}e.name=n;wr()}render()}
function dup(id){rd();var e=lib.find(function(x){return x.id===id});if(!e)return;ik("g","v:"+id).then(function(b){if(!b){toast("Vídeo não encontrado.");return}var n=nid(),st=JSON.parse(e.state);st.id=n;st.name=(e.name+" (cópia)").slice(0,60);ik("p","v:"+n,b).then(function(){stored[n]=1;rd();lib.push(Object.assign({},e,{id:n,name:st.name,state:JSON.stringify(st),t:Date.now()}));wr();render();toast("Projeto duplicado.")})})}
function del(id){rd();var e=lib.find(function(x){return x.id===id});if(!e)return;if(e.del){window.cfm('Excluir "'+e.name+'" de vez? Isso não pode ser desfeito.',"Excluir",function(){lib=lib.filter(function(x){return x.id!==id});ik("d","v:"+id);wr();render();toast("Excluído definitivamente.")});return}window.cfm('Mover "'+e.name+'" para a lixeira?',"Mover",function(){e.del=Date.now();if(S.id===id)S.id="";wr();render();toast("Movido para a lixeira.")})}
$("dl").onclick=function(e){var b=e.target.closest("[data-a]");if(!b)return;var c=b.closest(".dc"),id=c&&c.dataset.id,a=b.dataset.a;if(a==="o")open(id);else if(a==="w")open(id,true);else if(a==="r")ren(id);else if(a==="d")dup(id);else if(a==="x")del(id);else if(a==="s"){rd();lib.forEach(function(e){if(e.id===id)delete e.del});wr();render();toast("Projeto restaurado.")}else if(a==="n"){hide();window.CutAIWz.inicio()}};
$("dn").onclick=function(){hide();window.CutAIWz.inicio()};$("dx").onclick=hide;$("dq").oninput=render;$("ds").onchange=render;$("dv").onclick=function(){ls=!ls;render()};$("dv").insertAdjacentHTML("beforebegin","<button class=\"ib\" id=\"dtr\" type=\"button\" aria-pressed=\"false\" aria-label=\"Lixeira\"><svg class=\"i\" viewBox=\"0 0 24 24\"><path d=\"M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13\"/></svg></button>");$("dtr").onclick=function(){tr=!tr;$("dtr").setAttribute("aria-pressed",String(tr));render()};
$("asb").insertAdjacentHTML("beforebegin",'<button class="ib" id="hm" aria-label="Meus projetos"><svg class="i" viewBox="0 0 24 24"><path d="M3 11l9-8 9 8M5 10v10h14V10"/></svg></button><button class="ib" id="hs" aria-label="Projeto"><svg class="i" viewBox="0 0 24 24"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4"/></svg></button>');
window.CutAIMark=function(){var d=!$d.hidden,w=window.CutAIWz&&window.CutAIWz.visivel&&window.CutAIWz.visivel(),k=d?"bnp":w?"bni":"bne";["bni","bnp","bne","bnm"].forEach(function(i){var b=$(i);if(b){if(i===k)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")}})};
$("bni").onclick=function(){hide();window.CutAIWz.inicio()};
$("bnp").onclick=function(){if($d.hidden)show()};
$("bne").onclick=function(){var z=window.CutAIWz;if(!z||!z.pronto()){toast("Importe um vídeo primeiro.");return}hide();z.editor()};
$("bnm").onclick=function(){var z=window.CutAIWz;if(z&&z.pronto()&&!z.visivel()&&$d.hidden&&window.CutAIEd)window.CutAIEd.open("pj");else $("sto").click()};
$("hm").onclick=function(){var z=window.CutAIWz;if(z&&z.pronto()){save();$("xcd").showModal()}else show()};
$("xcs").onclick=function(){$("xcd").close();show()};$("xcn").onclick=function(){$("xcd").close()};
$("asb").onclick=function(){var z=window.CutAIWz;if(!z||!z.pronto())return;$("edl").innerHTML=z.passos().map(function(p){return'<button type="button" class="edp'+(p.ok?" dn":"")+'" data-p="'+p.i+'"><svg viewBox="0 0 24 24">'+(p.ok?'<path d="M5 12l5 5 9-10"/>':p.ic)+'</svg><span>'+p.n+'</span></button>'}).join("")+'<button type="button" class="edp on" data-p="e" aria-current="step"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/></svg><span>Editor</span></button>';$("edst").showModal()};
$("edl").onclick=function(e){var b=e.target.closest("[data-p]");if(!b)return;$("edst").close();var z=window.CutAIWz;if(b.dataset.p==="e")return;var i=+b.dataset.p;if(i===0)z.inicio();else z.abrir(i)};
$("edx").onclick=function(){$("edst").close()};
$("hs").onclick=function(){document.querySelector("#nv [data-tab=pj]").click()};var sd=$("sd");$("sto").onclick=function(){rd();var n=lib.length;$("su").textContent="Projetos salvos: "+n+".";sd.showModal();if(navigator.storage&&navigator.storage.estimate)navigator.storage.estimate().then(function(r){$("su").textContent="Armazenamento usado: "+(r.usage/1048576).toFixed(1).replace(".",",")+" MB de "+Math.round(r.quota/1048576)+" MB. Projetos salvos: "+n+"."})};
$("sx").onclick=function(){sd.close()};$("sc").onclick=function(){rd();if(!lib.length)return;window.cfm("Apagar todos os "+lib.length+" projetos salvos? Isso não pode ser desfeito.","Apagar tudo",function(){lib.forEach(function(e){ik("d","v:"+e.id)});lib=[];wr();sd.close();toast("Projetos apagados.")})};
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
$("ld").onclick=$("em").onclick=function(e){e.stopPropagation();$("fi").click()};
$("fi").onchange=function(e){var f=e.target.files[0];if(!f)return;if(f.size>2e9){e.target.value="";return toast("Vídeo grande demais. Limite: 2 GB.")}pause();if(!RS)idb("p",f);var _ou=V.src;V.src=URL.createObjectURL(f);if(_ou&&_ou.indexOf("blob:")===0)setTimeout(function(){try{URL.revokeObjectURL(_ou)}catch(e){}},4000);hasV=false;RMS=null;VO=[];wc=null;V.onloadedmetadata=function(){dur=V.duration;hasV=true;var k=S;S=def();["cap","an","per","size","pos","up","zoom","script","spd","tc","ac","font","ent","tcSet","acSet","fontSet","f2Set"].forEach(function(p){S[p]=k[p]});S.segs=[{a:0,b:dur}];if(RS){window.cutaiResumed=true;S=Object.assign(def(),RS);RS=null;if(S.ver!==2){S.zoom=false;S.zk=false;S.ver=2}}H=[];hi=-1;sel=-1;selT=-1;commit();V.currentTime=0;$("em").hidden=true;thumbs();ANP=analyze(f);FILE=f};V.onerror=function(){toast("Não consegui abrir este vídeo.")};e.target.value=""};
$("sw").onclick=function(){if(!hasV)return;playing?pause():play()};$("pp").onclick=function(){if(!hasV)return toast("Adicione um vídeo primeiro.");playing?pause():play()};
$("un").onclick=function(){go(-1)};$("re").onclick=function(){go(1)};$("ex").onclick=function(){if(!hasV)return toast("Adicione um vídeo primeiro.");sync();if($("xnm")&&!$("xnm").value)$("xnm").value=(S.name||"cutai-edicao").replace(/[\\/:*?"<>|]+/g,"-");$("xs").hidden=false};
function xsClose(){$("xs").hidden=true}
$("xno").onclick=xsClose;$("xgo").onclick=function(){xsClose();exportV()};
$("xs").addEventListener("pointerdown",function(e){if(e.target===$("xs"))xsClose()});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!$("xs").hidden)xsClose()});
$("sh").addEventListener("click",function(e){if(e.target.closest("button"))return;$("pn").classList.toggle("bg")});$("xc").onclick=function(){if(exp){exp.cancel=true;try{exp.stop()}catch(e){}pause();toast("Exportação cancelada.")}};
$("tsel").onclick=function(){tool="sel";sync()};$("trz").onclick=function(){tool=tool==="raz"?"sel":"raz";sync();if(tool==="raz")toast("Lâmina ativa: toque para cortar.")};$("tsp").onclick=function(){splitAt(t)};$("tdl").onclick=del;
var down=false,PX0=0,PT0=0,sx=function(e){var r=TL.getBoundingClientRect();return Math.max(0,Math.min(dur,CP?OP(EP(t)+(e.clientX-r.left-r.width/2)/PXS):OP((e.clientX-r.left)/r.width*tot())))};
TL.onpointerdown=function(e){if(!hasV)return;if(CP&&gbHit(e))return;TL.setPointerCapture(e.pointerId);var x=sx(e),px=CP?PXS:TL.getBoundingClientRect().width/dur;if(tool==="raz"){V.currentTime=x;t=x;splitAt(x);return}ed=null;var g=S.segs[sel];if(g){if(Math.abs(x-g.a)*px<16)ed=[sel,"a"];else if(Math.abs(x-g.b)*px<16)ed=[sel,"b"]}down=true;PX0=e.clientX;PT0=V.currentTime;if(CP&&playing)pause();if(ed&&g)EH=ed[1]==="a"?g.a:g.b;if(ed)return;sel=segAt(x);if(!CP)V.currentTime=x;sync()};
TL.onpointermove=function(e){if(!down)return;var x=sx(e);if(ed){if(CP)x=Math.max(0,Math.min(dur,OP(EP(EH)+(e.clientX-PX0)/PXS)));var g=S.segs[ed[0]],p=S.segs[ed[0]-1],n=S.segs[ed[0]+1];if(ed[1]==="a")g.a=Math.max(p?p.b:0,Math.min(x,g.b-.2));else g.b=Math.min(n?n.a:dur,Math.max(x,g.a+.2));V.currentTime=ed[1]==="a"?g.a:g.b;return}V.currentTime=CP?OP(EP(PT0)-(e.clientX-PX0)/PXS):x};TL.onpointerup=TL.onpointercancel=function(){if(ed){ed=null;wc=null;commit()}down=false};
document.querySelectorAll("#nv button").forEach(function(b){b.onclick=function(){var A=$("app"),o=A.classList.contains("open");if(o&&tab===b.dataset.tab){A.classList.remove("open");return}setTab(b.dataset.tab);A.classList.add("open")}});
document.querySelectorAll("[data-k]").forEach(function(e){e.addEventListener("input",function(){var k=e.dataset.k;S[k]=e.type==="checkbox"?e.checked:e.type==="range"?+e.value:e.value;if(k==="script")wc=null;var o=e.nextElementSibling;if(o&&o.tagName==="OUTPUT")o.textContent=e.value});e.addEventListener("change",commit)});
document.querySelectorAll("[data-s]").forEach(function(b){b.onclick=function(){S[b.dataset.s]=b.dataset.v;commit()}});
$("mp").oninput=function(){minP=+this.value;this.nextElementSibling.textContent=f1(minP)+" s"};$("bn").oninput=function(){bestN=+this.value;this.nextElementSibling.textContent=bestN+" s"};
$("btr").onclick=function(){var L=detectCuts();if(!L){ask("Tira os silêncios");return}if(!L.length){toast("Nada a cortar: a fala já está limpa.");return}crOpen(L)};$("bbs").onclick=function(){ask("Deixe só os melhores "+bestN+" segundos")};$("brs").onclick=function(){if(!hasV)return toast("Adicione um vídeo primeiro.");restore();commit();toast("Vídeo completo restaurado.")};
$("tia").onclick=function(){if(!hasV)return toast("Adicione um vídeo primeiro.");if(addT($("ti").value)){$("ti").value="";commit();toast("Título adicionado.")}else toast("Escreva o texto do título.")};
$("af").onsubmit=function(e){e.preventDefault();var q=$("aq").value.trim();if(!q)return;$("aq").value="";ask(q)};
document.querySelectorAll("#qp button").forEach(function(b){b.onclick=function(){ask(b.dataset.q)}});
document.addEventListener("keydown",function(e){var tg=e.target.tagName;if(tg==="INPUT"||tg==="TEXTAREA")return;var m=e.metaKey||e.ctrlKey;if(m&&e.key.toLowerCase()==="a"&&hasV&&words().length){e.preventDefault();cAll();return}if(m&&e.key.toLowerCase()==="z"){e.preventDefault();go(e.shiftKey?1:-1)}else if(e.code==="Space"){e.preventDefault();playing?pause():play()}else if(e.key==="s"||e.key==="S")splitAt(t);else if(e.key==="Delete"||e.key==="Backspace")del()});
/* ===== mídia: áudio extra, filtros, camada extra, capa, conferência ===== */
var AB={},PV=null,MS=[],MG=null,mRef=null,CVimg=null,FXOK=(function(){try{var c=document.createElement("canvas").getContext("2d");c.filter="grayscale(1)";return c.filter==="grayscale(1)"}catch(e){return false}})();
var FXP={none:{},viv:{co:12,sa:35,br:4},cin:{co:18,sa:-12,te:-14,vg:35},que:{te:30,sa:10,br:4},fri:{te:-30,sa:-6},pb:{sa:-100,co:14},vin:{sa:-28,te:20,co:-8,vg:30},sua:{co:-14,br:8,sa:-10}};
var FXN=[["none","Original"],["viv","Vívido"],["cin","Cinema"],["que","Quente"],["fri","Frio"],["pb","P&B"],["vin","Vintage"],["sua","Suave"]];
function dlF(b,nm){(window.claude&&claude.use?claude.use("downloads"):Promise.resolve(null)).then(function(d){if(!d){var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=nm;a.click();setTimeout(function(){try{URL.revokeObjectURL(a.href)}catch(e){}},60000);return}return d.save({filename:nm,data:b})}).catch(function(){toast("Não foi possível salvar.")})}
/* fades */
function fadeF(){var e=et(V.currentTime||0),T=tot(),fi=+S.fi||0,fo=+S.fo||0,f=1;if(fi>0)f=Math.min(f,e/fi);if(fo>0)f=Math.min(f,(T-e)/fo);return Math.max(0,Math.min(1,f))}
/* filtros */
function fxP(fl){var main=fl===undefined;fl=fl||S.fl||{};var p=FXP[fl.p]||{},k=(fl.i==null?100:fl.i)/100,o={};["br","co","sa","te","sh","vg"].forEach(function(q){o[q]=(p[q]||0)*k+(+fl[q]||0)});if(main)qFx(o);return o}
var QCMP=false;
function qFx(o){o.shq=0;if(QCMP||!(S.sq||S.up2))return;var k=(S.qs==null?50:S.qs)/100,lock=S.idl!==0,br=0,co=0,sa=0,sh=0;if(S.sq){br+=3*k;co+=8*k;sa+=9*k;sh+=14*k}if(S.up2)sh+=18*k;if(lock){co=Math.min(co,8);sa=Math.min(sa,8);sh=Math.min(sh,26)}else{br*=1.5;co*=1.5;sa*=1.5;sh*=1.5}o.br+=br;o.co+=co;o.sa+=sa;o.sh+=sh;o.shq=sh}
function fxZ(o){return !o.br&&!o.co&&!o.sa&&!o.te&&!o.sh&&!o.vg}
function FXp(c){var o=fxP();if(FXOK&&(o.br||o.co||o.sa))c.filter="brightness("+(1+o.br/100)+") contrast("+(1+o.co/100)+") saturate("+(1+o.sa/100)+")"}
function fxSharp(c,a){try{var w=c.canvas.width,h=c.canvas.height,im=c.getImageData(0,0,w,h),s=im.data,o=new Uint8ClampedArray(s),k=a*.9;for(var y=1;y<h-1;y++)for(var x=1;x<w-1;x++){var i=(y*w+x)*4;for(var q=0;q<3;q++){var v=s[i+q],n=s[i+q-4]+s[i+q+4]+s[i+q-w*4]+s[i+q+w*4];o[i+q]=v+k*(4*v-n)}}im.data.set(o);c.putImageData(im,0,0)}catch(e){}}
function FXq(c,w,h,o,main){if(fxZ(o))return;c.save();
if(!FXOK){if(o.br){c.globalAlpha=Math.min(.5,Math.abs(o.br)/100*1.2);c.fillStyle=o.br>0?"#fff":"#000";c.fillRect(0,0,w,h);c.globalAlpha=1}if(o.sa<0){c.globalCompositeOperation="saturation";c.globalAlpha=Math.min(1,-o.sa/100);c.fillStyle="#808080";c.fillRect(0,0,w,h)}c.globalCompositeOperation="source-over";c.globalAlpha=1}
if(o.te){c.globalCompositeOperation="soft-light";c.globalAlpha=Math.min(1,Math.abs(o.te)/60);c.fillStyle=o.te>0?"#ff9a2e":"#2e8fff";c.fillRect(0,0,w,h)}
if(o.vg){c.globalCompositeOperation="source-over";c.globalAlpha=1;var g=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.25,w/2,h/2,Math.max(w,h)*.7);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,0,"+Math.min(.9,o.vg/100*1.1)+")");c.fillStyle=g;c.fillRect(0,0,w,h)}
c.restore();var sh0=o.sh-((playing&&!exp)?(o.shq||0):0);if(main&&sh0>0)fxSharp(c,sh0/100)}
var FXF=null,FXk="";
function fxFrame(){if(!hasV||!V.src||FXk===V.src)return;FXk=V.src;FXF=null;var v=document.createElement("video"),dn=false;v.muted=true;v.playsInline=true;v.setAttribute("playsinline","");v.preload="auto";
function fin(){if(dn)return;dn=true;try{if(v.videoWidth){var c=document.createElement("canvas");c.width=144;c.height=192;var g=c.getContext("2d"),k=Math.max(144/v.videoWidth,192/v.videoHeight);g.drawImage(v,(144-v.videoWidth*k)/2,(192-v.videoHeight*k)/2,v.videoWidth*k,v.videoHeight*k);FXF=c;var gg=$("mfg");if(gg)gg._vt=null;fxThumbs()}}catch(e){}try{v.removeAttribute("src");v.load()}catch(e){}}
v.addEventListener("loadeddata",function(){try{var d=v.duration||2;v.currentTime=Math.max(0,Math.min(d*.35,d-.1))}catch(e){fin()}});v.addEventListener("seeked",fin);v.addEventListener("error",function(){dn=true});setTimeout(fin,6000);v.src=V.src;try{v.load()}catch(e){}}
function fxThumbs(){var g=$("mfg");if(!g)return;if(!g.children.length){FXN.forEach(function(q){var b=document.createElement("button");b.type="button";b.dataset.flp=q[0];b.setAttribute("aria-label","Filtro "+q[1]);b.innerHTML='<canvas width="144" height="192"></canvas><span>'+q[1]+'</span>';g.appendChild(b)})}
if(!hasV||!V.videoWidth||tab!=="an")return;fxFrame();var SR=FXF||(V.readyState>1?V:null);if(!SR)return;var SW=SR.videoWidth||SR.width,SH=SR.videoHeight||SR.height,vt=FXF?-1:V.currentTime;if(g._vt===vt&&g._n===S.id&&g._f===!!FXF)return;g._vt=vt;g._n=S.id;g._f=!!FXF;g.querySelectorAll("button").forEach(function(b){var cv=b.firstChild,c=cv.getContext("2d"),s=Math.max(144/SW,192/SH),o=fxP({p:b.dataset.flp,i:100});c.clearRect(0,0,144,192);if(FXOK&&(o.br||o.co||o.sa))c.filter="brightness("+(1+o.br/100)+") contrast("+(1+o.co/100)+") saturate("+(1+o.sa/100)+")";c.drawImage(SR,(144-SW*s)/2,(192-SH*s)/2,SW*s,SH*s);c.filter="none";FXq(c,144,192,o,0)})}
/* camada extra */
function PIPd(){if(!PV||!S.pp)return;var p=S.pp,iw=PV.videoWidth||PV.naturalWidth,ih=PV.videoHeight||PV.naturalHeight;if(!iw||!ih)return;var w=W0*p.s/100,h=w*ih/iw;X.save();X.globalAlpha=Math.max(.05,p.o/100);X.translate(W0*p.x/100,H0*p.y/100);rrC(X,-w/2,-h/2,w,h,14);X.clip();try{X.drawImage(PV,-w/2,-h/2,w,h)}catch(e){}X.restore()}
/* áudio extra */
function mStop(){MS.forEach(function(s){try{s.stop()}catch(e){}});MS=[];mRef=null}
function mStart(){mStop();if(!hasV||!S.au||!S.au.length||!AC)return;audio();if(!AC||!GN||!DST)return;if(!MG){MG=AC.createGain();MG.connect(GN);MG.connect(DST)}var e0=et(V.currentTime);S.au.forEach(function(c){var b=AB[c.id];if(!b)return;var off=e0-c.s;if(off>=b.duration)return;var s=AC.createBufferSource();s.buffer=b;var g=AC.createGain();g.gain.value=(c.v==null?100:c.v)/100;s.connect(g);g.connect(MG);s.start(AC.currentTime+Math.max(0,-off),Math.max(0,off));MS.push(s)});mRef={c:AC.currentTime,e:e0}}
var _pl=play,_pa=pause;play=function(){_pl();if(hasV)mStart()};pause=function(){_pa();mStop()};
function audUp(){if(MG)MG.gain.value=S.mu?0:fadeF();if(playing&&mRef&&AC&&Math.abs(AC.currentTime-mRef.c+mRef.e-et(V.currentTime))>.3)mStart();
if(PV&&PV.tagName==="VIDEO"&&PV.duration){var e=et(V.currentTime)%PV.duration;if(playing){if(PV.paused)PV.play().catch(function(){});if(Math.abs(PV.currentTime-e)>.35)PV.currentTime=e}else{if(!PV.paused)PV.pause();if(Math.abs(PV.currentTime-e)>.1)PV.currentTime=e}}}
function aDec(buf,ctx){return new Promise(function(r,j){var p=ctx.decodeAudioData(buf,r,j);if(p&&p.catch)p.catch(j)})}
async function aAdd(f){if(!hasV)return toast("Adicione um vídeo primeiro.");if(f.size>2e8)return toast("Arquivo de áudio grande demais.");try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();var b=await aDec(await f.arrayBuffer(),AC),id="a"+Date.now();AB[id]=b;S.au=S.au||[];S.au.push({id:id,n:f.name.slice(0,28),s:Math.round(et(V.currentTime)*10)/10,v:100});commit();if(playing)mStart();toast("Áudio adicionado no cursor.")}catch(e){toast("Não consegui abrir este áudio.")}}
function wavEnc(ab){var n=ab.length,ch=ab.numberOfChannels,sr=ab.sampleRate,buf=new ArrayBuffer(44+n*ch*2),v=new DataView(buf),w=function(o,s){for(var i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};w(0,"RIFF");v.setUint32(4,36+n*ch*2,true);w(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,ch,true);v.setUint32(24,sr,true);v.setUint32(28,sr*ch*2,true);v.setUint16(32,ch*2,true);v.setUint16(34,16,true);w(36,"data");v.setUint32(40,n*ch*2,true);var d=[];for(var c=0;c<ch;c++)d.push(ab.getChannelData(c));var o=44;for(var i=0;i<n;i++)for(c=0;c<ch;c++){var x=Math.max(-1,Math.min(1,d[c][i]));v.setInt16(o,x<0?x*32768:x*32767,true);o+=2}return new Blob([buf],{type:"audio/wav"})}
async function aRender(){var sr=44100,T=Math.max(.1,tot()),oc=new OfflineAudioContext(2,Math.ceil(T*sr),sr),src=await aDec(await FILE.arrayBuffer(),oc),mg=oc.createGain();mg.connect(oc.destination);var fi=+S.fi||0,fo=+S.fo||0;mg.gain.setValueAtTime(fi>0?0:1,0);if(fi>0)mg.gain.linearRampToValueAtTime(1,fi);if(fo>0){mg.gain.setValueAtTime(1,Math.max(fi,T-fo));mg.gain.linearRampToValueAtTime(0,T)}
var pos=0;S.segs.forEach(function(g){var sp=g.sp||1,s=oc.createBufferSource();s.buffer=src;s.playbackRate.value=sp;var gg=oc.createGain();gg.gain.value=g.vol==null?1:g.vol;s.connect(gg);gg.connect(mg);s.start(pos,g.a,g.b-g.a);pos+=(g.b-g.a)/sp+(g.hold||0)});
(S.au||[]).forEach(function(c){var b=AB[c.id];if(!b)return;var s=oc.createBufferSource();s.buffer=b;var gg=oc.createGain();gg.gain.value=(c.v==null?100:c.v)/100;s.connect(gg);gg.connect(mg);s.start(c.s)});
return oc.startRendering()}
async function aExtract(){if(!hasV||!FILE)return toast("Adicione um vídeo primeiro.");var bt=$("aex");bt.disabled=true;toast("Extraindo áudio…");try{var ab=await aRender();dlF(wavEnc(ab),(S.name||"cutai")+"-audio.wav");toast("Áudio extraído.")}catch(e){toast("Este vídeo não tem áudio para extrair.")}bt.disabled=false}
/* capa */
function cvDraw(){var cv=$("cvp");if(!cv)return;var c=cv.getContext("2d"),w=cv.width,h=cv.height;c.clearRect(0,0,w,h);if(!CVimg){c.fillStyle="#222";c.fillRect(0,0,w,h);return}c.drawImage(CVimg,0,0,w,h);cvTxt(c,w,h)}
function cvTxt(c,w,h){var q=S.cv;if(!q||!q.tx)return;var sz=Math.round(w*.11);c.save();c.font="800 "+sz+"px Sora,system-ui,sans-serif";c.textAlign="center";c.textBaseline="middle";c.lineJoin="round";c.lineWidth=sz*.22;c.strokeStyle="#000";c.fillStyle="#fff";var words=q.tx.split(" "),L=[],cur="";words.forEach(function(x){var n=cur?cur+" "+x:x;if(c.measureText(n).width>w*.86&&cur){L.push(cur);cur=x}else cur=n});if(cur)L.push(cur);var y0=h*(q.py==null?50:q.py)/100-(L.length-1)*sz*.6;L.forEach(function(l,i){c.strokeText(l,w/2,y0+i*sz*1.2);c.fillText(l,w/2,y0+i*sz*1.2)});c.restore()}
function cvGrab(){if(!hasV)return toast("Adicione um vídeo primeiro.");var h1=S.hc,h2=S.ht;S.hc=true;S.ht=true;draw();var o=document.createElement("canvas");o.width=C.width;o.height=C.height;o.getContext("2d").drawImage(C,0,0);S.hc=h1;S.ht=h2;draw();CVimg=o;S.cv=Object.assign({tx:"",py:50},S.cv||{});S.cv.t=V.currentTime;commit();cvDraw();toast("Quadro escolhido para a capa.")}
function cvSave(){if(!CVimg)return toast("Escolha o quadro da capa.");var o=document.createElement("canvas");o.width=CVimg.width;o.height=CVimg.height;var c=o.getContext("2d");c.drawImage(CVimg,0,0);cvTxt(c,o.width,o.height);o.toBlob(function(b){if(b)dlF(b,(S.name||"cutai")+"-capa.png")},"image/png")}
/* conferência do arquivo exportado */
function vfy(b){try{var v=document.createElement("video"),u=URL.createObjectURL(b),e=tot(),fin=function(){var d=v.duration,ok=isFinite(d)&&Math.abs(d-e)<=Math.max(1.5,e*.08),m=$("xi");if(m)m.textContent=ok?"Conferido: "+f1(d)+" s, igual à prévia.":"Atenção: o arquivo tem "+f1(d)+" s e a prévia "+f1(e)+" s.";URL.revokeObjectURL(u)};v.preload="metadata";v.muted=true;v.onloadedmetadata=function(){if(v.duration===Infinity){v.onseeked=fin;v.currentTime=1e7}else fin()};v.onerror=function(){URL.revokeObjectURL(u)};v.src=u}catch(er){}}
/* 4K só quando o aparelho aguenta */
function bigOK(r){try{var k=r/Math.min(W0,H0),c=document.createElement("canvas");c.width=Math.round(W0*k);c.height=Math.round(H0*k);var x=c.getContext("2d");x.fillRect(0,0,4,4);return x.getImageData(0,0,1,1).data[3]===255}catch(e){return false}}
/* interface */
function mSet(i,v){var e=$(i);if(!e)return;if(e.type==="checkbox")e.checked=!!v;else if(e!==document.activeElement)e.value=v;var o=e.nextElementSibling;if(o&&o.tagName==="OUTPUT")o.textContent=e.value}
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
$("tfn").addEventListener("change",function(){var f=this.value;tt(function(T){T.f=f});try{document.fonts.load('800 40px "'+f+'"')}catch(e){}commit()});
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
$("gf").onclick=function(){var e=$("sw"),f=e.requestFullscreen||e.webkitRequestFullscreen;if(!f)return toast("Tela cheia não está disponível neste aparelho");try{var r=f.call(e);if(r&&r.catch)r.catch(function(){toast("Tela cheia não está disponível neste aparelho")})}catch(x){toast("Tela cheia não está disponível neste aparelho")}};
Array.prototype.forEach.call(document.querySelectorAll(".t"),function(h){var n=h.nextElementSibling;if(!n||!/\b(g|card)\b/.test(n.className))return;h.setAttribute("role","button");h.tabIndex=0;h.setAttribute("aria-expanded","true");var tg=function(){var c=h.classList.toggle("cl");h.setAttribute("aria-expanded",c?"false":"true")};h.onclick=tg;h.onkeydown=function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();tg()}}});
(function(){var $=function(i){return document.getElementById(i)},P=document.querySelector('.pa[data-p="cp"]'),G={"Legenda dinâmica":"s","Falas (toque para corrigir)":"f","Substituir":"f","Texto completo":"f","Estilo":"s","Cores e fonte":"n","Fonte, cores e espaçamento":"n","Ajustes":"s","Opacidade e brilho":"s","Editar palavras":"e","Posição e tamanho":"e"},g="g";
Array.prototype.forEach.call(P.children,function(el){if(el.id==="csub")return;if(el.classList.contains("t")){var k=el.textContent.trim();g=k.indexOf("Modelos")===0?"m":G[k]||g}el.dataset.g=g});P.dataset.sub="g";
$("csub").onclick=function(e){var b=e.target.closest("button");if(!b)return;P.dataset.sub=b.dataset.u;Array.prototype.forEach.call(this.children,function(x){x.setAttribute("aria-pressed",String(x===b))});$("pn").scrollTop=0};
$("shx").onclick=function(){$("app").classList.remove("open")};
(function(){function ovBar(cid,mid){var c=$(cid);if(!c)return;var busy=false;
function ovf(){if(busy)return;busy=true;var m=$(mid);if(!m){m=document.createElement("button");m.id=mid;m.type="button";m.setAttribute("aria-label","Mais ações");m.innerHTML='<svg class="i" viewBox="0 0 24 24"><path d="M5 12h.01M12 12h.01M19 12h.01"/></svg>Mais';c.appendChild(m);m.onclick=function(){var ex=[].filter.call(c.querySelectorAll("button.ov"),function(b){return!b.hidden});$("cxl").innerHTML=ex.map(function(b,i){return'<button type="button" class="edp" data-i="'+i+'">'+(b.querySelector("svg")?b.querySelector("svg").outerHTML:"")+'<span>'+(b.textContent.trim()||b.getAttribute("aria-label")||"Ação")+'</span></button>'}).join("");$("cxl").onclick=function(e){var q=e.target.closest("[data-i]");if(!q)return;$("cxd").close();ex[+q.dataset.i].click()};$("cxd").showModal()}}
var bs=[].slice.call(c.querySelectorAll("button")).filter(function(b){return b.id!==mid});bs.forEach(function(b){b.classList.remove("ov")});
var vis=bs.filter(function(b){return!b.hidden&&getComputedStyle(b).display!=="none"});
if(vis.length>5){vis.slice(4).forEach(function(b){b.classList.add("ov")});m.hidden=false}else m.hidden=true;
busy=false}
new MutationObserver(function(r){if(r.some(function(x){return x.target!==c||x.type==="childList"}))ovf()}).observe(c,{subtree:true,attributes:true,attributeFilter:["hidden","style"],childList:true});
setInterval(ovf,600);ovf()}
ovBar("ctx","cxm");ovBar("ctc","ctm")})();
var mq=matchMedia("(max-width:899.98px)");function place(){var u=$("ur");if(!u){u=document.createElement("div");u.id="ur"}$("h").insertBefore($("un"),$("ex"));$("h").insertBefore($("re"),$("ex"));u.remove();
if(!$("fs")){var fs=document.createElement("div");fs.id="fs";fs.innerHTML='<button class="ib" id="fb" type="button" aria-label="Quadro anterior"><svg class="i" viewBox="0 0 24 24"><path d="M11 6 5 12l6 6M19 6l-6 6 6 6"/></svg></button><button class="ib" id="ff" type="button" aria-label="Próximo quadro"><svg class="i" viewBox="0 0 24 24"><path d="M13 6l6 6-6 6M5 6l6 6-6 6"/></svg></button>';$("ct").appendChild(fs);fs.insertBefore($("asb"),$("fb"));var stp=function(d){if(!hasV)return;pause();V.currentTime=Math.max(0,Math.min(V.duration||0,V.currentTime+d/30));t=V.currentTime};$("fb").onclick=function(){stp(-1)};$("ff").onclick=function(){stp(1)}}}
place();(mq.addEventListener?mq.addEventListener("change",place):mq.addListener(place))})();
(function(){var en=document.getElementById("en"),row=document.getElementById("enr");if(en&&row){var old=en.closest(".r");row.appendChild(en);if(old&&old!==row&&!old.querySelector("input,select,button"))old.remove()}})();
(function(){function chips(p,list,map,d){var P=document.querySelector('.pa[data-p="'+p+'"]'),g=d,bar=document.createElement("div");bar.className="csub";list.forEach(function(x,i){var b=document.createElement("button");b.type="button";b.dataset.u=x[0];b.textContent=x[1];b.setAttribute("aria-pressed",String(i===0));bar.appendChild(b)});
Array.prototype.forEach.call(P.children,function(el){if(el.classList.contains("t"))g=map[el.textContent.trim()]||g;el.dataset.g=g});P.insertBefore(bar,P.firstChild);
function show(u){Array.prototype.forEach.call(P.children,function(el){if(el!==bar)el.classList.toggle("gh",el.dataset.g!==u)})}show(list[0][0]);
bar.onclick=function(e){var b=e.target.closest("button");if(!b)return;show(b.dataset.u);Array.prototype.forEach.call(bar.children,function(x){x.setAttribute("aria-pressed",String(x===b))});document.getElementById("pn").scrollTop=0}}
chips("cu",[["c","Cortes"],["v","Velocidade"]],{"Velocidade":"v"},"c");
chips("an",[["i","Efeitos"],["a","Animações"],["q","Enquadramento"]],{"Identidade visual da legenda":"i","Animações":"a","Enquadramento":"q","Movimento":"q"},"i")})();

/* ===== Etapa 2: cabeçalho, atalhos, gestos da linha do tempo ===== */
(function(){

$("hm").setAttribute("aria-label","Fechar projeto");$("hm").innerHTML='<svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>';
$("mai").onclick=function(){openTab("ai")};$("mtr").onclick=function(){$("fi").click()};$("mhp").onclick=function(){$("hp").click()};
/* latência do áudio: calibração manual por bipe + flash */
var LD=null,LDi=0,LDr=0;
function latStop(){clearInterval(LDi);cancelAnimationFrame(LDr);LDi=0}
function latOpen(){var a=latAC();if(!a)return toast("Este navegador não permite o teste de áudio.");try{a.resume()}catch(e){}
if(!LD){LD=document.createElement("div");LD.id="latd";LD.className="crv";LD.setAttribute("role","dialog");LD.setAttribute("aria-modal","true");LD.setAttribute("aria-label","Latência do áudio");document.body.appendChild(LD)}
var ms=LATM?LATM.ms:Math.round(AL()*1000),auto=Math.round(((a.outputLatency||0)+(a.baseLatency||0))*1000);
LD.hidden=false;LD.innerHTML='<div class="crc"><div class="crh"><b>Latência do áudio</b></div><p class="crs">Use com o fone que vai usar. Ajuste até o clarão da tela coincidir com o bipe que você ouve.</p><div id="latf" style="height:64px;border-radius:var(--r2);background:var(--s2);margin:8px 0"></div><label style="display:block;margin:8px 0">Atraso do clarão: <b id="latv">'+ms+' ms</b><input id="lati" type="range" min="0" max="600" step="10" value="'+ms+'" style="width:100%"></label><p class="crs">'+(auto>0?'O aparelho informa cerca de '+auto+' ms.':'Este aparelho não informa a latência; use o ajuste manual.')+'</p><div class="r"><button class="btn" data-l="auto" type="button">Usar automático</button><button class="btn" data-l="x" type="button">Cancelar</button><button class="btn pr" data-l="ok" type="button">Salvar</button></div></div>';
var f=LD.querySelector("#latf"),sl=LD.querySelector("#lati"),T=0;
function beep(){var o=a.createOscillator(),g=a.createGain();o.frequency.value=1000;g.gain.value=.25;o.connect(g);g.connect(a.destination);T=a.currentTime+.15;o.start(T);o.stop(T+.06)}
function tick(){var d=(+sl.value)/1000;f.style.background=T&&a.currentTime>=T+d&&a.currentTime<T+d+.09?"var(--white)":"var(--s2)";LDr=requestAnimationFrame(tick)}
latStop();beep();LDi=setInterval(beep,1100);tick();
sl.oninput=function(){LD.querySelector("#latv").textContent=sl.value+" ms"};
LD.onclick=function(e){var b=e.target.closest("[data-l]");if(!b)return;var k=b.dataset.l;latStop();LD.hidden=true;
if(k==="ok"){LATM={ms:+sl.value,at:Date.now()};LATneed=false;try{localStorage.setItem(LATK,JSON.stringify(LATM))}catch(x){}toast("Latência salva: "+sl.value+" ms.")}
else if(k==="auto"){LATM=null;LATneed=false;try{localStorage.removeItem(LATK)}catch(x){}toast("Usando a latência informada pelo aparelho.")}}}
$("mlt").onclick=latOpen;

/* tempo no transporte */
var ct=$("ct"),gf=$("gf"),tm=$("tm"),box=document.createElement("div");box.id="tl0";ct.insertBefore(box,ct.firstChild);box.appendChild(gf);box.appendChild(tm);
/* pinça, inércia e ímã */
var ptr={},d0=0,z0=PXS,vel=0,lastX=0,lastT=0,inr=0,wasEd=false;
function buzz(){try{navigator.vibrate&&navigator.vibrate(6)}catch(e){}}
function stopInr(){if(inr){cancelAnimationFrame(inr);inr=0}}
function bounds(){var b=[];S.segs.forEach(function(g){b.push(g.a,g.b)});return b}
var lastSnap=-1;
function magnet(){if(!hasV||playing)return;var th=6/PXS,cur=V.currentTime,best=-1,bd=th;bounds().forEach(function(x){var d=Math.abs(x-cur);if(d<bd){bd=d;best=x}});if(best>=0){if(best!==lastSnap)buzz();lastSnap=best;V.currentTime=best;t=best}else lastSnap=-1}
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
var car=$("gcar"),tg=$("tgl");
function rb(){car.innerHTML="";Array.prototype.forEach.call(tg.querySelectorAll("[data-t]"),function(o){var b=document.createElement("button");b.type="button";b.setAttribute("aria-label","Modelo "+(o.getAttribute("aria-label")||o.dataset.t));b.setAttribute("aria-pressed",o.getAttribute("aria-pressed")||"false");var cv=o.querySelector("canvas");if(cv){var n=document.createElement("canvas");n.width=cv.width;n.height=cv.height;try{n.getContext("2d").drawImage(cv,0,0)}catch(e){}b.appendChild(n)}b.onclick=function(){o.click();setTimeout(rb,120)};car.appendChild(b)})}
new MutationObserver(function(){clearTimeout(rb.h);rb.h=setTimeout(rb,200)}).observe(tg,{childList:true,subtree:true,attributes:true,attributeFilter:["aria-pressed"]});
document.querySelector("#nv [data-tab=cp]").addEventListener("click",function(){setTimeout(rb,400)});rb();
/* substituir palavras em lote */
$("rgo").onclick=function(){var a=$("rfa").value.trim(),b=$("rfb").value.trim();if(!a)return toast("Digite a palavra.");if(!(S.tw&&S.tw.length))return toast("Gere as legendas antes.");var n=0,fa=nf(a);S.tw=S.tw.map(function(x){var core=x.w.replace(/[.,;:!?…*]+/g,"");if(nf(core)===fa){n++;return{w:x.w.replace(core,b),s:x.s,e:x.e}}return x});if(!n)return toast("Palavra não encontrada.");S.script=S.tw.map(function(x){return x.w}).join(" ");S.twS=S.script;wc=null;commit();toast(n+" trocada"+(n>1?"s":"")+".")};
})();

/* ===== Fase 2b: clipes de legenda, caixa na prévia, lista de falas ===== */
var CBn=null,CBr=null;
(function(){var ft=Object.getPrototypeOf(X).fillText;
function rec(c,tx,x,y,b){tx=String(tx);if(!tx.trim()||Math.abs(x)>1500)return;var m=c.measureText(tx),M=c.getTransform(),k=EK||1,a=-(S.rot||0)*Math.PI/180,co=Math.cos(a),si=Math.sin(a),L=x-m.actualBoundingBoxLeft,R=x+m.actualBoundingBoxRight,T=y-m.actualBoundingBoxAscent,B=y+m.actualBoundingBoxDescent;
[[L,T],[R,T],[R,B],[L,B]].forEach(function(p){var X1=(M.a*p[0]+M.c*p[1]+M.e)/k,Y1=(M.b*p[0]+M.d*p[1]+M.f)/k,dx=X1-b.cx,dy=Y1-b.cy,u=b.cx+dx*co-dy*si,v=b.cy+dx*si+dy*co;if(u<b.x0)b.x0=u;if(u>b.x1)b.x1=u;if(v<b.y0)b.y0=v;if(v>b.y1)b.y1=v});b.n++}
X.fillText=function(tx,x,y,m){var b=CBn;if(b){try{rec(this,tx,x,y,b)}catch(e){}}return ft.call(this,tx,x,y,m)}})();
var _cD=capD;capD=function(){var cx=W0*(S.cx==null?50:S.cx)/100,cy=H0*(S.cy?S.cy/100:({top:.24,center:.5,bottom:.7}[S.pos]||.7));X.save();if(S.rot){X.translate(cx,cy);X.rotate(S.rot*Math.PI/180);X.translate(-cx,-cy)}var opm=(S.op!=null&&S.op<100)?Math.max(.05,S.op/100):1;if(opm<1){var d0=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,"globalAlpha");Object.defineProperty(X,"globalAlpha",{configurable:true,get:function(){return d0.get.call(X)/opm},set:function(v){d0.set.call(X,v*opm)}});X.globalAlpha=1}if(S.gl>0&&TFS)X.filter="drop-shadow(0 0 "+(S.gl*.6)+"px "+S.ac+")";CBn=exp?null:{x0:1e9,y0:1e9,x1:-1e9,y1:-1e9,n:0,cx:cx,cy:cy};try{_cD()}finally{CBr=CBn&&CBn.n?CBn:null;CBn=null;delete X.globalAlpha}X.restore()};
(function(){
$("cc0").onclick=function(){cSel(-1)};$("cc6").onclick=function(){if(selAll)cSel(selC>=0?selC:0);else cAll()};$("gsa").onclick=cAll;$("cc1").onclick=cSplit;$("cc2").onclick=cMerge;$("cc3").onclick=cDup;$("cc5").onclick=function(){cDel()};
$("cc4").onclick=function(){openTab("cp");var b=document.querySelector("#csub [data-u=s]");if(b)b.click()};
setInterval(function(){["cc1","cc2","cc3"].forEach(function(i){var e=$(i);e.disabled=false;e.setAttribute("aria-disabled",String(selAll))});$("cc6").setAttribute("aria-pressed",String(selAll));var on=selC>=0;if($("app").classList.contains("selc")!==on)$("app").classList.toggle("selc",on)},150);
TL.addEventListener("pointerdown",function(){if(selC>=0)cSel(-1)},true);
/* arrastar e esticar clipe na faixa de legendas */
TK.addEventListener("pointerdown",function(e){if(!CP||!hasV)return;var r=TK.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(x<GW)return;for(var kq=0;kq<KT.length;kq++){var kb=KT[kq];if(x>=kb.x0-4&&x<=kb.x1+4&&y>=kb.y0-4&&y<=kb.y1+4){openTab(kb.k==="txt"?"tx":"cp");return}}var tt=OP(EP(t)+(x-r.width/2)/PXS),j=(y>=10&&y<=54)?clipAt(tt):-1;if(j<0){if(selC>=0)cSel(-1);return}
var W=words(),C=CL(),s0=W[C[j][0]].s,e0=W[C[j][1]-1].e,Px=function(q){return r.width/2+(EP(q)-EP(t))*PXS},mode="m";if(j===selC){if(Math.abs(x-Px(s0))<22)mode="l";else if(Math.abs(x-Px(e0))<22)mode="r"}
if(j!==selC||selAll){mat();cSel(j);if(!(t>=s0&&t<=e0)){t=s0+.05;try{V.currentTime=t}catch(_){}}}CDR={j:j,mode:mode,x0:e.clientX,s0:s0,e0:e0,moved:false};try{TK.setPointerCapture(e.pointerId)}catch(_){}},false);
TK.addEventListener("pointermove",function(e){if(!CDR)return;var d=(e.clientX-CDR.x0)/PXS;if(Math.abs(e.clientX-CDR.x0)>4)CDR.moved=true;if(!CDR.moved)return;var ns=CDR.s0,ne=CDR.e0;if(CDR.mode==="m"){ns+=d;ne+=d;var len=CDR.e0-CDR.s0,W=words(),C=CL(),i0=C[CDR.j][0],i1=C[CDR.j][1],lo=i0>0?W[i0-1].e+.02:0,hi=i1<W.length?W[i1].s-.02:dur;ns=Math.max(lo,Math.min(hi-len,ns));ne=ns+len}else if(CDR.mode==="l")ns+=d;else ne+=d;
var W2=words(),C2=CL(),k=CDR.j;
/* reaplica a partir dos tempos originais guardados no início */
if(!CDR.base){CDR.base=W2.map(function(x){return{w:x.w,s:x.s,e:x.e}})}S.tw=CDR.base.map(function(x){return{w:x.w,s:x.s,e:x.e}});wc=null;cTimes(k,ns,ne,true)},false);
TK.addEventListener("pointerup",function(){if(CDR){if(CDR.moved){S.twS=S.script;commit()}setTimeout(function(){CDR=null},0)}},false);
TK.addEventListener("pointercancel",function(){CDR=null},false);
/* caixa de seleção na prévia */
var sw=$("sw"),bx=document.createElement("div");bx.id="sbx";bx.hidden=true;bx.innerHTML='<button class="sx" type="button" aria-label="Excluir legenda"><svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button><button class="sr" type="button" aria-label="Girar"><svg class="i" viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5"/></svg></button><button class="ss" type="button" aria-label="Redimensionar"><svg class="i" viewBox="0 0 24 24"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg></button><button class="sm" type="button" aria-label="Mover"><svg class="i" viewBox="0 0 24 24"><path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/></svg></button>';sw.appendChild(bx);
function cyp(){return S.cy?S.cy:({top:24,center:50,bottom:70}[S.pos]||70)}
var sbm=document.createElement("div");sbm.id="sbm";sbm.hidden=true;sbm.innerHTML='<button type="button" data-sc="c">Este trecho</button><button type="button" data-sc="a">Todas</button><button type="button" data-sc="r" hidden>Redefinir</button>';sw.appendChild(sbm);
sbm.addEventListener("pointerdown",function(e){e.stopPropagation()});
sbm.addEventListener("click",function(e){e.stopPropagation();var b=e.target.closest("button");if(!b)return;var a=b.dataset.sc;if(a==="c"){selAll=false;toast("Mudanças valem só para este trecho.")}else if(a==="a"){selAll=true;toast("Mudanças valem para todas as legendas.")}else if(a==="r"){var K=cpoKey();if(K!=null&&S.cpo){delete S.cpo[K];commit();toast("Trecho voltou ao estilo geral.")}}sbk="";sync()});
var sbk="";window.CutAISb=function(){sbk=""};
var PBk="",PBb=null,PBc=null,PLj=-1,PLs="";window.CutAIPB=function(){PBk=""};
function blockBox(j){if(j==null||j<0||!hasV||exp)return null;var C=CL(),W=words();if(!C[j]||!W[C[j][0]])return null;var c=C[j],f=W[c[0]],l=W[c[1]-1];
var sg=[S.cap,S.dys,S.tpl,S.dyn,S.size,S.font,S.ls,S.lhm,S.per,S.cx,S.cy,S.pos,S.rot,S.sw,S.ent,S.an,S.hc,S.zk,JSON.stringify(S.cpo||0),W.length,j,f.s,l.e,f.w,l.w,W0,H0].join("|");if(sg===PBk)return PBb;
var ts=t,Xs=X,Es=EK,cb=CBr,bb=null,k;
try{if(!PBc){PBc=document.createElement("canvas");PBc.width=135;PBc.height=240}EK=.25;var px=PBc.getContext("2d");if(!px.__p){px.fillText=Xs.fillText;px.__p=1}X=px;
for(k=c[0];k<c[1];k++){var tp=Math.max(W[k].s+.01,Math.min(W[k].e-.01,W[k].s+.3));t=tp;px.setTransform(.25,0,0,.25,0,0);px.clearRect(0,0,W0,H0);CBr=null;capD();var q=CBr;if(q&&q.n){if(!bb)bb={x0:q.x0,y0:q.y0,x1:q.x1,y1:q.y1,cx:q.cx,cy:q.cy};else{bb.x0=Math.min(bb.x0,q.x0);bb.y0=Math.min(bb.y0,q.y0);bb.x1=Math.max(bb.x1,q.x1);bb.y1=Math.max(bb.y1,q.y1)}}}}
catch(e){bb=null}finally{t=ts;X=Xs;EK=Es;CBr=cb}
PBk=sg;PBb=bb;return bb}
window.__cutaiBB=function(){return blockBox(clipAt(t))};
function plc(){var vis=selC>=0&&hasV&&!exp,inb=clipAt(t),j=!vis?-1:selAll?(inb>=0?inb:PLj):selC,B=vis&&j>=0?blockBox(j):null;
if(!vis||!B){if(!bx.hidden){bx.hidden=true}if(!sbm.hidden)sbm.hidden=true;PLs="";return}
if(selAll&&inb>=0)PLj=inb;var on=selAll?inb>=0:inb===selC;
var r=sw.getBoundingClientRect(),k=r.width/W0,pd=8,bw=(B.x1-B.x0)*k+2*pd,bh=(B.y1-B.y0)*k+2*pd,w=Math.max(48,bw),h=Math.max(30,bh),x0=B.x0*k-pd-(w-bw)/2,y0=B.y0*k-pd-(h-bh)/2,
px=B.cx*k-x0,py=B.cy*k-y0,an=(S.rot||0)*Math.PI/180,co=Math.cos(an),si=Math.sin(an),m=14;
function hp(hx,hy){var dx=hx-px,dy=hy-py,sx=x0+px+dx*co-dy*si,sy=y0+py+dx*si+dy*co,ax=Math.min(r.width-m,Math.max(m,sx))-sx,ay=Math.min(r.height-m,Math.max(m,sy))-sy;return[hx+ax*co+ay*si,hy-ax*si+ay*co,sx+ax,sy+ay]}
var sx_=hp(-13,-13),sm_=hp(-13,h+13),ss_=hp(w+13,h+13),sr_=hp(w/2,-32);if(sr_[3]<62)sr_=hp(w/2,h+34);
var css="left:"+x0.toFixed(1)+"px;top:"+y0.toFixed(1)+"px;width:"+w.toFixed(1)+"px;height:"+h.toFixed(1)+"px;transform-origin:"+px.toFixed(1)+"px "+py.toFixed(1)+"px;transform:rotate("+(S.rot||0)+"deg)";
if(css!==PLs){PLs=css;bx.style.cssText=css;[[".sx",sx_],[".sm",sm_],[".ss",ss_],[".sr",sr_]].forEach(function(q){var e=bx.querySelector(q[0]);e.style.left=(q[1][0]-22).toFixed(1)+"px";e.style.top=(q[1][1]-22).toFixed(1)+"px";e.style.right="auto";e.style.bottom="auto";e.style.marginLeft="0"})}
if(bx.hidden)bx.hidden=false;bx.classList.toggle("fd",!on);
var K=cpoKey(),ho=!selAll&&K!=null&&!!(S.cpo&&S.cpo[K]),key=(selAll?1:0)+"|"+(ho?1:0);
if(key!==sbk){sbk=key;sbm.querySelector('[data-sc="c"]').setAttribute("aria-pressed",String(!selAll));sbm.querySelector('[data-sc="a"]').setAttribute("aria-pressed",String(selAll));sbm.querySelector('[data-sc="r"]').hidden=!ho}
if(sbm.hidden)sbm.hidden=false}
(function(){var c=document.getElementById("csub");if(!c)return;function f(){c.classList.toggle("ini",c.scrollLeft+c.clientWidth>=c.scrollWidth-4||c.scrollWidth<=c.clientWidth+2)}c.addEventListener("scroll",f,{passive:true});window.addEventListener("resize",f);setTimeout(f,300);setInterval(f,1000)})();
if(TM)window.__cutaiT={ex:function(){return exp?exp.state:null},tpls:function(){return Object.keys(TPI||{})},caps:function(){return[S.cap,S.tpl,S.dys,S.dyn]},col:function(k,v){S[k]=v;S[k+"Set"]=true;PBk="";draw()},mode:function(d){S.dyn=!!d;if(d){S.tpl="";S.dys=S.dys||"essi"}PBk="";try{sync()}catch(e){}draw()},mutTx:function(){if(S.tw&&S.tw[0])S.tw[0].w=S.tw[0].w+"x"},dyn:function(y){S.dyn=true;S.dys=y||"essi";S.tpl="";PBk="";try{sync()}catch(e){}draw()},mut:function(){var g=S.segs[S.segs.length-1];S.segs=S.segs.slice(0,-1).concat([{a:g.a,b:g.b-.2}])},cs:function(i){cSel(i)},pxs:function(){return PXS},big:function(f){if(f){EK=RK();C.width=Math.round(W0*EK);C.height=Math.round(H0*EK);PBk="";draw();return[C.width,C.height]}restoreC();PBk="";draw();return[C.width,C.height]},undo:function(){document.getElementById("un").click()},rk:function(){var k=RK();return{k:k,w:Math.round(W0*k),h:Math.round(H0*k)}},qset:function(sq,up,idl,qs){S.sq=sq?1:0;S.up2=up?1:0;S.idl=idl?1:0;S.qs=qs==null?50:qs;PBk="";sync();draw()},snapPx:function(o){return window.CutAISnap(o)},ph:function(){var r=TK.getBoundingClientRect();return KT.map(function(b){return{k:b.k,w:b.x1-b.x0,h:b.y1-b.y0,cx:r.left+(b.x0+b.x1)/2,cy:r.top+(b.y0+b.y1)/2}})},tlGeo:function(){var w=TL.clientWidth,Et=EP(t),P=function(x){return w/2+(EP(x)-Et)*PXS},rc=TL.getBoundingClientRect(),kc=TK.getBoundingClientRect(),o={GW:GW,left:rc.left,top:rc.top,w:w,VY:30,VH:64,AY:102,AH:40,clips:S.segs.map(function(g){return[P(g.a),P(g.b)]}),botoes:GB.map(function(b){return{k:b.k,x0:b.x0,x1:b.x1,y0:b.y0,y1:b.y1}})};if(selC>=0){var W=words(),C=CL();if(C[selC]){var s0=W[C[selC][0]].s,e0=W[C[selC][1]-1].e,Q=function(q){return kc.width/2+(EP(q)-Et)*PXS};o.cap={x0:kc.left+Q(s0),x1:kc.left+Q(e0),y:kc.top+32,s0:s0,e0:e0}}}return o},sty:function(c,tp){if(c)S.cap=c;S.tpl=tp||"";PBk=""},snap:function(nx,ny,w,h){return JSON.stringify([snapMove(nx,ny,blockBox(clipAt(t)),{width:w,height:h},false),blockBox(clipAt(t))])},eff:function(){return eff()},set:function(x,y,z){setEff(x,y,z)},w3:function(){return JSON.stringify(words().slice(0,4))+"|"+JSON.stringify(CL().slice(0,3))+"|t="+t},st:function(){return{segs:JSON.parse(JSON.stringify(S.segs)),tot:tot(),ep:EP(dur),n:S.tw?S.tw.length:0,words:words().length,blocks:CL().length,wsig:words().map(function(x){return x.w+"|"+x.s.toFixed(2)+"|"+x.e.toFixed(2)}).join(";"),hi:hi,hl:H.length}},sel:function(i){sel=i;selC=-1;sync()},th:function(){return[TH.length,!!TH.fromFallback]},lb:function(){return window.__lb||[]},op:function(e){return OP(e)},tl:function(){return{tot:tot(),epEnd:EP(dur),clips:S.segs.map(function(g){return[EP(g.a),EP(g.a)+(g.b-g.a)/(g.sp||1)]}),sk:EP(S.segs.length?S.segs[S.segs.length-1].b:0)}},lat:function(){return AL()},latx:function(){return latExtra()},need:function(){return LATneed},bb:function(){return blockBox(clipAt(t))},t:function(){return t},cl:function(){return clipAt(t)},n:function(){return CL().length}};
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
var G=null,P2={};
bx.addEventListener("pointerdown",function(e){e.stopPropagation();var r=sw.getBoundingClientRect(),E0=eff(),cx=r.left+r.width*E0.x/100,cy=r.top+r.height*E0.y/100;P2[e.pointerId]=[e.clientX,e.clientY];bx.setPointerCapture(e.pointerId);var kind=e.target.closest(".sx")?"x":e.target.closest(".sr")?"r":e.target.closest(".ss")?"s":"m";if(kind==="x")return;var ids=Object.keys(P2);if(ids.length===2){var a=P2[ids[0]],b=P2[ids[1]];G={k:"p",d0:Math.hypot(a[0]-b[0],a[1]-b[1])||1,a0:Math.atan2(b[1]-a[1],b[0]-a[0]),sz:E0.size,rot:S.rot||0};return}
G={k:kind,x0:e.clientX,y0:e.clientY,cx0:E0.x,cy0:E0.y,sz:E0.size,rot:S.rot||0,cx:cx,cy:cy,d0:Math.hypot(e.clientX-cx,e.clientY-cy)||1,a0:Math.atan2(e.clientY-cy,e.clientX-cx)}});
bx.addEventListener("pointermove",function(e){if(!(e.pointerId in P2)||!G)return;P2[e.pointerId]=[e.clientX,e.clientY];var r=sw.getBoundingClientRect(),ids=Object.keys(P2);
if(ids.length>=2&&G.k==="p"){var a=P2[ids[0]],b=P2[ids[1]],d=Math.hypot(a[0]-b[0],a[1]-b[1])||1,an=Math.atan2(b[1]-a[1],b[0]-a[0]);setEff(null,null,Math.round(Math.max(24,Math.min(90,G.sz*d/G.d0))));S.rot=Math.round(G.rot+(an-G.a0)*180/Math.PI);G.m=1;return}
if(G.k==="m"){var nx0=Math.max(5,Math.min(95,G.cx0+(e.clientX-G.x0)/r.width*100)),ny0=Math.max(8,Math.min(95,G.cy0+(e.clientY-G.y0)/r.height*100)),sn=snapMove(nx0,ny0,blockBox(clipAt(t)),r,e.altKey||GDo),gk=(sn.gx==null?"":"x"+sn.gx.toFixed(1))+(sn.gy==null?"":"y"+sn.gy.toFixed(1));if(gk&&gk!==GDk){try{navigator.vibrate&&navigator.vibrate(8)}catch(x){}}GDk=gk;setEff(Math.round(sn.x*10)/10,Math.round(sn.y*10)/10,null);gdShow(sn.gx,sn.gy,sn.lab,sn.lx,sn.ly);G.m=1}
else if(G.k==="s"){var d2=Math.hypot(e.clientX-G.cx,e.clientY-G.cy)||1,ns=Math.round(Math.max(24,Math.min(90,G.sz*d2/G.d0)));setEff(null,null,ns);gdShow(null,null,Math.round(ns/G.sz*100)+"%",50,50);G.m=1}
else if(G.k==="r"){var a2=Math.atan2(e.clientY-G.cy,e.clientX-G.cx),dg=Math.round(G.rot+(a2-G.a0)*180/Math.PI);var q45=Math.round(dg/45)*45;if(Math.abs(dg-q45)<4&&!e.altKey)dg=q45;if(dg!==S.rot&&dg===q45){try{navigator.vibrate&&navigator.vibrate(8)}catch(x){}}S.rot=dg;gdShow(null,null,dg+"°",50,6);G.m=1}});
function bu(e){delete P2[e.pointerId];if(Object.keys(P2).length)return;if(G&&G.m){commit()}G=null;gdHide()}
bx.addEventListener("pointerup",bu);bx.addEventListener("pointercancel",bu);bx.addEventListener("click",function(e){e.stopPropagation()});
bx.querySelector(".sx").addEventListener("click",function(e){e.stopPropagation();if(selAll){var j0=clipAt(t);selAll=false;if(j0>=0)selC=j0}cDel()});
/* lista de falas: horário e texto por legenda */
var gsig="";
GL2=function(){var el=$("gl"),W=words();var sg=S.script+"|"+W.length+"|"+(exOK(W)?S.gb.join(","):"")+"|"+S.per+"|"+S.dyn+"|"+W.reduce(function(a,x){return a+x.s+x.e},0).toFixed(2)+"|"+(S.hw?Object.keys(S.hw).length:0);if(sg===gsig)return;gsig=sg;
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
function buzz(n){try{navigator.vibrate&&navigator.vibrate(n||6)}catch(e){}}
pn.addEventListener("pointerdown",function(e){if(!CP||e.pointerType==="mouse")return;var r=pn.getBoundingClientRect();if(e.clientY-r.top>64||e.target.closest("input,textarea,select"))return;dg={y:e.clientY,t:performance.now(),dy:0,id:e.pointerId,v:0};pn.classList.add("dg");try{pn.setPointerCapture(e.pointerId)}catch(_){}});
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
function fin(f){if(done)return;done=true;try{w.terminate();URL.revokeObjectURL(u)}catch(e){}f()}
function next(){if(pos>=n)return fin(function(){res(out)});var cnt=Math.min(step,n-pos),c=ch.slice(pos*win,(pos+cnt)*win);w.postMessage({c:c,win:win},[c.buffer])}
w.onmessage=function(e){var r=e.data.r;out.set(r,pos);pos+=r.length;next()};
w.onerror=function(){fin(inline)};next()}catch(e){inline()}})}
(function(){
var root=document.documentElement,vv=window.visualViewport;
function kb(){var h=vv?Math.max(0,Math.round(window.innerHeight-vv.height-vv.offsetTop)):0;root.style.setProperty("--kb",(h>80?h:0)+"px")}
if(vv){vv.addEventListener("resize",kb);vv.addEventListener("scroll",kb)}
document.addEventListener("focusin",function(e){var t=e.target;if(!t.matches||!t.matches("input:not([type=range]):not([type=checkbox]):not([type=color]),textarea,select"))return;setTimeout(function(){try{t.scrollIntoView({block:"center",behavior:"smooth"})}catch(_){}},280)});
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
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("#ctc button,.acc,.pb");if(b)try{navigator.vibrate&&navigator.vibrate(4)}catch(_){}},true);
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
window.__cutai={T:{S:function(){return S},capD:capD,setT:function(v){t=v},cpoNow:cpoNow,eff:eff,setEff:setEff,words:words,X:function(){return X},fxP:fxP,mf:mf,dyL:dyL,hk:hk,setSel:function(v){selC=v},CL:CL,sync:function(){sync()},commit:function(){commit()},QC:function(v){QCMP=v}},st:function(){return{cx:S.cx,cy:S.cy,selC:selC}},CF:CF,SC:SC,snapW:snapW,cap:function(tt){var w=words(),P=dyP(w),p=null;for(var i=0;i<P.length;i++){if(P[i].s<=tt+.001)p=P[i];else break}return p?p.w.map(function(x){return x.w}).join(" "):""},set:function(tw){S.tw=tw;S.script=tw.map(function(x){return x.w}).join(" ");S.twS=S.script;wc=null;DPc=null;commit()}};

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
function baseY(){return{top:24,center:50,bottom:70}[S.pos]||70}
function hv(){return S.cy?Math.round(baseY()-S.cy):0}
function gallery(){try{tgal()}catch(e){}return TP.map(function(T){return'<button type="button" class="wzcard" data-t="'+T.id+'" aria-pressed="'+(S.tpl===T.id)+'"><canvas width="360" height="200"></canvas><small>'+T.n+'</small></button>'}).join("")}
function thumbs(){document.querySelectorAll("#wzg .wzcard").forEach(function(b){var src=document.querySelector('#tgl [data-t="'+b.dataset.t+'"] canvas'),c=b.querySelector("canvas");if(!src||!c)return;try{c.getContext("2d").drawImage(src,0,0,c.width,c.height)}catch(e){}})}
var TXP=null;function txStart(){if(S.tw&&S.tw.length)return Promise.resolve();if(TXP)return TXP;if(GENm||WB){q("gen").click();return Promise.resolve()}TXP=Promise.resolve(whisper()).catch(function(){}).then(function(){TXP=null});return TXP}
var PVP=false,TS=0,ATk="",PO=null,POk="",PVV=null,PVk="",pvR=0,SMP=["Essa","é","a","sua","legenda","em","movimento","no","seu","vídeo"];
function poster(){if(!hasV||!V.src||POk===V.src)return;POk=V.src;PO=null;var v=document.createElement("video"),dn=false;v.muted=true;v.playsInline=true;v.setAttribute("playsinline","");v.preload="auto";
var fin=function(){if(dn)return;dn=true;try{if(v.videoWidth){var c=document.createElement("canvas"),k=Math.min(1,540/v.videoWidth);c.width=Math.round(v.videoWidth*k);c.height=Math.round(v.videoHeight*k);c.getContext("2d").drawImage(v,0,0,c.width,c.height);PO=c}}catch(e){}try{v.removeAttribute("src");v.load()}catch(e){}};
v.addEventListener("loadeddata",function(){try{v.currentTime=Math.min(1,(v.duration||2)/3)}catch(e){fin()}});v.addEventListener("seeked",fin);v.addEventListener("error",function(){dn=true});setTimeout(fin,6000);v.src=V.src;try{v.load()}catch(e){}}
function pvPlay(){if(PVP)return;if(PVV&&PVV.paused){var p=PVV.play();if(p&&p.catch)p.catch(function(){})}}
function pvStart(){if(!hasV||!V.src)return;if(PVV&&PVk===V.src){pvPlay();return}pvStop();var v=document.createElement("video");v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.setAttribute("playsinline","");v.setAttribute("muted","");v.preload="auto";v.src=V.src;PVV=v;PVk=V.src;pvPlay()}
function pvStop(){if(PVV){try{PVV.pause();PVV.removeAttribute("src");PVV.load()}catch(e){}}PVV=null;PVk=""}
function pvUI(){var k=q("wzsk");if(!k)return;var p=q("wzpp"),m=q("wzmu"),t=q("wzts");if(PVV&&PVV.duration&&document.activeElement!==k)k.value=Math.round(PVV.currentTime/PVV.duration*1000);var a=PVP||(PVV&&PVV.paused)?"Tocar":"Pausar";if(p&&p.textContent!==a)p.textContent=a;var b=PVV&&!PVV.muted?"Som ligado":"Som desligado";if(m&&m.textContent!==b)m.textContent=b;if(t){var rw=words(),g=q("gen"),bz=g&&(g.disabled||!q("pg").hidden),h;if(rw.length)h="Legenda real pronta";else if(bz)h="Transcrevendo a fala… "+Math.round(GPV||0)+'% <button type="button" class="wzpb" id="wzcn">Cancelar</button>';else if(Date.now()-TS<2500)h="Preparando a transcrição…";else h=((q("gm")&&q("gm").textContent)||"A transcrição não terminou.")+' <button type="button" class="wzpb" id="wzrt">Tentar de novo</button>';if(t.dataset.h!==h){t.dataset.h=h;t.innerHTML=h}}}
function pvLoop(){if(st===4&&PVV&&S.segs&&S.segs.length&&!PVV.paused){var ct0=PVV.currentTime;if(segAt(ct0)<0){var nx=S.segs.filter(function(g){return g.a>ct0})[0];try{PVV.currentTime=nx?nx.a:S.segs[0].a}catch(e){}}}pv();try{pvUI()}catch(e){}if((st===1||st===4)&&!root.hidden)pvR=requestAnimationFrame(pvLoop)}
function pv(){var c=q("wzp2");if(!c||root.hidden)return;var sv=S.wf;try{var W=270,H=Math.round(W*H0/W0);if(c.height!==H){c.height=H;c.style.aspectRatio=W0+" / "+H0}var g=c.getContext("2d"),pw=PVV&&PVV.videoWidth&&PVV.readyState>1?PVV:null,lv=hasV&&V.videoWidth&&V.readyState>1,src=pw||(lv?V:PO),sw0=pw?pw.videoWidth:lv?V.videoWidth:(PO&&PO.width),sh0=pw?pw.videoHeight:lv?V.videoHeight:(PO&&PO.height);
g.fillStyle="#000";g.fillRect(0,0,c.width,c.height);
if(src&&sw0){var k=Math.max(c.width/sw0,c.height/sh0);g.drawImage(src,(c.width-sw0*k)/2,(c.height-sh0*k)/2,sw0*k,sh0*k)}else{poster();g.fillStyle="#888";g.font="13px system-ui";g.textAlign="center";g.fillText("Carregando prévia…",c.width/2,c.height/2)}
var T=S.tpl&&TPI[S.tpl]||(TP[0]&&TPI[TP[0].id]);if(!T){g.fillStyle="rgba(0,0,0,.55)";g.fillRect(0,c.height-46,c.width,46);g.fillStyle="#fff";g.font="600 13px system-ui";g.textAlign="center";g.fillText("Escolha um estilo abaixo",c.width/2,c.height-18);return}
var ct=pw?pw.currentTime:(performance.now()/1000)%4,rw=words(),ws,ak,tm,k2=-1,q2,L;
if(rw.length){L=rw;for(q2=0;q2<L.length;q2++){if(ct>=L[q2].s&&ct<L[q2].e){k2=q2;break}if(L[q2].e<=ct&&ct-L[q2].e<.35)k2=q2}if(k2<0)return;var gg=grpAt(L,Math.max(1,S.per||3),k2);ws=SC(L.slice(gg[0],gg[1]),L[gg[0]-1]);tm=ct;ak=k2-gg[0]}
else{var st0=.42,n=SMP.length,tc=ct%(n*st0+.8),per=Math.max(1,S.per||3);L=SMP.map(function(w,i){return{w:w,s:i*st0,e:i*st0+st0-.02}});for(q2=0;q2<n;q2++){if(tc>=L[q2].s&&tc<L[q2].e){k2=q2;break}if(L[q2].e<=tc&&tc-L[q2].e<.35)k2=q2}if(k2<0)return;var g0=Math.floor(k2/per)*per;ws=SC(L.slice(g0,Math.min(n,g0+per)),L[g0-1]);tm=tc;ak=k2-g0;S.wf=null}
tplRender(g,T,ws,Math.max(0,tm-ws[0].s),ws[ws.length-1].e+.35-tm,c.width,c.height,{tm:tm,ak:ak,cx:c.width*(S.cx==null?50:S.cx)/100,cy:c.height*(S.cy?S.cy/100:{top:.24,center:.5,bottom:.7}[S.pos]),B:S.size*1.2*c.width/W0,dec:S.tdec!==false});if(!rw.length){g.fillStyle="rgba(0,0,0,.6)";g.fillRect(0,0,c.width,22);g.fillStyle="#fff";g.font="600 11px system-ui";g.textAlign="center";g.fillText("Transcrevendo… prévia com texto de exemplo",c.width/2,15)}}catch(e){}finally{S.wf=sv}}
function draw(){navMark();side();q("wzt").textContent=TITLES[st];var b=q("wzb2"),h="";
if(st===0){var i=vinfo();if(hasV){h='<div class="wzbox good"><div class="wzbh"><span class="wzok"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg></span><div><b>Vídeo importado com sucesso!</b><small>'+fname()+'</small></div><button type="button" class="wzbtn" id="wzld">Trocar vídeo</button></div><dl class="wzdl"><div><dt>Duração</dt><dd>'+i.d+'</dd></div><div><dt>Resolução</dt><dd>'+i.r+' ('+i.o+')</dd></div>'+(FILE&&FILE.size?'<div><dt>Tamanho</dt><dd>'+fsz(FILE.size)+'</dd></div>':'')+(FILE&&FILE.type?'<div><dt>Formato</dt><dd>'+fmt0()+'</dd></div>':'')+'</dl><p class="wzhint">Para usar outro arquivo, clique em “Trocar vídeo” ou solte-o aqui.</p></div>'}else h='<div class="wzdrop" id="wzdr"><span class="wzlogo"><svg viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z"/></svg></span><b>Arraste um vídeo aqui</b><small>ou</small><button type="button" class="wzbtn y" id="wzld">Escolher vídeo…</button>'+(function(){try{return localStorage.getItem("cutai5")?'<button type="button" class="wzbtn" id="wzrs">Continuar projeto salvo</button>':""}catch(e){return""}})()+'</div>'}
if(st===1)h='<div class="wzprev"><canvas id="wzp2" width="270" height="480" aria-label="Prévia do vídeo com a legenda"></canvas><div class="wzpc2"><button type="button" class="wzpb" id="wzpp">Pausar</button><input type="range" id="wzsk" min="0" max="1000" value="0" aria-label="Posição do vídeo"><button type="button" class="wzpb" id="wzmu">Som desligado</button></div><div class="wzts" id="wzts" aria-live="polite"></div></div><div class="wzgal" id="wzg">'+gallery()+'</div><div class="wzbox"><div class="wzbh2"><b>Ajustar legenda</b><span class="wzpill">Prévia ao vivo</span></div><div class="wzadj"><div class="wzctl"><label class="wzr"><span>Altura da legenda <b id="wzhv">'+(hv()?Math.abs(hv())+"% "+(hv()>0?"mais alto":"mais baixo"):"padrão")+'</b></span><input type="range" id="wzh" min="-30" max="30" step="1" value="'+hv()+'"></label><div class="wzchips"><button type="button" class="wzchip" data-h="-10">Mais baixo</button><button type="button" class="wzchip" data-h="0">Padrão</button><button type="button" class="wzchip" data-h="10">Mais alto</button></div><label class="wzr"><span>Sincronia da legenda <b id="wzso">'+fo(S.so)+'</b></span><input type="range" id="wzsl" min="-0.5" max="0.5" step="0.05" value="'+(+S.so||0)+'"><small>Legenda antes da fala: mova para a direita. Depois da fala: para a esquerda.</small></label><button type="button" class="wzbtn" id="wzrh">Restaurar padrão</button></div></div></div>';
if(st===2)h=swr(xtra.sil,"wzx1","Remover silêncios e erros","Tira pausas, hesitações (hum, ahn) e palavras repetidas, e mantém o que você quis dizer.")+'<div class="wzopts">'+opt(!xtra.jc,"wzm","wzm1","Corte Normal","Cortes rápidos e diretos, com áudio e imagem sincronizados.")+opt(xtra.jc,"wzm","wzm2","J-Cut Profissional","A próxima fala pode começar antes da troca de imagem.",'<label class="wzr wzin"><span>Antecipação <b id="wzjv">'+xtra.jd.toFixed(2).replace(".",",")+' s</b></span><input type="range" id="wzjd" min="0.15" max="0.8" step="0.05" value="'+xtra.jd+'"></label>')+'</div>'+swr(xtra.zoom,"wzx2","Zoom dinâmico","Aproxima nas palavras de destaque.")+swr(xtra.q,"wzx3","Realçar cores","Contraste e saturação leves.");
if(st===3)h='<div class="wzst2"><b id="wzm">'+(ok[3]?"Pronto.":busy?"Preparando o seu vídeo…":"Tudo certo para começar.")+'</b><span id="wzpc">'+(ok[3]?"100%":"0%")+'</span></div><div class="wzbar"><div id="wzp"'+(ok[3]?' style="width:100%"':"")+'></div></div><ul class="wzl" id="wzl">'+STG.map(function(s,i){return'<li data-i="'+i+'" class="'+(ok[3]?"ok":"")+'"><i></i>'+s+'</li>'}).join("")+'</ul><p class="wzhint err" id="wze" hidden></p><div class="wzrowb"><button type="button" class="wzbtn y" id="wzgo"'+(busy?" disabled":"")+'>'+(ok[3]?"Processar de novo":"Iniciar")+'</button><button type="button" class="wzbtn" id="wzcx" hidden>Cancelar</button></div>';
if(st===4){var o1=Math.round(dur),f1=Math.round(tot()),nc=Math.max(0,(S.segs||[]).length-1);h='<div class="wzprev"><canvas id="wzp2" width="270" height="480" aria-label="Prévia do vídeo"></canvas><div class="wzpc2"><button type="button" class="wzpb" id="wzpp">Pausar</button><input type="range" id="wzsk" min="0" max="1000" value="0" aria-label="Posição do vídeo"><button type="button" class="wzpb" id="wzmu">Som desligado</button></div></div><dl class="wzdl"><div><dt>Original</dt><dd>'+mmss(o1)+'</dd></div><div><dt>Final</dt><dd>'+mmss(f1)+'</dd></div><div><dt>Cortado</dt><dd>'+mmss(Math.max(0,o1-f1))+'</dd></div><div><dt>Cortes</dt><dd>'+nc+'</dd></div></dl><div class="wzrowb"><button type="button" class="wzbtn y" id="wzex">Exportar</button><button type="button" class="wzbtn" id="wzed">Rever no editor</button></div>'}
b.innerHTML=h;
q("wzv").hidden=st===0;var n=q("wzn");n.hidden=st===4;n.disabled=busy||(st===0&&!hasV)||(st===3&&!ok[3]);n.textContent=st===2?"Processar":"Continuar";
clearInterval(pvT);cancelAnimationFrame(pvR);if(st===1&&hasV&&V.src&&ATk!==V.src&&!(S.tw&&S.tw.length)){ATk=V.src;TS=Date.now();try{audio()}catch(e){}setTimeout(function(){txStart()},400)}if(st===1||st===4){if(st===1)thumbs();pvStart();pvLoop()}else pvStop();try{rtSet()}catch(e){}}
function setS(i,s){var li=q("wzl")&&q("wzl").children[i];if(li)li.className=s}
function prog(p,m){var e=q("wzp");if(e)e.style.width=Math.min(100,p)+"%";if(q("wzpc"))q("wzpc").textContent=Math.round(Math.min(100,p))+"%";if(m!=null&&q("wzm"))q("wzm").textContent=m}
async function run(){try{audio();var _m=V.muted;V.muted=true;var _p=V.play();if(_p&&_p.then)_p.then(function(){V.pause();V.muted=_m}).catch(function(){V.muted=_m});else{V.pause();V.muted=_m}}catch(e){}busy=true;ok[3]=false;draw();q("wzgo").disabled=true;q("wzcx").hidden=false;q("wzcx").onclick=function(){WCAN=true};
var fail=function(m){busy=false;draw();var e=q("wze");if(e){e.hidden=false;e.textContent=m}};
try{
setS(0,"run");prog(2,"Preparando o seu vídeo…");if(!hasV)return fail("Adicione um vídeo primeiro.");await sleep(250);setS(0,"ok");
setS(1,"run");prog(8,"Analisando o áudio…");if(ANP)await Promise.race([ANP,sleep(8000)]);setS(1,"ok");
setS(2,"run");prog(15,"Transcrevendo a fala…");
if(!(S.tw&&S.tw.length)){var _pi=setInterval(function(){prog(15+(GPV||0)*.55,"Transcrevendo a fala…")},400);try{await txStart()}finally{clearInterval(_pi)}var T0=Date.now();
while(q("gen").disabled||!q("pg").hidden){prog(15+GPV*.55,"Transcrevendo a fala…");if(Date.now()-T0>9e5)return fail("A transcrição demorou demais. Tente de novo.");await sleep(400)}}
if(!(S.tw&&S.tw.length))return fail((q("gm").textContent||"Não consegui transcrever.")+" Nada foi marcado como concluído.");
setS(2,"ok");
setS(3,"run");prog(75,"Organizando as frases em blocos…");if(S.tpl&&TPI[S.tpl]){var T1=TPI[S.tpl];S.dys="";S.per=T1.per||3;S.dyn=false;commit();tfonts()}await sleep(250);setS(3,"ok");
setS(4,"run");prog(85,"Escolhendo as palavras em destaque…");S.zk=xtra.zoom;var z=q("zk");if(z)z.checked=xtra.zoom;
if(xtra.sil){var rr=smartCut();if(rr<0)rr=trim()}S.jc=xtra.jc?xtra.jd:0;if(xtra.q&&window.cutaiQ)window.cutaiQ(1);commit();setS(4,"ok");
setS(5,"run");prog(95,"Montando a prévia…");V.currentTime=0;await sleep(400);if(!(S.au&&S.au.length)){try{freshVideo()}catch(e9){}}setS(5,"ok");prog(100,"Pronto.");
ok[3]=true;busy=false;WZSNAP=sig();draw()
}catch(e){fail("Erro: "+(e&&e.message||e))}}
function navMark(){window.CutAIMark&&window.CutAIMark()}
var RT=["importar","estilo","extras","processar","pronto"],RTq=false,RTf=true;
function rtSet(){if(RTq)return;var d9=document.getElementById("db");if(d9&&!d9.hidden)return;var ed=window.CutAIEd,h=root.hidden?"#/editor/"+(ed?ed.tab():"cu"):"#/assistente/"+RT[st];if(location.hash===h)return;try{if(RTf)history.replaceState(null,"",h);else history.pushState(null,"",h)}catch(e){}RTf=false;navMark()}
window.CutAIRt=rtSet;document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-rc]");if(b&&window.CutAILib)window.CutAILib.abrir(b.dataset.rc,false)});
window.addEventListener("popstate",function(){var m=/^#\/(\w+)(?:\/(\w+))?/.exec(location.hash||""),r=m&&m[1],r2=m&&m[2];if(!r||busy)return;RTq=true;try{if(r==="editor"){if(!root.hidden)close();if(r2&&window.CutAIEd)window.CutAIEd.set(r2);return}var k=RT.indexOf(r==="assistente"?r2:r);if(k<0)return;if(root.hidden)open();st=hasV?Math.max(1,Math.min(k,ok[3]?4:3)):0;draw()}finally{RTq=false;navMark()}});
var WZSNAP="";function sig(){try{return JSON.stringify([S.segs,S.cpo||0,S.tw||0,S.wf||0,S.rl||0])}catch(e){return""}}
function open(){var db0=document.getElementById("db");if(db0&&location.hash!=="#/projetos")db0.hidden=true;st=hasV?1:0;ok[0]=hasV;root.hidden=false;draw()}
root.addEventListener("pointerdown",function(e){if(e.target.closest&&e.target.closest(".wzpc2"))return;pvPlay()},true);root.addEventListener("input",function(e){if(e.target&&e.target.id==="wzsk"&&PVV&&PVV.duration)PVV.currentTime=e.target.value/1000*PVV.duration});
window.CutAIWz={ocultar:function(){root.hidden=true;navMark()},passos:function(){return NAMES.map(function(n,i){return{n:n,i:i,ok:!!ok[i],ic:IC[i]}})},inicio:function(){var d0=document.getElementById("db");if(d0)d0.hidden=true;st=0;root.hidden=false;draw()},visivel:function(){return !root.hidden},editor:function(){if(hasV)close()},pronto:function(){return !!(hasV&&V.readyState>0)},abrir:function(i){if(!hasV)return;st=Math.max(1,Math.min(i==null?4:i,ok[3]?4:3));var d0=document.getElementById("db");if(d0)d0.hidden=true;root.hidden=false;draw();try{rtSet()}catch(e){}}};
function close(){root.hidden=true;try{rtSet()}catch(e){}navMark();if(GN&&!busy&&!PGLOCK&&!exp&&!(S.au&&S.au.length)){try{freshVideo()}catch(e9){}}clearInterval(pvT);cancelAnimationFrame(pvR);pvStop();var db0=document.getElementById("db");if(db0)db0.hidden=true}
function setH(v){v=+v;S.cy=v?Math.max(5,Math.min(95,baseY()-v)):0;var e=q("wzhv");if(e)e.textContent=v?Math.abs(v)+"% "+(v>0?"mais alto":"mais baixo"):"padrão";var r=q("wzh");if(r)r.value=v}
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
else if(t.dataset.t){var b=document.querySelector('#tgl [data-t="'+t.dataset.t+'"]');if(b)b.click();else{S.tpl=t.dataset.t;wc=null}document.querySelectorAll("#wzg [data-t]").forEach(function(x){x.setAttribute("aria-pressed",String(x.dataset.t===t.dataset.t))})}});
root.addEventListener("input",function(e){var i=e.target.id;if(i==="wzsl"){S.so=+e.target.value;q("wzso").textContent=fo(S.so)}if(i==="wzh")setH(e.target.value);if(i==="wzjd"){xtra.jd=+e.target.value;q("wzjv").textContent=xtra.jd.toFixed(2).replace(".",",")+" s"}});
root.addEventListener("change",function(e){var i=e.target.id;if(i==="wzsl"||i==="wzh")commit();if(i==="wzx1")xtra.sil=e.target.checked;if(i==="wzx2")xtra.zoom=e.target.checked;if(i==="wzx3")xtra.q=e.target.checked;if(i==="wzm1"||i==="wzm2"){xtra.jc=i==="wzm2";draw()}});
["dragover","dragenter"].forEach(function(n){root.addEventListener(n,function(e){if(e.target.closest&&e.target.closest("#wzdr")){e.preventDefault();q("wzdr").classList.add("hot")}})});
root.addEventListener("dragleave",function(){var d=q("wzdr");if(d)d.classList.remove("hot")});
root.addEventListener("drop",function(e){if(!(e.target.closest&&e.target.closest("#wzdr")))return;e.preventDefault();var f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0],fi=q("fi");if(!f||!/^video\//.test(f.type)||!fi)return;try{var dt=new DataTransfer();dt.items.add(f);fi.files=dt.files;fi.dispatchEvent(new Event("change",{bubbles:true}))}catch(x){}});
q("wzv").onclick=function(){if(!busy&&st>0){st--;draw()}};
q("wzn").onclick=function(){if(busy)return;ok[st]=true;if(st===2){st=3;draw();run();return}if(st<4){st++;draw()}};
var hb=q("wzb");if(!hb){hb=document.createElement("button");hb.id="wzb";hb.type="button";hb.className="acc wzhb";hb.textContent="Assistente";hb.setAttribute("aria-label","Voltar às etapas");q("ex").parentNode.insertBefore(hb,q("ex"))}
hb.onclick=open;
var eb=document.createElement("button");eb.type="button";eb.className="btn wzem";eb.textContent="Voltar às etapas";eb.onclick=function(e){e.stopPropagation();open()};
var em=q("em");if(em)em.appendChild(eb);
setInterval(function(){if(window.cutaiResumed&&hasV&&!busy){window.cutaiResumed=false;ok[0]=ok[1]=ok[2]=ok[3]=true;st=4;root.hidden=false;draw();return}if(root.hidden||busy)return;if(hasV&&!ok[0]){ok[0]=true;if(st===0){st=1}draw()}else if(!hasV&&ok[0]){ok[0]=false;st=0;draw()}},500);
open();
/* ===== Zonas seguras (só na tela, nunca no vídeo exportado) ===== */
var ZS=[{n:"Instagram",t:14,b:35,l:6,r:6},{n:"TikTok",t:13,b:25,l:6,r:18},{n:"Shorts",t:15,b:20,l:6,r:14}],zi=-1,zt=null,zo=document.createElement("div");
zo.id="zsf";zo.hidden=true;zo.setAttribute("aria-hidden","true");zo.innerHTML='<i class="zt"></i><i class="zb"></i><i class="zl"></i><i class="zr"></i><span class="zlb"></span>';
var sw=q("sw");if(getComputedStyle(sw).position==="static")sw.style.position="relative";sw.appendChild(zo);
function zlab(){var Z=ZS[zi],lb=zo.querySelector(".zlb");if(S.ar&&S.ar!=="9:16"){lb.textContent=Z.n+": guias valem para 9:16";return}
var y=S.cy?+S.cy:{top:24,center:50,bottom:70}[S.pos],bad=!S.tpl&&!S.dyn&&y!=null&&(y<Z.t||y>100-Z.b);lb.textContent=Z.n+(bad?" · legenda em área coberta":" · aproximado");lb.className="zlb"+(bad?" bad":"")}
function zap(){var Z=ZS[zi];zo.hidden=zi<0;if(zi<0){clearInterval(zt);return}
zo.querySelector(".zt").style.height=Z.t+"%";zo.querySelector(".zb").style.height=Z.b+"%";zo.querySelector(".zl").style.width=Z.l+"%";zo.querySelector(".zr").style.width=Z.r+"%";zlab()}
var zb=document.createElement("button");zb.id="zsb";zb.type="button";zb.className="btn wzhb";zb.textContent="Zonas";zb.setAttribute("aria-label","Zonas seguras das plataformas");zb.setAttribute("aria-pressed","false");
q("ex").parentNode.insertBefore(zb,q("wzb"));
zb.onclick=function(){zi=zi>=ZS.length-1?-1:zi+1;zb.setAttribute("aria-pressed",String(zi>=0));zb.textContent=zi<0?"Zonas":ZS[zi].n;clearInterval(zt);if(zi>=0)zt=setInterval(zlab,500);zap()};
})();

/* transições de corte (estava fora do escopo e quebrava ao carregar) */
(function(){var g=$("trg");function ss(){g.querySelectorAll("button").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.trv===(S.tr||"none")))});$("trd").value=S.trd||25;$("trdo").textContent=((S.trd||25)/100).toFixed(2).replace(".",",")+" s";$("tra").checked=!!S.trAll}
g.onclick=function(e){var b=e.target.closest("button");if(!b)return;S.tr=b.dataset.trv;commit();ss();if(hasV&&S.segs.length>1){t=Math.max(0,S.segs[1].a-.1);try{V.currentTime=t}catch(x){}play()}};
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
function card(rk,nm){return'<div class="rlc" data-rl="'+rk+'"><b>'+nm+'</b><div class="rlr"><button type="button" data-rk="b" aria-label="Negrito '+nm+'"><b>B</b></button><button type="button" data-rk="i" aria-label="Itálico '+nm+'"><i>I</i></button><button type="button" data-rk="ul" aria-label="Sublinhado '+nm+'"><u>U</u></button><button type="button" data-rk="u" aria-label="Maiúsculas '+nm+'">Aa</button><button type="button" data-rk="zm" aria-label="Menor '+nm+'">A\u2212</button><button type="button" data-rk="zp" aria-label="Maior '+nm+'">A+</button><input type="color" data-rk="c" value="#ffffff" aria-label="Cor '+nm+'"><button type="button" data-rk="r" aria-label="Redefinir '+nm+'">\u21ba</button></div></div>'}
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
setInterval(function(){tl.setAttribute("aria-valuemin","0");tl.setAttribute("aria-valuemax",String(Math.round(dur||0)));tl.setAttribute("aria-valuenow",String(Math.round((t||0)*10)/10));tl.setAttribute("aria-valuetext",(t||0).toFixed(1)+" de "+(dur||0).toFixed(1)+" segundos")},500);
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&$("app").classList.contains("open")&&!document.querySelector("dialog[open]")&&$("xs").hidden){var s=$("shx");if(s)s.click()}})})();
/* ===== Qualidade: Studio Quality, Upscale, Identity Lock ===== */
(function(){var c1=$("qa1"),c2=$("qa2"),c3=$("qa3"),hint=$("qah"),slot=$("qaslot");if(!c1)return;
slot.appendChild($("qcard"));var row=$("qsq").closest(".r");if(row)row.hidden=true;
function dim(){var k=RK();return Math.round(W0*k)+"\u00d7"+Math.round(H0*k)}
function qs(){c1.setAttribute("aria-pressed",String(!!S.sq));c2.setAttribute("aria-pressed",String(!!S.up2));c3.setAttribute("aria-pressed",String(S.idl!==0));
var on=[];if(S.sq)on.push("Studio Quality");if(S.up2)on.push("Upscale");if(on.length&&S.idl!==0)on.push("Identity Lock");
hint.textContent=on.length?"Ligado: "+on.join(" + ")+". Exporta em "+dim()+" px.":"Desligado. Exporta em "+dim()+" px.";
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
if(!E){wfbSync();box.innerHTML='<p class="hint" style="display:block;padding:12px;margin:0">Toque numa legenda no vídeo, ou numa fala da aba Falas, para editar as palavras dela.</p><div style="padding:0 12px 12px"><button class="btn" id="wpick" type="button" style="width:100%">Escolher a legenda deste momento</button></div>';pb.innerHTML='<p class="hint" style="display:block;padding:12px;margin:0">Escolha uma legenda para posicionar e redimensionar.</p>';return}
var o=cur(),n=ks().length,h='<div class="wchs">'+E.W.map(function(x){var k=String(hk(x.s));return'<button type="button" class="wch'+(S.wf&&S.wf[k]?' has':'')+'" data-k="'+k+'" aria-pressed="'+!!WS[k]+'">'+esc(x.w)+'</button>'}).join("")+'</div><div class="sg">'+btn("all","Todas")+btn("none","Nenhuma")+'</div>';
h+='<div class="sg" id="wscp" role="group" aria-label="Aplicar a">'+[["sel","Esta palavra"],["same","Todas iguais"],["dest","Destaques"],["main","Principais"]].map(function(p){return'<button type="button" data-sp="'+p[0]+'" aria-pressed="'+(SCP===p[0])+'">'+p[1]+'</button>'}).join("")+'</div>';
if(!n&&SCP!=="dest"&&SCP!=="main")h+='<p class="hint" style="display:block;padding:0 12px 12px;margin:0">Toque nas palavras que quer formatar.</p>';
else{
h+='<div class="sg wfmt">'+btn("b1","B",o.b===1,"font-weight:900")+btn("b0","Normal",o.b===0)+btn("i1","I",o.i===1,"font-style:italic;font-weight:700")+btn("i0","Reto",o.i===0)+btn("ul","U",o.ul===1,"text-decoration:underline")+'</div>';
h+='<div class="sg">'+btn("u1","ABC",o.u===1)+btn("u2","abc",o.u===2)+btn("u0","Original",!o.u)+'</div>';
h+='<div class="r wfr"><label for="wfn">Fonte</label><select class="sl" id="wfn" aria-label="Fonte das palavras" hidden><option value="">Padrão do estilo</option>'+WFN.map(function(f){return'<option'+(o.f===f?' selected':'')+'>'+f+'</option>'}).join("")+'</select></div><div class="wfl" role="listbox" aria-label="Fontes"><button type="button" class="wfc'+(!o.f?" on":"")+'" data-fc="">Padrão do estilo</button>'+WFN.map(function(f){return'<button type="button" class="wfc'+(o.f===f?" on":"")+'" data-fc="'+f+'" style="font-family:\''+f+'\',system-ui,sans-serif">'+f+'</button>'}).join("")+'</div>';
h+='<div class="r"><label>Cor</label><span class="wsw">'+COL.map(function(c){return'<button type="button" class="c" data-c="'+c+'" style="background:'+c+'" aria-label="Cor '+c+'" aria-pressed="'+(o.c===c)+'"></button>'}).join("")+'<input type="color" id="wcc" value="'+(o.c||"#ffffff")+'" aria-label="Cor personalizada"><input type="text" id="wch" maxlength="7" placeholder="#RRGGBB" aria-label="Cor em hexadecimal" value="'+(o.c||"")+'">'+btn("c0","Padrão",!o.c)+'</span></div>'+(REC.length?'<div class="r"><label>Recentes</label><span class="wsw" id="wrc">'+REC.map(function(c){return'<button type="button" class="c" data-c="'+c+'" style="background:'+c+'" aria-label="Cor recente '+c+'"></button>'}).join("")+'</span></div>':'')+'<div class="r"><label>Do vídeo</label><span class="wsw" id="wvc">'+vcols().map(function(c){return'<button type="button" class="c" data-c="'+c+'" style="background:'+c+'" aria-label="Cor do vídeo '+c+'"></button>'}).join("")+'</span></div>';
h+=rg("wsz","Tamanho",50,250,Math.round((o.z||1)*100),"%");
h+='<div style="padding:0 12px 12px"><button class="btn" data-a="clr" type="button" style="width:100%">Limpar formatação das palavras</button></div>'}
box.innerHTML=h;wfbSync();
var e=eff(),pk=Math.round(e.size/S.size*100);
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
else if(q==="c"){var cc=$("wcc");if(cc)cc.click();return}else if(q==="r"){upd(function(r){Object.keys(r).forEach(function(k){delete r[k]})})}
commit();redo()});
function wfbSync(){wfb.hidden=!sel()||S.hc}
box.addEventListener("click",function(e){var q=e.target.closest("[data-sp]");if(q){SCP=q.dataset.sp;redo();return}var c0=e.target.closest("[data-a=clr]");if(c0&&(SCP==="dest"||SCP==="main")){var rk=SCP==="dest"?"d":"m";if(S.rl)delete S.rl[rk];e.stopImmediatePropagation();toast("Papel redefinido.");commit();redo()}},true);
box.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
if(b.id==="wpick"){var j=clipAt(t);if(j>=0)cSel(j);else toast("Nenhuma legenda neste momento.");return}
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
box.addEventListener("change",function(e){var i=e.target.id;if(i==="wfn"){var f=e.target.value;upd(function(q){if(f)q.f=f;else delete q.f});ld();commit();redo()}else if(i==="wcc"){var c=e.target.value;rec(c);upd(function(q){q.c=c});commit();redo()}else if(i==="wch"){var hv=e.target.value.trim();if(hv&&hv[0]!=="#")hv="#"+hv;if(/^#[0-9a-fA-F]{6}$/.test(hv)){hv=hv.toLowerCase();rec(hv);upd(function(q){q.c=hv});commit();redo()}else toast("Use o formato #RRGGBB.")}else if(i==="wsz"){commit();redo()}});
function ld(){if(window.ensureFonts)try{ensureFonts()}catch(e){}[900,400].forEach(function(w){Object.keys(S.wf||{}).forEach(function(k){var f=S.wf[k].f;if(f)document.fonts.load(w+" 24px \""+f+"\"").catch(function(){})})})}
pb.addEventListener("input",function(e){var i=e.target.id,v=+e.target.value,u=e.target.nextElementSibling;if(!u)return;u.textContent=v+"%";if(i==="wpx")setEff(v,null,null);else if(i==="wpy")setEff(null,v,null);else if(i==="wpk")setEff(null,null,S.size*v/100)});
pb.addEventListener("change",function(e){if(/^wp[xyk]$/.test(e.target.id))commit()});
pb.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;if(b.dataset.sc){selAll=b.dataset.sc==="a";return redo()}var K=cpoKey();
if(b.id==="wpc"){setEff(50,null,null)}else if(b.id==="wpr"){if(K!=null&&S.cpo)delete S.cpo[K]}else return;commit();redo()});
setInterval(function(){if(selC<0||pb.contains(document.activeElement))return;var e=eff(),m={wpx:Math.round(e.x),wpy:Math.round(e.y),wpk:Math.round(e.size/S.size*100)};Object.keys(m).forEach(function(i){var r=$(i);if(r&&+r.value!==m[i]){r.value=m[i];r.nextElementSibling.textContent=m[i]+"%"}})},250);
var _s=sync;sync=function(){_s();ed()};render();
})();

/* ===== Falas: emojis automáticos, vícios de linguagem e arquivo .srt ===== */
(function(){
var EM={amor:"❤️",coracao:"❤️",feliz:"😊",felicidade:"😊",alegria:"😄",triste:"😢",chorar:"😭",riso:"😂",rir:"😂",dinheiro:"💰",grana:"💰",lucro:"📈",vendas:"📈",crescer:"📈",crescimento:"📈",fogo:"🔥",incrivel:"🤯",absurdo:"🤯",segredo:"🤫",ideia:"💡",dica:"💡",atencao:"⚠️",cuidado:"⚠️",erro:"❌",certo:"✅",verdade:"✅",sucesso:"🏆",campeao:"🏆",tempo:"⏰",hora:"⏰",casa:"🏠",carro:"🚗",viagem:"✈️",praia:"🏖️",sol:"☀️",chuva:"🌧️",comida:"🍔",cafe:"☕",festa:"🎉",parabens:"🎉",musica:"🎵",video:"🎬",camera:"🎥",celular:"📱",computador:"💻",trabalho:"💼",estudar:"📚",livro:"📚",forca:"💪",treino:"🏋️",saude:"🩺",dormir:"😴",sono:"😴",medo:"😨",raiva:"😡",pensar:"🤔",duvida:"🤔",olha:"👀",olhe:"👀",veja:"👀",aqui:"👇",link:"🔗",novo:"🆕",gratis:"🆓",presente:"🎁",estrela:"⭐",top:"🔝",rapido:"⚡",energia:"⚡",luz:"💡",mundo:"🌍",deus:"🙏",obrigado:"🙏",obrigada:"🙏"},
FL={ne:1,hum:1,hmm:1,ahn:1,eh:1,eee:1,ehh:1,uhm:1,tipo:1};
function nz(w){return String(w).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]/g,"")}
function need(){var W=words();if(!W.length){toast("Gere a legenda primeiro.");return null}return W}
$("gem").onclick=function(){var W=need();if(!W)return;var n=0,seen={},hasE=/\p{Extended_Pictographic}/u,N=W.map(function(x,i){var z=nz(x.w),e=EM[z];if(e&&!hasE.test(x.w)&&!(seen[z]!=null&&i-seen[z]<12)){seen[z]=i;n++;return{w:x.w+e,s:x.s,e:x.e}}return{w:x.w,s:x.s,e:x.e}});if(!n)return toast("Nenhuma palavra combinou com emoji.");setW(N);commit();toast(n+" emojis adicionados. Edite em Falas.")};
$("gfl").onclick=function(){var W=need();if(!W)return;var del=[];W.forEach(function(x,i){var z=nz(x.w);if(FL[z]&&!(z==="tipo"&&/^(de|do|da|um|uma|o|a)$/.test(nz((W[i+1]||{}).w||""))))del.push(i)});if(!del.length)return toast("Nenhum vício de linguagem encontrado.");if(del.length>=W.length)return;var left=W.length-del.length;if(S.gb)S.gb=S.gb.map(function(q){var d=0;del.forEach(function(i){if(i<q)d++});return q-d}).filter(function(q,ix,a){return q>=0&&q<left&&a.indexOf(q)===ix});setW(W.filter(function(_,i){return del.indexOf(i)<0}));S.gbN=S.tw.length;commit();toast(del.length+" palavras removidas da legenda.")};
$("gsr").onclick=function(){var W=need();if(!W)return;var C=CL(),T0=function(x){var v=et(x);return isFinite(v)?v:x},f=function(x){var ms=Math.round(Math.max(0,x)*1000),h=Math.floor(ms/36e5),m=Math.floor(ms%36e5/6e4),s2=Math.floor(ms%6e4/1e3);return[h,m,s2].map(function(v){return("0"+v).slice(-2)}).join(":")+","+("00"+ms%1e3).slice(-3)},out=C.map(function(c,j){var g=W.slice(c[0],c[1]);return(j+1)+"\n"+f(T0(g[0].s))+" --> "+f(T0(g[g.length-1].e))+"\n"+g.map(function(x){return x.w}).join(" ")+"\n"}).join("\n");dlF(new Blob([out],{type:"text/plain;charset=utf-8"}),(S.name||"legenda")+".srt");toast("Arquivo .srt gerado.")};
})();


/* menu Mais: título + uma linha de descrição por seção; Capa compacta (recolhida) e expande ao tocar */
(function(){var D={"Formato do vídeo":"Proporção para Reels, Feed ou Stories","Capa":"Escolha o quadro e o texto da capa","Ferramentas":"IA de edição e troca de vídeo","Aplicativo":"Tema, atalhos, latência do áudio e armazenamento"};
Array.prototype.forEach.call(document.querySelectorAll('.pa[data-p="pj"] .t'),function(h){var tx=h.textContent.trim();if(!D[tx]||h.querySelector(".tt"))return;h.innerHTML='<span class="tt"><b>'+tx+'</b><small>'+D[tx]+'</small></span>';if(tx==="Capa"&&h.onclick)h.onclick()})})();
})();
