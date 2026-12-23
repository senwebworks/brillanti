// Vercel-Funktion: nimmt die Anfrage samt Bildern entgegen und schickt sie per E-Mail an Sie.
// Keine Drittanbieter-App: nur Ihr eigenes Postfach (SMTP). Es wird nichts gespeichert.
const Busboy = require('busboy');
const nodemailer = require('nodemailer');

const MAX_FILES = 5;
const MAX_FILE_BYTES = 1.5 * 1024 * 1024;
const MAX_TOTAL_BYTES = 4 * 1024 * 1024;
const LIMITS = { name: 120, phone: 40, email: 200, short: 120, desc: 3000, consent: 600 };

function clean(v, max) {
  return String(v || '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);
}
function oneLine(v, max) { return clean(v, max).replace(/[\r\n]+/g, ' '); }

function parse(req) {
  return new Promise((resolve, reject) => {
    let bb;
    try { bb = Busboy({ headers: req.headers, limits: { files: MAX_FILES, fileSize: MAX_FILE_BYTES, fields: 30, fieldSize: 8000 } }); }
    catch (e) { return reject(new Error('bad')); }
    const fields = {}, files = [];
    let total = 0, tooBig = false;
    bb.on('field', (n, v) => { fields[n] = v; });
    bb.on('file', (n, stream, info) => {
      const chunks = [];
      stream.on('data', (c) => { total += c.length; if (total > MAX_TOTAL_BYTES) tooBig = true; else chunks.push(c); });
      stream.on('limit', () => { tooBig = true; });
      stream.on('end', () => {
        const buf = Buffer.concat(chunks);
        // nur echte JPEG-Dateien annehmen
        if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) files.push({ buf, name: info.filename });
      });
    });
    bb.on('error', reject);
    bb.on('close', () => (tooBig ? reject(new Error('big')) : resolve({ fields, files })));
    req.pipe(bb);
  });
}


