// Рисует кадр в момент t по window.PLAN (plan.js). Описание полей — в SKILL.md
const P=window.PLAN,$=i=>document.getElementById(i),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=x=>(x=cl(x),x*x*(3-2*x)),out=x=>1-Math.pow(1-cl(x),4),lerp=(a,b,k)=>a+(b-a)*k;
document.body.className=P.theme;const B=P.theme==='bordo',FPS=P.fps||30;
const CARD=B?{x:110,y:420,w:360,h:640,r:28}:{x:77,y:506,w:451,h:690,r:26},FULL={x:0,y:0,w:1080,h:1920,r:0},RX=B?514:555,RW=B?462:444;
const CK=(c='#8fc6ff')=>`<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13l5 5L20 6"/></svg>`;
// появление: быстрое плавное проявление + 14px вверх, без прыжков
const vis=(t,at,end,dy=14)=>{const a=ss((t-at)/.22),z=end==null?1:1-ss((t-end+.18)/.18);return`opacity:${(a*z).toFixed(3)};transform:translateY(${((1-out((t-at)/.4))*dy).toFixed(2)}px);`};
const cap=(s,sz,max,x='')=>{const k=fit(s,sz,max);return`<div class="cap" style="font-size:${k}px;${x}">${s}</div>`};
const mc=document.createElement('div');mc.style.cssText='position:absolute;visibility:hidden;white-space:nowrap;left:0;top:0';
const memo={};function fit(s,sz,max,cls='cap'){const k=cls+s+sz+max;if(memo[k])return memo[k];document.body.append(mc);mc.className=cls;mc.style.fontSize=sz+'px';mc.style.width='max-content';mc.innerHTML=s;const w=mc.getBoundingClientRect().width;mc.remove();return memo[k]=w>max?Math.floor(sz*max/w):sz}
const num=(c,t)=>{const k=out((t-c.at)/(c.dur||1)),v=Math.round(lerp(c.from||0,c.to,k));return(c.pre||'')+(c.clock?String(v/60|0).padStart(2,0)+':'+String(v%60).padStart(2,0):String(v).replace(/\B(?=(\d{3})+$)/g,'.'))+(c.post||'')};
function panel(c,t,end){ // карточка справа от спикера
 const y=c.y??(c.slot===2?861:506),h=c.h??(c.slot==='full'?690:c.slot===2?335:329);let q='';
 if(c.type==='list'){const st=(h-74)/c.items.length;q=c.items.map((r,i)=>{const on=t>=r.at,k=ss((t-r.at)/.25);return`<div class="row" style="position:absolute;left:24px;right:24px;top:${58+i*st}px;height:${st}px;opacity:${lerp(.3,1,k)}"><span style="opacity:${k}">${CK()}</span>${r.t}<i>${r.v||''}</i></div>`}).join('')}
 if(c.type==='prices'){const st=(h-74)/c.items.length;q=c.items.map((r,i)=>`<div class="pr" style="position:absolute;left:24px;top:${62+i*st}px;opacity:${lerp(.18,1,ss((t-r.at)/.25))}"><small>${r.t}</small>${cap(r.v,42,RW-50)}</div>`).join('')}
 if(c.type==='count')q=`<div class="mid" style="padding-top:20px">${cap(num(c,t),92,RW-60)}${c.note?`<div style="font-size:19px;letter-spacing:.14em;color:#8fc6ff;font-weight:700;margin-top:14px">${c.note}</div>`:''}</div>${c.bar?`<div class="bar" style="left:30px;right:30px;bottom:52px"><b style="width:${out((t-c.at)/(c.dur||1))*100}%"></b></div>`:''}`;
 if(c.type==='chart'){const n=cl((t-c.at)/(c.dur||1.2)),f=u=>h-50-(h-150)*(u*u*.75+u*.25),pts=[];for(let i=0;i<=40*n;i++)pts.push([28+(RW-60)*i/40,f(i/40)]);const l=pts.map(p=>p.join()).join(' '),e=pts.at(-1);q=`<svg style="position:absolute;inset:0" width="${RW}" height="${h}"><polygon points="28,${h-50} ${l} ${e[0]},${h-50}" fill="#6fb2f033"/><polyline points="${l}" fill="none" stroke="#9fd0ff" stroke-width="5" stroke-linecap="round"/><circle cx="${e[0]}" cy="${e[1]}" r="8" fill="#fff"/></svg>`}
 if(c.type==='img')q=`<img src="${c.src}">`;
 if(c.type==='icons')q=`<div class="mid" style="flex-direction:row;gap:26px;padding-top:18px">${c.items.map(r=>`<div style="text-align:center;${vis(t,r.at)}"><img src="${r.src}" style="width:112px;height:112px;border-radius:26px;object-fit:cover"><div style="font-size:16px;letter-spacing:.1em;font-weight:700;margin-top:10px">${r.t||''}</div></div>`).join('')}</div>`;
 if(c.type==='cal'){const W=['Дс','Сс','Ср','Бс','Жм','Сн','Жс'],cw=(RW-44)/7,n=Math.ceil((c.first+c.days)/7),rh=(h-118)/n,k=ss((t-(c.markAt??c.at))/.3);q=`<div style="position:absolute;left:22px;top:62px;width:${RW-44}px;font-weight:600;font-size:${Math.min(30,rh*.62)}px;text-align:center">${W.map((w,i)=>`<div style="position:absolute;left:${i*cw}px;width:${cw}px;font-size:18px;color:#ffffff90">${w}</div>`).join('')}${Array.from({length:c.days},(_,i)=>{const p=i+c.first,m=i+1===c.mark;return`<div style="position:absolute;left:${p%7*cw}px;top:${36+Math.floor(p/7)*rh}px;width:${cw}px;height:${rh}px;display:flex;align-items:center;justify-content:center;color:${m?'#fff':'#ffffffb0'}">${m?`<i style="position:absolute;width:${Math.min(cw,rh)*.96}px;height:${Math.min(cw,rh)*.96}px;border-radius:50%;background:${B?'#a3173f':'#3f86e0'};opacity:${k};transform:scale(${1.25-.25*k})"></i>`:''}<span style="position:relative">${i+1}</span></div>`}).join('')}</div>`}
 if(c.type==='text')q=`<div class="mid" style="padding-top:24px">${c.icon?`<img src="${c.icon}" style="height:96px;margin-bottom:10px">`:''}${cap(c.t,c.size||100,RW-60)}</div>`;
 return`<div class="pan" style="left:${RX}px;top:${y}px;width:${RW}px;height:${h}px;${vis(t,c.at,end)}">${c.tag?`<div class="tag">${c.tag}</div>`:''}${q}</div>`}
