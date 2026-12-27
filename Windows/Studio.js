'use strict';
const $=id=>document.getElementById(id);
const steps=()=>[tr("Connect","Verbinden"),'Firmware',tr("Buttons","Knoppen"),tr("Play","Spelen")];
const names=()=>[tr("Off","Uit"),'A','B','X','Y','LB','RB',tr("L3 · Press left stick","L3 · Linkerstick indrukken"),tr("R3 · Press right stick","R3 · Rechterstick indrukken"),'View','Menu','Xbox',tr("D-pad up","D-pad omhoog"),tr("D-pad down","D-pad omlaag"),tr("D-pad left","D-pad links"),tr("D-pad right","D-pad rechts"),null,null,null,'LT','RT'];
const keys=()=>['L4','R4','L5','R5',tr("••• Key","••• Toets")];
let dev=null,epIn,epOut,statusFrame=null,step=0,working=false,draft={...defaults},edited=new Set(),leaving=false;
const positions={40:75,41:76,42:77,43:78,44:79,45:80,46:81,48:83,16:24};
const fw=(location.pathname.endsWith("/Windows/Studio.html")?"../downloads/":"")+"SteamController-Windows-1.2.1.uf2";
function note(s='',err=false){$('msg').textContent=s;$('msg').className=err?'err':''}
function check(ok,msg){if(!ok)throw Error(msg)}
function ask(title,detail,action){
 const d=$('confirm');$('question').textContent=title;$('detail').textContent=detail;$('agree').textContent=action;d.returnValue='no';d.showModal();return new Promise(resolve=>d.onclose=()=>resolve(d.returnValue==='yes'))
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
function compatible(){return statusFrame?.[2]===24 && ['1.2.1','1.1-win'].includes(version())}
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
 if(working)return; working=true;$('language').disabled=true;note();document.querySelector('main').inert=true;$('connect').disabled=true;
 try{await fn()}catch(e){if(e.name!=='NotFoundError'){await release();note(e.message+tr(" Reconnect and check which settings were saved."," Controleer na opnieuw verbinden welke instellingen zijn bewaard."),true)}else note(tr("No device selected. Hold all four rear buttons and press A for Steam mode.","Geen apparaat geselecteerd. Gebruik alle vier de achterknoppen + A voor Steam-modus."))}
 finally{working=false;$('language').disabled=false;document.querySelector('main').inert=false;$('connect').disabled=false;render()}
}
async function connect(){
 if(dev){await release();note(tr("USB connection closed.","USB-verbinding vrijgegeven."));return}
 check(navigator.usb,tr("Open the wizard in Microsoft Edge or Google Chrome with WebUSB.","Open de wizard via Microsoft Edge of Google Chrome met WebUSB."));
 const d=await navigator.usb.requestDevice({filters:[0x1304,0x1305].map(productId=>({vendorId:0x28de,productId}))});
 dev=d;await d.open();if(!d.configuration)await d.selectConfiguration(1);
 const it=d.configuration.interfaces.find(({alternate:a})=>a.interfaceClass===255&&a.interfaceSubclass!==93&&['in','out'].every(k=>a.endpoints.some(e=>e.type==='bulk'&&e.direction===k)));
 check(it,tr("OpenPuck configuration interface not found. Check the mode.","Geen OpenPuck-configuratie-interface. Controleer de modus."));
 const endpoint=k=>it.alternate.endpoints.find(e=>e.type==='bulk'&&e.direction===k).endpointNumber;
 epIn=endpoint('in');epOut=endpoint('out');await d.claimInterface(it.interfaceNumber);
 const c=await deadline(d.controlTransferOut({requestType:'class',recipient:'interface',request:34,value:1,index:it.interfaceNumber}));
 check(c.status==='ok',tr("Cannot open the configuration interface.","Kan de configuratie-interface niet openen."));
 await send(1);adopt(await read(),true);note(tr("Connected to ","Verbonden met ")+version()+' · '+statusFrame[62]+tr(" saved pairing(s)."," opgeslagen koppeling(en)."));
}
async function save(){
 check(compatible(),tr("Install firmware 1.2.1 first.","Installeer eerst firmware 1.2.1."));
 const writes=Object.entries(positions).filter(([k,i])=>draft[k]!==statusFrame[i]);
 for(const [k,i] of writes){
  let v=draft[k];check(+k===44?!!keyboard[v]:+k>=40&&+k<=43?!!names()[v]:[0,1].includes(v),tr("Invalid setting.","Ongeldige instelling."));
  await send(2,+k,v);const ack=await read();check(ack[i]===v,tr("The puck did not confirm setting ","De puck bevestigde instelling ")+k+tr("."," niet."));
 }
 await send(1);const s=await read();check(Object.entries(positions).every(([k,i])=>s[i]===draft[k]),tr("The settings read back from the puck do not match.","De teruggelezen instellingen wijken af."));
 adopt(s);note(tr("Settings saved and verified on the puck.","Instellingen opgeslagen en teruggelezen uit de puck."))
}
async function reboot(dfu){
 if(!dfu&&dirty()){note(tr("Save your changes under Buttons or discard them first.","Sla de wijzigingen bij Knoppen eerst op of herstel de geladen waarden."),true);return}
 if(!await ask(dfu?tr("Enter the UF2 bootloader?","Naar de UF2-bootloader?"):tr("Switch to Xbox mode?","Xbox-modus starten?"),dfu?tr("The puck will disconnect and appear as a USB drive. Copy the firmware to it manually.","De puck verbreekt de verbinding en verschijnt als USB-station. Kopieer de firmware zelf."):tr("The USB connection will close. Hold all four rear buttons and press A to return later.","De USB-verbinding sluit. Houd de vier achterknoppen en A ingedrukt om later terug te keren."),dfu?tr("Enter DFU","DFU starten"):tr("Switch to Xbox","Naar Xbox")))return;
 leaving=true;
 try{await send(...(dfu?[12]:[3,1]));await release();note(dfu?tr("DFU requested. Look for the new UF2 drive in File Explorer.","DFU aangevraagd. Zoek het nieuwe UF2-station in Verkenner."):tr("Xbox mode requested. Check the controller in joy.cpl.","Xbox-modus aangevraagd. Controleer de controller met joy.cpl."))}
 finally{leaving=false}
}
function toggle(k,label){return `<label class="toggle">${label}<input type="checkbox" data-field="${k}" ${draft[k]?'checked':''} ></label>`}
function art(){
return `<div class="panel art"><svg viewBox="0 0 360 224" role="img" aria-label="${tr("Controller back, L4 and L5 on the left, R4 and R5 on the right","Achterkant van de controller met L4 en L5 links, R4 en R5 rechts")}"><defs><linearGradient id="shell" x2="0" y2="1"><stop stop-color="#424f60"/><stop offset="1" stop-color="#10151c"/></linearGradient><linearGradient id="edge"><stop stop-color="#1c252c"/><stop offset=".5" stop-color="#34414d"/><stop offset="1" stop-color="#171f27"/></linearGradient></defs>
<ellipse cx="180" cy="191" rx="127" ry="12" fill="#06090d" opacity=".36"/>
<path d="M66 54Q68 25 88 25H126L139 49H221L234 25H272Q292 25 294 54" fill="#101620" stroke="#73818c"/>
<path d="M56 69Q64 39 96 39L145 47H215L264 39Q296 39 304 69L324 169C330 211 289 216 268 189L228 144H132L92 189C71 216 30 211 36 169Z" fill="url(#shell)" stroke="#8193a3" stroke-width="1.3"/>
<path d="M85 50L122 54L129 139L87 185Q53 209 51 171Z M275 50L238 54L231 139L273 185Q307 209 309 171Z" fill="url(#edge)" stroke="#536270"/>
<rect x="139" y="67" width="82" height="58" rx="13" fill="#202932" stroke="#596674"/><circle cx="180" cy="97" r="13" stroke="#90a5b3" fill="none"/><circle cx="180" cy="97" r="5" fill="#77919f"/>
${keys().slice(0,4).map((k,i)=>`<g transform="translate(${i%2?247:113} ${i<2?83:125}) rotate(${i%2?-12:12})"><rect id="p${i}" x="-18" y="-16" width="36" height="32" fill="#224842" stroke="#76e3ca" rx="9"/><text y="5" fill="#adffef" font-size="14" font-weight="600" text-anchor="middle">${k}</text></g>`).join('')}</svg><small>${tr("Rear view · Steam Controller","Achteraanzicht · Steam Controller")}</small></div>`}
function heading(t,sub){return `<div class="eyebrow">${step===0?'Windows 1.2.1':steps()[step]}</div><h1>${t}</h1><p>${sub}</p>`}
function steamTip(){
 return tr("In Xbox mode? Hold all four rear buttons (L4, R4, L5, R5) and press ","In Xbox-modus? Houd alle vier de achterknoppen (L4, R4, L5, R5) vast en druk op ") +
  '<kbd>A</kbd>' + tr(" to switch to Steam mode."," om naar Steam-modus te schakelen.");
}
function render(){
 $('language').value=lang;
 document.documentElement.lang=lang;
 $('back').textContent=tr('← Back','← Terug');
 $('nav').ariaLabel=tr('Setup steps','Installatiestappen');
 $('cancel').textContent=tr('Cancel','Annuleren');
 $('agree').textContent=tr('Continue','Doorgaan');
 const s=statusFrame,ok=!!s,lock=ok?'':'disabled';
 $('state').innerHTML=`<i class="dot ${ok?'live':''}"></i>${ok?'Steam · '+version():tr("Not connected","Geen verbinding")}`;
 $('connect').textContent=ok?tr("Disconnect","Loskoppelen"):tr("Connect","Verbinden");
 $('nav').innerHTML=steps().map((n,i)=>`<button data-go="${i}" aria-current="${i===step}"><span>0${i+1}</span>${n}</button>`).join('');
 $('back').disabled=step===0;$('next').textContent=step===3?tr("Start over","Opnieuw beginnen"):step===2&&compatible()&&dirty()?tr("Save and continue →","Opslaan en verder →"):tr("Next →","Verder →");
 $('foot').textContent=ok?'Puck · '+(s[16]?Math.round(10000/s[16])+tr(" Hz configured"," Hz ingesteld"):tr("unknown","onbekend")):'Windows 1.2.1 · Offline';
 let h='';
 if(step===0)h=heading(ok?tr("Your puck is connected.","Je puck is verbonden."):tr("Set up your controller.","Stel je controller in."),tr("Configure your OpenPuck offline and play with Xbox controls and both trackpads.","Configureer je OpenPuck lokaal en speel met Xbox-bediening en beide trackpads."))+`<div class="grid">${art()}<div class="panel"><h2>${ok?tr("Steam mode","Steam-modus"):tr("Connect your puck","Sluit je puck aan")}</h2>${ok?`<p>Firmware <strong>${version()}</strong></p><p>${tr("Saved pairings ","Opgeslagen koppelingen ")}<strong>${s[62]}</strong></p><p>${tr("Controller at last check ","Controller bij laatste controle ")}<strong>${[63,66,69,72].some(i=>s[i])?'online':'offline'}</strong></p><div class="row"><button id="refresh">${tr("Refresh","Vernieuwen")}</button><button data-go="2">${tr("Configure buttons","Knoppen instellen")}</button></div>`:`<ol><li>${tr("Plug in your puck with a USB data cable. Close other configurators.","Sluit de puck aan met een USB-datakabel. Sluit andere configurators.")}</li><li>${steamTip()}</li><li>${tr("Choose ","Kies ")}<strong>${tr("Connect","Verbinden")}</strong>${tr(" and select your Steam Controller Puck."," en selecteer je Steam Controller Puck.")}</li></ol><button id="pair" class="primary">${tr("Connect","Verbinden")}</button>`}</div></div>
 <div class="panel modeHelp">
   <div><h2>${tr("Firmware update (optional)","Firmware bijwerken (optioneel)")}</h2>
   ${ok?'<p>'+steamTip()+'</p>':''}
   <p>${tr("To enter DFU, connect in Steam mode, then choose Firmware → Enter DFU. If you already see a drive with INFO_UF2.TXT, skip Connect and go straight to Firmware.","Verbind in Steam-modus en kies Firmware → DFU starten. Zie je al een station met INFO_UF2.TXT? Sla Verbinden over en ga direct naar Firmware.")}</p></div>
   <button id="openFirmware" data-go="1">${tr("Open firmware →","Naar firmware →")}</button>
 </div>
 <details><summary>${tr("New puck or not paired yet?","Nieuwe puck of nog geen koppeling?")}</summary><p class="note">${tr("To pair a new controller, connect both the controller and puck over USB in Steam mode. Open Steam → Settings → Controller → Add a Controller. Then unplug the controller cable. If already paired, leave Steam closed.","Voor een nieuwe koppeling sluit je de controller én de puck via USB aan in Steam-modus. Open Steam → Instellingen → Controller → Controller toevoegen. Haal daarna de kabel uit de controller. Met een bestaande koppeling kun je Steam gesloten laten.")}</p></details>`;
 if(step===1)h=heading(tr("Install firmware","Firmware installeren"),tr("Only for the nRF52840 Pro Micro with a compatible Adafruit UF2 bootloader. If you already have 1.2.1, skip this step. Note your mappings before upgrading.","Alleen voor de nRF52840 Pro Micro met de compatibele Adafruit UF2-bootloader. Heb je al 1.2.1? Sla deze stap dan over. Noteer je vorige indeling vóór de upgrade."))+`<div class="grid"><div class="panel"><span class="tag">${ok?version():tr("No puck connected","Geen puck verbonden")}</span><h2 class="sp">${tr("UF2 bootloader","UF2-bootloader")}</h2>
 <p id="dfuHelp">${tr("Save a copy of your current UF2 and export your pairings with the previous configurator. Exit Steam and connect the puck in Steam mode. Entering DFU makes the puck appear as a USB drive.","Bewaar je huidige UF2 en exporteer je koppelingen via de vorige configurator. Sluit Steam af en verbind de puck in Steam-modus. In DFU verschijnt de puck als USB-station.")}</p>
 <div class="row">${ok?'':'<button id="pair">'+tr("Connect","Verbinden")+'</button>'}
 <button id="dfu" class="primary" aria-describedby="dfuHelp" ${lock}>${tr("Enter DFU","DFU starten")}</button></div>
 <p class="note">${tr("Already in DFU? Look for a USB drive containing INFO_UF2.TXT and copy the file to it.","Al in DFU? Je ziet een USB-station met INFO_UF2.TXT. Ga direct verder met kopiëren.")}</p></div><div class="panel"><span class="tag">${tr("1.2.1 · 250 Hz default","1.2.1 · standaard 250 Hz")}</span><h2 class="sp">${tr("Windows firmware","Windows-firmware")}</h2><p>${tr("Save the file to your PC and copy it to the UF2 drive. Wait for the drive to disappear, then reconnect and check the version.","Bewaar het bestand op je pc en kopieer het naar het UF2-station van je puck. Wacht tot het station verdwijnt. Verbind opnieuw en controleer de versie.")}</p><div class="row"><a class="btn primary" href="${fw}" download>${tr("Save UF2","UF2 opslaan")}</a></div><small>${tr("Also in Start → Steam Controller for Windows → Firmware","Ook via Start → Steam Controller for Windows → Firmware")}</small></div></div><p>${tr("In Xbox mode after flashing? Hold all four rear buttons and press A to return to Steam mode.","Na het flashen in Xbox-modus? Gebruik de vier achterknoppen + A om terug te keren naar Steam-modus.")}</p>`;

 if(step===2)h=heading(tr("Your Xbox layout","Jouw Xbox-indeling"),compatible()?tr("Choose an Xbox input for each rear button and a keyboard key for •••.","Kies een Xbox-knop per achterknop en een toetsenbordtoets voor •••."):ok?tr("Your firmware does not support this layout yet. Install 1.2.1 under Firmware.","Je huidige firmware ondersteunt de nieuwe indeling nog niet. Installeer 1.2.1 via Firmware."):tr("You can edit offline. Hold all four rear buttons and press A, then connect in Steam mode to save.","Je kunt alles alvast instellen. Houd de vier achterknoppen vast en druk op A. Verbind daarna in Steam-modus om op te slaan."))+
 (ok?(compatible()?'':`<button class="primary sp" data-go="1">${tr("Update firmware","Firmware bijwerken")}</button>`):`<button class="primary sp" id="pair">${tr("Connect puck","Puck verbinden")}</button>`)+
 `<div class="grid"><div><div class="panel map"><h2>${tr("Button mapping","Knoptoewijzing")}</h2>${keys().map((k,i)=>`<label>${k}<select data-field="${40+i}">${options(i)}</select></label>`).join('')}<div class="row"><button id="defaults">${tr("Defaults","Standaard")}</button><button id="undo" class="quiet">${tr("Discard changes","Wijzigingen wissen")}</button></div></div></div><div>${art()}<div class="panel sp">${toggle(45,tr("Swap A/B and X/Y","A/B en X/Y omwisselen"))}${toggle(46,tr("Trackpad feedback","Trackpadfeedback"))}${toggle(48,'Rumble')}${toggle(16,tr("Remember last mode","Laatst gekozen modus onthouden"))}</div></div></div><div class="row"><button class="primary" id="save" ${compatible()?"":"disabled"}>${tr("Save to puck","Opslaan op puck")}</button><button id="test" ${lock}>${tr("Test rumble","Test trilling")}</button><span id="changes" class="minor">${dirty()?tr("Unsaved changes","Niet opgeslagen"):''}</span></div>`;
 if(step===3)h=heading(tr("Ready to play","Klaar om te spelen"),tr("Choose a mode on the controller. You can then close the wizard.","Kies de modus met de controller. Je kunt de wizard daarna sluiten."))+`<div class="grid"><div class="panel"><div class="eyebrow">Xbox 360 · XInput</div><h2 class="sp">${tr("Four rear buttons + ","Vier achterknoppen + ")}<kbd>X</kbd></h2><p>${tr("Both trackpads work by default. Swipe on the right to move the pointer and press to left-click. Swipe on the left to scroll and press to right-click.","Beide trackpads werken standaard. Rechts beweeg je de aanwijzer en druk je voor een linksklik. Links scroll je en druk je voor een rechtsklik.")}</p><div class="row"><button id="xbox" class="primary" ${lock}>${tr("Start Xbox mode","Start Xbox-modus")}</button></div></div><div class="panel"><div class="eyebrow">${tr("Steam · Configuration","Steam · Configuratie")}</div><h2 class="sp">${tr("Four rear buttons + ","Vier achterknoppen + ")}<kbd>A</kbd></h2><p>${tr("Use Steam Input or connect to the wizard to change your layout. Switching modes restarts the puck.","Gebruik Steam Input of verbind met de wizard om je indeling te wijzigen. Bij het wisselen start de puck opnieuw op.")}</p><div class="row"><button data-go="2">${tr("Go to buttons","Naar knoppen")}</button></div></div></div><h2>${tr("Check your inputs","Controleer je invoer")}</h2><p>${tr("Press ","Druk op ")}<kbd>Win</kbd> + <kbd>R</kbd>${tr(", type ",", typ ")}<strong>joy.cpl</strong>${tr(" and select Properties. Check the rear buttons. Test trackpad clicks on the desktop."," en kies Eigenschappen. Controleer de achterknoppen. Test de trackpadklikken op je bureaublad.")}</p>`;
 $('content').innerHTML=h;
 const bind=(id,fn)=>{if($(id))$(id).onclick=()=>run(fn)};
 bind('pair',connect);bind('refresh',async()=>{if(dirty()&&!await ask(tr("Reload settings?","Opnieuw uitlezen?"),tr("Unsaved changes will be lost.","Nog niet opgeslagen wijzigingen gaan verloren."),tr("Refresh","Vernieuwen")))return;await send(1);adopt(await read());note(tr("Status refreshed.","Status vernieuwd."))});
 bind('dfu',()=>reboot(true));bind('xbox',()=>reboot(false));bind('save',save);
 bind('test',async()=>{await send(22);note(tr("Half-second vibration test sent. This checks the wireless connection, not game output.","Trilopdracht verzonden voor een halve seconde. Dit test de draadloze verbinding, niet de uitvoer van een game."))});
 bind('defaults',async()=>{draft={...defaults};edited=new Set(Object.keys(defaults))});bind('undo',async()=>adopt(statusFrame));
 document.querySelectorAll('[data-field]').forEach(el=>{
 el.onchange=()=>{edited.add(el.dataset.field);draft[el.dataset.field]=el.type==='checkbox'?Number(el.checked):Number(el.value);$('changes').textContent=dirty()?tr("Unsaved changes","Niet opgeslagen"):'';$('next').textContent=compatible()&&dirty()?tr("Save and continue →","Opslaan en verder →"):tr("Next →","Verder →")};
 const pad=$('p'+(el.dataset.field-40));if(pad){el.onfocus=()=>pad.setAttribute('fill','#08775f');el.onblur=()=>pad.setAttribute('fill','#224842')}
 });
 document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go))
}
function go(i){if(working)return;step=i;note();render();window.scrollTo(0,0)}
$('next').onclick=()=>{if(step===2&&compatible()&&dirty())run(async()=>{await save();step=3;scrollTo(0,0)});else if(step===2&&dirty())note(tr("Connect a puck running 1.2.1 to save your changes.","Verbind je puck met firmware 1.2.1 om je wijzigingen op te slaan."));else go((step+1)%4)};
$('back').onclick=()=>go(Math.max(0,step-1));$('connect').onclick=()=>run(connect);
navigator.usb?.addEventListener('disconnect',e=>{if(e.device===dev&&!leaving){release();render();note(tr("Puck disconnected. Reconnect in Steam mode.","Puck losgekoppeld. Maak opnieuw verbinding in Steam-modus."),true)}});
window.addEventListener('beforeunload',e=>{if(dirty()){e.preventDefault();e.returnValue=true}});
$('language').onchange=()=>{
 lang=$('language').value;
 try{localStorage.setItem('scw.language',lang)}catch{}
 note();render();checkBrowser()
};
render();checkBrowser();
function checkBrowser(){if(!navigator.usb)note(tr("WebUSB is unavailable. Open the wizard in Microsoft Edge or Google Chrome.","WebUSB ontbreekt. Open de wizard in Microsoft Edge of Google Chrome."),true);}
