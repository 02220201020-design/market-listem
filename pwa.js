/* Service worker, "ana ekrana ekle" ve gizlilik baglantisi. */
(function () {
  const native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  const sheet = document.querySelector("#settingsBackdrop .sheet");
  const box = document.createElement("div");
  box.className = "setting-group";
  box.innerHTML = '<button type="button" class="primary-button hidden" id="installButton"></button><p class="hint" id="installHint"></p><p class="hint"><a id="privacyLink" href="privacy.html"></a></p>';
  sheet.appendChild(box);
  const button = box.querySelector("#installButton");
  const hint = box.querySelector("#installHint");
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  let prompt = null;
  function render() {
    const en = document.documentElement.lang === "en" || localStorage.getItem("eksikSepetLang") === "en";
    box.querySelector("#privacyLink").textContent = en ? "Privacy policy" : "Gizlilik politikası";
    button.textContent = en ? "Install app" : "Uygulamayı yükle";
    button.classList.toggle("hidden", !prompt);
    hint.textContent = native || standalone ? "" : ios
      ? (en ? "iPhone: in Safari tap Share, then Add to Home Screen." : "iPhone: Safari'de Paylaş, ardından Ana Ekrana Ekle'ye dokun.")
      : (en ? "Android: open the browser menu and choose Add to Home screen." : "Android: tarayıcı menüsünden Ana ekrana ekle'yi seç.");
  }
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); prompt = e; render(); });
  button.addEventListener("click", async () => { await prompt.prompt(); prompt = null; render(); });
  document.addEventListener("click", () => setTimeout(render));
  render();
  if (!native && "serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
