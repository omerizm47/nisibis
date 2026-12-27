// Nisibis data-integrity validator. Run before every build.
//   node scripts/validate-data.mjs
// Exits non-zero if any route/task references a missing place, a place is missing
// fields the UI reads, or a place has no bundled image, no picture on the map, no
// piece on the city print or no translated name. Runs for every city.
//
//   node scripts/validate-data.mjs --store    yeni bir magaza surumu derlenirken: paketine giren gorselleri kaydeder

import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { readPins } from './prints/read-pins.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataDir = join(__dirname, '..', 'src', 'data');

const assets = join(__dirname, '..', 'assets', 'images');
/** Haritada resmi olan yerler. */
const pins = readPins();
/** Sehir resminde cizili yerler. */
const printed = [...readFileSync(join(__dirname, '..', 'src', 'art', 'prints.ts'), 'utf8').matchAll(/id: '([\w-]+)', x: /g)].map((m) => m[1]);

/** Yer, rota ve gorevlerin Turkce disindaki adlari ve ozetleri. */
const translated = Object.fromEntries(['en', 'ar'].map((l) => [l, JSON.parse(readFileSync(join(__dirname, '..', 'src', 'i18n', `content.${l}.json`), 'utf8'))]));
/** Haritaya izi basili rotalar: duraktan duraga yol, metre. */
const pathSrc = readFileSync(join(__dirname, '..', 'src', 'art', 'paths.ts'), 'utf8');
const paths = Object.fromEntries([...pathSrc.matchAll(/'([\w-]+)': \{ legs: \[([^\]]*)\]/g)].map((m) => [m[1], m[2].split(',').map(Number)]));
/** Yaya ve araba hizi, metre/dakika. */
const [WALK, DRIVE] = [70, 700];

/** Rotanin zorluk ve saat metinleri. */
const routeWords = JSON.parse(readFileSync(join(__dirname, '..', 'src', 'i18n', 'tr.json'), 'utf8')).routes;

const CITIES = ['nusaybin', 'mardin'];
const errors = [];
const warnings = [];
const summary = [];
/** "tur:kimlik" -> sehir. Baglantilar sehri kimlikten bulur, bu yuzden kimlik tekrarlanamaz. */
const owners = new Map();

