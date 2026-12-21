"""Build two plain WebExtension ZIPs with only the browser-specific manifest differing."""
from pathlib import Path
import json
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root = Path(__file__).resolve().parent
src = root / 'extension'
dist = root / 'dist'
dist.mkdir(exist_ok=True)
for browser in ('chrome','firefox'):
    manifest = json.loads((src/'manifest.json').read_text(encoding='utf-8'))
    if browser == 'firefox':
        manifest.update(json.loads((root/'firefox.json').read_text(encoding='utf-8')))
    target = dist / f"LinkTrim-{browser}-{manifest['version']}.zip"
    files = ['manifest.json','popup.html','popup.css','popup.mjs','clean.mjs']
    files.extend('icons/'+str(size)+'.png' for size in (16,32,48,64,96,128))
    with ZipFile(target, 'w') as archive:
        for filename in files:
            data = (src/filename).read_bytes()
            if filename == 'manifest.json':
                data = (json.dumps(manifest, indent=2)+'\n').encode()
            info = ZipInfo(filename, (2026,1,1,0,0,0))
            info.external_attr = 0o100644 << 16
            archive.writestr(info, data, compress_type=ZIP_DEFLATED)
    print(target)
