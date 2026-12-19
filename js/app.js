/* شهادة إشهار الإسلام — إعدادات محفوظة، معاينة حية، تصدير صورة وPDF */
(function () {
  var STORE_KEY = "islamcert.v1";
  var I = window.I18N;

  var DEFAULTS = {
    lang: "ar", gender: "m", name: "", teacher: "", sigRole: "",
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
    showDates: true, hijri: "", greg: "", datesCustom: false,
    showTeacherLine: true,
    showQR: true, qrScale: 1, qrCaption: "", qrSite: "byenah.com",
    showIssuer: false, issuer: "",
    showPattern: true, format: "png",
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
      if (f.size > 12 * 1024 * 1024) { toast(t("upload")); input.value = ""; return; }
      fileToDataURL(f, maxSide || 900, function (data) { onData(data); input.value = ""; });
    });
  }

  /* ---------- التاريخ ---------- */
  function hijriToday(lang) {
    try {
      var loc = lang === "ar" ? "ar-SA-u-ca-islamic-umalqura" : lang + "-u-ca-islamic-umalqura";
      return new Intl.DateTimeFormat(loc, { day: "numeric", month: "long", year: "numeric" }).format(new Date());
    } catch (e) {
      try { return new Intl.DateTimeFormat("en-u-ca-islamic", { day: "numeric", month: "long", year: "numeric" }).format(new Date()); } catch (e2) { return ""; }
    }
  }
  function gregToday(lang) {
    try {
      var loc = lang === "ar" ? "ar-EG" : lang;
      return new Intl.DateTimeFormat(loc, { day: "numeric", month: "long", year: "numeric" }).format(new Date());
    } catch (e) { return new Date().toISOString().slice(0, 10); }
  }
  function refreshDates(force) {
    if (force || !state.hijri) state.hijri = hijriToday(state.lang);
    if (force || !state.greg) state.greg = gregToday(state.lang);
    if ($("hijri")) $("hijri").value = state.hijri;
    if ($("greg")) $("greg").value = state.greg;
  }

  /* ---------- خيارات الرسم ---------- */
  function buildOptions() {
    var cert = I.cert(state.lang, state.gender);
    var dir = I.dir(state.lang);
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
      student: state.name,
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
      showDates: state.showDates, hijri: state.hijri, greg: state.greg, dateLabels: dateLabels,
      showTeacherLine: state.showTeacherLine, teacherLine: cert.p1b,
      showQR: state.showQR && !!images.qr, qrScale: state.qrScale,
      qrCaption: state.qrCaption || cert.caption, qrSite: state.qrSite,
      showIssuer: state.showIssuer, issuer: state.issuer,
      images: images
    };
  }

  function renderPreview() {
    if (!canvas) return;
    try {
      var res = window.Cert.render(canvas, buildOptions());
      document.documentElement.setAttribute("data-fit", (res && res.warnings && res.warnings.length ? res.warnings.join(",") : "ok") + " s=" + (res && res.scale ? res.scale.toFixed(2) : "?"));
      if (res && res.warnings && res.warnings.indexOf("overflow") >= 0) {
        canvas.style.outline = "2px solid #e0a800";
      } else {
        canvas.style.outline = "none";
      }
    } catch (e) {
      console.error(e);
    }
  }
  var renderSoon = debounce(renderPreview, 60);

  /* ---------- اللغة والواجهة ---------- */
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

  /* ---------- شبكات الأشكال ---------- */
  function thumb(w, h, draw) {
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var x = c.getContext("2d");
    x.clearRect(0, 0, w, h);
    draw(x, w, h);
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
      b.addEventListener("click", function () { state.theme = th.id; save(); buildThemeGrid(); renderSoon(); });
      host.appendChild(b);
    });
  }
  function buildFrameGrid() {
    var host = $("frameGrid");
    if (!host) return;
    host.innerHTML = "";
    var th = window.Cert.themeOf(state.theme);
    window.Cert.FRAMES.forEach(function (f) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "fr" + (state.frame === f.id ? " is-on" : "");
      b.title = f.name;
      var c = thumb(96, 66, function (x, w, h) {
        x.fillStyle = "#fff"; x.fillRect(0, 0, w, h);
        x.strokeStyle = th.ink; x.lineWidth = 2;
        x.strokeRect(4, 4, w - 8, h - 8);
        if (f.id === "double") { x.lineWidth = 1; x.strokeRect(8, 8, w - 16, h - 16); }
        if (f.id === "ornate") { x.lineWidth = 1; x.strokeRect(9, 9, w - 18, h - 18); x.fillStyle = th.accent; x.fillRect(4, 4, 10, 10); x.fillRect(w - 14, 4, 10, 10); x.fillRect(4, h - 14, 10, 10); x.fillRect(w - 14, h - 14, 10, 10); }
        if (f.id === "ribbon") { x.fillStyle = th.ink; x.fillRect(4, 4, w - 8, 12); }
        if (f.id === "geometric") { x.strokeStyle = th.accent; x.lineWidth = 1.5; for (var i = 0; i < 4; i++) { x.beginPath(); x.moveTo(10 + i * 20, 4); x.lineTo(4, 10 + i * 20); x.stroke(); } }
        if (f.id === "minimal") { x.strokeStyle = th.accent; x.lineWidth = 2; x.beginPath(); x.moveTo(6, h - 8); x.lineTo(w - 6, h - 8); x.stroke(); }
        if (f.id === "elegant") { x.strokeStyle = th.accent; x.lineWidth = 1.4; x.beginPath(); x.arc(0, 0, 26, 0, Math.PI / 2); x.stroke(); x.beginPath(); x.arc(w, h, 26, Math.PI, Math.PI * 1.5); x.stroke(); }
        if (f.id === "royal") { x.strokeStyle = th.accent; x.lineWidth = 2; x.strokeRect(7, 7, w - 14, h - 14); x.fillStyle = th.ink; x.fillRect(4, 4, w - 8, 5); x.fillRect(4, h - 9, w - 8, 5); }
      });
      b.appendChild(c);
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
      var c = thumb(104, 60, function (x, w, h) {
        x.fillStyle = "#fff"; x.fillRect(0, 0, w, h);
        window.Cert.drawBadge(x, w / 2, h / 2, w - 14, h - 16, th, b0.id, "شهادة", fam, 0.5, "");
      });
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
      var c = thumb(80, 70, function (x, w, h) {
        x.fillStyle = "#fff"; x.fillRect(0, 0, w, h);
        window.Cert.drawMedallion(x, w / 2, h / 2, 56, 56, th, m.id, { l1: "شهادة", l2: "إسلام" }, fam, 0.42, "");
      });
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
      var c = thumb(80, 80, function (x, w, h) {
        x.fillStyle = "#fff"; x.fillRect(0, 0, w, h);
        window.Cert.drawSeal(x, w / 2, h / 2, 30, th, s.id, { l1: "شهادة", l2: "إسلام", l3: "معتمدة" }, fam);
      });
      b.appendChild(c);
      b.addEventListener("click", function () { state.sealStyle = s.id; save(); buildSealGrid(); renderSoon(); });
      host.appendChild(b);
    });
  }

  /* ---------- ربط عناصر التحكم ---------- */
  function toast(msg) {
    var el = $("statusNote");
    if (!el) return;
    el.textContent = msg;
    clearTimeout(toast._h);
    toast._h = setTimeout(function () { el.textContent = ""; }, 2200);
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
    loadImage(data).then(function (img) {
      images[key] = img;
      renderSoon();
    });
  }

  function exportCanvas(type, quality) {
    return new Promise(function (res) {
      canvas.toBlob(function (b) { res(b); }, type, quality);
    });
  }
  function download(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
  }
  function safeName(s) {
    return String(s || "").replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
  }
  function fileBase() {
    var n = safeName(state.name) || "certificate";
    return "islam-" + state.lang + "-" + state.gender + "-" + n;
  }
  function exportImage() {
    if (busy) return;
    busy = true;
    toast(t("downloading"));
    var type = state.format === "jpg" ? "image/jpeg" : "image/png";
    exportCanvas(type, 0.95).then(function (blob) {
      if (blob) download(blob, fileBase() + (state.format === "jpg" ? ".jpg" : ".png"));
      busy = false;
    });
  }
  function exportPdf() {
    if (busy) return;
    busy = true;
    toast(t("downloading"));
    window.PdfLite.fromCanvas(canvas, state.orientation).then(function (blob) {
      download(blob, fileBase() + ".pdf");
      busy = false;
    }).catch(function () { busy = false; });
  }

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
    bindSeg("genderSeg", "gender", function () { refreshDates(false); });
    bindSeg("orientSeg", "orientation");
    bindText("name", "name");
    bindText("teacher", "teacher");
    bindText("sigRole", "sigRole");
    bindText("hijri", "hijri", function () { state.datesCustom = true; });
    bindText("greg", "greg", function () { state.datesCustom = true; });
    bindText("qrCaption", "qrCaption");
    bindText("qrSite", "qrSite");
    bindText("issuer", "issuer");
    bindSelect("fontSel", "font");
    bindSelect("fontTitle", "fontTitle");
    bindSelect("fontBody", "fontBody");
    bindSelect("fontName", "fontName");
    bindSelect("formatSel", "format");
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

    pickFile($("logoFile"), 900, function (d) { setImage("logo", d, "logoData"); state.showLogo = true; $("showLogo").checked = true; });
    pickFile($("logoRightFile"), 900, function (d) { setImage("logoRight", d, "logoRightData"); state.showLogoRight = true; $("showLogoRight").checked = true; });
    pickFile($("logoLeftFile"), 900, function (d) { setImage("logoLeft", d, "logoLeftData"); state.showLogoLeft = true; $("showLogoLeft").checked = true; });
    pickFile($("badgeFile"), 1200, function (d) { setImage("badge", d, "badgeData"); });
    pickFile($("medallionFile"), 900, function (d) { setImage("medallion", d, "medallionData"); });
    pickFile($("sealFile"), 900, function (d) { setImage("seal", d, "sealData"); });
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

    var today = $("btnToday");
    if (today) today.addEventListener("click", function () { refreshDates(true); save(); renderSoon(); });

    var btnImg = $("btnImg");
    if (btnImg) btnImg.addEventListener("click", exportImage);
    var btnPdf = $("btnPdf");
    if (btnPdf) btnPdf.addEventListener("click", exportPdf);
    var btnReset = $("btnReset");
    if (btnReset) btnReset.addEventListener("click", function () {
      if (!confirm(t("resetAsk"))) return;
      var lang = state.lang;
      state = Object.assign({}, DEFAULTS, { lang: lang });
      images = { logo: null, logoRight: null, logoLeft: null, badge: null, medallion: null, seal: null, sig: null, qr: images.qr };
      save(); location.reload();
    });
  }

  /* ---------- البداية ---------- */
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
        if (!state.datesCustom) refreshDates(true);
        save();
        closePicker();
        applyLang();
        if ($("hijri")) $("hijri").value = state.hijri;
        if ($("greg")) $("greg").value = state.greg;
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

  function init() {
    load();
    try {
      var params = new URLSearchParams(location.search);
      if (params.get("lang") && I.CERT[params.get("lang")]) state.lang = params.get("lang");
      if (params.get("gender") === "f" || params.get("gender") === "m") state.gender = params.get("gender");
      if (params.get("name")) state.name = params.get("name");
      if (params.get("teacher")) state.teacher = params.get("teacher");
      if (params.get("shot") === "1") document.body.classList.add("shot");
      if (params.get("portrait") === "1") state.orientation = "portrait";
    } catch (e) { }

    refreshDates(false);
    buildLangPicker();
    buildThemeGrid();
    buildFrameGrid();
    buildBadgeGrid();
    buildMedallionGrid();
    buildSealGrid();
    initBindings();
    applyLang();
    if ($("hijri")) $("hijri").value = state.hijri;
    if ($("greg")) $("greg").value = state.greg;
    if ($("name")) $("name").value = state.name;
    if ($("teacher")) $("teacher").value = state.teacher;

    var jobs = [
      loadImage(state.logoData).then(function (i) { images.logo = i; }),
      loadImage(state.logoRightData).then(function (i) { images.logoRight = i; }),
      loadImage(state.logoLeftData).then(function (i) { images.logoLeft = i; }),
      loadImage(state.badgeData).then(function (i) { images.badge = i; }),
      loadImage(state.medallionData).then(function (i) { images.medallion = i; }),
      loadImage(state.sealData).then(function (i) { images.seal = i; }),
      loadImage(state.sigData).then(function (i) { images.sig = i; }),
      loadImage("assets/qr-byenah.png").then(function (i) { images.qr = i; })
    ];
    Promise.all(jobs).then(function () {
      renderPreview();
      setTimeout(renderPreview, 300);
      document.documentElement.classList.remove("booting");
    });

    /* تثبيت التطبيق */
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
    if (/[?&]picker=1/.test(location.search)) setTimeout(openPicker, 700);
    if ("serviceWorker" in navigator && location.protocol !== "file:") {
      navigator.serviceWorker.register("sw.js").catch(function () { });
    }
  }

  /* فحص ذاتي: ?selftest=1 يجرّب كل لغة وصيغة والتصدير والحفظ ويكتب النتيجة في data-selftest */
  function selfTest() {
    var out = [];
    var langs = I.LANGS.map(function (l) { return l.code; });
    var saved = { lang: state.lang, gender: state.gender, name: state.name, teacher: state.teacher };
    var frames = window.Cert.FRAMES.map(function (f) { return f.id; });
    var savedFrame = state.frame;
    langs.forEach(function (lg) {
      ["m", "f"].forEach(function (g) {
        state.lang = lg; state.gender = g; state.name = "Ahmad Ali"; state.teacher = "Abdullah Ahmad";
        refreshDates(true);
        var worst = null;
        frames.forEach(function (fr) {
          state.frame = fr;
          var r2 = window.Cert.render(canvas, buildOptions());
          if (r2.warnings.length && !worst) worst = fr + ":" + r2.warnings.join("+");
        });
        state.frame = savedFrame;
        var res = window.Cert.render(canvas, buildOptions());
        out.push(lg + "-" + g + ":" + (worst ? "WARN " + worst : "ok") + "@" + res.scale.toFixed(2));
      });
    });
    state.lang = saved.lang; state.gender = saved.gender; state.name = saved.name; state.teacher = saved.teacher;
    refreshDates(false);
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

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
