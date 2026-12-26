// Baski tezgahi. Sehir resimleri de harita da buradan cikar: once kalibin siyah cizgisi,
// sonra renkler. El titremesi, kaymis boya ve kalibin tutmadigi noktalar burada eklenir.

import sharp from 'sharp';
import { CLOTH } from './inks.mjs';
import { add, clamp, hex, noise, smooth, tileNoise } from './press.mjs';

const round = (v) => Math.round(v * 100) / 100;

/**
 * Bir tahta: cizimin `area` ile verilen parcasini `U` piksel/birim cozunurlukte basar.
 *
 * `plates`: [boya, hangi sekiller, kaliptaki kayma x, y]. `keyLine`: seklin siyah kalipta nasil
 * durdugu. `tile`: komsu parcalar kenarlarinda ayni dalgalanir, yan yana gelince ek yeri gorunmez.
 */
export function bench({ x: left = 0, y: top = 0, width, height }, U, { plates: PLATES, keyLine, unpainted = () => false, tile = false, wobble = 1 }) {
  const W = Math.round(width * U);
  const H = Math.round(height * U);
  const N = W * H;
  const f = (cell, seed) => (tile ? tileNoise(left * U, top * U, W, H, cell * U, seed) : noise(W, H, cell * U, seed));
  const w = U * wobble;
  // Cizgi de boya da ayni tahtadan ciktigi icin birlikte dalgalanir.
  const dx = add([f(52, 1), 0.85 * w], [f(11, 2), 0.42 * w], [f(3.6, 3), 0.17 * w]);
  const dy = add([f(47, 4), 0.85 * w], [f(12, 5), 0.42 * w], [f(3.4, 6), 0.17 * w]);
  const rough = add([f(2.1, 7), 0.6], [f(0.7, 8), 0.4]);
  const worn = add([f(40, 9), 0.5], [f(6, 10), 0.5]);
  const grain = tile ? tileNoise(left * U, top * U, W, H, 1.7, 11) : noise(W, H, 1.7, 11);

  const drawn = (s, paint) => {
    const [fill, stroke, weight] = paint(s);
    if (s.line) return `<path d="${s.d}" fill="none" stroke="${fill}" stroke-width="${s.line}" stroke-linejoin="round" stroke-linecap="${s.cap ?? 'round'}"${s.dash ? ` stroke-dasharray="${s.dash}"` : ''}/>`;
    const pen = stroke ? ` stroke="${stroke}" stroke-width="${weight}" stroke-linejoin="round"` : s.pen ? ` stroke="${fill}" stroke-width="${s.pen}" stroke-linejoin="round"` : '';
    if (s.whole) return `<path d="${s.d}" fill="${fill}" fill-rule="evenodd"${pen}/>`;
    // Ayni malzemedeki komsu evler tek yolda durur; aralarindaki cizgi kaybolmasin diye ayrilir.
    return s.d.split(/(?=M)/).map((d) => `<path d="${d}" fill="${fill}"${pen}/>`).join('');
  };

  const raster = async (list, paint, blur) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${round(left)} ${round(top)} ${width} ${height}"><rect x="${left - 300}" y="${top - 900}" width="${width + 1500}" height="${height + 2000}" fill="#000"/>${list.map((s) => drawn(s, paint)).join('')}</svg>`;
    return new Uint8Array(await sharp(Buffer.from(svg), { limitInputPixels: false, unlimited: true }).removeAlpha().greyscale().blur(Math.max(0.3, blur * U)).raw().toBuffer());
  };

  /** Kalibi kagida alir: kaydirir, dalgalandirir, kenarini puruzlendirir. */
  const take = (src, ox, oy, rag, soft) => {
    const out = new Uint8Array(N);
    for (let y = 0, i = 0; y < H; y++) {
      for (let x = 0; x < W; x++, i++) {
        const sx = clamp(x + dx[i] + ox * U, 0, W - 2);
        const sy = clamp(y + dy[i] + oy * U, 0, H - 2);
        const ix = sx | 0;
        const iy = sy | 0;
        const fx = sx - ix;
        const fy = sy - iy;
        const j = iy * W + ix;
        const v = ((src[j] * (1 - fx) + src[j + 1] * fx) * (1 - fy) + (src[j + W] * (1 - fx) + src[j + W + 1] * fx) * fy) / 255;
        out[i] = 255 * smooth((v + rough[i] * rag - 0.5 + soft) / (2 * soft));
      }
    }
    return out;
  };

  const only = async (list, test, blur, rag, soft, pen) => take(await raster(list, (s) => (test(s) ? ['#fff', pen && '#fff', pen] : ['#000']), blur), 0, 0, rag, soft);

  /** Bir saatin butun kaliplari. `painted`: duraklar boyali mi, yalnizca cizgi mi? */
  const plan = async (shapes, hour, painted, { stars, ground = false } = {}) => {
    const list = shapes.filter((s) => !s.when || s.when === hour);
    const plates = [];
    if (!painted) plates.push(['blank', await only(list, unpainted, 0.45, 0.3, 0.12)]);
    for (const [ink, test, ox, oy] of PLATES) {
      const mine = painted ? test : (s) => test(s) && !unpainted(s);
      if (list.some(mine)) plates.push([ink, take(await raster(list, (s) => [mine(s) ? '#fff' : '#000'], 0.45), ox, oy, 0.32, 0.12)]);
    }
    return {
      list,
      plates,
      key: take(await raster(list, keyLine, 0.27), 0, 0, 0.2, 0.13),
      side: list.some((s) => s.m === 'sideR') ? await only(list, (s) => s.m === 'sideR', 0.2, 0.1, 0.1) : null,
      glow: list.some((s) => s.m === 'window' && !s.stop) ? await only(list, (s) => s.m === 'window' && !s.stop, 0.16, 0.12, 0.12) : null,
      // Haritada gok yoktur; her yer zemindir.
      land: ground ? null : take(await raster(list, () => ['#fff', '#fff', 0.7], 0.3), 0, 0, 0.08, 0.1),
      stars: stars ? take(await raster([{ d: stars }], () => ['#fff'], 0.12), 0, 0, 0.1, 0.16) : null,
    };
  };

  /** Bir boya takimiyla basar. Kesilecek parcada ve haritada gok da kalibin kenari da cizilmez. */
  const compose = (p, inks, { frame = true, glow = frame } = {}) => {
    const c = Object.fromEntries(Object.entries(inks).map(([k, v]) => [k, typeof v === 'string' ? hex(v) : v]));
    const cloth = hex(CLOTH);
    const px = Buffer.alloc(N * 3);
    for (let y = 0, i = 0; y < H; y++) {
      for (let x = 0; x < W; x++, i++) {
        const uy = top + (y + dy[i]) / U;
        const ux = left + (x + dx[i]) / U;
        let [r, g, b] = c.base ?? c.wall;
        const lay = (k, m) => {
          if (m <= 0) return;
          r += (k[0] - r) * m;
          g += (k[1] - g) * m;
          b += (k[2] - b) * m;
        };
        const sky = p.land ? 1 - p.land[i] / 255 : 0;
        if (sky > 0 && frame) {
          // Gok: kalemle acilmis yatay cizgiler. Yukarida kalin, ufka dogru incelir.
          const pitch = 4.4;
          const band = ((((uy + worn[i] * 0.5) % pitch) + pitch) % pitch) / pitch;
          const thick = c.lineAt(uy) + rough[i] * 0.09 + worn[i] * 0.09;
          lay(c.line, sky * clamp((thick - Math.abs(band - 0.5) * 1.84) / 0.14, 0, 1) * (0.94 + worn[i] * 0.06));
          if (c.stars && p.stars) lay(c.stars, (sky * p.stars[i]) / 255);
        }
        const flat = 0.95 + worn[i] * 0.06;
        for (const [ink, mask] of p.plates) if (mask[i]) lay(c[ink], (mask[i] / 255) * flat);
        const side = p.side ? p.side[i] / 255 : 0;
        const hatch = side > 0.02 ? side * clamp((0.52 + rough[i] * 0.16 - Math.abs(((((ux * 0.32 + uy) / 1.95) % 1) + 1) % 1 - 0.5) * 1.84) / 0.2, 0, 1) : 0;
        // Boyanin tutmadigi kucuk noktalar.
        const miss = p.key[i] > 128 && grain[i] * 0.6 + worn[i] * 0.55 + rough[i] * 0.3 > 0.78 ? 0.5 : 1;
        lay(c.key, Math.max(p.key[i] / 255, hatch) * 0.97 * miss);
        if (p.glow?.[i] && glow) lay(c.glow, p.glow[i] / 255);
        // Kalibin kenari duz kesilmez.
        const edge = Math.min(x, W - 1 - x, y, H - 1 - y) / U - 2.2 + rough[i] * 0.7 + worn[i] * 0.9;
        const out = frame ? 1 - clamp(edge * 2.4, 0, 1) : 0;
        lay(cloth, out);
        const k = 1 + (grain[i] * 0.011 + worn[i] * 0.01) * (1 - out);
        px[i * 3] = clamp(r * k, 0, 255);
        px[i * 3 + 1] = clamp(g * k, 0, 255);
        px[i * 3 + 2] = clamp(b * k, 0, 255);
      }
    }
    return px;
  };

  return { W, H, N, U, raster, take, only, plan, compose };
}
