from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
import shutil,tempfile,threading
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
def main():
 screenshots=ROOT/'browser-checks';screenshots.mkdir(exist_ok=True)
 with tempfile.TemporaryDirectory()as temp:
  shutil.copytree(ROOT/'dist',Path(temp)/'rebateroutes');server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=temp));threading.Thread(target=server.serve_forever,daemon=True).start()
  try:
   with sync_playwright()as p:
    browser=p.chromium.launch();page=browser.new_page(viewport={'width':1280,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.route('**/assets/tool-metrics.js',lambda r:r.fulfill(status=200,body=''))
    page.goto(f'http://127.0.0.1:{server.server_port}/rebateroutes/');page.wait_for_function("document.querySelector('#status').textContent.includes('potential route')");assert 'eligibility code' in page.locator('#results').inner_text();page.locator('#results input[type=checkbox]').first.check()
    with page.expect_download()as download:page.locator('#export').click()
    assert download.value.suggested_filename.endswith('.txt');page.locator('#province').select_option('QC');assert page.locator('#results article').count()==0;assert 'Closed to new applications' in page.locator('#closed').inner_text();assert page.locator('#export').is_disabled()
    page.locator('#province').select_option('ON');assert 'pre-installation' in page.locator('#results').inner_text();page.reload();page.wait_for_function("document.querySelector('#status').textContent.includes('potential route')");assert page.locator('#province').input_value()=='ON';page.locator('#query').fill('not-a-real-programme');page.locator('#search-form button').click();assert 'not evidence that no programs exist' in page.locator('#results').inner_text();page.screenshot(path=str(screenshots/'desktop.png'),full_page=True);page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');page.screenshot(path=str(screenshots/'mobile.png'),full_page=True);assert not errors,errors;browser.close()
  finally:server.shutdown()
if __name__=='__main__':main()
