// Renders the built EJS shell (static/index.template.html) into a plain
// static/index.html for hosting on a static file host such as GitHub Pages.
//
// It also applies SuperFront's static-hosting adaptations to the shell:
// third-party ad/analytics scripts and the seasonal event markup of the
// upstream site are removed, and the page metadata names SuperFront.
//
// BASE_PATH is the public path prefix of the site ("" for the origin root,
// "/superfront" for a GitHub Pages project site). It is passed to the client
// as cdnBase, so every hashed asset URL resolves under that prefix.
import fs from "node:fs";
import path from "node:path";
import ejs from "ejs";

const staticDir = path.resolve("static");
const builtShell = path.join(staticDir, "index.html");
const templatePath = path.join(staticDir, "index.template.html");
const manifest = JSON.parse(
  fs.readFileSync(path.join(staticDir, "asset-manifest.json"), "utf8"),
);
const base = (process.env.BASE_PATH ?? "").replace(/\/+$/, "");
const siteUrl = (
  process.env.SITE_URL ?? "https://luistico12.github.io/superfront/"
).replace(/\/?$/, "/");

if (!fs.existsSync(templatePath)) {
  fs.copyFileSync(builtShell, templatePath);
}

function assetUrl(name) {
  const direct = manifest[name];
  if (!direct) return `${base}/${name}`;
  return `${base}${direct}`;
}

// Third-party scripts, upstream site shell and seasonal events do not belong
// in SuperFront's static build.
const DROP_SCRIPT =
  /(googletagmanager|googletag|dataLayer|cloudflareinsights|intergient|window\.ramp|ramp_hem_sha256|crazygames|challenges\.cloudflare|HgWESkOz|__onPoki|__onViverse|__loadThirdPartyScript|halloween-theme|christmas-theme|new-year-theme|christmas-gift|gift-egg|ramp\.que|ramp\.js)/;

