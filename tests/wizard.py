from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 opts={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
 b=pw.chromium.launch(**opts,args=['--disable-gpu','--disable-dev-shm-usage','--no-zygote'])
 p=b.new_page(viewport={'width':1140,'height':920});errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.set_default_timeout(3700)
 p.add_init_script("""window.config=null;window.ops=[];const fake={opened:false,collections:[{usagePage:0xff53}],open:async()=>fake.opened=true,close:async()=>fake.opened=false,receiveFeatureReport:async id=>{
 let r=new Uint8Array(61);r[0]=id
 if(id===7)r.set([83,67,49,51,1,1,79,1,49,42,1,1,80,209,1,0,250,0,248,0,0,0,1,0],1)
 if(id===9){r.set(config||basic,1);r[57]=1}if(id===13){r.set([1,1,2,3,4,5,6,7,8],1)}if(id===7)r.set([1,79,49],49)
 if(id===11||id===12)r.fill(55,1);if(id===8){r[53]=255;r[54]=1;let v=new DataView(r.buffer);[12345,45,190,554,1587,0,0,112,7200,12346].forEach((x,i)=>v.setUint32(1+4*i,x,true));v.setUint16(41,911,true);v.setUint16(43,1022,true)}
 if(id===10)r[3]=3
 return new DataView(r.buffer)},sendFeatureReport:async(id,r)=>{window.last=Array.from(r);ops.push(r[3]);if(r[3]===1)config=r.slice(4)}}
 Object.defineProperty(navigator,'hid',{value:{getDevices:async()=>[fake],requestDevice:async()=>[fake],addEventListener:()=>{}}})""")
 p.goto((root/'Windows/Studio.html').as_uri())
 p.wait_for_timeout(350);print('start',errors,p.inner_text('#msg'))
 assert p.evaluate('!!hid && !active')
 for lang in ['en','nl']:
  for i in [0,2,3,4,5,6,8,1,9]:
   p.evaluate('i=>go(i)',i)
   p.evaluate('()=>poll()')
   print(lang,i,errors)
   assert not errors,errors
   assert p.evaluate('lang')==lang
   if i==6:assert p.evaluate("Array.from(document.querySelectorAll('.fields select,.fields input')).every(e=>e.offsetHeight===44)")
   if i==3:assert p.locator('#content select').count()==6
   if i==1:assert p.locator('.upgrade').get_attribute('href')=='scw-update://'+lang
   if i==1:
    assert p.locator('.upgrade').inner_text()==('Flash latest firmware' if lang=='en' else 'Nieuwste firmware flashen')
    p.evaluate("patch=0;render()")
    assert ('Flash latest firmware' if lang=='en' else 'Nieuwste firmware flashen') in p.locator('.upgrade').inner_text()
    p.evaluate("patch=1;render()")
   if i==0:assert not p.locator('#firm').count()
   if i in (0,1,2,3,6,8):
    if i==8:
     p.evaluate('history=Array.from({length:120},(_,i)=>48+Math.round(5*Math.sin(i/6)+Math.random()*5));monitor()')
     for w in [360,740,900,1302,1140]:
      p.set_viewport_size({'width':w,'height':920})
      assert p.evaluate("""()=>{let x=document.querySelector('.spark').getBoundingClientRect();return x.right<=innerWidth&&Array.from(document.querySelectorAll('.spark span')).every(e=>{let z=e.getBoundingClientRect();return z.left>=x.left-.1&&z.right<=x.right+.1})}""")
     assert '911 µs' in p.inner_text('#live')
    name={1:'update',2:'controllers',6:'rumble',0:'dashboard',3:'configurator',8:'health'}[i]+('-nl' if lang=='nl' else '')
    p.screenshot(path=str(root/f'docs/{name}.png'),full_page=True)
  p.select_option('#language','nl' if lang=='en' else 'en')
 p.evaluate('go(3)');p.select_option('[data-i="0"]','1');p.click('#save');p.wait_for_timeout(500);print(p.inner_text('#msg'))
 assert p.evaluate("config[0]===1&&!dirty()")
 p.evaluate('go(6)');p.click('#high');p.wait_for_timeout(500);assert p.evaluate('ops.includes(5)')
 p.evaluate('go(8)');p.evaluate('()=>poll()')
 with p.expect_download() as job:p.click('#export')
 assert 'p95_us' in job.value.path().read_text()
 p.click('#reset');p.wait_for_timeout(500);assert p.evaluate('ops.includes(2)')
 assert not errors,errors
 assert p.evaluate("valid(basic)&&!valid(Array(56).fill(0))")
 p.evaluate('go(9)')
 with p.expect_download() as job:p.click('#sexp')
 assert json.load(open(job.value.path()))['data'][0]==1
 p.evaluate('go(2)');p.click('#remove0');p.click('#cancel');assert p.evaluate('!ops.includes(11)')
 p.click('#remove0');p.click('#agree');p.wait_for_timeout(600)
 assert p.evaluate('last.slice(3,14)')==[11,0,1,2,3,4,5,6,7,8,209]
 assert not errors,errors
 print('PASS');b.close()
