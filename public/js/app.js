(function () {
  'use strict';
  var I = window.I18N;
  var lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'de';
  var $ = function (id) { return document.getElementById(id); };
  var t = function (k) { return I[lang][k] !== undefined ? I[lang][k] : k; };
  var S = { type: 'ring', metal: 'rg', stone: 'br', carat: 1, budget: 4, consent: false, files: [], tried: false, busy: false };
  var started = Date.now();

  var METALS = [['yg', '#D9B25C', '#D4AE5C'], ['wg', '#E6E6E8', '#DADADD'], ['rg', '#DDA08E', '#D99A87'], ['pt', '#BFC4CF', '#B9BEC8'], ['sv', '#CDD0D6', '#C4C7CD']];
  var TYPES = ['engage', 'wedding', 'ring', 'brace', 'ear', 'neck'];
  var STONES = ['br', 'ov', 'pr', 'em'];
  var CARATS = [0.3, 0.5, 1, 1.5, 2];
  var BUDGETS = [0, 1, 2, 3, 4, 5, 6];
  var SHAPES = {
    br: { d: 'M-40 0 A40 40 0 1 0 40 0 A40 40 0 1 0 -40 0 Z', f: 'M-18 0 A18 18 0 1 0 18 0 A18 18 0 1 0 -18 0 Z M18 0 L40 0 M12.7 12.7 L28.3 28.3 M0 18 L0 40 M-12.7 12.7 L-28.3 28.3 M-18 0 L-40 0 M-12.7 -12.7 L-28.3 -28.3 M0 -18 L0 -40 M12.7 -12.7 L28.3 -28.3' },
    ov: { d: 'M-30 0 A30 42 0 1 0 30 0 A30 42 0 1 0 -30 0 Z', f: 'M-12 0 A12 20 0 1 0 12 0 A12 20 0 1 0 -12 0 Z M12 0 L30 0 M-12 0 L-30 0 M0 20 L0 42 M0 -20 L0 -42 M8.5 14 L21 30 M-8.5 14 L-21 30 M8.5 -14 L21 -30 M-8.5 -14 L-21 -30' },
    pr: { d: 'M-34 -34 H34 V34 H-34 Z', f: 'M-16 -16 H16 V16 H-16 Z M16 16 L34 34 M-16 16 L-34 34 M-16 -16 L-34 -34 M16 -16 L34 -34' },
    em: { d: 'M-18 -38 H18 L28 -28 V28 L18 38 H-18 L-28 28 V-28 Z', f: 'M-12 -24 H12 L18 -18 V18 L12 24 H-12 L-18 18 V-18 Z M-28 -28 L-18 -18 M28 -28 L18 -18 M28 28 L18 18 M-28 28 L-18 18' }
  };
  var RING = 'M110 250 A90 90 0 1 0 290 250 A90 90 0 1 0 110 250 Z';
  var GEO = {
    engage: { d: RING, w: 14, dash: 'none', d2: 'M0 0', s1: [200, 128], s2: null, base: 1.05 },
    wedding: { d: RING, w: 18, dash: 'none', d2: 'M0 0', s1: [200, 128], s2: null, base: 0.5 },
    ring: { d: RING, w: 14, dash: 'none', d2: 'M0 0', s1: [200, 128], s2: null, base: 1 },
    neck: { d: 'M50 80 Q200 340 350 80', w: 4, dash: '9 5', d2: 'M200 210 V226', s1: [200, 268], s2: null, base: 0.8 },
    ear: { d: 'M130 56 V150 M270 56 V150', w: 4, dash: 'none', d2: 'M0 0', s1: [130, 194], s2: [270, 194], base: 0.7 },
    brace: { d: 'M50 220 A150 70 0 1 0 350 220 A150 70 0 1 0 50 220 Z', w: 12, dash: 'none', d2: 'M0 0', s1: [200, 290], s2: null, base: 0.62 }
  };
  var CM = { '0.3': 0.8, '0.5': 0.9, '1': 1, '1.5': 1.1, '2': 1.2 };
  var metalC = function (id) { return METALS.filter(function (m) { return m[0] === id; })[0][1]; };
  var heroC = function (id) { return METALS.filter(function (m) { return m[0] === id; })[0][2]; };
  var fmtCt = function (c) { return (lang === 'de' ? String(c).replace('.', ',') : String(c)) + '\u00A0ct'; };

  function mkBtn(label, on, onclick, dot) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'opt'; b.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (dot) { var s = document.createElement('span'); s.className = 'dot'; s.style.background = dot; b.appendChild(s); }
    b.appendChild(document.createTextNode(label));
    b.addEventListener('click', onclick);
    return b;
  }
  function fill(id, items) { var el = $(id); el.textContent = ''; items.forEach(function (x) { el.appendChild(x); }); }

  function renderOptions() {
    fill('gTypeRow', TYPES.map(function (k) { return mkBtn(t('type_' + k), S.type === k, function () { S.type = k; render(); }); }));
    fill('gMetalRow', METALS.map(function (m) { return mkBtn(t('metal_' + m[0]), S.metal === m[0], function () { S.metal = m[0]; render(); }, m[1]); }));
    fill('gStoneRow', STONES.map(function (k) { return mkBtn(t('stone_' + k), S.stone === k, function () { S.stone = k; render(); }); }));
    fill('gCaratRow', CARATS.map(function (c) { return mkBtn(fmtCt(c), S.carat === c, function () { S.carat = c; render(); }); }));
    fill('gBudgetRow', BUDGETS.map(function (k) { return mkBtn(t('bud_' + k), S.budget === k, function () { S.budget = k; render(); }); }));
    var hs = $('heroSw'); hs.textContent = '';
    METALS.forEach(function (m) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'sw';
      b.setAttribute('aria-label', t('metal_' + m[0])); b.setAttribute('aria-pressed', S.metal === m[0] ? 'true' : 'false');
      var s = document.createElement('span'); s.style.background = m[2]; b.appendChild(s);
      b.addEventListener('click', function () { S.metal = m[0]; render(); }); hs.appendChild(b);
    });
  }
  function summaryText() {
    var eng = $('eng').value.trim();
    var parts = [t('type_' + S.type), t('metal_' + S.metal), t('stone_' + S.stone) + ', ' + fmtCt(S.carat)];
    if (eng) parts.push(t('sumEng') + ' \u201E' + eng + '\u201C');
    return parts.join(' \u00B7 ');
  }
  function renderPreview() {
    var G = GEO[S.type], sc = G.base * CM[String(S.carat)], sr = 40 * sc + 5, c = metalC(S.metal), sh = SHAPES[S.stone];
    var pd = $('pD'); pd.setAttribute('d', G.d); pd.setAttribute('stroke', c); pd.setAttribute('stroke-width', G.w); pd.setAttribute('stroke-dasharray', G.dash);
    var p2 = $('pD2'); p2.setAttribute('d', G.d2); p2.setAttribute('stroke', c);
    var c1 = $('c1'); c1.setAttribute('cx', G.s1[0]); c1.setAttribute('cy', G.s1[1]); c1.setAttribute('r', sr); c1.setAttribute('stroke', c);
    var c2 = $('c2'); c2.setAttribute('cx', G.s2 ? G.s2[0] : 0); c2.setAttribute('cy', G.s2 ? G.s2[1] : 0); c2.setAttribute('r', G.s2 ? sr : 0); c2.setAttribute('stroke', c);
    [['st1', G.s1], ['st2', G.s2]].forEach(function (x) {
      var g = $(x[0]); g.setAttribute('transform', x[1] ? 'translate(' + x[1][0] + ' ' + x[1][1] + ') scale(' + sc + ')' : 'translate(0 0) scale(0)');
      g.querySelector('.sD').setAttribute('d', sh.d); g.querySelector('.sF').setAttribute('d', sh.f);
    });
    $('engShow').textContent = $('eng').value.trim();
    $('summary').textContent = summaryText();
    $('heroBand').setAttribute('stroke', heroC(S.metal)); $('heroProng').setAttribute('fill', heroC(S.metal));
    $('heroName').textContent = t('metal_' + S.metal);
  }
  function render() { renderOptions(); renderPreview(); }

  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    document.querySelectorAll('[data-i18n-ph]').forEach(function (el) { el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph'))); });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
    document.querySelectorAll('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang ? 'true' : 'false'); });
    document.title = t('title');
    var md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute('content', t('desc'));
    document.querySelectorAll('[data-keeplang]').forEach(function (a) { var h = a.getAttribute('href').split('?')[0]; a.setAttribute('href', lang === 'en' ? h + '?lang=en' : h); });
    var wa = 'https://wa.me/4915679095578?text=' + encodeURIComponent(t('waText'));
    $('waLink').href = wa; $('waFloat').href = wa;
    renderFiles(); validate(false); render();
    var u = new URL(location.href); if (lang === 'en') u.searchParams.set('lang', 'en'); else u.searchParams.delete('lang');
    history.replaceState(null, '', u.toString());
  }
  document.querySelectorAll('[data-lang]').forEach(function (b) { b.addEventListener('click', function () { lang = b.getAttribute('data-lang'); applyLang(); }); });
  document.querySelectorAll('.tile').forEach(function (a) { a.addEventListener('click', function () { S.type = a.getAttribute('data-type'); render(); }); });

  // Bilder im Browser verkleinern: schnelleres Senden, das Größenlimit wird nie erreicht
  function shrink(file, maxSide, quality) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var r = Math.min(1, maxSide / Math.max(img.width, img.height)), w = Math.round(img.width * r), h = Math.round(img.height * r);
        var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        var cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, h); cx.drawImage(img, 0, 0, w, h);
        cv.toBlob(function (bl) { URL.revokeObjectURL(url); bl ? resolve(bl) : reject(); }, 'image/jpeg', quality);
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(); };
      img.src = url;
    });
  }
  function renderFiles() {
    var ul = $('files'); ul.textContent = '';
    S.files.forEach(function (f, i) {
      var li = document.createElement('li'), sp = document.createElement('span'), bt = document.createElement('button');
      sp.textContent = f.name; bt.type = 'button'; bt.textContent = '\u00D7'; bt.setAttribute('aria-label', t('upRemove') + ': ' + f.name);
      bt.addEventListener('click', function () { S.files.splice(i, 1); renderFiles(); });
      li.appendChild(sp); li.appendChild(bt); ul.appendChild(li);
    });
  }
  $('upl').addEventListener('change', function (e) {
    var input = e.target, list = Array.prototype.slice.call(input.files || []), msg = '', chain = Promise.resolve();
    list.forEach(function (f) {
      chain = chain.then(function () {
        if (S.files.length >= 5) { msg = t('upMax'); return; }
        return shrink(f, 1400, 0.8).then(function (bl) { S.files.push({ name: f.name.replace(/\.[^.]+$/, '') + '.jpg', blob: bl }); }, function () { msg = t('upBad'); });
      });
    });
    chain.then(function () { $('upErr').textContent = msg; renderFiles(); input.value = ''; });
  });

  var mailOk = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); };
  function validate(show) {
    var n = $('f1').value.trim().length >= 2, p = $('f2').value.replace(/\D/g, '').length >= 6, m = mailOk($('f3').value), c = S.consent;
    var s = show || S.tried;
    $('eName').textContent = s && !n ? t('errName') : ''; $('ePhone').textContent = s && !p ? t('errPhone') : '';
    $('eMail').textContent = s && !m ? t('errMail') : ''; $('eCons').textContent = s && !c ? t('errCons') : '';
    $('cons').classList.toggle('bad', s && !c);
    return n && p && m && c;
  }
  $('cons').addEventListener('click', function () { S.consent = !S.consent; this.setAttribute('aria-checked', S.consent ? 'true' : 'false'); validate(false); });
  ['f1', 'f2', 'f3'].forEach(function (id) { $(id).addEventListener('input', function () { validate(false); }); });
  $('eng').addEventListener('input', renderPreview);
  $('form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (S.busy) return;
    S.tried = true;
    if (!validate(true)) { return; }
    S.busy = true; $('submit').disabled = true; $('submit').textContent = t('sending'); $('eSend').textContent = '';
    var fd = new FormData();
    fd.append('lang', lang); fd.append('name', $('f1').value.trim()); fd.append('phone', $('f2').value.trim()); fd.append('email', $('f3').value.trim());
    fd.append('type', t('type_' + S.type)); fd.append('metal', t('metal_' + S.metal)); fd.append('stone', t('stone_' + S.stone)); fd.append('carat', fmtCt(S.carat));
    fd.append('budget', t('bud_' + S.budget)); fd.append('engraving', $('eng').value.trim()); fd.append('desc', $('desc').value.trim());
    fd.append('consent', t('consent')); fd.append('website', $('hp').value); fd.append('elapsed', String(Date.now() - started));
    S.files.forEach(function (f) { fd.append('images', f.blob, f.name); });
    fetch('/api/anfrage', { method: 'POST', body: fd })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.ok) throw new Error('send'); }); })
      .then(function () { $('sendBox').hidden = true; var th = $('thanks'); th.hidden = false; th.setAttribute('tabindex', '-1'); th.focus(); })
      .catch(function () { $('eSend').textContent = t('fail'); $('submit').disabled = false; $('submit').textContent = t('submit'); S.busy = false; });
  });

  applyLang();
})();