function sanitizeShell(html) {
  let out = html;

  out = out.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (block) => {
    if (block.includes('type="module"')) return block;
    if (block.includes('type="application/ld+json"')) return block;
    return DROP_SCRIPT.test(block) ? "" : block;
  });
  out = out.replace(
    /<script\b[^>]*\bsrc="https?:\/\/[^"]+"[^>]*>\s*<\/script>/gi,
    "",
  );
  out = out.replace(/<footer>\s*<\/footer>/g, "");

  // Seasonal event layers (snowflakes, New Year sky, gift button/toast).
  out = out.replace(
    /<div id="new-year-sky"[\s\S]*?<!-- LEFT SIDEBAR MENU -->/,
    "<!-- LEFT SIDEBAR MENU -->",
  );
  out = out.replace(
    /<button\s+id="christmas-gift-egg"[\s\S]*?<\/button>/,
    "",
  );
  out = out.replace(
    /<div\s+id="christmas-gift-toast"[\s\S]*?<\/div>/,
    "",
  );

  // Page metadata.
  out = out.replace(
    /<title data-i18n="main.title">[^<]*<\/title>/,
    '<title data-i18n="main.title">SuperFront</title>',
  );
  const headStart = out.indexOf("    <!-- SEO -->");
  const headEnd = out.indexOf("    <!--\n      Injected from Server env.");
  if (headStart < 0 || headEnd < 0) {
    throw new Error("index.html head markers not found");
  }
  const meta = `    <!-- SEO -->
    <link rel="canonical" href="${siteUrl}" />
    <meta
      name="description"
      content="SuperFront ist ein kostenloses Solo-Echtzeitstrategiespiel im Browser: Gebiet erobern, Armeen aufbauen und die KI auf 18 Karten schlagen. Ein Fork von OpenFrontIO."
    />
    <meta name="theme-color" content="#071322" />

    <!-- Open Graph -->
    <meta property="og:url" content="${siteUrl}" />
    <meta property="og:title" content="SuperFront - Solo-RTS" />
    <meta
      property="og:description"
      content="Gebiet erobern, Armeen aufbauen, KI-Gegner schlagen. Kostenlos im Browser, kein Konto nötig."
    />
    <meta property="og:image" content="<%- gameplayScreenshotUrl %>" />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />

    <!-- Structured Data -->
    <script type="application/ld+json">
      {
        "@context": "https://schema.org",
        "@type": "VideoGame",
        "name": "SuperFront",
        "url": "${siteUrl}",
        "image": "<%- gameplayScreenshotUrl %>",
        "description": "SuperFront ist ein kostenloses Solo-Echtzeitstrategiespiel im Browser: Gebiet erobern, Armeen aufbauen und die KI auf 18 Karten schlagen. Ein Fork von OpenFrontIO.",
        "applicationCategory": "Game",
        "operatingSystem": "Any",
        "gamePlatform": ["Web Browser", "PC", "Mobile"],
        "genre": ["Strategy", "Real-time strategy"],
        "playMode": "SinglePlayer",
        "inLanguage": ["en", "de"],
        "isAccessibleForFree": true,
        "sameAs": [
          "https://github.com/luistico12/superfront",
          "https://github.com/openfrontio/OpenFrontIO"
        ]
      }
    </script>

`;
  out = out.slice(0, headStart) + meta + out.slice(headEnd);

  // Command-navy page background and the night-skyline backdrop.
  out = out.replace(
    "bg-neutral-800 transition-opacity duration-300",
    "bg-[#071322] transition-opacity duration-300",
  );
  out = out.replace(
    /class="absolute inset-x-0 top-0 -bottom-\[4cm\] bg-cover opacity-30 \[filter:brightness\(1\.0\)\] dark:\[filter:sepia\(0\.2\)_saturate\(1\.2\)_hue-rotate\(180deg\)_brightness\(0\.9\)\]"/,
    'class="absolute inset-x-0 top-0 bottom-0 bg-cover bg-bottom opacity-80"',
  );
  out = out.replaceAll(
    "var(--desktop-logo-image-url); opacity: 0.5",
    "var(--desktop-logo-image-url); opacity: 0.05",
  );
  out = out.replaceAll(
    "var(--mobile-logo-image-url); opacity: 0.5",
    "var(--mobile-logo-image-url); opacity: 0.06",
  );

  // The static build has no API backend: answer API calls at once with an
  // explicit offline response instead of a hanging socket or a DNS error.
  const offlineApi = `    <script>
      (function () {
        var realFetch = window.fetch.bind(window);
        window.fetch = function (input, init) {
          var url = typeof input === "string" ? input : input && input.url;
          if (url && /^https:\\/\\/api\\./.test(url)) {
            return Promise.resolve(
              new Response(JSON.stringify({ error: "superfront-offline" }), {
                status: 503,
                headers: { "Content-Type": "application/json" },
              }),
            );
          }
          return realFetch(input, init);
        };
      })();
    </script>

`;
  out = out.replace(
    "    <script type=\"module\" crossorigin",
    offlineApi + "    <script type=\"module\" crossorigin",
  );

  return out;
}

const template = sanitizeShell(fs.readFileSync(templatePath, "utf8"));

const html = ejs.render(template, {
  gitCommit: JSON.stringify(process.env.GIT_COMMIT ?? "superfront"),
  assetManifest: JSON.stringify(manifest),
  cdnBase: JSON.stringify(base),
  cdnBaseRaw: base,
  gameEnv: JSON.stringify(process.env.GAME_ENV ?? "prod"),
  turnstileSiteKey: JSON.stringify(""),
  jwtAudience: JSON.stringify(process.env.JWT_AUDIENCE ?? "superfront.invalid"),
  manifestHref: assetUrl("manifest.json"),
  faviconHref: assetUrl("images/Favicon.svg"),
  appleTouchIconHref: assetUrl("icons/icon512_maskable.png"),
  gameplayScreenshotUrl: new URL(assetUrl("images/KeyArt.jpg"), siteUrl).href,
  backgroundImageUrl: assetUrl("images/superfront-skyline.svg"),
  desktopLogoImageUrl: assetUrl("images/SuperFront.png"),
  mobileLogoImageUrl: assetUrl("images/SuperFrontMark.png"),
});

fs.writeFileSync(builtShell, html);
console.log(`static/index.html rendered for base "${base || "/"}"`);
