# OCR dosyalarini www/vendor altina kopyalar ve service worker listesini/surumunu gunceller.
import gzip, hashlib, pathlib, shutil, json
root = pathlib.Path(__file__).resolve().parent.parent
www, nm = root/'www', root/'node_modules'
v = www/'vendor'; (v/'core').mkdir(parents=True, exist_ok=True); (v/'lang').mkdir(exist_ok=True)
for f in ('tesseract.min.js', 'worker.min.js'): shutil.copy(nm/'tesseract.js/dist'/f, v/f)
for f in ('tesseract-core-lstm.wasm.js', 'tesseract-core-simd-lstm.wasm.js'): shutil.copy(nm/'tesseract.js-core'/f, v/'core'/f)
for c in ('tur', 'eng'):  # Android derleyicisi .gz uzantisini bozdugu icin acilmis olarak koyulur
    (v/'lang'/f'{c}.traineddata').write_bytes(gzip.decompress((nm/f'@tesseract.js-data/{c}/4.0.0_best_int/{c}.traineddata.gz').read_bytes()))
shell = sorted(p for p in www.rglob('*') if p.is_file() and 'vendor' not in p.parts and p.name != 'sw.js')
h = hashlib.sha256()
for p in shell: h.update(p.read_bytes())
sw = (root/'scripts/sw.template.js').read_text()
(www/'sw.js').write_text(sw.replace('__VERSION__', h.hexdigest()[:10]).replace('__SHELL__', json.dumps(['./'] + [p.relative_to(www).as_posix() for p in shell])))
