/* ==================================================================
   Dearloom (v15 stage 2) · Reading worlds
   The sender picks where the letter is read. "Book by candlelight" is
   the book reader; every other world travels through scenery, one stop
   per chapter, using the journey engine with its own light, land,
   weather and a frame around it.
   ================================================================== */

const WORLDS = {
  book:    {name: 'By candlelight', blurb: 'A letter unfolds along a candlelit mantelpiece, a candle lit for every chapter'},
  day:     {name: 'Journey through a day', blurb: 'The original: dawn to dusk over the hills, a lantern lit for every chapter'},
  seasons: {name: 'Seasons through a year', blurb: 'Spring blossom, summer light, autumn leaves, winter snow'},
  stars:   {name: 'Night sky atlas', blurb: 'A constellation draws itself, one star per chapter'},
  seaside: {name: 'Seaside walk', blurb: 'Along the shore from morning tide to sunset, gulls overhead'},
  lofi:    {name: 'Lo-fi Japan', blurb: 'A cosy window over a sleepy Japanese town, sakura, lanterns and soft rain'}
};
/* Worlds that were retired: old letters open in the nearest one. */
const WD_RETIRED = {train: 'day', cafe: 'lofi', cinema: 'book'};
const WD = {w: 'day'};
const worldOf = d => WORLDS[d?.world] ? d.world : WD_RETIRED[d?.world] || (d?.readerStyle === 'journey' ? 'day' : 'book');
/* Every world, candlelight included, reads as a letter that unfolds: no page turning. */

