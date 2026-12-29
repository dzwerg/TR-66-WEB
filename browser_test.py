"""Run against localhost or pass a deployed URL. Requires Playwright and Chromium."""
import sys,wave,shutil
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
  p.click('#rec')
  p.click('#play')
  p.wait_for_selector('.now')
  p.click('#fill')
  p.wait_for_selector('#fill[aria-pressed=false]')
  p.click('#play')
  with p.expect_download() as file:p.click('#rec')
  with wave.open(str(file.value.path())) as w:
   assert w.getnframes()>w.getframerate() and any(w.readframes(w.getnframes()))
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
  assert not errors,errors
  print(width,'OK',flush=True)
  p.close()
 browser.close()
