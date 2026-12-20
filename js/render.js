/* محرّك رسم الشهادة — Canvas خالص، أوفلاين بالكامل، بتخطيط محسوب فمافيش تداخل */
(function () {
  var SIZES = { landscape: { w: 1754, h: 1240 }, portrait: { w: 1240, h: 1754 } };

  var THEMES = [
    { id: 'royal',    name: 'أزرق ملكي', ink: '#123a78', ink2: '#0b2350', accent: '#c9a25c', accent2: '#e6c988', soft: '#f4f8fd', paper: '#ffffff' },
    { id: 'navy',     name: 'كحلي ذهبي', ink: '#0b2f52', ink2: '#08203a', accent: '#c9a25c', accent2: '#e9d3a3', soft: '#f2f6fb', paper: '#ffffff' },
    { id: 'emerald',  name: 'أخضر زمردي', ink: '#0f5132', ink2: '#083d25', accent: '#c9a25c', accent2: '#e6c988', soft: '#f3f9f5', paper: '#ffffff' },
    { id: 'burgundy', name: 'عنابي', ink: '#6b1f2a', ink2: '#4d131c', accent: '#c9a25c', accent2: '#e8cfa6', soft: '#fbf5f5', paper: '#ffffff' },
    { id: 'teal',     name: 'أزرق مخضر', ink: '#0f5f6b', ink2: '#0a454e', accent: '#c9a25c', accent2: '#e6c988', soft: '#f2f9fa', paper: '#ffffff' },
    { id: 'plum',     name: 'بنفسجي', ink: '#4a1f5e', ink2: '#351345', accent: '#d0aa66', accent2: '#ecd7ae', soft: '#f8f4fb', paper: '#ffffff' },
    { id: 'charcoal', name: 'فحمي فضي', ink: '#23272b', ink2: '#111417', accent: '#b8b8b8', accent2: '#e2e2e2', soft: '#f5f6f7', paper: '#ffffff' },
    { id: 'brown',    name: 'بني ذهبي', ink: '#5a3a22', ink2: '#402814', accent: '#c9a25c', accent2: '#e6c988', soft: '#faf6f1', paper: '#ffffff' },
    { id: 'indigo',   name: 'نيلي', ink: '#2a2a72', ink2: '#1c1c52', accent: '#c9a25c', accent2: '#e6c988', soft: '#f4f4fb', paper: '#ffffff' },
    { id: 'rose',     name: 'وردي ذهبي', ink: '#8a2b4a', ink2: '#6a1f38', accent: '#d9b06a', accent2: '#f0d9ae', soft: '#fdf5f7', paper: '#ffffff' }
  ];

  var FRAMES = [
    { id: 'classic',  name: 'كلاسيك' },
    { id: 'double',   name: 'خطّين' },
    { id: 'ornate',   name: 'مزخرف' },
    { id: 'ribbon',   name: 'شريط علوي' },
    { id: 'geometric', name: 'هندسي' },
    { id: 'minimal',  name: 'بسيط' },
    { id: 'elegant',  name: 'أقواس' },
    { id: 'royal',    name: 'ملكي' },
    { id: 'corners',  name: 'زوايا مزخرفة' },
    { id: 'arch',     name: 'محراب' },
    { id: 'lattice',  name: 'مشربية' },
    { id: 'triple',   name: 'ثلاثة خطوط' },
    { id: 'guilloche', name: 'جدائل' },
    { id: 'crescent', name: 'أهلّة' },
    { id: 'starband', name: 'نجوم' },
    { id: 'gold',     name: 'ذهبي عريض' },
    { id: 'scallop',  name: 'مموّج' },
    { id: 'vine',     name: 'أوراق' },
    { id: 'silk',     name: 'حريري' },
    { id: 'crest',    name: 'تاج' },
    { id: 'medallion', name: 'ميداليات' },
    { id: 'dotted',   name: 'منقّط' },
    { id: 'braid',    name: 'ضفيرة' }
  ];

  var FONT_FAMILIES = {
    cairo: { body: "'Cairo', sans-serif", title: "'Cairo', sans-serif", weight: 700 },
    amiri: { body: "'Amiri', serif", title: "'Amiri', serif", weight: 700 },
    reem:  { body: "'Cairo', sans-serif", title: "'Reem Kufi', sans-serif", weight: 600 },
    naskh: { body: "'Noto Naskh Arabic', serif", title: "'Amiri', serif", weight: 700 },
    almarai: { body: "'Almarai', sans-serif", title: "'Almarai', sans-serif", weight: 700 },
    tajawal: { body: "'Tajawal', sans-serif", title: "'Tajawal', sans-serif", weight: 700 },
    messiri: { body: "'El Messiri', sans-serif", title: "'El Messiri', sans-serif", weight: 600 },
    ruqaa: { body: "'Aref Ruqaa', serif", title: "'Aref Ruqaa', serif", weight: 700 },
    rakkas: { body: "'Rakkas', serif", title: "'Rakkas', serif", weight: 400 },
    latin: { body: "'Inter', system-ui, sans-serif", title: "'Playfair Display', Georgia, serif", weight: 700 }
  };

  var SEAL_LABELS = {
    ar: { l1: 'شهادة', l2: 'إشهار الإسلام', l3: 'معتمدة' },
    en: { l1: 'CERTIFICATE', l2: 'OF ISLAM', l3: 'APPROVED' },
    es: { l1: 'CERTIFICADO', l2: 'DEL ISLAM', l3: 'APROBADO' },
    sw: { l1: 'CHETI', l2: 'CHA UISLAMU', l3: 'IMETHIBITISHWA' },
    fr: { l1: 'CERTIFICAT', l2: "DE L'ISLAM", l3: 'APPROUVÉ' },
    pt: { l1: 'CERTIFICADO', l2: 'DO ISLÃ', l3: 'APROVADO' },
    fil: { l1: 'SERTIPIKO', l2: 'NG ISLAM', l3: 'APRUBADO' }
  };

  function badgeX(cx, contentW, align) {
    if (align === 'right') return cx + contentW * 0.24;
    if (align === 'left') return cx - contentW * 0.24;
    return cx;
  }

  function themeOf(id) {
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i];
    return THEMES[0];
  }

  function wrap(ctx, text, maxW) {
    text = String(text || '').replace(/\s+/g, ' ').trim();
    if (!text) return [];
    var words = text.split(' ');
    var lines = [], cur = '';
    for (var i = 0; i < words.length; i++) {
      var t = cur ? cur + ' ' + words[i] : words[i];
      if (ctx.measureText(t).width <= maxW || !cur) cur = t;
      else { lines.push(cur); cur = words[i]; }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function subst(text, o) {
    return String(text || '')
      .replace(/\{name\}/g, o.student || '')
      .replace(/\{teacher\}/g, o.teacher || '');
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* ---------- خلفية وزخرفة ---------- */
  function drawBackground(ctx, W, H, t, showPattern) {
    ctx.fillStyle = t.paper;
    ctx.fillRect(0, 0, W, H);
    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, hexA(t.soft, 1));
    g.addColorStop(0.5, '#ffffff');
    g.addColorStop(1, hexA(t.soft, 1));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    if (showPattern) {
      ctx.save();
      ctx.globalAlpha = 0.055;
      ctx.strokeStyle = t.ink;
      ctx.lineWidth = 1.6;
      var step = 92;
      for (var y = step / 2; y < H; y += step) {
        for (var x = step / 2; x < W; x += step) {
          star(ctx, x, y, 26, 12, 8);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }

  function star(ctx, cx, cy, r1, r2, points) {
    ctx.beginPath();
    for (var i = 0; i < points * 2; i++) {
      var r = i % 2 ? r2 : r1;
      var a = (Math.PI / points) * i - Math.PI / 2;
      var px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function hexA(hex, a) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  /* ---------- الإطار ---------- */
  function drawFrame(ctx, W, H, t, id) {
    var m = Math.round(Math.min(W, H) * 0.045);
    var inset = m;
    var cx = W / 2;
    /* المساحات الآمنة للزخرفة: ما بين الإطار ومنطقة النص، بلا أي تداخل */
    var padX0 = Math.round(W * 0.078);
    var sBand = Math.max(14, Math.min(padX0 - inset - 8, Math.round(W * 0.05)));
    var vBand = Math.max(16, Math.round(H * 0.048) - 12);
    ctx.save();
    ctx.strokeStyle = t.ink;
    ctx.fillStyle = t.ink;

    if (id === 'minimal') {
      ctx.strokeStyle = hexA(t.accent, 0.9);
      ctx.lineWidth = 3;
      ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
    } else if (id === 'double') {
      ctx.strokeStyle = t.accent;
      ctx.lineWidth = 4;
      ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
      ctx.lineWidth = 2;
      ctx.strokeRect(inset + 14, inset + 14, W - (inset + 14) * 2, H - (inset + 14) * 2);
    } else if (id === 'ornate') {
      ctx.strokeStyle = t.ink; ctx.lineWidth = 8;
      ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
      ctx.strokeStyle = t.accent; ctx.lineWidth = 2.5;
      ctx.strokeRect(inset + 16, inset + 16, W - (inset + 16) * 2, H - (inset + 16) * 2);
      var L = 120;
      [[inset + 16, inset + 16, 1, 1], [W - inset - 16, inset + 16, -1, 1], [inset + 16, H - inset - 16, 1, -1], [W - inset - 16, H - inset - 16, -1, -1]].forEach(function (c) {
        ctx.beginPath();
        ctx.moveTo(c[0] + L * c[2], c[1]);
        ctx.quadraticCurveTo(c[0] + 34 * c[2], c[1] + 34 * c[3], c[0], c[1] + L * c[3]);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(c[0] + 30 * c[2], c[1] + 30 * c[3], 7, 0, Math.PI * 2);
        ctx.fillStyle = t.accent; ctx.fill();
      });
    } else if (id === 'ribbon') {
      ctx.strokeStyle = t.accent; ctx.lineWidth = 3;
      ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
      var bandH = Math.round(H * 0.055);
      var grd = ctx.createLinearGradient(0, inset, W, inset);
      grd.addColorStop(0, t.ink2); grd.addColorStop(0.5, t.ink); grd.addColorStop(1, t.ink2);
      ctx.fillStyle = grd;
      ctx.fillRect(inset, inset, W - inset * 2, bandH);
      ctx.fillStyle = t.accent;
      ctx.fillRect(inset, inset + bandH, W - inset * 2, 5);
    } else if (id === 'geometric') {
      ctx.strokeStyle = t.ink; ctx.lineWidth = 6;
      ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
      ctx.strokeStyle = hexA(t.accent, 0.85); ctx.lineWidth = 2;
      var d = 26;
      for (var x = inset + d; x < W - inset; x += d * 2) {
        diamond(ctx, x, inset + 16, 8); ctx.stroke();
        diamond(ctx, x, H - inset - 16, 8); ctx.stroke();
      }
      for (var y = inset + d; y < H - inset; y += d * 2) {
        diamond(ctx, inset + 16, y, 8); ctx.stroke();
        diamond(ctx, W - inset - 16, y, 8); ctx.stroke();
      }
    } else if (id === 'elegant') {
      ctx.strokeStyle = hexA(t.ink, 0.5); ctx.lineWidth = 1.5;
      ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
      ctx.strokeStyle = t.accent; ctx.lineWidth = 7; ctx.lineCap = 'round';
      var len = Math.min(W, H) * 0.16;
      [[inset + 10, inset + 10, 1, 1], [W - inset - 10, inset + 10, -1, 1], [inset + 10, H - inset - 10, 1, -1], [W - inset - 10, H - inset - 10, -1, -1]].forEach(function (c) {
        ctx.beginPath();
        ctx.moveTo(c[0] + len * c[2], c[1]);
        ctx.lineTo(c[0], c[1]);
        ctx.lineTo(c[0], c[1] + len * c[3]);
        ctx.stroke();
      });
      ctx.lineCap = 'butt';
    } else if (id === 'royal') {
      ctx.strokeStyle = t.ink; ctx.lineWidth = 14;
      ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
      ctx.strokeStyle = t.accent; ctx.lineWidth = 3;
      ctx.strokeRect(inset + 22, inset + 22, W - (inset + 22) * 2, H - (inset + 22) * 2);
      [[inset + 22, inset + 22], [W - inset - 22, inset + 22], [inset + 22, H - inset - 22], [W - inset - 22, H - inset - 22]].forEach(function (c) {
        ctx.beginPath();
        ctx.arc(c[0], c[1], 20, 0, Math.PI * 2);
        ctx.fillStyle = t.accent; ctx.fill();
        ctx.beginPath();
        ctx.arc(c[0], c[1], 11, 0, Math.PI * 2);
        ctx.fillStyle = t.paper; ctx.fill();
      });
    } else if (id === 'corners') {
      var cn = Math.min(Math.min(W, H) * 0.05, sBand + 10);
      ctx.strokeStyle = t.ink; ctx.lineWidth = Math.max(3, Math.min(W, H) * 0.0055);
      ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
      var cn2 = inset + Math.max(8, cn * 0.3);
      ctx.strokeStyle = t.accent; ctx.lineWidth = Math.max(1, Math.min(W, H) * 0.0018);
      ctx.strokeRect(cn2, cn2, W - cn2 * 2, H - cn2 * 2);
      [[cn2, cn2, 1, 1], [W - cn2, cn2, -1, 1], [cn2, H - cn2, 1, -1], [W - cn2, H - cn2, -1, -1]].forEach(function (c) {
        ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(c[2], c[3]);
        ctx.strokeStyle = t.accent; ctx.lineWidth = Math.max(1.2, Math.min(W, H) * 0.0022);
        ctx.beginPath(); ctx.moveTo(0, cn); ctx.quadraticCurveTo(0, 0, cn, 0); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cn * 0.32, cn * 0.9); ctx.quadraticCurveTo(cn * 0.32, cn * 0.32, cn * 0.9, cn * 0.32); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cn * 0.58, cn * 0.1); ctx.quadraticCurveTo(cn * 0.88, cn * 0.3, cn * 0.58, cn * 0.56); ctx.stroke();
        ctx.fillStyle = t.accent;
        ctx.beginPath(); ctx.arc(cn * 0.34, cn * 0.34, Math.max(1.6, Math.min(W, H) * 0.0055), 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
    } else if (id === 'arch') {
      var aw = Math.min(W * 0.32, 400), ah = Math.min(vBand, Math.min(W, H) * 0.045);
      ctx.strokeStyle = t.ink; ctx.lineWidth = Math.max(3, Math.min(W, H) * 0.005);
      ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
      ctx.strokeStyle = t.accent; ctx.lineWidth = Math.max(1.2, Math.min(W, H) * 0.0022);
      ctx.beginPath();
      ctx.moveTo(cx - aw / 2, inset + ah);
      ctx.lineTo(cx - aw / 2, inset + ah * 0.5);
      ctx.quadraticCurveTo(cx - aw / 2, inset + 4, cx, inset + 4);
      ctx.quadraticCurveTo(cx + aw / 2, inset + 4, cx + aw / 2, inset + ah * 0.5);
      ctx.lineTo(cx + aw / 2, inset + ah);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - aw / 2, H - inset - ah * 0.55);
      ctx.quadraticCurveTo(cx, H - inset - ah * 1.4, cx + aw / 2, H - inset - ah * 0.55);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(inset + sBand * 0.55, inset + ah);
      ctx.lineTo(inset + sBand * 0.55, H - inset - ah * 0.55);
      ctx.moveTo(W - inset - sBand * 0.55, inset + ah);
      ctx.lineTo(W - inset - sBand * 0.55, H - inset - ah * 0.55);
      ctx.strokeStyle = hexA(t.accent, 0.65);
      ctx.stroke();
    } else if (id === 'lattice') {
      ctx.strokeStyle = t.ink; ctx.lineWidth = Math.max(4, Math.min(W, H) * 0.006);
      ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
      ctx.strokeStyle = hexA(t.accent, 0.9); ctx.lineWidth = Math.max(1.2, Math.min(W, H) * 0.0018);
      var ls = Math.min(vBand * 0.34, Math.min(W, H) * 0.018);
      var ly = inset + vBand * 0.5;
      for (var lx = inset + ls * 3; lx < W - inset - ls * 2; lx += ls * 2.6) {
        star8(ctx, lx, ly, ls); ctx.stroke();
        star8(ctx, lx, H - inset - vBand * 0.5, ls); ctx.stroke();
      }
      var lx2 = inset + sBand * 0.5;
      for (var ly2 = inset + ls * 3; ly2 < H - inset - ls * 2; ly2 += ls * 2.6) {
        star8(ctx, lx2, ly2, ls); ctx.stroke();
        star8(ctx, W - inset - sBand * 0.5, ly2, ls); ctx.stroke();
      }
    } else if (id === 'triple') {
      ctx.strokeStyle = t.ink; ctx.lineWidth = Math.max(5, Math.min(W, H) * 0.008);
      ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
      ctx.strokeStyle = t.accent; ctx.lineWidth = Math.max(1.6, Math.min(W, H) * 0.0026);
      ctx.strokeRect(inset + 12, inset + 12, W - (inset + 12) * 2, H - (inset + 12) * 2);
      ctx.strokeStyle = hexA(t.ink, 0.5); ctx.lineWidth = Math.max(1, Math.min(W, H) * 0.0014);
      ctx.strokeRect(inset + 22, inset + 22, W - (inset + 22) * 2, H - (inset + 22) * 2);
      ctx.fillStyle = t.accent;
      [[inset + 12, inset + 12], [W - inset - 12, inset + 12], [inset + 12, H - inset - 12], [W - inset - 12, H - inset - 12]].forEach(function (p) {
        diamond(ctx, p[0], p[1], Math.max(5, Math.min(W, H) * 0.009)); ctx.fill();
      });
    } else if (id === 'guilloche') {
      ctx.strokeStyle = t.ink; ctx.lineWidth = Math.max(2.4, Math.min(W, H) * 0.0035);
      ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
      ctx.strokeStyle = t.accent; ctx.lineWidth = Math.max(1.1, Math.min(W, H) * 0.0018);
      var gAmp = Math.min(vBand * 0.22, 9), gStep = Math.max(6, Math.min(W, H) * 0.008);
      [inset + vBand * 0.36, inset + vBand * 0.62].forEach(function (gy, gi) {
        ctx.beginPath();
        for (var gx = inset + 6; gx <= W - inset - 6; gx += gStep) {
          var gyy = gy + Math.sin((gx / (gStep * 2.4)) + gi * Math.PI) * gAmp;
          if (gx === inset + 6) ctx.moveTo(gx, gyy); else ctx.lineTo(gx, gyy);
        }
        ctx.stroke();
      });
      [H - inset - vBand * 0.36, H - inset - vBand * 0.62].forEach(function (gy, gi) {
        ctx.beginPath();
        for (var gx2 = inset + 6; gx2 <= W - inset - 6; gx2 += gStep) {
          var gyy2 = gy + Math.sin((gx2 / (gStep * 2.4)) + gi * Math.PI) * gAmp;
          if (gx2 === inset + 6) ctx.moveTo(gx2, gyy2); else ctx.lineTo(gx2, gyy2);
        }
        ctx.stroke();
      });
    } else if (id === 'crescent') {
      ctx.strokeStyle = t.ink; ctx.lineWidth = Math.max(3, Math.min(W, H) * 0.005);
      ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
      ctx.strokeStyle = hexA(t.accent, 0.75); ctx.lineWidth = Math.max(1, Math.min(W, H) * 0.0016);
      ctx.strokeRect(inset + 10, inset + 10, W - (inset + 10) * 2, H - (inset + 10) * 2);
      var cr = Math.min(sBand * 0.5, Math.min(W, H) * 0.03);
      [[inset + cr * 1.6, inset + cr * 1.6, 1, 1], [W - inset - cr * 1.6, inset + cr * 1.6, -1, 1], [inset + cr * 1.6, H - inset - cr * 1.6, 1, -1], [W - inset - cr * 1.6, H - inset - cr * 1.6, -1, -1]].forEach(function (c) {
        ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(c[2], c[3]);
        ctx.fillStyle = t.accent;
        ctx.beginPath();
        ctx.arc(0, 0, cr, Math.PI * 0.25, Math.PI * 1.75, false);
        ctx.arc(cr * 0.42, 0, cr * 0.82, Math.PI * 1.7, Math.PI * 0.3, true);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      });
    } else if (id === 'starband') {
      ctx.strokeStyle = t.ink; ctx.lineWidth = Math.max(2.6, Math.min(W, H) * 0.004);
      ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
      ctx.strokeStyle = hexA(t.accent, 0.85); ctx.lineWidth = Math.max(1, Math.min(W, H) * 0.0016);
      var sbY = inset + vBand * 0.55;
      ctx.beginPath(); ctx.moveTo(inset + 8, sbY); ctx.lineTo(W - inset - 8, sbY);
      ctx.moveTo(inset + 8, H - inset - vBand * 0.55); ctx.lineTo(W - inset - 8, H - inset - vBand * 0.55);
      ctx.stroke();
      ctx.fillStyle = t.accent;
      var stR = Math.min(vBand * 0.2, 8);
      for (var sx = inset + 24; sx < W - inset - 20; sx += stR * 6) {
        star8(ctx, sx, sbY, stR); ctx.fill();
        star8(ctx, sx, H - inset - vBand * 0.55, stR); ctx.fill();
      }
    } else if (id === 'gold') {
      var gH = Math.min(vBand * 0.55, 30);
      var gGrad = ctx.createLinearGradient(0, inset, 0, inset + gH);
      gGrad.addColorStop(0, t.accent); gGrad.addColorStop(0.5, t.accent2 || t.accent); gGrad.addColorStop(1, t.accent);
      ctx.fillStyle = gGrad;
      ctx.fillRect(inset, inset, W - inset * 2, gH);
      ctx.fillRect(inset, H - inset - gH, W - inset * 2, gH);
      ctx.fillStyle = t.ink;
      ctx.fillRect(inset, inset + gH, W - inset * 2, Math.max(3, Math.min(W, H) * 0.005));
      ctx.fillRect(inset, H - inset - gH - Math.max(3, Math.min(W, H) * 0.005), W - inset * 2, Math.max(3, Math.min(W, H) * 0.005));
      ctx.fillRect(inset, inset, Math.max(3, Math.min(W, H) * 0.005), H - inset * 2);
      ctx.fillRect(W - inset - Math.max(3, Math.min(W, H) * 0.005), inset, Math.max(3, Math.min(W, H) * 0.005), H - inset * 2);
      ctx.strokeStyle = hexA(t.accent, 0.8); ctx.lineWidth = Math.max(1, Math.min(W, H) * 0.0016);
      ctx.strokeRect(inset + gH * 0.6, inset + gH * 0.6, W - (inset + gH * 0.6) * 2, H - (inset + gH * 0.6) * 2);
    } else if (id === 'scallop') {
      ctx.strokeStyle = t.ink; ctx.lineWidth = Math.max(2.4, Math.min(W, H) * 0.0038);
      ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
      ctx.strokeStyle = hexA(t.accent, 0.85); ctx.lineWidth = Math.max(1.2, Math.min(W, H) * 0.0018);
      var scR = Math.min(vBand * 0.3, 12);
      ctx.beginPath();
      for (var scx = inset + scR * 2; scx < W - inset - scR; scx += scR * 2) {
        ctx.moveTo(scx - scR, inset + vBand * 0.5);
        ctx.arc(scx, inset + vBand * 0.5, scR, Math.PI, 0, false);
        ctx.moveTo(scx - scR, H - inset - vBand * 0.5);
        ctx.arc(scx, H - inset - vBand * 0.5, scR, Math.PI, 0, true);
      }
      ctx.stroke();
    } else if (id === 'vine') {
      ctx.strokeStyle = t.ink; ctx.lineWidth = Math.max(3, Math.min(W, H) * 0.0048);
      ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
      ctx.strokeStyle = hexA(t.accent, 0.9); ctx.lineWidth = Math.max(1, Math.min(W, H) * 0.0015);
      var vStep = Math.max(40, W * 0.055), vY = inset + vBand * 0.55, vL = Math.min(vBand * 0.42, 16);
      for (var vx = inset + vStep * 0.6; vx < W - inset - vStep * 0.4; vx += vStep) {
        ctx.beginPath();
        ctx.moveTo(vx, vY);
        ctx.quadraticCurveTo(vx + vStep * 0.25, vY - vL, vx + vStep * 0.5, vY);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(vx + vStep * 0.25, vY - vL * 0.45, vStep * 0.09, vL * 0.55, -0.5, 0, Math.PI * 2);
        ctx.fillStyle = hexA(t.accent, 0.5); ctx.fill();
      }
      for (var vx2 = inset + vStep * 0.6; vx2 < W - inset - vStep * 0.4; vx2 += vStep) {
        ctx.beginPath();
        ctx.moveTo(vx2, H - inset - vBand * 0.55);
        ctx.quadraticCurveTo(vx2 + vStep * 0.25, H - inset - vBand * 0.55 + vL, vx2 + vStep * 0.5, H - inset - vBand * 0.55);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(vx2 + vStep * 0.25, H - inset - vBand * 0.55 + vL * 0.45, vStep * 0.09, vL * 0.55, 0.5, 0, Math.PI * 2);
        ctx.fillStyle = hexA(t.accent, 0.5); ctx.fill();
      }
    } else if (id === 'silk') {
      var sg = ctx.createLinearGradient(0, 0, 0, H);
      sg.addColorStop(0, hexA(t.ink, 0.1)); sg.addColorStop(0.22, hexA(t.ink, 0));
      sg.addColorStop(0.78, hexA(t.ink, 0)); sg.addColorStop(1, hexA(t.ink, 0.1));
      ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = hexA(t.ink, 0.35); ctx.lineWidth = Math.max(1, Math.min(W, H) * 0.0014);
      ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
      ctx.strokeStyle = t.accent; ctx.lineWidth = Math.max(1.6, Math.min(W, H) * 0.0024);
      ctx.strokeRect(inset + 16, inset + 16, W - (inset + 16) * 2, H - (inset + 16) * 2);
      ctx.fillStyle = hexA(t.accent, 0.85);
      [[inset + 16, inset + 16], [W - inset - 16, inset + 16], [inset + 16, H - inset - 16], [W - inset - 16, H - inset - 16]].forEach(function (p) {
        ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(2.4, Math.min(W, H) * 0.006), 0, Math.PI * 2); ctx.fill();
      });
    } else if (id === 'crest') {
      ctx.strokeStyle = t.ink; ctx.lineWidth = Math.max(2.6, Math.min(W, H) * 0.0042);
      ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
      ctx.strokeStyle = t.accent; ctx.lineWidth = Math.max(1.4, Math.min(W, H) * 0.0022);
      var crW = Math.min(W * 0.16, 190), crH = Math.min(vBand * 0.95, 44);
      ctx.beginPath();
      ctx.moveTo(inset + 6, inset + crH * 0.55); ctx.lineTo(cx - crW / 2, inset + crH * 0.55);
      ctx.moveTo(cx + crW / 2, inset + crH * 0.55); ctx.lineTo(W - inset - 6, inset + crH * 0.55);
      ctx.moveTo(inset + 6, H - inset - crH * 0.55); ctx.lineTo(W - inset - 6, H - inset - crH * 0.55);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - crW / 2, inset + crH * 0.55);
      ctx.quadraticCurveTo(cx, inset - crH * 0.35, cx + crW / 2, inset + crH * 0.55);
      ctx.stroke();
      ctx.fillStyle = t.accent;
      ctx.beginPath(); ctx.arc(cx, inset + crH * 0.42, Math.max(3, crH * 0.2), 0, Math.PI * 2); ctx.fill();
    } else if (id === 'medallion') {
      ctx.strokeStyle = t.ink; ctx.lineWidth = Math.max(2.2, Math.min(W, H) * 0.0034);
      ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
      ctx.strokeStyle = hexA(t.accent, 0.8); ctx.lineWidth = Math.max(1, Math.min(W, H) * 0.0016);
      ctx.strokeRect(inset + 9, inset + 9, W - (inset + 9) * 2, H - (inset + 9) * 2);
      var mdR = Math.min(sBand * 0.42, Math.min(W, H) * 0.028);
      [[inset + mdR * 1.7, inset + mdR * 1.7], [W - inset - mdR * 1.7, inset + mdR * 1.7], [inset + mdR * 1.7, H - inset - mdR * 1.7], [W - inset - mdR * 1.7, H - inset - mdR * 1.7]].forEach(function (p) {
        ctx.beginPath(); ctx.arc(p[0], p[1], mdR, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(p[0], p[1], mdR * 0.55, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = t.accent;
        ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(2, mdR * 0.18), 0, Math.PI * 2); ctx.fill();
      });
    } else if (id === 'dotted') {
      ctx.strokeStyle = t.ink; ctx.lineWidth = Math.max(6, Math.min(W, H) * 0.009);
      ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
      ctx.strokeStyle = t.accent; ctx.lineWidth = Math.max(1.6, Math.min(W, H) * 0.0024);
      ctx.setLineDash([2, Math.max(8, Math.min(W, H) * 0.012)]);
      ctx.strokeRect(inset + 16, inset + 16, W - (inset + 16) * 2, H - (inset + 16) * 2);
      ctx.setLineDash([]);
      ctx.fillStyle = t.accent;
      [[inset + 16, inset + 16], [W - inset - 16, inset + 16], [inset + 16, H - inset - 16], [W - inset - 16, H - inset - 16]].forEach(function (p) {
        ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(3, Math.min(W, H) * 0.007), 0, Math.PI * 2); ctx.fill();
      });
    } else if (id === 'braid') {
      ctx.strokeStyle = t.ink; ctx.lineWidth = Math.max(2.4, Math.min(W, H) * 0.0038);
      ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
      ctx.strokeStyle = hexA(t.accent, 0.9); ctx.lineWidth = Math.max(1.2, Math.min(W, H) * 0.0018);
      var bStep = Math.max(14, Math.min(W, H) * 0.02), bH = Math.min(vBand * 0.28, 10);
      [inset + vBand * 0.42, inset + vBand * 0.66].forEach(function (by, bi) {
        ctx.beginPath();
        for (var bx = inset + 8; bx <= W - inset - 8; bx += bStep) {
          ctx.moveTo(bx, by - bH * 0.5);
          ctx.lineTo(bx + bStep * 0.5, by + bH * 0.5);
        }
        ctx.stroke();
      });
      ctx.beginPath();
      for (var bx2 = inset + 8; bx2 <= W - inset - 8; bx2 += bStep) {
        ctx.moveTo(bx2, H - inset - vBand * 0.42 + bH * 0.5);
        ctx.lineTo(bx2 + bStep * 0.5, H - inset - vBand * 0.42 - bH * 0.5);
      }
      ctx.stroke();
    } else { /* classic */
      ctx.strokeStyle = t.ink; ctx.lineWidth = 10;
      ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
      ctx.strokeStyle = t.accent; ctx.lineWidth = 2.5;
      ctx.strokeRect(inset + 18, inset + 18, W - (inset + 18) * 2, H - (inset + 18) * 2);
    }
    ctx.restore();
  }

  function star8(ctx, x, y, r) {
    ctx.beginPath();
    for (var i = 0; i < 16; i++) {
      var a = Math.PI * i / 8 - Math.PI / 2;
      var rr = i % 2 ? r * 0.44 : r;
      var px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath();
  }

  function diamond(ctx, x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y);
    ctx.closePath();
  }

  /* ---------- الختم ---------- */
  var SEALS = [
    { id: 'tashihimg', name: 'تصحيح الفاتحة' },
    { id: 'classic', name: 'كلاسيكي' },
    { id: 'laurel', name: 'غار' },
    { id: 'rosette', name: 'نجمة' },
    { id: 'stamp', name: 'مستطيل' },
    { id: 'tashih', name: 'نص تصحيح' },
    { id: 'oval', name: 'بيضاوي' },
    { id: 'square', name: 'مربع' },
    { id: 'star', name: 'نجمة حادة' },
    { id: 'hex', name: 'سداسي' },
    { id: 'ribbon', name: 'شريطي' },
    { id: 'cog', name: 'ترس' },
    { id: 'flower', name: 'زهرة' },
    { id: 'diamond', name: 'معيّن' }
  ];

  var BADGES = [
    { id: 'ornate', name: 'مزخرف' },
    { id: 'straight', name: 'مستقيم' },
    { id: 'pointed', name: 'مدبب' },
    { id: 'oval', name: 'بيضاوي' },
    { id: 'star', name: 'نجمة' },
    { id: 'arabesque', name: 'أرابيسك' },
    { id: 'double', name: 'خط مزدوج' },
    { id: 'ribbon', name: 'شريط' },
    { id: 'arch', name: 'قوس' },
    { id: 'hex', name: 'سداسي' },
    { id: 'scallop', name: 'مموّج' },
    { id: 'corners', name: 'أقواس الزوايا' },
    { id: 'flag', name: 'لافتة' },
    { id: 'crown', name: 'تاج' },
    { id: 'lattice', name: 'مشربية' },
    { id: 'tab', name: 'بأجنحة' },
    { id: 'plaque', name: 'لوحة' },
    { id: 'star8', name: 'نجمة ثمانية' },
    { id: 'banner', name: 'راية' },
    { id: 'none', name: 'بدون إطار' }
  ];

  /* إطار العنوان: نص العنوان جوه إطار مزخرف */
  function drawBadge(ctx, cx, cy, w, h, t, style, text, fam, scale, textColor) {
    var x = cx - w / 2, y = cy - h / 2;
    var ac = t.accent, ink = t.ink;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (style === 'arch') {
      ctx.strokeStyle = ac; ctx.lineWidth = Math.max(2, 2.4 * scale);
      ctx.beginPath();
      ctx.moveTo(x, y + h * 0.75);
      ctx.lineTo(x, y + h * 0.42);
      ctx.quadraticCurveTo(x, y, x + w * 0.5, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + h * 0.42);
      ctx.lineTo(x + w, y + h * 0.75);
      ctx.quadraticCurveTo(x + w, y + h, x + w * 0.5, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h * 0.75);
      ctx.closePath(); ctx.stroke();
    } else if (style === 'hex') {
      ctx.strokeStyle = ac; ctx.lineWidth = Math.max(2, 2.4 * scale);
      var hc = h * 0.42;
      ctx.beginPath();
      ctx.moveTo(x + hc, y); ctx.lineTo(x + w - hc, y); ctx.lineTo(x + w, cy);
      ctx.lineTo(x + w - hc, y + h); ctx.lineTo(x + hc, y + h); ctx.lineTo(x, cy);
      ctx.closePath(); ctx.stroke();
      ctx.lineWidth = Math.max(1, 1.1 * scale);
      ctx.beginPath();
      ctx.moveTo(x + hc + 6 * scale, y + 6 * scale); ctx.lineTo(x + w - hc - 6 * scale, y + 6 * scale);
      ctx.lineTo(x + w - 7 * scale, cy); ctx.lineTo(x + w - hc - 6 * scale, y + h - 6 * scale);
      ctx.lineTo(x + hc + 6 * scale, y + h - 6 * scale); ctx.lineTo(x + 7 * scale, cy);
      ctx.closePath(); ctx.stroke();
    } else if (style === 'scallop') {
      ctx.strokeStyle = ac; ctx.lineWidth = Math.max(1.6, 2 * scale);
      var steps = 26;
      ctx.beginPath();
      for (var si2 = 0; si2 <= steps; si2++) {
        var tt = si2 / steps;
        var pxx = x + w * tt;
        var pyy = y + Math.sin(tt * Math.PI * 2 * 6) * 3.2 * scale;
        if (si2) ctx.lineTo(pxx, pyy); else ctx.moveTo(pxx, pyy);
      }
      for (var sj = 0; sj <= steps; sj++) {
        var t2 = sj / steps;
        ctx.lineTo(x + w + Math.sin(t2 * Math.PI * 2 * 6) * 3.2 * scale, y + h * t2);
      }
      for (var sk = steps; sk >= 0; sk--) {
        var t3 = sk / steps;
        ctx.lineTo(x + w * t3, y + h + Math.sin(t3 * Math.PI * 2 * 6) * 3.2 * scale);
      }
      for (var sl = steps; sl >= 0; sl--) {
        var t4 = sl / steps;
        ctx.lineTo(x + Math.sin(t4 * Math.PI * 2 * 6) * 3.2 * scale, y + h * t4);
      }
      ctx.closePath(); ctx.stroke();
    } else if (style === 'corners') {
      ctx.strokeStyle = ac; ctx.lineWidth = Math.max(2, 2.6 * scale);
      var cl = Math.min(w * 0.16, h * 0.5);
      [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]].forEach(function (c) {
        ctx.beginPath();
        ctx.moveTo(c[0] + cl * c[2], c[1]);
        ctx.lineTo(c[0], c[1]);
        ctx.lineTo(c[0], c[1] + cl * c[3]);
        ctx.stroke();
      });
    } else if (style === 'flag') {
      ctx.fillStyle = hexA(ac, 0.12);
      ctx.strokeStyle = ac; ctx.lineWidth = Math.max(2, 2.2 * scale);
      ctx.beginPath();
      ctx.moveTo(x, y); ctx.lineTo(x + w, y);
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x + w * 0.5, y + h * 0.82);
      ctx.lineTo(x, y + h);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (style === 'star') {
      ctx.strokeStyle = ac; ctx.lineWidth = Math.max(2, 2.4 * scale);
      ctx.beginPath();
      for (var i = 0; i < 24; i++) {
        var a = Math.PI * i / 12 - Math.PI / 2;
        var rr = i % 2 ? Math.min(w, h) * 0.44 : Math.min(w, h) * 0.52;
        var px = cx + Math.cos(a) * rr * (w / Math.min(w, h)) * 0.62;
        var py = cy + Math.sin(a) * rr;
        if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.closePath(); ctx.stroke();
    } else if (style === 'oval') {
      ctx.strokeStyle = ac; ctx.lineWidth = Math.max(2, 2.4 * scale);
      ctx.beginPath(); ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = Math.max(1, 1.2 * scale);
      ctx.beginPath(); ctx.ellipse(cx, cy, w / 2 - 9 * scale, h / 2 - 7 * scale, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (style === 'pointed') {
      ctx.strokeStyle = ac; ctx.lineWidth = Math.max(2, 2.4 * scale);
      var cut = h * 0.5;
      ctx.beginPath();
      ctx.moveTo(x + cut, y); ctx.lineTo(x + w - cut, y); ctx.lineTo(x + w, cy);
      ctx.lineTo(x + w - cut, y + h); ctx.lineTo(x + cut, y + h); ctx.lineTo(x, cy);
      ctx.closePath(); ctx.stroke();
    } else if (style === 'ribbon') {
      ctx.fillStyle = hexA(ac, 0.14);
      ctx.strokeStyle = ac; ctx.lineWidth = Math.max(2, 2.2 * scale);
      roundRect(ctx, x, y, w, h, h * 0.16); ctx.fill(); ctx.stroke();
      var fw = 14 * scale, fh = h * 0.34;
      ctx.beginPath();
      ctx.moveTo(x, y + h * 0.2); ctx.lineTo(x - fw, y + h * 0.2); ctx.lineTo(x - fw + 8 * scale, y + h * 0.2 + fh / 2); ctx.lineTo(x - fw, y + h * 0.2 + fh);
      ctx.moveTo(x + w, y + h * 0.2); ctx.lineTo(x + w + fw, y + h * 0.2); ctx.lineTo(x + w + fw - 8 * scale, y + h * 0.2 + fh / 2); ctx.lineTo(x + w + fw, y + h * 0.2 + fh);
      ctx.stroke();
    } else if (style === 'straight') {
      ctx.strokeStyle = ac; ctx.lineWidth = Math.max(2, 2.2 * scale);
      ctx.strokeRect(x, y, w, h);
      ctx.lineWidth = Math.max(1, 1.2 * scale);
      ctx.strokeRect(x + 7 * scale, y + 7 * scale, w - 14 * scale, h - 14 * scale);
    } else if (style === 'double') {
      ctx.strokeStyle = ink; ctx.lineWidth = Math.max(2, 3 * scale);
      roundRect(ctx, x, y, w, h, h * 0.1); ctx.stroke();
      ctx.strokeStyle = ac; ctx.lineWidth = Math.max(1, 1.4 * scale);
      roundRect(ctx, x + 9 * scale, y + 9 * scale, w - 18 * scale, h - 18 * scale, h * 0.08); ctx.stroke();
    } else if (style === 'arabesque') {
      ctx.strokeStyle = ac; ctx.lineWidth = Math.max(2, 2.2 * scale);
      roundRect(ctx, x, y, w, h, h * 0.14); ctx.stroke();
      ctx.fillStyle = hexA(ac, 0.9);
      [[x + 12 * scale, y + 12 * scale], [x + w - 12 * scale, y + 12 * scale], [x + 12 * scale, y + h - 12 * scale], [x + w - 12 * scale, y + h - 12 * scale]].forEach(function (p) {
        ctx.beginPath(); ctx.arc(p[0], p[1], 4.2 * scale, 0, Math.PI * 2); ctx.fill();
      });
      ctx.strokeStyle = hexA(ac, 0.55); ctx.lineWidth = Math.max(1, 1.1 * scale);
      ctx.beginPath();
      ctx.moveTo(x + 18 * scale, y + h * 0.5); ctx.quadraticCurveTo(x + 8 * scale, y + h * 0.5, x + 12 * scale, y + h * 0.5 - 10 * scale);
      ctx.moveTo(x + w - 18 * scale, y + h * 0.5); ctx.quadraticCurveTo(x + w - 8 * scale, y + h * 0.5, x + w - 12 * scale, y + h * 0.5 - 10 * scale);
      ctx.stroke();
    } else if (style === 'crown') {
      ctx.strokeStyle = ac; ctx.lineWidth = Math.max(2, 2.4 * scale);
      roundRect(ctx, x, y + h * 0.3, w, h * 0.7, h * 0.12); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + w * 0.06, y + h * 0.3);
      ctx.lineTo(x + w * 0.2, y + h * 0.06);
      ctx.lineTo(x + w * 0.36, y + h * 0.3);
      ctx.lineTo(x + w * 0.5, y + h * 0.02);
      ctx.lineTo(x + w * 0.64, y + h * 0.3);
      ctx.lineTo(x + w * 0.8, y + h * 0.06);
      ctx.lineTo(x + w * 0.94, y + h * 0.3);
      ctx.stroke();
    } else if (style === 'lattice') {
      ctx.strokeStyle = ac; ctx.lineWidth = Math.max(2, 2.2 * scale);
      ctx.strokeRect(x, y, w, h);
      ctx.lineWidth = Math.max(1, 1.1 * scale);
      var lstep = Math.min(h * 0.5, w * 0.12);
      ctx.save();
      ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
      for (var lx2 = x - w; lx2 < x + w * 2; lx2 += lstep) {
        ctx.beginPath();
        ctx.moveTo(lx2, y); ctx.lineTo(lx2 + h, y + h);
        ctx.moveTo(lx2 + h, y); ctx.lineTo(lx2, y + h);
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = ac; ctx.lineWidth = Math.max(1.4, 1.6 * scale);
      ctx.strokeRect(x + 6 * scale, y + 6 * scale, w - 12 * scale, h - 12 * scale);
    } else if (style === 'tab') {
      ctx.strokeStyle = ac; ctx.lineWidth = Math.max(2, 2.2 * scale);
      roundRect(ctx, x, y, w, h, h * 0.14); ctx.stroke();
      var tbW = Math.min(w * 0.1, h * 0.42), tbH = h * 0.44;
      ctx.beginPath();
      ctx.moveTo(x, cy - tbH / 2); ctx.lineTo(x - tbW, cy - tbH / 2); ctx.lineTo(x - tbW, cy + tbH / 2); ctx.lineTo(x, cy + tbH / 2);
      ctx.moveTo(x + w, cy - tbH / 2); ctx.lineTo(x + w + tbW, cy - tbH / 2); ctx.lineTo(x + w + tbW, cy + tbH / 2); ctx.lineTo(x + w, cy + tbH / 2);
      ctx.stroke();
      ctx.fillStyle = ac;
      ctx.beginPath(); ctx.arc(x - tbW * 0.5, cy, Math.max(1.6, 2.2 * scale), 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + w + tbW * 0.5, cy, Math.max(1.6, 2.2 * scale), 0, Math.PI * 2); ctx.fill();
    } else if (style === 'plaque') {
      var bev = Math.min(h * 0.3, w * 0.04);
      ctx.strokeStyle = ac; ctx.lineWidth = Math.max(2, 2.4 * scale);
      ctx.beginPath();
      ctx.moveTo(x + bev, y); ctx.lineTo(x + w - bev, y); ctx.lineTo(x + w, y + bev);
      ctx.lineTo(x + w, y + h - bev); ctx.lineTo(x + w - bev, y + h); ctx.lineTo(x + bev, y + h);
      ctx.lineTo(x, y + h - bev); ctx.lineTo(x, y + bev); ctx.closePath(); ctx.stroke();
      ctx.lineWidth = Math.max(1, 1.1 * scale);
      ctx.beginPath();
      ctx.moveTo(x + bev * 1.7, y + 7 * scale); ctx.lineTo(x + w - bev * 1.7, y + 7 * scale);
      ctx.moveTo(x + bev * 1.7, y + h - 7 * scale); ctx.lineTo(x + w - bev * 1.7, y + h - 7 * scale);
      ctx.stroke();
    } else if (style === 'star8') {
      var sr = Math.min(w / 2, h / 1.7);
      ctx.strokeStyle = ac; ctx.lineWidth = Math.max(2, 2.2 * scale);
      ctx.beginPath();
      for (var si8 = 0; si8 < 16; si8++) {
        var a8 = Math.PI * si8 / 8 - Math.PI / 2;
        var rr8 = si8 % 2 ? sr * 0.74 : sr;
        var px8 = cx + Math.cos(a8) * rr8 * 1.45, py8 = cy + Math.sin(a8) * rr8;
        if (si8) ctx.lineTo(px8, py8); else ctx.moveTo(px8, py8);
      }
      ctx.closePath(); ctx.stroke();
      ctx.lineWidth = Math.max(1, 1.1 * scale);
      ctx.beginPath();
      for (var si9 = 0; si9 < 16; si9++) {
        var a9 = Math.PI * si9 / 8 - Math.PI / 2;
        var rr9 = si9 % 2 ? sr * 0.6 : sr * 0.82;
        var px9 = cx + Math.cos(a9) * rr9 * 1.45, py9 = cy + Math.sin(a9) * rr9;
        if (si9) ctx.lineTo(px9, py9); else ctx.moveTo(px9, py9);
      }
      ctx.closePath(); ctx.stroke();
    } else if (style === 'banner') {
      ctx.fillStyle = hexA(ac, 0.1);
      ctx.strokeStyle = ac; ctx.lineWidth = Math.max(2, 2.2 * scale);
      ctx.beginPath();
      ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.lineWidth = Math.max(1, 1.2 * scale);
      ctx.beginPath();
      ctx.moveTo(x + 7 * scale, y + 7 * scale); ctx.lineTo(x + w - 7 * scale, y + 7 * scale);
      ctx.moveTo(x + 7 * scale, y + h - 7 * scale); ctx.lineTo(x + w - 7 * scale, y + h - 7 * scale);
      ctx.stroke();
      var fw2 = Math.min(w * 0.06, 18 * scale);
      ctx.fillStyle = ac;
      ctx.beginPath();
      ctx.moveTo(x - fw2, y); ctx.lineTo(x, y); ctx.lineTo(x, y + h); ctx.lineTo(x - fw2, y + h);
      ctx.lineTo(x - fw2 * 0.45, cy); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + w + fw2, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w + fw2, y + h);
      ctx.lineTo(x + w + fw2 * 0.45, cy); ctx.closePath(); ctx.fill();
    } else if (style === 'ornate') {
      ctx.strokeStyle = ac; ctx.lineWidth = Math.max(2, 2.6 * scale);
      roundRect(ctx, x, y, w, h, h * 0.5); ctx.stroke();
      ctx.lineWidth = Math.max(1, 1.3 * scale);
      roundRect(ctx, x + 8 * scale, y + 8 * scale, w - 16 * scale, h - 16 * scale, (h - 16 * scale) * 0.5); ctx.stroke();
      ctx.fillStyle = ac;
      [[x + 4 * scale, cy], [x + w - 4 * scale, cy]].forEach(function (p) {
        ctx.beginPath(); ctx.arc(p[0], p[1], 4.5 * scale, 0, Math.PI * 2); ctx.fill();
      });
      ctx.beginPath();
      ctx.moveTo(cx - 34 * scale, cy); ctx.lineTo(cx - 12 * scale, cy);
      ctx.moveTo(cx + 12 * scale, cy); ctx.lineTo(cx + 34 * scale, cy);
      ctx.strokeStyle = hexA(ac, 0.7); ctx.lineWidth = Math.max(1, 1.1 * scale); ctx.stroke();
    }

    /* النص جوه الإطار */
    if (text) {
      var maxW = w * (style === 'none' ? 1.02 : 0.78);
      var size = h * 0.46;
      ctx.font = (fam.weight || 700) + ' ' + Math.round(size) + 'px ' + fam.title;
      var g2 = 0;
      while (ctx.measureText(text).width > maxW && size > h * 0.16 && g2++ < 80) {
        size -= 1.4 * scale;
        ctx.font = (fam.weight || 700) + ' ' + Math.round(size) + 'px ' + fam.title;
      }
      ctx.fillStyle = textColor || ink;
      ctx.fillText(text, cx, cy + size * 0.04);
    }
    ctx.restore();
  }


  /* ---------- الشارة العلوية (المربع اللي فيه «شهادة / تقدير») ---------- */
  var MEDALLIONS = [
    { id: 'square', name: 'مربع' },
    { id: 'ornate', name: 'مربع مزخرف' },
    { id: 'round', name: 'دائري' },
    { id: 'double', name: 'حلقتين' },
    { id: 'shield', name: 'درع' },
    { id: 'hex', name: 'سداسي' },
    { id: 'octagon', name: 'ثماني' },
    { id: 'arch', name: 'قوس' },
    { id: 'diamond', name: 'معيّن' },
    { id: 'star', name: 'نجمة' },
    { id: 'scallop', name: 'مموّج' },
    { id: 'laurel', name: 'غار' },
    { id: 'ribbon', name: 'شريط' },
    { id: 'crown', name: 'تاج' }
  ];

  var MEDALLION_LABELS = {
    ar: { l1: 'شهادة', l2: 'إشهار الإسلام' },
    en: { l1: 'CERTIFICATE', l2: 'OF ISLAM' },
    es: { l1: 'CERTIFICADO', l2: 'DEL ISLAM' },
    sw: { l1: 'CHETI', l2: 'CHA UISLAMU' },
    fr: { l1: 'CERTIFICAT', l2: "DE L'ISLAM" },
    pt: { l1: 'CERTIFICADO', l2: 'DO ISLÃ' },
    fil: { l1: 'SERTIPIKO', l2: 'NG ISLAM' }
  };

  function medalStar(ctx, x, y, r, color) {
    ctx.beginPath();
    star(ctx, x, y, r, r * 0.44, 5);
    ctx.fillStyle = color;
    ctx.fill();
  }

  /* الشارة: نفس المربع المزخرف اللي كان في التصميم القديم، وباقي الأشكال اختيارية */
  function drawMedallion(ctx, cx, cy, w, h, t, style, labels, fam, scale, color) {
    style = style || 'square';
    labels = labels || MEDALLION_LABELS.ar;
    var ac = color || t.accent, ink = t.ink;
    var famBody = (fam && fam.body) ? fam.body : "'Cairo', sans-serif";
    var lw = Math.max(1.4, 1.9 * scale);
    var x = cx - w / 2, y = cy - h / 2;
    var pad = Math.max(5, 7 * scale);
    var r = Math.min(w, h) * 0.12;

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = ac;
    ctx.fillStyle = ac;

    if (style === 'square' || style === 'ornate' || style === 'crown') {
      roundRect(ctx, x, y, w, h, r);
      ctx.lineWidth = lw; ctx.stroke();
      roundRect(ctx, x + pad, y + pad, w - pad * 2, h - pad * 2, Math.max(3, r - pad * 0.5));
      ctx.lineWidth = Math.max(1, lw * 0.62); ctx.stroke();
      /* زوايا صغيرة زي الأصل */
      var cr = Math.min(w, h) * 0.10, off = pad + Math.max(4, 6 * scale);
      [[x + off, y + off, 1, 1], [x + w - off, y + off, -1, 1], [x + off, y + h - off, 1, -1], [x + w - off, y + h - off, -1, -1]].forEach(function (c) {
        ctx.beginPath();
        ctx.moveTo(c[0] + cr * c[2], c[1]);
        ctx.quadraticCurveTo(c[0], c[1], c[0], c[1] + cr * c[3]);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(c[0] + cr * c[2], c[1], Math.max(1.4, 1.8 * scale), 0, Math.PI * 2);
        ctx.fillStyle = ac; ctx.fill();
        ctx.beginPath();
        ctx.arc(c[0], c[1] + cr * c[3], Math.max(1.4, 1.8 * scale), 0, Math.PI * 2);
        ctx.fill();
      });
      if (style === 'ornate') {
        [[x + w / 2, y], [x + w / 2, y + h], [x, y + h / 2], [x + w, y + h / 2]].forEach(function (p) {
          ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(2.5, 3.2 * scale), 0, Math.PI * 2); ctx.fill();
        });
      }
      if (style === 'crown') {
        var cw = w * 0.34, chh = h * 0.11, cxx = cx, cyy = y - chh * 0.55;
        ctx.beginPath();
        ctx.moveTo(cxx - cw / 2, cyy + chh);
        ctx.lineTo(cxx - cw / 2, cyy);
        ctx.lineTo(cxx - cw * 0.18, cyy + chh * 0.5);
        ctx.lineTo(cxx, cyy - chh * 0.25);
        ctx.lineTo(cxx + cw * 0.18, cyy + chh * 0.5);
        ctx.lineTo(cxx + cw / 2, cyy);
        ctx.lineTo(cxx + cw / 2, cyy + chh);
        ctx.closePath();
        ctx.fillStyle = ac; ctx.fill();
      }
    } else if (style === 'round' || style === 'double') {
      ctx.beginPath(); ctx.arc(cx, cy, w / 2, 0, Math.PI * 2);
      ctx.lineWidth = lw; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, w / 2 - pad, 0, Math.PI * 2);
      ctx.lineWidth = Math.max(1, lw * 0.62); ctx.stroke();
      if (style === 'double') {
        ctx.beginPath(); ctx.arc(cx, cy, w / 2 - pad * 2, 0, Math.PI * 2);
        ctx.lineWidth = Math.max(1, lw * 0.45); ctx.stroke();
      }
    } else if (style === 'shield') {
      ctx.beginPath();
      ctx.moveTo(cx, y);
      ctx.lineTo(x + w, y + h * 0.12);
      ctx.lineTo(x + w, y + h * 0.55);
      ctx.quadraticCurveTo(x + w, y + h * 0.92, cx, y + h);
      ctx.quadraticCurveTo(x, y + h * 0.92, x, y + h * 0.55);
      ctx.lineTo(x, y + h * 0.12);
      ctx.closePath();
      ctx.lineWidth = lw; ctx.stroke();
      ctx.save(); ctx.translate(cx, cy); ctx.scale(0.9, 0.9); ctx.translate(-cx, -cy);
      ctx.beginPath();
      ctx.moveTo(cx, y); ctx.lineTo(x + w, y + h * 0.12); ctx.lineTo(x + w, y + h * 0.55);
      ctx.quadraticCurveTo(x + w, y + h * 0.92, cx, y + h);
      ctx.quadraticCurveTo(x, y + h * 0.92, x, y + h * 0.55);
      ctx.lineTo(x, y + h * 0.12); ctx.closePath();
      ctx.lineWidth = Math.max(1, lw * 0.6); ctx.stroke();
      ctx.restore();
    } else if (style === 'hex' || style === 'octagon' || style === 'diamond' || style === 'star') {
      var sides = style === 'hex' ? 6 : (style === 'octagon' ? 8 : 0);
      if (style === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(cx, y); ctx.lineTo(x + w, cy); ctx.lineTo(cx, y + h); ctx.lineTo(x, cy);
        ctx.closePath(); ctx.lineWidth = lw; ctx.stroke();
        ctx.save(); ctx.translate(cx, cy); ctx.scale(0.88, 0.88); ctx.translate(-cx, -cy);
        ctx.beginPath();
        ctx.moveTo(cx, y); ctx.lineTo(x + w, cy); ctx.lineTo(cx, y + h); ctx.lineTo(x, cy);
        ctx.closePath(); ctx.lineWidth = Math.max(1, lw * 0.6); ctx.stroke();
        ctx.restore();
      } else if (style === 'star') {
        ctx.beginPath();
        for (var si = 0; si < 16; si++) {
          var aa = Math.PI * si / 8 - Math.PI / 2;
          var rr = si % 2 ? Math.min(w, h) * 0.38 : Math.min(w, h) * 0.52;
          var px = cx + Math.cos(aa) * rr * (w / Math.min(w, h)) * 0.92;
          var py = cy + Math.sin(aa) * rr;
          if (si) ctx.lineTo(px, py); else ctx.moveTo(px, py);
        }
        ctx.closePath(); ctx.lineWidth = lw; ctx.stroke();
      } else {
        ctx.beginPath();
        for (var hi = 0; hi < sides; hi++) {
          var ah = Math.PI * 2 * hi / sides - Math.PI / 2;
          var hx = cx + Math.cos(ah) * w / 2, hy = cy + Math.sin(ah) * h / 2;
          if (hi) ctx.lineTo(hx, hy); else ctx.moveTo(hx, hy);
        }
        ctx.closePath(); ctx.lineWidth = lw; ctx.stroke();
        ctx.save(); ctx.translate(cx, cy); ctx.scale(0.86, 0.86); ctx.translate(-cx, -cy);
        ctx.beginPath();
        for (var hj = 0; hj < sides; hj++) {
          var aj = Math.PI * 2 * hj / sides - Math.PI / 2;
          var jx = cx + Math.cos(aj) * w / 2, jy = cy + Math.sin(aj) * h / 2;
          if (hj) ctx.lineTo(jx, jy); else ctx.moveTo(jx, jy);
        }
        ctx.closePath(); ctx.lineWidth = Math.max(1, lw * 0.6); ctx.stroke();
        ctx.restore();
      }
    } else if (style === 'arch') {
      ctx.beginPath();
      ctx.moveTo(x, y + h * 0.34);
      ctx.quadraticCurveTo(x, y, cx, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + h * 0.34);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.closePath(); ctx.lineWidth = lw; ctx.stroke();
      ctx.save(); ctx.translate(cx, cy); ctx.scale(0.88, 0.88); ctx.translate(-cx, -cy);
      ctx.beginPath();
      ctx.moveTo(x, y + h * 0.34);
      ctx.quadraticCurveTo(x, y, cx, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + h * 0.34);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.closePath(); ctx.lineWidth = Math.max(1, lw * 0.6); ctx.stroke();
      ctx.restore();
    } else if (style === 'scallop') {
      var steps = 30;
      ctx.beginPath();
      for (var s1 = 0; s1 <= steps; s1++) {
        var t1 = s1 / steps * Math.PI * 2;
        var rx = w / 2 * (1 + Math.cos(t1 * 10) * 0.045);
        var ry = h / 2 * (1 + Math.cos(t1 * 10) * 0.045);
        var sx = cx + Math.cos(t1) * rx, sy = cy + Math.sin(t1) * ry;
        if (s1) ctx.lineTo(sx, sy); else ctx.moveTo(sx, sy);
      }
      ctx.closePath(); ctx.lineWidth = lw; ctx.stroke();
    } else if (style === 'laurel') {
      ctx.lineWidth = Math.max(1, lw * 0.7);
      for (var side2 = -1; side2 <= 1; side2 += 2) {
        for (var j2 = 0; j2 < 7; j2++) {
          var a2 = -Math.PI * 0.42 + j2 * (Math.PI * 0.84 / 6);
          var lx = cx + side2 * Math.cos(a2) * (w * 0.40);
          var ly = cy + Math.sin(a2) * (h * 0.42);
          ctx.save(); ctx.translate(lx, ly); ctx.rotate(side2 * (a2 * 0.8 + Math.PI / 2));
          ctx.beginPath(); ctx.ellipse(0, 0, w * 0.055, h * 0.022, 0, 0, Math.PI * 2);
          ctx.fillStyle = hexA(ac, 0.9); ctx.fill();
          ctx.restore();
        }
      }
    } else if (style === 'ribbon') {
      roundRect(ctx, x, y + h * 0.12, w, h * 0.7, Math.min(w, h) * 0.1);
      ctx.lineWidth = lw; ctx.stroke();
      var fw2 = w * 0.16, fh2 = h * 0.14;
      ctx.beginPath();
      ctx.moveTo(x, y + h * 0.24); ctx.lineTo(x - fw2, y + h * 0.24);
      ctx.lineTo(x - fw2 + fw2 * 0.55, y + h * 0.24 + fh2 / 2); ctx.lineTo(x - fw2, y + h * 0.24 + fh2);
      ctx.moveTo(x + w, y + h * 0.24); ctx.lineTo(x + w + fw2, y + h * 0.24);
      ctx.lineTo(x + w + fw2 - fw2 * 0.55, y + h * 0.24 + fh2 / 2); ctx.lineTo(x + w + fw2, y + h * 0.24 + fh2);
      ctx.stroke();
    }

    /* النجمة */
    medalStar(ctx, cx, y + h * (style === 'ribbon' ? 0.30 : 0.245), Math.min(w, h) * 0.072, ac);

    /* النص: يتوزّع تلقائيًا على سطرين أو ثلاثة بحسب الشكل، ويتصغّر بدل ما يتقص */
    var narrow = { laurel: 0.52, star: 0.50, hex: 0.56, octagon: 0.60, diamond: 0.58, shield: 0.62 };
    var maxW = w * (narrow[style] || 0.66);
    var topY = y + h * (style === 'ribbon' ? 0.40 : 0.375);
    var botY = y + h - pad * 2.1;
    var availH = botY - topY;
    function wrapWords(str) {
      var out = [], cur = '';
      String(str || '').split(/\s+/).filter(Boolean).forEach(function (word) {
        var test = cur ? cur + ' ' + word : word;
        if (!cur || ctx.measureText(test).width <= maxW) { cur = test; }
        else { out.push(cur); cur = word; }
      });
      if (cur) out.push(cur);
      return out;
    }
    function layoutFor(size) {
      ctx.font = '800 ' + Math.round(size) + 'px ' + famBody;
      return wrapWords(labels.l1).concat(wrapWords(labels.l2));
    }
    var size0 = h * 0.175;
    var size = size0, lines = layoutFor(size0);
    function fitsAll(ls, sz) {
      var lh = sz * 1.16;
      if (ls.length * lh > availH) return false;
      ctx.font = '800 ' + Math.round(sz) + 'px ' + famBody;
      for (var i = 0; i < ls.length; i++) {
        if (ctx.measureText(ls[i]).width > maxW * 1.02) return false;
      }
      return true;
    }
    var targets = [2, 3, 4, 6, 99], chosen = false;
    for (var ti = 0; ti < targets.length && !chosen; ti++) {
      var sz = size0, ls = layoutFor(sz), guard = 0;
      while (guard++ < 90) {
        if (ls.length <= targets[ti] && fitsAll(ls, sz)) {
          size = sz; lines = ls; chosen = true; break;
        }
        if (sz <= h * 0.05) break;
        sz = Math.max(h * 0.05, sz - Math.max(0.5, sz * 0.04));
        ls = layoutFor(sz);
      }
    }
    if (!chosen) { size = h * 0.06; lines = layoutFor(size); }
    var lh2 = size * 1.16;
    var blockH = lines.length * lh2;
    var startY = topY + Math.max(0, (availH - blockH) / 2) + lh2 / 2;
    ctx.fillStyle = ink;
    ctx.font = '800 ' + Math.round(size) + 'px ' + famBody;
    for (var li2 = 0; li2 < lines.length; li2++) {
      ctx.fillText(lines[li2], cx, startY + li2 * lh2);
    }
    ctx.restore();
  }

  function drawSeal(ctx, cx, cy, r, t, style, labels, fam) {
    style = style || 'classic';
    labels = labels || SEAL_LABELS.ar;
    var sealFont = (fam && fam.body) ? fam.body : "'Cairo', sans-serif";
    var ink = t.ink, ac = t.accent;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-6 * Math.PI / 180);
    ctx.globalAlpha = 0.95;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'inherit';

    if (style === 'stamp') {
      var s2 = r * 0.94;
      ctx.strokeStyle = ac;
      ctx.lineWidth = Math.max(2, r * 0.055);
      roundRect(ctx, -s2, -s2, s2 * 2, s2 * 2, r * 0.16); ctx.stroke();
      ctx.lineWidth = Math.max(1, r * 0.018);
      roundRect(ctx, -s2 * 0.85, -s2 * 0.85, s2 * 1.7, s2 * 1.7, r * 0.1); ctx.stroke();
      ctx.fillStyle = ink;
      ctx.font = '700 ' + Math.max(8, r * 0.19) + 'px ' + sealFont;
      ctx.fillText(labels.l1, 0, -r * 0.26);
      ctx.fillText(labels.l2, 0, r * 0.04);
      ctx.font = '600 ' + Math.max(7, r * 0.12) + 'px ' + sealFont;
      ctx.fillStyle = hexA(ink, 0.68);
      ctx.fillText(labels.l3, 0, r * 0.42);
      ctx.restore();
      return;
    }

    if (style === 'rosette') {
      var petals = 26;
      ctx.beginPath();
      for (var i = 0; i < petals * 2; i++) {
        var ang = Math.PI * i / petals;
        var rr = i % 2 ? r : r * 0.925;
        var px = Math.cos(ang) * rr, py = Math.sin(ang) * rr;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = ac;
      ctx.lineWidth = Math.max(1.6, r * 0.04);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, r * 0.77, 0, Math.PI * 2); ctx.stroke();
    } else if (style === 'cog') {
      var teeth = 22;
      ctx.strokeStyle = ac; ctx.lineWidth = Math.max(1.6, r * 0.035);
      ctx.beginPath();
      for (var ti = 0; ti < teeth * 2; ti++) {
        var ta = Math.PI * ti / teeth;
        var tr = ti % 2 ? r * 0.9 : r;
        var tx = Math.cos(ta) * tr, ty = Math.sin(ta) * tr;
        if (ti) ctx.lineTo(tx, ty); else ctx.moveTo(tx, ty);
      }
      ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, r * 0.74, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = Math.max(1, r * 0.016);
      ctx.beginPath(); ctx.arc(0, 0, r * 0.66, 0, Math.PI * 2); ctx.stroke();
    } else if (style === 'flower') {
      var petals = 14;
      ctx.strokeStyle = ac; ctx.lineWidth = Math.max(1.4, r * 0.028);
      for (var pi = 0; pi < petals; pi++) {
        var pa = Math.PI * 2 * pi / petals;
        ctx.save();
        ctx.rotate(pa);
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.78, r * 0.17, r * 0.28, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = Math.max(1, r * 0.016);
      ctx.beginPath(); ctx.arc(0, 0, r * 0.54, 0, Math.PI * 2); ctx.stroke();
    } else if (style === 'diamond') {
      ctx.strokeStyle = ac; ctx.lineWidth = Math.max(1.8, r * 0.04);
      for (var di = 0; di < 2; di++) {
        var dr = di ? r * 0.8 : r;
        ctx.beginPath();
        ctx.moveTo(0, -dr); ctx.lineTo(dr * 0.92, 0); ctx.lineTo(0, dr); ctx.lineTo(-dr * 0.92, 0);
        ctx.closePath(); ctx.stroke();
      }
      ctx.fillStyle = ac;
      [[0, -r * 0.9], [r * 0.83, 0], [0, r * 0.9], [-r * 0.83, 0]].forEach(function (pp) {
        ctx.beginPath(); ctx.arc(pp[0], pp[1], Math.max(1.4, r * 0.03), 0, Math.PI * 2); ctx.fill();
      });
    } else {
      ctx.strokeStyle = ac;
      ctx.lineWidth = Math.max(2, r * 0.05);
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = Math.max(1.2, r * 0.02);
      ctx.beginPath(); ctx.arc(0, 0, r * 0.87, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = ac;
      for (var k = 0; k < 24; k++) {
        var a2 = (Math.PI * 2 / 24) * k;
        ctx.beginPath();
        ctx.arc(Math.cos(a2) * r * 0.935, Math.sin(a2) * r * 0.935, Math.max(1, r * 0.016), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (style === 'oval' || style === 'square' || style === 'star' || style === 'hex' || style === 'ribbon') {
      ctx.strokeStyle = ac; ctx.fillStyle = ink;
      ctx.lineWidth = Math.max(2, r * 0.05);
      if (style === 'oval') {
        ctx.beginPath(); ctx.ellipse(0, 0, r * 1.16, r * 0.78, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = Math.max(1.2, r * 0.02);
        ctx.beginPath(); ctx.ellipse(0, 0, r * 1.04, r * 0.66, 0, 0, Math.PI * 2); ctx.stroke();
      } else if (style === 'square') {
        roundRect(ctx, -r * 0.95, -r * 0.95, r * 1.9, r * 1.9, r * 0.18); ctx.stroke();
        ctx.lineWidth = Math.max(1.2, r * 0.02);
        roundRect(ctx, -r * 0.82, -r * 0.82, r * 1.64, r * 1.64, r * 0.12); ctx.stroke();
      } else if (style === 'star') {
        ctx.beginPath();
        for (var si = 0; si < 16; si++) {
          var as = Math.PI * si / 8 - Math.PI / 2;
          var rs = si % 2 ? r * 0.76 : r;
          var sxp = Math.cos(as) * rs, syp = Math.sin(as) * rs;
          if (si) ctx.lineTo(sxp, syp); else ctx.moveTo(sxp, syp);
        }
        ctx.closePath(); ctx.stroke();
        ctx.lineWidth = Math.max(1, r * 0.016);
        ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.stroke();
      } else if (style === 'hex') {
        for (var hk = 0; hk < 2; hk++) {
          var rrH = hk ? r * 0.85 : r;
          ctx.beginPath();
          for (var hi = 0; hi < 6; hi++) {
            var ah = Math.PI / 3 * hi - Math.PI / 2;
            var hx = Math.cos(ah) * rrH, hy = Math.sin(ah) * rrH;
            if (hi) ctx.lineTo(hx, hy); else ctx.moveTo(hx, hy);
          }
          ctx.closePath(); ctx.stroke();
          ctx.lineWidth = Math.max(1.2, r * 0.02);
        }
      } else {
        ctx.beginPath();
        ctx.moveTo(-r, -r * 0.44); ctx.lineTo(r, -r * 0.44);
        ctx.moveTo(-r, r * 0.44); ctx.lineTo(r, r * 0.44);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-r * 1.02, -r * 0.44); ctx.lineTo(-r * 0.84, 0); ctx.lineTo(-r * 1.02, r * 0.44);
        ctx.moveTo(r * 1.02, -r * 0.44); ctx.lineTo(r * 0.84, 0); ctx.lineTo(r * 1.02, r * 0.44);
        ctx.stroke();
      }
      ctx.fillStyle = ink;
      ctx.font = '700 ' + Math.max(8, r * 0.18) + 'px ' + sealFont;
      ctx.fillText(labels.l1, 0, -r * 0.20);
      ctx.fillText(labels.l2, 0, r * 0.06);
      ctx.font = '600 ' + Math.max(7, r * 0.11) + 'px ' + sealFont;
      ctx.fillStyle = hexA(ink, 0.68);
      ctx.fillText(labels.l3, 0, r * 0.32);
      ctx.restore();
      return;
    }

    if (style === 'laurel') {
      ctx.fillStyle = hexA(ac, 0.85);
      for (var side = -1; side <= 1; side += 2) {
        for (var j = 0; j < 6; j++) {
          var a3 = -Math.PI * 0.42 + j * (Math.PI * 0.84 / 5);
          var ax = side * Math.cos(a3) * r * 0.63;
          var ay = Math.sin(a3) * r * 0.63;
          ctx.save();
          ctx.translate(ax, ay);
          ctx.rotate(side * (a3 * 0.8 + Math.PI / 2));
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 0.115, r * 0.045, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.fillStyle = ink;
      ctx.font = '700 ' + Math.max(7, r * 0.15) + 'px ' + sealFont;
      ctx.fillText(labels.l1, 0, -r * 0.22);
      ctx.font = '700 ' + Math.max(8, r * 0.19) + 'px ' + sealFont;
      ctx.fillText(labels.l2, 0, r * 0.08);
      ctx.beginPath();
      star(ctx, 0, r * 0.44, r * 0.08, r * 0.035, 5);
      ctx.fillStyle = hexA(ac, 0.9); ctx.fill();
      ctx.restore();
      return;
    }

    function sealLine(text, yPos, size, weight, color) {
      if (!text) return;
      var s2 = size, guard = 0;
      ctx.font = weight + ' ' + Math.max(6, Math.round(s2)) + 'px ' + sealFont;
      while (ctx.measureText(text).width > r * 1.52 && s2 > 6 && guard++ < 30) {
        s2 -= 0.5;
        ctx.font = weight + ' ' + Math.max(6, Math.round(s2)) + 'px ' + sealFont;
      }
      ctx.fillStyle = color;
      ctx.fillText(text, 0, yPos);
    }
    sealLine(labels.l1, -r * 0.30, Math.max(7, r * 0.15), '700', ink);
    sealLine(labels.l2, r * 0.02, Math.max(8, r * 0.19), '700', ink);
    ctx.beginPath();
    star(ctx, 0, r * 0.33, r * 0.055, r * 0.023, 5);
    ctx.fillStyle = hexA(ac, 0.85); ctx.fill();
    /* السطر الثالث (اسم الداعية) ممكن يبقى طويل: يتقسم سطرين جوه الختم بدل ما يخرج عنه */
    var l3txt = String(labels.l3 || '');
    var l3size = Math.max(6, r * 0.135), l3max = r * 1.34, l3guard = 0;
    ctx.font = '700 ' + Math.round(l3size) + 'px ' + sealFont;
    while (ctx.measureText(l3txt).width > l3max * 1.6 && l3size > Math.max(5, r * 0.085) && l3guard++ < 40) {
      l3size -= 0.4;
      ctx.font = '700 ' + Math.round(l3size) + 'px ' + sealFont;
    }
    var l3words = l3txt.split(' '), l3lines = [], l3cur = '';
    for (var w3 = 0; w3 < l3words.length; w3++) {
      var cand3 = l3cur ? l3cur + ' ' + l3words[w3] : l3words[w3];
      if (ctx.measureText(cand3).width <= l3max || !l3cur) l3cur = cand3;
      else { l3lines.push(l3cur); l3cur = l3words[w3]; }
    }
    if (l3cur) l3lines.push(l3cur);
    if (l3lines.length > 2) l3lines = [l3lines[0], l3lines.slice(1).join(' ')];
    ctx.fillStyle = hexA(ink, 0.78);
    for (var li3 = 0; li3 < l3lines.length; li3++) {
      var l3s = l3size, g3 = 0;
      ctx.font = '700 ' + Math.round(l3s) + 'px ' + sealFont;
      while (ctx.measureText(l3lines[li3]).width > l3max && l3s > 5 && g3++ < 30) {
        l3s -= 0.4;
        ctx.font = '700 ' + Math.round(l3s) + 'px ' + sealFont;
      }
      ctx.fillText(l3lines[li3], 0, r * 0.46 + li3 * l3s * 1.12);
    }
    ctx.restore();
  }

  /* ---------- الرسم الكامل ---------- */
  function paint(ctx, W, H, o, scale, dry) {
    var t = o.theme;
    var isLatin = o.lang && o.lang !== 'ar';
    var fam = isLatin ? FONT_FAMILIES.latin : (FONT_FAMILIES[o.font] || FONT_FAMILIES.cairo);
    var dir = o.dir || (isLatin ? 'ltr' : 'rtl');
    var famTitle = (FONT_FAMILIES[o.fontTitle] || fam);
    var famBody = (FONT_FAMILIES[o.fontBody] || fam);
    var famName = (FONT_FAMILIES[o.fontName] || famTitle);
    var frameM = Math.round(Math.min(W, H) * 0.045);
    var padX = Math.round(W * 0.078);
    var contentW = W - padX * 2;
    var cx = W / 2;
    var top = frameM + Math.round(H * 0.048) + Math.round(o.offset || 0);
    var bottomLimit = H - frameM - Math.round(H * 0.038);
    var y = top;
    var warnings = [];

    function setFont(size, weight, family) {
      ctx.font = (weight || 400) + ' ' + Math.round(size) + 'px ' + (family || fam.body);
    }

    if (!dry) {
      drawBackground(ctx, W, H, t, o.showPattern);
      drawFrame(ctx, W, H, t, o.frame);
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.direction = dir;

    /* 1) الشعار الأوسط */
    if (o.showLogo && o.images && o.images.logo) {
      var lh = 92 * (o.logoScale || 1) * scale;
      var lw = lh * (o.images.logo.width / o.images.logo.height);
      var maxW = contentW * 0.4;
      if (lw > maxW) { lw = maxW; lh = lw * (o.images.logo.height / o.images.logo.width); }
      if (!dry) ctx.drawImage(o.images.logo, cx - lw / 2, y, lw, lh);
      y += lh + 12 * scale;
    }

    /* 2) شعارا الزاويتين */
    var maxCornerH = 0;
    var corners = [
      { img: o.images.logoRight, side: 'right', sc: o.logoRightScale },
      { img: o.images.logoLeft, side: 'left', sc: o.logoLeftScale }
    ];
    for (var ci = 0; ci < corners.length; ci++) {
      var cImg = corners[ci].img;
      if (!cImg) continue;
      var cw = contentW * 0.15 * (corners[ci].sc || 1) * scale;
      var ch = cw * (cImg.height / cImg.width);
      var maxCH = 126 * (corners[ci].sc || 1) * scale;
      if (ch > maxCH) { ch = maxCH; cw = ch * (cImg.width / cImg.height); }
      var maxCW = contentW * 0.25;
      if (cw > maxCW) { cw = maxCW; ch = cw * (cImg.height / cImg.width); }
      var cpx = corners[ci].side === 'right' ? (cx + contentW / 2 - cw / 2) : (cx - contentW / 2 + cw / 2);
      if (!dry) ctx.drawImage(cImg, cpx - cw / 2, top, cw, ch);
      if (ch > maxCornerH) maxCornerH = ch;
    }

    /* 3) الشارة العلوية */
    var medH = 0;
    if (o.showMedallion) {
      var mScale = o.medallionScale || 1;
      var mh = 112 * mScale * scale;
      var mw = mh * 0.98;
      var mTop = top + (o.medallionOffset || 0) * scale;
      var mcx = badgeX(cx, contentW, o.medallionAlign || 'center');
      if (o.images && o.images.medallion) {
        var mi = o.images.medallion;
        var mih = mh, miw = mih * (mi.width / mi.height);
        if (miw > contentW * 0.5) { miw = contentW * 0.5; mih = miw * (mi.height / mi.width); }
        if (!dry) ctx.drawImage(mi, mcx - miw / 2, mTop, miw, mih);
        medH = mih;
      } else {
        if (!dry) drawMedallion(ctx, mcx, mTop + mh / 2, mw, mh, t, o.medallionStyle || 'square', o.medallionLabels || MEDALLION_LABELS.ar, fam, scale, o.medallionColor);
        medH = mh;
      }
    }
    if (maxCornerH > 0 || medH > 0) y = Math.max(y, top + Math.max(maxCornerH, medH) + 10 * scale);
    y += 8 * scale + (o.gapExtra || 0);

    /* 4) عنوان الشهادة */
    var titleTxt = o.title || '';
    if (o.showBadge !== false && o.images && o.images.badge) {
      var ubh = 92 * (o.badgeScale || 1) * scale;
      var ubw = ubh * (o.images.badge.width / o.images.badge.height);
      var umaxW = contentW * 0.62;
      if (ubw > umaxW) { ubw = umaxW; ubh = ubw * (o.images.badge.height / o.images.badge.width); }
      var ucx = badgeX(cx, contentW, o.badgeAlign);
      if (!dry) ctx.drawImage(o.images.badge, ucx - ubw / 2, y + (o.badgeOffset || 0) * scale, ubw, ubh);
      y += ubh + 20 * scale;
    } else if (o.showBadge !== false) {
      var bScale = o.badgeScale || 1;
      var bh = Math.max(56 * scale, 84 * bScale * scale);
      var bw = Math.min(contentW * 0.78, 620 * bScale * scale);
      var probeSize = bh * 0.44;
      ctx.font = (famTitle.weight || 700) + ' ' + Math.round(probeSize) + 'px ' + famTitle.title;
      var needW = ctx.measureText(titleTxt).width / 0.8 + 44 * scale;
      if (needW > bw) bw = Math.min(contentW * 0.96, needW);
      var bcx = badgeX(cx, contentW, o.badgeAlign);
      var bcy = y + (o.badgeOffset || 0) * scale + bh / 2 + 4 * scale;
      if (!dry) {
        var bTheme = o.badgeColor ? { ink: t.ink, accent: o.badgeColor } : t;
        drawBadge(ctx, bcx, bcy, bw, bh, bTheme, o.badgeStyle || 'ornate', titleTxt, famTitle, scale, o.titleColor);
      }
      y = bcy + bh / 2 + 20 * scale;
    } else {
      var titleMaxW = contentW * 0.94;
      var titleSize = 66 * scale;
      setFont(titleSize, famTitle.weight, famTitle.title);
      var guardT = 0;
      while (ctx.measureText(titleTxt).width > titleMaxW && titleSize > 30 * scale && guardT++ < 60) {
        titleSize -= 2 * scale;
        setFont(titleSize, famTitle.weight, famTitle.title);
      }
      ctx.fillStyle = o.titleColor || t.ink;
      var titleBase = y + titleSize * 0.84;
      if (!dry) ctx.fillText(titleTxt, cx, titleBase);
      var titleDesc = titleSize * 0.25;
      try { titleDesc = Math.max(ctx.measureText(titleTxt).actualBoundingBoxDescent || 0, 0); } catch (e) { }
      y = titleBase + titleDesc + 18 * scale;
    }

    /* فاصل ذهبي */
    var dw = Math.min(contentW * 0.3, 300 * scale);
    if (!dry) {
      ctx.strokeStyle = t.accent; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx - dw / 2, y); ctx.lineTo(cx - 20, y);
      ctx.moveTo(cx + 20, y); ctx.lineTo(cx + dw / 2, y);
      ctx.stroke();
      diamond(ctx, cx, y, 8); ctx.fillStyle = t.accent; ctx.fill();
      ctx.beginPath(); ctx.arc(cx - dw / 2, y, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + dw / 2, y, 3.5, 0, Math.PI * 2); ctx.fill();
    }
    y += 26 * scale + (o.gapExtra || 0);

    /* 5) النص: سطر التمهيد ثم الاسم ثم الفقرات */
    var lhMul = o.lineGap || 1;
    function paragraph(text, size, weight, color, lh, family, maxW, justify) {
      if (!text) return 0;
      var w = maxW || contentW;
      setFont(size, weight, family);
      ctx.fillStyle = color;
      var lines = wrap(ctx, text, w);
      for (var i = 0; i < lines.length; i++) {
        var baseY = y + size * 0.84;
        var isLast = i === lines.length - 1;
        if (!dry) {
          if (justify && !isLast && lines.length > 1) {
            var words = lines[i].split(' ');
            if (words.length > 1) {
              var total = ctx.measureText(lines[i]).width;
              var spaceW = ctx.measureText(' ').width;
              var extra = (w - total) / (words.length - 1);
              var gap = spaceW + extra;
              if (extra >= 0 && extra < size * 0.5) {
                ctx.save();
                ctx.textAlign = 'start';
                var px = dir === 'rtl' ? cx + w / 2 : cx - w / 2;
                for (var wi = 0; wi < words.length; wi++) {
                  var ww = ctx.measureText(words[wi]).width;
                  if (dir === 'rtl') {
                    ctx.textAlign = 'right';
                    ctx.fillText(words[wi], px, baseY);
                    px -= ww + gap;
                  } else {
                    ctx.textAlign = 'left';
                    ctx.fillText(words[wi], px, baseY);
                    px += ww + gap;
                  }
                }
                ctx.restore();
              } else {
                ctx.fillText(lines[i], cx, baseY);
              }
            } else {
              ctx.fillText(lines[i], cx, baseY);
            }
          } else {
            ctx.fillText(lines[i], cx, baseY);
          }
        }
        y += size * lh;
      }
      return lines.length;
    }

    paragraph(o.p1, 27 * scale, 600, o.bodyColor || hexA(t.ink, 0.88), 1.55 * lhMul, famBody.body, contentW * 0.92);
    y += 8 * scale + (o.gapExtra || 0) * 0.35;

    /* الاسم */
    var nameTxt = (o.student || '').trim();
    var nameSize = 44 * scale;
    var nameW;
    if (nameTxt) {
      var nl = null, ns = nameSize, nGuard = 0;
      /* نصغّر خط الاسم لحد ما يدخل في سطرين على الأكثر — بلا قص وبلا تداخل */
      while (ns > 23 * scale && nGuard++ < 40) {
        setFont(ns, 800, famName.title);
        nl = wrap(ctx, nameTxt, contentW * 0.86);
        if (nl.length <= 2) break;
        ns -= 1.5 * scale;
      }
      setFont(ns, 800, famName.title);
      nl = wrap(ctx, nameTxt, contentW * 0.86);
      nameSize = ns;
      if (nl.length > 3) { nl = nl.slice(0, 3); warnings.push('long-name'); }
      for (var ni = 0; ni < nl.length; ni++) {
        if (!dry) { ctx.fillStyle = t.ink; ctx.fillText(nl[ni], cx, y + nameSize * 0.86); }
        y += nameSize * 1.22;
      }
      nameW = Math.min(contentW * 0.6, Math.max(220 * scale, ctx.measureText(nl[nl.length - 1]).width * 0.72));
    } else {
      y += nameSize * 1.1;
      nameW = Math.min(contentW * 0.5, 460 * scale);
    }
    if (!dry) {
      ctx.save();
      ctx.strokeStyle = hexA(t.accent, 0.9);
      ctx.lineWidth = Math.max(1.6, 2.4 * scale);
      ctx.setLineDash([2 * scale, 6 * scale]);
      ctx.beginPath();
      ctx.moveTo(cx - nameW / 2, y + 6 * scale); ctx.lineTo(cx + nameW / 2, y + 6 * scale);
      ctx.stroke();
      ctx.restore();
    }
    /* سطر «على يد [اسم الداعية] بفضل الله عز وجل» — بلا اسم مكتوب من عندنا، وبلا تداخل */
    if (o.showTeacherLine !== false && o.teacher && o.teacherLine) {
      y += 20 * scale;
      var pSize = 21 * scale, nSize = 25 * scale;
      var pre = o.teacherLine, suf = o.teacherSuffix || "";
      setFont(pSize, 600, famBody.body);
      var pw = ctx.measureText(pre).width;
      setFont(nSize, 800, famName.title);
      var nw2 = ctx.measureText(o.teacher).width;
      setFont(pSize, 600, famBody.body);
      var sw2 = suf ? ctx.measureText(suf).width : 0;
      var gap = 8 * scale;
      var maxTW = contentW * 0.94;
      var totW = pw + nw2 + (suf ? sw2 + gap * 2 : gap);
      var mode = 'inline';
      if (totW > maxTW) {
        var k = maxTW / totW;
        if (k >= 0.66) { pSize *= k; nSize *= k; pw *= k; nw2 *= k; sw2 *= k; gap *= k; totW = maxTW; }
        else mode = 'two';
      }
      if (mode === 'inline') {
        if (!dry) {
          ctx.save();
          ctx.textAlign = dir === 'rtl' ? 'right' : 'left';
          var px0 = dir === 'rtl' ? cx + totW / 2 : cx - totW / 2;
          setFont(pSize, 600, famBody.body);
          ctx.fillStyle = hexA(t.ink, 0.62);
          ctx.fillText(pre, px0, y + nSize * 0.72);
          var nx = dir === 'rtl' ? px0 - pw - gap : px0 + pw + gap;
          setFont(nSize, 800, famName.title);
          ctx.fillStyle = t.ink;
          ctx.fillText(o.teacher, nx, y + nSize * 0.74);
          if (suf) {
            var sx0 = dir === 'rtl' ? nx - nw2 - gap : nx + nw2 + gap;
            setFont(pSize, 600, famBody.body);
            ctx.fillStyle = hexA(t.ink, 0.62);
            ctx.fillText(suf, sx0, y + nSize * 0.72);
          }
          ctx.restore();
        }
        y += nSize * 0.98 + 8 * scale + (o.gapExtra || 0) * 0.4;
      } else {
        var tSize = nSize, tg = 0;
        setFont(tSize, 800, famName.title);
        while (ctx.measureText(o.teacher).width + pw + gap > maxTW && tSize > 12 * scale && tg++ < 40) {
          tSize -= 1 * scale;
          setFont(tSize, 800, famName.title);
        }
        var line1W = pw + gap + ctx.measureText(o.teacher).width;
        if (!dry) {
          ctx.save();
          ctx.textAlign = dir === 'rtl' ? 'right' : 'left';
          var lx = dir === 'rtl' ? cx + line1W / 2 : cx - line1W / 2;
          setFont(pSize, 600, famBody.body);
          ctx.fillStyle = hexA(t.ink, 0.62);
          ctx.fillText(pre, lx, y + tSize * 0.74);
          setFont(tSize, 800, famName.title);
          ctx.fillStyle = t.ink;
          ctx.fillText(o.teacher, dir === 'rtl' ? lx - pw - gap : lx + pw + gap, y + tSize * 0.76);
          if (suf) {
            var s2 = pSize, sg = 0;
            setFont(s2, 600, famBody.body);
            while (ctx.measureText(suf).width > maxTW && s2 > 10 * scale && sg++ < 30) {
              s2 -= 0.8 * scale;
              setFont(s2, 600, famBody.body);
            }
            ctx.fillStyle = hexA(t.ink, 0.62);
            ctx.fillText(suf, cx, y + tSize * 0.78 + s2 * 1.15);
          }
          ctx.restore();
        }
        y += tSize * 1.05 + (suf ? pSize * 1.3 : 0) + 8 * scale + (o.gapExtra || 0) * 0.4;
      }
    } else {
      y += 22 * scale;
    }

    y += 14 * scale + (o.gapExtra || 0);

    var bodySize = 25 * scale;
    var paraGap = 16 * scale + (o.gapExtra || 0);
    paragraph(o.p2, bodySize, 600, o.bodyColor || hexA(t.ink, 0.9), 1.74 * lhMul, famBody.body, contentW * 0.94, true);
    y += paraGap;
    paragraph(o.p3, bodySize, 600, o.bodyColor || hexA(t.ink, 0.9), 1.74 * lhMul, famBody.body, contentW * 0.94, true);
    y += paraGap;
    paragraph(o.p4, bodySize, 600, o.bodyColor || hexA(t.ink, 0.9), 1.74 * lhMul, famBody.body, contentW * 0.94, true);
    y += paraGap;
    paragraph(o.p5, bodySize, 700, o.bodyColor || hexA(t.ink, 0.95), 1.7 * lhMul, famBody.body, contentW * 0.92);

    var contentY = y;

    /* 6) الشريط السفلي: رمز QR في الوسط والتاريخان على الجانبين */
    var qs = 88 * (o.qrScale || 1) * scale;
    var qrBox = null;
    var qrBlockH = 0;
    if (o.showQR && o.images && o.images.qr) {
      qrBlockH = qs + (o.qrCaption ? 22 * scale : 0) + (o.qrSite ? 20 * scale : 0) + 6 * scale;
    }
    var datesH = o.showDates ? 20 * scale : 0;
    var bandH = Math.max(qrBlockH, datesH);
    var bandTop = bottomLimit - bandH;
    var footH = 126 * scale;
    var footTop = bandTop - 12 * scale - footH;
    if (o.showIssuer && o.issuer) footTop -= 20 * scale;
    if (contentY > footTop) warnings.push('footer-tight');

    /* 7) التوقيع والختم */
    var footY = Math.max(contentY + 20 * scale, footTop);
    var sigX = dir === 'rtl' ? cx + contentW * 0.25 : cx - contentW * 0.25;
    var sealX = dir === 'rtl' ? cx - contentW * 0.25 : cx + contentW * 0.25;

    if (o.showSig) {
      var sigTop = footY;
      if (o.images.sig) {
        var sh = 54 * scale, sw = sh * (o.images.sig.width / o.images.sig.height);
        var maxSw = 200 * scale;
        if (sw > maxSw) { sw = maxSw; sh = sw * (o.images.sig.height / o.images.sig.width); }
        if (!dry) ctx.drawImage(o.images.sig, sigX - sw / 2, sigTop, sw, sh);
        sigTop += sh + 4 * scale;
      } else {
        sigTop += 40 * scale;
      }
      if (!dry) {
        ctx.strokeStyle = hexA(t.ink, 0.5); ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sigX - 115 * scale, sigTop + 2 * scale);
        ctx.lineTo(sigX + 115 * scale, sigTop + 2 * scale);
        ctx.stroke();
        var sigMaxW = 224 * scale;
        var sigName = o.teacher || '—';
        var sigSize = 18 * scale, sigGuard = 0;
        setFont(sigSize, 800);
        while (ctx.measureText(sigName).width > sigMaxW && sigSize > 10 * scale && sigGuard++ < 40) {
          sigSize -= 0.8 * scale;
          setFont(sigSize, 800);
        }
        ctx.fillStyle = t.ink;
        ctx.fillText(sigName, sigX, sigTop + 24 * scale);
        var roleSize = 13.5 * scale, roleGuard = 0;
        setFont(roleSize, 600);
        while (ctx.measureText(o.sigRole || '').width > sigMaxW && roleSize > 8 * scale && roleGuard++ < 40) {
          roleSize -= 0.6 * scale;
          setFont(roleSize, 600);
        }
        ctx.fillStyle = hexA(t.ink, 0.6);
        ctx.fillText(o.sigRole || '', sigX, sigTop + 43 * scale);
      }
    }

    if (o.showSeal) {
      /* الختم لا يخرج أبدًا عن شريط التوقيع ولا يلمس التوقيع */
      var r = Math.min(80 * (o.sealScale || 1) * scale, Math.min(footH * 0.6, contentW * 0.17));
      if (o.images.seal) {
        var ih = r * 2, iw = ih * (o.images.seal.width / o.images.seal.height);
        if (!dry) {
          ctx.save();
          ctx.globalAlpha = 0.96;
          if (o.sealColor) {
            var off = tintedSeal(o.images.seal, o.sealColor);
            ctx.drawImage(off, sealX - iw / 2, footY + (footH - ih) / 2, iw, ih);
          } else {
            ctx.drawImage(o.images.seal, sealX - iw / 2, footY + (footH - ih) / 2, iw, ih);
          }
          ctx.restore();
        }
      } else if (!dry) {
        var sealTheme = o.sealColor ? { ink: o.sealColor, accent: o.sealColor } : t;
        drawSeal(ctx, sealX, footY + footH / 2 - 4 * scale, r, sealTheme, o.sealStyle || 'classic', o.sealLabels || SEAL_LABELS[o.lang || 'ar'] || SEAL_LABELS.ar, fam);
      }
    }

    /* 8) سطر الجهة المُصدرة */
    if (o.showIssuer && o.issuer) {
      setFont(14 * scale, 600);
      ctx.fillStyle = hexA(t.ink, 0.7);
      ctx.textAlign = 'center';
      if (!dry) ctx.fillText(o.issuer, cx, bandTop - 10 * scale);
      ctx.textAlign = 'center';
    }

    /* 9) رمز QR والتاريخان */
    if (o.showQR && o.images && o.images.qr) {
      var qx = cx - qs / 2;
      var qy = bandTop + (bandH - qrBlockH) / 2 + (qrBlockH - qs - (o.qrCaption ? 22 * scale : 0) - (o.qrSite ? 20 * scale : 0) - 6 * scale) / 2;
      if (!dry) {
        ctx.save();
        ctx.fillStyle = '#ffffff';
        roundRect(ctx, qx - 5 * scale, qy - 5 * scale, qs + 10 * scale, qs + 10 * scale, 6 * scale);
        ctx.fill();
        ctx.strokeStyle = hexA(t.ink, 0.16); ctx.lineWidth = 1.2;
        roundRect(ctx, qx - 5 * scale, qy - 5 * scale, qs + 10 * scale, qs + 10 * scale, 6 * scale);
        ctx.stroke();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(o.images.qr, qx, qy, qs, qs);
        ctx.imageSmoothingEnabled = true;
        ctx.textAlign = 'center';
        var ty = qy + qs + 17 * scale;
        var capMax = Math.min(contentW, 520 * scale);
        if (o.qrCaption) {
          var cSize = 13.5 * scale, cGuard = 0;
          setFont(cSize, 700);
          while (ctx.measureText(o.qrCaption).width > capMax && cSize > 8 * scale && cGuard++ < 40) {
            cSize -= 0.5 * scale;
            setFont(cSize, 700);
          }
          ctx.fillStyle = t.ink;
          ctx.fillText(o.qrCaption, cx, ty);
          ty += 18 * scale;
        }
        if (o.qrSite) {
          var sSize = 12.5 * scale, sGuard = 0;
          setFont(sSize, 700);
          while (ctx.measureText(o.qrSite).width > capMax && sSize > 8 * scale && sGuard++ < 40) {
            sSize -= 0.5 * scale;
            setFont(sSize, 700);
          }
          ctx.fillStyle = hexA(t.ink, 0.7);
          ctx.fillText(o.qrSite, cx, ty);
        }
        ctx.restore();
        /* صندوق الرمز + سطر الشرح: بيستخدم كمنطقة رابط قابل للضغط في PDF */
        qrBox = {
          x: qx - 6 * scale,
          y: qy - 6 * scale,
          w: qs + 12 * scale,
          h: (ty + (o.qrSite ? 8 * scale : 4 * scale)) - (qy - 6 * scale)
        };
      }
    }

    if (o.showDates) {
      var dlab = o.dateLabels || { hijri: '', greg: '' };
      if (!dry) {
        var dy = bandTop + bandH / 2 + 4 * scale;
        var qrHalf = (o.showQR && o.images && o.images.qr) ? qs / 2 + 14 * scale : 0;
        var availD = W / 2 - padX - qrHalf - 10 * scale;
        function dateBlock(label, value, anchorX, align) {
          var txt = (label ? label + ': ' : '') + (value || '');
          if (!txt.trim()) return;
          var size = 14 * scale, guard = 0;
          setFont(size, 700, famBody.body);
          while (ctx.measureText(txt).width > availD && size > 9 * scale && guard++ < 40) {
            size -= 0.5 * scale;
            setFont(size, 700, famBody.body);
          }
          ctx.fillStyle = hexA(t.ink, 0.72);
          ctx.textAlign = align;
          if (ctx.measureText(txt).width <= availD) {
            ctx.fillText(txt, anchorX, dy);
          } else {
            /* سطرين: التسمية فوق والقيمة تحت، عشان مايتصادمش مع رمز QR */
            ctx.fillText(label || '', anchorX, dy - size * 0.66);
            var vs = size, vGuard = 0;
            setFont(vs, 700, famBody.body);
            while (ctx.measureText(value || '').width > availD && vs > 8 * scale && vGuard++ < 40) {
              vs -= 0.5 * scale;
              setFont(vs, 700, famBody.body);
            }
            ctx.fillText(value || '', anchorX, dy + vs * 0.86);
          }
        }
        dateBlock(dlab.hijri, o.hijri, W - padX, 'right');
        dateBlock(dlab.greg, o.greg, padX, 'left');
        ctx.textAlign = 'center';
      }
    }

    var used = (bandTop + bandH) - top;
    return { used: used, available: bottomLimit - top, contentEnd: contentY, footTop: footTop, warnings: warnings, qrBox: qrBox };
  }

  /* كاش لصورة الختم الملوّنة: كان يتعمل canvas جديد لكل شهادة في التوليد بالجملة */
  var tintCache = { img: null, color: '', canvas: null };
  function tintedSeal(img, color) {
    if (tintCache.img === img && tintCache.color === color && tintCache.canvas) return tintCache.canvas;
    var off = document.createElement('canvas');
    off.width = img.width; off.height = img.height;
    var octx = off.getContext('2d');
    octx.drawImage(img, 0, 0);
    octx.globalCompositeOperation = 'source-in';
    octx.fillStyle = color;
    octx.fillRect(0, 0, off.width, off.height);
    tintCache = { img: img, color: color, canvas: off };
    return off;
  }

  function render(canvas, o) {
    var S = SIZES[o.orientation] || SIZES.landscape;
    canvas.width = S.w;
    canvas.height = S.h;
    var ctx = canvas.getContext('2d');
    /* بحث تدريجي: خشن ثم دقيق — نفس النتيجة وبعدد مرات رسم أقل بكتير */
    var STEP = 0.02, MAXI = 44; /* 1.3 ثم ينزل 0.02 حتى 0.42 — عشان ما يحصلش تداخل في أي حالة متطرفة */
    function scaleAt(i) { return 1.3 - STEP * i; }
    function fitsAt(i) {
      var d = paint(ctx, S.w, S.h, o, scaleAt(i), true);
      return { ok: d.used <= d.available && d.contentEnd <= d.footTop - 8, dry: d };
    }
    var chosen = null, result = null;
    var coarseHit = -1;
    for (var ci = 0; ci <= MAXI; ci += 5) {
      if (fitsAt(ci).ok) { coarseHit = ci; break; }
    }
    if (coarseHit >= 0) {
      var from = Math.max(0, coarseHit - 4);
      for (var fi = from; fi <= coarseHit; fi++) {
        var f = fitsAt(fi);
        if (f.ok) { chosen = scaleAt(fi); result = f.dry; break; }
      }
    }
    if (chosen === null) { chosen = 0.42; result = paint(ctx, S.w, S.h, o, 0.42, true); }
    /* توزيع الفراغ الزيادة: ننزّل المحتوى شوية بدل ما يتكدّس فوق */
    var spare = Math.max(0, result.footTop - result.contentEnd);
    var unit = Math.min(S.w, S.h);
    var gapCount = 5; /* بعد العنوان، بعد الاسم، وبين الفقرات، وقبل التوقيع */
    var gapExtra = Math.min(spare / (gapCount + 1), unit * 0.045);
    var offset = Math.min(Math.max(0, spare - gapExtra * gapCount) * 0.28, unit * 0.045);
    var opts = Object.assign({}, o, { offset: offset, gapExtra: gapExtra });
    var out = paint(ctx, S.w, S.h, opts, chosen, true);
    var guard = 0;
    while (out.contentEnd > out.footTop - 2 && guard++ < 10) {
      gapExtra *= 0.6; offset *= 0.6;
      opts = Object.assign({}, o, { offset: offset, gapExtra: gapExtra });
      out = paint(ctx, S.w, S.h, opts, chosen, true);
    }
    out = paint(ctx, S.w, S.h, opts, chosen, false);
    if (out.contentEnd > out.footTop - 2) out.warnings.push('overflow');
    return { scale: chosen, warnings: out.warnings.concat(result.warnings), used: out.used, available: out.available, offset: offset, gapExtra: gapExtra, qrBox: out.qrBox || result.qrBox || null };
  }

  window.Cert = {
    SIZES: SIZES,
    THEMES: THEMES,
    FRAMES: FRAMES,
    SEALS: SEALS,
    BADGES: BADGES,
    drawBadge: drawBadge,
    drawFrame: drawFrame,
    MEDALLIONS: MEDALLIONS,
    MEDALLION_LABELS: MEDALLION_LABELS,
    drawMedallion: drawMedallion,
    SEAL_LABELS: SEAL_LABELS,
    drawSeal: drawSeal,
    themeOf: themeOf,
    render: render
  };
})();