/* ---------- Light for each world ---------- */
const WD_PAL = {
  spring:  {sky1: '#9fc7e8', sky2: '#fde3ea', far: '#b8c9b0', mid: '#8fb78a', near: '#4f7a4a', glow: '#fff4e0', night: 0},
  summer:  {sky1: '#5ea4dc', sky2: '#fff0c4', far: '#93b0a0', mid: '#6c9a5c', near: '#30552e', glow: '#fff6d0', night: 0},
  autumn:  {sky1: '#cf8f60', sky2: '#fbe0b8', far: '#b98a6a', mid: '#a2643a', near: '#5a2f1c', glow: '#ffe2b0', night: 0},
  winter:  {sky1: '#8aa4c2', sky2: '#eef2f6', far: '#b9c6d6', mid: '#dfe7ef', near: '#f4f7fb', glow: '#fffaf0', night: .1},
  hearth:  {sky1: '#1d2444', sky2: '#c98a7a', far: '#4a5478', mid: '#b9c4d4', near: '#e8edf4', glow: '#ffd9a0', night: .75},
  star1:   {sky1: '#070b22', sky2: '#232a5a', far: '#151a3a', mid: '#0f1430', near: '#080b1c', glow: '#fff1c8', night: 1},
  star2:   {sky1: '#0a0820', sky2: '#3a2a5e', far: '#1a1638', mid: '#120f2a', near: '#09071a', glow: '#ffe6f0', night: 1},
  star3:   {sky1: '#04121e', sky2: '#1c4058', far: '#0f2232', mid: '#0a1826', near: '#050d16', glow: '#e6f6ff', night: 1},
  star4:   {sky1: '#140818', sky2: '#4e2448', far: '#22132c', mid: '#170c20', near: '#0c0612', glow: '#ffe0c8', night: 1},
  sdawn:   {sky1: '#5a6a9a', sky2: '#f6b99a', far: '#5a6f96', mid: '#c9a98a', near: '#8a6e58', glow: '#ffe0b8', night: .25},
  smorn:   {sky1: '#8cc4e8', sky2: '#fdf3dc', far: '#3f8cb8', mid: '#ead3a3', near: '#d6b27c', glow: '#fff6dc', night: 0},
  sgold:   {sky1: '#e8b880', sky2: '#fde6c0', far: '#4f86a4', mid: '#e0bf88', near: '#c49a62', glow: '#fff0c8', night: 0},
  ssun:    {sky1: '#5a3a6e', sky2: '#f59a72', far: '#6a4a78', mid: '#b4806a', near: '#6a4a40', glow: '#ffc48a', night: .2},
  sdusk:   {sky1: '#141a38', sky2: '#8a5a7a', far: '#2a3a5a', mid: '#5a4a5a', near: '#2a2230', glow: '#ffd6a0', night: .8},
  rain1:   {sky1: '#6b7a8a', sky2: '#b9c4cc', far: '#7d8a96', mid: '#56636f', near: '#2c3440', glow: '#ffe2b0', night: .15},
  rain2:   {sky1: '#4a5668', sky2: '#9aa2b0', far: '#5e6878', mid: '#3e4858', near: '#222a36', glow: '#ffd89a', night: .35},
  rain3:   {sky1: '#262c40', sky2: '#6e6476', far: '#3a4054', mid: '#262c3e', near: '#141924', glow: '#ffcf8a', night: .7},
  cdl1:    {sky1: '#120b07', sky2: '#3a2414', far: '#24160d', mid: '#3a2516', near: '#1a100a', glow: '#ffc874', night: .55},
  cdl2:    {sky1: '#150c08', sky2: '#4a2a18', far: '#28180e', mid: '#422a18', near: '#1c110a', glow: '#ffd08a', night: .5},
  cdl3:    {sky1: '#0e0806', sky2: '#2e1a10', far: '#1e120a', mid: '#341f12', near: '#150c07', glow: '#ffbd6a', night: .65},
  lofi1:   {sky1: '#3a2c66', sky2: '#f2a0b4', far: '#6a5a8e', mid: '#3e315f', near: '#221a3c', glow: '#ffd8e4', night: .35},
  lofi2:   {sky1: '#211a46', sky2: '#a2628e', far: '#46396e', mid: '#2c2450', near: '#17122e', glow: '#ffc2d4', night: .62},
  lofi3:   {sky1: '#120f2c', sky2: '#4e3670', far: '#2e2752', mid: '#1f1a3c', near: '#100c22', glow: '#ffb0c6', night: .85},
  film1:   {sky1: '#120c08', sky2: '#4a3524', far: '#2a1e14', mid: '#1e150e', near: '#120c08', glow: '#fff0d0', night: .3},
  film2:   {sky1: '#0e0a07', sky2: '#5a4030', far: '#2a1e14', mid: '#1e150e', near: '#120c08', glow: '#ffe6c0', night: .3}
};
const WD_NAMES = {
  stars: ['Vega', 'Altair', 'Deneb', 'Polaris', 'Sirius', 'Capella', 'Arcturus', 'Rigel', 'Spica', 'Antares', 'Aldebaran', 'Lyra', 'Orion', 'Cassiopeia', 'Andromeda'],
  seasons: ['Spring', 'Early summer', 'Summer', 'Late summer', 'Autumn', 'Late autumn', 'Winter']
};
function wdArc(stops, pos, N) {
  const u = N === 1 ? .5 : Math.max(0, Math.min(1, pos / (N - 1)));
  let j = 0; while (j < stops.length - 2 && u > stops[j + 1][1]) j++;
  const [a, ua] = stops[j], [b, ub] = stops[j + 1];
  return {pal: jrBlend(WD_PAL[a] || JR_PAL[a], WD_PAL[b] || JR_PAL[b], Math.min(1, Math.max(0, (u - ua) / (ub - ua)))), u};
}
const WD_ENGINE = {
  seasons: {pal(pos, N) {
    if (pos === -2) return {pal: {...JR_PAL.night}, mode: 'fireflies'};
    if (pos === -1) return {pal: {...jrBlend(JR_PAL.dawn, WD_PAL.spring, .55)}, mode: 'petals'};
    if (pos >= N) return {pal: {...WD_PAL.hearth}, mode: 'snow'};
    const {pal, u} = wdArc([['spring', 0], ['summer', .34], ['autumn', .67], ['winter', 1]], pos, N);
    return {pal, mode: u < .2 ? 'petals' : u < .5 ? 'dust' : u < .82 ? 'leaves' : 'snow'};
  }, label(pos, N) { const u = N === 1 ? .5 : pos / (N - 1); return u < .2 ? 'Spring' : u < .5 ? 'Summer' : u < .82 ? 'Autumn' : 'Winter'; }},
  stars: {pal(pos, N) {
    const k = ['star1', 'star2', 'star3', 'star4'];
    if (pos < 0) return {pal: {...WD_PAL.star1}, mode: 'twinkle'};
    if (pos >= N) return {pal: {...WD_PAL.star4, glow: '#ffd9e6'}, mode: 'twinkle'};
    return {pal: wdArc(k.map((x, i) => [x, i / (k.length - 1)]), pos, N).pal, mode: 'twinkle'};
  }, label: pos => WD_NAMES.stars[pos % WD_NAMES.stars.length]},
  seaside: {pal(pos, N) {
    if (pos === -2) return {pal: {...WD_PAL.sdusk, night: .95}, mode: 'fireflies'};
    if (pos === -1) return {pal: {...WD_PAL.sdawn}, mode: 'dust'};
    if (pos >= N) return {pal: {...WD_PAL.sdusk}, mode: 'fireflies'};
    return {pal: wdArc([['sdawn', 0], ['smorn', .3], ['sgold', .68], ['ssun', 1]], pos, N).pal, mode: 'gulls'};
  }},
  train: {pal: null, plane: false},
  book: {pal(pos, N) {
    if (pos < 0) return {pal: {...WD_PAL.cdl3}, mode: 'dust'};
    if (pos >= N) return {pal: {...WD_PAL.cdl2, glow: '#ffd89a'}, mode: 'fireflies'};
    return {pal: wdArc([['cdl1', 0], ['cdl2', .5], ['cdl3', 1]], pos, N).pal, mode: 'dust'};
  }, label: null, plane: false},
  cafe: {pal(pos, N) {
    if (pos < 0) return {pal: {...WD_PAL.rain3}, mode: 'rain'};
    if (pos >= N) return {pal: {...WD_PAL.rain3, night: .85}, mode: 'rain'};
    return {pal: wdArc([['rain1', 0], ['rain2', .5], ['rain3', 1]], pos, N).pal, mode: 'rain'};
  }, plane: false},
  lofi: {pal(pos, N) {
    if (pos < 0) return {pal: {...WD_PAL.lofi2}, mode: 'petals'};
    if (pos >= N) return {pal: {...WD_PAL.lofi3}, mode: 'rain'};
    const {pal, u} = wdArc([['lofi1', 0], ['lofi2', .55], ['lofi3', 1]], pos, N);
    return {pal, mode: u > .7 ? 'rain' : 'petals'};
  }, plane: false},
  cinema: {pal(pos) { return {pal: {...(pos % 2 ? WD_PAL.film2 : WD_PAL.film1)}, mode: 'dust'}; }, label: pos => 'Reel ' + (pos + 1), plane: false}
};