function checks(c,t,end){const n=c.items.filter(r=>t>=r.at).length,st=c.items.length>4?106:119;return`<div class="chk" style="left:${RX}px;width:${RW}px;top:424px;height:80px;justify-content:center;background:#16181d;border-color:transparent;${vis(t,c.at,end)}">${n} / ${c.items.length}</div>`+c.items.map((r,i)=>{const k=ss((t-r.at)/.25);return`<div class="chk" style="left:${RX}px;width:${RW}px;top:${526+i*st}px;background:color-mix(in srgb,#5a1029 ${k*100}%,#232326);${vis(t,c.at+.08*i,end)}"><u style="background:rgba(255,255,255,${k})"><span style="opacity:${k};display:flex">${CK('#5a1029')}</span></u><span style="font-size:${fit(r.t,29,RW-110,'chk0')}px">${r.t}</span></div>`}).join('')}
function subs(t,sc){const s=P.subs.find(s=>t>=s.s&&t<s.e);if(!s)return'';const L=s.lines.map(l=>{const big=l.big,W=l.w.map(([w,at,h])=>`<span class="w ${h?'hl':''}" style="opacity:${ss((t-at)/.16).toFixed(3)}">${w}</span>`).join(''),plain=l.w.map(w=>w[0]).join(' ');
  const sz=big?fit(plain,l.size||88,680):Math.min(l.size||45,fit(plain,45,680,'l'));return`<div class="l ${big?'cap':''}" style="font-size:${sz}px">${W}</div>`}).join('');
 return`<div class="sub" style="top:${s.y??(sc.layout==='board'?(B?1210:1232):1262)}px;opacity:${1-ss((t-s.e+.14)/.14)}">${L}</div>`}
