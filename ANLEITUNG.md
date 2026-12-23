# BRILLANTI Webseite online stellen – Schritt für Schritt

Diese Seite braucht keine Zusatz-Apps. Das Formular schickt Anfragen samt Bildern direkt an Ihr eigenes E-Mail-Postfach. Es gibt keine Cookies und keine Tracker.

**Was Sie brauchen:** Ihr Vercel-Zugang, die Zugangsdaten Ihres Postfachs (info@brillanti.de) und etwa 30 Minuten.

---

## Schritt 1: Zugangsdaten Ihres E-Mail-Postfachs heraussuchen

Die Funktion verschickt die Anfragen über Ihr Postfach (SMTP). Sie brauchen diese 4 Angaben. Sie stehen bei Ihrem E-Mail-Anbieter (z. B. IONOS, Strato, all-inkl, Google) unter „SMTP-Einstellungen“:

| Angabe | Beispiel |
|---|---|
| Server (SMTP_HOST) | `smtp.ionos.de` |
| Port (SMTP_PORT) | `465` (empfohlen) oder `587` |
| Benutzername (SMTP_USER) | `info@brillanti.de` |
| Passwort (SMTP_PASS) | das Postfach-Passwort |

**Haben Sie kein eigenes Postfach?** Dann geht auch ein Gmail-Konto:
1. Google-Konto → Sicherheit → Bestätigung in zwei Schritten einschalten.
2. Dort „App-Passwörter“ öffnen und ein Passwort für „E-Mail“ erstellen (16 Zeichen).
3. Server `smtp.gmail.com`, Port `465`, Benutzername = Ihre Gmail-Adresse, Passwort = das App-Passwort.

## Schritt 2: Dateien zu Vercel bringen

Wählen Sie **einen** der beiden Wege.

**Weg A: über GitHub (empfohlen, später am einfachsten zu ändern)**
1. Auf github.com ein neues, **privates** Repository anlegen, z. B. `brillanti-website`.
2. „Add file“ → „Upload files“ und den **Inhalt** des entpackten Ordners hineinziehen (die Ordner `public`, `api`, `build` und die Dateien `vercel.json`, `package.json`, `package-lock.json`). Den Ordner `node_modules` nicht hochladen, falls vorhanden.
3. Auf vercel.com: „Add New“ → „Project“ → das Repository auswählen → „Import“.
4. Bei den Einstellungen: **Framework Preset: Other**. **Output Directory: `public`**. Build Command leer lassen. Noch nicht auf „Deploy“ klicken, erst Schritt 3.

**Weg B: direkt vom Computer**
1. Node.js installieren (nodejs.org), dann im entpackten Ordner im Terminal: `npm install`.
2. `npx vercel` eingeben, anmelden, den Fragen folgen. Bei „Output Directory“ `public` angeben.

## Schritt 3: Zugangsdaten bei Vercel eintragen

Im Vercel-Projekt: **Settings → Environment Variables**. Diese 6 Einträge anlegen (für „Production“, „Preview“ und „Development“ anhaken):

| Name | Wert |
|---|---|
| `SMTP_HOST` | Ihr Server aus Schritt 1 |
| `SMTP_PORT` | `465` |
| `SMTP_USER` | Ihr Benutzername |
| `SMTP_PASS` | Ihr Passwort |
| `MAIL_FROM` | `BRILLANTI Webseite <info@brillanti.de>` |
| `MAIL_TO` | die Adresse, an die die Anfragen gehen sollen |

Wichtig: `MAIL_FROM` sollte zu Ihrem Postfach passen, sonst lehnen manche Anbieter den Versand ab.

Danach **Deploy** (bzw. bei bereits laufendem Projekt: Deployments → die letzte Version → „Redeploy“).

## Schritt 4: Domain brillanti.de verbinden

1. Vercel: **Settings → Domains** → `brillanti.de` und `www.brillanti.de` hinzufügen.
2. Vercel zeigt Ihnen die DNS-Einträge an. Diese bei Ihrem Domain-Anbieter eintragen (A-Eintrag für `brillanti.de`, CNAME für `www`).
3. Warten, bis Vercel ein grünes Häkchen zeigt (meist wenige Minuten, manchmal bis zu einigen Stunden).

Achtung: Ihre bisherige Seite unter brillanti.de wird damit ersetzt. Wenn die alte Seite noch gebraucht wird, zuerst die neue unter der Vercel-Adresse (`…vercel.app`) testen.

## Schritt 5: Testen (wichtig, 5 Minuten)

1. Die Seite öffnen und das Formular selbst ausfüllen, **mit 2 Bildern**, und absenden.
2. Prüfen, ob die E-Mail in Ihrem Postfach ankommt, mit den Bildern im Anhang. Prüfen Sie auch den Spam-Ordner.
3. Auf „Antworten“ klicken: Die Antwort muss an die Adresse des Kunden gehen.
4. Seite auf dem Handy öffnen und die Sprache auf EN stellen.
5. WhatsApp-, Instagram- und TikTok-Knopf antippen.

**Kommt keine E-Mail an?** In Vercel unter **Logs** (Funktion `/api/anfrage`) steht der Fehler. Häufigste Ursachen: falsches Passwort, falscher Port, oder der Anbieter verlangt ein App-Passwort.

## Schritt 6: Rechtliches (bitte nicht überspringen)

1. **Vertrag zur Auftragsverarbeitung mit Vercel** abschließen: In Vercel unter Account/Team Settings → Legal bzw. auf vercel.com/legal/dpa. Dort steht das Zusatzformular (DPA). Der Datenschutztext der Seite nennt Vercel als Hosting-Anbieter.
2. **Datenschutz, AGB, Impressum und Widerruf** von einem Anwalt oder einem Rechtstexter prüfen lassen. Die Datenschutzerklärung wurde an die neue Seite angepasst, die **AGB sind ein Entwurf** (die alte Seite hatte keine AGB). Die Angabe zu den Standardvertragsklauseln für Vercel bitte mit dem aktuellen Stand bei Vercel abgleichen.
3. Der Hinweis zur Einwilligung im Formular und die Zeitangabe stehen in jeder Anfrage-E-Mail. So können Sie die Einwilligung später belegen.

---

## Wenn Sie etwas ändern möchten

- **Texte:** Datei `build/i18n.py` (Deutsch und Englisch nebeneinander). Danach `python3 build/build.py` ausführen, das erzeugt die Seiten neu im Ordner `public`.
- **Rechtstexte:** `build/legal.json` (Impressum, Widerruf) und `build/legal_extra.py` (Datenschutz, AGB).
- **Farben und Schriften:** `public/css/style.css`.
- **Telefonnummer, Instagram, TikTok:** in `build/index.tpl.html` und `public/js/app.js` suchen und ersetzen.

## Was die Seite speichert

Nichts. Es gibt keine Datenbank, keine Cookies und kein Tracking. Anfragen existieren nur als E-Mail in Ihrem Postfach. Die Sprachwahl steckt in der Adresse (`?lang=en`), nicht in einem Speicher des Browsers.
