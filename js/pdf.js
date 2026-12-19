/* PDF-lite — تحويل صورة الشهادة إلى ملف PDF بصفحة واحدة، دون أي مكتبات خارجية */
(function () {
  function strBytes(s) {
    var b = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 0xff;
    return b;
  }

  function build(jpeg, imgW, imgH, pageW, pageH) {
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

    obj(1, ['<< /Type /Catalog /Pages 2 0 R >>']);
    obj(2, ['<< /Type /Pages /Kids [3 0 R] /Count 1 >>']);
    obj(3, ['<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pageW + ' ' + pageH + '] ' +
      '/Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>']);

    offsets[4] = total;
    pushStr('4 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + imgW + ' /Height ' + imgH +
      ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpeg.length + ' >>\nstream\n');
    push(jpeg);
    pushStr('\nendstream\nendobj\n');

    var content = 'q\n' + pageW + ' 0 0 ' + pageH + ' 0 0 cm\n/Im0 Do\nQ\n';
    obj(5, ['<< /Length ' + content.length + ' >>\nstream\n', content, '\nendstream']);

    var xrefPos = total;
    var count = 6;
    var xref = 'xref\n0 ' + count + '\n0000000000 65535 f \n';
    for (var i = 1; i < count; i++) {
      var off = String(offsets[i] || 0);
      while (off.length < 10) off = '0' + off;
      xref += off + ' 00000 n \n';
    }
    pushStr(xref);
    pushStr('trailer\n<< /Size ' + count + ' /Root 1 0 R >>\nstartxref\n' + xrefPos + '\n%%EOF\n');

    return new Blob(parts, { type: 'application/pdf' });
  }

  /* canvas -> Blob PDF */
  function fromCanvas(canvas, orientation) {
    var mime = 'image/jpeg';
    return new Promise(function (res, rej) {
      canvas.toBlob(function (blob) {
        if (!blob) { rej(new Error('no-blob')); return; }
        blob.arrayBuffer().then(function (ab) {
          var jpeg = new Uint8Array(ab);
          var landscape = orientation === 'landscape';
          var pw = landscape ? 842 : 595;
          var ph = landscape ? 595 : 842;
          res(build(jpeg, canvas.width, canvas.height, pw, ph));
        }).catch(rej);
      }, mime, 0.92);
    });
  }

  window.PdfLite = { fromCanvas: fromCanvas };
})();
