/* ==================================================================
   Dearloom (v16.2) · Paper sounds
   Made live in the browser, so no audio files load and no two sounds
   are quite the same. Built from filtered noise: a few crisp crinkles
   on top of a soft swish, the way real paper sounds.
     seal   a small wax crack, then the flap lifting
     slide  the letter sliding out of its envelope
     unfold the creases opening, one fold at a time
     turn   a page turning over
     note   a small folded note opening
     tap    the lightest touch, for choices at the desk
   In letters they follow the reader's mute button and the letter's own
   setting (Feel → Mood → Paper sounds). At the desk they're quieter
   and can be switched off from the ⋯ menu.
   ================================================================== */
const PS = {ctx: null, out: null, noise: null, last: {}};
const PS_GAIN = 3.2;
function psCtx() {
  if (!PS.ctx) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    try { PS.ctx = new C(); } catch (e) { return null; }
    PS.out = PS.ctx.createGain(); PS.out.gain.value = PS_GAIN;
    const comp = PS.ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4;
    PS.out.connect(comp).connect(PS.ctx.destination);
    /* Two seconds of noise, made once and reused. Pink-ish: softer than white noise. */
    const len = PS.ctx.sampleRate * 2, buf = PS.ctx.createBuffer(1, len, PS.ctx.sampleRate), d = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; b0 = .997 * b0 + w * .029; b1 = .985 * b1 + w * .032; b2 = .95 * b2 + w * .048; d[i] = (b0 + b1 + b2 + w * .18) * .9; }
    PS.noise = buf;
  }
  if (PS.ctx.state === 'suspended') PS.ctx.resume().catch(() => {});
  return PS.ctx;
}
['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, () => { if (PS.ctx?.state === 'suspended') PS.ctx.resume().catch(() => {}); }, {passive: true, capture: true}));
const psR = (a, b) => a + Math.random() * (b - a);

/* One filtered noise grain. */
function psGrain(t, {dur = .05, freq = 3000, q = 1.2, gain = .3, type = 'bandpass', attack = .004, sweep = 0, hp = 500}) {
  const c = PS.ctx, src = c.createBufferSource(); src.buffer = PS.noise;
  const f = c.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
  if (sweep) f.frequency.exponentialRampToValueAtTime(Math.max(80, freq * sweep), t + dur);
  const h = c.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = hp;
  const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
  src.connect(f).connect(h).connect(g).connect(PS.out);
  src.start(t, psR(0, 1.6), dur + .05);
}
/* Crinkles: a scatter of tiny bright grains. */
function psCrinkle(t, n, spread, level, bright = 1) {
  for (let i = 0; i < n; i++) psGrain(t + Math.pow(Math.random(), 1.4) * spread, {dur: psR(.012, .045), freq: psR(2600, 6200) * bright, q: psR(.8, 2.2), gain: psR(.25, .7) * level, attack: .002});
}
/* Swish: one longer, softer breath of paper moving through air. */
function psSwish(t, dur, level, from = 900, to = 2600) {
  psGrain(t, {dur, freq: from, sweep: to / from, q: .7, gain: level, attack: dur * .35, hp: 300});
}
const PS_SOUNDS = {
  tap: (t, v) => { psCrinkle(t, 4, .035, 1.1 * v); },
  pick: (t, v) => { psSwish(t, .18, .5 * v, 1500, 2800); psCrinkle(t + .02, 7, .12, 1 * v); },
  turn: (t, v) => { psSwish(t, .42, .5 * v, 700, 3200); psCrinkle(t + .05, 14, .32, .55 * v); psGrain(t + .36, {dur: .09, freq: 260, type: 'lowpass', q: .5, gain: .25 * v, hp: 60}); },
  unfold: (t, v) => { for (let k = 0; k < 2; k++) { const s = t + k * psR(.22, .3); psSwish(s, .2, .3 * v, 1100, 2400); psCrinkle(s + .03, 9, .14, .6 * v, 1.05); } },
  slide: (t, v) => { psSwish(t, .7, .38 * v, 500, 1500); psCrinkle(t + .1, 8, .55, .3 * v, .8); },
  seal: (t, v) => {
    psGrain(t, {dur: .03, freq: 1800, q: 3, gain: .9 * v, attack: .001, hp: 200});
    psGrain(t + .012, {dur: .07, freq: 650, type: 'lowpass', q: .6, gain: .5 * v, hp: 90});
    psCrinkle(t + .03, 6, .08, .45 * v, .7);
    PS_SOUNDS.slide(t + .45, v * .9);
  },
  note: (t, v) => { psSwish(t, .16, .5 * v, 1400, 3000); psCrinkle(t + .02, 9, .14, .9 * v); },
  finale: (t, v) => { PS_SOUNDS.unfold(t, v); psCrinkle(t + .6, 10, .5, .25 * v, 1.2); }
};
/* Play one; quiet = the desk's softer level. Repeats within 90 ms are ignored. */
function paperSound(kind, opts = {}) {
  if (!psOn(opts.where)) return;
  const now = performance.now(); if (now - (PS.last[kind] || 0) < 90) return; PS.last[kind] = now;
  const c = psCtx(); if (!c || !PS_SOUNDS[kind]) return;
  const vol = (opts.where === 'desk' ? .45 : .8) * (opts.vol ?? 1);
  try { PS_SOUNDS[kind](c.currentTime + .01, vol); } catch (e) {}
}
function psOn(where) {
  if (where === 'desk') { try { return localStorage.getItem('unfoldDeskSound') !== 'off'; } catch (e) { return true; } }
  const d = typeof viewData !== 'undefined' && viewData ? viewData : null;
  if (d && d.paperSound === 'off') return false;
  if (PS.muted || (typeof musicMuted !== 'undefined' && musicMuted) || (typeof AMB !== 'undefined' && AMB.muted)) return false;
  return true;
}

/* ---------- In the letter ---------- */
{ const o0 = jrOpen; jrOpen = function () { const was = JR.pos === -2 && !JR.busy; const r = o0.apply(this, arguments); if (was) paperSound('seal'); return r; }; }
{ const b0 = bkOpened; bkOpened = function () { const first = !BK.opened; const r = b0.apply(this, arguments); if (first) paperSound('slide'); return r; }; }
{ const g0 = jrGo; jrGo = function (n) { const ok = !JR.busy && JR.pos !== -2 && n !== JR.pos && n >= -1 && n <= jrN(); const r = g0.apply(this, arguments); if (ok) paperSound('turn'); return r; }; }
{ const p0 = jrPaint; jrPaint = function (pos) { const r = p0.apply(this, arguments); if (pos >= -1) setTimeout(() => paperSound(pos === jrN() ? 'finale' : 'unfold'), dlCalm() ? 0 : 160); return r; }; }
document.addEventListener('click', e => { if (e.target.closest('.jr-note')) paperSound('note'); }, true);

/* ---------- At the desk ---------- */
document.addEventListener('click', e => {
  if (!document.querySelector('.dk')) return;
  const b = e.target.closest('[data-dk]'); if (!b) return;
  const a = b.dataset.dk;
  if (a === 'paper' || a === 'border' || a === 'envelope') paperSound('pick', {where: 'desk'});
  else if (a === 'next' || a === 'page' || a === 'example' || a === 'freshGo') paperSound('turn', {where: 'desk', vol: .55});
  else if (a === 'seal') paperSound('seal', {where: 'desk'});
  else if (['theme', 'typeSet', 'stk', 'world', 'combo', 'moment', 'when', 'occasion', 'song'].includes(a)) paperSound('tap', {where: 'desk'});
}, true);

/* Every letter gets one way to go quiet. Music and ambient buttons already
   mute paper too; a letter with neither gets its own small sound switch. */
{ const t0 = jrTop; jrTop = function (pos) {
  t0.apply(this, arguments);
  const r = document.querySelector('.jr-top-r'); if (!r || pos < -1 || viewData?.paperSound === 'off') return;
  if (r.querySelector('.music-toggle,.amb-btn,.ps-btn')) return;
  r.insertAdjacentHTML('beforeend', `<button class="jr-btn ghost small ps-btn" onclick="PS.muted=!PS.muted;this.textContent=PS.muted?'🔇':'🔊';this.setAttribute('aria-pressed',PS.muted)" aria-label="Paper sounds" aria-pressed="${!!PS.muted}">${PS.muted ? '🔇' : '🔊'}</button>`);
}; }
