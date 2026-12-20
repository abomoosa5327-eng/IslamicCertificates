/* تصدير جماعي: ملف ZIP بدون مكتبات خارجية (تخزين مباشر)، وأدوات مساعدة */
(function () {
  var CRC_TABLE = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[n] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    var c = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function u16(n) { return [n & 0xFF, (n >>> 8) & 0xFF]; }
  function u32(n) { return [n & 0xFF, (n >>> 8) & 0xFF, (n >>> 16) & 0xFF, (n >>> 24) & 0xFF]; }

  function dosTime(d) {
    var time = ((d.getHours() & 0x1F) << 11) | ((d.getMinutes() & 0x3F) << 5) | ((Math.floor(d.getSeconds() / 2)) & 0x1F);
    var date = (((d.getFullYear() - 1980) & 0x7F) << 9) | (((d.getMonth() + 1) & 0x0F) << 5) | (d.getDate() & 0x1F);
    return { time: time, date: date };
  }

  /* files: [{ name: 'شهادة فلان.png', data: Uint8Array }] */
  function zip(files) {
    var enc = new TextEncoder();
    var now = new Date();
    var dt = dosTime(now);
    var chunks = [];
    var central = [];
    var offset = 0;

    files.forEach(function (f) {
      var nameBytes = enc.encode(f.name);
      var crc = crc32(f.data);
      var size = f.data.length;
      var local = [].concat(
        [0x50, 0x4B, 0x03, 0x04],
        u16(20),            /* version needed */
        u16(0x0800),        /* flags: UTF-8 names */
        u16(0),             /* method: store */
        u16(dt.time), u16(dt.date),
        u32(crc), u32(size), u32(size),
        u16(nameBytes.length), u16(0)
      );
      var localHead = new Uint8Array(local);
      chunks.push(localHead, nameBytes, f.data);

      var cen = [].concat(
        [0x50, 0x4B, 0x01, 0x02],
        u16(20), u16(20), u16(0x0800), u16(0),
        u16(dt.time), u16(dt.date),
        u32(crc), u32(size), u32(size),
        u16(nameBytes.length), u16(0), u16(0),
        u16(0), u16(0), u32(0),
        u32(offset)
      );
      central.push(new Uint8Array(cen), nameBytes);

      offset += localHead.length + nameBytes.length + size;
    });

    var centralSize = central.reduce(function (a, b) { return a + b.length; }, 0);
    var end = new Uint8Array([].concat(
      [0x50, 0x4B, 0x05, 0x06],
      u16(0), u16(0),
      u16(files.length), u16(files.length),
      u32(centralSize), u32(offset),
      u16(0)
    ));

    return new Blob(chunks.concat(central, [end]), { type: 'application/zip' });
  }

  function download(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 2000);
  }

  function blobBytes(blob) {
    return blob.arrayBuffer().then(function (ab) { return new Uint8Array(ab); });
  }

  function safeName(s) {
    return String(s || '').replace(/[\\/:*?"<>|\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 70);
  }

  window.CertExport = {
    zip: zip,
    download: download,
    blobBytes: blobBytes,
    safeName: safeName
  };
})();
