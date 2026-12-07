(function(){
const NS="http://www.w3.org/2000/svg",svg=document.getElementById("st");
let net={places:[],trans:[],arcs:[]},mode="select",sel=null,arcFrom=null,uid=1,timer=null;
const PRE={
 "Mutual exclusion (2 processes)":{places:[["idle1",100,120,1],["wait1",260,120,0],["crit1",420,120,0],["idle2",100,420,1],["wait2",260,420,0],["crit2",420,420,0],["mutex",420,270,1]],trans:[["req1",180,120],["enter1",340,120],["exit1",500,200],["req2",180,420],["enter2",340,420],["exit2",500,340]],arcs:[["idle1","req1"],["req1","wait1"],["wait1","enter1"],["mutex","enter1"],["enter1","crit1"],["crit1","exit1"],["exit1","idle1"],["exit1","mutex"],["idle2","req2"],["req2","wait2"],["wait2","enter2"],["mutex","enter2"],["enter2","crit2"],["crit2","exit2"],["exit2","idle2"],["exit2","mutex"]]},
 "Producer / consumer (buffer of 3)":{places:[["prod ready",100,270,1],["produced",290,150,0],["free slots",440,150,3],["buffer",440,390,0],["cons ready",740,390,1],["consuming",640,150,0]],trans:[["produce",190,270],["put",360,100],["get",540,390],["consume",740,150]],arcs:[["prod ready","produce"],["produce","produced"],["produced","put"],["free slots","put"],["put","buffer"],["put","prod ready"],["buffer","get"],["cons ready","get"],["get","consuming"],["consuming","consume"],["consume","free slots"],["consume","cons ready"]]},
"Machine with breakdown":{places:[["idle",120,200,1],["working",330,200,0],["down",330,400,0],["jobs",120,60,2]],trans:[["start",225,200],["finish",435,100],["fail",330,300],["repair",225,400]],arcs:[["idle","start"],["jobs","start"],["start","working"],["working","finish"],["finish","idle"],["finish","jobs"],["working","fail"],["fail","down"],["down","repair"],["repair","idle"],["repair","jobs"]]},
 "Two philosophers (deadlock)":{places:[["think1",100,100,1],["has L1",300,100,0],["eat1",500,100,0],["fork A",300,270,1],["fork B",300,440,1],["think2",100,440,1],["has L2",300,380,0],["eat2",500,440,0]],trans:[["take A (p1)",200,100],["take B (p1)",400,100],["take B (p2)",200,440],["take A (p2)",400,440],["put1",600,200],["put2",600,340]],arcs:[["think1","take A (p1)"],["fork A","take A (p1)"],["take A (p1)","has L1"],["has L1","take B (p1)"],["fork B","take B (p1)"],["take B (p1)","eat1"],["eat1","put1"],["put1","think1"],["put1","fork A"],["put1","fork B"],["think2","take B (p2)"],["fork B","take B (p2)"],["take B (p2)","has L2"],["has L2","take A (p2)"],["fork A","take A (p2)"],["take A (p2)","eat2"],["eat2","put2"],["put2","think2"],["put2","fork A"],["put2","fork B"]]},
 "Unbounded net":{places:[["source",150,270,1],["pile",550,270,0]],trans:[["make",350,270]],arcs:[["source","make"],["make","source"],["make","pile"]]}
};
function load(p){
 net={places:[],trans:[],arcs:[]};uid=1;const idm={};
 p.places.forEach(([n,x,y,t])=>{const id="p"+uid++;idm[n]=id;net.places.push({id,name:n,x,y,m:t,m0:t})});
 p.trans.forEach(([n,x,y])=>{const id="t"+uid++;idm[n]=id;net.trans.push({id,name:n,x,y})});
 p.arcs.forEach(([a,b,w])=>net.arcs.push({a:idm[a],b:idm[b],w:w||1}));
 const all=[...net.places,...net.trans];const xs=all.map(n=>n.x),ys=all.map(n=>n.y);
 const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 all.forEach(n=>{n.x=Math.round(90+(n.x-x0)/((x1-x0)||1)*720);n.y=Math.round(70+(n.y-y0)/((y1-y0)||1)*380)});
 sel=null;arcFrom=null;render();
}
const sel_=document.getElementById("presets");
Object.keys(PRE).forEach(k=>{const o=document.createElement("option");o.textContent=k;o.value=k;sel_.appendChild(o)});
sel_.onchange=()=>{if(sel_.value)load(PRE[sel_.value]);sel_.value=""};
const P=id=>net.places.find(p=>p.id===id),T=id=>net.trans.find(t=>t.id===id),N=id=>P(id)||T(id);
const isP=id=>id[0]==="p";
function pre(t){return net.arcs.filter(a=>a.b===t.id)}
function post(t){return net.arcs.filter(a=>a.a===t.id)}
function enabled(t,m){return pre(t).every(a=>m[a.a]>=a.w)}
function curM(){const m={};net.places.forEach(p=>m[p.id]=p.m);return m}
function fire(t){const m=curM();if(!enabled(t,m))return;pre(t).forEach(a=>P(a.a).m-=a.w);post(t).forEach(a=>P(a.b).m+=a.w);render()}
function el(n,a,txt){const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(txt!==undefined)e.textContent=txt;return e}
function render(){
 svg.innerHTML="";
 const defs=el("defs",{});const mk=el("marker",{id:"ar",viewBox:"0 0 10 10",refX:"9",refY:"5",markerWidth:"7",markerHeight:"7",orient:"auto-start-reverse"});mk.appendChild(el("path",{d:"M0,0 L10,5 L0,10 z",fill:"#8b9bb0"}));defs.appendChild(mk);svg.appendChild(defs);
 const m=curM();
 net.arcs.forEach(a=>{
  const A=N(a.a),B=N(a.b);if(!A||!B)return;
  const rev=net.arcs.some(o=>o.a===a.b&&o.b===a.a);
  let [x1,y1,x2,y2]=[A.x,A.y,B.x,B.y];const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1;
  const ux=dx/L,uy=dy/L;const off=rev?9:0;const nx=-uy*off,ny=ux*off;
  const ra=isP(a.a)?24:[14,26];
  const sA=isP(a.a)?24:(Math.abs(ux)*26>Math.abs(uy)*14?14/Math.abs(ux||1e-9):26/Math.abs(uy||1e-9));
  const sB=isP(a.b)?26:(Math.abs(ux)*26>Math.abs(uy)*14?14/Math.abs(ux||1e-9):26/Math.abs(uy||1e-9));
  const s1=Math.min(sA,40),s2=Math.min(sB,40)+2;
  const p1=[x1+ux*s1+nx,y1+uy*s1+ny],p2=[x2-ux*s2+nx,y2-uy*s2+ny];
  svg.appendChild(el("line",{x1:p1[0],y1:p1[1],x2:p2[0],y2:p2[1],stroke:"#8b9bb0","stroke-width":1.8,"marker-end":"url(#ar)","data-arc":1}));
  if(a.w>1){svg.appendChild(el("text",{x:(p1[0]+p2[0])/2+nx*1.2-uy*8,y:(p1[1]+p2[1])/2+ny*1.2+ux*8,fill:"#fcd34d","font-size":13,"text-anchor":"middle"},a.w))}
  const hit=el("line",{x1:p1[0],y1:p1[1],x2:p2[0],y2:p2[1],stroke:"transparent","stroke-width":12,style:"cursor:pointer"});
  hit.addEventListener("pointerdown",e=>{e.stopPropagation();if(mode==="del"){net.arcs=net.arcs.filter(x=>x!==a);render()}else if(mode==="select"||mode==="arc"){a.w=a.w%5+1;render()}});
  svg.appendChild(hit);
 });
 net.trans.forEach(t=>{
  const en=enabled(t,m);
  const g=el("g",{style:"cursor:pointer"});
  g.appendChild(el("rect",{x:t.x-14,y:t.y-26,width:28,height:52,rx:3,fill:en?"#22c55e":"#243247",stroke:en?"#86efac":"#4b6080","stroke-width":2}));
  g.appendChild(el("text",{x:t.x,y:t.y+44,fill:"#c3cfdf","font-size":12,"text-anchor":"middle"},t.name));
  bind(g,t);svg.appendChild(g);
 });
 net.places.forEach(p=>{
  const g=el("g",{style:"cursor:pointer"});
  g.appendChild(el("circle",{cx:p.x,cy:p.y,r:24,fill:"#111823",stroke:arcFrom===p.id?"#fcd34d":"#38bdf8","stroke-width":2.5}));
  g.appendChild(el("text",{x:p.x,y:p.y-32,fill:"#c3cfdf","font-size":12,"text-anchor":"middle"},p.name));
  if(p.m>0&&p.m<=5){const pos=[[[0,0]],[[-7,0],[7,0]],[[0,-8],[-8,6],[8,6]],[[-7,-7],[7,-7],[-7,7],[7,7]],[[-9,-8],[9,-8],[0,0],[-9,8],[9,8]]][p.m-1];pos.forEach(([dx,dy])=>g.appendChild(el("circle",{cx:p.x+dx,cy:p.y+dy,r:4.5,fill:"#e6edf5"})))}
  else if(p.m>5)g.appendChild(el("text",{x:p.x,y:p.y+6,fill:"#e6edf5","font-size":18,"font-weight":700,"text-anchor":"middle"},p.m));
  bind(g,p);svg.appendChild(g);
 });
 analyze();
}
function pt(e){const r=svg.getBoundingClientRect();const k=900/r.width;return [(e.clientX-r.left)*k,(e.clientY-r.top)*k]}
function bind(g,node){
 g.addEventListener("pointerdown",e=>{
  e.stopPropagation();
  if(mode==="del"){net.places=net.places.filter(x=>x!==node);net.trans=net.trans.filter(x=>x!==node);net.arcs=net.arcs.filter(a=>a.a!==node.id&&a.b!==node.id);render();return}
  if(mode==="arc"){if(!arcFrom){arcFrom=node.id}else{if(isP(arcFrom)!==isP(node.id)&&!net.arcs.some(a=>a.a===arcFrom&&a.b===node.id))net.arcs.push({a:arcFrom,b:node.id,w:1});arcFrom=null}render();return}
  if(mode==="tokp"&&isP(node.id)){node.m++;node.m0=node.m;render();return}
  if(mode==="tokm"&&isP(node.id)){node.m=Math.max(0,node.m-1);node.m0=node.m;render();return}
  if(mode==="select"){
   const [sx,sy]=pt(e);const ox=node.x-sx,oy=node.y-sy;let moved=false;
   const mv=ev=>{const [x,y]=pt(ev);if(Math.abs(x+ox-node.x)+Math.abs(y+oy-node.y)>3)moved=true;node.x=Math.max(30,Math.min(870,x+ox));node.y=Math.max(40,Math.min(500,y+oy));if(moved)render()};
   const up=()=>{window.removeEventListener("pointermove",mv);window.removeEventListener("pointerup",up);if(!moved&&!isP(node.id))fire(node)};
   window.addEventListener("pointermove",mv);window.addEventListener("pointerup",up);
  }
 });
 g.addEventListener("dblclick",()=>{if(mode!=="select")return;const n=prompt("Name:",node.name);if(n){node.name=n;render()}});
}
svg.addEventListener("pointerdown",e=>{
 const [x,y]=pt(e);
 if(mode==="place"){const id="p"+uid++;net.places.push({id,name:"p"+net.places.length,x,y,m:0,m0:0});render()}
 if(mode==="trans"){const id="t"+uid++;net.trans.push({id,name:"t"+net.trans.length,x,y});render()}
 if(mode==="arc"){arcFrom=null;render()}
});
const hints={select:"Click an enabled transition to fire it. Drag nodes to move them. Click an arc to change its weight. Double-click a node to rename it.",place:"Click the canvas to add a place.",trans:"Click the canvas to add a transition.",arc:"Click a source node, then a target node of the other kind (place to transition or transition to place). Click an arc to change its weight.",tokp:"Click a place to add a token (sets the initial marking).",tokm:"Click a place to remove a token.",del:"Click a node or an arc to delete it."};
document.querySelectorAll("#modes [data-m]").forEach(b=>b.onclick=()=>{mode=b.dataset.m;arcFrom=null;document.querySelectorAll("#modes [data-m]").forEach(x=>x.classList.toggle("on",x===b));document.getElementById("hint").textContent=hints[mode];render()});
document.getElementById("hint").textContent=hints.select;
document.getElementById("reset").onclick=()=>{net.places.forEach(p=>p.m=p.m0);render()};
document.getElementById("clear").onclick=()=>{net={places:[],trans:[],arcs:[]};render()};
document.getElementById("run").onclick=function(){
 if(timer){clearInterval(timer);timer=null;this.classList.remove("on");this.textContent="Auto run";return}
 this.classList.add("on");this.textContent="Stop";
 timer=setInterval(()=>{const m=curM();const en=net.trans.filter(t=>enabled(t,m));if(!en.length){clearInterval(timer);timer=null;const b=document.getElementById("run");b.classList.remove("on");b.textContent="Auto run";return}fire(en[Math.floor(Math.random()*en.length)])},500);
};
document.getElementById("export").onclick=()=>{const a=document.createElement("a");a.download="petri-net.json";a.href="data:application/json,"+encodeURIComponent(JSON.stringify(net));a.click()};
document.getElementById("import").onclick=()=>{const i=document.createElement("input");i.type="file";i.accept=".json";i.onchange=()=>{const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(d.places&&d.trans&&d.arcs){net=d;uid=1+Math.max(0,...[...net.places,...net.trans].map(n=>+n.id.slice(1)));render()}}catch(e){alert("Invalid file")}};r.readAsText(i.files[0])};i.click()};