/* ---------- Scenery ---------- */
function wdLamps(r, c, W, step, N, cls = '') {
  const off = Math.min(W * .34, 470); let s = '';
  for (let st = 0; st <= N + 1; st++) {
    const x = W / 2 + st * step * c.f + off, y = r.yAt(x) + 2;
    s += `<g class="jr-lamp ${cls}" data-s="${st}"><circle class="glow" fill="url(#jrGlow)" cx="${r1(x)}" cy="${r1(y - 41)}" r="34"/><rect class="post" x="${r1(x - 1.3)}" y="${r1(y - 36)}" width="2.6" height="38"/><rect class="bulb" x="${r1(x - 5)}" y="${r1(y - 47)}" width="10" height="12" rx="2.5"/><path class="post" d="M${r1(x - 7)} ${r1(y - 47)}h14l-7 -6z"/></g>`;
  }
  return `<defs><radialGradient id="jrGlow"><stop offset="0" style="stop-color:var(--glow);stop-opacity:.95"/><stop offset=".35" style="stop-color:var(--glow);stop-opacity:.35"/><stop offset="1" style="stop-color:var(--glow);stop-opacity:0"/></radialGradient></defs>` + s;
}
const WD_ART = {
  seaside(name, c, W, step, N, rand) {
    const {w, h} = c;
    if (name === 'far') { const y = Math.round(h * .58); let s = `<rect class="sea" x="0" y="${y}" width="${w}" height="${h - y + 2}"/>`; for (let k = 0; k < 6; k++) { let d = ''; const yy = y + 8 + k * (h - y) / 7; for (let x = 0; x < w; x += 40) d += `M${x + (k * 17) % 40} ${r1(yy)}q10 -3 20 0`; s += `<path class="glint" d="${d}"/>`; } const lx = W * .9 + rand() * 300; s += `<g class="lighthouse"><path d="M${r1(lx - 9)} ${y}L${r1(lx - 6)} ${y - 70}H${r1(lx + 6)}L${r1(lx + 9)} ${y}Z"/><rect x="${r1(lx - 7)}" y="${y - 82}" width="14" height="12"/><circle class="beam" cx="${r1(lx)}" cy="${y - 76}" r="5"/></g>`; for (let x = 300; x < w; x += 700 + rand() * 600) s += `<path class="sail" d="M${r1(x)} ${y - 2}l14 -30v30zM${r1(x - 8)} ${y}h30l-4 5h-22z"/>`; return s; }
    if (name === 'mid') { const r = jrRidge(w, h, 260, .55, .78, rand); let s = `<path d="${r.d}"/>`; for (let x = 0; x < w; x += 30 + rand() * 40) if (rand() < .5) { const y = r.yAt(x); s += `<rect class="fence" x="${r1(x)}" y="${r1(y - 16)}" width="2.4" height="18"/>`; } return s + wdLamps(r, c, W, step, N); }
    const r = jrRidge(w, h, 200, .45, .7, rand); let s = `<path d="${r.d}"/>`;
    for (let x = 0; x < w; x += 18 + rand() * 50) { const y = r.yAt(x) + 2, g = 8 + rand() * 14; s += `<path class="grass" d="M${r1(x)} ${r1(y)}q-3 ${r1(-g * .6)} -7 ${r1(-g)}M${r1(x)} ${r1(y)}q1 ${r1(-g * .7)} 2 ${r1(-g * 1.1)}M${r1(x)} ${r1(y)}q4 ${r1(-g * .5)} 8 ${r1(-g * .8)}"/>`; }
    return s;
  },
  train(name, c, W, step, N, rand) {
    if (name !== 'mid') return null;
    const {w, h} = c, r = jrRidge(w, h, 240, .4, .62, rand); let s = `<path d="${r.d}"/>`, wire = '';
    for (let x = 40; x < w; x += 160) { const y = r.yAt(x); s += `<rect x="${r1(x)}" y="${r1(y - 60)}" width="3" height="62"/><rect x="${r1(x - 10)}" y="${r1(y - 56)}" width="23" height="2.5"/>`; wire += (x === 40 ? 'M' : 'L') + r1(x + 1.5) + ' ' + r1(y - 55) + (x + 160 < w ? `Q${r1(x + 81)} ${r1(y - 40)}` : ''); }
    for (let x = 10; x < w; x += 50 + rand() * 120) if (rand() < .5) { const sz = 16 + rand() * 24, y = r.yAt(x) + 3; s += rand() < .6 ? jrPine(x, y, sz) : jrRound(x, y, sz); }
    return s + wdLamps(r, c, W, step, N);
  },
  cafe(name, c, W, step, N, rand) {
    const {w, h} = c;
    if (name === 'far') { let s = ''; for (let x = 0; x < w;) { const bw = 40 + rand() * 90, bh = h * (.25 + rand() * .6); s += `<rect x="${r1(x)}" y="${r1(h - bh)}" width="${r1(bw)}" height="${r1(bh + 2)}"/>`; for (let wy = h - bh + 10; wy < h - 10; wy += 16) for (let wx = x + 6; wx < x + bw - 8; wx += 13) if (rand() < .35) s += `<rect class="win" x="${r1(wx)}" y="${r1(wy)}" width="6" height="8"/>`; x += bw + 4 + rand() * 10; } return s; }
    if (name === 'mid') { let s = '', top = h * .5; for (let x = 0; x < w;) { const bw = 70 + rand() * 120, bh = h * (.4 + rand() * .45); s += `<path d="M${r1(x)} ${h + 2}V${r1(h - bh)}${rand() < .5 ? `l${r1(bw / 2)} -18l${r1(bw / 2)} 18` : `h${r1(bw)}`}V${h + 2}Z"/>`; for (let wy = h - bh + 14; wy < h - 12; wy += 22) for (let wx = x + 10; wx < x + bw - 12; wx += 20) if (rand() < .45) s += `<rect class="win" x="${r1(wx)}" y="${r1(wy)}" width="9" height="12"/>`; x += bw + rand() * 6; } const r = {yAt: () => h - 4}; return s + wdLamps(r, c, W, step, N, 'street'); }
    return `<rect x="0" y="${r1(h * .55)}" width="${w}" height="${r1(h * .45 + 2)}"/>`;
  },
  stars(name, c, W, step, N, rand) {
    const {w, h} = c;
    if (name === 'far') return `<path d="${jrRidge(w, h, 200, .55, .8, rand).d}"/>`;
    if (name === 'mid') { const r = jrRidge(w, h, 260, .6, .82, rand); const ox = W * .55 + rand() * 200, oy = r.yAt(ox); return `<path d="${r.d}"/><g class="obs"><rect x="${r1(ox - 22)}" y="${r1(oy - 30)}" width="44" height="32"/><path d="M${r1(ox - 24)} ${r1(oy - 30)}a24 24 0 0 1 48 0z"/><rect class="slit" x="${r1(ox - 3)}" y="${r1(oy - 52)}" width="6" height="18"/></g>` + wdLamps(r, c, W, step, N); }
    return `<path d="${jrRidge(w, h, 150, .55, .8, rand).d}"/>`;
  },
  seasons(name, c, W, step, N, rand) {
    if (name !== 'mid') return null;
    const {w, h} = c, r = jrRidge(w, h, 210, .3, .6, rand); let s = `<path d="${r.d}"/>`;
    for (let x = 10; x < w; x += 46 + rand() * 110) if (rand() < .6) { const sz = 18 + rand() * 26, y = r.yAt(x) + 3; s += `<g class="tree"><rect x="${r1(x - 1.5)}" y="${r1(y - sz * .5)}" width="3" height="${r1(sz * .5)}"/><circle class="crown" cx="${r1(x)}" cy="${r1(y - sz * .62)}" r="${r1(sz * .34)}"/><circle class="crown" cx="${r1(x - sz * .2)}" cy="${r1(y - sz * .45)}" r="${r1(sz * .25)}"/><circle class="crown" cx="${r1(x + sz * .2)}" cy="${r1(y - sz * .47)}" r="${r1(sz * .26)}"/></g>`; }
    return s + wdLamps(r, c, W, step, N);
  },
  cinema() { return ''; },
  lofi(name, c, W, step, N, rand) {
    const {w, h} = c;
    if (name === 'far') {
      let s = '';
      for (let fx = W * .7 + rand() * 300; fx < w; fx += 1800 + rand() * 900) s += `<g class="fuji"><path d="M${r1(fx - 260)} ${h}L${r1(fx - 40)} ${r1(h * .2)}Q${r1(fx)} ${r1(h * .14)} ${r1(fx + 40)} ${r1(h * .2)}L${r1(fx + 260)} ${h}Z"/><path class="cap" d="M${r1(fx - 40)} ${r1(h * .2)}Q${r1(fx)} ${r1(h * .14)} ${r1(fx + 40)} ${r1(h * .2)}L${r1(fx + 72)} ${r1(h * .33)}l-22 -8l-18 12l-16 -12l-16 12l-18 -12l-22 8Z"/></g>`;
      for (let x = 0; x < w;) { const bw = 30 + rand() * 60, bh = h * (.12 + rand() * .3); s += `<rect class="city" x="${r1(x)}" y="${r1(h - bh)}" width="${r1(bw)}" height="${r1(bh + 2)}"/>`; for (let wy = h - bh + 8; wy < h - 6; wy += 12) for (let wx = x + 5; wx < x + bw - 6; wx += 10) if (rand() < .3) s += `<rect class="win" x="${r1(wx)}" y="${r1(wy)}" width="4" height="5"/>`; x += bw + 3 + rand() * 8; }
      return s;
    }
    if (name === 'mid') {
      let s = '', wire = '';
      const top = y => h - y;
      for (let x = 0; x < w;) { const bw = 120 + rand() * 120, bh = h * (.32 + rand() * .22), y = top(bh);
        s += `<g class="house"><rect x="${r1(x + 8)}" y="${r1(y)}" width="${r1(bw - 16)}" height="${r1(bh + 2)}"/><path class="roof" d="M${r1(x - 10)} ${r1(y + 4)}Q${r1(x + bw / 2)} ${r1(y - 20)} ${r1(x + bw + 10)} ${r1(y + 4)}L${r1(x + bw - 6)} ${r1(y - 12)}Q${r1(x + bw / 2)} ${r1(y - 34)} ${r1(x + 6)} ${r1(y - 12)}Z"/>${rand() < .7 ? `<rect class="win" x="${r1(x + bw * .3)}" y="${r1(y + bh * .3)}" width="${r1(bw * .22)}" height="${r1(bh * .22)}"/>` : ''}${rand() < .35 ? `<rect class="vend" x="${r1(x + bw - 34)}" y="${r1(h - 46)}" width="20" height="44" rx="2"/>` : ''}</g>`;
        x += bw + 10 + rand() * 40; }
      for (let x = 60; x < w; x += 220) { s += `<rect class="pole" x="${r1(x)}" y="${r1(h * .1)}" width="4" height="${r1(h * .9 + 2)}"/><rect class="pole" x="${r1(x - 14)}" y="${r1(h * .14)}" width="32" height="3"/>`; wire += `${x === 60 ? 'M' : ''}${r1(x + 2)} ${r1(h * .15)}${x + 220 < w ? `Q${r1(x + 112)} ${r1(h * .24)} ` : ''}`; }
      for (let x = 500 + rand() * 600; x < w; x += 1400 + rand() * 1200) s += `<g class="torii"><rect x="${r1(x)}" y="${r1(h * .3)}" width="8" height="${r1(h * .7 + 2)}"/><rect x="${r1(x + 70)}" y="${r1(h * .3)}" width="8" height="${r1(h * .7 + 2)}"/><path d="M${r1(x - 18)} ${r1(h * .28)}Q${r1(x + 39)} ${r1(h * .22)} ${r1(x + 96)} ${r1(h * .28)}l2 -9Q${r1(x + 39)} ${r1(h * .13)} ${r1(x - 20)} ${r1(h * .19)}Z"/><rect x="${r1(x - 6)}" y="${r1(h * .36)}" width="90" height="6"/></g>`;
      const off = Math.min(W * .34, 470);
      for (let st = 0; st <= N + 1; st++) { const x = W / 2 + st * step * c.f + off, y = h * .46;
        s += `<g class="jr-lamp chochin" data-s="${st}"><circle class="glow" fill="url(#jrGlow)" cx="${r1(x)}" cy="${r1(y)}" r="40"/><path class="post" d="M${r1(x)} ${r1(y - 30)}v10"/><rect class="bulb" x="${r1(x - 9)}" y="${r1(y - 20)}" width="18" height="26" rx="8"/><path class="band" d="M${r1(x - 7)} ${r1(y - 18)}h14M${r1(x - 7)} ${r1(y + 4)}h14"/></g>`; }
      return `<defs><radialGradient id="jrGlow"><stop offset="0" style="stop-color:var(--glow);stop-opacity:.9"/><stop offset=".35" style="stop-color:var(--glow);stop-opacity:.32"/><stop offset="1" style="stop-color:var(--glow);stop-opacity:0"/></radialGradient></defs>${s}<path class="wire" d="${wire}"/>`;
    }
    let s = `<rect x="0" y="${r1(h * .62)}" width="${w}" height="${r1(h * .38 + 2)}"/>`;
    for (let x = 80 + rand() * 200; x < w; x += 260 + rand() * 380) { const sz = 40 + rand() * 40, y = h * .64; s += `<g class="sakura"><path class="trunk" d="M${r1(x)} ${r1(y)}q-4 ${r1(-sz * .6)} 6 ${r1(-sz)}"/>${[0, 1, 2, 3, 4].map(k => `<circle class="bloom" cx="${r1(x + 6 + Math.cos(k * 1.3) * sz * .42)}" cy="${r1(y - sz - Math.sin(k * 1.3) * sz * .28)}" r="${r1(sz * (.26 + rand() * .12))}"/>`).join('')}</g>`; }
    return s;
  },
  book(name, c, W, step, N, rand) {
    const {w, h} = c;
    if (name === 'far') { let s = ''; for (let x = 0; x < w;) { const sw = 160 + rand() * 120, top = h * (.18 + rand() * .1); s += `<rect class="shelf" x="${r1(x)}" y="${r1(top)}" width="${r1(sw)}" height="${r1(h - top + 2)}"/>`; for (let row = 0; row < 3; row++) { const y0 = top + 14 + row * (h - top) / 3.2, bh = (h - top) / 3.2 - 18; let bx = x + 10; while (bx < x + sw - 14) { const bw = 7 + rand() * 9, hh = bh * (.7 + rand() * .3); s += `<rect class="spine s${Math.floor(rand() * 4)}" x="${r1(bx)}" y="${r1(y0 + bh - hh)}" width="${r1(bw)}" height="${r1(hh)}"/>`; bx += bw + 1.5; } } x += sw + 26; } return s; }
    if (name === 'mid') {
      const y = Math.round(h * .62); let s = `<rect class="mantel" x="0" y="${y}" width="${w}" height="${h - y + 2}"/><rect class="mantel-lip" x="0" y="${y - 6}" width="${w}" height="8"/>`;
      const off = Math.min(W * .34, 470);
      for (let st = 0; st <= N + 1; st++) { const x = W / 2 + st * step * c.f + off, ch = 34 + (st * 13) % 22;
        s += `<g class="jr-lamp candle" data-s="${st}"><circle class="glow" fill="url(#jrGlow)" cx="${r1(x)}" cy="${r1(y - ch - 14)}" r="46"/><rect class="wax" x="${r1(x - 6)}" y="${r1(y - ch)}" width="12" height="${ch}" rx="2"/><path class="post" d="M${r1(x)} ${r1(y - ch)}v-5"/><path class="bulb flame" d="M${r1(x)} ${r1(y - ch - 22)}c5 6 5 11 0 15c-5-4-5-9 0-15z"/></g>`; }
      for (let x = 120 + rand() * 200; x < w; x += 380 + rand() * 500) { const k = rand(); s += k < .4 ? `<g class="prop"><rect x="${r1(x)}" y="${y - 22}" width="40" height="22" rx="2"/><rect x="${r1(x + 4)}" y="${y - 30}" width="34" height="8" rx="2"/></g>` : k < .7 ? `<g class="prop"><path d="M${r1(x)} ${y}l6-30h16l6 30z"/><path class="sprig" d="M${r1(x + 14)} ${y - 30}c-8-18 2-30 10-36M${r1(x + 14)} ${y - 30}c6-14 16-20 20-22"/></g>` : `<g class="prop"><rect x="${r1(x)}" y="${y - 46}" width="34" height="46" rx="3"/><rect class="frame-in" x="${r1(x + 5)}" y="${y - 41}" width="24" height="30"/></g>`; }
      return `<defs><radialGradient id="jrGlow"><stop offset="0" style="stop-color:var(--glow);stop-opacity:.9"/><stop offset=".35" style="stop-color:var(--glow);stop-opacity:.32"/><stop offset="1" style="stop-color:var(--glow);stop-opacity:0"/></radialGradient></defs>` + s;
    }
    return `<rect x="0" y="${r1(h * .7)}" width="${w}" height="${r1(h * .3 + 2)}"/>`;
  }
};

