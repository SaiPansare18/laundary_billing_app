const ITEMS=[["Double Bed Sheet",10],["Single Bed Sheet",8],["Pillow Cover",5],["Bath Towel",10],["Small  Towel",5],["Donlop Single",22],["Donlop Double",25],["Mat",5],["runner",5],["Shirt",12],["Pant",12],["Tshirt",10],["Curtains Big",150],["CHADER",50],["Pillow Cover",6],["CARPET",100],["Cusion cover",5],["Apron",5],["Blankets SINGLE",25],["blanket double",25],["mattress protecter",30]];
const KEY="laundry_v1";
let S={name:"JR",month:"",books:{}};
try{const r=localStorage.getItem(KEY);if(r){const o=JSON.parse(r);if(o.books)S=Object.assign(S,o);else{S.name=o.name||"JR";S.month=o.month||"";S.books[S.name]={vendor:o.vendor||"",rates:o.rates||ITEMS.map(i=>i[1]),bills:o.bills||[]}}}}catch(e){}
if(!S.books[S.name])S.books[S.name]={vendor:"kshirsagar laundry",rates:ITEMS.map(i=>i[1]),bills:[]};
const B=()=>S.books[S.name];
Object.defineProperties(S,{rates:{get:()=>B().rates},bills:{get:()=>B().bills,set:v=>{B().bills=v}},vendor:{get:()=>B().vendor,set:v=>{B().vendor=v}}});
const $=id=>document.getElementById(id);
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
if(!S.month){const d=new Date();S.month=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")}
function dim(){const[y,m]=S.month.split("-").map(Number);return new Date(y,m,0).getDate()}
function mlabel(){const[y,m]=S.month.split("-");return `1/${+m}/${y.slice(2)} to ${dim()}/${+m}/${y.slice(2)}`}
function nameList(){const s=$("nm");s.textContent="";Object.keys(S.books).forEach(n=>{const o=document.createElement("option");o.textContent=n;o.value=n;s.appendChild(o)});s.value=S.name}
nameList();$("vd").value=S.vendor;$("mo").value=S.month;
$("nm").onchange=e=>{S.name=e.target.value;$("vd").value=S.vendor;save();draw();$("msg").textContent="Now showing "+S.name+"’s sheet."};
$("newnm").onclick=()=>{const n=$("nn").value.trim();if(!n||n==="__proto__")return;if(!S.books[n])S.books[n]={vendor:S.vendor,rates:S.rates.slice(),bills:[]};S.name=n;$("nn").value="";nameList();$("vd").value=S.vendor;save();draw();$("msg").textContent="Now entering bills for "+n+"."};
$("vd").oninput=e=>{S.vendor=e.target.value;save()};
$("mo").onchange=e=>{if(e.target.value){S.month=e.target.value;save();draw()}};
$("items").innerHTML=ITEMS.map((it,i)=>`<label>${i+1}. ${it[0]}<input type="number" min="0" inputmode="numeric" data-i="${i}"></label>`).join("");
function fillDays(){const n=dim(),c=$("day").value;$("day").innerHTML=Array.from({length:n},(_, i)=>`<option>${i+1}</option>`).join("");if(c&&+c<=n)$("day").value=c}
$("add").onclick=()=>{
  const q={};document.querySelectorAll("#items input").forEach(inp=>{const v=+inp.value;if(v>0)q[inp.dataset.i]=v});
  if(!Object.keys(q).length){$("msg").textContent="Enter at least one quantity.";return}
  S.bills.push({id:Date.now(),month:S.month,day:+$("day").value,no:$("bno").value.trim(),q});
  document.querySelectorAll("#items input").forEach(i=>i.value="");$("bno").value="";
  $("msg").textContent="Bill added to day "+$("day").value+".";save();draw()};
function totals(){const t=ITEMS.map(()=>Array(dim()+1).fill(0));
  S.bills.filter(b=>b.month===S.month&&b.day<=dim()).forEach(b=>{for(const k in b.q)t[k][b.day]+=b.q[k]});return t}
function draw(){
  fillDays();$("sh").textContent="Monthly sheet — "+S.name;const n=dim(),t=totals();
  const cur=S.bills.filter(b=>b.month===S.month).sort((a,b)=>a.day-b.day||a.id-b.id);
  $("bills").innerHTML=cur.length?cur.map(b=>`<li><span><b>Day ${b.day}</b>${b.no?" · Bill "+b.no.replace(/[&<>"']/g,""):""} · ${Object.keys(b.q).map(k=>ITEMS[k][0].trim()+" "+b.q[k]).join(", ")}</span><button class="del" data-id="${b.id}">Delete</button></li>`).join(""):"<li>No bills yet.</li>";
  document.querySelectorAll(".del").forEach(bt=>bt.onclick=()=>{S.bills=S.bills.filter(b=>b.id!=bt.dataset.id);save();draw()});
  let h=`<thead><tr><th>#</th><th>Particular</th>${Array.from({length:n},(_,i)=>`<th>${i+1}</th>`).join("")}<th>Qty</th><th>Rate</th><th>Amount</th></tr></thead><tbody>`;
  let gq=0,ga=0;
  ITEMS.forEach((it,i)=>{const q=t[i].reduce((a,b)=>a+b,0),a=q*S.rates[i];gq+=q;ga+=a;
    h+=`<tr><td>${i+1}</td><td class="n">${it[0]}</td>${t[i].slice(1).map(v=>`<td class="${v?"has":""}">${v||""}</td>`).join("")}<td>${q}</td><td>${S.rates[i]}</td><td>${a}</td></tr>`});
  h+=`</tbody><tfoot><tr><td></td><td class="n">TOTAL</td><td colspan="${n}"></td><td>${gq}</td><td></td><td>${ga}</td></tr></tfoot>`;
  $("grid").innerHTML=h;
  renderRates();
}
function renderRates(){
  $("rn").textContent=S.name;
  $("rates").innerHTML=ITEMS.map((it,i)=>`<label>${i+1}. ${it[0].trim()}<input type="number" min="0" step="any" inputmode="decimal" data-r="${i}" value="${S.rates[i]}"></label>`).join("");
  const cf=$("cpf");cf.textContent="";
  Object.keys(S.books).filter(n=>n!==S.name).forEach(n=>{const o=document.createElement("option");o.value=n;o.textContent=n;cf.appendChild(o)});
  if(!cf.options.length){const o=document.createElement("option");o.value="";o.textContent="No other clients";cf.appendChild(o)}
  document.querySelectorAll("#rates input").forEach(r=>r.onchange=()=>{S.rates[r.dataset.r]=+r.value||0;save();draw();$("rmsg").textContent="Rate saved for "+S.name+"."});
}
$("cp").onclick=()=>{
  const src=$("cpf").value;
  if(!src||!Object.prototype.hasOwnProperty.call(S.books,src)){$("rmsg").textContent="No client to copy from.";return}
  B().rates=S.books[src].rates.slice();save();draw();$("rmsg").textContent="Copied rates from "+src+" to "+S.name+".";
};
$("rst").onclick=()=>{B().rates=ITEMS.map(i=>i[1]);save();draw();$("rmsg").textContent="Reset to default rates."};
function col(n){let s="";while(n>0){const m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=Math.floor((n-1)/26)}return s}
$("exp").onclick=()=>{
  const n=dim(),t=totals(),LC=col(2+31),Q=col(2+31+1),R=col(2+31+2),A=col(2+31+3);
  const ws={};const put=(a,v,f)=>{ws[a]=f?{t:"n",v,f}:{t:typeof v==="number"?"n":"s",v}};
  put("B1","NAME:");put("C1",S.name);put("Q1",S.vendor);put("AD1","Date");put("AF1",mlabel());
  put("A3","SR.\nNO.");put("B3","PARTICULAR");put(Q+"3","TOTAL AS PER CHALLAN");
  for(let d=1;d<=31;d++)put(col(2+d)+"4",d);
  put(Q+"4","QTY");put(R+"4","RATE");put(A+"4","AMOUNT");
  let gq=0,ga=0;
  ITEMS.forEach((it,i)=>{const r=5+i;put("A"+r,i+1);put("B"+r,it[0]);
    let q=0;for(let d=1;d<=n;d++){const v=t[i][d];if(v){put(col(2+d)+r,v);q+=v}}
    put(Q+r,q,`SUM(C${r}:${LC}${r})`);put(R+r,S.rates[i]);put(A+r,q*S.rates[i],`${Q}${r}*${R}${r}`);gq+=q;ga+=q*S.rates[i]});
  const tr=5+ITEMS.length;put("B"+tr,"TOTAL");put(Q+tr,gq,`SUM(${Q}5:${Q}${tr-1})`);put(A+tr,ga,`SUM(${A}5:${A}${tr-1})`);
  ws["!ref"]=`A1:${A}${tr}`;ws["!cols"]=[{wch:5},{wch:22},...Array(31).fill({wch:4.5}),{wch:7},{wch:7},{wch:10}];
  const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,"Table 3");
  try{XLSX.writeFile(wb,`${S.name||"JR"}_${S.month}.xlsx`);$("emsg").textContent="Excel file downloaded."}
  catch(e){$("emsg").textContent="Couldn’t save the file."}
};
draw();