// ---------- analysis ----------
function frac(n,d){return {n,d}}
function nullspace(rows,cols,A){ // A: rows x cols integer matrix, returns integer basis of {x: A x = 0}
 const M=A.map(r=>r.slice());const piv=[];let r=0;
 const EPS=1e-9;
 for(let c=0;c<cols&&r<rows;c++){
  let p=-1;for(let i=r;i<rows;i++)if(Math.abs(M[i][c])>EPS){p=i;break}
  if(p<0)continue;[M[r],M[p]]=[M[p],M[r]];
  const pv=M[r][c];for(let j=0;j<cols;j++)M[r][j]/=pv;
  for(let i=0;i<rows;i++)if(i!==r&&Math.abs(M[i][c])>EPS){const f=M[i][c];for(let j=0;j<cols;j++)M[i][j]-=f*M[r][j]}
  piv.push(c);r++;
 }
 const free=[];for(let c=0;c<cols;c++)if(!piv.includes(c))free.push(c);
 return free.map(f=>{const x=new Array(cols).fill(0);x[f]=1;piv.forEach((pc,i)=>x[pc]=-M[i][f]);
  // scale to integers
  let k=1;for(let t=1;t<=60;t++){if(x.every(v=>Math.abs(v*t-Math.round(v*t))<1e-6)){k=t;break}}
  const z=x.map(v=>Math.round(v*k));const g=z.reduce((a,b)=>gcd(a,Math.abs(b)),0)||1;const sg=(z.find(v=>v!==0)||1)<0?-1:1;return z.map(v=>v/g*sg)});
}
function gcd(a,b){return b?gcd(b,a%b):a}
function reach(){
 const ps=net.places,ts=net.trans;const key=m=>m.join(",");
 const m0=ps.map(p=>p.m0);
 const states=[m0],idx=new Map([[key(m0),0]]),edges=[],parent=[-1];let unbounded=false;const LIM=1500;
 const tin=ts.map(t=>ps.map(p=>{const a=net.arcs.find(a=>a.a===p.id&&a.b===t.id);return a?a.w:0}));
 const tout=ts.map(t=>ps.map(p=>{const a=net.arcs.find(a=>a.a===t.id&&a.b===p.id);return a?a.w:0}));
 for(let i=0;i<states.length&&states.length<LIM&&!unbounded;i++){
  const m=states[i];
  ts.forEach((t,ti)=>{
   if(unbounded)return;
   if(tin[ti].every((w,k)=>m[k]>=w)){
    const n=m.map((v,k)=>v-tin[ti][k]+tout[ti][k]);const kk=key(n);
    if(!idx.has(kk)){
     // coverability check on ancestor chain
     let a=i;while(a>=0){const s=states[a];if(s.every((v,k)=>v<=n[k])&&s.some((v,k)=>v<n[k])){unbounded=true;break}a=parent[a]}
     if(unbounded)return;
     idx.set(kk,states.length);parent.push(i);states.push(n);
    }
    edges.push([i,idx.get(kk),ti]);
   }
  });
 }
 return {states,edges,unbounded,truncated:states.length>=LIM,idx,tin,tout};
}
function analyze(){
 const ps=net.places,ts=net.trans;const an=document.getElementById("an"),v=document.getElementById("verdict"),rg=document.getElementById("rg");
 if(!ps.length||!ts.length){v.className="verdict warn";v.textContent="Add at least one place and one transition.";an.innerHTML="";rg.innerHTML="";return}
 const R=reach();
 let html="";
 const deadStates=R.states.map((m,i)=>i).filter(i=>!R.edges.some(e=>e[0]===i));
 const fired=new Set(R.edges.map(e=>e[2]));
 const dead=ts.filter((t,i)=>!fired.has(i)).map(t=>t.name);
 let bound=0;R.states.forEach(m=>m.forEach(x=>bound=Math.max(bound,x)));
 let reversible="n/a";
 if(!R.unbounded&&!R.truncated){
  const rev=R.states.map(()=>[]);R.edges.forEach(([a,b])=>rev[b].push(a));
  const seen=new Set([0]),q=[0];while(q.length){const x=q.pop();rev[x].forEach(y=>{if(!seen.has(y)){seen.add(y);q.push(y)}})}
  reversible=seen.size===R.states.length?"yes":"no";
 }
 // incidence
 const C=ps.map((p,i)=>ts.map((t,j)=>R.tout[j][i]-R.tin[j][i]));
 const Ct=ts.map((t,j)=>ps.map((p,i)=>C[i][j]));
 const pinv=nullspace(ts.length,ps.length,Ct); // y with C^T y = 0
 const tinv=nullspace(ps.length,ts.length,C);
 let cls,msg;
 if(R.unbounded){cls="bad";msg="Unbounded: a place can grow without limit."}
 else if(R.truncated){cls="warn";msg="Large state space: stopped at "+R.states.length+" markings."}
 else if(deadStates.length){cls="bad";msg="Deadlock reachable ("+deadStates.length+" dead marking"+(deadStates.length>1?"s":"")+")."}
 else{cls="ok";msg="Bounded, "+R.states.length+" reachable markings, no deadlock."}
 v.className="verdict "+cls;v.textContent=msg;
 const yn=b=>b?"yes":"no";
 html+='<table class="t"><tr><td>Reachable markings</td><td class="mono">'+(R.unbounded?"infinite":R.states.length+(R.truncated?"+":""))+'</td></tr>';
 html+='<tr><td>Bounded</td><td class="mono">'+(R.unbounded?"no":R.truncated?"?":"yes, k = "+bound)+'</td></tr>';
 html+='<tr><td>Safe (1-bounded)</td><td class="mono">'+(R.unbounded?"no":R.truncated?"?":yn(bound<=1))+'</td></tr>';
 html+='<tr><td>Deadlock-free</td><td class="mono">'+(deadStates.length?"no":yn(true))+'</td></tr>';
 html+='<tr><td>Reversible</td><td class="mono">'+reversible+'</td></tr>';
 html+='<tr><td>Dead transitions</td><td class="mono">'+(dead.length?dead.join(", "):"none")+'</td></tr></table>';
 html+='<h3 style="color:#38bdf8;font-size:.95rem;margin:14px 0 6px">P-invariants</h3>';
 if(!pinv.length)html+='<p class="note">None.</p>';
 pinv.forEach(y=>{
  const terms=y.map((c,i)=>c?{c,name:ps[i].name}:null).filter(Boolean);
  const sum=y.reduce((s,c,i)=>s+c*ps[i].m0,0);
  html+='<p class="mono" style="font-size:.8rem;margin:4px 0">'+terms.map(t=>(t.c===1?"":t.c+"&middot;")+"m("+t.name+")").join(" + ").replace(/\+ -/g,"- ")+" = "+sum+'</p>';
 });
 html+='<h3 style="color:#38bdf8;font-size:.95rem;margin:14px 0 6px">T-invariants</h3>';
 if(!tinv.length)html+='<p class="note">None.</p>';
 tinv.forEach(x=>{html+='<p class="mono" style="font-size:.8rem;margin:4px 0">'+x.map((c,j)=>c?(c===1?"":c+"&middot;")+ts[j].name:null).filter(Boolean).join(" + ")+'</p>'});
 an.innerHTML=html;
 // table
 const cur=curM();const curK=ps.map(p=>cur[p.id]).join(",");
 let t='<table class="t"><tr><th>#</th>'+ps.map(p=>"<th>"+p.name+"</th>").join("")+"<th>enabled</th></tr>";
 R.states.slice(0,80).forEach((m,i)=>{
  const en=ts.filter((tt,j)=>R.tin[j].every((w,k)=>m[k]>=w)).map(x=>x.name).join(", ")||'<b style="color:#fca5a5">deadlock</b>';
  t+='<tr data-i="'+i+'" style="cursor:pointer;'+(m.join(",")===curK?"background:#38bdf822":"")+'"><td>'+(i===0?"M0":"M"+i)+"</td>"+m.map(x=>"<td class='mono'>"+x+"</td>").join("")+"<td>"+en+"</td></tr>";
 });
 if(R.states.length>80)t+='<tr><td colspan="'+(ps.length+2)+'">... '+(R.states.length-80)+" more</td></tr>";
 rg.innerHTML=t+"</table>";
 rg.querySelectorAll("tr[data-i]").forEach(tr=>tr.onclick=()=>{const m=R.states[+tr.dataset.i];ps.forEach((p,k)=>p.m=m[k]);render()});
}
load(PRE["Mutual exclusion (2 processes)"]);
})();
