// ============================================================
//  seated134 — Phase 134: Lyra on the stool.
//
//  The owner, 4 Dec: "yes please make a seated picture of her". At the Rite she sits on the stool from the collar to the
//  end of the Hold: "Her hands closed on the edges of the stool until the knuckles went white" (Book One, MS l. 3086);
//  the game's own look line already says "Lyra Ashgrove, on the stool". Until now she stood beside it.
//
//  The seated picture is made in code from her own painting (Engine.sprites.lyra), seen from the front as Kaelen sees
//  her: the head, shoulders, shawl and clasped hands as they are (down to the hips); the thighs, which come toward you,
//  foreshortened into a short lit band of skirt across the lap, the two knees under it; under it the shadow the lap
//  throws, then the skirt hanging from the knees to the feet, narrower than it falls standing. Shorter by the thighs, at
//  the same pixels to the
//  unit (hs). Under her, drawn in the same picture, the book's stool: a plain wooden seat whose ends show either side of
//  her hips and four splayed legs, two of them outside her skirt, down to the floor (the vault's high-backed chair is put
//  away while she sits: a figure seen only from the front reads as seated by what she sits on). No random numbers.
//
//  SEATED134.sprite()   the seated picture's name ('lyra_seated'), made the first time it is asked for; 'lyra' if her
//                       painting is not loaded yet
//  SEATED134.make(sp)   the picture itself, from a painting { w, h, data }
//  SEATED134.CUT        the painting's rows: the hips, the knees; LAP: the lap's rows in the seated picture
// ============================================================
'use strict';

