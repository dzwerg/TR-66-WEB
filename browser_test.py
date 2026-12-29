"""Run against localhost or pass a deployed URL. Requires Playwright and Chromium."""
import sys,wave,shutil,json,io,zipfile
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for width in [1280,820,390]:
  p=browser.new_page(viewport=dict(width=width,height=950),has_touch=True)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8111/')
  p.wait_for_selector('#steps button')
  p.screenshot(path=f'/tmp/tr{width}.png',full_page=True)
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  def fetch_file(selector):
   with p.expect_download() as job:p.click(selector)
   return job.value.path().read_bytes()
  def snapshot():
   return json.loads(fetch_file('#export'))
  original=snapshot()
  p.click('#play')
  p.wait_for_selector('.now')
  p.tap('#rollSteps')
  beat=snapshot()
  assert beat['banks'][0]!=original['banks'][0]
  assert beat==dict(original,banks=[beat['banks'][0],original['banks'][1]])
  p.tap('#rollSound')
  both=snapshot()
  assert both==dict(beat,sound=both['sound'])
  assert sum(v!=beat['sound'][k] for k,v in both['sound'].items())==24
  p.click('#undoSound')
  assert snapshot()==beat
  p.click('#undoSteps')
  assert snapshot()==original
  assert p.is_visible('.now')
  if width==1280:
   def check_wav(raw,oneshot=False):
    with wave.open(io.BytesIO(raw)) as w:
     assert (w.getframerate(),w.getsampwidth(),w.getnchannels())==(44100,2,2)
     samples=w.readframes(w.getnframes())
     if oneshot:
      assert not any(samples[-1024:])
     else:
      assert w.getnframes()==round(44100*240/original['tempo'])
     return any(samples)
   assert check_wav(fetch_file('[data-kind=loop]'))
   for kind in ['kit','stems']:
    with zipfile.ZipFile(io.BytesIO(fetch_file('[data-kind='+kind+']'))) as z:
     assert len(set(z.namelist()))==11 and z.testzip() is None
     for i,name in enumerate(z.namelist()):
      assert name.endswith('.wav')
      assert check_wav(z.read(name),kind=='kit')==(kind=='kit' or bool(original['banks'][0][i]))
  p.click('#play')
  def knob(label):
   return p.get_by_label(label,exact=True)
  def change(label,value):
   el=knob(label)
   el.fill(str(value))
   assert int(el.input_value())==value
  p.click('#pads div:nth-child(2) button')
  assert knob('Snare Snap').is_visible() and not knob('Kick Tone').is_visible()
  change('Snare Snap',81)
  p.click('#pads button')
  change('Kick Tune',9)
  knob('Kick Tune').dblclick()
  assert knob('Kick Tune').input_value()=='0'
  knob('Kick Pan').scroll_into_view_if_needed()
  box=knob('Kick Pan').bounding_box()
  touch=p.context.new_cdp_session(p)
  for event,dy in [('touchStart',0),('touchMove',75),('touchEnd',None)]:
   touch.send('Input.dispatchTouchEvent',dict(type=event,touchPoints=[] if dy is None else [dict(x=box['x']+20,y=box['y']+20+dy)]))
  p.wait_for_function("document.querySelector('[aria-label=\"Kick Pan\"]').value==='-100'")
  change('Master Overdrive',25)
  p.click('#rec')
  p.click('#play')
  p.wait_for_selector('.now')
  p.click('#fill')
  p.wait_for_selector('#fill[aria-pressed=false]')
  p.click('#play')
  with p.expect_download() as file:p.click('#rec')
  with wave.open(str(file.value.path())) as w:
   assert w.getnchannels()==2 and w.getsampwidth()==2 and w.getnframes()>w.getframerate()
   pcm=memoryview(w.readframes(w.getnframes())).cast("h")
   assert any(pcm[::2]) and any(pcm[1::2]) and pcm[::2]!=pcm[1::2]
  p.click('#clear')
  c=p.context.new_cdp_session(p)
  points=[]
  for i in [0,2]:
   el=p.locator('#steps button').nth(i)
   el.scroll_into_view_if_needed()
   r=el.bounding_box()
   points.append(dict(x=r['x']+10,y=r['y']+12,id=i+1))
  c.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=points))
  c.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
  assert p.locator('#steps [aria-pressed=true]').count()==2
  with p.expect_download() as f:p.click('#export')
  p.click('#clear')
  p.set_input_files('#file',f.value.path())
  p.wait_for_selector('#steps [aria-pressed=true]')
  p.on('dialog',lambda dialog:dialog.accept('Saved'))
  p.click('#save')
  p.reload()
  p.select_option('#saved','0')
  assert p.locator('#steps [aria-pressed=true]').count()==2
  p.evaluate("""() => {
   window.sent=[]
   window.device={id:'in',name:'test input'}
   const out={id:'out',name:'test output',state:'connected',send:m=>sent.push(m)}
   navigator.requestMIDIAccess=async()=>({inputs:new Map([['in',device]]),outputs:new Map([['out',out]])})
  }""")
  p.click('#midi')
  p.select_option('#input','in')
  p.select_option('#output','out')
  p.click('#learn')
  p.click('#pads button')
  p.evaluate('device.onmidimessage({data:[144,22,110]})')
  assert 'Note 22' in p.inner_text('#status')
  p.click('#play')
  p.wait_for_selector('.now')
  p.click('#play')
  assert p.evaluate('[250,248,153,137,252].every(x=>sent.some(m=>m[0]===x))')
  p.select_option('#clock',index=1)
  p.evaluate('device.onmidimessage({data:[250]})')
  p.wait_for_selector('#play[aria-pressed=true]')
  p.evaluate('device.onmidimessage({data:[248]})')
  p.wait_for_selector('.now')
  p.evaluate('device.onmidimessage({data:[252]})')
  p.wait_for_selector('#play[aria-pressed=false]')
  assert knob('Kick Pan').input_value()=='-100'
  p.click('#pads div:nth-child(2) button')
  assert knob('Snare Snap').input_value()=='81'
  assert knob('Master Overdrive').input_value()=='25'
  p.click('#learn')
  knob('Master Tone').click()
  p.evaluate('device.onmidimessage({data:[176,74,127]})')
  assert knob('Master Tone').input_value()=='100'
  p.evaluate('device.onmidimessage({data:[176,74,0]})')
  assert knob('Master Tone').input_value()=='0'
  import json
  p.click('#pads button')
  old=json.loads(f.value.path().read_text())
  assert len(old.pop('sound'))==38
  p.set_input_files('#file',dict(name='old.json',mimeType='application/json',buffer=json.dumps(old).encode()))
  p.wait_for_function("document.querySelector('[aria-label=\"Kick Pan\"]').value==='0'")
  assert knob('Master Tone').input_value()=='50'
  p.click('#pads div:nth-child(2) button')
  assert knob('Snare Snap').input_value()=='50'
  if width==1280:
   count=0
   for i in range(11):
    p.locator('#pads button').nth(i).click()
    selector='.strip:visible input' if i==0 else '.strip:visible:not(:last-child) input'
    for el in p.locator(selector).all():
     p.click('#learn')
     el.click()
     for val,attr in [(127,'max'),(0,'min')]:
      p.evaluate('m=>device.onmidimessage({data:m})',[176,count,val])
      assert el.input_value()==el.get_attribute(attr)
     count+=1
   assert count==38
  assert not errors,errors
  print(width,'OK',flush=True)
  p.close()
 browser.close()
