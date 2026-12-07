(function(){
const cv=document.getElementById("cv"),ctx=cv.getContext("2d");
const XMIN=10,XMAX=1e5,YMIN=0.01,YMAX=1e4,INST=0.015;
const S={
 d:{Ir:160,tr:6,Isd:6,tsd:0.05,Ii:10},
 u:{Ir:630,tr:12,Isd:6,tsd:0.3,Ii:12},
 isc:6,tol:10,cab:50
};
const PRESETS={
 good:{d:{Ir:160,tr:6,Isd:6,tsd:0.05,Ii:10},u:{Ir:630,tr:12,Isd:6,tsd:0.3,Ii:12},isc:6,tol:10,cab:50},
 bad:{d:{Ir:250,tr:12,Isd:8,tsd:0.2,Ii:12},u:{Ir:400,tr:6,Isd:4,tsd:0.1,Ii:6},isc:12,tol:10,cab:35}
};
function trip(b,I){
 if(I<=b.Ir*1.05) return Infinity;
 const tl=b.tr*Math.pow(6*b.Ir/I,2);
 if(I>=b.Ii*b.Ir) return INST;
 if(I>=b.Isd*b.Ir) return Math.max(INST,Math.min(tl,b.tsd||INST));
 return tl;
}
function cableT(I){return S.cab>0?Math.pow(115*S.cab/I,2):Infinity}
let W,H,M={l:62,r:16,t:14,b:44};
function fit(){const r=cv.getBoundingClientRect(),d=window.devicePixelRatio||1;W=r.width;H=Math.round(W*0.62);cv.style.height=H+"px";cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0);draw()}
const lx=v=>Math.log10(v),X=i=>M.l+(lx(i)-lx(XMIN))/(lx(XMAX)-lx(XMIN))*(W-M.l-M.r),Y=t=>M.t+(1-(lx(t)-lx(YMIN))/(lx(YMAX)-lx(YMIN)))*(H-M.t-M.b);
const iX=x=>Math.pow(10,lx(XMIN)+(x-M.l)/(W-M.l-M.r)*(lx(XMAX)-lx(XMIN))),iY=y=>Math.pow(10,lx(YMIN)+(1-(y-M.t)/(H-M.t-M.b))*(lx(YMAX)-lx(YMIN)));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function grid(){
 ctx.fillStyle="#0d141f";ctx.fillRect(0,0,W,H);
 ctx.font="11px system-ui";ctx.textBaseline="middle";
 for(let e=1;e<=5;e++)for(let m=1;m<10;m++){const v=m*Math.pow(10,e);if(v<XMIN||v>XMAX)continue;const x=X(v);ctx.strokeStyle=m===1?"#2a3a52":"#162131";ctx.beginPath();ctx.moveTo(x,M.t);ctx.lineTo(x,H-M.b);ctx.stroke()}
 for(let e=-2;e<=4;e++)for(let m=1;m<10;m++){const v=m*Math.pow(10,e);if(v<YMIN||v>YMAX)continue;const y=Y(v);ctx.strokeStyle=m===1?"#2a3a52":"#162131";ctx.beginPath();ctx.moveTo(M.l,y);ctx.lineTo(W-M.r,y);ctx.stroke()}
 ctx.fillStyle="#8b9bb0";ctx.textAlign="center";
 for(let e=1;e<=5;e++){const v=Math.pow(10,e);ctx.fillText(v>=1000?(v/1000)+"k":v,X(v),H-M.b+14)}
 ctx.fillText("Current (A)",(W+M.l)/2,H-8);
 ctx.textAlign="right";for(let e=-2;e<=4;e++){const v=Math.pow(10,e);ctx.fillText(v<1?v:v,M.l-6,Y(v))}
 ctx.save();ctx.translate(14,H/2);ctx.rotate(-Math.PI/2);ctx.textAlign="center";ctx.fillText("Time (s)",0,0);ctx.restore();
}
function curvePts(fn){const pts=[];const N=700;for(let k=0;k<=N;k++){const I=Math.pow(10,lx(XMIN)+(lx(XMAX)-lx(XMIN))*k/N);const t=fn(I);pts.push([I,t])}return pts}
function stroke(fn,col,w,dash){
 ctx.strokeStyle=col;ctx.lineWidth=w;ctx.setLineDash(dash||[]);ctx.beginPath();let pen=false,prevI=0;
 const pts=curvePts(fn);
 pts.forEach(([I,t],k)=>{if(!isFinite(t)||t>YMAX*10){pen=false;return}const x=X(I),y=Y(clamp(t,YMIN/10,YMAX*10));
  if(!pen){ctx.moveTo(x,y);pen=true}else ctx.lineTo(x,y)});
 ctx.stroke();ctx.setLineDash([]);
}
function breakerPath(b,col){
 // draw with vertical edges at thresholds
 ctx.strokeStyle=col;ctx.lineWidth=2.4;ctx.beginPath();
 const I0=b.Ir*1.05;let started=false;
 const pts=[];
 const N=500;
 for(let k=0;k<=N;k++){const I=I0*Math.pow(XMAX/I0,k/N);pts.push(I)}
 pts.push(b.Isd*b.Ir*0.99999,b.Isd*b.Ir,b.Ii*b.Ir*0.99999,b.Ii*b.Ir);
 pts.sort((a,b)=>a-b);
 pts.forEach((I,k)=>{const t=trip(b,I);const x=X(I),y=Y(clamp(t,YMIN/10,YMAX*10));if(!started){ctx.moveTo(x,Y(YMAX*10));ctx.lineTo(x,y);started=true}else ctx.lineTo(x,y)});
 ctx.stroke();
}
function overlap(){
 // returns array of [I1,I2] intervals where not selective
 const out=[];let start=null;const N=1500;const k1=1-S.tol/100,k2=1+S.tol/100;
 let lastI=null;
 for(let k=0;k<=N;k++){
  const I=Math.pow(10,lx(XMIN)+(lx(XMAX)-lx(XMIN))*k/N);
  const td=trip(S.d,I),tu=trip(S.u,I);
  const bad=isFinite(td)&&(!isFinite(tu)?false:tu*k1<=td*k2);
  if(bad&&start===null)start=I;
  if(!bad&&start!==null){out.push([start,lastI]);start=null}
  lastI=I;
 }
 if(start!==null)out.push([start,XMAX]);
 return out;
}
function handles(){
 const h=[];
 const mk=(who,key,I,t,col)=>h.push({who,key,I,t,col});
 [["d","#38bdf8"],["u","#f97316"]].forEach(([w,c])=>{
  const b=S[w];
  mk(w,"Ir",b.Ir*1.05,b.tr*Math.pow(6/1.05,2),c);
  {const f=Math.min(6,b.Isd*0.8);mk(w,"tr",f*b.Ir,b.tr*Math.pow(6/f,2),c);}
  mk(w,"sd",b.Isd*b.Ir,b.tsd>0?b.tsd:INST*1.0001,c);
  mk(w,"Ii",b.Ii*b.Ir,0.03,c);
 });
 return h;
}
function draw(){
 grid();
 // overlap bands
 const ov=overlap();
 ctx.fillStyle="#ef444433";
 ov.forEach(([a,b])=>{ctx.fillRect(X(a),M.t,Math.max(2,X(b)-X(a)),H-M.t-M.b)});
 // cable
 if(S.cab>0)stroke(cableT,"#a78bfa",1.8,[6,4]);
 breakerPath(S.u,"#f97316");
 breakerPath(S.d,"#38bdf8");
 // isc
 const xi=X(S.isc*1000);ctx.strokeStyle="#22c55e";ctx.lineWidth=2;ctx.setLineDash([5,4]);ctx.beginPath();ctx.moveTo(xi,M.t);ctx.lineTo(xi,H-M.b);ctx.stroke();ctx.setLineDash([]);
 ctx.fillStyle="#22c55e";ctx.textAlign="left";ctx.fillText("Isc "+S.isc.toFixed(1)+" kA",Math.min(xi+6,W-110),M.t+10);
 // handles
 handles().forEach(h=>{const x=X(h.I),y=Y(clamp(h.t,YMIN,YMAX));ctx.fillStyle="#0a0e14";ctx.strokeStyle=h.col;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,7,0,7);ctx.fill();ctx.stroke()});
 ctx.strokeStyle="#2a3a52";ctx.lineWidth=1;ctx.strokeRect(M.l,M.t,W-M.l-M.r,H-M.t-M.b);
 report(ov);
}
function fmtI(I){return I>=1000?(I/1000).toFixed(2)+" kA":Math.round(I)+" A"}
function report(ov){
 const iscA=S.isc*1000;
 const td=trip(S.d,iscA),tu=trip(S.u,iscA);
 const inOv=ov.some(([a,b])=>iscA>=a&&iscA<=b);
 const limit=ov.length?ov[0][0]:null;
 const v=document.getElementById("verdict");
 let msg,cls;
 if(!ov.length){msg="Total selectivity up to "+fmtI(XMAX)+".";cls="ok"}
 else if(!inOv){msg="Selective at the study Isc ("+S.isc.toFixed(1)+" kA). Limit of selectivity: "+fmtI(limit)+".";cls="ok"}
 else {msg="Not selective at "+S.isc.toFixed(1)+" kA. Selectivity is lost from "+fmtI(limit)+".";cls="bad"}
 v.className="verdict "+cls;v.textContent=msg;
 let cabMsg="no cable";
 let cableBad=false;
 if(S.cab>0){
  // downstream trip curve must stay below cable curve up to Isc
  for(let k=0;k<=400;k++){const I=S.d.Ir*1.1*Math.pow(iscA/(S.d.Ir*1.1),k/400);if(I<S.d.Ir*1.1||I>iscA)continue;if(trip(S.d,I)>cableT(I)){cableBad=true;break}}
  cabMsg=cableBad?"cable NOT protected up to Isc":"cable protected up to Isc";
 }
 const f=t=>isFinite(t)?(t<1?(t*1000).toFixed(0)+" ms":t.toFixed(2)+" s"):"no trip";
 document.getElementById("results").innerHTML='<table class="t"><tr><th></th><th>Trip at Isc</th></tr><tr><td>Downstream</td><td class="mono">'+f(td)+'</td></tr><tr><td>Upstream</td><td class="mono">'+f(tu)+'</td></tr><tr><td>Overlap zones</td><td class="mono">'+(ov.length?ov.map(([a,b])=>fmtI(a)+" - "+(b>=XMAX?"max":fmtI(b))).join(", "):"none")+'</td></tr><tr><td>Cable</td><td class="mono" style="color:'+(cableBad?"#fca5a5":"#86efac")+'">'+cabMsg+'</td></tr></table>';
}
// controls
const ids={dIr:["d","Ir"],dTr:["d","tr"],dIsd:["d","Isd"],dTsd:["d","tsd"],dIi:["d","Ii"],uIr:["u","Ir"],uTr:["u","tr"],uIsd:["u","Isd"],uTsd:["u","tsd"],uIi:["u","Ii"]};
function sync(){
 Object.entries(ids).forEach(([id,[w,k]])=>{const el=document.getElementById(id);el.value=S[w][k];el.nextElementSibling.textContent=S[w][k]});
 [["isc",S.isc],["tol",S.tol],["cab",S.cab]].forEach(([id,v])=>{const el=document.getElementById(id);el.value=v;el.nextElementSibling.textContent=v})
}
Object.entries(ids).forEach(([id,[w,k]])=>document.getElementById(id).addEventListener("input",e=>{S[w][k]=+e.target.value;e.target.nextElementSibling.textContent=e.target.value;draw()}));
["isc","tol","cab"].forEach(id=>document.getElementById(id).addEventListener("input",e=>{S[id]=+e.target.value;e.target.nextElementSibling.textContent=e.target.value;draw()}));
document.querySelectorAll("[data-p]").forEach(b=>b.addEventListener("click",()=>{const p=JSON.parse(JSON.stringify(PRESETS[b.dataset.p]));Object.assign(S,p);sync();draw()}));
document.getElementById("png").addEventListener("click",()=>{const a=document.createElement("a");a.download="selectivity.png";a.href=cv.toDataURL("image/png");a.click()});
// dragging
let drag=null;
function pos(e){const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
cv.addEventListener("pointerdown",e=>{
 const [x,y]=pos(e);let best=null,bd=18;
 handles().forEach(h=>{const d=Math.hypot(X(h.I)-x,Y(clamp(h.t,YMIN,YMAX))-y);if(d<bd){bd=d;best=h}});
 if(best){drag={h:best}}else if(Math.abs(x-X(S.isc*1000))<10){drag={isc:true}}
 if(drag){cv.setPointerCapture(e.pointerId);e.preventDefault()}
});
cv.addEventListener("pointermove",e=>{
 const [x,y]=pos(e);
 if(!drag){const near=handles().some(h=>Math.hypot(X(h.I)-x,Y(clamp(h.t,YMIN,YMAX))-y)<14)||Math.abs(x-X(S.isc*1000))<8;cv.style.cursor=near?"grab":"default";return}
 const I=clamp(iX(x),XMIN,XMAX),t=clamp(iY(y),YMIN,YMAX);
 if(drag.isc){S.isc=clamp(Math.round(I/100)/10,0.2,100)}
 else{const {who,key}=drag.h,b=S[who];
  if(key==="Ir")b.Ir=clamp(Math.round(I/1.05/(b.Ir>=250?10:1))*(b.Ir>=250?10:1),who==="d"?16:100,who==="d"?1600:6300);
  if(key==="tr"){const f=Math.min(6,b.Isd*0.8);b.tr=clamp(Math.round(t/Math.pow(6/f,2)*2)/2,0.5,24)}
  if(key==="sd"){b.Isd=clamp(Math.round(I/b.Ir*2)/2,1.5,10);b.tsd=t<0.02?0:clamp(Math.round(t*20)/20,0,0.4)}
  if(key==="Ii")b.Ii=clamp(Math.round(I/b.Ir*2)/2,2,15);
 }
 sync();draw();
});
cv.addEventListener("pointerup",()=>{drag=null});
window.addEventListener("resize",fit);
sync();fit();
})();
