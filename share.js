/* Listeyi baglantiyla paylasma (WhatsApp) ve gelen listeyi ekleme.
   Veri adresin # kismindadir; bu kisim sunucuya gonderilmez. */
(function () {
  const BASE = "https://02220201020-design.github.io/market-listem/";
  const native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  const L = (tr, en) => (state.lang === "en" ? en : tr);
  const enc = (o) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const dec = (s) => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))));

  const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls, textContent: text || "" });
  const share = el("button", "primary-button"), paste = el("button", "ghost-button");
  share.type = paste.type = "button";
  share.id = "shareButton"; paste.id = "pasteButton";
  share.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/></svg>';
  share.style.cssText = "display:flex;align-items:center;justify-content:center;width:52px;height:52px;min-height:52px;padding:0;border-radius:50%;margin:12px auto";
  document.querySelector("#resetButton").before(share, paste);
  const label = () => {
    share.ariaLabel = share.title = L("WhatsApp ile paylaş", "Share via WhatsApp");
    paste.textContent = L("Gelen bağlantıyı yapıştır", "Paste a shared link");
  };
  document.addEventListener("click", () => setTimeout(label));
  label();

  const banner = el("div", "sheet-backdrop hidden");
  banner.innerHTML = '<section class="sheet" role="dialog" aria-modal="true"><p id="shareText"></p><div class="pick-actions"></div></section>';
  document.body.appendChild(banner);
  function say(text, actions) {
    banner.querySelector("#shareText").textContent = text;
    banner.querySelector(".pick-actions").replaceChildren(...[...actions, [L("Tamam", "OK"), null]].map(([name, run]) => {
      const b = el("button", run ? "ghost-button" : "primary-button", name);
      b.type = "button";
      b.onclick = () => { banner.classList.add("hidden"); if (run) run(); };
      return b;
    }));
    banner.classList.remove("hidden");
  }

  share.addEventListener("click", () => {
    const list = state.items.filter((i) => i.day === state.activeDay && !i.done);
    if (!list.length) return say(L("Bu günde paylaşılacak ürün yok.", "There is nothing to share for this day."), []);
    const url = BASE + "#l=" + enc({ d: state.activeDay, i: list.map((i) => [i.name, i.category, i.qty || 0, i.unit || ""]) });
    const day = days.find((d) => d.id === state.activeDay)[state.lang];
    const text = L(`Eksik Sepet – ${day} alışveriş listesi:`, `Eksik Sepet – ${day} shopping list:`) + "\n" + url;
    const wa = "https://wa.me/?text=" + encodeURIComponent(text);
    if (native) location.href = wa;
    else window.open(wa, "_blank", "noopener");
  });

  // Baglantidan gelen veriye guvenilmez: yalnizca beklenen alanlar, sinirli uzunlukta alinir.
  function receive(link) {
    const match = /[#?&]l=([A-Za-z0-9_-]{1,20000})/.exec(link || "");
    if (!match) return false;
    let data;
    try { data = dec(match[1]); } catch (error) { data = null; }
    if (!data || !Array.isArray(data.i) || !days.some((d) => d.id === data.d)) {
      say(L("Liste bağlantısı okunamadı.", "The list link could not be read."), []);
      return true;
    }
    const added = [];
    data.i.slice(0, 200).forEach((row) => {
      if (!Array.isArray(row) || typeof row[0] !== "string") return;
      const before = state.items.length;
      addItem(row[0].slice(0, 80), String(row[1] || t("manualCategory")).slice(0, 40), data.d, true);
      if (state.items.length === before) return;
      const item = state.items[state.items.length - 1];
      if (Number(row[2]) > 0 && Number(row[2]) < 1000) item.qty = Number(row[2]);
      if (row[3] === "kg" || row[3] === "adet") item.unit = row[3];
      added.push(item);
    });
    state.activeDay = data.d;
    state.view = "list";
    saveState();
    renderAll();
    const actions = [];
    if (added.length) actions.push([L("Geri al", "Undo"), () => { state.items = state.items.filter((i) => !added.includes(i)); saveState(); renderAll(); }]);
    if (!native && /android/i.test(navigator.userAgent)) actions.push([L("Android uygulamasında aç", "Open in Android app"), () => { location.href = "eksiksepet://liste?l=" + match[1]; }]);
    say(added.length
      ? L(`Paylaşılan listeden ${added.length} ürün eklendi.`, `${added.length} shared items were added.`)
      : L("Bu ürünler listende zaten var.", "These items are already on your list."), actions);
    return true;
  }

  paste.addEventListener("click", () => {
    const input = el("input", "");
    input.placeholder = L("Bağlantıyı buraya yapıştır", "Paste the link here");
    say("", [[L("Listeyi ekle", "Add list"), () => { if (!receive(input.value)) say(L("Geçerli bir bağlantı değil.", "Not a valid link."), []); }]]);
    const p = banner.querySelector("#shareText");
    input.style.cssText = "width:100%;box-sizing:border-box;padding:12px;font:inherit";
    p.replaceChildren(input);
  });

  function fromAddress() {
    if (receive(location.hash)) history.replaceState(null, "", location.pathname + location.search);
  }
  addEventListener("hashchange", fromAddress);
  fromAddress();

  const app = native && window.Capacitor.Plugins.App;
  if (app) {
    app.addListener("appUrlOpen", (e) => receive(e.url));
    app.getLaunchUrl().then((r) => {
      if (!r || !r.url || sessionStorage.getItem("eksikSepetLaunch") === r.url) return;
      sessionStorage.setItem("eksikSepetLaunch", r.url);
      receive(r.url);
    });
  }
})();
