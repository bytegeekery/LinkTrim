"""Simulate phone layouts with Playwright Firefox. No Android device is involved."""
import json
from pathlib import Path
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
version = json.loads((root / "extension/manifest.json").read_text())["version"]
package = root / "dist" / f"LinkTrim-firefox-{version}.zip"
link = "https://www.bytegeekery.com/tools.html"
example = link + "?utm_source=mail&utm_medium=email&fbclid=demo"
with ZipFile(package) as archive:
    files = {name: archive.read(name) for name in archive.namelist()}
settings = json.loads(files["manifest.json"])["browser_specific_settings"]
assert settings["gecko_android"]["strict_min_version"] == "142.0"
assert settings["gecko"]["data_collection_permissions"]["required"] == ["none"]
types = {"mjs":"text/javascript","html":"text/html","css":"text/css","png":"image/png"}

def serve(route):
    name = route.request.url.split("/",3)[-1]
    if name not in files:
        return route.abort()
    route.fulfill(body=files[name], content_type=types[name.split(".")[-1]])

with sync_playwright() as playwright:
    browser = playwright.firefox.launch()
    page = browser.new_page(has_touch=True,viewport={"width":360,"height":720},device_scale_factor=2)
    page.set_default_timeout(4000)
    errors = []
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.route("**/*",serve)
    page.add_init_script("""
        window.browser = {
          runtime: {getPlatformInfo: async () => ({os:'android'})},
          tabs: {query: async () => sessionStorage.restricted ? [] : [{url: %s}]}
        };
        window.copiedText = null;
        Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{
          if(window.denyCopy) throw new Error('Blocked');
          window.copiedText=text;
        }}});
    """ % json.dumps(example))
    page.goto("https://test.invalid/popup.html")
    page.wait_for_selector("html.android #output")
    for width,height in [(320,600),(360,740),(390,844),(412,900),(740,360),(800,960)]:
        page.set_viewport_size({"width":width,"height":height})
        assert page.locator("#output").input_value() == link
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert page.evaluate("""() => [...document.querySelectorAll('button,.tag,footer a')]
              .every(e=>e.hidden || (e.offsetWidth >=44 && e.offsetHeight >=44))""")
        page.locator("#toggle").tap()
        assert page.locator("#output").input_value() == example
        page.locator("#toggle").tap()
        page.locator(".tag").first.tap()
        assert page.locator("#output").input_value()==link+"?utm_source=mail"
        page.locator(".tag").first.tap()
        page.locator("#copy").tap()
        assert page.evaluate("window.copiedText") == link
        page.locator("#clear").tap()
        assert page.locator("#copy").is_disabled()
        page.locator("#source").fill("https://example.org/?gclid=bad&q=phone")
        assert page.locator("#output").input_value()=="https://example.org/?q=phone"
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.locator("#tab").tap()
        print("Passed",width,height)
    page.evaluate("window.denyCopy=true")
    page.locator("#copy").tap()
    page.get_by_text("Press and hold",exact=False).first.wait_for()
    assert page.locator("#output").evaluate("e=>e.selectionEnd-e.selectionStart")==len(link)
    page.locator("#theme").tap()
    page.locator("#theme").tap()
    page.set_viewport_size({"width":320,"height":640})
    page.locator("#source").fill(link+"?utm_"+"x"*120+"=1&gclid=a")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.evaluate("window.sessionStorage.setItem('restricted','1')")
    page.reload()
    page.wait_for_selector("#source")
    assert page.locator("#source").input_value()==""
    assert page.evaluate("document.activeElement.id!='source'")
    page.locator("#source").fill(example)
    assert page.locator("#output").input_value()==link
    assert page.locator("#theme span").inner_text()=="Dark"
    assert not errors,errors
    browser.close()
    print("Passed manual copying, paste mode, long labels, dark mode")