function head(sc,t){ // kicker + капс + курсив
 const b=sc.layout==='board',e=sc.e,k=sc.kicker,h=sc.title,i=sc.script;let r='';
 if(k)r+=`<div class="cx kick" style="top:${k.y??(B?332:236)}px;${vis(t,k.at,e,8)}">${k.icon?`<img src="${k.icon}" style="height:60px;vertical-align:-16px;border-radius:14px;margin-right:18px">`:''}${k.t}</div>`;
 for(const h of[].concat(sc.title||[]))r+=`<div class="cx" style="top:${h.y??(b?264:(B?400:265))}px;${vis(t,h.at,e)}">${cap(h.t,h.size||(b?100:B?188:162),b?920:B?640:740)}</div>`;
 if(i)r+=`<div class="cx ital" style="top:${i.y??(b?402:520)}px;${vis(t,i.at,e,8)}">${i.t}</div>`;return r}
function insert(sc,t){ // цветная вставка на весь экран (без спикера)
 const k=sc.bg==='cream'?['#f2ebdd','#450d20']:[sc.bg&&sc.bg!=='bordo'?sc.bg:'#450d20','#f6efe2'],y=1920*(1-out((t-sc.s)/.45))-1920*Math.pow(cl((t-sc.e+.3)/.3),3);
 return`<div style="position:absolute;inset:0;background:${k[0]};color:${k[1]};transform:translateY(${y}px)">${sc.icon?`<img src="${sc.icon}" style="position:absolute;left:400px;top:380px;width:280px;height:280px;object-fit:contain;${vis(t,sc.s+.15)}">`:''}<div class="cx" style="top:700px;font-size:${fit((sc.top||[]).map(w=>w[0]).join(' '),50,900,'l')}px;font-weight:600">${(sc.top||[]).map(([w,a])=>`<span style="opacity:${ss((t-a)/.16)}">${w} </span>`).join('')}</div>${sc.big?`<div class="cx" style="top:780px;${vis(t,sc.big.at)}">${cap(sc.big.t,sc.big.size||250,900,`color:${k[1]};background:none;filter:none`)}</div>`:''}${sc.note?`<div class="cx" style="top:1180px;font-size:48px;font-weight:600;${vis(t,sc.note.at)}">${sc.note.t}</div>`:''}</div>`}
