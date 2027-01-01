// Tarayici testi: node test.js  (sunucu 5173'te /eksik-sepet/ altinda calisirken)
const puppeteer = require(process.env.PPT), chromium = require(process.env.CHR);
(async () => {
  const b = await puppeteer.launch({ executablePath: await (chromium.default || chromium).executablePath(), args: (chromium.default || chromium).args, headless: true });
  const p = await b.newPage(), errors = [], ok = (n, v) => console.log(v ? "OK  " : "FAIL", n);
  p.on("pageerror", (e) => errors.push(e.message));
  const U = "http://127.0.0.1:5173/eksik-sepet/", wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const items = () => p.evaluate(() => state.items.map((i) => i.day + ":" + i.name));
  const click = (s) => p.evaluate((s) => document.querySelector(s).click(), s);
  await p.setViewport({ width: 390, height: 844 }); await p.goto(U);
  await p.type("#nameInput", "Test"); await click("#nameForm button"); await click('.bottom-nav [data-go="list"]');
  await p.evaluate(() => { addItem("süt"); addItem("ekmek"); }); ok("ekleme", (await items()).length === 2);
  console.log(await p.evaluate(() => document.querySelector("#shoppingList li").innerHTML.replace(/<svg.*?<\/svg>/gs, "").slice(0, 900)));
  await click('#shoppingList .stepper button:last-child'); ok("miktar +", await p.evaluate(() => state.items.some((i) => /[1-9]/.test(JSON.stringify([i.qty, i.count, i.amount])))));
  await click("#shoppingList .delete-button"); ok("silme", (await items()).length === 1); await p.evaluate(() => addItem("peynir"));
  const day = await p.evaluate(() => state.activeDay);
  await p.evaluate(() => document.querySelector("#dayTabs button:not(.active)").click()); ok("gun secimi", (await p.evaluate(() => state.activeDay)) !== day);
  await p.evaluate((d) => { state.activeDay = d; saveState(); renderAll(); }, day);
  await p.reload(); ok("yeniden acinca veri", (await items()).length === 2);
  for (const w of [320, 390]) for (const lang of ["tr", "en"]) for (const v of ["home", "list", "category", "ai"]) {
    await p.setViewport({ width: w, height: 760 }); await click(`#appLanguageSwitch [data-lang="${lang}"]`); await click(`.bottom-nav [data-go="${v}"]`);
    const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 0) ok(`tasma ${w} ${lang} ${v} ${over}px`, false);
  }
  ok("320/390 TR/EN tasma kontrolu bitti", true);
  await p.evaluate(() => processCommand("menemen yapmak istiyorum", false)); ok("tarif onerisi", await p.evaluate(() => document.querySelector("#aiPanel").innerText.length > 80));
  await p.evaluate(() => navigator.serviceWorker.ready); await wait(1500);
  const ocr = () => p.evaluate(async () => { const c = document.createElement("canvas"); c.width = 700; c.height = 200; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 700, 200); x.fillStyle = "#000"; x.font = "64px sans-serif"; x.fillText("domates ekmek", 40, 120);
    const out = []; for (const l of ["tur", "eng"]) { const wk = await getOcrWorker(l); out.push((await wk.recognize(c)).data.text.trim()); } return out; });
  console.log("OCR", await ocr());
  await p.setOfflineMode(true); await p.reload(); ok("internetsiz acilis", (await items()).length === 2);
  console.log("OCR offline", await ocr().catch((e) => e.message));
  await click('.bottom-nav [data-go="home"]'); await click("#homeMic"); await wait(800); console.log("mikrofon:", await p.$eval("#homeNote", (e) => e.textContent));
  await p.screenshot({ path: "/tmp/home.png" });
  console.log("sayfa hatalari:", errors); await b.close();
})();
