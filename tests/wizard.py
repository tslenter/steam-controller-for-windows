from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch()
 for lang in ['en','nl']:
  p=b.new_page(viewport={'width':1080,'height':820});p.set_default_timeout(6000);errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.on('console',lambda m:print(m.text[:140]) if m.type=='error' else None)
  p.add_init_script('''window.ops=[];let frame=new Uint8Array(197);frame.set([165,195,24,0]);frame[196]=82;frame[24]=1;frame[16]=40;frame[62]=1;frame[63]=1;frame.set([7,8,7,8,227,0,1,0,1],75);frame.set(new TextEncoder().encode("1.1-win"),41);
   const d={opened:false,async open(){this.opened=true},async close(){this.opened=false},configuration:{interfaces:[{interfaceNumber:0,alternate:{interfaceClass:255,interfaceSubclass:0,endpoints:[{type:"bulk",direction:"in",endpointNumber:3},{type:"bulk",direction:"out",endpointNumber:4}]}}]},async claimInterface(){},async controlTransferOut(v){if(v.request!==34)throw Error();return {status:"ok"}},async transferOut(e,a){if(e!==4)throw Error();ops.push([...a]);if(a[0]===2)frame[a[1]===16?24:a[1]+35]=a[2];return {status:"ok",bytesWritten:a.length}},async transferIn(e,n){if(e!==3)throw Error();return {status:"ok",data:new DataView(frame.slice().buffer)}}}; Object.defineProperty(navigator,'usb',{value:{requestDevice:async()=>d,addEventListener(){}}})''')
  p.goto(Path('Windows/Studio.html').resolve().as_uri())
  assert p.locator('#language').input_value()=='en'
  p.goto(Path('Windows/Studio.html').resolve().as_uri()+'#nl');p.reload()
  assert p.locator('#language').input_value()=='nl'
  p.select_option('#language',lang)
  p.reload()
  assert p.locator('html').get_attribute('lang')==lang
  assert 'INFO_UF2.TXT' in p.inner_text('main') and p.inner_text('main kbd')=='A'
  p.click('#openFirmware')
  assert p.locator('#dfu').is_disabled()
  p.click('#back')
  for i in range(4):
   p.click(f'[data-go="{i}"]')
   print(lang,i,p.locator("h1").inner_text())
  p.click('[data-go="2"]')
  sel=lambda k:p.locator('[data-field="%s"]'%k)
  assert [int(sel(k).input_value()) for k in range(40,45)]==[7,8,7,8,227]
  assert sel(16).is_checked() and sel(48).is_checked()
  assert sel(40).locator('option').count()==18
  p.screenshot(path=f'offline-{lang}.png',full_page=True)
  print('keyboard keys',sel(44).locator('option').count())
  sel(44).select_option('4');sel(40).select_option('19');sel(48).uncheck()
  for switch in ('nl','en',lang):
   p.select_option('#language',switch)
   assert sel(44).input_value()=='4' and not sel(48).is_checked()
  p.click('#pair');p.locator('#save').wait_for()
  for switch in ('nl','en',lang):
   p.select_option('#language',switch)
   assert sel(44).input_value()=='4' and p.locator('#save').is_enabled()
  p.click('#save')
  p.locator('#msg').get_by_text('Settings saved' if lang=='en' else 'Instellingen opgeslagen').wait_for()
  print(p.evaluate('ops'))
  assert p.evaluate('ops')==[[1],[2,40,19],[2,44,4],[2,48,0],[1]]
  p.click('#defaults');p.click('#save');p.click('#test')
  p.click('nav [data-go="0"]')
  assert 'INFO_UF2.TXT' in p.inner_text('main') and p.inner_text('main kbd')=='A'
  p.screenshot(path=f'../connected-{lang}.png',full_page=True)
  p.click('#openFirmware')
  assert p.inner_text('#dfu')==('Enter DFU' if lang=='en' else 'DFU starten')
  assert p.locator('#dfuHelp').bounding_box()['y'] < p.locator('#dfu').bounding_box()['y']
  p.screenshot(path=f'../dfu-{lang}.png',full_page=True)
  p.click('#dfu');p.click('#cancel')
  assert [12] not in p.evaluate('ops')
  p.click('#dfu');p.click('#agree')
  p.locator('#state').get_by_text('Not connected' if lang=='en' else 'Geen verbinding').wait_for();p.click('#connect');p.click('[data-go="3"]');p.click('#xbox');p.click('#agree')
  p.locator('#state').get_by_text('Not connected' if lang=='en' else 'Geen verbinding').wait_for()
  print(p.evaluate('ops'),errors)
  assert p.evaluate('ops.slice(5)')==[[2,40,7],[2,44,227],[2,48,1],[1],[22],[12],[1],[3,1]] and not errors
  p.close()
 b.close()
