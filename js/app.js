/* شهادة إشهار الإسلام — إعدادات محفوظة، معاينة حية، أسماء متعددة، تصدير صورة وPDF وZIP */
(function () {
  var STORE_KEY = "islamcert.v1";
  var I = window.I18N;
  var D = window.CertDates;
  var LINKS = { youtube: "https://youtube.com/@dawahatech" };
  /* رمز QR أسفل الشهادة — متغيّر واحد للتبديل:
     لو المطلوب بقى رابط قناة «دعوة تك» بدل byenah: بدّل qrSrc لـ"assets/qr-dawatech.png" وqrSite لرابط القناة،
     وسطر الشرح من i18n (caption) لكل لغة. */
  var QR = { src: "assets/qr-byenah.png", site: "byenah.com" };

  var DEFAULTS = {
    lang: "ar", gender: "m", namesText: "", previewIdx: 0, teacher: "", sigRole: "",
    orientation: "landscape",
    theme: "royal", frame: "ornate", font: "cairo",
    fontTitle: "", fontBody: "", fontName: "",
    lineGap: 1, titleColor: "", bodyColor: "",
    showBadge: true, badgeStyle: "ornate", badgeColor: "", badgeScale: 1, badgeAlign: "center", badgeOffset: 0,
    showMedallion: false, medallionStyle: "square", medallionScale: 1, medallionColor: "", medallionAlign: "center", medallionOffset: 0,
    showLogo: false, logoScale: 1, logoData: "",
    showLogoRight: false, logoRightScale: 1, logoRightData: "",
    showLogoLeft: false, logoLeftScale: 1, logoLeftData: "",
    showSeal: true, sealStyle: "classic", sealScale: 1, sealColor: "", sealData: "",
    sealL1: "", sealL2: "", sealL3: "",
    showSig: true, sigData: "",
    showDates: true, dateISO: "", datesCustom: false,
    showTeacherLine: true,
    showQR: true, qrScale: 1, qrCaption: "", qrSite: QR.site, qrSiteAuto: true, qrData: "", qrUrl: "https://byenah.com",
    showIssuer: false, issuer: "",
    showPattern: true, format: "png", zipKind: "img",
    badgeData: "", medallionData: ""
  };

  var state = Object.assign({}, DEFAULTS);
  var images = { logo: null, logoRight: null, logoLeft: null, badge: null, medallion: null, seal: null, sig: null, qr: null };
  var canvas = document.getElementById("preview");
  var busy = false;
  var deferredPrompt = null;

  function $(id) { return document.getElementById(id); }
  function t(key) { return I.t(state.lang, key); }
  function save() {
    try {
      var out = {};
      for (var k in state) out[k] = state[k];
      localStorage.setItem(STORE_KEY, JSON.stringify(out));
    } catch (e) { }
  }
  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var obj = JSON.parse(raw);
      for (var k in DEFAULTS) if (obj[k] !== undefined) state[k] = obj[k];
      if (obj.namesText === undefined && obj.name) state.namesText = obj.name;
    } catch (e) { }
  }
  function debounce(fn, ms) {
    var h;
    return function () { clearTimeout(h); var a = arguments; h = setTimeout(function () { fn.apply(null, a); }, ms); };
  }
  function loadImage(src) {
    return new Promise(function (res) {
      if (!src) { res(null); return; }
      var img = new Image();
      img.onload = function () { res(img); };
      img.onerror = function () { res(null); };
      img.src = src;
    });
  }
  function fileToDataURL(file, maxSide, cb) {
    var fr = new FileReader();
    fr.onload = function () {
      var img = new Image();
      img.onload = function () {
        var w = img.width, h = img.height, m = Math.max(w, h);
        if (m <= maxSide) { cb(fr.result); return; }
        var r = maxSide / m;
        var c = document.createElement("canvas");
        c.width = Math.round(w * r); c.height = Math.round(h * r);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        var type = file.type === "image/png" ? "image/png" : "image/jpeg";
        cb(c.toDataURL(type, 0.92));
      };
      img.onerror = function () { cb(fr.result); };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }
  function pickFile(input, maxSide, onData) {
    if (!input) return;
    input.addEventListener("change", function () {
      var f = input.files && input.files[0];
      if (!f) return;
      if (f.size > 12 * 1024 * 1024) { toast("حجم الملف كبير، والحد الأقصى ١٢ ميجابايت"); input.value = ""; return; }
      fileToDataURL(f, maxSide || 900, function (data) { onData(data); input.value = ""; });
    });
  }

  /* ---------- الأسماء ---------- */
  function parseNames() {
    return String(state.namesText || "").split(/\r?\n/).map(function (s) { return s.trim(); }).filter(function (s) { return !!s; });
  }
  function currentName() {
    var n = parseNames();
    if (!n.length) return "";
    var i = Math.min(state.previewIdx || 0, n.length - 1);
    return n[i];
  }
  function clampPreview() {
    var n = parseNames().length;
    if (!n) { state.previewIdx = 0; return; }
    if (state.previewIdx > n - 1) state.previewIdx = n - 1;
    if (state.previewIdx < 0) state.previewIdx = 0;
  }

  /* ---------- التاريخ ---------- */
  function dateStrings() {
    var iso = state.dateISO || D.todayISO();
    return { hijri: D.fmtHijri(iso, state.lang), greg: D.fmtGreg(iso, state.lang) };
  }
  function refreshDates(force) {
    if (force || !state.dateISO) state.dateISO = D.todayISO();
    syncDateInputs();
  }
  function syncDateInputs() {
    var iso = state.dateISO || D.todayISO();
    var g = $("gregDate");
    if (g) g.value = iso;
    var h = D.gregToHijri(iso);
    if (!h) return;
    var dSel = $("hjD"), mSel = $("hjM"), ySel = $("hjY");
    if (ySel) ySel.value = String(h.y);
    if (mSel) mSel.value = String(h.m);
    if (dSel) {
      fillDays(h.y, h.m);
      dSel.value = String(h.d);
    }
  }
  function fillDays(y, m) {
    var dSel = $("hjD");
    if (!dSel) return;
    var len = D.hijriMonthLength(y, m);
    if (dSel.options.length === len) return;
    var cur = dSel.value;
    dSel.innerHTML = "";
    for (var i = 1; i <= len; i++) {
      var o = document.createElement("option");
      o.value = String(i); o.textContent = String(i);
      dSel.appendChild(o);
    }
    if (cur && +cur <= len) dSel.value = cur;
  }
  function buildHijriPickers() {
    var mSel = $("hjM"), ySel = $("hjY");
    if (mSel) {
      mSel.innerHTML = "";
      D.HIJRI_MONTHS_AR.forEach(function (name, i) {
        var o = document.createElement("option");
        o.value = String(i + 1); o.textContent = name;
        mSel.appendChild(o);
      });
    }
    if (ySel) {
      ySel.innerHTML = "";
      var now = D.gregToHijri(D.todayISO()) || { y: 1447 };
      for (var y = now.y - 8; y <= now.y + 6; y++) {
        var oy = document.createElement("option");
        oy.value = String(y); oy.textContent = String(y);
        ySel.appendChild(oy);
      }
    }
  }

  /* ---------- خيارات الرسم ---------- */
  function buildOptions(over) {
    over = over || {};
    var cert = I.cert(state.lang, state.gender);
    var dir = I.dir(state.lang);
    var ds = dateStrings();
    var sealDef = (window.Cert.SEAL_LABELS[state.lang] || window.Cert.SEAL_LABELS.ar);
    var dateLabels = state.lang === "ar"
      ? { hijri: "التاريخ الهجري", greg: "التاريخ الميلادي" }
      : { hijri: t("hijriLbl"), greg: t("gregLbl") };
    return {
      lang: state.lang, dir: dir, orientation: state.orientation,
      theme: window.Cert.themeOf(state.theme), frame: state.frame,
      font: state.font, fontTitle: state.fontTitle, fontBody: state.fontBody, fontName: state.fontName,
      lineGap: state.lineGap, titleColor: state.titleColor || "", bodyColor: state.bodyColor || "",
      showPattern: state.showPattern,
      title: cert.title, p1: cert.p1, p2: cert.p2, p3: cert.p3, p4: cert.p4, p5: cert.p5,
      student: over.student !== undefined ? over.student : currentName(),
      showBadge: state.showBadge, badgeStyle: state.badgeStyle, badgeColor: state.badgeColor,
      badgeScale: state.badgeScale, badgeAlign: state.badgeAlign, badgeOffset: state.badgeOffset,
      showMedallion: state.showMedallion, medallionStyle: state.medallionStyle, medallionScale: state.medallionScale,
      medallionColor: state.medallionColor, medallionAlign: state.medallionAlign, medallionOffset: state.medallionOffset,
      medallionLabels: window.Cert.MEDALLION_LABELS[state.lang] || window.Cert.MEDALLION_LABELS.ar,
      showLogo: state.showLogo && !!images.logo, logoScale: state.logoScale,
      showLogoRight: state.showLogoRight && !!images.logoRight, logoRightScale: state.logoRightScale,
      showLogoLeft: state.showLogoLeft && !!images.logoLeft, logoLeftScale: state.logoLeftScale,
      showSeal: state.showSeal, sealStyle: state.sealStyle, sealScale: state.sealScale, sealColor: state.sealColor,
      sealLabels: { l1: state.sealL1 || sealDef.l1, l2: state.sealL2 || sealDef.l2, l3: state.sealL3 || state.teacher || sealDef.l3 },
      showSig: state.showSig, teacher: state.teacher,
      sigRole: state.sigRole || t("roleDefault"),
      showDates: state.showDates, hijri: ds.hijri, greg: ds.greg, dateLabels: dateLabels,
      showTeacherLine: state.showTeacherLine, teacherLine: cert.p1b, teacherSuffix: cert.p1c || "",
      showQR: state.showQR && !!images.qr, qrScale: state.qrScale,
      qrCaption: state.qrCaption || cert.caption, qrSite: state.qrSite,
      showIssuer: state.showIssuer, issuer: state.issuer,
      images: images
    };
  }

  var lastRes = null;
  function renderPreview() {
    if (!canvas) return;
    try {
      var res = window.Cert.render(canvas, buildOptions());
      lastRes = res;
      document.documentElement.setAttribute("data-fit", (res && res.warnings && res.warnings.length ? res.warnings.join(",") : "ok") + " s=" + (res && res.scale ? res.scale.toFixed(2) : "?"));
      canvas.style.outline = (res && res.warnings && res.warnings.indexOf("overflow") >= 0) ? "2px solid #e0a800" : "none";
    } catch (e) {
      console.error(e);
    }
  }
  var renderSoon = debounce(renderPreview, 60);
  if (document.fonts && document.fonts.addEventListener) {
    document.fonts.addEventListener("loadingdone", function () { renderSoon(); });
  }

  /* ---------- الواجهة ---------- */
  function applyLang() {
    document.documentElement.lang = "ar";
    document.documentElement.dir = "rtl";
    var btnTxt = $("langBtnTxt");
    if (btnTxt) {
      for (var i = 0; i < I.LANGS.length; i++) if (I.LANGS[i].code === state.lang) btnTxt.textContent = I.LANGS[i].name;
    }
    var items = document.querySelectorAll("#langList .picker-item");
    for (var j = 0; j < items.length; j++) items[j].setAttribute("aria-selected", items[j].getAttribute("data-val") === state.lang ? "true" : "false");
    renderSoon();
  }

  /* ---------- شبكات الأشكال (معاينات من نفس دالة الرسم) ---------- */
  function frameThumb(id, w, h) {
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var x = c.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, w, h);
    window.Cert.drawFrame(x, w, h, window.Cert.themeOf(state.theme), id);
    return c;
  }
  function buildThemeGrid() {
    var host = $("themeGrid");
    if (!host) return;
    host.innerHTML = "";
    window.Cert.THEMES.forEach(function (th) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "sw" + (state.theme === th.id ? " is-on" : "");
      b.style.background = "linear-gradient(135deg," + th.ink + " 0 58%," + th.accent + " 58% 100%)";
      b.title = th.name;
      b.setAttribute("aria-label", th.name);
      b.addEventListener("click", function () { state.theme = th.id; save(); buildThemeGrid(); buildFrameGrid(); buildBadgeGrid(); buildSealGrid(); renderSoon(); });
      host.appendChild(b);
    });
  }
  function buildFrameGrid() {
    var host = $("frameGrid");
    if (!host) return;
    host.innerHTML = "";
    window.Cert.FRAMES.forEach(function (f) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "fr" + (state.frame === f.id ? " is-on" : "");
      b.title = f.name;
      b.setAttribute("aria-label", f.name);
      b.appendChild(frameThumb(f.id, 240, 170));
      var sp = document.createElement("span");
      sp.textContent = f.name;
      b.appendChild(sp);
      b.addEventListener("click", function () { state.frame = f.id; save(); buildFrameGrid(); renderSoon(); });
      host.appendChild(b);
    });
  }
  function buildBadgeGrid() {
    var host = $("badgeGrid");
    if (!host) return;
    host.innerHTML = "";
    var th = window.Cert.themeOf(state.theme);
    var fam = { body: "'Cairo', sans-serif", title: "'Cairo', sans-serif", weight: 700 };
    window.Cert.BADGES.forEach(function (b0) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "fr" + (state.badgeStyle === b0.id ? " is-on" : "");
      b.title = b0.name;
      var c = document.createElement("canvas");
      c.width = 208; c.height = 120;
      var x = c.getContext("2d");
      x.fillStyle = "#fff"; x.fillRect(0, 0, 208, 120);
      window.Cert.drawBadge(x, 104, 60, 180, 84, th, b0.id, "شهادة", fam, 1, "");
      b.appendChild(c);
      b.addEventListener("click", function () { state.badgeStyle = b0.id; save(); buildBadgeGrid(); renderSoon(); });
      host.appendChild(b);
    });
  }
  function buildMedallionGrid() {
    var host = $("medallionGrid");
    if (!host) return;
    host.innerHTML = "";
    var th = window.Cert.themeOf(state.theme);
    var fam = { body: "'Cairo', sans-serif", title: "'Cairo', sans-serif", weight: 700 };
    window.Cert.MEDALLIONS.forEach(function (m) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "fr" + (state.medallionStyle === m.id ? " is-on" : "");
      b.title = m.name;
      var c = document.createElement("canvas");
      c.width = 160; c.height = 140;
      var x = c.getContext("2d");
      x.fillStyle = "#fff"; x.fillRect(0, 0, 160, 140);
      window.Cert.drawMedallion(x, 80, 70, 112, 112, th, m.id, { l1: "شهادة", l2: "إسلام" }, fam, 0.42, "");
      b.appendChild(c);
      b.addEventListener("click", function () { state.medallionStyle = m.id; save(); buildMedallionGrid(); renderSoon(); });
      host.appendChild(b);
    });
  }
  function buildSealGrid() {
    var host = $("sealGrid");
    if (!host) return;
    host.innerHTML = "";
    var th = window.Cert.themeOf(state.theme);
    var fam = { body: "'Cairo', sans-serif", title: "'Cairo', sans-serif", weight: 700 };
    window.Cert.SEALS.forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "fr" + (state.sealStyle === s.id ? " is-on" : "");
      b.title = s.name;
      var c = document.createElement("canvas");
      c.width = 160; c.height = 160;
      var x = c.getContext("2d");
      x.fillStyle = "#fff"; x.fillRect(0, 0, 160, 160);
      window.Cert.drawSeal(x, 80, 80, 60, th, s.id, { l1: "شهادة", l2: "إسلام", l3: "معتمدة" }, fam);
      b.appendChild(c);
      b.addEventListener("click", function () { state.sealStyle = s.id; save(); buildSealGrid(); renderSoon(); });
      host.appendChild(b);
    });
  }

  /* ---------- أدوات ---------- */
  function toast(msg) {
    var el = $("statusNote");
    if (!el) return;
    el.textContent = msg;
    clearTimeout(toast._h);
    if (!toast._hold) toast._h = setTimeout(function () { el.textContent = ""; }, 2600);
  }
  function status(msg, hold) {
    var el = $("statusNote");
    if (!el) return;
    el.textContent = msg || "";
    if (!hold) toast(msg);
  }
  function bindCheck(id, key, after) {
    var el = $(id);
    if (!el) return;
    el.checked = !!state[key];
    el.addEventListener("change", function () { state[key] = el.checked; save(); if (after) after(); renderSoon(); });
  }
  function bindText(id, key, after) {
    var el = $(id);
    if (!el) return;
    el.value = state[key] || "";
    el.addEventListener("input", function () { state[key] = el.value; save(); if (after) after(); renderSoon(); });
  }
  function bindRange(id, key, div, after) {
    var el = $(id), out = $(id + "Val");
    if (!el) return;
    el.value = Math.round((state[key] || 1) * div);
    if (out) out.textContent = el.value + "%";
    el.addEventListener("input", function () {
      state[key] = Number(el.value) / div;
      if (out) out.textContent = el.value + "%";
      save(); if (after) after(); renderSoon();
    });
    /* زر إرجاع موحّد لكل المقاسات — نفس الشكل في كل الخيارات */
    var row = el.parentNode;
    if (row && !row.querySelector(".rng-reset")) {
      var rs = document.createElement("button");
      rs.type = "button";
      rs.className = "rng-reset";
      rs.title = "إرجاع للمقاس الأصلي";
      rs.setAttribute("aria-label", "إرجاع للمقاس الأصلي");
      rs.textContent = "↺";
      rs.addEventListener("click", function () {
        state[key] = DEFAULTS[key];
        el.value = Math.round((DEFAULTS[key] || 1) * div);
        if (out) out.textContent = el.value + "%";
        save(); if (after) after(); renderSoon();
      });
      row.appendChild(rs);
    }
  }
  function bindColor(id, key) {
    var el = $(id);
    if (!el) return;
    el.value = state[key] || "#123a78";
    el.addEventListener("input", function () { state[key] = el.value; save(); renderSoon(); });
    var reset = $(id + "Reset");
    if (reset) reset.addEventListener("click", function () { state[key] = ""; save(); renderSoon(); });
  }
  function bindSeg(id, key, after) {
    var host = $(id);
    if (!host) return;
    var btns = host.querySelectorAll(".seg-btn");
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle("is-on", btns[i].getAttribute("data-val") === state[key]);
      btns[i].addEventListener("click", function () {
        state[key] = this.getAttribute("data-val");
        var all = host.querySelectorAll(".seg-btn");
        for (var j = 0; j < all.length; j++) all[j].classList.toggle("is-on", all[j] === this);
        save(); if (after) after(); renderSoon();
      });
    }
  }
  function bindSelect(id, key, after) {
    var el = $(id);
    if (!el) return;
    el.value = state[key] || "";
    el.addEventListener("change", function () { state[key] = el.value; save(); if (after) after(); renderSoon(); });
  }
  function setImage(key, data, imgKey) {
    state[imgKey] = data || "";
    save();
    loadImage(data).then(function (img) { images[key] = img; renderSoon(); });
  }

  /* ---------- التصدير ---------- */
  function safeName(s) { return window.CertExport.safeName(s); }
  function certFileName(name, ext) {
    var n = safeName(name);
    return (n ? "شهادة " + n : "شهادة") + "." + ext;
  }
  function setBusy(v) {
    busy = v;
    ["btnImg", "btnPdf", "btnAllImg", "btnAllPdf", "btnAllZip"].forEach(function (id) {
      var b = $(id);
      if (b) b.disabled = v;
    });
  }
  var lastBulkRes = null;
  function renderTo(cv, student) {
    lastBulkRes = window.Cert.render(cv, buildOptions({ student: student }));
    return lastBulkRes;
  }
  function exportImage() {
    if (busy) return;
    setBusy(true);
    toast(t("downloading"));
    canvas.toBlob(function (blob) {
      if (blob) window.CertExport.download(blob, certFileName(currentName(), "png"));
      setBusy(false);
    }, "image/png", 0.95);
  }
  function normalizeUrl(u) {
    u = String(u || "").trim();
    if (!u) return "";
    if (!/^https?:\/\//i.test(u)) u = "https://" + u;
    return u;
  }
  function makeQrDataUrl(url) {
    try {
      if (!window.qrcode) return null;
      var qr = window.qrcode(0, "M");
      qr.addData(url, "Byte");
      qr.make();
      return qr.createDataURL(8, 0);
    } catch (e) { return null; }
  }
  function hostOf(u) {
    try { return new URL(normalizeUrl(u)).host.replace(/^www\./, ""); } catch (e) { return ""; }
  }
  function refreshQr() {
    if (state.qrSiteAuto) {
      var h = hostOf(state.qrUrl);
      if (h) {
        state.qrSite = h;
        if ($("qrSite")) $("qrSite").value = h;
        save();
      }
    }
    if (state.qrData) {
      loadImage(state.qrData).then(function (i) { images.qr = i; renderSoon(); });
      return;
    }
    var url = normalizeUrl(state.qrUrl);
    var d = url ? makeQrDataUrl(url) : null;
    if (d) loadImage(d).then(function (i) { images.qr = i; renderSoon(); });
    else { images.qr = null; renderSoon(); }
  }
  function qrLink(res) {
    if (!state.showQR || !images.qr) return null;
    var box = res && res.qrBox;
    if (!box) return null;
    var url = normalizeUrl(state.qrUrl);
    if (!url) return null;
    return { rect: box, url: url };
  }
  function exportPdf() {
    if (busy) return;
    setBusy(true);
    toast(t("downloading"));
    window.PdfLite.fromCanvas(canvas, state.orientation, qrLink(lastRes)).then(function (blob) {
      window.CertExport.download(blob, certFileName(currentName(), "pdf"));
      setBusy(false);
    }).catch(function () { setBusy(false); });
  }

  /* ---------- المشاركة (Web Share مع ملفات) ---------- */
  function buildBlob(kind) {
    if (kind === "pdf") return window.PdfLite.fromCanvas(canvas, state.orientation, qrLink(lastRes));
    return new Promise(function (res) {
      canvas.toBlob(function (b) { res(b); }, "image/png", 0.95);
    });
  }
  function shareCert(kind) {
    if (busy) return;
    setBusy(true);
    toast("جارٍ تجهيز الملف للمشاركة…");
    buildBlob(kind).then(function (blob) {
      if (!blob) { setBusy(false); return; }
      var name = certFileName(currentName(), kind === "pdf" ? "pdf" : "png");
      var file = new File([blob], name, { type: blob.type });
      var canFiles = !!(navigator.canShare && navigator.canShare({ files: [file] }));
      if (canFiles) {
        navigator.share({ files: [file], title: "شهادة إشهار الإسلام", text: "شهادة إشهار الإسلام" })
          .then(function () { setBusy(false); })
          .catch(function (err) {
            setBusy(false);
            if (err && err.name === "AbortError") return;
            window.CertExport.download(blob, name);
            status("تعذّرت المشاركة المباشرة، فتم تنزيل الملف على جهازك.");
          });
        return;
      }
      window.CertExport.download(blob, name);
      setBusy(false);
      status("متصفحك لا يدعم المشاركة المباشرة للملفات، فتم تنزيل الملف على جهازك.");
    }).catch(function () { setBusy(false); });
  }

  /* ---------- التحميل الجماعي ---------- */
  function bulkCanvas() {
    var c = document.createElement("canvas");
    return c;
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function bulkImages() {
    var names = parseNames();
    if (!names.length) { toast("اكتب اسمًا واحدًا على الأقل"); return; }
    var c = bulkCanvas();
    var ext = state.format === "jpg" ? "jpg" : "png";
    var type = state.format === "jpg" ? "image/jpeg" : "image/png";
    var i = 0;
    setBusy(true);
    status("جارٍ تجهيز الصور… ٠/" + names.length, true);
    function next() {
      if (i >= names.length) { status("تم تنزيل " + names.length + " صورة، وكل صورة باسم صاحبها"); setBusy(false); return; }
      var nm = names[i];
      renderTo(c, nm);
      status("جارٍ تجهيز الصور… " + (i + 1) + "/" + names.length, true);
      c.toBlob(function (blob) {
        if (blob) window.CertExport.download(blob, certFileName(nm, ext));
        i++;
        setTimeout(next, 420);
      }, type, 0.95);
    }
    next();
  }

  function bulkPdf() {
    var names = parseNames();
    if (!names.length) { toast("اكتب اسمًا واحدًا على الأقل"); return; }
    var c = bulkCanvas();
    var pages = [];
    var i = 0;
    setBusy(true);
    status("جارٍ تجهيز ملف PDF… ٠/" + names.length, true);
    function next() {
      if (i >= names.length) {
        window.PdfLite.fromJpegs(pages, state.orientation).then(function (blob) {
          window.CertExport.download(blob, "شهادات-" + names.length + ".pdf");
          status("تم تنزيل ملف PDF يحتوي على " + names.length + " شهادة، كل شهادة باسم صاحبها");
          setBusy(false);
        }).catch(function () { setBusy(false); });
        return;
      }
      var nm = names[i];
      renderTo(c, nm);
      status("جارٍ تجهيز ملف PDF… " + (i + 1) + "/" + names.length, true);
      var pageRes = lastBulkRes;
      c.toBlob(function (blob) {
        blob.arrayBuffer().then(function (ab) {
          pages.push({ jpeg: new Uint8Array(ab), imgW: c.width, imgH: c.height, link: qrLink(pageRes) });
          i++;
          next();
        });
      }, "image/jpeg", 0.92);
    }
    next();
  }

  function bulkZip() {
    var names = parseNames();
    if (!names.length) { toast("اكتب اسمًا واحدًا على الأقل"); return; }
    var kind = state.zipKind === "pdf" ? "pdf" : "img";
    var c = bulkCanvas();
    var entries = [];
    var i = 0;
    setBusy(true);
    status("جارٍ تجهيز الملف المضغوط… ٠/" + names.length, true);
    function next() {
      if (i >= names.length) {
        var zipBlob = window.CertExport.zip(entries);
        window.CertExport.download(zipBlob, "شهادات-" + names.length + (kind === "pdf" ? "-pdf" : "") + ".zip");
        status("تم تنزيل ملف ZIP يحتوي على " + names.length + " " + (kind === "pdf" ? "ملف PDF" : "صورة") + "، كل ملف باسم صاحبه");
        setBusy(false);
        return;
      }
      var nm = names[i];
      var zipRes = renderTo(c, nm);
      status("جارٍ تجهيز الملف المضغوط… " + (i + 1) + "/" + names.length, true);
      var mime = (kind === "pdf" || state.format === "jpg") ? "image/jpeg" : "image/png";
      var ext = kind === "pdf" ? "pdf" : (state.format === "jpg" ? "jpg" : "png");
      c.toBlob(function (blob) {
        window.CertExport.blobBytes(blob).then(function (bytes) {
          if (kind === "pdf") {
            return window.PdfLite.fromJpegs([{ jpeg: bytes, imgW: c.width, imgH: c.height, link: qrLink(zipRes) }], state.orientation)
              .then(function (pdfBlob) { return window.CertExport.blobBytes(pdfBlob); });
          }
          return bytes;
        }).then(function (data) {
          entries.push({ name: certFileName(nm, ext), data: data });
          i++;
          next();
        });
      }, mime, 0.95);
    }
    next();
  }

  /* ---------- واجهة الأسماء المتعددة ---------- */
  function buildNamesUI() {
    var chips = $("nameChips");
    var names = parseNames();
    clampPreview();
    if (chips) {
      if (names.length > 1) {
        chips.hidden = false;
        chips.innerHTML = "";
        names.forEach(function (nm, idx) {
          var b = document.createElement("button");
          b.type = "button";
          b.className = "chip" + (idx === state.previewIdx ? " is-on" : "");
          b.textContent = nm;
          b.addEventListener("click", function () {
            state.previewIdx = idx; save(); buildNamesUI(); renderPreview();
          });
          chips.appendChild(b);
        });
      } else {
        chips.hidden = true;
        chips.innerHTML = "";
      }
    }
    var cnt = $("allCount");
    if (cnt) cnt.textContent = String(Math.max(1, names.length));
    var all = $("btnAll");
    if (all) all.classList.toggle("is-many", names.length > 1);
  }

  /* ---------- ربط عناصر التحكم ---------- */
  function wireUpload(btnId, inputId) {
    var b = $(btnId), i = $(inputId);
    if (b && i) b.addEventListener("click", function () { i.click(); });
  }

  function initBindings() {
    wireUpload("logoUploadBtn", "logoFile");
    wireUpload("logoRightUploadBtn", "logoRightFile");
    wireUpload("logoLeftUploadBtn", "logoLeftFile");
    wireUpload("badgeUploadBtn", "badgeFile");
    wireUpload("medallionUploadBtn", "medallionFile");
    wireUpload("sealUploadBtn", "sealFile");
    wireUpload("sigUploadBtn", "sigFile");

    bindSeg("genderSeg", "gender");
    bindSeg("orientSeg", "orientation");

    var nm = $("names");
    if (nm) {
      nm.value = state.namesText || "";
      nm.addEventListener("input", function () {
        state.namesText = nm.value;
        state.previewIdx = 0;
        save(); buildNamesUI(); renderSoon();
      });
    }
    bindText("teacher", "teacher");
    bindText("sigRole", "sigRole");
    bindText("qrCaption", "qrCaption");
    bindText("qrSite", "qrSite", function () { state.qrSiteAuto = false; save(); });
    bindText("qrUrl", "qrUrl", refreshQr);
    bindText("issuer", "issuer");
    bindSelect("fontSel", "font");
    bindSelect("fontTitle", "fontTitle");
    bindSelect("fontBody", "fontBody");
    bindSelect("fontName", "fontName");
    bindSelect("zipKind", "zipKind");
    bindSelect("badgeAlign", "badgeAlign");
    bindSelect("medallionAlign", "medallionAlign");

    bindRange("lineGap", "lineGap", 100);
    bindRange("badgeSize", "badgeScale", 100);
    bindRange("medallionSize", "medallionScale", 100);
    bindRange("logoSize", "logoScale", 100);
    bindRange("logoRightSize", "logoRightScale", 100);
    bindRange("logoLeftSize", "logoLeftScale", 100);
    bindRange("sealSize", "sealScale", 100);
    bindRange("qrSize", "qrScale", 100);

    var bo = $("badgeOffset");
    if (bo) {
      bo.value = state.badgeOffset || 0;
      bo.addEventListener("input", function () { state.badgeOffset = Number(bo.value); save(); renderSoon(); });
    }
    var mo = $("medallionOffset");
    if (mo) {
      mo.value = state.medallionOffset || 0;
      mo.addEventListener("input", function () { state.medallionOffset = Number(mo.value); save(); renderSoon(); });
    }

    bindColor("titleColor", "titleColor");
    bindColor("bodyColor", "bodyColor");
    bindColor("badgeColor", "badgeColor");
    bindColor("medallionColor", "medallionColor");
    bindColor("sealColor", "sealColor");

    bindCheck("showBadge", "showBadge");
    bindCheck("showMedallion", "showMedallion");
    bindCheck("showLogo", "showLogo");
    bindCheck("showLogoRight", "showLogoRight");
    bindCheck("showLogoLeft", "showLogoLeft");
    bindCheck("showSeal", "showSeal");
    bindCheck("showSig", "showSig");
    bindCheck("showTeacherLine", "showTeacherLine");
    bindCheck("showDates", "showDates");
    bindCheck("showQR", "showQR");
    bindCheck("showIssuer", "showIssuer");
    bindCheck("showPattern", "showPattern");

    bindText("sealL1", "sealL1");
    bindText("sealL2", "sealL2");
    bindText("sealL3", "sealL3");

    /* التاريخ: منتقي ميلادي + منتقي هجري مربوطين */
    var gd = $("gregDate");
    if (gd) {
      gd.addEventListener("change", function () {
        if (!gd.value) return;
        state.dateISO = gd.value;
        state.datesCustom = true;
        save(); syncDateInputs(); renderSoon();
      });
    }
    ["hjD", "hjM", "hjY"].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener("change", function () {
        var y = Number($("hjY") ? $("hjY").value : 0);
        var m = Number($("hjM") ? $("hjM").value : 0);
        var d = Number($("hjD") ? $("hjD").value : 0);
        fillDays(y, m);
        var iso = D.hijriToGreg(y, m, d);
        if (!iso) return;
        state.dateISO = iso;
        state.datesCustom = true;
        save();
        var g2 = $("gregDate");
        if (g2) g2.value = iso;
        renderSoon();
      });
    });
    var today = $("btnToday");
    if (today) today.addEventListener("click", function () {
      state.dateISO = D.todayISO();
      state.datesCustom = false;
      save(); syncDateInputs(); renderSoon();
    });

    pickFile($("logoFile"), 900, function (d) { setImage("logo", d, "logoData"); state.showLogo = true; $("showLogo").checked = true; });
    pickFile($("logoRightFile"), 900, function (d) { setImage("logoRight", d, "logoRightData"); state.showLogoRight = true; $("showLogoRight").checked = true; });
    pickFile($("logoLeftFile"), 900, function (d) { setImage("logoLeft", d, "logoLeftData"); state.showLogoLeft = true; $("showLogoLeft").checked = true; });
    pickFile($("badgeFile"), 1200, function (d) { setImage("badge", d, "badgeData"); });
    pickFile($("medallionFile"), 900, function (d) { setImage("medallion", d, "medallionData"); });
    pickFile($("sealFile"), 900, function (d) { setImage("seal", d, "sealData"); });
    wireUpload("qrUploadBtn", "qrFile");
    pickFile($("qrFile"), 600, function (d) {
      state.qrData = d; state.showQR = true;
      if ($("showQR")) $("showQR").checked = true;
      setImage("qr", d, "qrData");
    });
    var qrDel = $("qrDelete");
    if (qrDel) qrDel.addEventListener("click", function () {
      state.qrData = ""; save(); refreshQr();
    });
    pickFile($("sigFile"), 900, function (d) { setImage("sig", d, "sigData"); state.showSig = true; $("showSig").checked = true; });

    function delBtn(id, key, dataKey, flagId) {
      var b = $(id);
      if (!b) return;
      b.addEventListener("click", function () {
        state[dataKey] = ""; images[key] = null;
        if (flagId && $(flagId)) { state[flagId] = false; $(flagId).checked = false; }
        save(); renderSoon();
      });
    }
    delBtn("logoDelete", "logo", "logoData", "showLogo");
    delBtn("logoRightDelete", "logoRight", "logoRightData", "showLogoRight");
    delBtn("logoLeftDelete", "logoLeft", "logoLeftData", "showLogoLeft");
    delBtn("badgeDelete", "badge", "badgeData", null);
    delBtn("medallionDelete", "medallion", "medallionData", null);
    delBtn("sealDelete", "seal", "sealData", null);
    delBtn("sigDelete", "sig", "sigData", null);

    var btnImg = $("btnImg"); if (btnImg) btnImg.addEventListener("click", exportImage);
    var btnPdf = $("btnPdf"); if (btnPdf) btnPdf.addEventListener("click", exportPdf);

    var btnAll = $("btnAll");
    if (btnAll) btnAll.addEventListener("click", function () {
      var more = $("dlMore");
      if (!more) return;
      more.hidden = !more.hidden;
      btnAll.setAttribute("aria-expanded", more.hidden ? "false" : "true");
    });
    var sp = $("btnSharePdf"); if (sp) sp.addEventListener("click", function () { shareCert("pdf"); });
    var si = $("btnShareImg"); if (si) si.addEventListener("click", function () { shareCert("img"); });
    var bi = $("btnAllImg"); if (bi) bi.addEventListener("click", bulkImages);
    var bp = $("btnAllPdf"); if (bp) bp.addEventListener("click", bulkPdf);
    var bz = $("btnAllZip"); if (bz) bz.addEventListener("click", bulkZip);

    var btnReset = $("btnReset");
    if (btnReset) btnReset.addEventListener("click", function () {
      if (!confirm(t("resetAsk"))) return;
      var lang = state.lang;
      state = Object.assign({}, DEFAULTS, { lang: lang, dateISO: D.todayISO() });
      images = { logo: null, logoRight: null, logoLeft: null, badge: null, medallion: null, seal: null, sig: null, qr: images.qr };
      save(); location.reload();
    });

    var yt = $("ytLink");
    if (yt) yt.href = LINKS.youtube;
  }

  /* ---------- منتقي اللغة ---------- */
  function buildLangPicker() {
    var list = $("langList"), btn = $("langBtn");
    if (!list || !btn) return;
    list.innerHTML = "";
    I.LANGS.forEach(function (l) {
      var li = document.createElement("li");
      li.className = "picker-item";
      li.setAttribute("role", "option");
      li.setAttribute("data-val", l.code);
      li.tabIndex = 0;
      li.innerHTML = '<span class="pi-name">' + l.name + '</span><span class="pi-code">' + l.code.toUpperCase() + '</span>';
      function choose() {
        state.lang = l.code;
        save();
        closePicker();
        applyLang();
        renderPreview();
      }
      li.addEventListener("click", choose);
      li.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(); } });
      list.appendChild(li);
    });
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (list.hidden) openPicker(); else closePicker();
    });
    document.addEventListener("click", function (e) {
      if (!list.hidden && !$("langPicker").contains(e.target)) closePicker();
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !list.hidden) closePicker(); });
  }
  function openPicker() {
    var list = $("langList"), btn = $("langBtn");
    if (!list) return;
    list.hidden = false;
    if (btn) btn.setAttribute("aria-expanded", "true");
  }
  function closePicker() {
    var list = $("langList"), btn = $("langBtn");
    if (!list) return;
    list.hidden = true;
    if (btn) btn.setAttribute("aria-expanded", "false");
  }

  /* ---------- البداية ---------- */
  function init() {
    load();
    try {
      var params = new URLSearchParams(location.search);
      if (params.get("lang") && I.CERT[params.get("lang")]) state.lang = params.get("lang");
      if (params.get("gender") === "f" || params.get("gender") === "m") state.gender = params.get("gender");
      if (params.get("name")) { state.namesText = params.get("name"); state.previewIdx = 0; }
      if (params.get("teacher")) state.teacher = params.get("teacher");
      if (params.get("frame")) state.frame = params.get("frame");
      if (params.get("shot") === "1") document.body.classList.add("shot");
      if (params.get("portrait") === "1") state.orientation = "portrait";
    } catch (e) { }

    if (!state.dateISO) state.dateISO = D.todayISO();
    buildHijriPickers();
    refreshDates(false);
    buildLangPicker();
    buildThemeGrid();
    buildFrameGrid();
    buildBadgeGrid();
    buildMedallionGrid();
    buildSealGrid();
    initBindings();
    buildNamesUI();
    applyLang();
    if ($("hijri")) $("hijri").value = dateStrings().hijri;
    if ($("greg")) $("greg").value = dateStrings().greg;

    var jobs = [
      loadImage(state.logoData).then(function (i) { images.logo = i; }),
      loadImage(state.logoRightData).then(function (i) { images.logoRight = i; }),
      loadImage(state.logoLeftData).then(function (i) { images.logoLeft = i; }),
      loadImage(state.badgeData).then(function (i) { images.badge = i; }),
      loadImage(state.medallionData).then(function (i) { images.medallion = i; }),
      loadImage(state.sealData).then(function (i) { images.seal = i; }),
      loadImage(state.sigData).then(function (i) { images.sig = i; }),
      loadImage(state.qrData || makeQrDataUrl(normalizeUrl(state.qrUrl)) || QR.src).then(function (i) { images.qr = i; })
    ];
    Promise.all(jobs).then(function () {
      /* لا نرسم قبل ما الخطوط تجهز: القياس بخط بديل بيكسر تقسيم النص ويسبب تداخل */
      var fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
      fontsReady.then(function () {
        renderPreview();
        setTimeout(renderPreview, 250);
        setTimeout(renderPreview, 900);
        document.documentElement.classList.remove("booting");
      });
    });

    var installBtn = $("btnInstall");
    window.addEventListener("beforeinstallprompt", function (e) {
      e.preventDefault();
      deferredPrompt = e;
      if (installBtn) installBtn.hidden = false;
    });
    if (installBtn) installBtn.addEventListener("click", function () {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      deferredPrompt = null;
      installBtn.hidden = true;
    });
    window.addEventListener("appinstalled", function () { if (installBtn) installBtn.hidden = true; });

    if (/[?&]selftest=1/.test(location.search)) setTimeout(selfTest, 900);
    if (/[?&]stress=1/.test(location.search)) setTimeout(stressTest, 900);
    if (/[?&]picker=1/.test(location.search)) setTimeout(openPicker, 700);
    if ("serviceWorker" in navigator && location.protocol !== "file:") {
      navigator.serviceWorker.register("sw.js").catch(function () { });
    }
  }

  /* فحص ذاتي: ?selftest=1 — كل لغة × ذكر/أنثى × كل الإطارات */
  function selfTest() {
    var out = [];
    var langs = I.LANGS.map(function (l) { return l.code; });
    var saved = { lang: state.lang, gender: state.gender, namesText: state.namesText, teacher: state.teacher, frame: state.frame };
    var frames = window.Cert.FRAMES.map(function (f) { return f.id; });
    langs.forEach(function (lg) {
      ["m", "f"].forEach(function (g) {
        state.lang = lg; state.gender = g; state.namesText = "Ahmad Ali"; state.teacher = "Abdullah Ahmad";
        var worst = null;
        frames.forEach(function (fr) {
          state.frame = fr;
          var r2 = window.Cert.render(canvas, buildOptions());
          if (r2.warnings.length && !worst) worst = fr + ":" + r2.warnings.join("+");
        });
        state.frame = saved.frame;
        var res = window.Cert.render(canvas, buildOptions());
        out.push(lg + "-" + g + ":" + (worst ? "WARN " + worst : "ok") + "@" + res.scale.toFixed(2));
      });
    });
    state.lang = saved.lang; state.gender = saved.gender; state.namesText = saved.namesText; state.teacher = saved.teacher;
    renderPreview();
    var p1 = canvas.toBlob ? new Promise(function (r) { canvas.toBlob(function (b) { r(b ? b.size : 0); }, "image/png"); }) : Promise.resolve(-1);
    p1.then(function (sz) {
      out.push("png:" + sz);
      return window.PdfLite.fromCanvas(canvas, state.orientation).then(function (b) { out.push("pdf:" + b.size); });
    }).then(function () {
      save();
      var raw = localStorage.getItem("islamcert.v1") || "";
      out.push("store:" + raw.length);
      document.documentElement.setAttribute("data-selftest", out.join(" | "));
    }).catch(function (e) {
      out.push("ERR:" + e.message);
      document.documentElement.setAttribute("data-selftest", out.join(" | "));
    });
  }

  /* اختبار الحالات المتطرفة: ?stress=1 — أطول اسم وأطول اسم داعية وأقصى المقاسات، كل لغة وكل إطار */
  function stressTest() {
    var saved = {};
    for (var k in state) saved[k] = state[k];
    var out = [];
    var langs = I.LANGS.map(function (l) { return l.code; });
    var frames = window.Cert.FRAMES.map(function (f) { return f.id; });
    var longName = "عبد الرحمن محمد عبد الرحمن السيد عبد الله الهاشمي الشافعي";
    var longTeacher = "الشيخ الدكتور عبد الرحمن بن محمد بن عبد الله الهاشمي";
    state.namesText = longName;
    state.teacher = longTeacher;
    state.showBadge = true; state.showMedallion = true; state.showSeal = true; state.showSig = true;
    state.showDates = true; state.showQR = true; state.showTeacherLine = true; state.showPattern = true;
    state.badgeScale = 2; state.sealScale = 2; state.qrScale = 2; state.lineGap = 1.7;
    state.medallionScale = 2;
    langs.forEach(function (lg) {
      ["m", "f"].forEach(function (g) {
        state.lang = lg; state.gender = g;
        state.dateISO = D.todayISO();
        var bad = [];
        frames.forEach(function (fr) {
          state.frame = fr;
          var r = window.Cert.render(canvas, buildOptions());
          if (r.warnings.length) bad.push(fr + ":" + r.warnings.join("+"));
        });
        state.frame = "ornate";
        out.push(lg + "-" + g + ":" + (bad.length ? "WARN " + bad.join(",") : "ok"));
      });
    });
    for (var k2 in saved) state[k2] = saved[k2];
    renderPreview();
    document.documentElement.setAttribute("data-stress", out.join(" | "));
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
