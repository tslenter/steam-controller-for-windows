'use strict';
const $=id=>document.getElementById(id);
const steps=['Verbinden','Firmware','Knoppen','Spelen'];
const names=['Uit','A','B','X','Y','LB','RB','L3 · Linkerstick indrukken','R3 · Rechterstick indrukken','View','Menu','Xbox','D-pad omhoog','D-pad omlaag','D-pad links','D-pad rechts',null,null,null,'LT','RT'];
const keys=['L4','R4','L5','R5','••• Toets'];
let dev=null,epIn,epOut,statusFrame=null,step=0,working=false,draft={...defaults},edited=new Set(),leaving=false;
const positions={40:75,41:76,42:77,43:78,44:79,45:80,46:81,48:83,16:24};
const fw='SteamController-Windows-1.1.uf2';
function note(s='',err=false){$('msg').textContent=s;$('msg').className=err?'err':''}
function check(ok,msg){if(!ok)throw Error(msg)}
function ask(title,detail,action){
 const d=$('confirm');$('question').textContent=title;$('detail').textContent=detail;$('agree').textContent=action;d.returnValue='no';d.showModal();return new Promise(resolve=>d.onclose=()=>resolve(d.returnValue==='yes'))
}
function deadline(p){let t;return Promise.race([p,new Promise((_,no)=>t=setTimeout(()=>no(Error('Geen USB-antwoord. Verbind de puck opnieuw.')),3500))]).finally(()=>clearTimeout(t))}
async function send(...bytes){
 check(dev?.opened,'Verbind de puck in Steam-modus.');
 const r=await deadline(dev.transferOut(epOut,new Uint8Array(bytes)));
 check(r.status==='ok'&&r.bytesWritten===bytes.length,'USB-opdracht niet volledig verzonden.')
}
async function read(){
 const r=await deadline(dev.transferIn(epIn,256));check(r.status==='ok'&&r.data,'Geen USB-gegevens.');
 const d=new Uint8Array(r.data.buffer,r.data.byteOffset,r.data.byteLength);
 check(d.length===197&&d[0]===165&&d[1]===195&&[22,23,24].includes(d[2])&&d[3]===0&&d[196]===82,'Onbekende firmware. Gebruik de meegeleverde UF2 of PC4 in Steam-modus.');
 return d
}
function compatible(){return statusFrame?.[2]===24 && version()==='1.1-win'}
function adopt(s,merge=false){
 statusFrame=s;
 if(!merge)edited.clear();
 for(const [k,i] of Object.entries(positions)){
   if(!edited.has(k))draft[k]=compatible()?s[i]:defaults[k];
   if(compatible()&&draft[k]===s[i])edited.delete(k);
 }
}
function dirty(){return edited.size>0}
function version(){return new TextDecoder().decode(statusFrame.slice(41,53)).replace(/[^a-zA-Z0-9._-]/g,'')}
async function release(){let d=dev;dev=null;statusFrame=null;if(d?.opened)await d.close().catch(()=>{})}
async function run(fn){
 if(working)return; working=true;note();document.querySelector('main').inert=true;$('connect').disabled=true;
 try{await fn()}catch(e){if(e.name!=='NotFoundError'){await release();note(e.message+' Controleer na opnieuw verbinden welke instellingen zijn bewaard.',true)}else note('Geen apparaat geselecteerd. Gebruik alle vier de achterknoppen + A voor Steam-modus.')}
 finally{working=false;document.querySelector('main').inert=false;$('connect').disabled=false;render()}
}
async function connect(){
 if(dev){await release();note('USB-verbinding vrijgegeven.');return}
 check(navigator.usb,'Open de wizard via Microsoft Edge of Google Chrome met WebUSB.');
 const d=await navigator.usb.requestDevice({filters:[0x1304,0x1305].map(productId=>({vendorId:0x28de,productId}))});
 dev=d;await d.open();if(!d.configuration)await d.selectConfiguration(1);
 const it=d.configuration.interfaces.find(({alternate:a})=>a.interfaceClass===255&&a.interfaceSubclass!==93&&['in','out'].every(k=>a.endpoints.some(e=>e.type==='bulk'&&e.direction===k)));
 check(it,'Geen OpenPuck-configuratie-interface. Controleer de modus.');
 const endpoint=k=>it.alternate.endpoints.find(e=>e.type==='bulk'&&e.direction===k).endpointNumber;
 epIn=endpoint('in');epOut=endpoint('out');await d.claimInterface(it.interfaceNumber);
 const c=await deadline(d.controlTransferOut({requestType:'class',recipient:'interface',request:34,value:1,index:it.interfaceNumber}));
 check(c.status==='ok','Kan de configuratie-interface niet openen.');
 await send(1);adopt(await read(),true);note('Verbonden met '+version()+' · '+statusFrame[62]+' opgeslagen koppeling(en).');
}
async function save(){
 check(compatible(),'Installeer eerst firmware 1.1-win.');
 const writes=Object.entries(positions).filter(([k,i])=>draft[k]!==statusFrame[i]);
 for(const [k,i] of writes){
  let v=draft[k];check(+k===44?!!keyboard[v]:+k>=40&&+k<=43?!!names[v]:[0,1].includes(v),'Ongeldige instelling.');
  await send(2,+k,v);const ack=await read();check(ack[i]===v,'De puck bevestigde instelling '+k+' niet.');
 }
 await send(1);const s=await read();check(Object.entries(positions).every(([k,i])=>s[i]===draft[k]),'De teruggelezen instellingen wijken af.');
 adopt(s);note('Instellingen opgeslagen en teruggelezen uit de puck.')
}
async function reboot(dfu){
 if(!dfu&&dirty()){note('Sla de wijzigingen bij Knoppen eerst op of herstel de geladen waarden.',true);return}
 if(!await ask(dfu?'Naar de UF2-bootloader?':'Xbox-modus starten?',dfu?'De puck verbreekt de verbinding en verschijnt als USB-station. Kopieer de firmware zelf.':'De USB-verbinding sluit. Houd de vier achterknoppen en A ingedrukt om later terug te keren.',dfu?'DFU starten':'Naar Xbox'))return;
 leaving=true;
 try{await send(...(dfu?[12]:[3,1]));await release();note(dfu?'DFU aangevraagd. Zoek het nieuwe UF2-station in Verkenner.':'Xbox-modus aangevraagd. Controleer de controller met joy.cpl.')}
 finally{leaving=false}
}
function toggle(k,label){return `<label class="toggle">${label}<input type="checkbox" data-field="${k}" ${draft[k]?'checked':''} ></label>`}
function art(){
return `<div class="panel art"><svg viewBox="0 0 360 224" role="img" aria-label="Achterkant van de controller met L4 en L5 links, R4 en R5 rechts"><defs><linearGradient id="shell" x2="0" y2="1"><stop stop-color="#424f60"/><stop offset="1" stop-color="#10151c"/></linearGradient><linearGradient id="edge"><stop stop-color="#1c252c"/><stop offset=".5" stop-color="#34414d"/><stop offset="1" stop-color="#171f27"/></linearGradient></defs>
<ellipse cx="180" cy="191" rx="127" ry="12" fill="#06090d" opacity=".36"/>
<path d="M66 54Q68 25 88 25H126L139 49H221L234 25H272Q292 25 294 54" fill="#101620" stroke="#73818c"/>
<path d="M56 69Q64 39 96 39L145 47H215L264 39Q296 39 304 69L324 169C330 211 289 216 268 189L228 144H132L92 189C71 216 30 211 36 169Z" fill="url(#shell)" stroke="#8193a3" stroke-width="1.3"/>
<path d="M85 50L122 54L129 139L87 185Q53 209 51 171Z M275 50L238 54L231 139L273 185Q307 209 309 171Z" fill="url(#edge)" stroke="#536270"/>
<rect x="139" y="67" width="82" height="58" rx="13" fill="#202932" stroke="#596674"/><circle cx="180" cy="97" r="13" stroke="#90a5b3" fill="none"/><circle cx="180" cy="97" r="5" fill="#77919f"/>
${keys.slice(0,4).map((k,i)=>`<g transform="translate(${i%2?247:113} ${i<2?83:125}) rotate(${i%2?-12:12})"><rect id="p${i}" x="-18" y="-16" width="36" height="32" fill="#224842" stroke="#76e3ca" rx="9"/><text y="5" fill="#adffef" font-size="14" font-weight="600" text-anchor="middle">${k}</text></g>`).join('')}</svg><small>Achteraanzicht · Steam Controller</small></div>`}
function heading(t,sub){return `<div class="eyebrow">${step===0?'Windows 1.1':steps[step]}</div><h1>${t}</h1><p>${sub}</p>`}
function render(){
 const s=statusFrame,ok=!!s,lock=ok?'':'disabled';
 $('state').innerHTML=`<i class="dot ${ok?'live':''}"></i>${ok?'Steam · '+version():'Geen verbinding'}`;
 $('connect').textContent=ok?'Loskoppelen':'Verbinden';
 $('nav').innerHTML=steps.map((n,i)=>`<button data-go="${i}" aria-current="${i===step}"><span>0${i+1}</span>${n}</button>`).join('');
 $('back').disabled=step===0;$('next').textContent=step===3?'Opnieuw beginnen':step===2&&compatible()&&dirty()?'Opslaan en verder →':'Verder →';
 $('foot').textContent=ok?'Puck · '+(s[16]?Math.round(10000/s[16])+' Hz ingesteld':'onbekend'):'Windows 1.1 · Offline';
 let h='';
 if(step===0)h=heading(ok?'Je puck is verbonden.':'Stel je controller in.','Configureer je OpenPuck lokaal en speel met Xbox-bediening en beide trackpads.')+`<div class="grid">${art()}<div class="panel"><h2>${ok?'Steam-modus':'Sluit je puck aan'}</h2>${ok?`<p>Firmware <strong>${version()}</strong></p><p>Opgeslagen koppelingen <strong>${s[62]}</strong></p><p>Controller bij laatste controle <strong>${[63,66,69,72].some(i=>s[i])?'online':'offline'}</strong></p><div class="row"><button id="refresh">Vernieuwen</button><button data-go="2">Knoppen instellen</button></div>`:`<ol><li>Sluit de puck aan met een USB-datakabel. Sluit andere configurators.</li><li>In Xbox-modus? Houd alle vier de achterknoppen vast en druk op <kbd>A</kbd>.</li><li>Kies <strong>Verbinden</strong> en selecteer je Steam Controller Puck.</li></ol><button id="pair" class="primary">Verbinden</button>`}</div></div><details><summary>Nieuwe puck of nog geen koppeling?</summary><p class="note">Gebruik de stap Firmware als je al een UF2-station ziet. Voor een nieuwe koppeling sluit je de controller én de puck via USB aan in Steam-modus. Open Steam → Instellingen → Controller → Controller toevoegen. Haal daarna de kabel uit de controller. Met een bestaande koppeling kun je Steam gesloten laten.</p></details>`;
 if(step===1)h=heading('Firmware installeren','Alleen voor de nRF52840 Pro Micro met de compatibele Adafruit UF2-bootloader. Installeer 1.1-win één keer voor de nieuwe knopindeling. Noteer je vorige indeling vóór de upgrade.')+`<div class="grid"><div class="panel"><span class="tag">${ok?version():'Geen puck verbonden'}</span><h2 class="sp">Naar DFU</h2><p>Sluit Steam af. Activeer de UF2-bootloader vanuit de Steam-modus van de puck. Bewaar vóór het flashen je UF2-bestand en exporteer de koppelingen met het oude paneel.</p><div class="row"><button id="dfu" ${lock}>DFU starten</button></div><p class="note">Al in DFU? Je ziet een USB-station met INFO_UF2.TXT. Ga direct verder met kopiëren.</p></div><div class="panel"><span class="tag">1.1-win · standaard 250 Hz</span><h2 class="sp">Windows-firmware</h2><p>Bewaar het bestand op je pc en kopieer het naar het UF2-station van je puck. Wacht tot het station verdwijnt. Verbind opnieuw en controleer de versie.</p><div class="row"><a class="btn primary" href="${fw}" download>UF2 opslaan</a></div><small>Ook via Start → Steam Controller for Windows → Firmware</small></div></div><p>Na het flashen in Xbox-modus? Gebruik de vier achterknoppen + A om terug te keren naar Steam-modus.</p>`;

 if(step===2)h=heading('Jouw Xbox-indeling',compatible()?'Kies een Xbox-knop per achterknop en een toetsenbordtoets voor •••.':ok?'Je huidige firmware ondersteunt de nieuwe indeling nog niet. Installeer 1.1-win via Firmware.':'Je kunt alles alvast instellen. Houd de vier achterknoppen vast en druk op A. Verbind daarna in Steam-modus om op te slaan.')+
 (ok?(compatible()?'':'<button class="primary sp" data-go="1">Firmware bijwerken</button>'):'<button class="primary sp" id="pair">Puck verbinden</button>')+
 `<div class="grid"><div><div class="panel map"><h2>Knoptoewijzing</h2>${keys.map((k,i)=>`<label>${k}<select data-field="${40+i}">${options(i)}</select></label>`).join('')}<div class="row"><button id="defaults">Standaard</button><button id="undo" class="quiet">Wijzigingen wissen</button></div></div></div><div>${art()}<div class="panel sp">${toggle(45,'A/B en X/Y omwisselen')}${toggle(46,'Trackpadfeedback')}${toggle(48,'Rumble')}${toggle(16,'Laatst gekozen modus onthouden')}</div></div></div><div class="row"><button class="primary" id="save" ${compatible()?"":"disabled"}>Opslaan op puck</button><button id="test" ${lock}>Test trilling</button><span id="changes" class="minor">${dirty()?'Niet opgeslagen':''}</span></div>`;
 if(step===3)h=heading('Klaar om te spelen','Kies de modus met de controller. Je kunt Studio daarna sluiten.')+`<div class="grid"><div class="panel"><div class="eyebrow">Xbox 360 · XInput</div><h2 class="sp">Vier achterknoppen + <kbd>X</kbd></h2><p>Speel zonder Steam. Rechts beweeg en klik je met de muis. Links scroll je en geef je een rechtermuisklik.</p><div class="row"><button id="xbox" class="primary" ${lock}>Start Xbox-modus</button></div></div><div class="panel"><div class="eyebrow">Steam · Configuratie</div><h2 class="sp">Vier achterknoppen + <kbd>A</kbd></h2><p>Gebruik Steam Input of verbind met Studio om je indeling te wijzigen. Bij het wisselen start de puck opnieuw op.</p><div class="row"><button data-go="2">Naar knoppen</button></div></div></div><h2>Controleer je invoer</h2><p>Druk op <kbd>Win</kbd> + <kbd>R</kbd>, typ <strong>joy.cpl</strong> en kies Eigenschappen. Controleer de achterknoppen. Test de trackpadklikken op je bureaublad.</p>`;
 $('content').innerHTML=h;
 const bind=(id,fn)=>{if($(id))$(id).onclick=()=>run(fn)};
 bind('pair',connect);bind('refresh',async()=>{if(dirty()&&!await ask('Opnieuw uitlezen?','Nog niet opgeslagen wijzigingen gaan verloren.','Vernieuwen'))return;await send(1);adopt(await read());note('Status vernieuwd.')});
 bind('dfu',()=>reboot(true));bind('xbox',()=>reboot(false));bind('save',save);
 bind('test',async()=>{await send(22);note('Trilopdracht verzonden voor een halve seconde. Dit test de draadloze verbinding, niet de uitvoer van een game.')});
 bind('defaults',async()=>{draft={...defaults};edited=new Set(Object.keys(defaults))});bind('undo',async()=>adopt(statusFrame));
 document.querySelectorAll('[data-field]').forEach(el=>{
 el.onchange=()=>{edited.add(el.dataset.field);draft[el.dataset.field]=el.type==='checkbox'?Number(el.checked):Number(el.value);$('changes').textContent=dirty()?'Niet opgeslagen':'';$('next').textContent=compatible()&&dirty()?'Opslaan en verder →':'Verder →'};
 const pad=$('p'+(el.dataset.field-40));if(pad){el.onfocus=()=>pad.setAttribute('fill','#08775f');el.onblur=()=>pad.setAttribute('fill','#224842')}
 });
 document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go))
}
function go(i){if(working)return;step=i;note();render();window.scrollTo(0,0)}
$('next').onclick=()=>{if(step===2&&compatible()&&dirty())run(async()=>{await save();step=3;scrollTo(0,0)});else if(step===2&&dirty())note('Verbind je puck met firmware 1.1-win om je wijzigingen op te slaan.');else go((step+1)%4)};
$('back').onclick=()=>go(Math.max(0,step-1));$('connect').onclick=()=>run(connect);
navigator.usb?.addEventListener('disconnect',e=>{if(e.device===dev&&!leaving){release();render();note('Puck losgekoppeld. Maak opnieuw verbinding in Steam-modus.',true)}});
window.addEventListener('beforeunload',e=>{if(dirty()){e.preventDefault();e.returnValue=true}});
render();
if(!navigator.usb)note('WebUSB ontbreekt. Open de wizard in Microsoft Edge of Google Chrome.',true);
