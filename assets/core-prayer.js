/* core-prayer.js — تذكير أوقات الصلاة لمدينة الرياض
   يجلب مواقيت اليوم مرة واحدة (ويُخزّنها محليًا ليوم واحد)، ثم يراقب الوقت
   الحالي ويعرض تذكيرًا لطيفًا عند دخول كل وقت صلاة. يعمل على كل صفحات المنصة. */
(() => {
  'use strict';
  const CACHE_KEY = 'scc-prayer-times-cache';
  const NOTIFIED_KEY = 'scc-prayer-notified-date';
  const SETTINGS_KEY = 'scc-prayer-mode-settings-v1';
  const AUDIO_URL = new URL('adhan-nasser-alqatami.mp3', document.currentScript?.src || location.href).href;
  const DUA_URL = new URL('doaa-after-azan.mp3', document.currentScript?.src || location.href).href;
  const TZ = 'Asia/Riyadh';
  const DUA_LINES = ['اللهم رب هذه الدعوة التامة','والصلاة القائمة','آتِ محمدًا الوسيلة والفضيلة','وابعثه مقامًا محمودًا الذي وعدته'];
  /* الوقت الحالي بتوقيت مدينة الرياض (UTC+3) بغض النظر عن ضبط ساعة الجهاز */
  const riyadhFmt = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  function riyadhNow(ms = Date.now()) {
    const o = {}; riyadhFmt.formatToParts(new Date(ms)).forEach(p => { if (p.type !== 'literal') o[p.type] = Number(p.value); });
    return { y: o.year, m: o.month, d: o.day, h: o.hour, min: o.minute, s: o.second, hhmm: String(o.hour).padStart(2, '0') + ':' + String(o.minute).padStart(2, '0') };
  }
  const ramadanFmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { timeZone: TZ, month: 'numeric' });
  function isRamadan(y, m, d) { try { return Number(ramadanFmt.format(new Date(Date.UTC(y, m - 1, d, 9)))) === 9; } catch (_) { return false; } }
  const DEFAULT_SETTINGS = { enabled: true, volume: 0.85, city: 'الرياض', lockMode: true };
  let audioUnlocked = false;
  let activePrayer = null;
  const PRAYER_NAMES = { Fajr: 'الفجر', Dhuhr: 'الظهر', Asr: 'العصر', Maghrib: 'المغرب', Isha: 'العشاء' };
  const ORDER = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  const ADHAN_LINES = [
    'الله أكبر، الله أكبر','الله أكبر، الله أكبر',
    'أشهد أن لا إله إلا الله','أشهد أن لا إله إلا الله',
    'أشهد أن محمدًا رسول الله','أشهد أن محمدًا رسول الله',
    'حيّ على الصلاة','حيّ على الصلاة',
    'حيّ على الفلاح','حيّ على الفلاح',
    'الله أكبر، الله أكبر','لا إله إلا الله'
  ];

  function todayKey() {
    const r = riyadhNow();
    return `${r.y}-${r.m}-${r.d}`;
  }

  // حساب محلي مستقل لمواقيت الرياض حتى تظهر على كل الأجهزة، حتى عند حجب API الخارجي.
  function localRiyadhTimings(ymd = riyadhNow()) {
    const lat = 24.7136, lng = 46.6753, tz = 3;
    const rad = Math.PI / 180, deg = 180 / Math.PI;
    const fix = a => ((a % 360) + 360) % 360;
    const julian = (y,m,d) => {
      if (m <= 2) { y--; m += 12; }
      const A = Math.floor(y/100), B = 2 - A + Math.floor(A/4);
      return Math.floor(365.25*(y+4716)) + Math.floor(30.6001*(m+1)) + d + B - 1524.5;
    };
    const jd = julian(ymd.y, ymd.m, ymd.d);
    function solar(j){
      const D=j-2451545.0;
      const g=fix(357.529+0.98560028*D)*rad;
      const q=fix(280.459+0.98564736*D);
      const L=fix(q+1.915*Math.sin(g)+0.020*Math.sin(2*g))*rad;
      const e=(23.439-0.00000036*D)*rad;
      const ra=fix(Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L))*deg)/15;
      const eq=q/15-ra;
      const decl=Math.asin(Math.sin(e)*Math.sin(L));
      return {eq: ((eq+12)%24)-12, decl};
    }
    const sol=solar(jd+0.5);
    const noon=12 + tz - lng/15 - sol.eq;
    function hourAngle(alt){
      const a=alt*rad, phi=lat*rad;
      const c=(Math.sin(a)-Math.sin(phi)*Math.sin(sol.decl))/(Math.cos(phi)*Math.cos(sol.decl));
      return Math.acos(Math.max(-1,Math.min(1,c)))*deg/15;
    }
    function asrHour(){
      const phi=lat*rad;
      const alt=Math.atan(1/(1+Math.tan(Math.abs(phi-sol.decl))))*deg;
      return hourAngle(alt);
    }
    const fmt=h=>{
      h=((h%24)+24)%24;
      let hh=Math.floor(h), mm=Math.round((h-hh)*60);
      if(mm===60){hh=(hh+1)%24;mm=0;}
      return String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');
    };
    return {
      Fajr:fmt(noon-hourAngle(-18.5)),
      Sunrise:fmt(noon-hourAngle(-0.833)),
      Dhuhr:fmt(noon+2/60),
      Asr:fmt(noon+asrHour()),
      Maghrib:fmt(noon+hourAngle(-0.833)),
      /* أم القرى: العشاء بعد المغرب بـ 90 دقيقة (120 في رمضان) */
      Isha:fmt(noon+hourAngle(-0.833)+(isRamadan(ymd.y,ymd.m,ymd.d)?120:90)/60)
    };
  }

  const pad2 = n => String(n).padStart(2, '0');
  async function fetchTimings() {
    const cached = (() => { try { return JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); } catch (_) { return null; } })();
    if (cached && cached.day === todayKey() && cached.timings) {
      if (cached.source === 'api') return cached.timings;
      // الحساب المحلي مؤقت: نعيد محاولة المصدر الرسمي كل 30 دقيقة
      if (Date.now() - Number(cached.triedAt || 0) < 30 * 60 * 1000) return cached.timings;
    }
    const r0 = riyadhNow();
    const fallback = (cached && cached.day === todayKey() && cached.timings) ? cached.timings : localRiyadhTimings(r0);
    try { localStorage.setItem(CACHE_KEY, JSON.stringify({ day: todayKey(), timings: fallback, source: 'local', triedAt: Date.now() })); } catch (_) {}
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4500);
      // تقويم أم القرى (method=4) بتاريخ الرياض وإحداثياتها ومنطقتها الزمنية صراحةً
      const url = `https://api.aladhan.com/v1/timings/${pad2(r0.d)}-${pad2(r0.m)}-${r0.y}?latitude=24.7136&longitude=46.6753&method=4&timezonestring=${TZ}`;
      const r = await fetch(url, { cache: 'no-store', signal: controller.signal });
      clearTimeout(timer);
      if (!r.ok) throw new Error('bad response');
      const data = await r.json();
      const timings = data && data.data && data.data.timings;
      if (!timings || !timings.Fajr || !timings.Isha) throw new Error('no timings');
      localStorage.setItem(CACHE_KEY, JSON.stringify({ day: todayKey(), timings, source: 'api' }));
      return timings;
    } catch (_) {
      return fallback;
    }
  }

  function getSettings() {
    try { return { ...DEFAULT_SETTINGS, ...(JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}')) }; }
    catch (_) { return { ...DEFAULT_SETTINGS }; }
  }

  function saveSettings(next) {
    const value = { ...getSettings(), ...next };
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(value)); } catch (_) {}
    return value;
  }

  function ensureStyle() {
    if (document.getElementById('core-prayer-style')) return;
    const s = document.createElement('style');
    s.id = 'core-prayer-style';
    s.textContent = `
#corePrayerToast{position:fixed;top:64px;left:50%;transform:translateX(-50%) translateY(-10px);z-index:999994;background:linear-gradient(135deg,#1c2a22,#141d18);border:1px solid rgba(72,199,142,.4);border-radius:14px;padding:12px 20px;box-shadow:0 16px 40px rgba(0,0,0,.4);color:#eafaf1;font-family:Tajawal,Cairo,sans-serif;font-size:13px;font-weight:700;display:flex;align-items:center;gap:10px;opacity:0;pointer-events:none;transition:opacity .4s ease,transform .4s ease;direction:rtl}
#corePrayerToast.show{opacity:1;transform:translateX(-50%) translateY(0)}
#corePrayerOverlay{position:fixed;inset:0;z-index:2147483000;display:none;align-items:center;justify-content:center;padding:24px;background:radial-gradient(circle at 50% 20%,rgba(34,94,71,.55),transparent 42%),linear-gradient(145deg,#07130f 0%,#10271e 52%,#07100d 100%);color:#fff;font-family:Tajawal,Cairo,sans-serif;direction:rtl;overflow:hidden}
#corePrayerOverlay.show{display:flex;animation:prayerFadeIn .8s ease both}
#corePrayerOverlay::before{content:'';position:absolute;inset:-30%;background:repeating-radial-gradient(circle at center,transparent 0 52px,rgba(255,255,255,.018) 53px 54px);animation:prayerGlow 14s linear infinite;pointer-events:none}
.core-prayer-card{position:relative;width:min(680px,94vw);text-align:center;padding:38px 28px 30px;border:1px solid rgba(219,190,117,.34);border-radius:30px;background:rgba(7,20,15,.76);box-shadow:0 32px 90px rgba(0,0,0,.52),inset 0 1px 0 rgba(255,255,255,.08);backdrop-filter:blur(16px)}
.core-prayer-mosque{font-size:56px;filter:drop-shadow(0 8px 22px rgba(219,190,117,.25));margin-bottom:10px}
.core-prayer-kicker{font-size:14px;color:#d8bd78;font-weight:800;letter-spacing:.4px}
.core-prayer-title{font-size:clamp(28px,5vw,48px);margin:8px 0 10px;font-weight:900}
.core-prayer-message{font-size:16px;line-height:1.9;color:#e5ece8;margin:0 auto 22px;max-width:530px}
.core-prayer-words{min-height:150px;display:grid;place-items:center;align-content:center;gap:5px;margin:12px auto 18px;padding:18px;border-block:1px solid rgba(219,190,117,.18);overflow:hidden}.core-prayer-word{transition:opacity .5s ease,transform .5s ease,filter .5s ease}.core-prayer-word.prev,.core-prayer-word.next{font-size:14px;color:#b9c7bf;opacity:.35;filter:blur(.15px)}.core-prayer-word.prev{transform:translateY(-5px) scale(.94)}.core-prayer-word.next{transform:translateY(5px) scale(.94)}.core-prayer-word.current{font-size:clamp(25px,5vw,42px);font-weight:900;color:#f7e6ae;text-shadow:0 0 28px rgba(229,194,104,.3);animation:prayerWordIn .72s ease both}
.core-prayer-progress{height:6px;background:rgba(255,255,255,.1);border-radius:99px;overflow:hidden;margin:18px auto 12px;max-width:480px}
.core-prayer-progress span{display:block;height:100%;width:0;background:linear-gradient(90deg,#a88339,#f4dfa0);border-radius:inherit;transition:width .4s linear}
.core-prayer-timeleft{font-size:13px;color:#cbd8d1;font-variant-numeric:tabular-nums}
.core-prayer-audio-note{margin-top:16px;font-size:12px;color:#aebdb5;display:none}
.core-prayer-audio-note.show{display:block}
.core-prayer-emergency{display:none;margin:18px auto 0;border:1px solid rgba(255,255,255,.16);background:transparent;color:#dce8e1;padding:8px 14px;border-radius:10px;font-family:inherit;cursor:pointer}
body.core-prayer-locked{overflow:hidden!important}
@keyframes prayerFadeIn{from{opacity:0}to{opacity:1}}
@keyframes prayerGlow{to{transform:rotate(360deg)}}
@keyframes prayerWordIn{from{opacity:0;transform:translateY(13px) scale(.94);filter:blur(5px)}to{opacity:1;transform:none;filter:none}}
@media(max-width:600px){.core-prayer-card{padding:30px 18px 24px;border-radius:24px}.core-prayer-message{font-size:14px}.core-prayer-mosque{font-size:46px}}
    `.trim();
    document.head.appendChild(s);
  }

  function ensureOverlay() {
    ensureStyle();
    let overlay = document.getElementById('corePrayerOverlay');
    if (overlay) return overlay;
    overlay = document.createElement('div');
    overlay.id = 'corePrayerOverlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML = `<div class="core-prayer-card">
      <div class="core-prayer-mosque">🕌</div>
      <div class="core-prayer-kicker">منصة العلاقات العامة والحكومية</div>
      <h2 class="core-prayer-title" id="corePrayerTitle">حان الآن وقت الصلاة</h2>
      <p class="core-prayer-message">حيّ على الصلاة، حيّ على الفلاح<br>نسأل الله أن يتقبل منا ومنكم صالح الأعمال.</p>
      <div class="core-prayer-words" id="corePrayerWords" aria-live="polite">
        <div class="core-prayer-word prev" id="corePrayerWordPrev"></div>
        <div class="core-prayer-word current" id="corePrayerWordCurrent">الله أكبر، الله أكبر</div>
        <div class="core-prayer-word next" id="corePrayerWordNext">الله أكبر، الله أكبر</div>
      </div>
      <div class="core-prayer-progress"><span id="corePrayerProgress"></span></div>
      <div class="core-prayer-timeleft" id="corePrayerTimeLeft">جاري تشغيل الأذان…</div>
      <div class="core-prayer-audio-note" id="corePrayerAudioNote">تعذّر بدء الصوت تلقائيًا بسبب إعدادات المتصفح. المس الشاشة مرة واحدة لتشغيل الأذان.</div>
      <button class="core-prayer-emergency" id="corePrayerEmergency" type="button">دخول اضطراري للمدير</button>
    </div>`;
    document.body.appendChild(overlay);
    return overlay;
  }

  function isManager() {
    try {
      const values = [localStorage.getItem('userRole'), localStorage.getItem('role'), sessionStorage.getItem('userRole')].filter(Boolean).join(' ').toLowerCase();
      return /مدير|admin|manager/.test(values);
    } catch (_) { return false; }
  }

  function formatRemaining(seconds) {
    seconds = Math.max(0, Math.ceil(seconds));
    const m = Math.floor(seconds / 60), sec = seconds % 60;
    return `${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
  }

  function updateAdhanWords(elapsed,total) {
    const usable=Math.max(1,Number(total)||231);
    const index=Math.min(ADHAN_LINES.length-1,Math.floor(Math.max(0,elapsed)/usable*ADHAN_LINES.length));
    const current=document.getElementById('corePrayerWordCurrent'),prev=document.getElementById('corePrayerWordPrev'),next=document.getElementById('corePrayerWordNext');
    if(!current||current.dataset.index===String(index))return;
    current.dataset.index=String(index);current.textContent=ADHAN_LINES[index];prev.textContent=index?ADHAN_LINES[index-1]:'';next.textContent=ADHAN_LINES[index+1]||'';
    current.style.animation='none';requestAnimationFrame(()=>{current.style.animation='prayerWordIn .72s ease both'});
  }

  function closePrayerMode(audio, timer) {
    if (timer) clearInterval(timer);
    try { audio.pause(); audio.currentTime = 0; } catch (_) {}
    const overlay = document.getElementById('corePrayerOverlay');
    if (overlay) overlay.classList.remove('show');
    document.body.classList.remove('core-prayer-locked');
    activePrayer = null;
    setTimeout(() => {
      const msg = document.createElement('div');
      msg.id = 'corePrayerToast';
      msg.innerHTML = '🤲 <span>تقبل الله طاعتكم، وبارك لكم في أعمالكم.</span>';
      document.body.appendChild(msg);
      requestAnimationFrame(() => msg.classList.add('show'));
      setTimeout(() => { msg.classList.remove('show'); setTimeout(() => msg.remove(), 500); }, 5000);
    }, 350);
  }

  async function startPrayerMode(name, key) {
    const settings = getSettings();
    if (!settings.enabled || activePrayer) return;
    activePrayer = key;
    const overlay = ensureOverlay();
    document.getElementById('corePrayerTitle').textContent = `حان الآن وقت صلاة ${name}`;
    const note = document.getElementById('corePrayerAudioNote');
    const emergency = document.getElementById('corePrayerEmergency');
    emergency.style.display = isManager() ? 'inline-block' : 'none';
    overlay.classList.add('show');
    if (settings.lockMode) document.body.classList.add('core-prayer-locked');

    const audio = new Audio(AUDIO_URL);
    audio.preload = 'auto';
    audio.volume = Math.max(0, Math.min(1, Number(settings.volume) || .85));
    let duration = 240;
    let startedAt = Date.now();
    let timer = null;
    let duaPhase = false;

    const update = () => {
      const elapsed = audio.currentTime || ((Date.now() - startedAt) / 1000);
      const total = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : duration;
      document.getElementById('corePrayerProgress').style.width = `${Math.min(100, (elapsed / total) * 100)}%`;
      document.getElementById('corePrayerTimeLeft').textContent = `${duaPhase ? 'الوقت المتبقي من الدعاء' : 'الوقت المتبقي من الأذان'} ${formatRemaining(total - elapsed)}`;
      if (duaPhase) {
        const i = Math.min(DUA_LINES.length - 1, Math.floor(Math.max(0, elapsed) / Math.max(1, total) * DUA_LINES.length));
        const cur = document.getElementById('corePrayerWordCurrent');
        if (cur && cur.dataset.dua !== String(i)) { cur.dataset.dua = String(i); cur.textContent = DUA_LINES[i]; document.getElementById('corePrayerWordPrev').textContent = i ? DUA_LINES[i - 1] : ''; document.getElementById('corePrayerWordNext').textContent = DUA_LINES[i + 1] || ''; cur.style.animation = 'none'; requestAnimationFrame(() => { cur.style.animation = 'prayerWordIn .72s ease both'; }); }
      } else updateAdhanWords(elapsed,total);
    };
    audio.addEventListener('loadedmetadata', () => { if (Number.isFinite(audio.duration)) duration = audio.duration; update(); });
    const startDua = async () => {
      // نستعمل نفس عنصر الصوت حتى لا يمنعه الجوال، ويبدأ الدعاء فور انتهاء الأذان
      duaPhase = true;
      document.getElementById('corePrayerTitle').textContent = 'الدعاء بعد الأذان';
      document.querySelector('#corePrayerOverlay .core-prayer-message').innerHTML = 'ردّد مع المؤذن ثم قل:<br>اللهم صلّ وسلّم على نبينا محمد';
      document.getElementById('corePrayerWordPrev').textContent = '';
      document.getElementById('corePrayerWordNext').textContent = '';
      const cur = document.getElementById('corePrayerWordCurrent'); cur.dataset.index = 'dua';
      cur.textContent = DUA_LINES[0];
      try {
        audio.src = DUA_URL; audio.load();
        audio.addEventListener('loadedmetadata', () => { if (Number.isFinite(audio.duration)) duration = audio.duration; }, { once: true });
        await audio.play();
        startedAt = Date.now();
        audio.addEventListener('ended', () => closePrayerMode(audio, timer), { once: true });
      } catch (_) { closePrayerMode(audio, timer); }
    };
    audio.addEventListener('ended', () => { if (!duaPhase) startDua(); else closePrayerMode(audio, timer); });
    audio.addEventListener('error', () => {
      note.textContent = 'تعذّر تحميل ملف الأذان. ستغلق الشاشة تلقائيًا بعد لحظات.';
      note.classList.add('show');
      setTimeout(() => closePrayerMode(audio, timer), 12000);
    }, { once: true });
    emergency.onclick = () => closePrayerMode(audio, timer);

    const playNow = async () => {
      try {
        await audio.play();
        audioUnlocked = true;
        note.classList.remove('show');
        startedAt = Date.now() - (audio.currentTime * 1000);
        if (!timer) timer = setInterval(update, 500);
      } catch (_) {
        note.classList.add('show');
      }
    };
    overlay.addEventListener('pointerdown', playNow, { once: true });
    await playNow();
    if (!timer) timer = setInterval(update, 500);
  }

  function showPrayerToast(name, key) {
    startPrayerMode(name, key);
  }

  // مهم: لا نحاول تشغيل ملف الأذان عند أول لمسة أو عند فتح أيقونة.
  // بعض أجهزة iPhone تتجاهل volume=0 لحظيًا، فكان ذلك يؤدي إلى سماع بداية الأذان
  // عند كل انتقال بين صفحات المنصة. نسجل التفاعل فقط، ونشغّل الصوت حصريًا
  // عند دخول وقت الصلاة أو عند الضغط الصريح على زر الاختبار.
  function registerUserInteraction() {
    audioUnlocked = true;
  }
  ['pointerdown','keydown','touchstart'].forEach(ev => window.addEventListener(ev, registerUserInteraction, { once:true, passive:true }));

  window.GRPrayerMode = {
    getSettings,
    saveSettings,
    test(prayerName='الظهر') { startPrayerMode(prayerName, `test-${Date.now()}`); },
    status() { return { riyadhTime: riyadhNow().hhmm, deviceTZ: Intl.DateTimeFormat().resolvedOptions().timeZone, source: loadedSource(), timings: currentTimings }; }
  };

  function checkNow(timings) {
    if (!timings) return;
    const hhmm = riyadhNow().hhmm; // بتوقيت الرياض دائمًا
    const notifiedRaw = (() => { try { return JSON.parse(localStorage.getItem(NOTIFIED_KEY) || 'null'); } catch (_) { return null; } })();
    const notified = (notifiedRaw && notifiedRaw.day === todayKey()) ? notifiedRaw.set : [];
    for (const key of ORDER) {
      const t = (timings[key] || '').slice(0, 5);
      if (t && t === hhmm && !notified.includes(key)) {
        // نسجّل الصلاة أولًا قبل تشغيل الشاشة؛ حتى لا تعيد الصفحة الجديدة تشغيل
        // الأذان إذا انتقل المستخدم إلى نظام آخر خلال نفس الدقيقة.
        notified.push(key);
        try { localStorage.setItem(NOTIFIED_KEY, JSON.stringify({ day: todayKey(), set: notified })); } catch (_) {}
        showPrayerToast(PRAYER_NAMES[key], key);
      }
    }
  }

  // يعرض المواقيت في أي عنصر بالصفحة يحمل id="prayerTimesWidget" إن وُجد (الصفحة الرئيسية تحديدًا)
  function format12Hour(value, en=false) {
    const m=String(value||'').match(/(\d{1,2}):(\d{2})/);if(!m)return String(value||'').slice(0,5);
    const h=Number(m[1]),min=m[2],suffix=h<12?(en?'AM':'ص'):(en?'PM':'م');
    return `${((h+11)%12)+1}:${min} ${suffix}`;
  }
  function renderWidget(timings) {
    const host = document.getElementById('prayerTimesWidget');
    if (!host || !timings) return;
    const en=document.documentElement.lang==='en';
    const enNames={Fajr:'Fajr',Dhuhr:'Dhuhr',Asr:'Asr',Maghrib:'Maghrib',Isha:'Isha'};
    host.innerHTML = ORDER.map(k => `<div class="pt-item"><b>${format12Hour(timings[k],en)}</b><span>${en?enNames[k]:PRAYER_NAMES[k]}</span></div>`).join('');
  }

  function weatherMeta(code){
    const sun=`<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="8" fill="currentColor"/><g stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M24 5v5M24 38v5M5 24h5M38 24h5M10.5 10.5l3.7 3.7M33.8 33.8l3.7 3.7M37.5 10.5l-3.7 3.7M14.2 33.8l-3.7 3.7"/></g></svg>`;
    const cloud=`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 35h24a8 8 0 0 0 1-15.9A12 12 0 0 0 15.4 18 8.5 8.5 0 0 0 13 35Z" fill="currentColor"/></svg>`;
    const part=`<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="18" cy="17" r="7" fill="currentColor" opacity=".9"/><path d="M13 36h25a8 8 0 0 0 1-15.9A12 12 0 0 0 16.5 19 8.5 8.5 0 0 0 13 36Z" fill="currentColor"/></svg>`;
    const fog=`<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M8 17h32M5 25h30M12 33h31"/></g></svg>`;
    const rain=`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 30h25a8 8 0 0 0 1-15.8A12 12 0 0 0 15.5 13 8.5 8.5 0 0 0 12 30Z" fill="currentColor"/><g stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M17 35l-2 5M26 35l-2 5M35 35l-2 5"/></g></svg>`;
    const storm=`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M11 29h26a8 8 0 0 0 1-15.8A12 12 0 0 0 15 12 8.5 8.5 0 0 0 11 29Z" fill="currentColor"/><path d="M25 29 19 39h6l-2 7 9-12h-6l3-5Z" fill="#f1c84b"/></svg>`;
    const snow=`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M11 28h26a8 8 0 0 0 1-15.8A12 12 0 0 0 15 11 8.5 8.5 0 0 0 11 28Z" fill="currentColor"/><g fill="currentColor"><circle cx="17" cy="36" r="2"/><circle cx="25" cy="39" r="2"/><circle cx="34" cy="35" r="2"/></g></svg>`;
    if(code===0)return {svg:sun,label:'صحو'};if(code===1||code===2)return {svg:part,label:'غائم جزئياً'};if(code===3)return {svg:cloud,label:'غائم'};if(code===45||code===48)return {svg:fog,label:'ضباب'};if([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code))return {svg:rain,label:'أمطار'};if([71,73,75,77,85,86].includes(code))return {svg:snow,label:'ثلوج'};if([95,96,99].includes(code))return {svg:storm,label:'عواصف رعدية'};return {svg:cloud,label:'حالة الطقس'};
  }
  async function fetchWeather() {
    const host = document.getElementById('weatherWidget');if (!host) return;
    try {const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude=24.7136&longitude=46.6753&current_weather=true',{cache:'no-store'});if(!r.ok)throw new Error('bad response');const data=await r.json(),cw=data&&data.current_weather;if(!cw)throw new Error('no weather');const meta=weatherMeta(Number(cw.weathercode));host.innerHTML=`<span class="wt-svg">${meta.svg}</span><span class="wt-copy"><b>${Math.round(cw.temperature)}°</b><small>${meta.label} · الرياض</small></span>`;host.title=`${meta.label} في الرياض — ${Math.round(cw.temperature)} درجة`;} catch (_) {}
  }

  let currentTimings = null, loadedDay = '';
  const loadedSource = () => { try { return (JSON.parse(localStorage.getItem(CACHE_KEY) || 'null') || {}).source || ''; } catch (_) { return ''; } };
  async function refreshPrayerTimes(force=false) {
    const day=todayKey();if(!force&&currentTimings&&loadedDay===day)return currentTimings;
    if(force){try{localStorage.removeItem(CACHE_KEY)}catch(_){}}
    currentTimings=await fetchTimings();loadedDay=day;renderWidget(currentTimings);checkNow(currentTimings);return currentTimings;
  }
  async function init() {
    await refreshPrayerTimes(false);
    setInterval(async()=>{if(loadedDay!==todayKey())await refreshPrayerTimes(true);checkNow(currentTimings)},1000);
    setInterval(()=>{if(loadedSource()!=='api')refreshPrayerTimes(true).catch(()=>{})},10*60*1000);
    window.addEventListener('focus',()=>refreshPrayerTimes(false));document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshPrayerTimes(false)});
    fetchWeather();setInterval(fetchWeather,20*60*1000);
  }

  window.addEventListener('gr-language-changed',()=>{ if(currentTimings) renderWidget(currentTimings); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
