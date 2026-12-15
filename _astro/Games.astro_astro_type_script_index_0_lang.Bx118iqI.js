const m={Mint:["#bcffef","#4befca","#129aa6"],Pink:["#ffdef1","#ff8bbb","#ea478f"],Lilac:["#e8deff","#bc97ff","#8053df"],Blue:["#cefcff","#62dafa","#3786ea"],Peach:["#ffedc5","#ffae75","#f26c55"]},J={Stars:'<path fill="#ffdb49" stroke="#ed9c25" d="M0-15 5-6 16-4 8 4 10 15 0 10-10 15-8 4-16-4-5-6Z"/>',Hearts:'<path fill="#ff588e" stroke="#d73473" d="M0 14Q-23-1-12-11Q-5-16 0-9Q6-16 13-10Q22 0 0 14"/>',Pearls:'<circle r="12" fill="#fff" stroke="#aca4f3"/><path stroke="#e5d8ff" fill="none" stroke-width="6" d="M-7 4Q0 14 8 2"/>',Flowers:Array.from({length:5},(o,s)=>'<circle fill="#fff" r="7" cy="-8" transform="rotate('+s*72+')"/>').join("")+'<circle r="6" fill="#ffba32"/>',Sprinkles:'<path stroke-linecap="round" stroke-width="7" stroke="#ff518c" d="M-11 4l6-12"/><path stroke="#ffdf3b" stroke-width="7" stroke-linecap="round" d="M2 3l9 7"/><circle cy="-10" cx="9" r="4" fill="#50e4d9"/>'},S=Object.keys(J);function H(o,s,r,a=1,l=0){return'<g transform="translate('+s+" "+r+") rotate("+l+") scale("+a+')" stroke-width="2" stroke-linejoin="round">'+J[o]+"</g>"}function G(o){return m[o]?'<i style="--light:'+m[o][0]+";--mid:"+m[o][1]+";--dark:"+m[o][2]+'"></i>':'<svg aria-hidden="true" viewBox="-20 -20 40 40">'+H(o,0,0)+"</svg>"}function _(o="Mint",s=[]){const[r,a,l]=m[o]??["#ffffff","#fafaff","#b5b1dd"],e=[[98,155],[296,108],[210,56],[289,206],[140,92],[347,178],[163,224],[64,206],[255,81],[121,202],[236,231],[183,78]];return`<svg aria-hidden="true" viewBox="0 0 410 302">
  <defs>
    <radialGradient id="goo" cx=".43" cy=".27" r=".74"><stop stop-color="${r}"/><stop offset=".64" stop-color="${a}"/><stop offset="1" stop-color="${l}"/></radialGradient>
    <linearGradient id="glass" x2="0" y2="1"><stop stop-color="#efffff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity=".86"/></linearGradient>
  </defs>
  <ellipse cx="205" cy="274" rx="165" ry="18" fill="#934178" opacity=".16"/>
  <ellipse cx="205" cy="180" rx="186" ry="54" fill="#b7ecfc" stroke="#fff" stroke-width="8"/>
  <g class="blob">
  <path d="M30 190C24 152 70 154 83 113S119 31 174 34C223 37 230 8 277 40C321 70 307 126 349 144Q402 170 369 208C315 259 78 254 30 190Z" fill="url(#goo)" stroke="${l}" stroke-width="4"/>
  <path d="M98 113Q115 46 175 51Q124 62 109 113Z" fill="white" opacity=".86"/>
  <g fill="white"><ellipse cx="124" cy="84" rx="16" ry="8" transform="rotate(-48 124 84)"/><circle cx="96" cy="128" r="6"/><ellipse cx="278" cy="57" rx="13" ry="6" transform="rotate(35 278 57)"/><ellipse cx="64" cy="169" rx="10" ry="5" transform="rotate(-40 64 169)"/></g>
  ${[148,262].map(f=>`<ellipse cx="${f}" cy="145" rx="14" ry="18" fill="#382558"/><circle cx="${f-4}" cy="138" r="5" fill="white"/><ellipse cx="${f+(f<205?-17:17)}" cy="171" rx="17" ry="8" fill="#ff83aa" opacity=".8"/>`).join("")}
  <path d="M190 157Q205 181 220 157" stroke="#382558" stroke-linecap="round" stroke-width="7" fill="none"/>
  ${s.length?e.map(([f,i],c)=>H(s[c%s.length],f,i,c%3===1?.65:.93,c*37%60-30)).join(""):""}
  </g>
  <path d="M19 182C35 316 373 316 391 182C360 247 49 247 19 182Z" fill="url(#glass)" stroke="#fff" stroke-width="5"/>
  <path d="M19 182C31 250 372 250 391 182" stroke="#b2d5ee" stroke-width="15" fill="none"/>
  <path d="M19 179C31 247 372 247 391 179M68 228Q90 249 127 255" stroke="#fff" stroke-linecap="round" stroke-width="8" fill="none"/>
  ${[[40,99],[343,65],[376,116],[74,46]].map(([f,i],c)=>`<path transform="translate(${f} ${i}) scale(${c%2?1:.6})" d="M0-21Q3-3 16 0Q3 3 0 21Q-3 3-16 0Q-3-3 0-21" fill="#ffdc4e" stroke="white" stroke-width="3"/>`).join("")}
  </svg>`}function q({dye:o,toppings:s}){const[r,a,l]=m[o];return`<svg viewBox="0 0 100 116" aria-hidden="true">
    <ellipse cx="50" cy="109" rx="43" ry="6" fill="#5a2452" opacity=".16"/>
    <rect x="8" y="19" width="84" height="89" rx="19" fill="#f4ffff" stroke="#70639a" stroke-width="3"/>
    <rect x="13" y="34" width="74" height="69" rx="15" fill="${l}"/>
    <rect x="13" y="32" width="74" height="64" rx="15" fill="${a}"/>
    <ellipse cx="50" cy="39" rx="35" ry="9" fill="${r}"/>
    ${[[31,57],[67,55],[49,81],[24,85],[75,84]].map(([e,f],i)=>H(s[i%s.length],e,f,i>2?.44:.81,i*23-15)).join("")}
    <path d="M17 50v18M17 74v3" fill="none" stroke="white" stroke-width="5" opacity=".72" stroke-linecap="round"/>
    <rect x="9" y="7" width="82" height="21" rx="7" fill="#8251ce" stroke="#583585" stroke-width="3"/>
    <path d="M16 13h67" stroke="#d0acff" stroke-width="5" stroke-linecap="round"/>
    <path d="M21 19v6m10-6v6m10-6v6m10-6v6m10-6v6m10-6v6m10-6v6" stroke="#61369e" stroke-width="4"/>
  </svg>`}function Q(o){const[s,r]=[["#ffb05b","#e47654"],["#b19afa","#8152c5"],["#77dfcd","#39afa8"],["#ff98bb","#df649d"]][o];return`<svg aria-hidden="true" viewBox="0 0 200 190">
   <path d="M36 188Q40 122 100 121Q160 122 164 188" fill="${r}" stroke="#542e63" stroke-width="4"/>
   <path d="M46 86 Q${o===1?15:0} -33 75 48M154 86Q${o===1?185:200} -33 125 48" fill="${r}" stroke="#542e63" stroke-width="5"/>
   <path d="M100 30C151 30 183 64 181 107C179 171 21 171 19 107C17 64 49 30 100 30Z" fill="${s}" stroke="#542e63" stroke-width="4"/>
   <path d="M100 42Q62 28 64 9Q94 3 100 33Q112 3 139 11Q138 34 100 42" fill="#68dc80" stroke="#38775c" stroke-width="4"/>
   <ellipse cx="100" cy="112" rx="59" ry="36" fill="#fff4de"/>
   ${[66,134].map(a=>`<ellipse cx="${a}" cy="94" rx="8" ry="11" fill="#402556"/><circle cx="${a-2}" cy="90" r="3" fill="white"/><ellipse cx="${a}" cy="115" rx="11" ry="5" fill="#ff9fa6"/><ellipse cx="${a}" cy="175" rx="22" ry="13" fill="${s}" stroke="#542e63" stroke-width="4"/>`).join("")}
   <path d="M87 112Q100 133 113 112" stroke="#402556" stroke-width="5" fill="none" stroke-linecap="round"/>
   ${H(["Stars","Hearts","Flowers","Flowers"][o],145,51,.95,15)}
  </svg>`}function ot(o){return`<svg aria-hidden="true" viewBox="0 0 280 205">
 <ellipse cx="140" cy="192" rx="132" ry="10" fill="#573476" opacity=".18"/>
 <g stroke="#423064" stroke-width="5" stroke-linejoin="round">
 <rect x="148" y="6" width="93" height="59" rx="12" fill="#633f99"/>
 <rect x="157" y="14" width="75" height="39" rx="5" fill="#b8ffdf"/>
 <path d="M54 61H225Q244 61 248 80L269 151H11L32 80Q36 61 54 61Z" fill="#fe82aa"/>
 <rect x="10" y="137" width="260" height="54" rx="12" fill="#bc72f0"/>
 <rect x="29" y="150" width="222" height="26" rx="12" fill="#4d3069"/>
 <rect x="139" y="84" width="94" height="34" rx="13" fill="#ffdf55"/>
 </g>
 ${Array.from({length:6},(s,r)=>`<rect x="${50+26*(r%3)}" y="${80+24*Math.floor(r/3)}" width="20" height="16" rx="5" fill="white"/>`).join("")}
 <text x="195" y="45" text-anchor="middle" font-size="36" fill="#403269">${o}</text>
 </svg>`}function rt(o,s){let r,a=!1;const l=()=>{r?.ghost?.remove(),r?.target?.classList.remove("aim"),r=null},e=new AbortController,f=(i,c,h=!1)=>o.addEventListener(i,c,{capture:h,signal:e.signal});return f("pointerdown",i=>{if(!i.isPrimary||i.button!==0)return;a=!1;const c=i.target.closest("[data-drop],#stir");if(!c||c.disabled)return;const h=c.id==="stir"?c:o.querySelector(c.dataset.drop);h&&(c.setPointerCapture(i.pointerId),r={id:i.pointerId,source:c,target:h,x:i.clientX,y:i.clientY})}),f("pointermove",i=>{if(r?.id!==i.pointerId)return;const{source:c,target:h,x:k,y:$}=r,v=Math.hypot(i.clientX-k,i.clientY-$);if(!(v<5)){if(a=!0,c.id==="stir"){const p=c.getBoundingClientRect(),w=(i.clientX-p.left)/p.width,M=(i.clientY-p.top)/p.height;r.x=i.clientX,r.y=i.clientY,w>=0&&w<=1&&M>=0&&M<=1&&s(Math.min(v/p.width,.18)*40,w,M);return}r.ghost||(r.ghost=c.cloneNode(!0),r.ghost.classList.add("ghost"),r.ghost.style.width=c.offsetWidth+"px",r.ghost.inert=!0,document.body.append(r.ghost),h.classList.add("aim")),r.ghost.style.left=i.clientX+"px",r.ghost.style.top=i.clientY+"px"}}),f("pointerup",i=>{if(r?.id!==i.pointerId)return;const{source:c,target:h,ghost:k}=r,$=k&&h.contains(document.elementFromPoint(i.clientX,i.clientY));l(),$&&c.click()}),f("click",i=>{a&&i.detail>0&&(i.preventDefault(),i.stopImmediatePropagation())},!0),f("lostpointercapture",i=>{i.pointerId===r?.id&&l()}),f("pointercancel",l),()=>{l(),e.abort()}}const C=Object.keys(m),nt=[...C,...S],L='<span class="coin" aria-hidden="true">★</span>',j=o=>2+o.toppings.length,X=o=>[o.dye,...o.toppings].join(", "),z=(o,s)=>o.dye===s.dye&&o.toppings.length===s.toppings.length&&o.toppings.every(r=>s.toppings.includes(r)),E=()=>({dye:null,mixed:0,toppings:[]}),P=5;function st(o){const s=l=>Number.isSafeInteger(l)&&l>=0,r=l=>C.includes(l?.dye)&&Array.isArray(l.toppings)&&l.toppings.length>0&&l.toppings.length<=3&&l.toppings.every(e=>S.includes(e)),a=o?.batch;return o?.version===2&&s(o.sales)&&s(o.next)&&Array.isArray(o.shelf)&&o.shelf.length<=P&&o.shelf.every(r)&&(!o.order||r(o.order)&&o.shelf.some(l=>z(l,o.order)))&&a&&Number.isFinite(a.mixed)&&a.mixed>=0&&a.mixed<=100&&(a.dye===null||C.includes(a.dye))&&Array.isArray(a.toppings)&&a.toppings.every(l=>S.includes(l))}function lt({main:o,nav:s,state:r,save:a}){const l=(t,n)=>Number.isSafeInteger(t)&&t>=0?t:n,e=st(r)?r:{version:2,shelf:[],batch:E(),sales:0,open:!1,next:0,order:null};e.coins=l(r?.coins,12),e.stock=Object.fromEntries(nt.map(t=>[t,l(r?.stock?.[t],2)]));const f=s.querySelector("#wallet"),i=t=>o.querySelector(t);let c=!1,h=null,k="";const $=()=>a(structuredClone(e)),v=t=>{k=t,i("output").textContent=t};function p(t=""){k=t,$(),w()}function w(){f.innerHTML=`<span aria-label="${e.coins} coins">${L} ${e.coins}</span><button>${c||h?"← Back":"Shop"}</button>`,f.querySelector("button").onclick=()=>{h?h=null:c=!c,p()},o.innerHTML=`<section class="studio"><h1>${h?"Count the coins":c?"Clover’s Shop":"Slime Studio"}</h1><output role="status"></output><div class="board"></div></section>`,v(k),h?Y():c?U():(V(),W())}function M(t,n=!1){const d=e.batch.toppings.includes(t);return`<button data-item="${t}" ${n?"":`data-drop="#bowl" aria-pressed="${d}"`}>${G(t)}${t}<b>${e.stock[t]}</b>${n?"<span>2 "+L+"</span>":""}</button>`}function V(){const t=e.batch,n=t.dye&&t.mixed<100,d=e.shelf.length===P,u=t.dye?S:C,x=d?"Shelf full! Sell a jar.":t.dye?n?"Stir the slime!":"Add decorations":"Drag a color into the bowl",b=n?null:t.dye;i(".board").innerHTML=`<section class="bench">
      <h2>${x}</h2>
      <div id="bowl">
      ${_(b,t.toppings)}
      ${n?'<button id="stir" aria-label="Stir slime"><span class="swirl"></span><span class="spoon"></span></button>':""}
      </div>
      ${d?"":n?`<div class="mixing"><progress max="100" value="${t.mixed}" aria-label="Stirring progress"></progress><span>Stir in circles or tap the spoon</span></div>`:`<div class="items">${u.map(y=>M(y)).join("")}</div>`}
      <div class="actions">${t.dye?'<button id="clear">↺ Start over</button>':""}
      ${t.mixed===100?`<button id="stock" class="primary" ${t.toppings.length?"":"disabled"}>Jar it! ${t.toppings.length?j(t)+L:""}</button>`:""}</div>
    </section><section class="stall"></section>`,!d&&(n&&(i("#stir").onclick=()=>O(20),B()),i("#clear")?.addEventListener("click",()=>{e.batch=E(),p()}),i(".bench").querySelectorAll("[data-item]").forEach(y=>y.onclick=()=>{const g=y.dataset.item;if(!e.stock[g]){c=!0,p("Get more "+g+" here!");return}if(!t.dye)t.dye=g;else if(t.toppings.includes(g))t.toppings=t.toppings.filter(it=>it!==g);else if(t.toppings.length<3)t.toppings.push(g);else return v("Choose up to three decorations.");p()}),i("#stock")?.addEventListener("click",()=>{for(const y of[t.dye,...t.toppings])e.stock[y]--;e.shelf.push({dye:t.dye,toppings:[...t.toppings].sort()}),e.batch=E(),p("On the shelf! "+(e.open?"":"Open the curtain to sell.")),i(".stall").scrollIntoView({block:"nearest"})}))}function B(t=.5,n=.55){const d=e.batch,u=i("#stir");u.style.setProperty("--dye",m[d.dye][1]),u.style.setProperty("--angle",d.mixed*6+"deg"),u.style.setProperty("--x",t*100+"%"),u.style.setProperty("--y",n*100+"%"),i("progress").value=d.mixed;const x=i("#goo").children,b=["#ffffff","#fafaff","#b5b1dd"];m[d.dye].forEach((y,g)=>x[g].setAttribute("stop-color",`color-mix(in srgb, ${y} ${d.mixed}%, ${b[g]})`))}function O(t,n,d){const u=e.batch;!i("#stir")||u.mixed>=100||(u.mixed=Math.min(100,u.mixed+t),u.mixed===100?p("All mixed!"):(B(n,d),$()))}function W(){const{shelf:t,open:n,order:d}=e,u=n&&!d,x=t.length?u?"Call a friend":"Open curtain":"Make a jar first";i(".stall").innerHTML=`
      <div class="window ${n?"opened":""}">
        ${d?`<div id="customer">${Q(e.sales%3)}<div class="wish">This one, please!${q(d)}<small>${X(d)}</small></div></div>`:""}
        <div class="curtain left"></div><div class="curtain right"></div>
        ${d?"":`<button id="open" ${t.length?"":"disabled"}>${x}</button>`}
        ${u?"<time></time>":""}
      </div>
      <div class="ledge"></div>
      <h2>My shelf</h2>
      <div class="shelf">${Array.from({length:P},(b,y)=>{const g=t[y];return g?`<button data-jar="${y}" aria-label="${X(g)}, ${j(g)} coins" ${d?'data-drop="#customer"':""}>${q(g)}<span>${j(g)} ${L}</span></button>`:'<div class="empty"></div>'}).join("")}</div>
      <div class="ledge"></div>
      ${n?'<button id="close">Close curtain</button>':""}`,i("#open")?.addEventListener("click",N),i("#close")?.addEventListener("click",()=>{e.open=!1,e.order=null,e.next=0,p()}),i(".shelf").querySelectorAll("button").forEach(b=>b.onclick=()=>{if(!d)return v(n?"Call a friend first!":"Open the curtain first!");const y=Number(b.dataset.jar);if(!z(t[y],d))return v("Try again! Match the color and decorations.");h={index:y,total:j(d),count:0},p(),window.scrollTo(0,0)})}function N(){if(!e.shelf.length)return;const t=!e.open;e.open=!0,e.order=e.shelf[Math.floor(Math.random()*e.shelf.length)],e.next=0,p("Give your friend the matching jar!"),t&&i(".window").classList.add("opening"),i("#customer").classList.add("arriving")}function K(){if(!i("time")||i(".aim"))return;const t=Math.ceil((e.next-Date.now())/1e3);if(t<=0)return N();i("time").textContent="Next friend in "+Math.floor(t/60)+":"+String(t%60).padStart(2,"0")}function U(){i(".board").innerHTML=`<section class="panel market">
      <div class="clover">${Q(3)}<h2>3 scoops for 2 coins</h2></div>
      ${[C,S].map(t=>`<div class="items">${t.map(n=>M(n,!0)).join("")}</div>`).join("")}
    </section>`,i(".market").querySelectorAll("button").forEach(t=>t.onclick=()=>{const n=t.dataset.item;if(e.coins<2)return e.stock[n]?v("Sell a jar to earn more coins."):(e.stock[n]=1,p("A free scoop of "+n+" from Clover!"));h={item:n,total:2,count:0},p()})}function Y(){const{item:t,total:n,count:d,index:u}=h;i(".board").innerHTML=`<section class="panel checkout">
      <div class="deal">${Q(t?3:e.sales%3)}
      <div>${t?G(t):q(e.order)}${t?"3 × "+t:"Your sale"}</div>
      <h2>${n} coins</h2></div>
      <div id="register">${ot(d)}</div>
      <h2 role="status">${d} of ${n} coins</h2>
      <div class="money">${Array.from({length:n-d},()=>'<button data-drop="#register" aria-label="Count one coin">★</button>').join("")}</div>
      <p>Drag or tap each coin to put it in the register.</p>
    </section>`,i(".money").querySelectorAll("button").forEach(x=>x.onclick=()=>{if(++h.count<n)return Y();h=null,t?(e.coins-=n,e.stock[t]+=3,p("Bought 3 scoops of "+t+"!")):(e.coins+=n,e.shelf.splice(u,1),e.sales++,e.order=null,e.open=!!e.shelf.length,e.next=Date.now()+12e4,p("Sold! You earned "+n+" coins!"))})}w();const tt=rt(o,O),et=setInterval(K,1e3);return()=>{clearInterval(et),tt()}}const Z=[{id:"slime",title:"Slime Studio",art:()=>_("Mint",["Stars","Hearts"]),play:lt}],I=document.querySelector("main"),T=document.querySelector("nav"),D=document.querySelector("dialog");let A;const F=new Map;function R(){A?.(),A=null,D.close();const o=Z.find(e=>location.hash==="#"+e.id);if(!o){T.innerHTML='<a href="/">← Home</a>',I.innerHTML='<section class="picker"><h1>Pick a game</h1><div></div></section>';for(const e of Z){const f=document.createElement("button");f.innerHTML=e.art()+e.title,f.onclick=()=>{location.hash=e.id},I.querySelector(".picker div").append(f)}return}T.innerHTML='<a href="/games/">← Games</a><div id="wallet"></div>';const s="lg.guest.v1."+o.id;let r=F.get(s);try{r??=JSON.parse(localStorage.getItem(s))}catch{}function a(e){F.set(s,e);try{localStorage.setItem(s,JSON.stringify(e))}catch{}}const l=e=>o.play({main:I,nav:T,dialog:D,state:e,save:a});try{A=l(r)}catch(e){if(!r)throw e;a(null),A=l(null)}}window.addEventListener("hashchange",R);R();
