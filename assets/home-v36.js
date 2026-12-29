/* لوحة الوقت المباشرة v36: ساعة تناظرية + مواقيت الصلاة بعدّاد وقوس شمس + التاريخ والقمر + طقس متحرك */
(() => {
  'use strict';
  const TZ = 'Asia/Riyadh', PK = 'scc-prayer-times-cache', WK = 'h36-weather-v1';
  const $ = (s, r = document) => r.querySelector(s);
  const pad = n => String(n).padStart(2, '0');
  const rf = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  function now() { const ms = Date.now(), o = {}; rf.formatToParts(new Date(ms)).forEach(p => { if (p.type !== 'literal') o[p.type] = +p.value; }); return { y: o.year, mo: o.month, d: o.day, h: o.hour, m: o.minute, s: o.second, ms: ms % 1000, sod: o.hour * 3600 + o.minute * 60 + o.second }; }
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const to12 = (h, m) => `${((h + 11) % 12) + 1}:${pad(m)}`;
  const ampm = h => (h < 12 ? 'ص' : 'م');
  const parseT = v => { const m = String(v || '').match(/(\d{1,2}):(\d{2})/); return m ? +m[1] * 3600 + +m[2] * 60 : null; };

  /* ───── أيقونات ───── */
  const PI = {
    Fajr: '<path d="M4 17h16M7 17a5 5 0 0 1 10 0M12 6v3M5.6 10.6l1.8 1.8M18.4 10.6l-1.8 1.8"/>',
    Sunrise: '<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 6v4M9.5 8.2 12 5.7l2.5 2.5"/>',
    Dhuhr: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
    Asr: '<circle cx="12" cy="13" r="3.6"/><path d="M12 5v2M4.5 13H3M21 13h-1.5M6.3 7.3l1.2 1.2M17.7 7.3l-1.2 1.2M3 20h18"/>',
    Maghrib: '<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 7v4M9.5 9.5 12 12l2.5-2.5"/>',
    Isha: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>'
  };
  const pico = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PI[k]}</svg>`;
  const NAMES = { Fajr: 'الفجر', Dhuhr: 'الظهر', Asr: 'العصر', Maghrib: 'المغرب', Isha: 'العشاء' };
  const ORDER = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

  /* ───── بناء الهيكل ───── */
  function ticks() {
    let s = ''; for (let i = 0; i < 60; i++) { const a = i * 6, big = i % 5 === 0; s += `<line x1="100" y1="${big ? 13 : 16}" x2="100" y2="${big ? 24 : 21}" transform="rotate(${a} 100 100)" class="${big ? 'tb' : 'ts'}"/>`; } return s;
  }
  const HTML = `
  <article class="h36-card h36-clock" aria-label="الساعة">
    <div class="h36-dial"><svg viewBox="0 0 200 200" role="img" aria-label="ساعة تناظرية">
      <defs><linearGradient id="h36g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".5" stop-color="#d4af37"/><stop offset="1" stop-color="#8a6a14"/></linearGradient>
      <radialGradient id="h36f" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="var(--dial-a)"/><stop offset="1" stop-color="var(--dial-b)"/></radialGradient></defs>
      <circle cx="100" cy="100" r="96" fill="url(#h36g)"/><circle cx="100" cy="100" r="91.5" fill="url(#h36f)"/><circle cx="100" cy="100" r="84" fill="none" stroke="rgba(212,175,55,.18)"/>
      <g id="h36ticks">${ticks()}</g>
      <g class="num"><text x="100" y="45">12</text><text x="161" y="105">3</text><text x="100" y="167">6</text><text x="39" y="105">9</text></g>
      <path id="h36arc" d="" fill="none" stroke="rgba(212,175,55,.55)" stroke-width="3" stroke-linecap="round"/>
      <g id="h36hh"><path d="M97 108V58l3-8 3 8v50z" class="hand"/></g>
      <g id="h36mm"><path d="M98 110V34l2-8 2 8v76z" class="hand"/></g>
      <g id="h36ss"><line x1="100" y1="122" x2="100" y2="24" class="sec"/><circle cx="100" cy="100" r="3.2" class="sec-dot"/></g>
      <circle cx="100" cy="100" r="6" fill="url(#h36g)"/><circle cx="100" cy="100" r="2.2" fill="#10151b"/>
    </svg></div>
    <div class="h36-digital"><b id="h36HM">--:--</b><span class="h36-sec" id="h36S">00</span><em id="h36AP">م</em></div>
    <div class="h36-sub"><i class="h36-live-dot"></i> توقيت الرياض <span dir="ltr">GMT+3</span></div>
  </article>

  <article class="h36-card h36-prayer" aria-label="مواقيت الصلاة">
    <header><h3>مواقيت الصلاة</h3><span class="h36-badge" id="h36PState">—</span></header>
    <div class="h36-pmain">
      <div class="h36-ring"><svg viewBox="0 0 140 140" aria-hidden="true"><defs><linearGradient id="h36rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset="1" stop-color="#c9951f"/></linearGradient></defs>
        <circle cx="70" cy="70" r="60" fill="none" class="rt"/><circle id="h36RingV" cx="70" cy="70" r="60" fill="none" stroke="url(#h36rg)" stroke-width="9" stroke-linecap="round" transform="rotate(-90 70 70)" stroke-dasharray="0 377"/></svg>
        <div class="h36-ring-in"><small>متبقٍ على</small><b id="h36Next">—</b><span id="h36Count" dir="ltr">--:--:--</span></div></div>
      <div class="h36-pinfo"><div class="h36-nextline"><span class="h36-nico" id="h36NIco"></span><div><small>الصلاة القادمة</small><strong id="h36NName">—</strong></div><time id="h36NTime" dir="ltr">--:--</time></div>
        <div class="h36-sun"><svg viewBox="0 0 240 100" aria-hidden="true">
<defs><linearGradient id="h36dome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd45a" stop-opacity=".30"/><stop offset="1" stop-color="#ffd45a" stop-opacity="0"/></linearGradient>
<linearGradient id="h36prog" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff9f43"/><stop offset=".5" stop-color="#ffd45a"/><stop offset="1" stop-color="#ffb347"/></linearGradient>
<radialGradient id="h36core" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff6c8"/><stop offset="1" stop-color="#ffb52e"/></radialGradient>
<filter id="h36blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter></defs>
<path d="M14 84 Q120 -44 226 84 Z" fill="url(#h36dome)" class="dome"/>
<path id="h36SunPath" d="M14 84 Q120 -44 226 84" class="sp"/>
<path id="h36SunDone" d="M14 84 Q120 -44 226 84" class="sd" pathLength="1" stroke-dasharray="0 1" stroke="url(#h36prog)"/>
<line x1="4" y1="84" x2="236" y2="84" class="hz"/>
<circle cx="14" cy="84" r="3.2" class="hm"/><circle cx="226" cy="84" r="3.2" class="hm"/>
<line x1="120" y1="20" x2="120" y2="27" class="noon"/>
<g id="h36Sun"><circle r="15" class="sun-glow" filter="url(#h36blur)"/><g class="sun-rays">${[0,45,90,135,180,225,270,315].map(a=>`<line x1="0" y1="-10" x2="0" y2="-13.5" transform="rotate(${a})"/>`).join('')}</g><circle r="6.4" class="sun-core" fill="url(#h36core)"/></g>
<g id="h36MoonG" style="opacity:0"><circle r="13" class="moon-glow" filter="url(#h36blur)"/><path d="M-1 -7.5 A7.5 7.5 0 1 0 6 3 A6 6 0 0 1 -1 -7.5Z" class="moon-core"/></g>
</svg>
          <div class="h36-sunl"><span>الشروق <b id="h36Sr" dir="ltr">--</b></span><span id="h36SunMid">—</span><span>الغروب <b id="h36Ss" dir="ltr">--</b></span></div></div></div>
    </div>
    <ul class="h36-plist" id="h36PList"></ul>
  </article>

  <article class="h36-card h36-dw" aria-label="التاريخ والطقس">
    <div class="h36-date">
      <div class="h36-day"><small id="h36Mon">—</small><b id="h36DayN">--</b></div>
      <div class="h36-dtx"><strong id="h36Wk">—</strong><span id="h36Greg">—</span><span class="h36-hij" id="h36Hij">—</span><em id="h36Ram" hidden>رمضان المبارك 🌙</em></div>
      <div class="h36-moon" id="h36Moon" title=""></div>
    </div>
    <div class="h36-weather" id="h36W" data-cat="none"><div class="h36-wload">جارٍ تحميل حالة الجو…</div></div>
  </article>`;

  /* ───── الساعة ───── */
  let sunTimes = { sr: null, ss: null };
  function tickClock(t) {
    const sec = t.s + t.ms / 1000, min = t.m + sec / 60, hr = (t.h % 12) + min / 60;
    const set = (id, deg) => { const e = $(id); if (e) e.setAttribute('transform', `rotate(${deg} 100 100)`); };
    set('#h36ss', reduce() ? t.s * 6 : sec * 6); set('#h36mm', min * 6); set('#h36hh', hr * 30);
  }
  function tickDigital(t) {
    $('#h36HM').textContent = `${pad(((t.h + 11) % 12) + 1)}:${pad(t.m)}`; $('#h36S').textContent = pad(t.s); $('#h36AP').textContent = ampm(t.h);
    const day = sunTimes.sr != null && t.sod >= sunTimes.sr && t.sod < sunTimes.ss;
    const root = $('#h36Live'); if (root) root.dataset.day = day ? '1' : '0';
  }

  /* ───── الصلاة ───── */
  function timings() { try { const c = JSON.parse(localStorage.getItem(PK) || 'null'); return c && c.timings ? c.timings : null; } catch (_) { return null; } }
  let lastKey = '';
  function buildList(T, nowS) {
    const arr = ORDER.map(k => ({ k, s: parseT(T[k]) })); const nextIdx = arr.findIndex(p => p.s > nowS); const passed = arr.filter(p => p.s <= nowS);
    const curK = passed.length ? passed[passed.length - 1].k : null; const key = arr.map(p => p.s).join() + nextIdx + curK;
    if (key === lastKey) return; lastKey = key;
    $('#h36PList').innerHTML = arr.map((p, i) => { const st = i === nextIdx ? 'next' : (p.s <= nowS ? (p.k === curK ? 'cur' : 'past') : 'future'); const h = Math.floor(p.s / 3600), m = Math.floor(p.s % 3600 / 60); return `<li class="${st}"><i>${pico(p.k)}</i><span>${NAMES[p.k]}</span><b dir="ltr">${to12(h, m)} <small>${ampm(h)}</small></b></li>`; }).join('');
  }
  function tickPrayer(t) {
    const T = timings(); if (!T) { $('#h36PState').textContent = 'جارٍ التحميل'; return; }
    const nowS = t.sod + t.ms / 1000, P = ORDER.map(k => ({ k, s: parseT(T[k]) })).filter(p => p.s != null); if (P.length < 5) return;
    const sr = parseT(T.Sunrise), mg = parseT(T.Maghrib); sunTimes = { sr, ss: mg };
    buildList(T, t.sod);
    let ni = P.findIndex(p => p.s > nowS), next, prev;
    if (ni === -1) { next = { k: 'Fajr', s: P[0].s + 86400 }; prev = P[4]; } else if (ni === 0) { next = P[0]; prev = { k: 'Isha', s: P[4].s - 86400 }; } else { next = P[ni]; prev = P[ni - 1]; }
    const left = Math.max(0, next.s - nowS), prog = Math.min(1, Math.max(0, (nowS - prev.s) / (next.s - prev.s)));
    const hh = Math.floor(left / 3600), mm = Math.floor(left % 3600 / 60), ss = Math.floor(left % 60);
    $('#h36Count').textContent = `${pad(hh)}:${pad(mm)}:${pad(ss)}`;
    $('#h36Next').textContent = NAMES[next.k]; $('#h36NName').textContent = NAMES[next.k];
    const nh = Math.floor((next.s % 86400) / 3600), nm = Math.floor(next.s % 3600 / 60);
    $('#h36NTime').innerHTML = `${to12(nh, nm)} <small>${ampm(nh)}</small>`; $('#h36NIco').innerHTML = pico(next.k);
    $('#h36RingV').setAttribute('stroke-dasharray', `${(prog * 377).toFixed(1)} 377`);
    const st = $('#h36PState'), since = nowS - prev.s; const live = $('#h36Live');
    let state = 'normal';
    if (left <= 600) { st.textContent = 'اقترب موعد الصلاة'; state = 'soon'; }
    else if (since >= 0 && since <= 1200) { st.textContent = `دخل وقت ${NAMES[prev.k]}`; state = 'now'; }
    else if (sr != null && nowS >= sr && nowS < P[1].s) { st.textContent = 'بعد الشروق'; }
    else { st.textContent = 'اليوم'; }
    live.dataset.pstate = state;
    // قوس الشمس
    $('#h36Sr').textContent = to12(Math.floor(sr / 3600), Math.floor(sr % 3600 / 60)); $('#h36Ss').textContent = to12(Math.floor(mg / 3600), Math.floor(mg % 3600 / 60));
    const mg2 = $('#h36MoonG'), path = $('#h36SunPath'), f = (nowS - sr) / (mg - sr), g = $('#h36Sun'), mid = $('#h36SunMid');
    if (f >= 0 && f <= 1) { const pt = path.getPointAtLength(path.getTotalLength() * f); g.setAttribute('transform', `translate(${pt.x} ${pt.y})`); g.style.opacity = 1; mg2.style.opacity = 0; $('#h36SunDone').setAttribute('stroke-dasharray', `${f} 1`); const rem = Math.max(0, mg - nowS); mid.textContent = `باقي على الغروب ${Math.floor(rem / 3600)}س ${Math.floor(rem % 3600 / 60)}د`; }
    else { g.style.opacity = 0; const nl = (86400 - mg) + sr, nf = nowS >= mg ? (nowS - mg) / nl : (nowS + 86400 - mg) / nl, pt2 = path.getPointAtLength(path.getTotalLength() * Math.min(1, Math.max(0, nf))); mg2.setAttribute('transform', `translate(${pt2.x} ${pt2.y})`); mg2.style.opacity = 1; $('#h36SunDone').setAttribute('stroke-dasharray', '0 1'); mid.textContent = 'الليل 🌙'; }
  }

  /* ───── التاريخ والقمر ───── */
  function moonSVG(age) {
    const r = 15, c = 18, k = Math.cos(2 * Math.PI * age), rx = (r * Math.abs(k)).toFixed(2), lit = age < .5 ? 'R' : 'L', os = lit === 'R' ? 1 : 0, is = k > 0 ? (lit === 'R' ? 0 : 1) : (lit === 'R' ? 1 : 0);
    const d = `M${c} ${c - r} A${r} ${r} 0 0 ${os} ${c} ${c + r} A${rx} ${r} 0 0 ${is} ${c} ${c - r}Z`;
    return `<svg viewBox="0 0 36 36" aria-hidden="true"><defs><radialGradient id="h36mg" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff6cf"/><stop offset="1" stop-color="#e2c566"/></radialGradient></defs><circle cx="18" cy="18" r="15" class="mb"/><path d="${d}" fill="url(#h36mg)"/><circle cx="18" cy="18" r="15" fill="none" stroke="rgba(212,175,55,.5)"/></svg>`;
  }
  const moonName = a => (a < .03 || a > .97) ? 'محاق' : a < .22 ? 'هلال متزايد' : a < .28 ? 'تربيع أول' : a < .47 ? 'أحدب متزايد' : a < .53 ? 'بدر' : a < .72 ? 'أحدب متناقص' : a < .78 ? 'تربيع أخير' : 'هلال متناقص';
  let dateKey = '';
  function tickDate(t) {
    const k = `${t.y}-${t.mo}-${t.d}`; if (k === dateKey) return; dateKey = k;
    const d = new Date(Date.UTC(t.y, t.mo - 1, t.d, 9));
    const f = (o, l = 'ar-SA-u-ca-gregory-nu-latn') => new Intl.DateTimeFormat(l, { timeZone: 'UTC', ...o }).format(d);
    $('#h36DayN').textContent = t.d; $('#h36Mon').textContent = f({ month: 'long' }); $('#h36Wk').textContent = f({ weekday: 'long' });
    $('#h36Greg').textContent = `${t.d} ${f({ month: 'long' })} ${t.y} م`;
    const hp = {}; new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).formatToParts(d).forEach(p => { if (p.type !== 'literal') hp[p.type] = p.value; });
    $('#h36Hij').textContent = `${hp.day} ${hp.month} ${String(hp.year).replace(/\D/g, '')} هـ`;
    try { $('#h36Ram').hidden = Number(new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { timeZone: 'UTC', month: 'numeric' }).format(d)) !== 9; } catch (_) { }
    const jd = d.getTime() / 864e5 + 2440587.5, age = (((jd - 2451550.1) / 29.530588853) % 1 + 1) % 1; const m = $('#h36Moon'); m.innerHTML = moonSVG(age); m.title = moonName(age);
  }

  /* ───── الطقس ───── */
  const CAT = c => c === 0 ? 'clear' : (c === 1 || c === 2) ? 'partly' : c === 3 ? 'cloudy' : (c === 45 || c === 48) ? 'fog' : [71, 73, 75, 77, 85, 86].includes(c) ? 'snow' : [95, 96, 99].includes(c) ? 'storm' : [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(c) ? 'rain' : 'cloudy';
  const LBL = { clear: 'صحو', partly: 'غائم جزئيًا', cloudy: 'غائم', fog: 'ضباب', rain: 'أمطار', storm: 'عاصفة رعدية', snow: 'ثلوج' };
  const cloudP = 'M14 40h24a9 9 0 0 0 1.4-17.9A13.5 13.5 0 0 0 13.6 20 10 10 0 0 0 14 40z';
  function wicon(cat, day) {
    const sun = '<g class="w-sun"><circle cx="32" cy="32" r="10" fill="#ffd45a"/><g stroke="#ffd45a" stroke-width="3" stroke-linecap="round" class="w-rays"><path d="M32 12v5M32 47v5M12 32h5M47 32h5M18 18l3.5 3.5M42.5 42.5L46 46M46 18l-3.5 3.5M21.5 42.5L18 46"/></g></g>';
    const moon = '<g class="w-moon"><path d="M44 38a16 16 0 0 1-20-22 16 16 0 1 0 20 22z" fill="#f6e7b0"/></g><g class="w-stars" fill="#fff"><circle cx="14" cy="14" r="1.4"/><circle cx="50" cy="12" r="1.2"/><circle cx="52" cy="30" r="1"/></g>';
    const cl = (fill = '#e8edf3', cls = '') => `<g class="w-cloud ${cls}"><path d="${cloudP}" fill="${fill}" transform="translate(4 6)"/></g>`;
    const body = { clear: day ? sun : moon, partly: (day ? '<g transform="translate(-8 -8) scale(.8)">' + sun + '</g>' : '<g transform="translate(-6 -6) scale(.8)">' + moon + '</g>') + cl('#e8edf3'), cloudy: cl('#aeb9c6') + '<g transform="translate(14 -6) scale(.7)">' + cl('#d3dae3', 'c2') + '</g>', fog: '<g stroke="#c4ccd6" stroke-width="4" stroke-linecap="round" class="w-fog"><path d="M12 22h40M8 32h40M14 42h38"/></g>', rain: cl('#9fb0c2') + '<g stroke="#5aa9ff" stroke-width="3" stroke-linecap="round" class="w-rain"><path d="M22 46l-2 7M32 46l-2 7M42 46l-2 7"/></g>', storm: cl('#7c8a9c') + '<path class="w-bolt" d="M34 38l-8 12h6l-3 9 11-14h-6l4-7z" fill="#ffd45a"/>', snow: cl('#d3dae3') + '<g fill="#fff" class="w-snow"><circle cx="22" cy="48" r="2.4"/><circle cx="32" cy="52" r="2.4"/><circle cx="42" cy="48" r="2.4"/></g>' }[cat];
    return `<svg viewBox="0 0 64 64" class="w-ico" aria-hidden="true">${body}</svg>`;
  }
  function renderWeather(w, stale) {
    const host = $('#h36W'); if (!host || !w) return; const c = w.cur, cat = CAT(c.code), day = !!c.day;
    host.dataset.cat = cat; host.dataset.day = day ? '1' : '0';
    const hrs = w.hours.map(h => `<li><span>${h.t}</span>${wicon(CAT(h.code), h.day).replace('w-ico', 'w-ico sm')}<b>${h.temp}°</b></li>`).join('');
    host.innerHTML = `<div class="h36-wtop">${wicon(cat, day)}<div class="h36-wt"><b>${c.temp}°</b><span>${LBL[cat]}${stale ? ' · <i>آخر تحديث محفوظ</i>' : ''}</span></div><div class="h36-wmm"><span title="العظمى">▲ ${w.max}°</span><span title="الصغرى">▼ ${w.min}°</span></div></div>
    <div class="h36-wd"><span><i>🌡</i>الإحساس <b>${c.feels}°</b></span><span><i>💧</i>الرطوبة <b>${c.hum}%</b></span><span><i>🌬</i>الرياح <b>${c.wind} كم/س</b></span></div>
    <ul class="h36-wh">${hrs}</ul>`;
  }
  async function loadWeather() {
    let cache = null; try { cache = JSON.parse(localStorage.getItem(WK) || 'null'); } catch (_) { }
    if (cache && cache.data) renderWeather(cache.data, Date.now() - cache.ts > 3 * 3600 * 1000);
    if (cache && Date.now() - cache.ts < 20 * 60 * 1000) return;
    try {
      const url = 'https://api.open-meteo.com/v1/forecast?latitude=24.7136&longitude=46.6753&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day&hourly=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min&timezone=Asia%2FRiyadh&forecast_days=2';
      const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 8000); const r = await fetch(url, { cache: 'no-store', signal: ctl.signal }); clearTimeout(tm); if (!r.ok) throw 0;
      const j = await r.json(), cu = j.current; if (!cu) throw 0; const t = now(), cur = `${t.y}-${pad(t.mo)}-${pad(t.d)}T${pad(t.h)}:00`;
      let i0 = j.hourly.time.indexOf(cur); if (i0 < 0) i0 = 0; const hours = [];
      for (let k = 1; k <= 5; k++) { const i = i0 + k * 2 - 1; if (j.hourly.time[i]) hours.push({ t: ((+j.hourly.time[i].slice(11, 13) + 11) % 12 + 1) + (+j.hourly.time[i].slice(11, 13) < 12 ? 'ص' : 'م'), temp: Math.round(j.hourly.temperature_2m[i]), code: j.hourly.weather_code[i], day: j.hourly.is_day[i] }); }
      const data = { cur: { temp: Math.round(cu.temperature_2m), feels: Math.round(cu.apparent_temperature), hum: Math.round(cu.relative_humidity_2m), wind: Math.round(cu.wind_speed_10m), code: cu.weather_code, day: cu.is_day }, max: Math.round(j.daily.temperature_2m_max[0]), min: Math.round(j.daily.temperature_2m_min[0]), hours };
      localStorage.setItem(WK, JSON.stringify({ ts: Date.now(), data })); renderWeather(data, false);
    } catch (_) { if (!cache) { const h = $('#h36W'); if (h) h.innerHTML = '<div class="h36-wload">تعذر تحميل حالة الجو — سنعيد المحاولة تلقائيًا</div>'; setTimeout(loadWeather, 60000); } else setTimeout(loadWeather, 5 * 60000); }
  }

  /* ───── الإقلاع ───── */
  function mount() {
    if ($('#h36Live')) return true; const hero = $('.hero.v28-hero'); if (!hero) return false;
    const sec = document.createElement('section'); sec.id = 'h36Live'; sec.className = 'h36-live'; sec.setAttribute('aria-label', 'الوقت والتاريخ والطقس'); sec.innerHTML = HTML; hero.parentNode.insertBefore(sec, hero); return true;
  }
  function boot() {
    if (!mount()) { setTimeout(boot, 300); return; }
    let lastSec = -1;
    const frame = () => { const t = now(); tickClock(t); if (t.s !== lastSec) { lastSec = t.s; tickDigital(t); tickPrayer(t); tickDate(t); } if (!reduce()) requestAnimationFrame(frame); else setTimeout(frame, 1000); };
    frame(); loadWeather(); setInterval(loadWeather, 5 * 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) loadWeather(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

/* ═════════ سجل الفرص (فرص) وسجل اللوائح (استطلاع) — v28.26 ═════════
   بيانات مستقلة تتزامن مع المنصة الرئيسية (payload.govRegistry) وتنبيه أسبوعي بداية كل أسبوع. */
(() => {
  'use strict';
  const KEY = 'scc_gov_registry_v1', ACK = 'scc_gov_registry_ack_v1', TZ = 'Asia/Riyadh';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const KINDS = {
    furas: { name: 'منصة فرص', reg: 'سجل الفرص العقارية', singular: 'فرصة', url: 'https://furas.momah.gov.sa/ar/list-opportunities', statuses: ['قيد الدراسة', 'مرشّحة للتقديم', 'تم التقديم', 'استُبعدت'], done: ['تم التقديم', 'استُبعدت'], dl: 'آخر موعد للتقديم' },
    istitlaa: { name: 'منصة استطلاع', reg: 'سجل الأنظمة واللوائح', singular: 'مشروع لائحة', url: 'https://istitlaa.ncc.gov.sa/ar/Pages/default.aspx', statuses: ['قيد الدراسة', 'تم إبداء الملاحظات', 'لا تأثير علينا', 'صدرت'], done: ['تم إبداء الملاحظات', 'لا تأثير علينا', 'صدرت'], dl: 'آخر موعد لإبداء الملاحظات' }
  };
  const ICON = {
    building: '<path d="M4 21V7l8-4 8 4v14M9 21v-5h6v5M8 10h.01M12 10h.01M16 10h.01M8 13h.01M12 13h.01M16 13h.01"/>',
    doc: '<path d="M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6M10 9h2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4"/>', pin: '<path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"/>'
  };
  const ico = (k, c = '') => `<svg class="gr-i ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;

  /* ───── البيانات والدمج ───── */
  const load = () => { try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d && Array.isArray(d.items)) { d.deleted = d.deleted || {}; return d; } } catch (_) { } return { items: [], deleted: {} }; };
  const stamp = () => new Date().toISOString();
  function merge(a, b) {
    const del = { ...(a.deleted || {}), ...(b.deleted || {}) }; Object.keys(b.deleted || {}).forEach(k => { if ((a.deleted || {})[k] > b.deleted[k]) del[k] = a.deleted[k]; });
    const map = new Map(); [...(a.items || []), ...(b.items || [])].forEach(it => { if (!it || !it.id) return; const o = map.get(it.id); if (!o || String(it.updatedAt || '') > String(o.updatedAt || '')) map.set(it.id, it); });
    const items = [...map.values()].filter(it => !(del[it.id] && del[it.id] >= String(it.updatedAt || '')));
    return { items, deleted: del };
  }
  let pushT;
  function save(d, notify = true) {
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (_) { }
    refreshCards(); if (modal) drawModal();
    if (notify) { clearTimeout(pushT); pushT = setTimeout(() => { try { window.v50HomePush && window.v50HomePush(); } catch (_) { } }, 1500); }
  }
  window.SCCGovRegistry = { payload: () => load(), applyCloud: x => { if (!x || !Array.isArray(x.items)) return; save(merge(load(), x), false); } };
  if (window.__grPending) { window.SCCGovRegistry.applyCloud(window.__grPending); window.__grPending = null; }

  /* ───── الصلاحية والمستخدم ───── */
  function user() { try { return JSON.parse(localStorage.getItem('scc-v17-current-user') || sessionStorage.getItem('scc-v17-current-user') || 'null'); } catch (_) { return null; } }
  const canEdit = () => { const u = user(); return !!u && ['admin', 'manager', 'supervisor', 'legal', 'employee', 'officer', 'pr'].includes(u.role || (u.username === 'sultanms29' ? 'admin' : '')); };

  /* ───── الوقت ───── */
  const endOf = d => d ? new Date(d + 'T23:59:59+03:00').getTime() : null;
  const startOf = it => { const s = it.openDate ? new Date(it.openDate + 'T00:00:00+03:00').getTime() : Date.parse(it.createdAt || '') || Date.now(); return s; };
  const fmtD = d => { try { return new Intl.DateTimeFormat('ar-SA-u-ca-gregory', { timeZone: TZ, day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d + 'T12:00:00+03:00')); } catch (_) { return d || '—'; } };
  function calc(it) {
    const K = KINDS[it.kind], end = endOf(it.deadline), now = Date.now(), closed = K.done.includes(it.status);
    if (!end) return { state: 'none', ms: 0, pct: 0, closed };
    const ms = end - now, st = startOf(it), pct = Math.max(0, Math.min(100, ((now - st) / Math.max(1, end - st)) * 100));
    const days = Math.floor(ms / 864e5);
    const state = closed ? 'closed' : ms < 0 ? 'expired' : days <= 3 ? 'red' : days <= 14 ? 'amber' : 'green';
    return { state, ms, pct, days, closed, end };
  }
  const parts = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 }; };
  const stateTxt = c => c.state === 'closed' ? 'تم التعامل معها' : c.state === 'expired' ? 'انتهى الموعد' : c.state === 'none' ? 'بلا موعد' : c.days === 0 ? 'يغلق اليوم' : c.days <= 3 ? 'يغلق قريبًا' : 'مفتوحة';
  function stats(kind) {
    const list = load().items.filter(i => i.kind === kind).map(i => ({ i, c: calc(i) })), open = list.filter(o => !o.c.closed && o.c.state !== 'expired' && o.c.state !== 'none');
    open.sort((a, b) => a.c.ms - b.c.ms);
    return { total: list.length, open: open.length, soon: open.filter(o => o.c.days <= 7).length, next: open[0] || null, expired: list.filter(o => !o.c.closed && o.c.state === 'expired').length, list };
  }
  const nextTxt = s => s.next ? (s.next.c.days === 0 ? 'يغلق اليوم' : `أقرب موعد بعد ${s.next.c.days} يوم`) : 'لا مواعيد قادمة';

  /* ───── أزرار البطاقتين في الصفحة الرئيسية ───── */
  function injectCards() {
    document.querySelectorAll('.v4-platform').forEach(card => {
      const h = card.querySelector('h3')?.textContent || '', kind = h.includes('فرص') ? 'furas' : h.includes('استطلاع') ? 'istitlaa' : null;
      if (!kind || card.querySelector('.gr-open')) return;
      card.classList.add('gr-host', 'gr-host-' + kind);
      const box = card.querySelector('.v4-actions') || card;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'v4-action gr-open gr-open-' + kind; b.dataset.kind = kind;
      b.innerHTML = `${ico(kind === 'furas' ? 'building' : 'doc')}<span>${KINDS[kind].reg}</span><em class="gr-cnt" data-cnt="${kind}">0</em><small class="gr-nx" data-nx="${kind}"></small>`;
      b.onclick = () => openModal(kind); box.appendChild(b);
    });
    refreshCards();
  }
  function refreshCards() {
    ['furas', 'istitlaa'].forEach(k => { const s = stats(k); document.querySelectorAll(`[data-cnt="${k}"]`).forEach(e => { e.textContent = s.open; e.title = 'مفتوحة حاليًا'; e.classList.toggle('hot', s.soon > 0); });
      document.querySelectorAll(`[data-nx="${k}"]`).forEach(e => e.textContent = s.next ? nextTxt(s) : ''); });
  }

  /* ───── النافذة الكبيرة ───── */
  let modal = null, kindNow = 'furas', filter = 'all', tick = null;
  function openModal(kind) {
    kindNow = kind; filter = 'all';
    if (!modal) { modal = document.createElement('div'); modal.className = 'gr-modal'; modal.addEventListener('click', onClick); document.body.appendChild(modal); }
    drawModal(); document.documentElement.classList.add('gr-lock'); requestAnimationFrame(() => modal.classList.add('on'));
    clearInterval(tick); tick = setInterval(liveTick, 1000);
  }
  function closeModal() { if (!modal) return; modal.classList.remove('on'); document.documentElement.classList.remove('gr-lock'); clearInterval(tick); setTimeout(() => { modal && !modal.classList.contains('on') && (modal.remove(), modal = null); }, 250); }
  function ringSVG(c) {
    const R = 46, C = 2 * Math.PI * R, off = C * (1 - Math.min(100, c.pct) / 100);
    return `<svg class="gr-ring" viewBox="0 0 110 110"><circle class="gr-rt" cx="55" cy="55" r="${R}"/><circle class="gr-rp" cx="55" cy="55" r="${R}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 55 55)"/></svg>`;
  }
  function itemHTML(o) {
    const { i, c } = o, K = KINDS[i.kind], p = parts(c.ms), cd = c.state === 'none' ? '' : c.state === 'expired' ? '<b>انتهى</b>' : `<span><b data-u="d">${p.d}</b><i>يوم</i></span><span><b data-u="h">${pad(p.h)}</b><i>ساعة</i></span><span><b data-u="m">${pad(p.m)}</b><i>دقيقة</i></span><span><b data-u="s">${pad(p.s)}</b><i>ثانية</i></span>`;
    const stSel = canEdit() ? `<select data-act="status" data-id="${esc(i.id)}">${K.statuses.map(s => `<option ${s === i.status ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>` : `<span class="gr-chip">${esc(i.status)}</span>`;
    const acts = `${i.url ? `<a class="gr-btn" href="${esc(i.url)}" target="_blank" rel="noopener">${ico('link')}فتح الرابط</a>` : ''}${canEdit() ? `<button class="gr-btn" data-act="edit" data-id="${esc(i.id)}">${ico('edit')}تعديل</button><button class="gr-btn danger" data-act="del" data-id="${esc(i.id)}">${ico('trash')}حذف</button>` : ''}`;
    if (i.kind === 'furas') return `<article class="gr-item gr-f ${c.state}" data-id="${esc(i.id)}"><div class="gr-stub">${ringSVG(c)}<div class="gr-ringin"><b>${c.state === 'expired' || c.state === 'closed' || c.state === 'none' ? '—' : c.days}</b><small>${c.state === 'expired' ? 'منتهية' : c.state === 'closed' ? 'مغلقة' : 'يوم'}</small></div></div>
      <div class="gr-body"><div class="gr-top"><h4>${esc(i.title)}</h4><span class="gr-state">${stateTxt(c)}</span></div>
      <div class="gr-meta">${i.city ? `<span>${ico('pin')}${esc(i.city)}</span>` : ''}${i.type ? `<span>${esc(i.type)}</span>` : ''}${i.area ? `<span>المساحة: ${esc(i.area)}</span>` : ''}${i.deadline ? `<span>${ico('clock')}${K.dl}: <b>${fmtD(i.deadline)}</b></span>` : ''}</div>
      ${cd ? `<div class="gr-cd">${cd}</div>` : ''}${i.notes ? `<p class="gr-note">${esc(i.notes)}</p>` : ''}<div class="gr-foot">${stSel}<div class="gr-acts">${acts}</div></div></div></article>`;
    return `<article class="gr-item gr-i2 ${c.state}" data-id="${esc(i.id)}"><div class="gr-strip">${ico('doc')}<span>${esc(i.impact ? 'التأثير: ' + i.impact : 'غير محدد')}</span></div><div class="gr-body"><div class="gr-top"><h4>${esc(i.title)}</h4><span class="gr-state">${stateTxt(c)}</span></div>
      <div class="gr-meta">${i.entity ? `<span>الجهة: ${esc(i.entity)}</span>` : ''}${i.deadline ? `<span>${ico('clock')}${K.dl}: <b>${fmtD(i.deadline)}</b></span>` : ''}</div>
      <div class="gr-seg"><i style="width:${c.pct.toFixed(1)}%"></i></div><div class="gr-segl"><span>بداية الاستطلاع</span><span>${c.state === 'none' ? '' : c.state === 'closed' ? 'تم التعامل معها' : c.state === 'expired' ? 'انتهت فترة الملاحظات' : 'تنتهي بعد ' + c.days + ' يوم'}</span></div>
      ${cd ? `<div class="gr-cd">${cd}</div>` : ''}${i.notes ? `<p class="gr-note">${esc(i.notes)}</p>` : ''}<div class="gr-foot">${stSel}<div class="gr-acts">${acts}</div></div></div></article>`;
  }
  function drawModal() {
    if (!modal) return; const K = KINDS[kindNow], s = stats(kindNow);
    let list = s.list.slice().sort((a, b) => (a.c.closed - b.c.closed) || ((a.c.state === 'expired') - (b.c.state === 'expired')) || (a.c.ms - b.c.ms));
    const f = { all: () => true, open: o => !o.c.closed && o.c.state !== 'expired', soon: o => !o.c.closed && o.c.state !== 'expired' && o.c.state !== 'none' && o.c.days <= 7, done: o => o.c.closed || o.c.state === 'expired' }[filter];
    list = list.filter(f);
    const tab = (k, t, n) => `<button class="${filter === k ? 'on' : ''}" data-act="filter" data-f="${k}">${t}<em>${n}</em></button>`;
    modal.innerHTML = `<div class="gr-panel gr-${kindNow}" role="region" aria-label="سجل المنصة"><header class="gr-head"><div class="gr-hico">${ico(kindNow === 'furas' ? 'building' : 'doc')}</div><div class="gr-ht"><h3>${K.reg}</h3><p>${kindNow === 'furas' ? 'الفرص الاستثمارية والعقارية المتاحة في منصة فرص — لكل فرصة موعد إغلاق وعدّاد مباشر.' : 'مشروعات الأنظمة واللوائح المطروحة في منصة استطلاع — لكل مشروع مهلة لإبداء الملاحظات.'}</p></div><div class="gr-hbtns"><a class="gr-btn gold" href="${K.url}" target="_blank" rel="noopener">${ico('link')}فتح ${K.name}</a>${canEdit() ? `<button class="gr-btn solid" data-act="add">${ico('plus')}إضافة ${K.singular}</button>` : ''}<button class="gr-x" data-act="close" aria-label="إغلاق">${ico('x')}</button></div></header>
      <div class="gr-kpis"><div><span>${kindNow === 'furas' ? 'فرص مفتوحة' : 'مشروعات مفتوحة'}</span><b>${s.open}</b></div><div class="${s.soon ? 'warn' : ''}"><span>تغلق خلال 7 أيام</span><b>${s.soon}</b></div><div><span>أقرب موعد</span><b class="sm">${s.next ? (s.next.c.days === 0 ? 'اليوم' : s.next.c.days + ' يوم') : '—'}</b></div><div><span>إجمالي المسجّل</span><b>${s.total}</b></div></div>
      <div class="gr-tabs">${tab('all', 'الكل', s.total)}${tab('open', 'مفتوحة', s.open)}${tab('soon', 'تغلق قريبًا', s.soon)}${tab('done', 'مغلقة / منتهية', s.total - s.open)}</div>
      <div class="gr-list">${list.length ? list.map(itemHTML).join('') : `<div class="gr-empty">${ico(kindNow === 'furas' ? 'building' : 'doc')}<p>${s.total ? 'لا توجد عناصر في هذا التصنيف.' : 'لا يوجد شيء مسجّل بعد.'}</p>${canEdit() && !s.total ? `<button class="gr-btn solid" data-act="add">${ico('plus')}أضف أول ${K.singular}</button>` : ''}</div>`}</div></div>`;
  }
  function liveTick() {
    if (!modal || document.querySelector('.gr-form')) { if (!modal) return; }
    modal.querySelectorAll('.gr-item').forEach(el => { const it = load().items.find(x => x.id === el.dataset.id); if (!it) return; const c = calc(it); if (c.state === 'expired' && !el.classList.contains('expired') && !c.closed) { drawModal(); return; } if (c.ms <= 0) return; const p = parts(c.ms); [['d', p.d], ['h', pad(p.h)], ['m', pad(p.m)], ['s', pad(p.s)]].forEach(([u, v]) => { const b = el.querySelector(`[data-u="${u}"]`); if (b && b.textContent != v) b.textContent = v; }); });
  }

  /* ───── نموذج الإضافة والتعديل ───── */
  function form(id) {
    const K = KINDS[kindNow], old = id ? load().items.find(x => x.id === id) : null, v = k => esc(old?.[k] ?? '');
    const w = document.createElement('div'); w.className = 'gr-form-wrap';
    w.innerHTML = `<form class="gr-form gr-${kindNow}"><h4>${old ? 'تعديل' : 'إضافة'} ${K.singular}</h4>
      <label>${kindNow === 'furas' ? 'اسم الفرصة' : 'عنوان المشروع / اللائحة'} *<input name="title" required maxlength="200" value="${v('title')}"></label>
      ${kindNow === 'furas' ? `<div class="gr-row"><label>المدينة<input name="city" value="${v('city')}"></label><label>نوع الفرصة<input name="type" placeholder="تجاري / رياضي …" value="${v('type')}"></label><label>المساحة<input name="area" value="${v('area')}"></label></div>` : `<div class="gr-row"><label>الجهة المصدرة<input name="entity" value="${v('entity')}"></label><label>التأثير علينا<select name="impact">${['', 'عالٍ', 'متوسط', 'منخفض'].map(x => `<option ${x === (old?.impact || '') ? 'selected' : ''} value="${x}">${x || 'غير محدد'}</option>`).join('')}</select></label></div>`}
      <div class="gr-row"><label>تاريخ بداية الفتح<input type="date" name="openDate" value="${v('openDate')}"></label><label>${K.dl} *<input type="date" name="deadline" required value="${v('deadline')}"></label></div>
      <label>الحالة<select name="status">${K.statuses.map(s => `<option ${s === (old?.status || K.statuses[0]) ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
      <label>رابط (اختياري)<input type="url" name="url" placeholder="https://…" value="${v('url')}"></label>
      <label>ملاحظات<textarea name="notes" rows="3" maxlength="800">${v('notes')}</textarea></label>
      <div class="gr-err" hidden></div><div class="gr-fb"><button type="submit" class="gr-btn solid">حفظ</button><button type="button" class="gr-btn" data-act="fcancel">إلغاء</button></div></form>`;
    modal.appendChild(w); w.querySelector('input').focus();
    w.addEventListener('click', e => { if (e.target === w || e.target.closest('[data-act="fcancel"]')) w.remove(); });
    w.querySelector('form').onsubmit = e => {
      e.preventDefault(); const f = e.target, g = n => (f.elements[n]?.value || '').trim(), err = w.querySelector('.gr-err');
      if (!g('title') || !g('deadline')) { err.hidden = false; err.textContent = 'أدخل الاسم والموعد.'; return; }
      if (g('openDate') && g('openDate') > g('deadline')) { err.hidden = false; err.textContent = 'تاريخ البداية يجب أن يسبق الموعد النهائي.'; return; }
      if (g('url') && !/^https?:\/\//i.test(g('url'))) { err.hidden = false; err.textContent = 'الرابط يجب أن يبدأ بـ https://'; return; }
      const d = load(), rec = { ...(old || {}), id: old?.id || 'gr' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), kind: kindNow, title: g('title'), city: g('city'), type: g('type'), area: g('area'), entity: g('entity'), impact: g('impact'), openDate: g('openDate'), deadline: g('deadline'), status: g('status'), url: g('url'), notes: g('notes'), createdAt: old?.createdAt || stamp(), updatedAt: stamp(), updatedBy: user()?.name || '' };
      d.items = d.items.filter(x => x.id !== rec.id).concat(rec); w.remove(); save(d);
    };
  }
  function onClick(e) {
    const a = e.target.closest('[data-act]'); if (!a) { if (e.target === modal) closeModal(); return; }
    const act = a.dataset.act, id = a.dataset.id;
    if (act === 'close') return closeModal();
    if (act === 'filter') { filter = a.dataset.f; return drawModal(); }
    if (act === 'add' && canEdit()) return form();
    if (act === 'edit' && canEdit()) return form(id);
    if (act === 'del' && canEdit()) { if (!confirm('حذف هذا العنصر نهائيًا؟')) return; const d = load(); d.items = d.items.filter(x => x.id !== id); d.deleted[id] = stamp(); return save(d); }
  }
  document.addEventListener('change', e => { const s = e.target.closest?.('select[data-act="status"]'); if (!s || !canEdit()) return; const d = load(), it = d.items.find(x => x.id === s.dataset.id); if (!it) return; it.status = s.value; it.updatedAt = stamp(); save(d); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal) { const fw = modal.querySelector('.gr-form-wrap'); fw ? fw.remove() : closeModal(); } });

  /* ───── التنبيه الأسبوعي (بداية كل أسبوع — الأحد) ───── */
  function weekId() { const p = {}; new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short' }).formatToParts(new Date()).forEach(x => p[x.type] = x.value); const idx = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday); const d = new Date(`${p.year}-${p.month}-${p.day}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - idx); return d.toISOString().slice(0, 10); }
  const acks = () => { try { return JSON.parse(localStorage.getItem(ACK) || '{}'); } catch (_) { return {}; } };
  const setAck = k => { const a = acks(); a[k] = weekId(); try { localStorage.setItem(ACK, JSON.stringify(a)); } catch (_) { } };
  let weekShown = false;
  function weeklyReminder() {
    if (weekShown) return; const wk = weekId(), a = acks(), need = ['furas', 'istitlaa'].filter(k => a[k] !== wk); if (!need.length) return;
    weekShown = true; const w = document.createElement('div'); w.className = 'gr-week';
    const card = k => { const K = KINDS[k], s = stats(k), done = a[k] === wk; return `<div class="gr-wc gr-${k} ${done ? 'done' : ''}"><div class="gr-wico">${ico(k === 'furas' ? 'building' : 'doc')}</div><div><h5>${k === 'furas' ? 'لا تنسَ الاطلاع على الفرص المتاحة' : 'لا تنسَ الاطلاع على آخر الأنظمة واللوائح'}</h5><p>${K.name} · ${s.open} ${k === 'furas' ? 'فرصة' : 'مشروع'} مفتوح${s.soon ? ` · <b>${s.soon} تغلق خلال 7 أيام</b>` : ''}${s.next ? ` · ${nextTxt(s)}` : ''}</p><div class="gr-wb"><a class="gr-btn gold" data-w="ack" data-k="${k}" href="${K.url}" target="_blank" rel="noopener">فتح ${K.name}</a><button class="gr-btn" data-w="reg" data-k="${k}">${K.reg}</button><button class="gr-btn solid" data-w="ack" data-k="${k}">${done ? '✓ تم الاطلاع' : 'تم الاطلاع'}</button></div></div></div>`; };
    w.innerHTML = `<div class="gr-wp" role="region" aria-label="سجل المنصة"><button class="gr-x" data-w="close" aria-label="إغلاق">${ico('x')}</button><div class="gr-wh">${ico('bell', 'ring')}<div><h4>بداية أسبوع جديد</h4><p>تذكير أسبوعي بمتابعة المنصتين الحكوميتين</p></div></div>${card('furas')}${card('istitlaa')}</div>`;
    document.body.appendChild(w); requestAnimationFrame(() => w.classList.add('on'));
    const rd = () => { const wc = w.querySelectorAll('.gr-wc'); ['furas', 'istitlaa'].forEach((k, i) => wc[i]?.classList.toggle('done', acks()[k] === wk)); if (['furas', 'istitlaa'].every(k => acks()[k] === wk)) setTimeout(() => close(), 600); };
    const close = () => { w.classList.remove('on'); setTimeout(() => w.remove(), 250); };
    w.addEventListener('click', e => { const t = e.target.closest('[data-w]'); if (!t) { if (e.target === w) close(); return; } const k = t.dataset.k; if (t.dataset.w === 'close') return close(); if (t.dataset.w === 'ack') { setAck(k); rd(); } if (t.dataset.w === 'reg') { setAck(k); close(); openModal(k); } });
  }
  function whenReady() { let n = 0; const iv = setInterval(() => { n++; const lf = document.getElementById('v17LoginForm'), locked = lf && lf.offsetParent !== null; if (!locked && user() && document.querySelector('.v4-platform')) { clearInterval(iv); setTimeout(function wk() { if (window.__tkOpen) return setTimeout(wk, 2500); weeklyReminder(); }, 6500); } else if (n > 120) clearInterval(iv); }, 1500); }

  function init() { injectCards(); refreshCards(); whenReady(); setInterval(refreshCards, 60000); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.addEventListener('storage', e => { if (e.key === KEY) { refreshCards(); if (modal) drawModal(); } });
})();

/* ===== v28.27 — بوابة إدارة المحتوى الموحّدة داخل «إعدادات المنصة» ===== */
(function () {
  'use strict';
  var PIN_HASH = '6617eda053af6ab07e76111024648291d0e89e6a8c657fc1cf65c71428ca769e';
  var UNTIL_KEY = 'scc_admin_until_v1', FAIL_KEY = 'scc_admin_fail_v1';
  var SESSION_MS = 20 * 60 * 1000, MAX_FAILS = 5, LOCK_MS = 60 * 1000;
  var $ = function (id) { return document.getElementById(id); };
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {} return null; }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; }
  function ok() { return (+ss(UNTIL_KEY) || 0) > Date.now(); }
  function sha(s) {
    if (!(window.crypto && crypto.subtle)) return Promise.reject(new Error('nocrypto'));
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (b) {
      return Array.prototype.map.call(new Uint8Array(b), function (x) { return x.toString(16).padStart(2, '0'); }).join('');
    });
  }
  function msg(t, bad) { var m = $('sccAdminMsg'); if (!m) return; m.textContent = t || ''; m.classList.toggle('bad', !!bad); }
  function paint() {
    var open = ok();
    if ($('sccAdminLocked')) $('sccAdminLocked').hidden = open;
    if ($('sccAdminTools')) $('sccAdminTools').hidden = !open;
  }
  function lockedFor() { var f; try { f = JSON.parse(ls(FAIL_KEY) || 'null'); } catch (e) {} return f && f.until > Date.now() ? Math.ceil((f.until - Date.now()) / 1000) : 0; }
  function lock() { ss(UNTIL_KEY, null); paint(); var p = $('sccAdminPin'); if (p) p.value = ''; msg(''); }
  function closePanel() { var p = $('v4Settings'); if (p) p.classList.remove('show'); }
  function promptOpen() {
    var p = $('v4Settings'); if (p) p.classList.add('show');
    var sec = $('sccAdminSection'); if (sec && sec.scrollIntoView) sec.scrollIntoView({ block: 'center' });
    setTimeout(function () { var i = $('sccAdminPin'); if (i && !ok()) i.focus(); }, 80);
  }
  window.SCCAdmin = { ok: ok, promptOpen: promptOpen, lock: lock };

  function submit(e) {
    e.preventDefault();
    var wait = lockedFor();
    if (wait) { msg('محاولات كثيرة. حاول بعد ' + wait + ' ثانية.', true); return; }
    var pin = ($('sccAdminPin').value || '').trim();
    if (!pin) { msg('أدخل الرمز السري.', true); return; }
    sha(pin).then(function (h) {
      if (h === PIN_HASH) {
        ls(FAIL_KEY, null); ss(UNTIL_KEY, String(Date.now() + SESSION_MS));
        $('sccAdminPin').value = ''; msg(''); paint();
      } else {
        var f; try { f = JSON.parse(ls(FAIL_KEY) || 'null'); } catch (x) {}
        f = f && f.until < Date.now() ? { n: 0, until: 0 } : (f || { n: 0, until: 0 });
        f.n += 1;
        if (f.n >= MAX_FAILS) { f = { n: 0, until: Date.now() + LOCK_MS }; msg('رمز غير صحيح. تم إيقاف المحاولات لمدة دقيقة.', true); }
        else msg('الرمز غير صحيح. المحاولات المتبقية: ' + (MAX_FAILS - f.n), true);
        ls(FAIL_KEY, JSON.stringify(f));
        $('sccAdminPin').select();
      }
    }).catch(function () { msg('تعذّر التحقق على هذا المتصفح. افتح المنصة عبر رابطها الآمن (https).', true); });
  }

  function init() {
    var form = $('sccAdminForm'); if (!form || form.dataset.bound) return; form.dataset.bound = '1';
    form.addEventListener('submit', submit);
    var l = $('sccAdminLock'); if (l) l.addEventListener('click', lock);
    document.querySelectorAll('[data-admin-open]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!ok()) { paint(); return; }
        var target = $(b.getAttribute('data-admin-open'));
        closePanel();
        if (target) setTimeout(function () { target.click(); }, 60);
      });
    });
    paint();
    setInterval(function () { if (!ok() && $('sccAdminTools') && !$('sccAdminTools').hidden) paint(); }, 15000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

/* ═════════ تنبيه المهام المسندة للموظف عند الدخول — v28.34 ═════════
   يقرأ مهام «الأعمال اليومية» (للقراءة فقط) ويعرض للموظف مهامه هو فقط، مرة واحدة في كل جلسة. */
(() => {
  'use strict';
  const WS = 'alandiyah-daily-work', URL0 = 'https://jpoijlgrfsctritfpbrp.supabase.co', KEY0 = 'sb_publishable_dgqd0XKp02TfZqw_DyUZNQ_vTe--SXX';
  const SS = 'scc-task-alert-shown-v1', SEEN = 'scc-task-alert-seen-v1', TZ = 'Asia/Riyadh';
  const OPEN = ['جديدة', 'قيد التنفيذ', 'بانتظار جهة أخرى', 'معلقة'];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const parse = v => { try { return JSON.parse(v); } catch (_) { return null; } };
  const norm = s => String(s || '').replace(/[\u064B-\u065F\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim().toLowerCase();
  const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date());
  const days = (a, b) => Math.round((new Date(a + 'T12:00:00Z') - new Date(b + 'T12:00:00Z')) / 864e5);
  const me = () => parse(sessionStorage.getItem('scc-v17-current-user')) || parse(localStorage.getItem('scc-v17-current-user')) || window.SCC_CURRENT_USER || null;

  async function load() {
    try {
      const c = new AbortController(), t = setTimeout(() => c.abort(), 9000);
      const r = await fetch(`${URL0}/rest/v1/app_state?workspace_id=eq.${WS}&select=payload`, { headers: { apikey: KEY0, Authorization: 'Bearer ' + KEY0 }, signal: c.signal, cache: 'no-store' });
      clearTimeout(t);
      if (r.ok) { const j = await r.json(); const p = j && j[0] && j[0].payload; if (p && Array.isArray(p.tasks)) return { users: p.users || [], tasks: p.tasks, tomb: p.tombstones || {} }; }
    } catch (_) { }
    return { users: parse(localStorage.getItem('dailyUsersV21')) || [], tasks: parse(localStorage.getItem('dailyTasksV2')) || [], tomb: parse(localStorage.getItem('dailyTombV2')) || {} };
  }
  function resolve(pu, users) {
    const us = users.filter(u => u && u.active !== false);
    if (pu.role === 'admin') return us.find(u => u.role === 'admin') || null;
    const n = norm(pu.name), un = norm(pu.username), emps = us.filter(u => u.role !== 'admin');
    return emps.find(u => norm(u.name) === n || norm(u.username) === un || norm(u.username) === n) || emps.find(u => { const a = norm(u.name); return n.length > 2 && a && (a.includes(n) || n.includes(a)); }) || null;
  }
  function mine(d, pu) {
    const u = resolve(pu, d.users); if (!u) return null;
    const td = today(), prio = { 'عالية': 0, 'متوسطة': 1, 'منخفضة': 2 };
    const list = d.tasks.filter(t => t && t.id != null && !d.tomb[String(t.id)] && String(t.assignee) === String(u.id) && OPEN.includes(t.status)).map(t => {
      const dl = !!t.due && !t.autoRegisteredDate, late = dl && t.due < td, dueToday = dl && t.due === td;
      return { t, dl, late, dueToday, left: dl ? days(t.due, td) : null };
    });
    list.sort((a, b) => (b.late - a.late) || (b.dueToday - a.dueToday) || ((prio[a.t.priority] ?? 1) - (prio[b.t.priority] ?? 1)) || String(a.t.due || '9').localeCompare(String(b.t.due || '9')));
    return { u, list };
  }
  const fmtD = ymd => new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { timeZone: TZ, day: 'numeric', month: 'short' }).format(new Date(ymd + 'T12:00:00Z'));
  const first = n => String(n || '').replace(/[0-9٠-٩]+/g, '').trim().split(/\s+/)[0] || '';
  function avatar(name) { try { return window.sccTeamAvatar ? window.sccTeamAvatar(name, 58) : ''; } catch (_) { return ''; } }
  function chip(x) {
    if (x.late) return `<span class="tk-c late">متأخرة ${Math.abs(x.left)} ${Math.abs(x.left) === 1 ? 'يوم' : 'أيام'}</span>`;
    if (x.dueToday) return '<span class="tk-c today">تستحق اليوم</span>';
    if (x.dl) return `<span class="tk-c">${x.left === 1 ? 'غدًا' : 'خلال ' + x.left + ' أيام'} · ${fmtD(x.t.due)}</span>`;
    return '<span class="tk-c soft">بلا موعد</span>';
  }
  function show(pu, r, seenAt) {
    const L = r.list, late = L.filter(x => x.late).length, tod = L.filter(x => x.dueToday).length, fresh = L.filter(x => x.t.createdAt && Date.parse(x.t.createdAt) > seenAt && seenAt > 0).length;
    const nm = first(pu.name || pu.username);
    const w = document.createElement('div'); w.className = 'tk-alert' + (late ? ' hot' : ''); w.setAttribute('role', 'region'); w.setAttribute('aria-label', 'مهامك اليوم');
    const rows = L.slice(0, 6).map((x, i) => `<li style="--i:${i}" class="${x.late ? 'late' : x.dueToday ? 'today' : ''}"><span class="tk-pr p${x.t.priority === 'عالية' ? 0 : x.t.priority === 'منخفضة' ? 2 : 1}"></span><div class="tk-tx"><b>${esc(x.t.title)}</b><small>${esc(x.t.priority || 'متوسطة')} · ${esc(x.t.status)}${x.t.createdAt && seenAt > 0 && Date.parse(x.t.createdAt) > seenAt ? ' · <em>جديدة عليك</em>' : ''}</small></div>${chip(x)}</li>`).join('');
    const more = L.length > 6 ? `<div class="tk-more">و${L.length - 6} مهام أخرى في نظام الأعمال اليومية</div>` : '';
    w.innerHTML = `<div class="tk-panel"><div class="tk-glow"></div><button class="tk-x" data-k="close" aria-label="إغلاق">✕</button>
      <div class="tk-head">${avatar(pu.name || pu.username) || '<span class="tk-bell">🔔</span>'}<div><h3>${nm ? esc(nm) + '، ' : ''}عندك ${L.length} ${L.length === 1 ? 'مهمة' : L.length === 2 ? 'مهمتان' : L.length <= 10 ? 'مهام' : 'مهمة'} بانتظارك</h3><p>${late ? `<b>${late}</b> منها متأخرة وتحتاج تحركًا الآن` : tod ? `<b>${tod}</b> منها تستحق اليوم` : fresh ? `<b>${fresh}</b> مهمة أُسندت لك حديثًا` : 'تذكير بالمهام المسندة إليك في نظام الأعمال اليومية'}</p></div></div>
      <div class="tk-stats"><div class="s a"><b data-n="${L.length}">0</b><span>مفتوحة</span></div><div class="s ${late ? 'r' : ''}"><b data-n="${late}">0</b><span>متأخرة</span></div><div class="s ${tod ? 'y' : ''}"><b data-n="${tod}">0</b><span>تستحق اليوم</span></div></div>
      <ul class="tk-list">${rows}</ul>${more}
      <div class="tk-foot"><a class="tk-go" href="./apps/daily-work/index.html">فتح مهامي</a><button class="tk-later" data-k="close">لاحقًا</button></div><p class="tk-note">تظهر هنا المهام المسندة إليك أنت فقط</p></div>`;
    document.body.appendChild(w); window.__tkOpen = true; document.body.classList.add('tk-open');
    requestAnimationFrame(() => w.classList.add('on'));
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) w.querySelectorAll('[data-n]').forEach(el => { const to = +el.dataset.n, t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / 900); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(t0); });
    else w.querySelectorAll('[data-n]').forEach(el => el.textContent = el.dataset.n);
    const close = () => { w.classList.remove('on'); window.__tkOpen = false; document.body.classList.remove('tk-open'); setTimeout(() => w.remove(), 280); };
    w.addEventListener('click', e => { if (e.target === w || e.target.closest('[data-k=close]')) close(); });
    document.addEventListener('keydown', function esc2(e) { if (e.key === 'Escape' && w.isConnected) { close(); document.removeEventListener('keydown', esc2); } });
    try { localStorage.setItem(SEEN + ':' + norm(pu.username || pu.name), String(Date.now())); } catch (_) { }
  }
  async function run() {
    const pu = me(); if (!pu) return;
    const who = norm(pu.username || pu.name);
    try { if (sessionStorage.getItem(SS) === who) return; } catch (_) { }
    const d = await load(), r = mine(d, pu);
    if (!r || !r.list.length) return;
    let seenAt = 0; try { seenAt = +localStorage.getItem(SEEN + ':' + who) || 0; } catch (_) { }
    try { sessionStorage.setItem(SS, who); } catch (_) { }
    show(pu, r, seenAt);
  }
  window.SCCTaskAlert = { run, force: () => { try { sessionStorage.removeItem(SS); } catch (_) { } return run(); } };
  function whenReady() { let n = 0; const iv = setInterval(() => { n++; const lf = document.getElementById('v17LoginForm'), locked = lf && lf.offsetParent !== null; if (!locked && me() && document.querySelector('.v4-platform')) { clearInterval(iv); setTimeout(run, 1200); } else if (n > 160) clearInterval(iv); }, 1200); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', whenReady); else whenReady();
})();
