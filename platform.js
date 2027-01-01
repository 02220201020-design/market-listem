/* app.js'den ONCE yuklenir: yerel OCR yollari ve Android ses tanima koprusu. */
(function () {
  const abs = (p) => new URL(p, document.baseURI).href;
  window.TESS_OVERRIDE = {
    script: abs("tesseract.min.js"),
    worker: abs("worker.min.js"),
    core: abs(".").replace(/\/$/, ""),
    lang: () => abs(".").replace(/\/$/, ""),
  };

  const cap = window.Capacitor;
  if (!cap || !cap.isNativePlatform || !cap.isNativePlatform()) return;
  const plugin = cap.Plugins && cap.Plugins.SpeechRecognition;
  if (!plugin) return;
  // Android WebView'da Web Speech API yok; ayni arayuzu yerel eklentiyle saglar.
  window.SpeechRecognition = class {
    async start() {
      try {
        if (!(await plugin.available()).available) throw "audio-capture";
        let p = await plugin.requestPermissions();
        if (p.speechRecognition !== "granted") throw "not-allowed";
        this.onstart && this.onstart();
        // popup: sistemin konusma penceresi; sonuc pencere kapaninca doner
        const r = await plugin.start({ language: this.lang, maxResults: 1, popup: true, partialResults: false });
        const text = r && r.matches && r.matches[0];
        if (text && this.onresult) this.onresult({ results: [[{ transcript: text }]] });
      } catch (error) {
        this.onerror && this.onerror({ error: typeof error === "string" ? error : "unknown" });
      }
      this.onend && this.onend();
    }
    stop() { plugin.stop(); }
  };
})();
