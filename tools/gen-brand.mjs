import fs from "node:fs";
import { Resvg } from "@resvg/resvg-js";
import opentype from "opentype.js";

const OUT = new URL("../resources/", import.meta.url).pathname;
const ORANGE = "#FF7A1A";
const AMBER = "#FFB020";
const NAVY = "#0B1A2B";
const PAPER = "#F2F5F8";
const STEEL = "#8FA8BF";

function loadFont(path) {
  const buf = fs.readFileSync(path);
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}
const FONT_DIR = process.env.SUPERFRONT_FONT_DIR ?? "/tmp/fonts";
const display = loadFont(`${FONT_DIR}/BarlowCondensed-ExtraBold.ttf`);
const text = loadFont(`${FONT_DIR}/Barlow-SemiBold.ttf`);

function layout(font, str, size, tracking = 0) {
  let x = 0;
  let d = "";
  for (const ch of str) {
    const p = font.getPath(ch, x, 0, size, { kerning: false });
    d += p.toPathData(2) + " ";
    x += font.getAdvanceWidth(ch, size, { kerning: false }) + tracking;
  }
  return { d: d.trim(), width: x - tracking };
}

function textBlock(font, str, size, tracking, color) {
  const { d, width } = layout(font, str, size, tracking);
  return { path: `<path d="${d}" fill="${color}"/>`, width };
}

const HEX_POINTS = "50,4 90,27 90,73 50,96 10,73 10,27";

function mark(scale = 1, x = 0, y = 0) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <polygon points="${HEX_POINTS}" fill="none" stroke="${ORANGE}" stroke-width="7.5" stroke-linejoin="round"/>
    <path d="M33 32 L48 50 L33 68" fill="none" stroke="${ORANGE}" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M52 32 L67 50 L52 68" fill="none" stroke="${AMBER}" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`;
}

function lockup(color = PAPER) {
  const size = 120;
  const tracking = 1.2;
  const { d, width } = layout(display, "SUPERFRONT", size, tracking);
  const capH = size * 0.72;
  const markScale = 1.05;
  const markSize = 100 * markScale;
  const gap = 30;
  const totalW = markSize + gap + width + 8;
  const H = markSize + 8;
  const baseline = H / 2 + capH / 2 - size * 0.02;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW.toFixed(1)} ${H.toFixed(1)}" width="${totalW.toFixed(1)}" height="${H.toFixed(1)}">
  ${mark(markScale, 2, 2)}
  <g transform="translate(${(markSize + gap + 4).toFixed(1)} ${baseline.toFixed(1)})"><path d="${d}" fill="${color}"/></g>
</svg>`;
}

function png(svg, width, out) {
  const r = new Resvg(svg, {
    fitTo: { mode: "width", value: width },
    background: "rgba(0,0,0,0)",
  });
  fs.writeFileSync(out, r.render().asPng());
  console.log("wrote", out);
}

// 1. Horizontal logo used in the nav bar.
fs.writeFileSync(`${OUT}/images/SuperFrontLogo.svg`, lockup());

// 2. Faint homepage wordmark (desktop) and mark (mobile).
png(lockup("#FFFFFF"), 1600, `${OUT}/images/SuperFront.png`);
const markOnly = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">${mark(1, 0, 0)}</svg>`;
png(markOnly, 512, `${OUT}/images/SuperFrontMark.png`);

// 3. Favicon + app icons.
fs.writeFileSync(
  `${OUT}/images/Favicon.svg`,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <rect width="64" height="64" rx="12" fill="${NAVY}"/>
  ${mark(0.56, 4, 4)}
</svg>`,
);
png(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" fill="${NAVY}"/>
  ${mark(3.2, 96, 96)}
</svg>`,
  512,
  `${OUT}/icons/icon512_maskable.png`,
);
png(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" rx="104" fill="${NAVY}"/>
  ${mark(3.2, 96, 96)}
</svg>`,
  512,
  `${OUT}/icons/icon512_rounded.png`,
);

// 4. Social share image (og:image), 1200x630.
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}
const rnd = seeded(20270101);
let dots = "";
for (let gy = 0; gy < 13; gy++) {
  for (let gx = 0; gx < 20; gx++) {
    const x = 70 + gx * 55 + (gy % 2) * 27;
    const y = 70 + gy * 44;
    const front = 520 + (x - 600) * 0.42 + Math.sin(x / 90) * 26;
    if (Math.abs(y - front) < 20) continue;
    if (rnd() < 0.32) continue;
    const own = y < front;
    dots += `<circle cx="${x}" cy="${y}" r="${own ? 5.2 : 4.4}" fill="${own ? "#FF7A1A" : "#3E6C96"}" opacity="${own ? 0.85 : 0.6}"/>`;
  }
}
const word = textBlock(display, "SUPERFRONT", 132, 1.4, PAPER);
const keyart = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#071322"/>
      <stop offset="0.55" stop-color="#0E2237"/>
      <stop offset="1" stop-color="#07121F"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.22" cy="0.82" r="0.7">
      <stop offset="0" stop-color="#FF7A1A" stop-opacity="0.32"/>
      <stop offset="1" stop-color="#FF7A1A" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <g opacity="0.55">${dots}</g>
  <path d="M60 545 C 260 520, 380 470, 520 445 S 800 400, 980 300 S 1130 250, 1180 240" fill="none" stroke="${AMBER}" stroke-width="14" opacity="0.12"/>
  <path d="M60 545 C 260 520, 380 470, 520 445 S 800 400, 980 300 S 1130 250, 1180 240" fill="none" stroke="${ORANGE}" stroke-width="4" opacity="0.85"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <rect x="48" y="44" width="1104" height="542" fill="none" stroke="#ffffff" stroke-opacity="0.08" stroke-width="2"/>
  ${mark(1.08, 84, 58)}
  <g transform="translate(216 196)">${word.path}</g>
  <g transform="translate(88 360)">${textBlock(text, "SOLO-RTS IM BROWSER", 38, 5, "#FF9A4D").path}</g>
  <g transform="translate(88 430)">${textBlock(text, "Karten erobern. KI-Armeen schlagen. Kein Konto, kein Server.", 26, 0.4, STEEL).path}</g>
  <g transform="translate(88 540)">${textBlock(text, "Ein Fork von OpenFrontIO · Freies Spiel gegen KI", 22, 0.3, STEEL).path}</g>
