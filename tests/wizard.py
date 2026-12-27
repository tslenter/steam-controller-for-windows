from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch();p=b.new_page(viewport={'width':1080,'height':820});p.set_default_timeout(2200);errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('console',lambda m:print(m.text[:140]) if m.type=='error' else None)
 p.add_init_script('''window.ops=[];let frame=new Uint8Array(197);frame.set([165,195,24,0]);frame[196]=82;frame[24]=1;frame[16]=40;frame[62]=1;frame[63]=1;frame.set([7,8,7,8,227,0,1,0,1],75);frame.set(new TextEncoder().encode("1.1-win"),41);
 const d={opened:false,async open(){this.opened=true},async close(){this.opened=false},configuration:{interfaces:[{interfaceNumber:0,alternate:{interfaceClass:255,interfaceSubclass:0,endpoints:[{type:"bulk",direction:"in",endpointNumber:3},{type:"bulk",direction:"out",endpointNumber:4}]}}]},async claimInterface(){},async controlTransferOut(v){if(v.request!==34)throw Error();return {status:"ok"}},async transferOut(e,a){if(e!==4)throw Error();ops.push([...a]);if(a[0]===2)frame[a[1]===16?24:a[1]+35]=a[2];return {status:"ok",bytesWritten:a.length}},async transferIn(e,n){if(e!==3)throw Error();return {status:"ok",data:new DataView(frame.slice().buffer)}}}; Object.defineProperty(navigator,'usb',{value:{requestDevice:async()=>d,addEventListener(){}}})''')
 p.goto(Path('Windows/Studio.html').resolve().as_uri())
 p.click('[data-go="2"]')
 sel=lambda k:p.locator('[data-field="%s"]'%k)
 assert [int(sel(k).input_value()) for k in range(40,45)]==[7,8,7,8,227]
 assert sel(16).is_checked() and sel(48).is_checked()
 assert sel(40).locator('option').count()==18
 p.screenshot(path='offline.png',full_page=True)
 print('keyboard keys',sel(44).locator('option').count())
 sel(44).select_option('4');sel(40).select_option('19');sel(48).uncheck()
 p.click('#pair');p.click('#save')
 p.locator('#msg').get_by_text('Instellingen opgeslagen').wait_for()
 print(p.evaluate('ops'))
 assert p.evaluate('ops')==[[1],[2,40,19],[2,44,4],[2,48,0],[1]]
 p.click('#defaults');p.click('#save');p.click('#test')
 p.click('[data-go="1"]');p.click('#dfu');p.click('#agree')
 p.locator('#state').get_by_text('Geen verbinding').wait_for();p.click('#connect');p.click('[data-go="3"]');p.click('#xbox');p.click('#agree')
 p.locator('#state').get_by_text('Geen verbinding').wait_for()
 print(p.evaluate('ops'),errors)
 assert p.evaluate('ops.slice(5)')==[[2,40,7],[2,44,227],[2,48,1],[1],[22],[12],[1],[3,1]] and not errors
 b.close()
