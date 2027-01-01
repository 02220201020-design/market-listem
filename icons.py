# Tum simgeler scripts/icon-source.png dosyasindan uretilir.
import pathlib, cv2, numpy as np
from PIL import Image, ImageDraw, ImageFilter
src = cv2.imread('scripts/icon-source.png')
n = min(src.shape[:2]); src = cv2.resize(src[:n,:n], (1024,1024), interpolation=cv2.INTER_AREA)
# koselerdeki siyah alani bul ve arka plan rengiyle doldur
dark = (src.max(axis=2) < 70).astype(np.uint8)
_, lab = cv2.connectedComponents(dark)
mask = np.isin(lab, [l for l in {lab[0,0], lab[0,-1], lab[-1,0], lab[-1,-1]} if l]).astype(np.uint8)*255
mask = cv2.dilate(mask, np.ones((15,15), np.uint8))
full = Image.fromarray(cv2.cvtColor(cv2.inpaint(src, mask, 9, cv2.INPAINT_TELEA), cv2.COLOR_BGR2RGB)).convert('RGBA')
rounded = Image.fromarray(cv2.cvtColor(src, cv2.COLOR_BGR2RGB)).convert('RGBA')
rounded.putalpha(Image.fromarray(255-mask))
def padded(scale):
    # Android/maskable kirpmasi sepeti kesmesin diye gorsel kucultulur, kenarlar yumusakca uzatilir
    m = int(1024*scale); off = (1024-m)//2
    small = np.array(full.resize((m,m), Image.LANCZOS).convert('RGB'))
    bg = Image.fromarray(cv2.copyMakeBorder(small, off, 1024-m-off, off, 1024-m-off, cv2.BORDER_REPLICATE)).filter(ImageFilter.GaussianBlur(30)).convert('RGBA')
    a = Image.new('L',(m,m),0); ImageDraw.Draw(a).rectangle((30,30,m-30,m-30), fill=255)
    top = Image.fromarray(small).convert('RGBA'); top.putalpha(a.filter(ImageFilter.GaussianBlur(14)))
    bg.alpha_composite(top,(off,off)); return bg
s = lambda im,k: im.resize((k,k), Image.LANCZOS)
o = pathlib.Path('www/icons'); o.mkdir(exist_ok=True)
s(rounded,192).save(o/'icon-192.png'); s(rounded,512).save(o/'icon-512.png')
s(padded(.82),512).save(o/'maskable-512.png'); s(full,180).convert('RGB').save(o/'apple-touch-icon.png')
s(full,512).convert('RGB').save('store-icon-512.png')
res = pathlib.Path('android/app/src/main/res')
for f in res.glob('mipmap-*/ic_launcher*.png'):
    k = Image.open(f).width
    if 'foreground' in f.name: im = s(padded(.72),k)
    else:
        im = s(rounded,k)
        if 'round' in f.name:
            im = s(padded(.82),k); a = Image.new('L',(k*4,k*4),0); ImageDraw.Draw(a).ellipse((0,0,k*4,k*4),fill=255); im.putalpha(s(a,k))
    im.save(f)
for f in res.glob('drawable*/splash.png'):
    w,h = Image.open(f).size; m = min(w,h)//3
    im = Image.new('RGBA',(w,h),(245,247,244,255)); im.alpha_composite(s(rounded,m),((w-m)//2,(h-m)//2)); im.convert('RGB').save(f)