const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Markengerechte Bestätigungs-E-Mail: Burgund, Champagner-Gold, Elfenbein; Serifen mit sicheren Ersatzschriften
function confirmationHtml(o) {
  const en = o.en;
  const L = en
    ? { hi: 'Dear ' + esc(o.first) + ',', h: 'We have received your request', p: 'Thank you for your trust. We will get back to you personally, usually within 24 to 48 hours, with a non-binding offer.', yours: 'Your request', type: 'Piece', metal: 'Metal', stone: 'Stone', budget: 'Budget', images: 'Images', more: 'Want to add something? Simply reply to this email or write to us on WhatsApp.', wa: 'Write on WhatsApp', bye: 'Kind regards', foot: 'You are receiving this email because you sent a request via brillanti.de.' }
    : { hi: 'Guten Tag ' + esc(o.name) + ',', h: 'Ihre Anfrage ist bei uns eingegangen', p: 'Vielen Dank für Ihr Vertrauen. Wir melden uns persönlich bei Ihnen, in der Regel innerhalb von 24 bis 48 Stunden, mit einem unverbindlichen Angebot.', yours: 'Ihre Anfrage', type: 'Schmuckstück', metal: 'Material', stone: 'Stein', budget: 'Budget', images: 'Bilder', more: 'Möchten Sie etwas ergänzen? Antworten Sie einfach auf diese E-Mail oder schreiben Sie uns per WhatsApp.', wa: 'Per WhatsApp schreiben', bye: 'Mit freundlichen Grüßen', foot: 'Sie erhalten diese E-Mail, weil Sie über brillanti.de eine Anfrage gesendet haben.' };
  const row = (k, v) => '<tr><td style="padding:9px 0;border-bottom:1px solid #E9DFD1;font:12px/1.4 Arial,Helvetica,sans-serif;letter-spacing:2px;text-transform:uppercase;color:#7A5A33;width:38%;vertical-align:top">' + k + '</td><td style="padding:9px 0;border-bottom:1px solid #E9DFD1;font:15px/1.5 Arial,Helvetica,sans-serif;color:#1A1212">' + esc(v) + '</td></tr>';
  const serif = "'Cormorant Garamond',Georgia,'Times New Roman',serif";
  return '<!doctype html><html lang="' + (en ? 'en' : 'de') + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>'
    + '<body style="margin:0;padding:0;background:#F7F3EC">'
    + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F7F3EC"><tr><td align="center" style="padding:24px 12px">'
    + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFFFF">'
    + '<tr><td align="center" style="background:#7A1717;padding:34px 20px 30px"><div style="font:500 30px/1 \'Bodoni Moda\',Didot,\'Bodoni MT\',Georgia,serif;letter-spacing:9px;color:#F7F3EC;padding-left:9px">BRILLANTI</div>'
    + '<div style="width:44px;height:1px;background:#D4B48C;margin:16px auto 12px"></div>'
    + '<div style="font:11px/1.4 Arial,Helvetica,sans-serif;letter-spacing:3px;text-transform:uppercase;color:#D4B48C">' + (en ? 'Diamond jewellery made to your wishes' : 'Diamantschmuck nach Ihren Wünschen') + '</div></td></tr>'
    + '<tr><td style="padding:40px 36px 8px">'
    + '<p style="margin:0 0 18px;font:15px/1.6 Arial,Helvetica,sans-serif;color:#4A3F3A">' + L.hi + '</p>'
    + '<h1 style="margin:0 0 16px;font:400 30px/1.2 ' + serif + ';color:#1A1212">' + L.h + '</h1>'
    + '<p style="margin:0 0 30px;font:15px/1.7 Arial,Helvetica,sans-serif;color:#4A3F3A">' + L.p + '</p>'
    + '<div style="font:11px/1 Arial,Helvetica,sans-serif;letter-spacing:3px;text-transform:uppercase;color:#7A1717;margin-bottom:6px">' + L.yours + '</div>'
    + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #D4B48C">'
    + row(L.type, o.type) + row(L.metal, o.metal) + row(L.stone, o.stone + ', ' + o.carat) + row(L.budget, o.budget) + (o.images > 0 ? row(L.images, String(o.images)) : '')
    + '</table></td></tr>'
    + '<tr><td style="padding:30px 36px 8px"><p style="margin:0 0 22px;font:15px/1.7 Arial,Helvetica,sans-serif;color:#4A3F3A">' + L.more + '</p>'
    + '<a href="https://wa.me/4915679095578" style="display:inline-block;background:#7A1717;color:#FFFFFF;text-decoration:none;font:600 12px/1 Arial,Helvetica,sans-serif;letter-spacing:2.5px;text-transform:uppercase;padding:17px 26px">' + L.wa + '</a></td></tr>'
    + '<tr><td style="padding:34px 36px 38px"><p style="margin:0;font:400 20px/1.5 ' + serif + ';color:#1A1212">' + L.bye + '<br><span style="color:#7A1717">Kaan Sen</span></p></td></tr>'
    + '<tr><td align="center" style="background:#F7F3EC;border-top:1px solid #D4B48C;padding:24px 20px;font:12px/1.7 Arial,Helvetica,sans-serif;color:#6B5B55">'
    + '<strong style="letter-spacing:3px;color:#1A1212">BRILLANTI</strong><br>Kaan Sen · Hildastraße 21 · 74855 Haßmersheim<br>'
    + '<a href="https://brillanti.de" style="color:#7A1717">brillanti.de</a> · <a href="https://www.instagram.com/brillantide/" style="color:#7A1717">Instagram</a> · <a href="https://www.tiktok.com/@brillantide" style="color:#7A1717">TikTok</a>'
    + '<br><span style="color:#8A7C73">' + L.foot + '</span></td></tr>'
    + '</table></td></tr></table></body></html>';
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.statusCode = 405; return res.end(JSON.stringify({ ok: false })); }
  res.setHeader('Content-Type', 'application/json');
  const send = (code, ok) => { res.statusCode = code; res.end(JSON.stringify({ ok })); };

  let data;
  try { data = await parse(req); } catch (e) { return send(e.message === 'big' ? 413 : 400, false); }
  const f = data.fields;

  // Spam-Schutz: verstecktes Feld und Mindestzeit; Bots bekommen scheinbar "ok"
  if (clean(f.website, 50) !== '' || Number(f.elapsed) < 2500) return send(200, true);

  const name = oneLine(f.name, LIMITS.name), phone = oneLine(f.phone, LIMITS.phone), email = oneLine(f.email, LIMITS.email);
  if (name.length < 2 || phone.replace(/\D/g, '').length < 6 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || !f.consent) return send(400, false);

  const lines = [
    'Neue Anfrage über brillanti.de', '',
    'Name: ' + name, 'Telefon: ' + phone, 'E-Mail: ' + email, 'Sprache der Seite: ' + (f.lang === 'en' ? 'Englisch' : 'Deutsch'), '',
    'Schmuckstück: ' + oneLine(f.type, LIMITS.short), 'Metall: ' + oneLine(f.metal, LIMITS.short),
    'Stein: ' + oneLine(f.stone, LIMITS.short) + ', ' + oneLine(f.carat, 30), 'Budget: ' + oneLine(f.budget, LIMITS.short),
    'Gravur: ' + (oneLine(f.engraving, LIMITS.short) || '–'), '', 'Beschreibung:', clean(f.desc, LIMITS.desc) || '–', '',
    'Bilder: ' + data.files.length + ' angehängt', '',
    'Einwilligung erteilt am ' + new Date().toISOString() + ' mit folgendem Text:', clean(f.consent, LIMITS.consent),
  ];

  try {
    const port = Number(process.env.SMTP_PORT || 465);
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST, port, secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
    await transport.sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to: process.env.MAIL_TO || process.env.SMTP_USER,
      replyTo: { name: name.replace(/["<>]/g, ''), address: email },
      subject: 'Neue Anfrage: ' + oneLine(f.type, 60) + ' – ' + name.slice(0, 60),
      text: lines.join('\n'),
      attachments: data.files.map((x, i) => ({ filename: 'bild-' + (i + 1) + '.jpg', content: x.buf, contentType: 'image/jpeg' })),
    });
    // Eingangsbestätigung an den Kunden: Fehler hier dürfen die Anfrage nicht scheitern lassen
    try {
      const en = f.lang === 'en';
      const first = name.split(' ')[0];
      const body = en
        ? ['Dear ' + first + ',', '', 'Thank you for your request. We have received it and will get back to you personally, usually within 24 to 48 hours, with an offer. It is non-binding.', '', 'Your details:', '- ' + oneLine(f.type, 60) + ', ' + oneLine(f.metal, 60), '- ' + oneLine(f.stone, 60) + ', ' + oneLine(f.carat, 30), '- Budget: ' + oneLine(f.budget, 60), '- Images: ' + data.files.length, '', 'If you want to add something, simply reply to this email or write to us on WhatsApp: https://wa.me/4915679095578', '', 'Kind regards', 'Kaan Sen', 'BRILLANTI', 'Hildastraße 21, 74855 Haßmersheim', 'https://brillanti.de']
        : ['Guten Tag ' + name + ',', '', 'vielen Dank für Ihre Anfrage. Sie ist bei uns eingegangen. Wir melden uns persönlich bei Ihnen, in der Regel innerhalb von 24 bis 48 Stunden, mit einem Angebot. Es ist unverbindlich.', '', 'Ihre Angaben:', '- ' + oneLine(f.type, 60) + ', ' + oneLine(f.metal, 60), '- ' + oneLine(f.stone, 60) + ', ' + oneLine(f.carat, 30), '- Budget: ' + oneLine(f.budget, 60), '- Bilder: ' + data.files.length, '', 'Möchten Sie etwas ergänzen, antworten Sie einfach auf diese E-Mail oder schreiben Sie uns per WhatsApp: https://wa.me/4915679095578', '', 'Mit freundlichen Grüßen', 'Kaan Sen', 'BRILLANTI', 'Hildastraße 21, 74855 Haßmersheim', 'https://brillanti.de'];
      await transport.sendMail({
        from: process.env.MAIL_FROM || process.env.SMTP_USER,
        to: email,
        replyTo: process.env.MAIL_TO || process.env.SMTP_USER,
        subject: en ? 'We have received your request – BRILLANTI' : 'Ihre Anfrage bei BRILLANTI ist eingegangen',
        text: body.join('\n'),
        html: confirmationHtml({ en, name, first, type: oneLine(f.type, 60), metal: oneLine(f.metal, 60), stone: oneLine(f.stone, 60), carat: oneLine(f.carat, 30), budget: oneLine(f.budget, 60), images: data.files.length }),
      });
    } catch (e) { console.error('Bestätigung fehlgeschlagen:', e && e.code, e && e.message); }
    return send(200, true);
  } catch (e) {
    console.error('Mailversand fehlgeschlagen:', e && e.code, e && e.message);
    return send(502, false);
  }
};