for (const city of CITIES) {
  const cityDir = join(dataDir, city);
  const read = (f) => JSON.parse(readFileSync(join(cityDir, f), 'utf8'));
  const places = read('places.json');
  const routes = read('routes.json');
  const tasks = read('tasks.json');
  const imagesSrc = readFileSync(join(cityDir, 'images.ts'), 'utf8');

  const ids = new Set(places.map((p) => p.id));
  const fail = (msg) => errors.push(`[${city}] ${msg}`);
  const warn = (msg) => warnings.push(`[${city}] ${msg}`);
  let images = 0;

  for (const [kind, list] of Object.entries({ place: places, route: routes })) {
    for (const { id } of list) {
      const key = `${kind}:${id}`;
      if (owners.has(key)) fail(`${kind} id "${id}" is already used in ${owners.get(key)}, ids must be unique across cities`);
      owners.set(key, city);
    }
  }

  // Referential integrity
  for (const r of routes) {
    for (const id of r.poiIds ?? []) {
      if (!ids.has(id)) fail(`route "${r.id}" -> missing place "${id}"`);
    }
    if (!r.poiIds || r.poiIds.length === 0) fail(`route "${r.id}" has no stops`);
    for (const key of [`difficulty_${r.difficulty}`, `when_${r.recommendedTime}`]) {
      if (!routeWords[key]) fail(`route "${r.id}" -> "routes.${key}" has no text in src/i18n`);
    }
    const legs = paths[r.id];
    if (legs?.length !== (r.poiIds?.length ?? 0) - 1) fail(`route "${r.id}" has no matching path on the map, run scripts/generate-paths.mjs`);
    else {
      // Soylenen sure, duraklarin suresiyle yolun toplamindan kisa olamaz: kullanici saatine guveniyor.
      const stops = r.poiIds.map((id) => places.find((p) => p.id === id));
      const minutes = stops.reduce((s, p) => s + p.estimatedVisitMinutes, 0) + legs.reduce((s, m, i) => s + m / (stops[i].visit.byCar || stops[i + 1].visit.byCar ? DRIVE : WALK), 0);
      const [, from, to = from] = r.estimatedDuration.match(/(\d+)(?:\s*-\s*(\d+))?/) ?? [];
      if (minutes > Number(to) * 60 + 15) fail(`route "${r.id}" says "${r.estimatedDuration}" but its stops and streets need ${(minutes / 60).toFixed(1)} hours`);
    }
  }
  for (const t of tasks) {
    if (t.relatedPoiId && !ids.has(t.relatedPoiId)) {
      fail(`task "${t.id}" -> missing place "${t.relatedPoiId}"`);
    }
  }

  for (const [lang, own] of Object.entries(translated)) {
    for (const p of places) {
      const text = own.places[p.id];
      if (!text?.name || !text.what || !text.short) fail(`place "${p.id}" needs name, what and short in src/i18n/content.${lang}.json`);
      if (p.visit?.storyOnly && !(text?.warnings?.length && text.story?.length)) fail(`place "${p.id}" is only read about, so it needs warnings and story in content.${lang}.json`);
      else if (p.visit?.exteriorOnly && !p.visit.storyOnly && !(text?.warnings?.length && text.viewLabel)) fail(`place "${p.id}" cannot be entered, so it needs warnings and viewLabel in content.${lang}.json`);
    }
    for (const r of routes) if (!own.routes[r.id]?.title || !own.routes[r.id].description) fail(`route "${r.id}" has no title or description in content.${lang}.json`);
    for (const t of tasks) if (!own.tasks[t.id]?.title || !own.tasks[t.id].description) fail(`task "${t.id}" has no title or description in content.${lang}.json`);
  }

  // Place shape the UI relies on
  const arrays = ['activities', 'tips', 'photoTips', 'safetyNotes', 'sources', 'tags'];
  for (const p of places) {
    if (!p.id || !p.name || !p.what) fail(`place missing id/name/what: ${JSON.stringify(p).slice(0, 60)}`);
    for (const key of arrays) {
      if (!Array.isArray(p[key])) fail(`place "${p.id}" -> "${key}" must be an array`);
    }
    const hasCoord =
      (p.latitude != null && p.longitude != null) ||
      (p.approxLatitude != null && p.approxLongitude != null);
    if (!hasCoord) fail(`place "${p.id}" has no usable coordinate (verified or approx)`);

    // Ziyaret bilgisi ve baskidaki yeri olmayan durak ekranda eksik gorunur.
    const v = p.visit;
    if (!v || typeof v !== 'object') fail(`place "${p.id}" -> "visit" is missing`);
    else {
      if (v.viewFrom && !ids.has(v.viewFrom)) fail(`place "${p.id}" -> viewFrom "${v.viewFrom}" does not exist`);
      // Gidilmeyen yere yol tarifi, rota ve bakis noktasi verilmez.
      if (v.storyOnly) {
        if (!v.exteriorOnly || !p.safetyNotes.length) fail(`place "${p.id}" -> storyOnly needs exteriorOnly and safetyNotes`);
        if (v.viewFrom || v.byCar) fail(`place "${p.id}" -> storyOnly place must not send anyone there, remove viewFrom and byCar`);
        for (const r of routes) if (r.poiIds?.includes(p.id)) fail(`route "${r.id}" goes to "${p.id}", which must not be visited`);
      } else if (v.exteriorOnly && !(v.viewFrom && v.viewLabel)) fail(`place "${p.id}" -> exteriorOnly needs viewFrom and viewLabel, directions must not lead to its gate`);
      if (v.byCar && !new RegExp(`'${p.id}': \\d+,`).test(pathSrc)) fail(`place "${p.id}" has no driving distance, run scripts/generate-paths.mjs`);
      for (const d of [...(v.closedDays ?? []), ...(v.quietDays ?? [])]) {
        if (!Number.isInteger(d) || d < 0 || d > 6) fail(`place "${p.id}" -> weekday must be 0..6, got ${d}`);
      }
      for (const h of Object.values(v.hours ?? {})) {
        if (!/^\d{2}:\d{2}$/.test(h)) fail(`place "${p.id}" -> hours must look like 08:30, got ${h}`);
      }
    }
    if (!printed.includes(p.id)) fail(`place "${p.id}" is not on the print: draw it in scripts/prints/${city}.ts, then run scripts/generate-prints.mjs`);
    for (const set of ['day', 'gold', 'light']) {
      if (!existsSync(join(assets, 'prints', `${set}-${p.id}@3x.webp`))) fail(`place "${p.id}" has no "${set}" piece, run scripts/generate-prints.mjs`);
    }

    if (!pins[p.id]) fail(`place "${p.id}" has no picture on the map: draw it in scripts/prints/pins.ts, name it in scripts/generate-pins.mjs, then run that script`);
    else for (const part of ['', '-tr', '-en', '-ar']) for (const mode of ['day', 'night']) {
      if (!existsSync(join(assets, 'pins', `${p.id}${part}-${mode}@3x.webp`))) fail(`place "${p.id}" has no "${part}-${mode}" map picture, run scripts/generate-pins.mjs`);
    }

    // Her mekanin en az bir paketlenmis gorseli olmali ve dosyalar diskte bulunmali.
    const block = imagesSrc.match(
      new RegExp(`['"]?${p.id}['"]?\\s*:\\s*\\[([\\s\\S]*?)\\]`),
    );
    if (!block) {
      fail(`place "${p.id}" has no entry in ${city}/images.ts`);
    } else {
      const files = [...block[1].matchAll(/require\('([^']+)'\)/g)].map((m) => m[1]);
      if (files.length === 0) fail(`place "${p.id}" -> images.ts entry is empty`);
      for (const f of files) {
        if (!existsSync(join(cityDir, f))) {
          fail(`place "${p.id}" -> bundled image not found: ${f}`);
        }
      }
      // Galeri kunyeleri gorsel sayisiyla birebir olmali, yoksa yanlis atif cikar.
      const expected = 1 + (p.gallery?.length ?? 0);
      if (files.length !== expected) {
        fail(
          `place "${p.id}" -> ${files.length} bundled image(s) but ${expected} credit record(s) ` +
            `(image + gallery). Bunlar esit olmali.`,
        );
      }
      for (const g of p.gallery ?? []) {
        if (!g.credit || !g.license || !g.sourceUrl) {
          fail(`place "${p.id}" -> a gallery entry is missing credit/license/sourceUrl`);
        }
      }
      // Ayni Commons dosyasi hem ana gorsel hem galeride olursa ayni fotograf iki kez cikar.
      const kaynaklar = [p.imageSourceUrl, ...(p.gallery ?? []).map((g) => g.sourceUrl)].filter(
        Boolean,
      );
      const tekrar = kaynaklar.filter((u, i) => kaynaklar.indexOf(u) !== i);
      for (const u of new Set(tekrar)) {
        fail(`place "${p.id}" -> ayni gorsel kaynagi birden fazla kez kullanilmis: ${u}`);
      }
      // Ayni yerel dosya iki kez paketlenmis olmasin.
      const tekrarDosya = files.filter((f, i) => files.indexOf(f) !== i);
      for (const f of new Set(tekrarDosya)) {
        fail(`place "${p.id}" -> ayni dosya images.ts icinde iki kez: ${f}`);
      }
      // Uygulama kunyesi bos olan gorselin atif satirini hic cizmiyor, yani eksik
      // atif ekranda gorunmez. Yayin oncesi kapatilmasi gereken bir bosluk.
      // Bu uygulama icin cizilen resmin lisansi ve kaynagi yoktur.
      if (p.drawn) {
        if (p.imageLicense || p.imageSourceUrl) fail(`place "${p.id}" -> a drawing made for the app has no licence or source`);
      } else if (!p.imageCredit) {
        warn(`place "${p.id}" -> paketlenmis gorseli var ama imageCredit BOS (${files[0]})`);
      } else if (!p.imageLicense || !p.imageSourceUrl) {
        warn(`place "${p.id}" -> "${p.imageCredit}" icin lisans ya da kaynak adresi eksik`);
      }
      images += files.length;
    }
  }

  summary.push(
    `${city}: ${places.length} places, ${routes.length} routes, ${tasks.length} tasks, ` +
      `${images} images`,
  );
}

// Icerigi magazadaki Android paketindekiyle ayni olan gorsel OTA ile yeniden inmez: telefon onu paketin icinde,
// bugunku klasor adiyla arar. Tasinmis ama icerigi degismemis gorsel bu yuzden telefonda bos gorunur; Expo Go'da
// ve tarayicida ise gorunur.
const storeFile = join(__dirname, 'store-assets.json');
const digests = {};
for (const f of readdirSync(dirname(assets), { recursive: true, withFileTypes: true })) {
  if (!f.isFile()) continue;
  const file = join(f.parentPath, f.name);
  (digests[createHash('md5').update(readFileSync(file)).digest('hex')] ??= []).push(relative(join(__dirname, '..'), file).replaceAll('\\', '/'));
}
if (process.argv.includes('--store')) writeFileSync(storeFile, `${JSON.stringify(digests, null, 2)}\n`);
const store = JSON.parse(readFileSync(storeFile, 'utf8'));
for (const [md5, files] of Object.entries(digests)) {
  for (const file of files) if (store[md5] && !store[md5].includes(file)) errors.push(`"${file}" is byte for byte the same as "${store[md5][0]}" in the store build, so an OTA would leave it blank on Android: move it back, or save it again so its content differs`);
}

// Verisi silinen yerin resmi de silinmeli.
for (const id of printed) if (!owners.has(`place:${id}`)) errors.push(`print shows "${id}", which is not in the data`);

if (errors.length) {
  console.error(`\u2716 Data validation FAILED (${errors.length}):`);
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}
console.log('\u2713 Data OK. No dead references, every place has a bundled image.');
for (const line of summary) console.log('  ' + line);
if (warnings.length) {
  console.log('');
  console.log(`\u26a0 ATIF EKSIGI, YAYIN ONCESI COZULMELI (${warnings.length}):`);
  for (const w of warnings) console.log('  - ' + w);
  console.log('  Bu gorsellerin nereden geldigi depoda kayitli degil. Commons kaynakliysa');
  console.log('  atifsiz yayinlamak CC BY / CC BY-SA lisansini ihlal eder.');
}
