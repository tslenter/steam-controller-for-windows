'use strict';
const $=id=>document.getElementById(id);
const names=()=>[tr("Off","Uit"),'A','B','X','Y','LB','RB',tr("L3 · Press left stick","L3 · Linkerstick indrukken"),tr("R3 · Press right stick","R3 · Rechterstick indrukken"),'View','Menu','Xbox',tr("D-pad up","D-pad omhoog"),tr("D-pad down","D-pad omlaag"),tr("D-pad left","D-pad links"),tr("D-pad right","D-pad rechts"),null,null,null,'LT','RT'];
const keys=()=>['L4','R4','L5','R5',tr("••• Key","••• Toets")];
let dev=null,epIn,epOut;
const fw=(location.pathname.endsWith("/Windows/Studio.html")?"../downloads/":"")+"SteamController-Windows-1.3.1.uf2";
function note(s='',err=false){$('msg').textContent=s;$('msg').className=err?'err':''}
function check(ok,msg){if(!ok)throw Error(msg)}
function ask(title,detail,action){
 const d=$('confirm');$('question').textContent=title;$('detail').textContent=detail;$('agree').textContent=action||tr('Continue','Doorgaan');d.returnValue='no';d.showModal();return new Promise(resolve=>d.onclose=()=>resolve(d.returnValue==='yes'))
}
function deadline(p){let t;return Promise.race([p,new Promise((_,no)=>t=setTimeout(()=>no(Error(tr("No USB response. Reconnect your puck.","Geen USB-antwoord. Verbind de puck opnieuw."))),3500))]).finally(()=>clearTimeout(t))}
async function send(...bytes){
 check(dev?.opened,tr("Connect your puck in Steam mode.","Verbind de puck in Steam-modus."));
 const r=await deadline(dev.transferOut(epOut,new Uint8Array(bytes)));
 check(r.status==='ok'&&r.bytesWritten===bytes.length,tr("The USB command was incomplete.","USB-opdracht niet volledig verzonden."))
}
async function read(){
 const r=await deadline(dev.transferIn(epIn,256));check(r.status==='ok'&&r.data,tr("No USB data received.","Geen USB-gegevens."));
 const d=new Uint8Array(r.data.buffer,r.data.byteOffset,r.data.byteLength);
 check(d.length===197&&d[0]===165&&d[1]===195&&[22,23,24].includes(d[2])&&d[3]===0&&d[196]===82,tr("Unknown firmware. Use the included UF2 or PC4 in Steam mode.","Onbekende firmware. Gebruik de meegeleverde UF2 of PC4 in Steam-modus."));
 return d
}
async function legacy(){
 if(dev?.opened)return;
 check(navigator.usb,tr("Open the wizard in Microsoft Edge or Google Chrome with WebUSB.","Open de wizard via Microsoft Edge of Google Chrome met WebUSB."));
 const d=await navigator.usb.requestDevice({filters:[0x1304,0x1305].map(productId=>({vendorId:0x28de,productId}))});
 dev=d;await d.open();if(!d.configuration)await d.selectConfiguration(1);
 const it=d.configuration.interfaces.find(({alternate:a})=>a.interfaceClass===255&&a.interfaceSubclass!==93&&['in','out'].every(k=>a.endpoints.some(e=>e.type==='bulk'&&e.direction===k)));
 check(it,tr("OpenPuck configuration interface not found. Check the mode.","Geen OpenPuck-configuratie-interface. Controleer de modus."));
 const endpoint=k=>it.alternate.endpoints.find(e=>e.type==='bulk'&&e.direction===k).endpointNumber;
 epIn=endpoint('in');epOut=endpoint('out');await d.claimInterface(it.interfaceNumber);
 const c=await deadline(d.controlTransferOut({requestType:'class',recipient:'interface',request:34,value:1,index:it.interfaceNumber}));
 check(c.status==='ok',tr("Cannot open the configuration interface.","Kan de configuratie-interface niet openen."));
}
function art(){
return `<div class="panel art"><svg viewBox="0 0 360 224" role="img" aria-label="${tr("Controller back, L4 and L5 on the left, R4 and R5 on the right","Achterkant van de controller met L4 en L5 links, R4 en R5 rechts")}"><defs><linearGradient id="shell" x2="0" y2="1"><stop stop-color="#424f60"/><stop offset="1" stop-color="#10151c"/></linearGradient><linearGradient id="edge"><stop stop-color="#1c252c"/><stop offset=".5" stop-color="#34414d"/><stop offset="1" stop-color="#171f27"/></linearGradient></defs>
<ellipse cx="180" cy="191" rx="127" ry="12" fill="#06090d" opacity=".36"/>
<path d="M66 54Q68 25 88 25H126L139 49H221L234 25H272Q292 25 294 54" fill="#101620" stroke="#73818c"/>
<path d="M56 69Q64 39 96 39L145 47H215L264 39Q296 39 304 69L324 169C330 211 289 216 268 189L228 144H132L92 189C71 216 30 211 36 169Z" fill="url(#shell)" stroke="#8193a3" stroke-width="1.3"/>
<path d="M85 50L122 54L129 139L87 185Q53 209 51 171Z M275 50L238 54L231 139L273 185Q307 209 309 171Z" fill="url(#edge)" stroke="#536270"/>
<rect x="139" y="67" width="82" height="58" rx="13" fill="#202932" stroke="#596674"/><circle cx="180" cy="97" r="13" stroke="#90a5b3" fill="none"/><circle cx="180" cy="97" r="5" fill="#77919f"/>
${keys().slice(0,4).map((k,i)=>`<g transform="translate(${i%2?247:113} ${i<2?83:125}) rotate(${i%2?-12:12})"><rect id="p${i}" x="-18" y="-16" width="36" height="32" fill="#224842" stroke="#76e3ca" rx="9"/><text y="5" fill="#adffef" font-size="14" font-weight="600" text-anchor="middle">${k}</text></g>`).join('')}</svg><small>${tr("Rear view · Steam Controller","Achteraanzicht · Steam Controller")}</small></div>`}
const t=tr,wait=n=>new Promise(r=>setTimeout(r,n)),u16=(a,i)=>a[i]+256*a[i+1],u32=(a,i)=>u16(a,i)+65536*u16(a,i+2),signed=(a,i)=>u16(a,i)<<16>>16
const basic=[7,8,7,8,227,0,1,1,1,10,1,100,0,64,64,16,0,30,17,30,17,0,0,100,100,100,100,0,0,100,100,128,128,128,128,...Array(21).fill(0)]
let circle=[Array(16).fill(0),Array(16).fill(0)],hid,step=location.hash.includes('health')?8:0,active=false,a=[],b=[],live=[],history=[],draft=basic.slice(),saved=basic.slice(),stamp=0,patch=0,slots=[],extent=[0,0],drops=0
const order=[0,2,3,4,5,6,8,1,9],version=()=>patch?'1.3.'+patch:'1.3'
const titles=()=>['Dashboard','Firmware','Controllers',t('Buttons','Knoppen'),'Trackpads',t('Sticks & test','Sticks & test'),'Rumble',null,t('Connection Health','Verbinding'),t('Settings','Instellingen')]
const dirty=()=>saved.some((v,i)=>draft[i]!==v),tag=()=>a[4]?'Xbox':'Steam'
const panel=(s,h)=>'<div class="panel"><h2>'+s+'</h2>'+h+'</div>',grid=(l,r)=>'<div class="grid">'+l+r+'</div>',btn=(id,text,c='')=>'<button class="'+c+'" id="'+id+'">'+text+'</button>',row=(...z)=>'<div class="row">'+z.join('')+'</div>',fields=(...z)=>'<div class="fields">'+z.join('')+'</div>'
const stats=p=>'<div class="stats">'+p.map(([l,v])=>'<div>'+l+'<b>'+v+'</b></div>').join('')+'</div>'
const escape=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const list=(i,l,items)=>'<label>'+l+'<select data-i="'+i+'">'+Object.entries(items).map(([v,n])=>n?'<option value="'+v+'" '+(+v===draft[i]?'selected':'')+'>'+escape(n)+'</option>':'').join('')+'</select></label>'
const num=(i,l,min,max,f=1,offset=0)=>'<label>'+l+'<input type="number" data-i="'+i+'" data-f="'+f+'" data-off="'+offset+'" step="'+f+'" min="'+min+'" max="'+max+'" value="'+((draft[i]-offset)*f)+'"></label>'
const toggle=(i,l)=>list(i,l,[t('Off','Uit'),t('On','Aan')])
const filters=[{usagePage:0xff53,usage:1}]
async function get(id,d=hid){
 let r=await deadline(d.receiveFeatureReport(id)),x=Array.from(new Uint8Array(r.buffer,r.byteOffset,r.byteLength))
 if(x.length===61&&x[0]===id)x.shift()
 check(x.length===60&&(id!==7||String.fromCharCode(...x.slice(0,4))==='SC13'),t('Check the puck firmware.','Controleer de puckfirmware.'));return x
}
async function cmd(op,data=[]){
 check(hid?.opened,t('Connect the puck first.','Verbind eerst de puck.'))
 let p=new Uint8Array(60);p.set([83,67,87,op,...data]);await deadline(hid.sendFeatureReport(9,p))
}
async function detach(){
 let d=hid;hid=null;a=[];b=[];live=[];history=[];stamp=0;patch=0;slots=[];extent=[0,0]
 if(d?.opened)await d.close().catch(()=>{})
 if(dev?.opened)await dev.close().catch(()=>{});dev=null
}
async function connect(auto=false){
 if(hid)return detach()
 check(navigator.hid,t('Open in Edge or Chrome.','Open in Edge of Chrome.'))
 const ds=auto?(await navigator.hid.getDevices()).filter(d=>d.collections.some(x=>x.usagePage===0xff53)):await navigator.hid.requestDevice({filters})
 if(!ds.length||auto&&ds.length!==1)return
 const d=ds[0];await d.open()
 try{
  const h=await get(7,d),cfg=await get(9,d),s=cfg.slice(0,56)
  patch=cfg[56];slots=patch?await get(13,d):[];s.fill(0,35,47)
  check(s[13]&&s[14],t('Try again after the puck starts.','Probeer het opnieuw na het opstarten.'))
  if(!dirty())draft=s.slice()
  saved=s;a=h;hid=d;await poll()
 }catch(e){await d.close();throw e}
}
async function save(){
 check(valid(draft),t('Check thresholds, ranges and keys.','Controleer drempels, bereiken en toetsen.'))
 await cmd(1,draft)
 for(let i=0;i<15;i++){
  await wait(140);let s=(await get(9)).slice(0,56)
  if(draft.every((v,k)=>s[k]===v)){saved=s;note(t('Saved and read back.','Opgeslagen en teruggelezen.'));return}
 }
 throw Error(t('Save not confirmed. Reconnect and verify.','Opslaan niet bevestigd. Verbind opnieuw en controleer.'))
}
function valid(s){
 return Array.isArray(s)&&s.length===56&&s.every(x=>Number.isInteger(x)&&x>=0&&x<=255)&&s.slice(0,4).every(x=>names()[x])&&keyboard[s[4]]&&s.slice(5,9).every(x=>x<=1)&&[5,10,30,60].includes(s[9])&&s[10]<2&&s[11]>=5&&s[11]<=250&&s[12]<=6&&s[13]&&s[14]&&s[15]&&s[15]<=64&&s[16]<2&&[0,1].every(i=>s[17+2*i]>s[18+2*i]&&s[18+2*i]&&s[21+i]<s[23+i]&&s[23+i]<=100&&s[25+i]>0&&s[25+i]<=200&&s[27+i]<s[29+i]&&s[29+i]<=100)&&s.slice(35,47).every(x=>x===0)&&s[51]<=2&&s.slice(47,51).every(v=>v<=1)
}
function download(name,data){
 let e=document.createElement('a');e.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));e.download='SteamController-1.3.1-'+name+'.json';e.click();setTimeout(()=>URL.revokeObjectURL(e.href),3000)
}
async function load(kind,fn){
 let input=document.createElement('input');input.type='file';input.accept='.json'
 input.onchange=()=>run(async()=>{let file=input.files[0];check(file.size<8192,'8 KiB max');let j=JSON.parse(await file.text());check(j.format===kind,t('Wrong file.','Verkeerd bestand.'));await fn(j.data)})
 input.click()
}
const confirmOp=(text)=>ask(text,t('The controller will disconnect.','De controller wordt losgekoppeld.'))
async function bonds(data){
 await legacy()
 try{
  await send(1);await read()
  if(!data){await send(9);let r=await deadline(dev.transferIn(epIn,128));const z=Array.from(new Uint8Array(r.data.buffer,r.data.byteOffset,r.data.byteLength));check(z.length===100&&z[0]===167&&z[2]===1,'Pairing format');download('private',{format:'SC-pair1',data:z});return}
  check(Array.isArray(data)&&data.length===100&&data[0]===167&&data[1]===98&&data[2]===1&&data[3]<16&&data.every(x=>Number.isInteger(x)&&x>=0&&x<=255),'Pairing format')
  if(!await confirmOp(t('Replace all saved pairings?','Alle opgeslagen koppelingen vervangen?')))return
  for(let i=0;i<4;i++){await send(13,i,(data[3]>>i)&1,...data.slice(4+24*i,28+24*i));await read()}
  await send(14,255);await detach()
 }finally{if(dev?.opened)await dev.close();dev=null}
}
function health(){
 const val=(i,unit='')=>b.length?u32(b,i)+unit:'—',us=i=>b.length&&u32(b,0)?val(i,' µs'):'—'
 const r=history.filter(x=>x>0),db=x=>x?-x+' dBm':'—',signal=r.length?db(Math.round(r.reduce((a,x)=>a+x,0)/r.length)):'—'
 const pol=u16(a,16),miss=u16(a,22),crc=u16(a,20)
 return grid(panel(t('Signal · 120 samples','Signaal · 120 metingen'),'<strong>'+db(a[5]?a[8]:0)+'</strong><div class="spark">'+history.map((v,i)=>'<span style="grid-column:'+(121-history.length+i)+';height:'+(v?Math.min(100,Math.max(3,110-v)):1)+'%"></span>').join('')+'</div>'+stats([[t('Mean','Gemiddeld'),signal],[t('Range','Bereik'),r.length?db(Math.max(...r))+' / '+db(Math.min(...r)):'—'],[t('Channel','Kanaal'),a[9]],['TX',a[44]+' dBm'],['Poll / '+t('fresh','nieuw'),pol+' / '+u16(a,18)+' Hz'],['CRC / '+t('no reply','geen antwoord'),crc+' / '+miss+' s⁻¹'],[t('No reply estimate','Geen antwoord ≈'),pol?(100*miss/pol).toFixed(1)+'%':'—'],['QoS',a[43]?'Auto':'—'],['Jitter',val(28,' µs')],[t('Longest gap','Langste pauze'),val(32,' µs')],[t('Link losses','Onderbrekingen'),u32(a,24)],[t('Reconnect','Herverbinden'),u32(a,28)+' ms'],['USB Sleep',u32(a,32)],['RF recovery',u16(a,36)],['USB / loop stack',u16(a,38)+' / '+u16(a,40)],[t('Uptime','Bedrijfstijd'),Math.floor(u32(a,12)/1000)+' s']])),
 panel(t('Latency · Xbox','Vertraging · Xbox'),stats([[t('USB submission · mean','USB-aanbod · gem.'),us(4)],[t('Peak','Piek'),us(8)],[t('USB complete · mean','USB voltooid · gem.'),us(12)],[t('Peak','Piek'),us(16)],['P95',b.length&&u32(b,0)?u16(b,40)+' µs':'—'],['P99',b.length&&u32(b,0)?u16(b,42)+' µs':'—'],[t('Reports','Rapporten'),val(0)],['USB errors',val(24)],[t('Replaced','Vervangen'),val(20)],['RF input',val(36)],[t('Rumble queue errors','Trilwachtrijfouten'),val(44)],[t('Rumble queue recovered','Trilwachtrij hersteld'),val(48)],['RAM · heap',b.length?Math.round(u32(b,54)/1024)+' KiB':'—'],[t('Start reason','Opstartreden'),['—','Power','Reset','Watchdog','Lockup','Fault','Restart','Software','Wake'][b[53]]||'—'],['Watchdog stage',b[52]===255?'—':b[52]??'—'],[t('Last interruption','Laatste onderbreking'),u32(a,24)?t('RF silence >300 ms','Radiostilte >300 ms'):'—']])+'<p>'+t('Both timers start at decoded input. Excludes radio travel and Windows. P95/P99 use the last 128 completed reports.','Beide tijden starten bij gedecodeerde invoer. Exclusief radiotransport en Windows. P95/P99 gebruiken de laatste 128 voltooide rapporten.')+'</p>'+row(btn('reset',t('Reset counters','Tellers wissen')),btn('export',t('Save snapshot','Momentopname opslaan')))+'<small>'+t('RAM only. Export is manual.','Alleen RAM. Exporteren gaat handmatig.')+'</small>'))
}
function monitor(){
 let x=$('live');if(!x)return
 if(!hid){x.textContent=t('Connect a puck for live data.','Verbind een puck voor live gegevens.');return}
 if(step===8){x.innerHTML=health();return}
 if(step===0){x.innerHTML=stats([[t('Mode','Modus'),tag()],['Firmware',version()],[t('Charge status','Laadstatus'),!a[5]?'—':a[7]===2?t('Charging','Laden'):a[7]===4?t('Full','Vol'):a[7]===1?t('On battery','Op batterij'):'—'],['Slot',a[11]||'—'],[t('Battery','Batterij'),a[5]&&a[6]?a[6]+'%':'—'],['RF',a[5]&&a[8]?'-'+a[8]+' dBm':'—'],[t('Paired','Gekoppeld'),a[10]],[t('Controller','Controller'),a[5]?'Online':'Offline']]);return}
 if(step===2){
  let html='<p>'+a[10]+' / 4 '+t('paired','gekoppeld')+'</p>'+[0,1,2,3].map(i=>{
   const online=a[48+3*i],used=slots[0]&(1<<i),id=used?' · '+shortId(i):''
   const state=online?'Online · −'+a[50+3*i]+' dBm'+(a[49+3*i]?' · '+a[49+3*i]+'%':''):used||!patch?'Offline':t('Empty','Vrij')
   return '<div class="slot"><div><b>Slot '+(i+1)+id+'</b><br>'+state+'</div>'+(used?btn('remove'+i,t('Remove','Verwijderen')):'')+'</div>'
  }).join('')
  if(!patch)html+='<p>'+t('Update the puck to remove individual controllers.','Werk de puck bij om controllers apart te verwijderen.')+'</p>'
  if(x.innerHTML!==html)x.innerHTML=html
  return
 }
 if(!live.length||!a[5]){x.textContent=t('Waiting for input','Wachten op invoer');return}
 const stick=[10,12,14,16].map(i=>signed(live,i)),bits=u32(live,52)
 const pad=['A','B','X','Y','•••','R3','Menu','R4','R5','RB','↓','→','←','↑','View','L3','Steam','L4','L5','LB','','R touch','R click','RT','','L touch','L click','LT'].filter((s,i)=>s&&(bits&(1<<i))).join(' · ')
 let out=stats([['L · '+t('pressure','druk'),u16(live,48)],['R · '+t('pressure','druk'),u16(live,50)],['LT',Math.min(255,u16(live,6)>>7)],['RT',Math.min(255,u16(live,8)>>7)]])
 if(step!==4)out+=fields(...[0,1].map(i=>{let X=stick[i*2]/32768,Y=stick[i*2+1]/32768,r=Math.hypot(X,Y)*100;extent[i]=Math.max(r,extent[i]);if(r<20)drift[i]=Math.max(r,drift[i]);let sector=Math.floor((Math.atan2(Y,X)+Math.PI)*8/Math.PI)%16;circle[i][sector]=Math.max(circle[i][sector],r);return '<div><div class="meter"><b style="left:'+(50+50*X)+'%;top:'+(50-50*Y)+'%"></b></div>'+['L','R'][i]+' · '+r.toFixed(1)+'% · max '+extent[i].toFixed(1)+'%<br>'+t('Circle','Cirkel')+' · '+circle[i].filter(v=>v>60).length+'/16'+(circle[i].every(v=>v>60)?' · Δ '+(Math.max(...circle[i])-Math.min(...circle[i])).toFixed(1)+'%':'')+'</div>'}))
 x.innerHTML=out+'<p>'+pad+'</p>'
}
async function poll(){
 if(!hid)return
 let d=hid,h=await get(7,d)
 if(d!==hid)return
 a=h
 if(step===8){b=await get(8,d);history=[...await get(11,d),...await get(12,d)]}
 if(step===2&&patch)slots=await get(13,d)
 if([4,5].includes(step))live=await get(10,d)
 if(d!==hid)return
 if(step!==8&&Date.now()-stamp>=990){history.push(a[5]?a[8]:0);if(history.length>120)history.shift();stamp=Date.now()}
 monitor()
}
function render(){
 document.documentElement.lang=lang;$('language').value=lang
 $('state').textContent=hid?tag()+' · '+version():'Offline'
 $('connect').textContent=hid?t('Disconnect','Loskoppelen'):t('Connect','Verbinden')
 $('nav').innerHTML=order.map((i,j)=>'<button data-go="'+i+'" aria-current="'+(i===step)+'">'+String(j+1).padStart(2,'0')+'　'+titles()[i]+'</button>').join('')
 $('cancel').textContent=t('Cancel','Annuleren')
 $('back').disabled=!step;$('back').textContent=t('← Back','← Terug')
 $('next').textContent=step===9?'Dashboard':t('Next →','Verder →')
 $('foot').textContent='Windows 1.3.1 · 250 Hz'
 const l='<div id="live"></div>',mode=t('Hold L4 + R4 + L5 + R5, then press A for Steam or X for Xbox.','Houd L4 + R4 + L5 + R5 vast en druk op A voor Steam of X voor Xbox.')
 const keymap=Object.fromEntries(keyboard.map((n,i)=>[i,keyLabel(n)]).filter(Boolean))
 let h=''
 if(step===0)h=grid(art(),panel(t('Your puck','Je puck'),l+
 '<p>'+t('Switch modes to use Steam Input or Xbox controls. The puck restarts briefly.','Wissel tussen Steam Input en Xbox-bediening. De puck start kort opnieuw op.')+'</p>'+
 row(btn('steam',t('Switch to Steam','Naar Steam-modus')),btn('xbox',t('Switch to Xbox','Naar Xbox-modus')))+
 '<div class="divide">'+t('Check signal and latency without changing modes.','Bekijk signaal en vertraging zonder van modus te wisselen.')+row(btn('health',t('View Connection Health →','Verbinding bekijken →'),'quiet'))+'</div>'))
 if(step===1)h=panel('nRF52840 Pro Micro · 1.3.1',
 '<p>'+t('Close Steam and plug in just one puck. With the installed Windows x64 suite and puck firmware 1.3 or later, approve the updater to enter DFU, copy the firmware and verify the version. Leave the puck connected.','Sluit Steam af en sluit één puck aan. Met de geïnstalleerde Windows x64-suite en puckfirmware vanaf 1.3 zet de updater na bevestiging de puck in DFU, kopieert de firmware en controleert de versie. Laat de puck aangesloten.')+'</p>'+
 row('<a class="upgrade" href="scw-update://'+lang+'">'+t('Flash latest firmware','Nieuwste firmware flashen')+'</a>')+
 '<p>'+t('Uses the included firmware offline. You can flash the same version again. Already in DFU? Confirm the drive letter. Keep the updater in front. Copying begins after a 3-second countdown. The drive disappears on restart.','Gebruikt de meegeleverde firmware offline. Je kunt dezelfde versie opnieuw flashen. Al in DFU? Bevestig de stationsletter. Houd de updater op de voorgrond. Het kopiëren begint na 3 seconden aftellen. Bij de herstart verdwijnt het station.')+'</p>'+
 '<details class="divide"><summary>'+t('Manual update','Handmatig bijwerken')+'</summary><ol><li>'+
 t('Check the Adafruit UF2 bootloader, S140 6.1.1 / 6.1.2 and application start 0x26000. If you already see INFO_UF2.TXT, skip to step 3.','Controleer de Adafruit UF2-bootloader, S140 6.1.1 / 6.1.2 en applicatiestart 0x26000. Zie je INFO_UF2.TXT al, ga dan naar stap 3.')+'</li><li>'+
 (hid?t('Start DFU on the connected puck.','Start DFU op de verbonden puck.'):mode+' '+t('Use Steam mode with Steam closed. Select your puck when prompted.','Gebruik Steam-modus met Steam afgesloten. Kies de puck zodra daarom gevraagd wordt.'))+row(btn(hid?'dfu':'legacy',t('Enter DFU','Start DFU')))+'</li><li>'+
 t('Copy this file once to the drive containing INFO_UF2.TXT. Wait for it to disappear, then reconnect and check Dashboard.','Kopieer dit bestand één keer naar het station met INFO_UF2.TXT. Wacht tot het verdwijnt, verbind opnieuw en controleer het dashboard.')+row('<a download href="'+fw+'">↓ SteamController-Windows-1.3.1.uf2</a>')+'</li></ol></details>')
 if(step===2)h=grid(panel(t('Saved controllers','Opgeslagen controllers'),l),panel(t('Pair up to four controllers','Koppel tot vier controllers'),
 t('Add one at a time. Xbox mode uses one controller at a time.','Voeg ze één voor één toe. In Xbox-modus gebruik je één controller tegelijk.')+
 '<details class="add"><summary>'+t('+ Add controller via Steam','+ Controller toevoegen via Steam')+'</summary><ol><li>'+t('Use Steam mode.','Gebruik de Steam-modus.')+' '+mode+(hid&&a[4]?row(btn('steam',t('Switch to Steam','Naar Steam-modus'))):'')+'</li><li>'+
 t('Connect the puck and the new controller via USB. Open Steam → Settings → Controller → Add a Controller.','Sluit de puck en de nieuwe controller aan via USB. Open Steam → Instellingen → Controller → Controller toevoegen.')+'</li><li>'+
 t('Follow Steam’s steps. Unplug only the controller cable, then check its slot.','Volg de stappen in Steam. Haal alleen de controllerkabel los en controleer het slot.')+'</li></ol></details>'+
 '<details class="divide"><summary>'+t('Replacing your puck?','Je puck vervangen?')+'</summary><p>'+
 t('Close Steam and use Steam mode. Export the pairings from your old puck. Connect only the replacement, then import the file to replace all four slots. Keep this unencrypted file private.','Sluit Steam af en gebruik Steam-modus. Maak een back-up van de koppelingen op je oude puck. Sluit alleen de nieuwe puck aan en zet de back-up terug. Dit vervangt alle vier slots. Bewaar het onversleutelde bestand privé.')+'</p>'+
 row(btn('bexp',t('Back up pairings','Back-up maken')),btn('bimp',t('Restore pairings','Back-up terugzetten')))+'</details>'))
 if(step===3)h=grid(panel('Xbox',fields(...keys().map((k,i)=>list(i,k,i===4?keymap:names())),toggle(5,t('Swap A/B and X/Y','A/B en X/Y wisselen')))),art())
 if(step===4)h=grid(panel(t('Mouse and wheel','Muis en scrollwiel'),fields(num(13,'X · '+t('divisor','deler'),1,255),num(14,'Y · '+t('divisor','deler'),1,255),num(15,t('Scroll steps','Scrollstappen'),1,64),toggle(16,t('Reverse scroll','Scrollrichting omkeren')),toggle(47,t('Click motion guard','Beweging bij klik dempen')),toggle(48,t('Acceleration','Acceleratie')),toggle(49,t('Smoothing','Afvlakking')))+l),panel(t('Click pressure','Klikdruk'),t('Left pad → right click. Right pad → left click. Release must be lower than press. Lower divisors increase speed.','Links → rechtsklik. Rechts → linksklik. Loslaatdruk moet lager zijn dan klikdruk. Een lagere deler verhoogt de snelheid.')+fields(...[17,18,19,20].map(i=>num(i,(i<19?'L · ':'R · ')+(i%2?t('Press','Klik'):t('Release','Loslaten')),100,25500,100)))))
 if(step===5)h=grid(panel(t('Sticks and triggers','Sticks en triggers'),fields(...[0,1].flatMap(i=>[num(21+i,'LR'[i]+' · deadzone %',0,99),num(23+i,'LR'[i]+' · max %',1,100),num(25+i,'LR'[i]+' · gain %',1,200),num(27+i,'LR'[i]+'T · min %',0,99),num(29+i,'LR'[i]+'T · max %',1,100)]))),panel(t('Raw input','Ruwe invoer'),l+row(btn('ring',t('Reset circle test','Cirkeltest wissen')))+t('Release both sticks before centering.','Laat beide sticks los voor het centreren.')+row(btn('drift',t('Measure drift and center','Drift meten en centreren')),btn('center',t('Set center','Centreren')),btn('neutral',t('Reset calibration','Kalibratie wissen')))))+panel('Windows · XInput',t('Press A in Xbox mode. Open Win + R → joy.cpl for the Windows test. Check both trackpad clicks on the desktop.','Druk op A in Xbox-modus. Open Win + R → joy.cpl voor de Windows-test. Test de trackpadklikken op het bureaublad.')+'<p id="game"></p>')
 if(step===6)h=panel('Xbox · Rumble',t('Strength scales game vibration. 200% is the original setting. Style changes the motor response. Trackpad feedback controls the feel of a click. Save before testing.','Sterkte bepaalt hoe krachtig je de game voelt. 200% is de oorspronkelijke instelling. Stijl verandert de motorrespons. Trackpadfeedback bepaalt of je de klik voelt. Sla op vóór het testen.')+fields(toggle(7,'Rumble'),num(11,t('Strength % · original 200','Sterkte % · origineel 200'),10,500,2),list(12,t('Style','Stijl'),lang==='nl'?['Normaal','Mono','Zwaar','Licht','Omwisselen','Krachtig','Zacht']:['Normal','Mono','Heavy','Light','Swap','Punchy','Soft']),toggle(6,t('Trackpad feedback','Trackpadfeedback')))+row(btn('both',t('Both motors','Beide motoren')),btn('low',t('Low frequency','Lage frequentie')),btn('high',t('High frequency','Hoge frequentie'))))

 if(step===8)h=l
 if(step===9)h=grid(panel(t('Power and radio','Energie en radio'),fields(toggle(8,t('Remember mode','Modus onthouden')),toggle(10,'USB Sleep'),list(9,t('Delay','Vertraging'),{5:'5 s',10:'10 s',30:'30 s',60:'60 s'}),list(51,'TX',{0:'+8 dBm',1:'+4 dBm',2:t('Adaptive · experimental','Automatisch · experimenteel')}),toggle(50,t('Block USB wake','USB-wekken blokkeren')))+t('USB Sleep sends power-off after sustained suspend. The controller may need to be turned on manually. Restart the puck after changing radio power.','USB Sleep stuurt een uitschakelopdracht bij aanhoudende USB-slaap. Zet de controller zo nodig zelf aan. Herstart de puck na een wijziging in zendvermogen.')+row(btn('shutdown',t('Controller off','Controller uit')),btn('restart',t('Restart puck','Puck herstarten')))),panel(t('Backups','Back-ups'),t('Import previews settings. Save to apply. Pairings are managed separately in step 03.','Controleer de geïmporteerde instellingen en sla op. Koppelingen staan apart in stap 03.')+row(btn('sexp','Export'),btn('simp','Import'),btn('defaults',t('Defaults','Standaard')))+row(btn('factory',t('Factory reset','Fabrieksinstellingen')))))
 $('content').innerHTML='<div class="eyebrow">WINDOWS　/　1.3.1</div><h1>'+titles()[step]+'</h1>'+h+([3,4,5,6,9].includes(step)?'<div id="savebar">'+row(btn('save',t('Save to puck','Opslaan op puck'),'primary'),btn('undo',t('Undo','Ongedaan maken')),'<span id="notice"></span>')+'</div>':'')
 const link=document.querySelector('.upgrade')
 if(link)link.onclick=()=>note(t('Opening the Windows updater… Confirm the prompt to write 1.3.1, even if it is already installed.','Windows-updater openen… Bevestig om 1.3.1 te schrijven, ook als deze versie al is geïnstalleerd.'))
 monitor();changed()
 for(const id of ['steam','xbox'])if($(id))$(id).disabled=!hid||!!a[4]===(id==='xbox')
}
function changed(){if($('notice')){$('notice').textContent=dirty()?t('Unsaved changes','Niet opgeslagen'):' ';$('save').disabled=!hid||!dirty()}}
async function run(fn){
 if(active)return
 active=true;note();try{await fn()}catch(e){note(e.message,true);if(dev?.opened)await dev.close().catch(()=>{});dev=null}finally{active=false;render()}
}
function go(i){step=i;note();render();scrollTo(0,0)}
const actions={ring:()=>{circle=[Array(16).fill(0),Array(16).fill(0)];extent=[0,0]},drift:async()=>{
 check(hid&&a[5],t('Connect first','Eerst verbinden'));let peaks=[0,0],centers=[0,0,0,0]
 for(let i=0;i<32;i++){const r=await get(10);for(let j=0;j<4;j++)centers[j]+=signed(r,10+2*j)/32
 for(let j=0;j<2;j++)peaks[j]=Math.max(peaks[j],Math.hypot(signed(r,10+4*j),signed(r,12+4*j))*100/32768)
 await wait(35)}
 check(peaks.every(v=>v<12),t('Release sticks and retry.','Laat de sticks los en probeer opnieuw.'))
 draft.splice(31,4,...centers.map(x=>Math.round(x/32)+128));note(t('Peak at rest · ','Piek in rust · ')+peaks.map(x=>x.toFixed(2)+'%').join(' / '))
},connect:()=>connect(),health:()=>go(8),save,undo:()=>draft=saved.slice(),defaults:()=>draft=basic.slice(),neutral:()=>draft.splice(21,14,...basic.slice(21,35)),center:()=>{
 check(a[5]&&live.length,t('Connect first','Eerst verbinden'));let c=[10,12,14,16].map(i=>Math.round(signed(live,i)/32)+128);check(c.every(v=>v>=0&&v<=255),t('Release both sticks.','Laat beide sticks los.'));draft.splice(31,4,...c)
},legacy:async()=>{await legacy();try{await send(1);const s=await read();const ver=new TextDecoder().decode(s.slice(41,53)).replace(/[^a-zA-Z0-9._-]/g,'');if(!await confirmOp('Firmware '+ver+' → DFU'))return;await send(12)}finally{await detach()}},
bexp:()=>bonds(),bimp:()=>load('SC-pair1',bonds),
factory:async()=>{if(!await confirmOp(t('Erase settings AND pairings?','Instellingen EN koppelingen wissen?')))return;await legacy();await send(1);await read();await send(10,69,82,83);await detach()},
sexp:()=>download('settings',{format:'SC13',data:draft}),simp:()=>load('SC13',s=>{if(Array.isArray(s))s.fill(0,35,47);check(valid(s),t('Invalid file','Ongeldig bestand'));draft=s.slice()}),
reset:async()=>{await cmd(2);history=[];await wait(180);await poll()},export:()=>{
 const e=document.createElement('a'),h='uptime_ms,mode,poll_hz,fresh_hz,crc_s,miss_s,losses,samples,queue_us,max_queue_us,complete_us,max_complete_us,p95_us,p99_us,jitter_us,usb_errors,rumble_errors,signal_dbm'
 const v=[u32(a,12),tag(),u16(a,16),u16(a,18),u16(a,20),u16(a,22),u32(a,24),u32(b,0),u32(b,4),u32(b,8),u32(b,12),u32(b,16),u16(b,40),u16(b,42),u32(b,28),u32(b,24),u32(b,44),history.map(x=>x?-x:'NA').join(' ')]
 e.download='SteamController-1.3.1-health.csv';e.href=URL.createObjectURL(new Blob([h+'\r\n'+v.join(',')+'\r\n'],{type:'text/csv'}));e.click();setTimeout(()=>URL.revokeObjectURL(e.href),3000)
}}
const shortId=i=>slots.slice(7+i*8,9+i*8).map(n=>n.toString(16).padStart(2,'0')).join('').toUpperCase()
for(let i=0;i<4;i++)actions['remove'+i]=async()=>{
 const device=hid,id=slots.slice(1+i*8,9+i*8)
 check(!dirty(),t('Save or undo changes first.','Sla wijzigingen eerst op of maak ze ongedaan.'))
 if(!await ask(t('Remove controller from slot ','Controller verwijderen uit slot ')+(i+1)+' · '+shortId(i)+'?',t('The puck restarts. Other pairings stay saved.','De puck herstart. Andere koppelingen blijven behouden.'),t('Remove','Verwijderen')))return
 check(device===hid&&id.length===8&&slots[0]&(1<<i),t('Reconnect first.','Verbind opnieuw.'))
 await cmd(11,[i,...id,209]);await wait(450)
 let status=await get(7,device).catch(()=>null)
 check(!status||status[42]!==3,t('Could not remove. Refresh and retry.','Verwijderen mislukt. Vernieuw en probeer opnieuw.'))
 await detach();note(t('Reconnect to check the slot.','Verbind opnieuw om het slot te controleren.'))
}
for(const [id,op] of Object.entries({both:3,low:4,high:5,shutdown:6,steam:7,xbox:8,dfu:9,restart:10}))actions[id]=async()=>{
 if(op>=6&&(!await confirmOp($(id).textContent+'?')))return
 await cmd(op);if(op>=7)await detach()
}
$('content').onclick=e=>{let id=e.target.closest('button')?.id;if(Object.hasOwn(actions,id))run(actions[id])}
$('content').onchange=e=>{let el=e.target;if(el.dataset.i===undefined)return
 if(!el.checkValidity()||el.value===''){el.reportValidity();el.value=(draft[+el.dataset.i]-Number(el.dataset.off||0))*Number(el.dataset.f||1);return}
 draft[+el.dataset.i]=+el.value/Number(el.dataset.f||1)+Number(el.dataset.off||0);changed()}
