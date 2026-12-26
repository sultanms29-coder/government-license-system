/* التحفيز والأجواء: شخصية مشجّعة تطلع من حفرة، تأثير الطقس اللحظي، ورسالة تحفيزية يومية باسم الموظف.
   كل العناصر pointer-events:none ولا تلمس بيانات أي نظام. */
(() => {
  'use strict';
  if (window.SCCCheer) return;
  const __SRC = (document.currentScript && document.currentScript.src) || (document.querySelector('script[src*="scc-cheer-v33"]') || {}).src || '';

  /* صورة الموظف في رسائل الترحيب (بدل الأيقونة) — قصّ الوجه بالـCSS دون ملفات إضافية */
  const __TEAM = [{"f": "fares_alharbi_v24.jpg", "re": "حربي", "sz": 111.0, "px": 50.0, "py": 17.3}, {"f": "mishari.jpg", "re": "وعلان|مشاري", "sz": 140.6, "px": 40.0, "py": 2.3}, {"f": "mohammed_alanbar.jpg", "re": "عنبر", "sz": 114.3, "px": 61.7, "py": 26.4}, {"f": "mohammed_alotaibi.jpg", "re": "عتيبي", "sz": 106.7, "px": 96.4, "py": 46.1}, {"f": "muteb_ghazwani.jpg", "re": "غزواني|متعب", "sz": 393.8, "px": 49.5, "py": 7.1}, {"f": "sultan_hazzazi_v28.jpg", "re": "هزازي|حزازي|سلطان", "sz": 128.6, "px": 46.5, "py": 21.4}];
  const __TBASE = (__SRC ? new URL('team/', __SRC).href : './assets/team/');
  if (!window.sccTeamAvatar) window.sccTeamAvatar = function (name, px) {
    const n = String(name || '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
    const t = __TEAM.find(x => new RegExp(x.re).test(n.replace(/ة/g,'ه')) || new RegExp(x.re).test(String(name||'')));
    if (!t) return '';
    px = px || 64;
    return '<span class="scc-tav" style="width:' + px + 'px;height:' + px + 'px;background-image:url(' + __TBASE + t.f + ');background-size:' + t.sz + '% auto;background-position:' + t.px + '% ' + t.py + '%"></span>';
  };
  if (!document.getElementById('scc-tav-css')) { const s = document.createElement('style'); s.id = 'scc-tav-css'; s.textContent = '.scc-tav{display:inline-block;flex:none;border-radius:50%;background-repeat:no-repeat;background-color:#e9e2d0;border:2.5px solid #d4af37;box-shadow:0 6px 18px rgba(0,0,0,.35),0 0 0 4px rgba(212,175,55,.18)}'; document.head.appendChild(s); }
  const KEY = 'scc-cheer-v1';
  const $ = (s, r = document) => r.querySelector(s);
  const parse = v => { try { return JSON.parse(v); } catch (_) { return null; } };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ───────── المستخدم والتاريخ (توقيت الرياض) ───────── */
  const user = () => window.SCC_CURRENT_USER || parse(sessionStorage.getItem('scc-v17-current-user')) || parse(localStorage.getItem('scc-v17-remember')) || null;
  const firstName = () => {
    const n = String(user()?.name || user()?.username || '').replace(/[0-9٠-٩]+/g, '').trim();
    return n.split(/\s+/)[0] || '';
  };
  const dayKey = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh' }).format(new Date());
  const dayNum = () => Math.floor(new Date(dayKey() + 'T00:00:00Z') / 864e5);
  const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const store = () => { const s = parse(localStorage.getItem(KEY)) || {}; if (s.day !== dayKey()) Object.assign(s, { day: dayKey(), active: 0, shown: 0, next: 1200, greeted: '' }); return s; };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (_) { } };

  /* ───────── رسائل يومية ───────── */
  const MSGS = [
    'يومك أجمل لمّا تنجز شغلك بهدوء وثقة، وأنت قدّها.',
    'كل مهمة تقفلها اليوم تقرّبك خطوة من إنجاز كبير.',
    'شغلك مرئي ومقدَّر، وأثره أكبر مما تتخيل.',
    'ابدأ بالأهم، والباقي يمشي معك بسهولة.',
    'التميز ما هو صدفة، هو عادة، وأنت تسويها كل يوم.',
    'خطوة صغيرة اليوم أحسن من خطة كبيرة بكرة.',
    'فريقنا قوي لأن فيه ناس مثلك يعتمد عليهم.',
    'الدقة في التفاصيل هي اللي تفرّق، وأنت تعرف تتقنها.',
    'لا تستعجل ولا تؤجل، رتّب يومك وانطلق.',
    'اللي يشتغل بإتقان يرتاح بباله آخر اليوم.',
    'كل معاملة تنجزها تخدم الشركة كلها، شكرًا لجهدك.',
    'ثقتنا فيك كبيرة، وهذا اليوم فرصة جديدة تثبت فيها نفسك.',
    'الإنجاز يبدأ بقرار، وأنت اتخذته لما فتحت النظام.',
    'خذ نفس عميق وكمّل، أنت أقرب للنهاية مما تتصور.',
    'التعب مؤقت والإنجاز يبقى، واصل.',
    'اليوم فرصة تتفوق فيها على نفسك أمس.',
    'شغلك المنظم اليوم يوفّر على الفريق وقت بكرة.',
    'ابتسم، فالتفاؤل أسرع طريق للإنتاجية.',
    'لا تقارن نفسك بغيرك، قارن نفسك بنسختك السابقة وتفوّق عليها.',
    'الانضباط هو الجسر بين الهدف والإنجاز.',
    'اللي يتعب على شغله يحصد أثره، وأنت تحصد.',
    'كل ملف مرتب هو راحة لك وللفريق.',
    'وجودك في الفريق يصنع فرقًا، لا تنسَ هذا.',
    'قسّم المهمة الكبيرة لخطوات صغيرة وبتلاقيها أسهل.',
    'النجاح مجموع جهود صغيرة تتكرر كل يوم.',
    'ثق بخبرتك، فأنت تعرف أكثر مما تظن.',
    'اجعل لكل مهمة خطوة تالية واضحة.',
    'من أتقن شغله اليوم، ارتاح غدًا.',
    'استمر، فالمثابرة تفتح أصعب الأبواب.',
    'الإنجاز الهادئ أبلغ من الكلام الكثير.',
    'اليوم يومك، اجعله يومًا تفخر فيه بنفسك.',
    'التزامك بمواعيد العمل يعكس احترافيتك.',
    'كل صباح فرصة جديدة، واستغلالها يبدأ بالنية.',
    'أنت جزء مهم من منظومة تعمل بإخلاص.',
    'اشتغل بذكاء وارتاح بذكاء، والنتيجة تتكلم.',
    'اللي يبدأ بحماس يكمل بنجاح.',
    'ما في مهمة مستحيلة مع فريق متعاون وعزيمة قوية.',
    'تعبك اليوم قصة نجاح تحكيها بكرة.',
    'قدّر جهدك، فهو يستحق التقدير.',
    'الإتقان عنوانك، فاستمر عليه.',
    'نهاية اليوم تُقاس بما أنجزت، وأنت في الطريق الصحيح.',
    'بالتوفيق، وفّقك الله في عملك وبارك في جهدك.',
    'الصبر على التفاصيل يصنع محترفين، وأنت منهم.',
    'خلّ همّتك عالية، فالشغل الجيد يتحدث عن صاحبه.',
    'شكرًا لأنك تعطي عملك أفضل ما عندك.',
    'كل يوم تتقدم فيه خطوة، وإن بدت صغيرة.',
    'هدوؤك وتركيزك قوة، فاستخدمها.',
    'ابدأ المهمة الصعبة أولًا، وباقي اليوم سهل.',
    'أنت كفو، ولا تخلي شي يقلل من ثقتك بنفسك.',
    'عمل اليوم أمانة، وأنت أهل لها.'
  ];
  const pickMsg = () => MSGS[(dayNum() + hash(user()?.username || user()?.name || 'x')) % MSGS.length];
  const greet = () => { const h = +new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Riyadh', hour: '2-digit', hourCycle: 'h23' }).format(new Date()); return h < 12 ? 'صباح الخير' : h < 17 ? 'طاب يومك' : 'مساء الخير'; };

  /* ───────── التنسيق ───────── */
  const css = `
.scc-ch{position:fixed;z-index:2147483000;pointer-events:none;direction:rtl;font-family:Cairo,Tahoma,Arial,sans-serif}
#scc-ch-daily{top:calc(14px + env(safe-area-inset-top));left:50%;transform:translate(-50%,-140%);max-width:min(560px,92vw);background:linear-gradient(135deg,#1b2128,#2b343e);color:#fff;border:1px solid rgba(255,210,0,.5);border-radius:18px;padding:13px 20px;box-shadow:0 14px 34px rgba(0,0,0,.35);transition:transform .6s cubic-bezier(.2,1.3,.4,1),opacity .5s;opacity:0;text-align:center}
#scc-ch-daily.on{transform:translate(-50%,0);opacity:1}
@media(max-width:760px){#scc-ch-daily{top:auto;bottom:calc(96px + env(safe-area-inset-bottom));transform:translate(-50%,140%)}#scc-ch-daily.on{transform:translate(-50%,0)}}
#scc-ch-daily.hasav{display:flex;align-items:center;gap:14px;text-align:right;padding:12px 18px}#scc-ch-daily.hasav .tx{min-width:0}#scc-ch-daily b{display:block;color:#ffd200;font-size:15px;margin-bottom:3px}#scc-ch-daily span{font-size:14px;line-height:1.7;font-weight:600}
#scc-ch-mascot{bottom:0;inset-inline-end:clamp(8px,3vw,36px);width:200px;height:250px;overflow:hidden}
#scc-ch-mascot .hole{position:absolute;bottom:0;left:50%;transform:translateX(-50%);width:170px;height:34px;border-radius:50%;background:radial-gradient(ellipse at 50% 40%,#000 40%,#2a1d12 75%,#5a3d22);box-shadow:0 -3px 0 #6b4a2a}
#scc-ch-mascot .guy{position:absolute;bottom:-190px;left:50%;margin-left:-70px;width:140px;transition:bottom .9s cubic-bezier(.2,1.4,.35,1)}
#scc-ch-mascot.up .guy{bottom:12px}
#scc-ch-mascot.up .guy svg{animation:sccLaugh .45s ease-in-out infinite alternate}
#scc-ch-mascot .bubble{position:absolute;bottom:170px;right:-4px;left:auto;width:190px;background:#fff;color:#16202b;border:2.5px solid #1b2128;border-radius:18px;padding:9px 12px;font-size:13.5px;font-weight:800;line-height:1.6;text-align:center;opacity:0;transform:scale(.6);transform-origin:bottom center;transition:.35s .5s}
#scc-ch-mascot.up .bubble{opacity:1;transform:scale(1)}
#scc-ch-mascot .bubble:after{content:'';position:absolute;bottom:-12px;right:70px;border:10px solid transparent;border-top-color:#1b2128;border-bottom:0}
@keyframes sccLaugh{from{transform:rotate(-4deg) scale(1)}to{transform:rotate(4deg) scale(1.04)}}
#scc-ch-weather{inset:0;overflow:hidden;opacity:0;transition:opacity .9s}
#scc-ch-weather.on{opacity:1}
#scc-ch-weather .pill{position:absolute;top:calc(120px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);background:rgba(20,28,38,.88);color:#fff;border-radius:99px;padding:7px 16px;font-size:13px;font-weight:700;box-shadow:0 8px 22px rgba(0,0,0,.3)}
#scc-ch-weather .cl{position:absolute;top:30px;width:230px;height:90px;opacity:.9;animation:sccCloud linear forwards}
@keyframes sccCloud{from{transform:translateX(-300px)}to{transform:translateX(calc(100vw + 300px))}}
#scc-ch-weather .dr{position:absolute;top:-30px;width:2px;height:22px;background:linear-gradient(transparent,rgba(150,190,240,.85));border-radius:2px;animation:sccDrop linear infinite}
@keyframes sccDrop{to{transform:translateY(calc(100vh + 40px))}}
@media(max-width:600px){#scc-ch-mascot{width:150px;height:200px}#scc-ch-mascot .guy{width:104px;margin-left:-52px}#scc-ch-mascot .bubble{width:150px;font-size:12px;bottom:128px}#scc-ch-mascot .hole{width:130px}}
@media print{.scc-ch{display:none!important}}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const mk = (id, html = '') => { let e = document.getElementById(id); if (!e) { e = document.createElement('div'); e.id = id; e.className = 'scc-ch'; e.setAttribute('aria-hidden', 'true'); document.body.appendChild(e); } if (html) e.innerHTML = html; return e; };

  /* ───────── الرسالة اليومية ───────── */
  function showDaily(force) {
    const u = user(); const nm = firstName();
    const s = store(); const who = String(u?.username || u?.name || '');
    if (!force && (s.greeted === who || !nm)) return;
    s.greeted = who; save(s);
    const av = window.sccTeamAvatar(u?.name || nm, 52);
    const el = mk('scc-ch-daily', av ? `${av}<div class="tx"><b>${greet()} يا ${nm}</b><span>${pickMsg()}</span></div>` : `<b>${greet()} يا ${nm} 👋</b><span>${pickMsg()}</span>`);
    el.classList.toggle('hasav', !!av);
    requestAnimationFrame(() => el.classList.add('on'));
    setTimeout(() => el.classList.remove('on'), 9000);
  }
  function homeQuote() {
    const q = document.getElementById('homeDailyQuote'); const nm = firstName();
    if (q && nm) q.textContent = `${nm}، ${pickMsg()}`;
  }

  /* ───────── الشخصية المشجّعة ───────── */
  const GUY = `<svg viewBox="0 0 140 180" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="70" cy="172" rx="46" ry="8" fill="rgba(0,0,0,.25)"/>
  <rect x="38" y="112" width="64" height="62" rx="22" fill="#1b2128"/><rect x="58" y="112" width="24" height="40" rx="8" fill="#ffd200"/>
  <circle cx="30" cy="128" r="12" fill="#f6c28b"/><circle cx="110" cy="128" r="12" fill="#f6c28b"/>
  <path d="M104 118c14-6 20-22 14-40" stroke="#f6c28b" stroke-width="12" stroke-linecap="round" fill="none"/>
  <circle cx="118" cy="76" r="10" fill="#f6c28b"/><rect x="113" y="62" width="5" height="14" rx="2.5" fill="#f6c28b"/>
  <circle cx="70" cy="68" r="52" fill="#f6c28b"/>
  <path d="M20 58c2-34 28-48 52-48s50 14 52 48c-12-12-30-18-52-18s-40 6-52 18z" fill="#ffd200"/><rect x="14" y="54" width="112" height="12" rx="6" fill="#e0b000"/>
  <path d="M42 76q8-12 18 0" stroke="#1b2128" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M80 76q8-12 18 0" stroke="#1b2128" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M38 92c4 34 60 34 64 0z" fill="#7a1f2b" stroke="#1b2128" stroke-width="4" stroke-linejoin="round"/>
  <path d="M46 94h48c-2 5-46 5-48 0z" fill="#fff"/><ellipse cx="70" cy="112" rx="14" ry="7" fill="#ee6b7b"/>
  <circle cx="34" cy="92" r="7" fill="#f09a8a" opacity=".6"/><circle cx="106" cy="92" r="7" fill="#f09a8a" opacity=".6"/>
  </svg>`;
  const LINES = ['أنت كفووووو! 💪 كمّل شغلك على نفس الوتيرة', 'ما شاء الله عليك! شغل رائع، استمر 👏', 'هههه كفووو! أنت نجم الفريق ⭐', 'طول وأنت تنجز! واصل يا بطل 🔥'];
  let busy = false;
  function mascot(text) {
    if (busy) return; busy = true;
    const nm = firstName(), line = text || (nm ? `${nm}، ` : '') + LINES[Math.floor(Math.random() * LINES.length)];
    const el = mk('scc-ch-mascot', `<div class="bubble">${line}</div><div class="guy">${GUY}</div><div class="hole"></div>`);
    el.classList.remove('up');
    setTimeout(() => el.classList.add('up'), 60);
    setTimeout(() => { el.classList.remove('up'); setTimeout(() => { el.remove(); busy = false; }, 1100); }, 7500);
  }

  /* ───────── تتبّع وقت العمل الفعلي ───────── */
  let lastAct = Date.now();
  ['pointerdown', 'keydown', 'scroll', 'touchstart', 'input'].forEach(e => addEventListener(e, () => { lastAct = Date.now(); }, { passive: true, capture: true }));
  setInterval(() => {
    if (document.hidden || Date.now() - lastAct > 60000 || !user()) return;
    const s = store(); s.active += 1;
    if (s.active >= s.next && s.shown < 3 && !busy) { s.shown += 1; s.next = s.active + 2400; save(s); mascot(); }
    else if (s.active % 15 === 0) save(s);
  }, 1000);

  /* ───────── الطقس اللحظي ───────── */
  const cloudSvg = '<svg viewBox="0 0 230 90"><g fill="#e8eef5"><ellipse cx="70" cy="58" rx="56" ry="26"/><ellipse cx="120" cy="40" rx="48" ry="32"/><ellipse cx="166" cy="58" rx="52" ry="26"/></g></svg>';
  function weatherFx(kind) {
    const el = mk('scc-ch-weather');
    let h = `<div class="pill">${kind === 'rain' ? '🌧 أمطار الآن في الرياض — خذ حذرك وكن بخير' : '☁️ غيوم الآن في الرياض'}</div>`;
    const nc = kind === 'rain' ? 4 : 3;
    for (let i = 0; i < nc; i++) h += `<div class="cl" style="animation-duration:${7 + i}s;animation-delay:${i * .9}s;top:${20 + i * 22}px;opacity:${kind === 'rain' ? .95 : .8}">${cloudSvg}</div>`;
    if (kind === 'rain' && !reduce) for (let i = 0; i < 70; i++) h += `<i class="dr" style="left:${Math.random() * 100}%;animation-duration:${.55 + Math.random() * .5}s;animation-delay:${Math.random()}s"></i>`;
    el.innerHTML = h; requestAnimationFrame(() => el.classList.add('on'));
    setTimeout(() => el.classList.remove('on'), 6500); setTimeout(() => el.remove(), 7600);
  }
  async function weather() {
    try {
      const c = parse(localStorage.getItem(KEY + '-w')) || {};
      let code = c.code;
      if (!c.at || Date.now() - c.at > 30 * 60000) {
        const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=24.71&longitude=46.68&current=weather_code', { cache: 'no-store' });
        const j = await r.json(); code = j?.current?.weather_code;
        localStorage.setItem(KEY + '-w', JSON.stringify({ at: Date.now(), code, shown: c.shown || 0 }));
      }
      const kind = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99].includes(code) ? 'rain' : [2, 3, 45, 48].includes(code) ? 'cloud' : '';
      const w = parse(localStorage.getItem(KEY + '-w')) || {};
      if (kind && Date.now() - (w.shown || 0) > 30 * 60000) { w.shown = Date.now(); localStorage.setItem(KEY + '-w', JSON.stringify(w)); weatherFx(kind); }
    } catch (_) { }
  }

  window.SCCCheer = { mascot, weather: weatherFx, daily: () => showDaily(true), message: pickMsg, messages: MSGS };
  const boot = () => { homeQuote(); setTimeout(() => showDaily(false), 1800); setTimeout(weather, 4000); };
  if (document.readyState === 'complete') boot(); else addEventListener('load', boot);
  /* تجربة سريعة بدون أدوات المطوّر: أضف ?cheer=mascot أو daily أو rain أو cloud لرابط الصفحة */
  try {
    const q = new URLSearchParams(location.search).get('cheer');
    if (q) setTimeout(() => { if (q === 'mascot') mascot(); else if (q === 'daily') showDaily(true); else if (q === 'rain' || q === 'cloud') weatherFx(q); }, 2500);
  } catch (_) { }
})();
