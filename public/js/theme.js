/* ==================================================================
   Dearloom (v12) · Theme switch and the new home page
   ================================================================== */

function setTheme(t) {
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem('unfoldTheme', t); } catch (e) {}
  const b = document.querySelector('.theme-toggle');
  if (b) { b.setAttribute('aria-label', t === 'light' ? 'Switch to dark mode' : 'Switch to light mode'); b.setAttribute('aria-pressed', t === 'light'); }
}
function toggleTheme() { setTheme(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'); }
setTheme(document.documentElement.dataset.theme || 'dark');

/* The still life: a leather book tied with a wax-sealed ribbon, a letter
   tucked inside, a pressed sprig of lavender and a candle. */
function libArt() {
  const seal = typeof stkWave === 'function' ? stkWave(0, 0, 25, 2.2, 11) : 'M-25 0a25 25 0 1 0 50 0a25 25 0 1 0 -50 0';
  const lav = Array.from({length: 9}, (_, i) => { const y = -i * 9, s = i % 2 ? 1 : -1; return `<ellipse cx="${s * 4}" cy="${y - 4}" rx="3.4" ry="5.6" transform="rotate(${s * 28} ${s * 4} ${y - 4})"/>`; }).join('');
  return `<svg viewBox="10 100 540 370" role="img" aria-label="A leather-bound letter tied with a ribbon and wax seal, beside a lit candle">
  <defs>
    <radialGradient id="lgHalo"><stop offset="0" stop-color="rgb(255,214,150)" stop-opacity=".55"/><stop offset=".35" stop-color="rgb(255,180,100)" stop-opacity=".16"/><stop offset="1" stop-color="rgb(255,170,90)" stop-opacity="0"/></radialGradient>
    <linearGradient id="lgCover" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#46644b"/><stop offset=".55" stop-color="#34503a"/><stop offset="1" stop-color="#223727"/></linearGradient>
    <linearGradient id="lgCandle" x1="0" x2="1"><stop offset="0" stop-color="#f6ead2"/><stop offset=".6" stop-color="#e9d6b3"/><stop offset="1" stop-color="#c9b089"/></linearGradient>
    <linearGradient id="lgBrass" x1="0" x2="1"><stop offset="0" stop-color="#8a6526"/><stop offset=".45" stop-color="#e3be6e"/><stop offset="1" stop-color="#7a581f"/></linearGradient>
    <linearGradient id="lgFlame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff9a3c"/><stop offset=".5" stop-color="#ffd37a"/><stop offset="1" stop-color="#fff6d8"/></linearGradient>
    <radialGradient id="lgSeal" cx=".35" cy=".3"><stop offset="0" stop-color="#c0566a"/><stop offset=".55" stop-color="#8c2d3e"/><stop offset="1" stop-color="#5e1a26"/></radialGradient>
    <linearGradient id="lgRibbon" x1="0" x2="1"><stop offset="0" stop-color="#6e1f2d"/><stop offset=".5" stop-color="#9b3445"/><stop offset="1" stop-color="#6e1f2d"/></linearGradient>
  </defs>
  <circle class="halo" cx="92" cy="128" r="230" fill="url(#lgHalo)"/>
  <ellipse class="lib-shadow" cx="300" cy="418" rx="230" ry="26"/>
  <g class="book" transform="rotate(-7 310 300)">
    <rect x="150" y="372" width="318" height="20" rx="3" fill="#e9dbbd"/>
    <path d="M152 378H466M152 384H466" stroke="#c9b48e" stroke-width="1"/>
    <rect x="356" y="150" width="128" height="74" rx="3" fill="#f4e9d2" transform="rotate(9 420 187)"/>
    <path d="M358 152L420 196L482 152" fill="none" stroke="#d8c3a0" stroke-width="2" transform="rotate(9 420 187)"/>
    <rect x="140" y="186" width="330" height="192" rx="9" fill="url(#lgCover)"/>
    <rect x="140" y="186" width="26" height="192" rx="6" fill="#1d3023" opacity=".75"/>
    <rect x="178" y="202" width="276" height="160" rx="4" fill="none" stroke="#d4a95a" stroke-width="1.4" opacity=".9"/>
    <rect x="186" y="210" width="260" height="144" rx="3" fill="none" stroke="#d4a95a" stroke-width=".7" opacity=".55"/>
    ${[[178, 202, 1, 1], [454, 202, -1, 1], [178, 362, 1, -1], [454, 362, -1, -1]].map(([x, y, a, b]) => `<path d="M${x} ${y + b * 22}Q${x} ${y} ${x + a * 22} ${y}" fill="none" stroke="#d4a95a" stroke-width="1.4"/><circle cx="${x + a * 9}" cy="${y + b * 9}" r="2.4" fill="#d4a95a"/>`).join('')}
    <text x="268" y="292" text-anchor="middle" font-family="'Pinyon Script','Snell Roundhand',cursive" font-size="50" fill="#e8c57d">Letters</text>
    <text x="268" y="322" text-anchor="middle" font-family="'EB Garamond',Georgia,serif" font-size="13" letter-spacing="5" fill="#d4a95a" opacity=".85">FOR YOU</text>
    <rect x="352" y="182" width="24" height="200" fill="url(#lgRibbon)"/>
    <path d="M352 382L340 446L356 436L364 452L370 382Z" fill="#7f2534"/>
    <path d="M376 382L392 440L377 434L372 450L366 382Z" fill="#932f40"/>
    <g transform="translate(364 270)"><path d="${seal}" fill="url(#lgSeal)"/><circle r="17" fill="none" stroke="#6b1d2a" stroke-width="2"/><text y="8" text-anchor="middle" font-family="Georgia,serif" font-size="22" fill="#f1cdb2">✳</text><ellipse cx="-9" cy="-10" rx="7" ry="4" fill="#fff" opacity=".18" transform="rotate(-30 -9 -10)"/></g>
    <g transform="translate(212 360) rotate(-24)">
      <path d="M0 0C2 -30 4 -60 6 -96" stroke="#8b9a6b" stroke-width="2" fill="none"/>
      <path d="M2 -20C-12 -26 -20 -38 -20 -48C-8 -42 0 -32 2 -20Z" fill="#7f9370"/>
      <g fill="#9d86b5" transform="translate(5 -46)">${lav}</g>
    </g>
  </g>
  <g class="candle">
    <ellipse cx="92" cy="404" rx="62" ry="15" fill="url(#lgBrass)"/>
    <ellipse cx="92" cy="400" rx="50" ry="10" fill="#5e451a" opacity=".55"/>
    <rect x="80" y="380" width="24" height="18" fill="url(#lgBrass)"/>
    <rect x="66" y="198" width="52" height="188" rx="5" fill="url(#lgCandle)"/>
    <path d="M66 206C66 198 72 194 80 196C84 214 88 222 92 196C100 194 112 194 118 204V214C114 222 112 236 108 230C104 222 104 206 98 204C94 212 90 210 86 206C80 220 76 240 72 232C69 224 68 214 66 214Z" fill="#fbf2df"/>
    <path d="M92 198V182" stroke="#3a2a1c" stroke-width="2.4" stroke-linecap="round"/>
    <path class="flame" d="M92 128C102 146 110 160 104 174C100 184 84 184 80 174C74 160 82 146 92 128Z" fill="url(#lgFlame)"/>
    <path class="flame-core" d="M92 152C97 162 99 170 96 176C94 180 90 180 88 176C85 170 87 162 92 152Z" fill="#fffdf2"/>
  </g>
</svg>`;
}

home = function () {
  jrExit();
  const has = draft && (draft.scenes?.some(s => s.body) || draft.title !== blank().title);
  const motes = Array.from({length: 14}, (_, i) => `<i style="left:${4 + (i * 53) % 44}%;animation-duration:${7 + (i * 37) % 7}s;animation-delay:${-(i * 1.7)}s"></i>`).join('');
  app.innerHTML = `<div class="lib-home">
  <section class="lib-hero">
    <div class="lib-copy">
      <p class="lib-kicker">A keepsake letter, bound by hand</p>
      <h1 class="lib-title">Some words deserve <em>to be kept.</em></h1>
      <p class="lib-sub">Answer a few gentle questions and Dearloom binds your memories into a letter they open by candlelight, page by page, with your song playing softly in the background.</p>
      <div class="lib-cta"><button class="primary" onclick="askStart()">Begin a letter</button><button class="ghost" onclick="jrPreviewFrom(demo,home)">Open an example</button></div>
      ${has ? `<p class="lib-note">You have a letter in progress. <button onclick="studio()">Continue “${esc(draft.title)}”</button></p>` : '<p class="lib-note">Free to write. No account needed until you send.</p>'}
    </div>
    <div class="lib-art"><div class="lib-light"></div><div class="lib-motes" aria-hidden="true">${motes}</div>${libArt()}</div>
  </section>
  <section class="lib-section lib-reveal">
    <p class="lib-kicker">How it’s made</p>
    <h2 class="lib-h2">Three quiet steps, <em>no blank page.</em></h2>
    <p class="lib-lead">You don’t need to be a writer. Dearloom asks the right questions, then shapes your answers into something that feels like it took weeks.</p>
    <div class="lib-steps">
      ${[['I', 'Answer a few questions', 'Who it’s for, how it began, the small things only you two know. Skip anything you like.'], ['II', 'Make it yours', 'Add photos, pressed-flower stickers and your own song, starting at exactly the right moment.'], ['III', 'Seal it and send it', 'It arrives in their inbox like real post, today or on the date you choose.']].map(([n, t, p]) => `<article class="lib-card"><span class="pin" aria-hidden="true"></span><b>${n}</b><h3>${t}</h3><p>${p}</p></article>`).join('')}
    </div>
  </section>
  <section class="lib-section lib-gift lib-reveal">
    <div>
      <p class="lib-kicker">What they receive</p>
      <h2 class="lib-h2">An heirloom, <em>not a link.</em></h2>
      <ul class="lib-list">
        <li>A wax-sealed opening that’s a little different every time</li>
        <li>Pages that turn like an old book, by candlelight</li>
        <li>Your song, starting exactly where you choose</li>
        <li>A hidden note they can choose to unfold</li>
      </ul>
    </div>
    <div class="lib-mail" aria-label="Example of the email they receive"><small>Special delivery · from you</small><h4>For someone special</h4><div class="seal" aria-hidden="true">✳</div><p>Someone has sealed a little journey for you. Find a quiet moment and break the seal.</p><span class="btn">Break the seal →</span></div>
  </section>
  <section class="lib-quote lib-reveal">
    <p>Some things are too important for a text message.</p>
    <div class="lib-cta"><button class="primary" onclick="askStart()">Begin a letter</button></div>
  </section></div>`;
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), {threshold: .15}) : null;
  document.querySelectorAll('.lib-reveal').forEach(el => io ? io.observe(el) : el.classList.add('seen'));
  scrollTo(0, 0);
};

/* ---------- Start ---------- */
account();
{ const link = new URLSearchParams(location.search).get('letter'); if (window.UNFOLD_EMBED) preview(window.UNFOLD_EMBED); else if (link && /^[\w-]+$/.test(link)) openLink(link); else if (readerRoute) preview(demo); else home(); }