$('nav').onclick=e=>{let z=e.target.closest('button');if(z)go(+z.dataset.go)}
$('next').onclick=()=>go(order[(order.indexOf(step)+1)%order.length]);$('back').onclick=()=>go(order[Math.max(0,order.indexOf(step)-1)]);$('connect').onclick=()=>run(actions.connect)
$('language').onchange=()=>{lang=$('language').value;try{localStorage.setItem('scw.131.language',lang)}catch{}render()}
window.onbeforeunload=e=>{if(dirty()){e.preventDefault();e.returnValue=true}}
navigator.hid?.addEventListener('disconnect',e=>{if(hid===e.device)run(detach)})
navigator.hid?.addEventListener('connect',()=>{if(!hid&&!dirty())run(()=>connect(true))})
let polling=false
async function cycle(){
 if(!active&&!polling&&hid&&!document.hidden){
  polling=true;try{await poll();drops=0;if($('game'))$('game').textContent=Array.from(navigator.getGamepads()).filter(g=>g?.mapping==='standard').map(g=>g.id+' · '+g.buttons.map((b,i)=>b.pressed?i:'').join(' ')).join(' ')}
  catch(e){if(++drops>=3){await detach();render();note(e.message,true)}}finally{polling=false}
 }
 setTimeout(cycle,[4,5].includes(step)?60:1000)
}
render();cycle();if(navigator.hid)run(()=>connect(true))
