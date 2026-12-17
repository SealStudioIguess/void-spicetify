(function void2() {
  const S = window.Spicetify;
  if (!S?.Player?.origin || !S?.Platform?.History || !document.querySelector('.Root__main-view')) return setTimeout(void2, 300);
  if (document.getElementById('v-dock')) return;
  const P = S.Player, H = S.Platform.History, B = document.body;
  const ic = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  const I = {
    home:'M3 11l9-8 9 8v10h-6v-6H9v6H3z', search:'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4',
    lib:'M4 4v16M9 4v16M14 4l6 16', heart:'M12 20S4 15 4 9a4 4 0 018-1 4 4 0 018 1c0 6-8 11-8 11z',
    queue:'M4 6h16M4 12h16M4 18h10', prev:'M19 5L8 12l11 7zM5 5v14', next:'M5 5l11 7-11 7zM19 5v14',
    play:'M8 5l11 7-11 7z', pause:'M8 5v14M16 5v14',
    shuffle:'M3 6h4l10 12h4M3 18h4L17 6h4', repeat:'M4 11V7h16l-3-3M20 13v4H4l3 3'
  };
  const el = (id, html) => { const e = document.createElement('div'); e.id = id; e.innerHTML = html; B.appendChild(e); return e; };
  el('v-bg', '');
  const btn = (a, t) => `<button data-a="${a}" title="${t}" aria-label="${t}">${ic(I[a])}</button>`;
  const dock = el('v-dock', btn('home','Home')+btn('search','Search')+btn('lib','Library')+btn('heart','Liked Songs')+btn('queue','Queue'));
  const pl = el('v-player', `<div id="v-art"></div><div id="v-meta"><b></b><span></span></div>
    <div id="v-mid"><div id="v-btns">${btn('shuffle','Shuffle')}${btn('prev','Previous')}${btn('play','Play / pause')}${btn('next','Next')}${btn('repeat','Repeat')}</div>
    <div id="v-seek"><i></i><input type="range" max="1000" value="0" aria-label="Seek"><i></i></div></div>
    <input id="v-vol" type="range" max="100" aria-label="Volume">`);
  const act = {
    home:() => H.push('/'), search:() => H.push('/search'), heart:() => H.push('/collection/tracks'), queue:() => H.push('/queue'),
    lib:() => B.classList.toggle('v-drawer'),
    prev:() => P.back(), next:() => P.next(), play:() => P.togglePlay(), shuffle:() => P.toggleShuffle(), repeat:() => P.toggleRepeat()
  };
  [dock, pl].forEach(r => r.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.a !== 'lib') B.classList.remove('v-drawer');
    act[b.dataset.a]();
  }));
  H.listen?.(() => B.classList.remove('v-drawer'));
  const q = s => pl.querySelector(s), seek = q('#v-seek input'), vol = q('#v-vol'), T = pl.querySelectorAll('#v-seek i');
  let drag = false, hold = 0, volHold = 0, volTimer = null, raw = -1, stamp = 0;
  const fill = () => {
    seek.style.setProperty('--p', seek.value / 10 + '%');
    vol.style.setProperty('--p', vol.value + '%');
  };
  seek.step = 'any';
  seek.oninput = () => { drag = true; fill(); };
  seek.onchange = () => { P.seek(Math.round(seek.value / 1000 * P.getDuration())); drag = false; hold = performance.now() + 700; };
  // throttle: at most one volume command per 80ms, always ending on the final value
  vol.oninput = () => {
    fill(); volHold = performance.now() + 700;
    if (!volTimer) volTimer = setTimeout(() => { volTimer = null; P.setVolume(vol.value / 100); }, 80);
  };
  (function frame() {
    requestAnimationFrame(frame);
    const now = performance.now(), r = P.getProgress() || 0, n = P.getDuration() || 1;
    if (r !== raw) { raw = r; stamp = now; }
    if (!drag && now > hold) seek.value = Math.min(1000, (r + (P.isPlaying() ? Math.min(now - stamp, 1000) : 0)) / n * 1000);
    fill();
  })();
  const fmt = ms => { const s = Math.floor((ms || 0) / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  let last = null, playing = null;
  function tick() {
    const d = P.data?.item, m = d?.metadata || {};
    if (d?.uri !== last) {
      last = d?.uri;
      let u = m.image_xlarge_url || m.image_url || '';
      u = u.replace('spotify:image:', 'https://i.scdn.co/image/');
      const bg = u ? `url("${u}")` : 'none';
      q('#v-art').style.backgroundImage = bg;
      document.getElementById('v-bg').style.backgroundImage = bg;
      q('#v-meta b').textContent = m.title || 'Nothing playing';
      q('#v-meta span').textContent = m.artist_name || '';
    }
    const on = !!P.isPlaying();
    if (on !== playing) {
      playing = on;
      pl.classList.toggle('on', on);
      q('[data-a=play]').innerHTML = ic(on ? I.pause : I.play);
    }
    q('[data-a=shuffle]').classList.toggle('lit', !!P.getShuffle());
    q('[data-a=repeat]').classList.toggle('lit', P.getRepeat() > 0);
    const p = P.getProgress() || 0, n = P.getDuration() || 1;
    T[0].textContent = fmt(p); T[1].textContent = fmt(n > 1 ? n : 0);
    if (performance.now() > volHold) vol.value = (P.getVolume() || 0) * 100;
  }
  setInterval(tick, 250); tick();
  B.classList.add('v-on');
  document.addEventListener('keydown', e => {
    if (e.ctrlKey && e.shiftKey && e.code === 'KeyU') B.classList.toggle('v-on');
    if (e.key === 'Escape') B.classList.remove('v-drawer');
  });
})();