const SEATED134 = (() => {
  const SRC = 'lyra', NAME = 'lyra_seated';
  const CUT = { hip: 80, knee: 114 }, LAP = 15, PAD = 7;
  const WOOD = [[136, 104, 66], [104, 76, 46], [70, 50, 30], [44, 32, 20]];   // lit edge, face, shade, the dark under it
  // a hashed grain, no random numbers
  const grain = (x, y) => { let n = (x * 374761393 + y * 668265263) | 0; n = (n ^ (n >>> 13)) * 1274126177; return (((n ^ (n >>> 16)) >>> 0) % 1000) / 1000; };
  const wood = (i, x, y) => { const c = WOOD[i], g = 0.92 + grain(x, y >> 1) * 0.14; return pack(c[0] * g, c[1] * g, c[2] * g, 255); };
  const A_ = (c) => c >>> 24, R_ = (c) => c & 255, G_ = (c) => (c >>> 8) & 255, B_ = (c) => (c >>> 16) & 255;
  const pack = (r, g, b, a) => ((a << 24) | (Math.max(0, Math.min(255, Math.round(b))) << 16) | (Math.max(0, Math.min(255, Math.round(g))) << 8) | Math.max(0, Math.min(255, Math.round(r)))) >>> 0;
  const shade = (c, k) => (A_(c) ? pack(R_(c) * k, G_(c) * k, B_(c) * k, A_(c)) : c);

  function make(sp) {
    const w0 = sp.w, H0 = sp.h, s = H0 / 160;                      // (the cuts are for a 160-row painting; scaled if not)
    const hip = Math.round(CUT.hip * s), knee = Math.round(CUT.knee * s), lap = Math.max(4, Math.round(LAP * s));
    const shin = H0 - knee, h = hip + lap + shin, src = sp.data, P = Math.round(PAD * s), w = w0 + 2 * P;
    const out = new Uint32Array(w * h), fig = new Uint32Array(w0 * h);
    // (her figure is built in fig at her painting's own width, then laid over the stool in out)
    const row = (y, sy) => { for (let x = 0; x < w0; x++) fig[y * w0 + x] = src[sy * w0 + x]; };
    // the upper body as painted
    for (let y = 0; y < hip; y++) row(y, y);
    // a row of the painting laid at row y of her figure, drawn in or out about her middle (c < 1 narrower), shaded by k
    const cx = (sp.cx == null ? 0.5 : sp.cx) * w0;
    const lay = (y, sy, c, k) => { for (let x = 0; x < w0; x++) { const fx = Math.round(cx + (x + 0.5 - cx) / c - 0.5); fig[y * w0 + x] = fx >= 0 && fx < w0 ? shade(src[sy * w0 + fx], k) : 0; } };
    // the lap: the skirt over the thighs, seen from a little above as they come toward you, in a few rows; a little
    // wider than the hips, in the shadow of her arms at its back, its top lit, the knees' edge lit most
    for (let i = 0; i < lap; i++) {
      const t = (i + 0.5) / lap, sy = Math.min(knee - 1, hip + Math.floor(t * (knee - hip))), y = hip + i;
      lay(y, sy, 1.08, t < 0.2 ? 0.78 + t * 0.8 : t > 0.8 ? 1.32 : 1.16 + 0.1 * t);
    }
    // the two knees under the cloth: a soft round light each side of the middle at the lap's front edge
    const kx = Math.round(7 * s), kr = Math.max(3, Math.round(4.5 * s));
    for (const side of [-1, 1]) for (let dy = -kr; dy <= 1; dy++) for (let dx = -kr; dx <= kr; dx++) {
      const x = Math.round(cx + side * kx + dx), y = hip + lap - 2 + dy, d = Math.hypot(dx, dy * 1.4) / kr;
      if (d < 1 && x >= 0 && x < w0 && A_(fig[y * w0 + x]) >= 128) fig[y * w0 + x] = shade(fig[y * w0 + x], 1 + 0.12 * (1 - d));
    }
    // the skirt hanging from the knees to the feet: narrower than it falls standing (the knees hold it in), the lap's
    // shadow over its top, a fold down the middle between the knees
    for (let i = 0; i < shin; i++) {
      const y = hip + lap + i, sy = knee + i, k = i < 5 ? 0.5 + i * 0.1 : 1;
      lay(y, sy, 0.68 + 0.12 * (i / shin), k);
      if (i < shin - 8) { const fx = Math.round(cx), o = y * w0 + fx; if (A_(fig[o]) >= 128) fig[o] = shade(fig[o], 0.82); }
    }
    // the stool: its seat at her hips, a little wider than she is, its legs splayed to the floor
    const seat = hip + Math.round(lap * 0.35), th = Math.max(3, Math.round(4 * s)), x0 = 1, x1 = w - 2;
    for (let y = seat; y < seat + th; y++) for (let x = x0; x <= x1; x++) out[y * w + x] = wood(y === seat ? 0 : y === seat + th - 1 ? 2 : 1, x, y);
    for (let x = x0 + 1; x < x1; x++) out[(seat + th) * w + x] = wood(3, x, seat + th);
    const legW = Math.max(2, Math.round(3 * s));
    for (let y = seat + th; y < h; y++) {
      const t = (y - seat - th) / Math.max(1, h - 1 - seat - th), d = Math.round(t * 2 * s);
      for (let j = 0; j < legW; j++) {
        const xl = x0 + 1 - d + j, xr = x1 - 1 + d - j, k = j === 0 ? 1 : j === legW - 1 ? 2 : 1;
        if (xl >= 0) out[y * w + xl] = wood(k, xl, y);
        if (xr < w) out[y * w + xr] = wood(k === 1 && j === 0 ? 1 : k, xr, y);
      }
    }
    // a stretcher between the legs, two thirds of the way down (only its ends show past her skirt)
    const st = seat + th + Math.round((h - seat - th) * 0.62);
    for (let x = x0 + 1; x < x1; x++) out[st * w + x] = wood(2, x, st);
    // her figure over it
    for (let y = 0; y < h; y++) for (let x = 0; x < w0; x++) { const c = fig[y * w0 + x]; if (A_(c) >= 128) out[y * w + x + P] = c; }
    return { w, h, data: out, hs: (sp.hs || 1) * h / H0, cx: sp.cx == null ? 0.5 : sp.cx, dy: sp.dy || 0 };
  }

  function sprite() {
    try {
      if (typeof Engine === 'undefined' || !Engine.sprites) return SRC;
      if (Engine.sprites[NAME]) return NAME;
      const sp = Engine.sprites[SRC]; if (!sp || !(sp.data instanceof Uint32Array)) return SRC;
      Engine.addSprite(NAME, make(sp));
      return NAME;
    } catch (e) { if (typeof warnOnce === 'function') warnOnce('seated134', e); return SRC; }
  }

  return { NAME, SRC, CUT, LAP, PAD, make, sprite };
})();
if (typeof window !== 'undefined') window.SEATED134 = SEATED134;
