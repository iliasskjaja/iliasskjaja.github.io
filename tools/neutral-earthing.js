(function(){
const $=id=>document.getElementById(id);
const SEC=[1.5,2.5,4,6,10,16,25,35,50,70,95,120,150,185,240];
const INS=[6,10,16,20,25,32,40,50,63,80,100,125,160,250,400,630];
SEC.forEach(s=>{$("sph").add(new Option(s,s));$("spe").add(new Option(s,s))});
INS.forEach(s=>$("in").add(new Option(s,s)));
const D={ra:30,rb:10,sph:16,spe:16,len:80,zs0:20,in:32,cap:2,u0:230,ul:50,zn:"inf",crv:10};
let mode="TT";
const RHO=0.0225;
function fmt(v,u,d=2){return isFinite(v)?v.toFixed(d)+" "+u:"no limit"}
function calc(){
 const U0=+D.u0,UL=+D.ul;const o={rows:[],ok:true,msg:""};
 const row=(a,b,bad)=>o.rows.push([a,b,bad]);
 if(mode==="TT"){
  const Id=U0/(D.ra+D.rb),Uc=D.ra*Id,imax=UL/D.ra;
  row("Fault current Id",fmt(Id,"A"));row("Touch voltage Uc = RA&middot;Id",fmt(Uc,"V",1));
  row("Max RCD sensitivity I&Delta;n = UL/RA",imax>=1?fmt(imax*1000,"mA",0):fmt(imax*1000,"mA",0));
  const std=[10,30,100,300,500,1000,3000,5000].filter(x=>x<=imax*1000);
  row("Largest standard RCD",std.length?std[std.length-1]+" mA":"none available (lower RA)",!std.length);
  o.ok=std.length>0;
  o.msg=o.ok?"Protection needs an RCD of "+std[std.length-1]+" mA or less (RA allows up to "+Math.round(imax*1000)+" mA). Breakers cannot protect: Id is too small.":"RA is too high for any standard RCD at UL = "+UL+" V.";
  o.exp="TT: the source neutral and the frames have separate earth electrodes. The fault current is limited by RA + RB, so it is far below a breaker trip current and protection relies on a residual current device: RA &middot; I&Delta;n &le; UL.";
 }
 if(mode==="TN"){
  const k=RHO*D.len*(1/D.sph+1/D.spe);const Zs=k+D.zs0/1000;
  const Id=0.8*U0/Zs;const Ia=D.crv*D.in;
  const Zpe=RHO*D.len/D.spe+D.zs0/2000;const Uc=Id*RHO*D.len/D.spe;
  const Lmax=(0.8*U0/Ia-D.zs0/1000)/(RHO*(1/D.sph+1/D.spe));
  row("Loop impedance Zs",fmt(Zs*1000,"m&Omega;",0));row("Fault current Id = 0.8&middot;U0/Zs",fmt(Id,"A",0));
  row("Trip threshold Ia",fmt(Ia,"A",0));row("Max length for magnetic trip",fmt(Lmax,"m",0),Lmax<D.len);
  row("Touch voltage on the PE run",fmt(Uc,"V",0),false);
  o.ok=Id>=Ia;
  o.msg=o.ok?"Id is "+(Id/Ia).toFixed(1)+" times the trip threshold. The breaker clears the fault in the magnetic zone.":"Id is below the trip threshold. Shorten the cable ("+fmt(Math.max(Lmax,0),"m",0)+" max), increase the PE section or lower the curve.";
  o.exp="TN: frames are connected to the source neutral earth by the PE conductor. A phase-to-frame fault is a short circuit, cleared by the overcurrent device: Id &ge; Ia. Touch voltage is about the voltage drop on the PE.";
 }
 if(mode==="IT"){
  const w=2*Math.PI*50,C=D.cap*1e-6;
  // admittance of 3 phase capacitances (+ impedant neutral)
  let Y=[0,3*w*C];if(D.zn!=="inf"){Y[0]+=1/(+D.zn)}
  const Zeq=[Y[0]/(Y[0]*Y[0]+Y[1]*Y[1]),-Y[1]/(Y[0]*Y[0]+Y[1]*Y[1])];
  const Zt=[Zeq[0]+D.ra+D.rb*0,Zeq[1]];
  const Id=U0/Math.hypot(Zt[0],Zt[1]);const Ud=Id*D.ra;
  const k=RHO*D.len*(1/D.sph+1/D.spe);const Zs=k+D.zs0/1000;const Id2=0.8*Math.sqrt(3)*U0/(2*Zs);const Ia=D.crv*D.in;
  row("Leakage impedance (3 phases)",fmt(Math.hypot(Zeq[0],Zeq[1]),"&Omega;",0));
  row("1st fault current Id",fmt(Id*1000,"mA",0));row("Touch voltage Ud = RA&middot;Id",fmt(Ud,"V",1),Ud>UL);
  row("2nd fault current (TN-like)",fmt(Id2,"A",0));row("Trip threshold Ia",fmt(Ia,"A",0),Id2<Ia);
  o.ok=Ud<=UL&&Id2>=Ia;
  o.msg=Ud>UL?"First fault: touch voltage "+Ud.toFixed(1)+" V exceeds UL. Lower RA.":Id2<Ia?"First fault is safe, but a second fault would not trip the breaker. Shorten the cable or raise PE section.":"First fault is harmless (touch voltage below UL): no trip, an insulation monitor must signal it. A second fault trips the breaker.";
  o.exp="IT: the source neutral is isolated (or has a high impedance). A first fault only circulates through the leakage capacitances, so the current is tiny and the supply continues; an insulation monitoring device (IMD) must alarm. A second fault on another phase becomes a phase-to-phase short circuit through the PE.";
 }
 return o;
}
function diagram(){
 const S=$("dg");let h='<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#ef4444"/></marker></defs>';
 const t=(x,y,s,c="#c3cfdf",a="middle",f=13)=>`<text x="${x}" y="${y}" fill="${c}" font-size="${f}" text-anchor="${a}">${s}</text>`;
 const ln=(x1,y1,x2,y2,c="#8b9bb0",w=2,d="")=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${d?`stroke-dasharray="${d}"`:""}/>`;
 const gnd=(x,y,c="#38bdf8")=>ln(x,y,x,y+14,c)+ln(x-14,y+14,x+14,y+14,c)+ln(x-9,y+20,x+9,y+20,c)+ln(x-4,y+26,x+4,y+26,c);
 // source (transformer secondary)
 h+=`<rect x="40" y="90" width="90" height="200" rx="10" fill="#111823" stroke="#38bdf8" stroke-width="2"/>`+t(85,80,"Source");
 const ys=[120,155,190,225];const names=["L1","L2","L3","N"];
 ys.forEach((y,i)=>{h+=ln(130,y,520,y,i<3?"#8b9bb0":"#60a5fa",2.5)+t(545,y+4,names[i],"#8b9bb0","start",12)});
 h+=ln(130,265,520,265,"#22c55e",2.5)+t(545,269,"PE","#22c55e","start",12);
 // load
 h+=`<rect x="440" y="100" width="70" height="190" rx="8" fill="#1a2434" stroke="#4b6080" stroke-width="2" opacity=".9"/>`+t(475,92,"Load frame");
 // source earth
 if(mode==="TT"||mode==="TN"){h+=ln(85,290,85,320,"#38bdf8")+gnd(85,320)+t(115,340,"RB","#38bdf8","start");h+=ln(85,225,85,290,"#38bdf8")}
 if(mode==="IT"){h+=ln(85,290,85,320,"#38bdf8",2,"4 4")+gnd(85,320)+t(100,342,"isolated / Zn","#38bdf8","start",12);h+=t(300,320,"leakage C to earth","#8b9bb0","middle",12)+ln(300,155,300,230,"#8b9bb0",1.5,"3 3")}
 // load earth
 if(mode==="TT"||mode==="IT"){h+=ln(475,290,475,320,"#22c55e")+gnd(475,320,"#22c55e")+t(505,340,"RA","#22c55e","start")}
 if(mode==="TT"||mode==="IT"){}
 if(mode==="TN"){h+=ln(130,265,130,290,"#22c55e")}
 // fault arrow: phase to frame
 h+=ln(400,120,470,120,"#ef4444",3)+t(380,112,"fault","#ef4444","end",12);
 // fault path
 if(mode==="TT"){h+=`<path d="M475 292 L475 322 L300 355 L85 322 L85 290 L85 225 L130 225 L130 120" fill="none" stroke="#ef4444" stroke-width="2.5" stroke-dasharray="6 5" marker-end="url(#ah)"/>`;}
 if(mode==="TN"){h+=`<path d="M470 125 L470 265 L130 265 L130 225 L130 120" fill="none" stroke="#ef4444" stroke-width="2.5" stroke-dasharray="6 5" marker-end="url(#ah)"/>`+t(300,258,"Id through PE","#ef4444","middle",12)}
 if(mode==="IT"){h+=`<path d="M475 292 L475 322 L300 355 L85 322 L85 290 L85 190 L130 190 L130 120" fill="none" stroke="#ef4444" stroke-width="2.5" stroke-dasharray="6 5" opacity=".75" marker-end="url(#ah)"/>`+t(300,378,"1st fault: small capacitive current","#ef4444","middle",12)}
 S.innerHTML=h;
}
function render(){
 const o=calc();
 $("verdict").className="verdict "+(o.ok?"ok":"bad");$("verdict").textContent=(o.ok?"OK: ":"Not satisfied: ")+o.msg;
 $("results").innerHTML='<table class="t">'+o.rows.map(r=>`<tr><td>${r[0]}</td><td class="mono" style="color:${r[2]?"#fca5a5":"inherit"}">${r[1]}</td></tr>`).join("")+"</table>";
 $("explain").innerHTML=o.exp;
 $("tnbox").style.display=mode==="TT"?"none":"";$("itbox").style.display=mode==="IT"?"":"none";
 $("rb").parentElement.style.display=mode==="TN"?"none":"";
 $("ra").parentElement.style.display=mode==="TN"?"none":"";
 diagram();
}
const num=["ra","rb","sph","spe","len","zs0","in","cap","u0","ul","zn","crv"];
num.forEach(id=>{const e=$(id);e.value=D[id];if(e.nextElementSibling&&e.nextElementSibling.tagName==="OUTPUT")e.nextElementSibling.textContent=e.value;
 e.addEventListener("input",()=>{D[id]=e.value;if(e.nextElementSibling&&e.nextElementSibling.tagName==="OUTPUT")e.nextElementSibling.textContent=e.tagName==="SELECT"?"":e.value;render()})});
document.querySelectorAll("#modes [data-m]").forEach(b=>b.onclick=()=>{mode=b.dataset.m;document.querySelectorAll("#modes [data-m]").forEach(x=>x.classList.toggle("on",x===b));render()});
render();
})();
