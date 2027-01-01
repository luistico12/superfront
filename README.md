# SuperFront

SuperFront ist ein kostenloses Solo-Echtzeitstrategiespiel im Browser: Gebiet
erobern, Armeen aufbauen, Gebäude setzen und KI-Gegner auf 18 Karten schlagen.
Kein Konto, keine Lobby, kein Server.

**Live:** https://luistico12.github.io/superfront/

SuperFront ist ein **Fork von [OpenFrontIO](https://github.com/openfrontio/OpenFrontIO)**.
Der Client, die Simulation und die freien Spielinhalte stammen aus OpenFrontIO;
SuperFront ersetzt die Oberfläche durch ein eigenes Scharmützel-Design (Nachtblau
und Signalorange), beschränkt sich auf den Solo-Modus und lädt als statische
Website auf GitHub Pages. Es ist kein offizielles OpenFront-Produkt.

## Was anders ist als bei OpenFrontIO

- **Statisches Hosting:** Der Build läuft ohne Spielserver. Ein GitHub-Actions-
  Workflow baut den Client und veröffentlicht ihn auf GitHub Pages.
- **Nur Solo:** Die Startseite bietet Solo-Spiel und Tutorial sowie eine
  Kartenauswahl. Online-Modi (Lobby, Rangliste, Clans, Shop, Inventar) sind
  ausgeblendet, weil sie einen Backend-Server brauchen.
- **Keine Werbung, keine Drittanbieter:** Der Client lädt keine Werbe-Skripte,
  keine Endbildschirm-Promos und keine Anfragen an fremde Server. Die
  API-Aufrufe von OpenFrontIO laufen gegen eine lokale Attrappe und liefern
  offline eine leere Antwort.
- **Eigenes Erscheinungsbild:** Nachtblaue Oberfläche, Signalorange für
  Aktionen, Barlow/Barlow Condensed als Schriften, eigenes Logo und eigene
  Musikschleifen. Die Copyright-Hinweise von OpenFront bleiben sichtbar.
- **Kartenauswahl:** 18 Karten sind im Build enthalten (Welt, Kontinente und
  ausgewählte Regionen), dazu die Tutorial-Karte. Die Liste steht in
  `packages/engine-api/src/game/GameTypes.ts` (`superFrontMaps`).

## Entwicklung

Voraussetzungen: Node.js 24 (>= 24.15) und npm 12.1.0.

```bash
npm install --global --ignore-scripts npm@12.1.0
npm ci --ignore-scripts
npm run build-prod
BASE_PATH=/superfront SITE_URL=https://luistico12.github.io/superfront/ \
  node scripts/renderStaticSite.mjs
```

`static/` enthält danach die fertige Website. Für einen Test unter `/superfront/`
den Inhalt von `static/` in einem Ordner `superfront/` ablegen und den
übergeordneten Ordner mit einem beliebigen statischen Server ausliefern.

Nützliche Skripte:

- `npm run typecheck` – TypeScript-Prüfung aller Pakete
- `npm test` – Testsuite von OpenFrontIO (einige Tests setzen die volle
  Upstream-Umgebung voraus)
- `node tools/gen-brand.mjs` – erzeugt Logo, Icons, Hintergrund und KeyArt
  (braucht `opentype.js` und `@resvg/resvg-js`; die Barlow-TTFs liegen im
  Ordner `SUPERFRONT_FONT_DIR`, Standard `/tmp/fonts`)
- `node tools/gen-sounds.mjs <ordner>` – erzeugt die Musikschleifen als WAV
  (danach mit ffmpeg nach MP3 umwandeln)

## Aufbau

Der Aufbau entspricht OpenFrontIO:

- `src/client` – Client (Lit + Tailwind)
- `src/server` – Serverteile von OpenFrontIO (für den statischen Build nicht nötig)
- `packages/engine`, `packages/engine-api`, `packages/engine-lib`, `packages/shared` – Simulation, Typen, gemeinsame Helfer
- `resources` – freie Spielinhalte (Karten, Flaggen, Grafiken, Sounds, Sprachen)
- `scripts/renderStaticSite.mjs` – rendert die HTML-Hülle für einen statischen Host
- `tools/` – Skripte für die SuperFront-Marken- und Klangdateien

## Lizenz und Hinweise

- Der Code steht unter **GNU Affero General Public License v3.0** (siehe
  [`LICENSE`](LICENSE)). SuperFront ist ein geänderter OpenFrontIO-Stand und
  wird unter derselben Lizenz veröffentlicht. Der Quellcode liegt in diesem
  öffentlichen Repository.
- Die freien Inhalte in `resources/` stehen unter **CC BY-SA 4.0** (siehe
  [`LICENSE-ASSETS`](LICENSE-ASSETS)). Namensnennung: „OpenFront“ bzw.
  „OpenFront Inc.“
- Die Copyright-Hinweise „© OpenFront™ and Contributors“ im Footer und auf
  dem Ladebildschirm bleiben erhalten (Zusatzbedingung nach Abschnitt 7 der
  AGPL, siehe [`LICENSING.md`](LICENSING.md)).
- Die ursprünglichen proprietären Markeninhalte von OpenFrontIO
  (`/proprietary`: Logo, Schrift, Musik) sind **nicht** Teil dieses Forks. Logo,
  Icons, Teilen-Bild, Hintergrund und Musikschleifen von SuperFront sind eigene
  Arbeiten aus `tools/`.
- Die Schriften **Barlow** und **Barlow Condensed** stehen unter der
  [SIL Open Font License 1.1](https://openfontlicense.org/) (Urheber: Jeremy
  Tribby / Google Fonts).
- Mitwirkende und Herkunft: siehe [`CREDITS.md`](CREDITS.md) und
  <https://github.com/openfrontio/OpenFrontIO>.