</svg>`;
png(keyart, 1200, `${OUT}/images/KeyArt.jpg`);

// 5. Night skyline backdrop for the homepage (subtle, dark navy).
const r2 = seeded(4711);
let stars = "";
for (let i = 0; i < 150; i++) {
  const x = (r2() * 1600).toFixed(1);
  const y = (r2() * 420).toFixed(1);
  const rad = (r2() * 1.3 + 0.4).toFixed(2);
  stars += `<circle cx="${x}" cy="${y}" r="${rad}" fill="#cfe0f2" opacity="${(0.15 + r2() * 0.5).toFixed(2)}"/>`;
}
function skyline(baseY, minH, maxH, color, seed, lights, step) {
  const rr = seeded(seed);
  let x = -20;
  let rects = "";
  let windows = "";
  while (x < 1620) {
    const w = 22 + Math.floor(rr() * 58);
    const h = Math.floor(minH + rr() * (maxH - minH));
    const top = baseY - h;
    rects += `<rect x="${x}" y="${top}" width="${w}" height="${h + 40}" fill="${color}"/>`;
    const kind = rr();
    if (kind > 0.72) {
      const mx = x + Math.floor(w / 2);
      const mast = 26 + Math.floor(rr() * 30);
      rects += `<rect x="${mx - 2}" y="${top - mast}" width="4" height="${mast + 6}" fill="${color}"/>`;
      if (kind > 0.88) {
        rects += `<rect x="${mx - 34}" y="${top - mast - 3}" width="72" height="5" fill="${color}"/>`;
      }
    } else if (kind > 0.62) {
      rects += `<polygon points="${x},${top} ${x + Math.floor(w / 2)},${top - 16} ${x + w},${top}" fill="${color}"/>`;
    }
    if (lights && rr() < 0.8) {
      const cols = Math.max(1, Math.floor((w - 8) / 11));
      const rows = Math.max(1, Math.floor((h - 12) / 14));
      for (let cy = 0; cy < rows; cy++) {
        for (let cx = 0; cx < cols; cx++) {
          if (rr() < 0.7) continue;
          const warm = rr();
          const col =
            warm > 0.72 ? "#FFB45C" : warm > 0.42 ? "#FF8C3B" : "#7FA6CC";
          windows += `<rect x="${x + 6 + cx * 11}" y="${top + 10 + cy * 14}" width="5" height="6" fill="${col}" opacity="${(0.28 + rr() * 0.55).toFixed(2)}"/>`;
        }
      }
    }
    x += w + step + Math.floor(rr() * 12);
  }
  return rects + windows;
}
const skylineSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900" preserveAspectRatio="xMidYMax slice">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#050C17"/>
      <stop offset="0.45" stop-color="#0A1A2D"/>
      <stop offset="0.8" stop-color="#122B45"/>
      <stop offset="1" stop-color="#173553"/>
    </linearGradient>
    <radialGradient id="moon" cx="0.78" cy="0.24" r="0.35">
      <stop offset="0" stop-color="#9CC3E6" stop-opacity="0.22"/>
      <stop offset="1" stop-color="#9CC3E6" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#sky)"/>
  <rect width="1600" height="900" fill="url(#moon)"/>
  ${stars}
  <circle cx="1248" cy="196" r="46" fill="#DCE9F7" opacity="0.22"/>
  <circle cx="1248" cy="196" r="34" fill="#E8F1FA" opacity="0.3"/>
  ${skyline(820, 70, 210, "#0C2036", 11, false, 6)}
  ${skyline(880, 110, 320, "#091829", 29, true, 10)}
  <rect x="0" y="850" width="1600" height="50" fill="#08131F"/>
  <g opacity="0.35">${skyline(910, 20, 46, "#08131F", 53, true, 3)}</g>
</svg>`;
fs.writeFileSync(`${OUT}/images/superfront-skyline.svg`, skylineSvg);
console.log("wrote skyline svg");
