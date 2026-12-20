/* التواريخ: تحويل هجري (أم القرى) ↔ ميلادي، وتنسيق التاريخ بلغة الشهادة */
(function () {
  var HIJRI_MONTHS_AR = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
  var DAY = 86400000;

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function todayISO() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function isoOf(d) { return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  function dateOfISO(iso) {
    var p = String(iso || '').split('-');
    var y = +p[0], m = +p[1], d = +p[2];
    if (!y || !m || !d) return null;
    return new Date(Date.UTC(y, m - 1, d, 12));
  }

  var hCache = {};
  function hFmt() {
    if (hCache.f !== undefined) return hCache.f;
    var f = null;
    try { f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' }); } catch (e) { f = null; }
    if (!f) { try { f = new Intl.DateTimeFormat('en-u-ca-islamic', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' }); } catch (e2) { f = null; } }
    hCache.f = f;
    return f;
  }

  /* تاريخ ميلادي (ISO) ← أجزاء هجرية */
  function gregToHijri(iso) {
    var d = dateOfISO(iso);
    if (!d) return null;
    var f = hFmt();
    if (!f) return tabularFromGreg(d);
    var o = {};
    f.formatToParts(d).forEach(function (p) { if (p.type !== 'literal') o[p.type] = p.value; });
    var y = parseInt(o.year, 10), m = parseInt(o.month, 10), dd = parseInt(o.day, 10);
    if (!y || !m || !dd) return tabularFromGreg(d);
    return { y: y, m: m, d: dd };
  }

  /* هجري ← ميلادي (ISO): تقدير ثم بحث دقيق حوله بالتقويم نفسه */
  function hijriToGreg(y, m, d) {
    y = +y; m = +m; d = +d;
    if (!y || !m || !d) return null;
    var anchor = Date.UTC(2025, 5, 26, 12); /* 1 محرم 1447 تقديرًا — البحث يصحّح أي فرق */
    var est = anchor + Math.round(((y - 1447) * 354.367 + (m - 1) * 29.5306 + (d - 1)) * DAY);
    var base = new Date(est);
    for (var k = -80; k <= 80; k++) {
      var cand = new Date(base.getTime() + k * DAY);
      var h = gregToHijri(isoOf(cand));
      if (h && h.y === y && h.m === m && h.d === d) return isoOf(cand);
    }
    return null;
  }

  /* حساب احتياطي (تقويم جدولي) لو المتصفح ما دعمش تقويم أم القرى */
  function tabularFromGreg(d) {
    var jd = Math.floor((d.getTime() / DAY) + 2440587.5) + 0.5;
    var l0 = jd - 1948440 + 10632;
    var n = Math.floor((l0 - 1) / 10631);
    var l = l0 - 10631 * n + 354;
    var j = Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) + Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
    var l2 = l - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
    var m = Math.floor((24 * l2) / 709);
    var dd = l2 - Math.floor((709 * m) / 24);
    var y = 30 * n + j - 30;
    return { y: y, m: m, d: dd };
  }

  function locFor(lang, cal) {
    var base = lang === 'ar' ? 'ar' : lang;
    return base + '-u-ca-' + cal;
  }
  function makeFmt(lang, cal, opts) {
    var locs = [locFor(lang, cal), locFor('en', cal)];
    for (var i = 0; i < locs.length; i++) {
      try { return new Intl.DateTimeFormat(locs[i], opts); } catch (e) { }
    }
    return null;
  }
  var fmtCache = {};
  function fmtWith(lang, cal, iso) {
    var d = dateOfISO(iso);
    if (!d) return '';
    var key = lang + '|' + cal;
    if (!fmtCache[key]) fmtCache[key] = makeFmt(lang, cal, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    var f = fmtCache[key];
    if (!f) return iso;
    try { return f.format(d); } catch (e) { return iso; }
  }
  function fmtHijri(iso, lang) { return fmtWith(lang || 'ar', 'islamic-umalqura', iso); }
  function fmtGreg(iso, lang) {
    var d = dateOfISO(iso);
    if (!d) return '';
    var key = (lang || 'ar') + '|greg';
    if (!fmtCache[key]) {
      var locs = [lang === 'ar' ? 'ar-EG' : (lang || 'ar'), 'en'];
      fmtCache[key] = null;
      for (var i = 0; i < locs.length; i++) {
        try { fmtCache[key] = new Intl.DateTimeFormat(locs[i], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); break; } catch (e) { }
      }
    }
    var f = fmtCache[key];
    if (!f) return iso;
    try { return f.format(d); } catch (e) { return iso; }
  }

  /* عدد أيام الشهر الهجري حسب تقويم أم القرى */
  function hijriMonthLength(y, m) {
    var first = hijriToGreg(y, m, 1);
    if (!first) return 30;
    var nm = m === 12 ? { y: y + 1, m: 1 } : { y: y, m: m + 1 };
    var next = hijriToGreg(nm.y, nm.m, 1);
    if (!next) return 30;
    return Math.round((dateOfISO(next) - dateOfISO(first)) / DAY);
  }

  window.CertDates = {
    HIJRI_MONTHS_AR: HIJRI_MONTHS_AR,
    todayISO: todayISO,
    isoOf: isoOf,
    dateOfISO: dateOfISO,
    gregToHijri: gregToHijri,
    hijriToGreg: hijriToGreg,
    hijriMonthLength: hijriMonthLength,
    fmtHijri: fmtHijri,
    fmtGreg: fmtGreg
  };
})();
