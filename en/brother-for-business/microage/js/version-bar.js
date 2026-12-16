/*
 * PROTOTYPE ONLY. Do not ship this file to brother.ca.
 *
 * The download icon of the black bar: makes a zip of the page on display, ready to use on its own.
 * The zip is made in the browser, on click, from the files online at that moment, so it always
 * matches the page. It holds the page without the bar, the files the page uses, and a README.txt.
 */
(function () {
  'use strict';
  var button = document.querySelector('.version-bar__download');
  if (!button) { return; }

  // What only serves the bar, with the comment above each part
  var BAR_PARTS = [
    /[ \t]*<!-- Prototype only: the black bar[^\n]*-->\r?\n[ \t]*<link [^>]*css\/version-bar\.css">\r?\n/,
    /<!-- Prototype only: not part of the page -->\r?\n<nav class="version-bar"[\s\S]*?<\/nav>\r?\n(\r?\n)?/,
    /<!-- Prototype only: the download icon[^\n]*-->\r?\n<script src="js\/version-bar\.js"><\/script>\r?\n/
  ];

  function withoutBar(html) {
    BAR_PARTS.forEach(function (part) { html = html.replace(part, ''); });
    if (html.indexOf('version-bar') !== -1) { throw new Error('part of the version bar is left in the page'); }
    return html;
  }

  function readme() {
    return [
      'Brother Preferred Partner landing page',
      document.title.split(' | ')[0] + ', full width version',
      'Downloaded from ' + location.origin + location.pathname,
      '',
      'Open index.html in a browser to see the page. It needs an internet connection for jQuery and',
      'the Catamaran font.',
      '',
      'index.html               the page, laid out on the CMS\'s 12-column grid',
      'css/partner-lp.css       the styles of the page, all scoped under .bpp: the file to integrate.',
      '                         On its own, it gives the standard version',
      'css/full-width.css       the full width version: the coloured bands across the whole screen',
      '                         and rounded corners. Loaded last, after partner-lp.css. Remove its',
      '                         <link> from index.html to go back to the standard version',
      'css/brotherca-base.css   PROTOTYPE ONLY: stands in for the grid and the global styles that',
      '                         brother.ca already provides. Do not ship it',
      'js/partner-lp.js         the behaviour of the page. Needs jQuery only; the comment at the top',
      '                         shows the RequireJS wrapper for brother.ca',
      'assets/                  logos and images',
      '',
      '- The contact form is simulated: it checks the fields and shows the thank-you message, but',
      '  sends nothing.',
      '- The page carries a "noindex" tag: remove it when the page goes live.',
      '',
      'Tracking (Google Tag Manager)',
      '- The GTM snippet is in the <head> and right after <body>, with a placeholder container ID,',
      '  GTM-XXXXXXX: replace it with the real one (find and replace). Until then the browser',
      '  reports gtm.js as not found (404), which is expected. If brother.ca already loads GTM on',
      '  every page, keep the site\'s snippet and drop the page\'s.',
      '- js/partner-lp.js (section 6) pushes these events to window.dataLayer, each with',
      '  lp_partner ("jbm", "microage"...):',
      '    lp_hero_view        arrival on the page, the hero on screen (once)',
      '    lp_scroll_50        scrolled to the middle of the page (once)',
      '    lp_address_expand   a branch\'s address opened with the red +; lp_branch',
      '    lp_shop_click       a "Shop Now" link',
      '    lp_contact_click    the hero\'s "Contact Us" button',
      '    lp_phone_click      a phone number; lp_phone_id ("hero", "contact-list", "thank-you",',
      '                        "branch-goderich"...)',
      '    lp_form_submit      the form was sent; lp_customer_type ("transactional", "contractual"',
      '                        or "not_answered")',
      '- The tracked links and buttons carry data-track-* attributes in index.html.',
      '- No personal data is pushed: nothing the visitor types.',
      '- To see the events: open the browser\'s console and type dataLayer.',
      ''
    ].join('\r\n');
  }

  // The files a page or a stylesheet refers to on this site, as full addresses
  function references(text, base) {
    var found = [];
    text.replace(/(?:src|href)="([^"#]+)"|url\("([^"]+)"\)/g, function (match, attribute, cssUrl) {
      var url = attribute || cssUrl;
      if (!/^([a-z]+:|\/\/)/i.test(url)) { found.push(new URL(url, base).href); }
    });
    return found;
  }

  function get(url) {
    // no-cache: asks the site whether its copy changed, so the zip never holds an old file
    return fetch(url, { cache: 'no-cache' }).then(function (response) {
      if (!response.ok) { throw new Error(response.status + ' ' + url); }
      return response.arrayBuffer();
    }).then(function (buffer) { return new Uint8Array(buffer); });
  }

  // Every file of the zip, as { path: bytes }
  function collect() {
    var encoder = new TextEncoder();
    var decoder = new TextDecoder();
    var page = location.origin + location.pathname;
    var folder = new URL('.', page).href;
    var files = {};

    function add(url) {
      var path = decodeURIComponent(url.slice(folder.length));
      if (url.indexOf(folder) !== 0) { throw new Error('outside the page\'s folder: ' + url); }
      if (files[path]) { return null; }
      files[path] = true;   // being fetched
      return get(url).then(function (bytes) {
        files[path] = bytes;
        if (!/\.css$/.test(path)) { return null; }
        return Promise.all(references(decoder.decode(bytes), url).map(add));
      });
    }

    return get(page).then(function (bytes) {
      var html = withoutBar(decoder.decode(bytes));
      files['index.html'] = encoder.encode(html);
      files['README.txt'] = encoder.encode(readme());
      return Promise.all(references(html, page).map(add));
    }).then(function () { return files; });
  }

  /* ---------- The zip itself: a plain archive, files stored as they are ---------- */
  var CRC_TABLE = [];
  for (var n = 0; n < 256; n += 1) {
    var c = n;
    for (var k = 0; k < 8; k += 1) { c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; }
    CRC_TABLE[n] = c >>> 0;
  }

  function crc32(bytes) {
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i += 1) { crc = CRC_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8); }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  // fields: [size in bytes, value] pairs, little-endian
  function record(fields) {
    var size = fields.reduce(function (total, field) { return total + field[0]; }, 0);
    var view = new DataView(new ArrayBuffer(size));
    var at = 0;
    fields.forEach(function (field) {
      if (field[0] === 2) { view.setUint16(at, field[1], true); } else { view.setUint32(at, field[1], true); }
      at += field[0];
    });
    return new Uint8Array(view.buffer);
  }

  function zip(files) {
    var now = new Date();
    var time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    var day = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    var parts = [];
    var directory = [];
    var offset = 0;
    var directorySize = 0;
    var paths = Object.keys(files).sort();

    paths.forEach(function (path) {
      var name = new TextEncoder().encode(path);
      var bytes = files[path];
      // version, UTF-8 names, stored, time, day, checksum, size twice, length of the name, no extra
      var common = [[2, 20], [2, 0x0800], [2, 0], [2, time], [2, day], [4, crc32(bytes)],
        [4, bytes.length], [4, bytes.length], [2, name.length], [2, 0]];
      var header = record([[4, 0x04034B50]].concat(common));
      var entry = record([[4, 0x02014B50], [2, 20]].concat(common, [[2, 0], [2, 0], [2, 0], [4, 0], [4, offset]]));
      parts.push(header, name, bytes);
      directory.push(entry, name);
      offset += header.length + name.length + bytes.length;
      directorySize += entry.length + name.length;
    });

    var end = record([[4, 0x06054B50], [2, 0], [2, 0], [2, paths.length], [2, paths.length],
      [4, directorySize], [4, offset], [2, 0]]);
    return new Blob(parts.concat(directory, [end]), { type: 'application/zip' });
  }

  var working = false;
  button.addEventListener('click', function () {
    if (working) { return; }
    working = true;
    collect().then(function (files) {
      var link = document.createElement('a');
      link.href = URL.createObjectURL(zip(files));
      link.download = button.getAttribute('data-zip') + '.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(function () { URL.revokeObjectURL(link.href); }, 60000);
    }).catch(function (error) {
      window.alert('The download did not work. Please reload the page and try again.\n\n' + error.message);
    }).then(function () { working = false; });
  });
})();