/* ---------- Weather: snow, leaves, gulls and starlight ---------- */
function wdMotes(mode, W, H) {
  const k = Math.min(1.6, Math.max(.5, W * H / 1.3e6)), R = Math.random, n = {snow: 90, leaves: 28, gulls: 6, twinkle: 30}[mode];
  return Array.from({length: Math.round(n * k)}, () => ({x: R() * W, y: mode === 'gulls' ? H * (.08 + R() * .3) : R() * H, r: R(), a: R() * 6.28, v: R()}));
}
function wdDraw(c, mode, m, alpha, t, dt, W, H, still) {
  const mv = still ? 0 : dt;
  for (const p of m) {
    if (mode === 'snow') { p.y += (.5 + p.v * .9) * mv; p.x += Math.sin(t * .8 + p.a) * .4 * mv; if (p.y > H + 5) { p.y = -5; p.x = Math.random() * W; } c.globalAlpha = alpha * (.5 + .5 * p.r); c.fillStyle = '#fff'; c.beginPath(); c.arc(p.x, p.y, 1 + p.r * 2.2, 0, 6.283); c.fill(); }
    else if (mode === 'leaves') { p.y += (.6 + p.v * .7) * mv; p.x += (.3 + Math.sin(t * 1.2 + p.a) * .9) * mv; p.a += .02 * mv; if (p.y > H + 10) { p.y = -10; p.x = Math.random() * W; } if (p.x > W + 10) p.x = -10; c.globalAlpha = alpha * .85; c.fillStyle = ['#d9773a', '#c9a13a', '#a9502a', '#e09a4a'][Math.floor(p.r * 4)]; c.save(); c.translate(p.x, p.y); c.rotate(p.a * 2); c.beginPath(); c.ellipse(0, 0, 6 + p.r * 3, 3 + p.r, 0, 0, 6.283); c.fill(); c.restore(); }
    else if (mode === 'gulls') { p.x += (.5 + p.v * .5) * mv; p.y += Math.sin(t * .7 + p.a) * .15 * mv; if (p.x > W + 30) { p.x = -30; p.y = H * (.08 + Math.random() * .3); } const f = Math.sin(t * (4 + p.v * 2) + p.a) * 4, s = 6 + p.r * 5; c.globalAlpha = alpha * .7; c.strokeStyle = 'rgba(40,40,50,.7)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(p.x - s, p.y - f); c.quadraticCurveTo(p.x - s / 2, p.y - s / 2, p.x, p.y); c.quadraticCurveTo(p.x + s / 2, p.y - s / 2, p.x + s, p.y - f); c.stroke(); }
    else if (mode === 'twinkle') { const tw = still ? .6 : .5 + .5 * Math.sin(t * (1.5 + p.v * 2) + p.a); c.globalAlpha = alpha * tw; c.drawImage(fxGlow('tw', 8, 'rgba(255,246,220,1)', 'rgba(255,240,210,0)'), p.x - 4 - p.r * 3, p.y * .7 - 4 - p.r * 3, 8 + p.r * 6, 8 + p.r * 6); }
  }
  c.globalAlpha = 1;
}

/* ---------- Hook the journey engine ---------- */
{
  const pal0 = jrPalette, art0 = jrLayerArt, motes0 = jrMotes, draw0 = jrDrawMotes, shell0 = jrShell, set0 = jrSetWorld, top0 = jrTop, plane0 = jrPlane;
  jrPalette = function (pos) { const E = WD_ENGINE[WD.w]; if (!E?.pal || jrPageOf(pos)?.atmosphere) return pal0(pos); const out = E.pal(pos, jrN()); if (jrPageOf(pos)?.particles === false) out.mode = 'none'; return out; };
  jrLayerArt = function (name, c, W, step, N, rand) { const A = WD_ART[WD.w]; const s = A ? A(name, c, W, step, N, rand) : null; return s ?? art0(name, c, W, step, N, rand); };
  jrMotes = function (mode, W, H) { return ['snow', 'leaves', 'gulls', 'twinkle'].includes(mode) ? wdMotes(mode, W, H) : motes0(mode, W, H); };
  jrDrawMotes = function (c, mode, m, alpha, t, dt, W, H, still) { if (!m.length || alpha <= 0) return; if (['snow', 'leaves', 'gulls', 'twinkle'].includes(mode)) return wdDraw(c, mode, m, alpha, t, dt, W, H, still); return draw0(c, mode, m, alpha, t, dt, W, H, still); };
  jrShell = function (force) {
    const fresh = force || !app.querySelector('#jr');
    shell0.apply(this, arguments);
    const root = app.querySelector('#jr'); if (!root || !fresh) return;
    root.className = 'wd-' + WD.w;
    const over = wdOverlay(WD.w); if (over) root.querySelector('.jr-vignette').insertAdjacentHTML('beforebegin', over);
    if (WD.w === 'stars') wdConstellation();
  };
  jrSetWorld = function (pos, instant) {
    set0.apply(this, arguments);
    const root = document.querySelector('#jr'); if (!root) return;
    if (WD.w === 'stars') wdConstellation(pos);
    if (WD.w === 'cinema' && !instant && !jrReduced()) { root.classList.remove('wd-cut'); void root.offsetWidth; root.classList.add('wd-cut'); }
    if (WD.w === 'train') root.classList.toggle('wd-moving', !instant);
  };
  jrTop = function (pos) {
    top0.apply(this, arguments);
    const E = WD_ENGINE[WD.w], c = document.querySelector('.jr-label'), N = jrN();
    if (E?.label && c && pos >= 0 && pos < N) c.textContent = `${WD.w === 'cinema' ? '' : `Chapter ${pos + 1} of ${N} · `}${E.label(pos, N)}${viewData.scenes[pos]?.title ? ' · ' + viewData.scenes[pos].title : ''}`;
  };
  jrPlane = function (dir) {
    if (WD.w === 'stars') { const F = JR.fx; if (F && !jrReduced()) F.shoot = {x: F.W * (.2 + Math.random() * .5), y: F.H * (.05 + Math.random() * .15), life: 0}; return; }
    if (WD_ENGINE[WD.w]?.plane === false) return;
    return plane0.apply(this, arguments);
  };
  const p0 = preview;
  preview = function (d, ...rest) {
    if (d && typeof d === 'object') { WD.w = worldOf(d); d = {...d, readerStyle: 'journey'}; }
    return p0.call(this, d, ...rest);
  };
}
function wdOverlay(w) {
  if (w === 'train') return `<div class="wd-frame wd-train" aria-hidden="true"><i class="pane"></i><i class="curtain l"></i><i class="curtain r"></i><i class="sill"></i></div>`;
  if (w === 'cafe') return `<div class="wd-frame wd-cafe" aria-hidden="true"><i class="fog"></i><i class="drops"></i><i class="bar v"></i><i class="bar h"></i><svg class="cup" viewBox="0 0 120 90"><path d="M14 30h70v18c0 20-16 34-35 34S14 68 14 48Z" fill="#efe4d2"/><path d="M84 38c14 0 18 18 0 20" fill="none" stroke="#efe4d2" stroke-width="7"/><ellipse cx="49" cy="30" rx="35" ry="7" fill="#7a4a2a"/><path d="M38 20c-6-8 6-10 0-18M52 20c-6-8 6-10 0-18" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="2.5" stroke-linecap="round" class="steam"/><ellipse cx="50" cy="84" rx="48" ry="5" fill="#d9ccb6"/></svg></div>`;
  if (w === 'cinema') return `<div class="wd-frame wd-cinema" aria-hidden="true"><i class="beam"></i><i class="strip l"></i><i class="strip r"></i><i class="grain"></i><i class="flick"></i></div>`;
  if (w === 'lofi') return `<div class="wd-frame wd-lofi" aria-hidden="true"><i class="pane"></i><i class="scan"></i><svg class="sill" viewBox="0 0 1200 90" preserveAspectRatio="none"><rect x="0" y="40" width="1200" height="50" fill="#2a1f3a"/><rect x="0" y="34" width="1200" height="10" fill="#3d2f52"/></svg><svg class="cat" viewBox="0 0 120 70"><path d="M10 62C8 40 26 26 52 28C66 29 78 34 84 42L88 26L96 38L104 24L106 46C112 54 110 64 102 66H18C12 66 10 64 10 62Z" fill="#14101f"/><path d="M10 60C-2 58 -2 44 8 42" fill="none" stroke="#14101f" stroke-width="6" stroke-linecap="round"/><path d="M92 48q3 -2 6 0M98 48q3 -2 6 0" stroke="#ffcf8a" stroke-width="1.6" fill="none"/></svg><svg class="plant" viewBox="0 0 80 110"><path d="M22 76h36l-5 30H27Z" fill="#c96a4a"/><path d="M40 76C38 54 24 44 12 40M40 76C42 50 56 38 70 32M40 76C40 52 40 36 38 18M40 74C30 62 20 60 8 62M40 74C52 64 64 62 76 66" stroke="#4f7a4a" stroke-width="5" fill="none" stroke-linecap="round"/></svg><svg class="mug" viewBox="0 0 60 60"><path d="M8 20h34v24c0 8-6 12-17 12S8 52 8 44Z" fill="#e8dcf2"/><path d="M42 26c10 0 10 14 0 14" fill="none" stroke="#e8dcf2" stroke-width="4"/><path class="steam" d="M18 14c-4-6 4-8 0-14M30 14c-4-6 4-8 0-14" stroke="rgba(255,255,255,.5)" stroke-width="2" fill="none"/></svg></div>`;
  if (w === 'book') return `<div class="wd-frame wd-candle" aria-hidden="true"><i class="warm"></i></div>`;
  if (w === 'stars') return `<div class="wd-frame wd-atlas" aria-hidden="true"><svg class="wd-const" preserveAspectRatio="none"></svg></div>`;
  if (w === 'seasons' || w === 'seaside' || w === 'day') return '';
  return '';
}
/* One star per chapter, joined into a constellation as they're read. */
function wdConstellation(pos) {
  const svg = document.querySelector('.wd-const'); if (!svg) return;
  const N = jrN(), W = innerWidth, H = innerHeight, rand = jrRng(jrSeed((viewData.title || '') + 'sky'));
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  if (!svg.dataset.n || +svg.dataset.n !== N || +svg.dataset.w !== W) {
    const pts = []; for (let k = 0; k <= N; k++) { const u = N ? k / N : .5; pts.push([W * (.1 + .8 * u) + (rand() - .5) * W * .06, H * (.1 + .16 * Math.sin(u * Math.PI * 1.3 + rand())) + rand() * H * .08]); }
    svg.dataset.n = N; svg.dataset.w = W;
    svg.innerHTML = pts.slice(1).map((p, k) => `<line class="ln" data-k="${k + 1}" x1="${pts[k][0].toFixed(1)}" y1="${pts[k][1].toFixed(1)}" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}"/>`).join('') + pts.map((p, k) => `<g class="st" data-k="${k}"><circle class="halo" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="14"/><path d="${stkStar(p[0], p[1], k === N ? 9 : 6.5, k === N ? 3.4 : 2.4)}"/></g>`).join('');
  }
  if (pos === undefined) pos = JR.pos;
  svg.querySelectorAll('.st').forEach(s => { const k = +s.dataset.k; s.classList.toggle('lit', JR.seen.has(k === N ? N : k) || (k === N && pos >= N)); s.classList.toggle('here', k === pos); });
  svg.querySelectorAll('.ln').forEach(l => { const k = +l.dataset.k; l.classList.toggle('lit', JR.seen.has(k) && JR.seen.has(k - 1)); });
}
addEventListener('resize', () => { if (WD.w === 'stars' && document.querySelector('.wd-const')) wdConstellation(); });
