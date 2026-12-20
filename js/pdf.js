/* PDF-lite — تحويل صورة/صور الشهادة إلى ملف PDF (صفحة لكل شهادة) دون أي مكتبات خارجية */
(function () {
  function strBytes(s) {
    var b = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 0xff;
    return b;
  }

  /* pages: [{ jpeg: Uint8Array, imgW, imgH, pageW, pageH }] */
  function build(pages) {
    var parts = [];
    var offsets = [];
    var total = 0;

    function push(u8) { parts.push(u8); total += u8.length; }
    function pushStr(s) { push(strBytes(s)); }

    pushStr('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

    function obj(n, bodyParts) {
      offsets[n] = total;
      pushStr(n + ' 0 obj\n');
      bodyParts.forEach(function (p) {
        if (typeof p === 'string') pushStr(p); else push(p);
      });
      pushStr('\nendobj\n');
    }

    var count = pages.length;
    var kids = [];
    for (var i = 0; i < count; i++) kids.push((3 + i * 3) + ' 0 R');

    obj(1, ['<< /Type /Catalog /Pages 2 0 R >>']);
    obj(2, ['<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + count + ' >>']);

    pages.forEach(function (pg, i) {
      var pageObj = 3 + i * 3, imgObj = 4 + i * 3, cntObj = 5 + i * 3;

      obj(pageObj, ['<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pg.pageW + ' ' + pg.pageH + '] ' +
        '/Resources << /XObject << /Im0 ' + imgObj + ' 0 R >> >> /Contents ' + cntObj + ' 0 R >>']);

      offsets[imgObj] = total;
      pushStr(imgObj + ' 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + pg.imgW + ' /Height ' + pg.imgH +
        ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + pg.jpeg.length + ' >>\nstream\n');
      push(pg.jpeg);
      pushStr('\nendstream\nendobj\n');

      var content = 'q\n' + pg.pageW + ' 0 0 ' + pg.pageH + ' 0 0 cm\n/Im0 Do\nQ\n';
      obj(cntObj, ['<< /Length ' + content.length + ' >>\nstream\n', content, '\nendstream']);
    });

    var xrefPos = total;
    var n = 2 + count * 3 + 1;
    var xref = 'xref\n0 ' + n + '\n0000000000 65535 f \n';
    for (var i2 = 1; i2 < n; i2++) {
      var off = String(offsets[i2] || 0);
      while (off.length < 10) off = '0' + off;
      xref += off + ' 00000 n \n';
    }
    pushStr(xref);
    pushStr('trailer\n<< /Size ' + n + ' /Root 1 0 R >>\nstartxref\n' + xrefPos + '\n%%EOF\n');

    return new Blob(parts, { type: 'application/pdf' });
  }

  function pageSize(orientation) {
    var landscape = orientation === 'landscape';
    return landscape ? { w: 842, h: 595 } : { w: 595, h: 842 };
  }

  function canvasJpeg(canvas) {
    return new Promise(function (res, rej) {
      canvas.toBlob(function (blob) {
        if (!blob) { rej(new Error('no-blob')); return; }
        blob.arrayBuffer().then(function (ab) {
          res({ jpeg: new Uint8Array(ab), imgW: canvas.width, imgH: canvas.height });
        }).catch(rej);
      }, 'image/jpeg', 0.92);
    });
  }

  /* canvas واحد ← PDF صفحة واحدة */
  function fromCanvas(canvas, orientation) {
    var ps = pageSize(orientation);
    return canvasJpeg(canvas).then(function (c) {
      return build([{ jpeg: c.jpeg, imgW: c.imgW, imgH: c.imgH, pageW: ps.w, pageH: ps.h }]);
    });
  }

  /* عدة canvas ← PDF متعدد الصفحات، صفحة لكل شهادة */
  function fromCanvases(canvases, orientation) {
    var ps = pageSize(orientation);
    return canvases.reduce(function (chain, c) {
      return chain.then(function (acc) {
        return canvasJpeg(c).then(function (j) {
          acc.push({ jpeg: j.jpeg, imgW: j.imgW, imgH: j.imgH, pageW: ps.w, pageH: ps.h });
          return acc;
        });
      });
    }, Promise.resolve([])).then(build);
  }

  /* صور JPEG جاهزة [{jpeg, imgW, imgH}] ← PDF متعدد الصفحات */
  function fromJpegs(items, orientation) {
    var ps = pageSize(orientation);
    var pages = items.map(function (it) {
      return { jpeg: it.jpeg, imgW: it.imgW, imgH: it.imgH, pageW: ps.w, pageH: ps.h };
    });
    return Promise.resolve(build(pages));
  }

  window.PdfLite = { fromCanvas: fromCanvas, fromCanvases: fromCanvases, fromJpegs: fromJpegs };
})();