function price(c,t,e){return`<div class="pan" style="left:193px;top:970px;width:694px;height:452px;${vis(t,c.at,e)}"><div class="cx" style="width:690px;top:44px;font-size:42px;font-weight:600">${c.top||''}</div><div class="cx" style="width:690px;top:86px;${vis(t,c.bigAt??c.at+.2)}">${cap(c.t,165,560)}</div>${c.pill?`<div class="cx" style="width:690px;bottom:28px"><span class="pill">${c.pill}</span></div>`:''}</div>`}
function input(c,t,e){const n=Math.floor((t-c.at-.2)/(c.step||.1)),sent=c.sendAt&&t>=c.sendAt;return`<div style="position:absolute;inset:0;${vis(t,c.at,e)}"><div style="position:absolute;left:193px;top:1322px;font-size:26px;font-weight:600;background:#1b0a10e6;border-radius:26px;padding:9px 22px">➤ ${c.label||'Директ'}</div><div class="inp" style="top:1400px">${sent?'<span style="opacity:.75;font-size:32px">'+(c.sent||'Жіберілді ✓')+'</span>':c.t.slice(0,Math.max(0,n))}<u style="transform:scale(${c.sendAt?1-.14*Math.max(0,1-Math.abs(t-c.sendAt)/.12):1})">▶</u></div></div>`}
const src=(d,t,x)=>`media/${d}/${String(cl(Math.floor(t*FPS+1e-4)+1,1,P.frames)).padStart(5,0)}.${x}`;
async function set(im,s){if(im.dataset.s!==s){im.dataset.s=s;im.src=s;await im.decode().catch(()=>{console.error('нет файла '+s)})}}
window.render=async t=>{
 const i=Math.max(0,P.scenes.findLastIndex(s=>t>=s.s)),sc=P.scenes[i],pv=P.scenes[i-1],nx=P.scenes[i+1],bd=s=>s&&s.layout==='board';
 let m=bd(sc)?1:0;const mor=P.morph??B;if(mor&&pv&&pv.layout!=='insert'&&sc.layout!=='insert'&&bd(pv)!==bd(sc))m=lerp(bd(pv)?1:0,m,ss((t-sc.s)/.45));
 const R={};for(const k in FULL)R[k]=lerp(FULL[k],CARD[k],m);
 const pc=P.cuts?P.cuts.filter(x=>x>sc.s+.05&&x<=t+1e-4).length%2:0;const z=(sc.zoom||1)*(pc?(P.punch||1.1):1)*(1+(sc.push??.03)*cl((t-sc.s)/(sc.e-sc.s))),org=`${sc.cx??50}% ${sc.cy??38}%`;
 const box=`left:${R.x}px;top:${R.y}px;width:${R.w}px;height:${R.h}px;border-radius:${R.r}px;`;
 $('spk').style.cssText=box;$('spk').className='spk'+(m>.5?' card':'');$('rim').style.cssText=box+`opacity:${m}`;
 const behind=!bd(sc)&&sc.layout!=='insert'&&sc.title&&sc.behind!==false&&m<.01&&P.mask;$('man').style.cssText=box+`display:${behind?'block':'none'}`;
 const a=$('spk').firstElementChild,b=$('man').firstElementChild,br=sc.layout==='broll';
 const bs=br?(sc.src.match(/\.(jpe?g|png|webp)$/i)?sc.src:`${sc.src}/${String(Math.floor((t-sc.s)*FPS)%sc.n+1).padStart(5,0)}.jpg`):src('frames',t,'jpg');
 for(const e of[a,b]){e.style.transform=`scale(${z})`;e.style.transformOrigin=org;e.style.objectPosition=`${sc.ox??50}% ${sc.oy??50}%`}
 await set(a,bs);if(behind)await set(b,src('mask',t,'png'));
 $('shade').style.opacity=1-m;
 $('head').innerHTML=sc.layout==='insert'?'':head(sc,t);
 $('insert').innerHTML=sc.layout==='insert'?insert(sc,t):'';
 let u='';for(const c of sc.cards||[])if(t>=c.at)u+=c.type==='checks'?checks(c,t,sc.e):c.type==='price'?price(c,t,sc.e):c.type==='input'?input(c,t,sc.e):panel(c,t,c.out??sc.e);
 $('ui').innerHTML=u+(sc.layout==='insert'?'':subs(t,sc));
 $('st').className=sc.layout==='insert'&&sc.bg==='cream'?'cream':'';
 const p=cl(t/P.dur)*100;$('prog').innerHTML=`<b style="width:${p}%"></b><s style="left:${p}%"></s>`;
 $('badge').innerHTML=P.badge?`<span>${P.badge}</span>`:'';
 $('acc').innerHTML=P.account?`<span style="opacity:${ss((t-.3)/.4)}">${P.account.logo?`<img src="${P.account.logo}">`:''}${P.account.name}</span>`:'';
 const T=P.timer,on=T&&t>=T.at&&t<(T.out??1e9);$('timer').style.display=on?'block':'none';
 if(on){const v=Math.max(0,(T.from??86400)-Math.floor(t-T.at)),f=x=>String(x).padStart(2,0);$('timer').innerHTML=`<u style="opacity:${(t%1)<.5?1:.35}"></u>${f(v/3600|0)}:${f((v/60|0)%60)}:${f(v%60)}`}
 await Promise.all([...document.querySelectorAll('#ui img,#head img,#insert img,#acc img')].map(x=>x.decode().catch(()=>{})))};
window.READY=Promise.all(['1000 99px Flex','600 40px Int','italic 60px Corm'].map(f=>document.fonts.load(f,'AЖҚӘ₸'))).then(()=>document.fonts.ready);
// звуки: тихо, по одному на смену сцены и на карточку; свои — в PLAN.sfx [[t,имя,громкость]]
window.SFX=[...(P.sfx||[])];if(P.autosfx!==false)P.scenes.forEach((s,i)=>{if(i)SFX.push([s.s,s.layout==='insert'?'whoosh':'cin'+(i%3+1),.16]);for(const h of[].concat(s.title||[]))SFX.push([h.at,'thud',.14]);if(s.big)SFX.push([s.big.at,'thud',.2]);for(const c of s.cards||[]){SFX.push([c.at,'pop',.1]);for(const r of c.items||[])if(r.at>c.at)SFX.push([r.at,'tick',.1])}});