/* ===== lyrics + extra animations ===== */
(function voidLyrics() {
  const S = window.Spicetify, pl = document.getElementById('v-player');
  if (!pl || !S?.Player) return setTimeout(voidLyrics, 300);
  if (document.getElementById('v-lyrics')) return;
  const P = S.Player, B = document.body;
  const b = document.createElement('button');
  b.id = 'v-lybtn'; b.title = 'Lyrics'; b.setAttribute('aria-label', 'Lyrics');
  b.innerHTML = '<span>Lyrics</span>';
  pl.insertBefore(b, pl.querySelector('#v-vol'));
  const eq = document.createElement('div');
  eq.id = 'v-eq'; eq.innerHTML = '<i></i><i></i><i></i><i></i>';
  pl.querySelector('#v-meta').appendChild(eq);
  const L = document.createElement('div');
  L.id = 'v-lyrics';
  L.innerHTML = '<div id="v-ver">Void 1.1</div><button id="v-lyclose" aria-label="Close lyrics">✕</button><div id="v-lines"></div>';
  B.appendChild(L);
  const box = L.querySelector('#v-lines');
  let uri = null, lines = [], synced = false, cur = -1, req = 0, userScroll = 0, failed = false;
  const limit = (pr, ms) => Promise.race([pr, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);

  async function fromSpotify(id) {
    const r = await limit(S.CosmosAsync.get(`https://spclient.wg.spotify.com/color-lyrics/v2/track/${id}?format=json&vocalRemoval=false&market=from_token`), 6000);
    const ls = r?.lyrics?.lines;
    if (!ls?.length) throw 0;
    return { synced: r.lyrics.syncType === 'LINE_SYNCED', lines: ls.map(l => ({ t: +l.startTimeMs, s: l.words || '♪' })) };
  }
  async function fromLrclib(m) {
    const q = new URLSearchParams({ track_name: m.title || '', artist_name: m.artist_name || '' });
    const r = await fetch('https://lrclib.net/api/search?' + q, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw 0;
    const all = await r.json(), d = (+m.duration || P.getDuration()) / 1000;
    const ok = all.filter(x => !d || Math.abs(x.duration - d) < 5).sort((x, y) => Math.abs(x.duration - d) - Math.abs(y.duration - d));
    const hit = ok.find(x => x.syncedLyrics) || ok.find(x => x.plainLyrics);
    if (!hit) throw 0;
    if (!hit.syncedLyrics) return { synced: false, lines: hit.plainLyrics.split('\n').map(s => ({ t: 0, s })) };
    const out = [];
    for (const row of hit.syncedLyrics.split('\n')) {
      const x = row.match(/^((?:\[\d+:\d+(?:\.\d+)?\]\s*)+)(.*)/);
      if (x) for (const g of x[1].matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)) out.push({ t: (g[1] * 60 + +g[2]) * 1000, s: x[2].trim() || '♪' });
    }
    out.sort((a, b) => a.t - b.t);
    if (!out.length) throw 0;
    return { synced: true, lines: out };
  }
  S.Platform?.History?.listen?.(() => open(false));
  function note(t) { box.textContent = ''; const p = document.createElement('p'); p.className = t.startsWith('Finding') ? 'note loading' : 'note'; p.textContent = t; box.appendChild(p); }
  async function load() {
    const it = P.data?.item, me = ++req;
    uri = it?.uri; lines = []; cur = -1; synced = false; failed = false; userScroll = 0;
    note('Finding lyrics…');
    let res = null;
    if (uri?.startsWith('spotify:track:')) {
      try { res = await fromSpotify(uri.split(':')[2]); }
      catch { try { res = await fromLrclib(it.metadata || {}); } catch {} }
    }
    if (me !== req) return;
    if (!res) { failed = true; return note('No lyrics found. Close and open Lyrics to try again'); }
    ({ lines, synced } = res);
    box.textContent = ''; box.scrollTop = 0;
    for (const l of lines) {
      const p = document.createElement('p');
      if (synced) l.s.split(/\s+/).filter(Boolean).forEach((w, k) => {
        if (k) p.append(' ');
        const e = document.createElement('span'); e.textContent = w; p.appendChild(e);
      });
      else p.textContent = l.s;
      if (synced) p.onclick = () => { userScroll = 0; P.seek(Math.round(l.t)); };
      p.style.setProperty('--i', Math.min(box.children.length, 12));
      box.appendChild(p);
    }
    box.classList.toggle('plain', !synced);
  }
  const open = v => { B.classList.toggle('v-ly', v); b.classList.toggle('lit', v); if (v && (failed || uri !== P.data?.item?.uri)) load(); };
  b.title = 'Lyrics (right-click: Spicy Lyrics)';
  b.oncontextmenu = e => { e.preventDefault(); open(false); S.Platform.History.push('/SpicyLyrics'); };
  let base = 0, stamp = 0;
  (function frame() {
    requestAnimationFrame(frame);
    const pg = document.getElementById('SpicyLyricsPage');
    B.classList.toggle('v-spicy', !!pg && (!!document.fullscreenElement || !pg.closest('.Root__main-view')));
    if (!synced || cur < 0 || !B.classList.contains('v-ly')) return;
    // Player progress updates in steps; interpolate between them so the fill is continuous
    const raw = P.getProgress(), now = performance.now();
    if (raw !== base) { base = raw; stamp = now; }
    const t = raw + (P.isPlaying() ? Math.min(now - stamp, 1000) : 0);
    const l = lines[cur], p = box.children[cur]; if (!l || !p) return;
    const end = lines[cur + 1]?.t ?? l.t + 4000;
    const len = Math.max(400, Math.min(end - l.t, l.s.length * 95 + 500) * .94);
    const words = p.children; let total = 0;
    for (const w of words) total += w.textContent.length + 1;
    let at = Math.max(0, Math.min(1, (t - l.t) / len)) * total;
    for (const w of words) {
      const n = w.textContent.length + 1, f = Math.max(0, Math.min(1, at / n));
      w.style.setProperty('--f', (f * 100).toFixed(1) + '%');
      w.style.setProperty('--y', (-Math.sin(f * Math.PI) * .09).toFixed(3) + 'em');
      at -= n;
    }
  })();
  b.onclick = () => open(!B.classList.contains('v-ly'));
  L.querySelector('#v-lyclose').onclick = () => open(false);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') open(false); });
  document.getElementById('v-dock').addEventListener('click', () => open(false));
  ['wheel', 'touchmove'].forEach(ev => box.addEventListener(ev, () => userScroll = Date.now(), { passive: true }));
  let last = P.data?.item?.uri;
  setInterval(() => {
    const u = P.data?.item?.uri;
    if (u !== last) {
      last = u;
      pl.classList.remove('swap'); void pl.offsetWidth; pl.classList.add('swap');
    }
    if (!B.classList.contains('v-ly')) return;
    if (u !== uri) return void load();
    if (!synced) return;
    const t = P.getProgress() + 250;
    let i = -1;
    while (i + 1 < lines.length && lines[i + 1].t <= t) i++;
    if (i === cur) return;
    cur = i;
    [...box.children].forEach((p, k) => { p.classList.toggle('now', k === i); p.classList.toggle('past', k < i); });
    const p = box.children[Math.max(i, 0)];
    if (p && Date.now() - userScroll > 3000) box.scrollTo({ top: p.offsetTop - box.clientHeight * .38, behavior: 'smooth' });
  }, 120);
  document.addEventListener('pointerdown', e => {
    if (!B.classList.contains('v-on') || !e.target.closest('#v-dock button, #v-player button')) return;
    const r = document.createElement('span'); r.className = 'v-ripple';
    r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px';
    B.appendChild(r); setTimeout(() => r.remove(), 650);
  });
})();

/* ===== volume percent ===== */
(function voidVolume() {
  const vol = document.getElementById('v-vol');
  if (!vol) return setTimeout(voidVolume, 300);
  if (document.getElementById('v-volpct')) return;
  const tip = document.createElement('div');
  tip.id = 'v-volpct'; document.body.appendChild(tip);
  let timer;
  const show = () => {
    const r = vol.getBoundingClientRect();
    tip.textContent = Math.round(vol.value) + '%';
    tip.style.left = r.left + 6.5 + (r.width - 13) * vol.value / 100 + 'px';
    tip.style.top = r.top - 42 + 'px';
    tip.classList.add('show');
    clearTimeout(timer); timer = setTimeout(() => tip.classList.remove('show'), 1200);
  };
  ['input', 'pointerdown', 'pointerenter'].forEach(e => vol.addEventListener(e, () => requestAnimationFrame(show)));
})();

/* ===== even more animations ===== */
(function voidFx() {
  const pl = document.getElementById('v-player');
  if (!pl) return setTimeout(voidFx, 300);
  if (document.getElementById('v-stars')) return;
  const B = document.body, st = document.createElement('div');
  st.id = 'v-stars';
  for (let i = 0; i < 28; i++) {
    const e = document.createElement('i');
    e.style.cssText = `left:${Math.random() * 100}%;animation-duration:${14 + Math.random() * 20}s;animation-delay:-${Math.random() * 30}s`;
    st.appendChild(e);
  }
  B.appendChild(st);
  const replay = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
  const S = window.Spicetify;
  S.Platform?.History?.listen?.(() => { const m = document.querySelector('.Root__main-view'); if (m) replay(m, 'v-page'); });
  let last = S.Player.data?.item?.uri;
  setInterval(() => {
    const u = S.Player.data?.item?.uri;
    if (u !== last) { last = u; replay(pl, 'artpop'); setTimeout(() => pl.classList.remove('artpop'), 900); }
  }, 250);
})();
