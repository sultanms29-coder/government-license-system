/* وسم النظام الحالي مبكراً لتفعيل الثيم الداكن الموحّد بلا وميض */
try{document.documentElement.dataset.sccApp=(location.pathname.match(/apps\/([^/]+)/)||[])[1]||'home'}catch(_){}
/* v29.3 — وضع داكن/فاتح لكل موظف: يُحفظ باسم المستخدم، ويُزامن ثيم المنصة قبل أي سكربت آخر */
(() => { try {
  if (window.__sccMode) return; window.__sccMode = 1;
  var D = document.documentElement, LS = localStorage, TK = 'scc_theme_v2', PK = 'scc_dark_prev_v1';
  var DARK = { formal: 1, ocean: 1, royal: 1 }, APP = D.dataset.sccApp || '', DW = APP === 'daily-work';
  function uname() { try { var u = JSON.parse(sessionStorage.getItem('scc-v17-current-user') || LS.getItem('scc-v17-remember') || 'null'); var n = u && (u.username || u.name || u.id); return n ? String(n) : ''; } catch (e) { return ''; } }
  function get() { var u = uname(), m = u ? LS.getItem('scc_mode_u_' + u) : null; if (m === 'light' || m === 'dark') return m; return u ? 'dark' : (LS.getItem(TK) === 'white' ? 'light' : 'dark'); }
  var CSS = ''
    + 'html[data-scc-mode=light]{--bg:#f3f5f8;--panel:#fff;--panel2:#f1f4f8;--bd:rgba(15,23,42,.13);--ln2:rgba(15,23,42,.22);--tx:#1b2430;--mu:#556374;--gold:#b8860b;--ok:#0f8a55;--warn:#a65f00;--bad:#c0342f;--info:#1d68c7;--appr:#6f45cc;--on:#fff;--tint:rgba(184,134,11,.12);--dw-track:rgba(15,23,42,.1);--sh:0 6px 20px rgba(15,23,42,.08);--sf:#fff;--sf2:#f1f4f8;--bg2:#f1f4f8;--ln:rgba(15,23,42,.13);--gd:#a8780a;color-scheme:light}'
    + 'html[data-scc-mode=light] body{background:var(--bg);color:var(--tx)}'
    + 'html[data-scc-app=reports][data-scc-mode=light] .side{background:#fff}'
    + 'html[data-scc-app=reports][data-scc-mode=light] :is(.nv,.nv-lbl){color:#475569}'
    + 'html[data-scc-app=reports][data-scc-mode=light] .nv:hover{background:rgba(15,23,42,.06);color:#0f172a}'
    + 'html[data-scc-app=reports][data-scc-mode=light] .nv.on{color:#8a5f00;background:linear-gradient(135deg,rgba(184,134,11,.16),rgba(184,134,11,.05))}'
    + 'html[data-scc-app=reports][data-scc-mode=light] .brand b{color:#0f172a}'
    + 'html[data-scc-app=reports][data-scc-mode=light] .topbar{background:rgba(255,255,255,.95);color:#0f172a}'
    + 'html[data-scc-app=reports][data-scc-mode=light] :is(.sel,.inp,.btn,.menu-pop button,.menu-pop label,.topbar .tt){color:#1b2430}'
    + 'html[data-scc-app=reports][data-scc-mode=light] .btn.gold{color:#241a00}'
    + 'html[data-scc-app=reports][data-scc-mode=light] .menu-pop button:hover,html[data-scc-app=reports][data-scc-mode=light] .menu-pop label:hover{background:rgba(15,23,42,.06)}'
    + 'html[data-scc-app=reports][data-scc-mode=light] .srcbar,html[data-scc-app=reports][data-scc-mode=light] .srcbar *{color:#7a4b00}html[data-scc-app=reports][data-scc-mode=light] .srcbar{background:#fff4dd}'
    + 'html[data-scc-app=reports][data-scc-mode=light] .gold-link,html[data-scc-app=reports][data-scc-mode=light] .ov-head p{color:#556374}';
  function css() { if (DW || document.getElementById('scc-light-v29')) return; var st = document.createElement('style'); st.id = 'scc-light-v29'; st.textContent = CSS + (window.SCC_LIGHT_EXTRA || ''); (document.head || D).appendChild(st); }
  function sync(m) {
    var t = LS.getItem(TK) || 'formal';
    if (m === 'light') { if (t !== 'white') { if (DARK[t]) LS.setItem(PK, t); LS.setItem(TK, 'white'); } D.dataset.sccTheme = 'white'; css(); }
    else if (t === 'white') { var q = LS.getItem(PK); LS.setItem(TK, DARK[q] ? q : 'formal'); D.dataset.sccTheme = LS.getItem(TK); }
    D.dataset.sccMode = m; try { D.style.colorScheme = m === 'light' ? 'light' : 'dark'; } catch (e) {}
    try { LS.setItem('dw26-theme', m); if (DW) D.dataset.theme = m; } catch (e) {}
  }
  var cur = get(); sync(cur);
  if (DW) try { new MutationObserver(function () { var t = D.dataset.theme; if ((t === 'light' || t === 'dark') && t !== D.dataset.sccMode) setMode(t, true); }).observe(D, { attributes: true, attributeFilter: ['data-theme'] }); } catch (e) {}
  function paint() { var b = document.getElementById('sccModeBtn'); if (!b) return; var l = D.dataset.sccMode === 'light'; b.innerHTML = l
    ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>'
    : '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
    b.title = b.ariaLabel = l ? 'التبديل إلى الوضع الداكن' : 'التبديل إلى الوضع الفاتح'; }
  function setMode(m, fromEvent) {
    var u = uname(); if (u) LS.setItem('scc_mode_u_' + u, m);
    sync(m); paint();
    if (!fromEvent) push(m);
  }
  function push(m) {
    var home = document.querySelector('.theme-choice');
    var want = m === 'light' ? 'white' : (DARK[LS.getItem(PK)] ? LS.getItem(PK) : 'formal');
    if (home) { var c = document.querySelector('.theme-choice[data-theme="' + want + '"]'); if (c) { c.click(); return; } }
    try { window.dispatchEvent(new CustomEvent('scc:theme-changed', { detail: LS.getItem(TK) })); } catch (e) {}
  }
  window.SCCMode = { get: function () { return D.dataset.sccMode; }, set: function (m) { setMode(m); } };
  addEventListener('scc:theme-changed', function (e) {
    var t = (e && e.detail) || LS.getItem(TK), m = t === 'white' ? 'light' : 'dark';
    if (m !== D.dataset.sccMode) setMode(m, true); else if (m === 'dark') D.dataset.sccTheme = D.dataset.sccTheme === 'white' ? t : D.dataset.sccTheme;
  });
  var BTN = '#sccModeBtn:not(.in-bar){position:fixed;left:14px;bottom:78px;z-index:2147483000;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;cursor:pointer;border:1px solid rgba(128,140,155,.45);background:rgba(22,29,38,.92);color:#f0c46a;box-shadow:0 4px 14px rgba(0,0,0,.25);padding:0;-webkit-tap-highlight-color:transparent}html[data-scc-mode=light] #sccModeBtn:not(.in-bar){background:#fff;color:#334155;border-color:#c5cfdb}#sccModeBtn.in-bar{display:inline-grid;place-items:center;padding:0}#sccModeBtn:focus-visible{outline:2px solid #d6a434;outline-offset:2px}@media(max-width:820px){#sccModeBtn{bottom:calc(env(safe-area-inset-bottom,0px) + 88px);left:10px;width:36px;height:36px;opacity:.92}}@media print{#sccModeBtn{display:none!important}}';
  function mount() {
    if (document.getElementById('sccModeBtn') || !document.body) return;
    if (DW || /\/(login|print)/.test(location.pathname)) return;
    var st = document.createElement('style'); st.textContent = BTN; document.head.appendChild(st);
    var b = document.createElement('button'); b.id = 'sccModeBtn'; b.type = 'button';
    b.onclick = function () { setMode(D.dataset.sccMode === 'light' ? 'dark' : 'light'); };
    var host = document.querySelector('.v3-top-tools');
    if (host) { b.className = 'v3-icon-btn in-bar'; b.title = 'الوضع الداكن / الفاتح'; host.insertBefore(b, host.firstChild); }
    else document.body.appendChild(b);
    paint();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  /* إعادة المزامنة إذا تغيّر المستخدم بعد تسجيل الدخول (الرئيسية) */
  var last = uname(); setInterval(function () { var u = uname(); if (u !== last) { last = u; var m = get(); if (m !== D.dataset.sccMode) { sync(m); paint(); push(m); } } }, 1500);
} catch (_) {} })();
/* أرقام لاتينية موحّدة في كل المنصة: أي تنسيق بالعربية يُجبَر على nu-latn (يُحمَّل هذا الملف أولاً في كل نظام) */
(() => { try {
  if (window.__sccNu) return; window.__sccNu = 1;
  const fix = l => typeof l === 'string' ? (/^ar(?![a-z])/i.test(l) && !/-nu-/i.test(l) ? l + (/-u-/i.test(l) ? '' : '-u') + '-nu-latn' : l) : (Array.isArray(l) ? l.map(fix) : l);
  ['NumberFormat', 'DateTimeFormat'].forEach(k => { const O = Intl[k]; const W = function (l, o) { return new O(fix(l), o); }; W.prototype = O.prototype; W.supportedLocalesOf = O.supportedLocalesOf.bind(O); Intl[k] = W; });
  const wrap = (C, m) => { const f = C.prototype[m]; C.prototype[m] = function (l, o) { return f.call(this, fix(l), o); }; };
  wrap(Number, 'toLocaleString'); ['toLocaleString', 'toLocaleDateString', 'toLocaleTimeString'].forEach(m => wrap(Date, m));
} catch (_) {} })();
/* منصة العلاقات العامة والحكومية — محرك الطباعة الرسمي الموحد (v32)
 * - يحوّل أي تقرير يُفتح في نافذة جديدة إلى نموذج رسمي: ورقة A4، ترويسة وتذييل الشركة،
 *   ترقيم "صفحة س من ص"، جداول بترويسة تتكرر في كل صفحة، بدون روابط أو رموز تعبيرية.
 * - لا يطبع من نافذة الصفحة نفسها: يحسب التقسيم بنفسه، فلا تظهر ترويسة/تذييل المتصفح (الرابط والتاريخ).
 * - API:  SCCPrint.open({title, system, html|node, orientation, meta})   |   SCCPrint.formalize(win)
 */
(() => {
  'use strict';
  if (window.SCCPrint) return;
  const SRC = document.currentScript && document.currentScript.src;
  const BASE = new URL('.', SRC || location.href);
  const HDR = new URL('report-header.png', BASE).href;
  const FTR = new URL('report-footer.png', BASE).href;
  const MM = 96 / 25.4;                       // بكسل لكل ملم
  const TZ = 'Asia/Riyadh';
  const FONTCSS = "@font-face{font-family:'Cairo';font-weight:400;font-display:swap;src:url(data:font/woff2;base64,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) format('woff2');unicode-range:U+0600-06FF,U+0750-077F,U+200C-200E,U+FB50-FDFF,U+FE70-FEFF}@font-face{font-family:'Cairo';font-weight:400;font-display:swap;src:url(data:font/woff2;base64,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) format('woff2');unicode-range:U+0000-00FF,U+2000-206F}@font-face{font-family:'Cairo';font-weight:700;font-display:swap;src:url(data:font/woff2;base64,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) format('woff2');unicode-range:U+0600-06FF,U+0750-077F,U+200C-200E,U+FB50-FDFF,U+FE70-FEFF}@font-face{font-family:'Cairo';font-weight:700;font-display:swap;src:url(data:font/woff2;base64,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) format('woff2');unicode-range:U+0000-00FF,U+2000-206F}";

  /* ---------- تنظيف النصوص: لا رموز تعبيرية ولا روابط ولا قيم برمجية ---------- */
  const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{2712}\u{2716}-\u{27BF}\u{2B00}-\u{2BFF}\u{25A0}-\u{25FF}\u{2196}-\u{21FF}\u{2300}-\u{23FF}\u{FE00}-\u{FE0F}\u{200D}\u{20E3}\u{E0020}-\u{E007F}]/gu;
  const AR_DIG = '٠١٢٣٤٥٦٧٨٩', FA_DIG = '۰۱۲۳۴۵۶۷۸۹';
  function cleanText(t) {
    if (!t) return t;
    t = t.replace(EMOJI, '')
         .replace(/https?:\/\/\S+|www\.\S+/gi, '')
         .replace(/\b(undefined|NaN|null)\b|\[object Object\]/g, '—')
         .replace(/[٠-٩]/g, c => AR_DIG.indexOf(c))
         .replace(/[۰-۹]/g, c => FA_DIG.indexOf(c))
         .replace(/\s*[•●◦]\s*/g, ' | ')
         .replace(/[ \t]{2,}/g, ' ');
    return t;
  }
  function cleanTree(root) {
    const w = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(n => { const v = cleanText(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; });
  }

  const KILL = 'script,style,link,noscript,button,input,select,textarea,dialog,iframe,embed,object,video,audio,' +
    '.tools,.ex38-print,.ex38-tools,.no-print,.noprint,.scc40-toggle,.ex38-header,.ex38-footer,.sidebar,.topbar,nav,' +
    '[data-no-print],[hidden],.scc-dual-date,.v42-date-dual';
  function sanitize(root) {
    root.querySelectorAll(KILL).forEach(n => n.remove());
    // أي صورة ترويسة/تذييل قديمة
    root.querySelectorAll('img').forEach(i => { if (/report-(header|footer)/.test(i.getAttribute('src') || '')) i.remove(); });
    root.querySelectorAll('header,footer').forEach(h => { if (!h.textContent.trim() && !h.querySelector('img')) h.remove(); });
    root.querySelectorAll('[class*="hero"],.seal-ring,.brand-seal,.report-footer,.lease-paper-foot,.report-actions,.lease-actions,.lease-report-tools,.scc27-report').forEach(n => n.remove());
    root.querySelectorAll('img').forEach(i => { if (/شركة الأندية|SPORT CLUBS|logo|شعار/i.test((i.alt || '') + ' ' + (i.className || '') + ' ' + (i.getAttribute('src') || '').slice(0, 60))) i.remove(); });
    root.querySelectorAll('header,footer').forEach(h => { if (h.textContent.replace(/\s+/g, ' ').trim().length < 170 && !h.querySelector('table,h1,h2')) h.remove(); });
    // الروابط تتحول إلى نص عادي
    root.querySelectorAll('a').forEach(a => { const s = root.ownerDocument.createElement('span'); s.innerHTML = a.innerHTML; a.replaceWith(s); });
    root.querySelectorAll('*').forEach(n => {
      [...n.attributes].forEach(at => { if (/^on/i.test(at.name) || at.name === 'href' || at.name === 'contenteditable') n.removeAttribute(at.name); });
      if (n.style) { n.style.position = n.style.position === 'fixed' || n.style.position === 'sticky' ? 'static' : n.style.position; }
    });
    cleanTree(root);
    return root;
  }

  /* ---------- التواريخ ---------- */
  function dates() {
    const now = new Date();
    const g = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric' }).format(now);
    let h = '';
    try { h = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', { timeZone: TZ, day: 'numeric', month: 'long', year: 'numeric' }).format(now); } catch (_) {}
    const p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(now).forEach(x => p[x.type] = x.value);
    return { g, h: h.replace(/\s*هـ?$/, '') + ' هـ', ref: `RPT-${p.year}${p.month}${p.day}-${p.hour}${p.minute}`, time: `${p.hour}:${p.minute}` };
  }

  /* ---------- أنماط الورقة ---------- */
  function css(land) {
    const W = land ? 297 : 210, H = land ? 210 : 297;
    const hdrH = land ? 21 : 24, ftrH = land ? 20 : 27;
    return `
@page{size:A4 ${land ? 'landscape' : 'portrait'};margin:0}
*{box-sizing:border-box}
html,body{margin:0!important;padding:0!important;background:#e9edf1!important;color:#17232b!important;direction:rtl;
  font-family:Cairo,Tahoma,"Segoe UI",Arial,sans-serif!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{width:auto!important;height:auto!important;overflow:visible!important;display:block!important}
#scc-bar{position:sticky;top:0;z-index:50;display:flex;gap:10px;align-items:center;justify-content:space-between;padding:10px 18px;background:#14171a;color:#fff;border-bottom:2px solid #c9a24a;font:600 14px Cairo,Tahoma,Arial}
#scc-bar b{font-weight:700}#scc-bar .acts{display:flex;gap:8px}
#scc-bar button{font:inherit;border:0;border-radius:8px;padding:8px 18px;cursor:pointer;background:#c9a24a;color:#1b1b1b;font-weight:700}
#scc-bar button.wd{background:#fff;color:#14171a}
#scc-bar button.sec{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.4)}
#scc-pages{padding:18px 0 30px}
.scc-sheet{position:relative;width:${W}mm;height:${H - 0.8}mm;margin:0 auto 14px;background:#fff;overflow:hidden;box-shadow:0 2px 14px rgba(0,0,0,.18);display:flex;flex-direction:column}
.scc-lh{display:block;width:100%;height:${hdrH}mm;object-fit:contain;object-position:center top;flex:none}
.scc-ftw{flex:none;margin-top:auto}
.scc-ft{display:block;width:100%;height:${ftrH}mm;object-fit:contain;object-position:center bottom}
.scc-pg{display:flex;justify-content:space-between;align-items:center;padding:0 ${land ? 14 : 14}mm 1.5mm;font-size:9px;color:#51606b;direction:rtl}
.scc-pg span{white-space:nowrap}
.scc-body{flex:1 1 auto;min-height:0;padding:3mm 14mm 0;overflow:hidden;font-size:12.5px;line-height:1.75;color:#17232b;text-align:right;background:#fff!important}
.scc-body{--bg:#fff;--card:#fff;--panel:#fff;--surface:#fff;--surface-2:#f6f8fa;--text:#17232b;--text-muted:#51606b;--muted:#51606b;--border:#cfd8de;--line:#cfd8de;--gold:#a98742;--navy:#111;--ink:#17232b;--cv-bg:#fff;--cv-text:#17232b}
.scc-body *{box-sizing:border-box;max-width:100%}
.scc-body .seal-ring,.scc-body .brand-seal,.scc-body .report-footer,.scc-body .scc27-report,.scc-body .lease-actions,.scc-body .lease-report-tools{display:none!important}
.scc-body .report-doc,.scc-body .lease-paper,.scc-body .report-wrap{background:#fff!important;color:#17232b!important;border:0!important;box-shadow:none!important;padding:0!important;margin:0!important;width:auto!important;max-width:none!important}
.scc-body .report-header,.scc-body .lease-paper-head{background:none!important;border:0!important;padding:0!important;margin:0 0 6px!important;text-align:center!important;display:block!important}
.scc-body .report-note{background:#f6f8fa!important;border:1px solid #cfd8de!important;border-inline-start:4px solid #c9a24a!important;color:#17232b!important;padding:8px 10px;margin:10px 0;border-radius:4px;font-size:12px}
.scc-body,.scc-body.ex38-sheet{max-width:none!important;width:auto!important;margin:0!important;display:block!important;background:#fff!important}
.scc-sys{font-size:11.5px;font-weight:700;color:#51606b;border-bottom:1px solid #cfd8de;padding-bottom:5px;margin:0 0 8px}
.scc-title{font-size:22px!important;font-weight:800!important;color:#111!important;text-align:center!important;margin:6px 0 4px!important;line-height:1.5!important;border:0!important;padding:0!important}
.scc-rule{height:3px;border:0;border-top:1px solid #c9a24a;border-bottom:1px solid #c9a24a;margin:4px 0 8px;background:none}
.scc-meta{display:flex;flex-wrap:wrap;gap:4px 22px;justify-content:center;font-size:11px;color:#3f4e58;margin:0 0 12px}
.scc-meta b{color:#111}
.scc-body h1,.scc-body h2,.scc-body h3,.scc-body h4{color:#111!important;line-height:1.5;margin:12px 0 6px;break-after:avoid}
.scc-body h2{font-size:16px;border-inline-start:4px solid #c9a24a;padding-inline-start:8px}
.scc-body h3{font-size:14px}
.scc-body p{margin:4px 0 8px}
.scc-body table{width:100%;border-collapse:collapse;direction:rtl;font-size:${land ? 10.5 : 11}px;margin:6px 0 10px;background:#fff!important}
.scc-body th,.scc-body td{border:1px solid #bfbfbf!important;padding:5px 6px!important;text-align:right;vertical-align:middle;overflow-wrap:break-word;word-break:normal;line-height:1.55;color:#17232b!important;background:transparent}
.scc-body th{background:#111!important;color:#fff!important;font-weight:700;text-align:center}
.scc-body tbody tr:nth-child(even) td{background:#f7f7f7!important}
.scc-body td:first-child,.scc-body th:first-child{text-align:center}
.scc-body .lt-date{text-align:right;font-size:12.5px;color:#333;margin:0 0 10px}
.scc-body .lt-to{display:flex;justify-content:space-between;gap:12px;font-size:15px;font-weight:700;margin:8px 0}
.scc-body .lt-p{font-size:13.5px;line-height:2;margin:6px 0}
.scc-body .lt-b{font-weight:700}
.scc-body .lt-c{text-align:center;font-weight:700;font-size:14px;margin:18px 0}
.scc-body .lt-tbl{font-size:10px}
.scc-body .lt-tbl th,.scc-body .lt-tbl td{padding:4px 4px!important}
.scc-body .lt-tbl td:first-child,.scc-body .lt-tbl th:first-child{text-align:right}
.scc-body .nw{white-space:nowrap}
.scc-body .lt-end{break-inside:avoid}
.scc-body .lt-sign{width:46%;margin:26px auto 0 0;text-align:center;break-inside:avoid}
.scc-body .lt-sign b{display:block;font-size:14px}
.scc-body .lt-sign .gap{height:46px}
.scc-body caption{font-weight:700;margin-bottom:4px;text-align:right}
.scc-body img,.scc-body svg{max-width:100%;height:auto}
.scc-body .kpi-card,.scc-body .card,.scc-body .cx-panel,.scc-body .dx-tile,.scc-body .lx-kpi,.scc-body .summary,.scc-body .ex38-count{background:#f6f8fa!important;border:1px solid #cfd8de!important;color:#17232b!important;box-shadow:none!important;border-radius:6px!important}
.scc-body [class*="grid"],.scc-body [class*="kpis"],.scc-body .kpis,.scc-body .kpi-row,.scc-body .stats{gap:8px!important}
.scc-body [class*="kpis"],.scc-body .kpi-row,.scc-body .stats{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(135px,1fr))!important}
.scc-body [class*=badge],.scc-body [class*=pill],.scc-body [class*=chip],.scc-body [class*=tag],.scc-body [class*=status]{border-style:solid!important;box-shadow:none!important}
.scc-body .dsh{break-inside:avoid;margin:6px 0 10px;font-family:inherit}
.scc-body .dsh *{box-sizing:border-box}
.scc-body .dsh-hd{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #173d50;padding-bottom:5px;margin-bottom:9px}
.scc-body .dsh-hd b{display:block;font-size:15px;color:#173d50}.scc-body .dsh-hd span{font-size:10.5px;color:#5b6b76}.scc-body .dsh-hd em{font-style:normal;font-size:10.5px;color:#173d50;border:1px solid #c9a227;border-radius:20px;padding:2px 10px;background:#fbf6e4}
.scc-body .dsh-tls{display:grid!important;grid-template-columns:repeat(6,1fr)!important;gap:6px!important;margin-bottom:9px}
.scc-body .dsh-tl{border:1px solid #d3dbe1;border-top:4px solid #173d50;border-radius:5px;background:#fff!important;padding:6px 6px 5px;text-align:center;min-width:0;display:flex;flex-direction:column;gap:1px;justify-content:center;min-height:62px}
.scc-body .dsh-tl b{font-size:20px;line-height:1.15;font-weight:800;direction:ltr;unicode-bidi:plaintext}.scc-body .dsh-tl span{font-size:10px;color:#3f4e58;font-weight:600}.scc-body .dsh-tl small{font-size:8.5px;color:#7b8a97}
.scc-body .dsh-chs{display:grid!important;grid-template-columns:1fr 1fr!important;gap:8px!important}
.scc-body .dsh-land .dsh-chs{grid-template-columns:repeat(3,1fr)!important}
.scc-body .dsh-pn{border:1px solid #d3dbe1;border-radius:6px;padding:7px 9px 8px;background:#fff!important;min-width:0;min-height:150px}
.scc-body .dsh-pt{font-size:11px;font-weight:800;color:#173d50;border-right:3px solid #c9a227;padding-right:6px;margin-bottom:7px}
.scc-body .dsh-em{font-size:11px;color:#8a97a1;text-align:center;padding:30px 0}
.scc-body .dsh-dn,.scc-body .dsh-rg{display:flex;gap:10px;align-items:center}
.scc-body .dsh-dc{position:relative;width:104px;height:104px;flex:none}.scc-body .dsh-dc svg{width:104px!important;height:104px!important;max-width:none!important;display:block}
.scc-body .dsh-ct{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1}.scc-body .dsh-ct b{font-size:17px;font-weight:800;color:#173d50;direction:ltr}.scc-body .dsh-ct span{font-size:8.5px;color:#7b8a97}
.scc-body .dsh-lgs{flex:1;min-width:0}.scc-body .dsh-lg{display:flex;align-items:center;gap:5px;font-size:10px;padding:1.5px 0;border-bottom:1px dotted #e1e7ec}.scc-body .dsh-lg i{width:9px;height:9px;border-radius:2px;flex:none}.scc-body .dsh-lg span{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.scc-body .dsh-lg b{font-weight:800}.scc-body .dsh-lg em{font-style:normal;color:#7b8a97;width:30px;text-align:left;direction:ltr}
.scc-body .dsh-rn b{display:block;font-size:12px;color:#173d50;margin-bottom:3px}.scc-body .dsh-rn span{font-size:10px;color:#5b6b76;line-height:1.6;display:block}
.scc-body .dsh-bs{display:flex;flex-direction:column;gap:5px}.scc-body .dsh-br{display:flex;align-items:center;gap:6px;font-size:10px}.scc-body .dsh-bl{width:34%;flex:none;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.scc-body .dsh-bt{flex:1;height:9px;background:#e8edf1;border-radius:5px;overflow:hidden;display:block}.scc-body .dsh-bt i{display:block;height:100%;border-radius:5px}.scc-body .dsh-br b{width:44px;flex:none;text-align:left;direction:ltr;font-weight:800}
.scc-body .dsh-cl{display:flex;align-items:flex-end;gap:5px;height:118px;border-bottom:1px solid #cfd8de;padding:0 2px}.scc-body .dsh-cc{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;position:relative}.scc-body .dsh-cc i{display:block;width:70%;max-width:30px;border-radius:3px 3px 0 0}.scc-body .dsh-cc b{font-size:9.5px;font-weight:800;margin-bottom:2px;direction:ltr}.scc-body .dsh-cc span{position:absolute;bottom:-18px;font-size:8.5px;color:#5b6b76;white-space:nowrap;text-align:center}
.scc-body .dsh-cl{margin-bottom:22px}
.scc-body .dsh-fd{margin-top:8px;border:1px solid #e4d9a8;background:#fffbea!important;border-radius:6px;padding:7px 10px}
.scc-body .dsh-fd ul{margin:0;padding:0;list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:3px 14px}.scc-body .dsh-land .dsh-fd ul{grid-template-columns:1fr 1fr}.scc-body .dsh-fd li{font-size:10.5px;line-height:1.7;position:relative;padding-right:13px}.scc-body .dsh-fd li:before{content:"";position:absolute;right:0;top:8px;width:7px;height:7px;border-radius:50%;background:var(--c,#c9a227)}
.scc-body .dsh-land .dsh-tl{min-height:50px}.scc-body .dsh-land .dsh-tl b{font-size:17px}.scc-body .dsh-land .dsh-pn{min-height:120px}.scc-body .dsh-land .dsh-dc,.scc-body .dsh-land .dsh-dc svg{width:84px!important;height:84px!important}.scc-body .dsh-land .dsh-cl{height:84px}
.scc-sign{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:22px;font-size:11px;color:#3f4e58;break-inside:avoid}
.scc-sign div{border-top:1px solid #8c9aa4;padding-top:5px;text-align:center;min-height:38px}
.scc-sign b{display:block;color:#111;margin-bottom:2px}
@media print{html,body{background:#fff!important}#scc-bar{display:none!important}#scc-pages{padding:0}
  .scc-sheet{margin:0;box-shadow:none;break-after:page;page-break-after:always}.scc-sheet:last-child{break-after:auto;page-break-after:auto}}
@media screen and (max-width:900px){#scc-bar{font-size:12px}}
`;
  }

  /* ---------- التقسيم إلى صفحات ---------- */
  const px = n => Math.round(n * 100) / 100;
  function outerH(el) {
    const cs = el.ownerDocument.defaultView.getComputedStyle(el);
    return el.getBoundingClientRect().height + (parseFloat(cs.marginTop) || 0) + (parseFloat(cs.marginBottom) || 0);
  }
  function splitTable(tbl, stage, avail, firstAvail, doc) {
    // يقسم الجدول إلى مقاطع صفوف مع تكرار الترويسة وتثبيت عرض الأعمدة
    stage.appendChild(tbl);
    const head0 = tbl.tHead;
    const ref0 = (head0 && head0.rows[0]) ? [...head0.rows[0].cells] : (tbl.rows[0] ? [...tbl.rows[0].cells] : []);
    const w0 = ref0.map(c => px(c.getBoundingClientRect().width));
    if (w0.length && w0.every(w => w > 0) && !ref0.some(c => c.colSpan > 1)) {
      const sum0 = w0.reduce((a, b) => a + b, 0); const cg0 = doc.createElement('colgroup');
      w0.forEach(w => { const c = doc.createElement('col'); c.style.width = (w / sum0 * 100).toFixed(2) + '%'; cg0.appendChild(c); });
      tbl.insertBefore(cg0, tbl.firstChild); tbl.style.tableLayout = 'fixed'; tbl.style.width = '100%';
    }
    const head = tbl.tHead; const headH = head ? head.getBoundingClientRect().height : 0;
    const rows = [...tbl.rows].filter(r => !head || r.parentElement !== head).filter(r => r.parentElement.tagName !== 'TFOOT');
    const foot = tbl.tFoot;
    const refCells = (head && head.rows[0]) ? [...head.rows[0].cells] : (rows[0] ? [...rows[0].cells] : []);
    const widths = refCells.map(c => px(c.getBoundingClientRect().width));
    const heights = rows.map(r => r.getBoundingClientRect().height);
    const total = tbl.getBoundingClientRect().height;
    const chunks = []; let cur = [], used = headH, limit = firstAvail;
    rows.forEach((r, i) => {
      if (cur.length && used + heights[i] > limit) { chunks.push(cur); cur = []; used = headH; limit = avail; }
      cur.push(r); used += heights[i];
    });
    if (cur.length) chunks.push(cur);
    const out = chunks.map(rs => {
      const t = tbl.cloneNode(false);
      t.style.tableLayout = 'fixed'; t.style.width = '100%';
      const cgo = tbl.querySelector('colgroup'); if (cgo) t.appendChild(cgo.cloneNode(true));
      if (head) t.appendChild(head.cloneNode(true));
      const tb = doc.createElement('tbody'); rs.forEach(r => tb.appendChild(r)); t.appendChild(tb);
      return t;
    });
    if (foot && out.length) out[out.length - 1].appendChild(foot);
    tbl.remove();
    return out.length ? out : [tbl];
  }

  /* ===================== v29.4 — لوحة المؤشرات (Dashboard) أول صفحة في أي تقرير ===================== */
  const DC = { navy: '#173d50', gold: '#c9a227', ok: '#2e7d57', warn: '#d98a1b', bad: '#b8383a', info: '#3a6ea5', mute: '#7b8a97', vio: '#7a5aa6', teal: '#2b8a8a' };
  const PAL = [DC.navy, DC.gold, DC.ok, DC.warn, DC.bad, DC.info, DC.vio, DC.teal, DC.mute];
  const tone = t => DC[t] || t || DC.navy;
  const fmt = n => (Math.abs(n) >= 1000 ? Math.round(n) : Math.round(n * 100) / 100).toLocaleString('en-US');
  const dEsc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const MN = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function dKpi(k) { return `<div class="dsh-tl" style="border-top-color:${tone(k.tone)}"><b style="color:${tone(k.tone)}">${dEsc(k.v)}</b><span>${dEsc(k.l)}</span>${k.n ? `<small>${dEsc(k.n)}</small>` : ''}</div>`; }
  function dPanel(title, inner, cls) { return `<div class="dsh-pn ${cls || ''}"><div class="dsh-pt">${dEsc(title)}</div>${inner}</div>`; }
  function dDonut(c) {
    const d = (c.data || []).filter(x => x.v > 0); const tot = d.reduce((a, x) => a + x.v, 0);
    if (!tot) return dPanel(c.title, '<div class="dsh-em">لا توجد بيانات كافية</div>');
    const R = 38, C = 2 * Math.PI * R; let acc = 0;
    const segs = d.map((x, i) => { const len = x.v / tot * C; const s = `<circle r="${R}" cx="50" cy="50" fill="none" stroke="${tone(x.c || PAL[i % PAL.length])}" stroke-width="15" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-acc + C / 4).toFixed(2)}"/>`; acc += len; return s; }).join('');
    const leg = d.slice(0, 7).map((x, i) => `<div class="dsh-lg"><i style="background:${tone(x.c || PAL[i % PAL.length])}"></i><span>${dEsc(x.l)}</span><b>${fmt(x.v)}</b><em>${Math.round(x.v / tot * 100)}%</em></div>`).join('');
    return dPanel(c.title, `<div class="dsh-dn"><div class="dsh-dc"><svg viewBox="0 0 100 100"><circle r="${R}" cx="50" cy="50" fill="none" stroke="#e8edf1" stroke-width="15"/>${segs}</svg><div class="dsh-ct"><b>${fmt(tot)}</b><span>${dEsc(c.unit || 'الإجمالي')}</span></div></div><div class="dsh-lgs">${leg}</div></div>`);
  }
  function dBars(c) {
    const d = (c.data || []).filter(x => x.v > 0).slice(0, c.max || 7); const mx = Math.max(1, ...d.map(x => x.v));
    if (!d.length) return dPanel(c.title, '<div class="dsh-em">لا توجد بيانات كافية</div>');
    return dPanel(c.title, `<div class="dsh-bs">${d.map((x, i) => `<div class="dsh-br"><span class="dsh-bl">${dEsc(x.l)}</span><span class="dsh-bt"><i style="width:${Math.max(3, x.v / mx * 100)}%;background:${tone(x.c || (c.mono === false ? PAL[i % PAL.length] : DC.navy))}"></i></span><b>${c.money ? fmt(x.v) : fmt(x.v)}</b></div>`).join('')}</div>`);
  }
  function dCols(c) {
    const d = c.data || []; const mx = Math.max(1, ...d.map(x => x.v));
    if (!d.length || !d.some(x => x.v > 0)) return dPanel(c.title, '<div class="dsh-em">لا توجد بيانات كافية</div>');
    return dPanel(c.title, `<div class="dsh-cl">${d.map(x => `<div class="dsh-cc"><b>${x.v ? fmt(x.v) : ''}</b><i style="height:${Math.max(x.v ? 4 : 1, x.v / mx * 100)}px;background:${tone(x.c || DC.navy)}"></i><span>${dEsc(x.l)}</span></div>`).join('')}</div>`);
  }
  function dRing(c) {
    const p = Math.max(0, Math.min(100, Math.round(c.pct))), R = 40, C = 2 * Math.PI * R, col = tone(c.tone || (p >= 70 ? 'ok' : p >= 40 ? 'warn' : 'bad'));
    return dPanel(c.title, `<div class="dsh-rg"><div class="dsh-dc"><svg viewBox="0 0 100 100"><circle r="${R}" cx="50" cy="50" fill="none" stroke="#e8edf1" stroke-width="12"/><circle r="${R}" cx="50" cy="50" fill="none" stroke="${col}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(p / 100 * C).toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(C / 4).toFixed(2)}"/></svg><div class="dsh-ct"><b style="color:${col}">${p}%</b></div></div><div class="dsh-rn"><b>${dEsc(c.l || '')}</b><span>${dEsc(c.note || '')}</span></div></div>`);
  }
  function dashHTML(spec, land) {
    if (!spec) return '';
    const ch = (spec.charts || []).slice(0, land ? 3 : 4).map(c => c.type === 'donut' ? dDonut(c) : c.type === 'cols' ? dCols(c) : c.type === 'ring' ? dRing(c) : dBars(c));
    const fnd = (spec.findings || []).slice(0, 4).map(f => `<li style="--c:${tone(f.tone || 'gold')}">${dEsc(f.t)}</li>`).join('');
    return `<div class="dash-panel dsh${land ? ' dsh-land' : ''}"><div class="dsh-hd"><div><b>${dEsc(spec.title || 'لوحة المؤشرات التنفيذية')}</b><span>${dEsc(spec.sub || '')}</span></div><em>${dEsc(spec.stamp || '')}</em></div>
<div class="dsh-tls">${(spec.kpis || []).slice(0, 6).map(dKpi).join('')}</div>
<div class="dsh-chs">${ch.join('')}</div>${fnd ? `<div class="dsh-fd"><div class="dsh-pt">أبرز الملاحظات والتوصيات</div><ul>${fnd}</ul></div>` : ''}</div>`;
  }
  /* ---- أدوات حساب مشتركة ---- */
  const dToday = () => { const t = new Date(); t.setHours(0, 0, 0, 0); return t; };
  const dDays = s => { if (!s || typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(s)) return null; const x = new Date(s.slice(0, 10) + 'T00:00:00'); return isNaN(x) ? null : Math.round((x - dToday()) / 864e5); };
  const tally = (arr, f) => { const m = new Map(); arr.forEach(x => { let k = f(x); if (k == null || String(k).trim() === '') k = 'غير محدد'; m.set(k, (m.get(k) || 0) + 1); }); return [...m].map(([l, v]) => ({ l, v })).sort((a, b) => b.v - a.v); };
  const sumBy = (arr, kf, vf) => { const m = new Map(); arr.forEach(x => { let k = kf(x); if (k == null || String(k).trim() === '') k = 'غير محدد'; m.set(k, (m.get(k) || 0) + (Number(vf(x)) || 0)); }); return [...m].map(([l, v]) => ({ l, v })).sort((a, b) => b.v - a.v); };
  function byMonth(dates, n) { const m = new Map(); dates.forEach(s => { if (typeof s === 'string' && /^\d{4}-\d{2}/.test(s)) { const k = s.slice(0, 7); m.set(k, (m.get(k) || 0) + 1); } }); const ks = [...m.keys()].sort().slice(-(n || 8)); const cy = new Date().getFullYear(); return ks.map(k => ({ l: MN[+k.slice(5) - 1] + (+k.slice(0, 4) !== cy ? ' ' + k.slice(2, 4) : ''), v: m.get(k) })); }
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const sg = () => { try { return typeof state !== 'undefined' ? state : null; } catch (e) { return null; } };
  const todayAr = () => { const d = new Date(); return d.getDate() + ' ' + MN[d.getMonth()] + ' ' + d.getFullYear() + 'م'; };
  const DASHP = {
    cases(S) {
      const K = window.SCCCases, cs = S.cases || [], kind = c => K ? K.kindOf(c) : 'active';
      const open = cs.filter(c => kind(c) !== 'closed'), closed = cs.length - open.length;
      const soon = open.filter(c => { const d = dDays(c.hearingDate); return d != null && d >= 0 && d <= 7; });
      const ag = open.filter(c => c.side === 'ضد الشركة'), hi = open.filter(c => c.risk === 'عالية');
      const amt = open.reduce((a, c) => a + (Number(c.amount) || 0), 0);
      const KN = { active: 'منظورة', hold: 'معلقة', judged: 'صدر فيها حكم', exec: 'تحت التنفيذ', closed: 'مغلقة' }, KC = { active: DC.info, hold: DC.mute, judged: DC.warn, exec: DC.vio, closed: DC.ok };
      const st = tally(cs, kind).map(x => ({ l: KN[x.l] || x.l, v: x.v, c: KC[x.l] }));
      const next = open.filter(c => dDays(c.hearingDate) != null && dDays(c.hearingDate) >= 0).sort((a, b) => a.hearingDate < b.hearingDate ? -1 : 1)[0];
      const big = open.slice().sort((a, b) => (b.amount || 0) - (a.amount || 0))[0];
      const f = [];
      if (ag.length) f.push({ t: `${ag.length} من ${open.length} قضية منظورة مقامة ضد الشركة، وتستحق أولوية في الإعداد والمتابعة.`, tone: 'bad' });
      if (hi.length) f.push({ t: `${hi.length} قضية مصنفة عالية الخطورة تحتاج متابعة مباشرة من الإدارة.`, tone: 'warn' });
      if (next) f.push({ t: `أقرب جلسة: ${next.hearingDate} — ${next.category || ''} (قضية ${next.caseNumber || ''}).`, tone: 'info' });
      if (big && big.amount) f.push({ t: `أكبر قضية قائمة من حيث المبلغ: ${fmt(big.amount)} ريال (${big.category || ''}).`, tone: 'gold' });
      return { title: 'لوحة مؤشرات القضايا', sub: 'موقف القضايا القائمة والمنتهية وأبرز المخاطر', stamp: todayAr(),
        kpis: [{ l: 'إجمالي القضايا', v: cs.length, tone: 'navy' }, { l: 'منظورة', v: open.length, tone: 'info' }, { l: 'مغلقة', v: closed, tone: 'ok' }, { l: 'ضد الشركة', v: ag.length, tone: 'bad', n: 'من المنظورة' }, { l: 'جلسات خلال 7 أيام', v: soon.length, tone: 'warn' }, { l: 'مبالغ القضايا القائمة', v: fmt(amt), tone: 'gold', n: 'ريال' }],
        charts: [{ type: 'donut', title: 'توزيع القضايا حسب الحالة', data: st, unit: 'قضية' }, { type: 'ring', title: 'نسبة إغلاق القضايا', pct: pct(closed, cs.length), l: `${closed} من ${cs.length} قضية مغلقة`, note: 'نسبة القضايا المنتهية من إجمالي القضايا المسجلة' }, { type: 'bars', title: 'أعلى القضايا القائمة مبلغًا (ريال)', data: open.filter(c => c.amount > 0).sort((a, b) => b.amount - a.amount).slice(0, 6).map(c => ({ l: c.category || c.caseNumber, v: Number(c.amount) })), max: 6 }, { type: 'donut', title: 'موقف الشركة في القضايا القائمة', data: tally(open, c => c.side).map(x => ({ ...x, c: { 'ضد الشركة': DC.bad, 'لصالح الشركة': DC.ok }[x.l] })), unit: 'قضية' }], findings: f };
    },
    contracts(S) {
      const cs = S.contracts || []; const dd = cs.map(c => dDays(c.expiryDate));
      const b = [['منتهية', x => x < 0, DC.bad], ['خلال 90 يوم', x => x >= 0 && x <= 90, DC.warn], ['91–180 يوم', x => x > 90 && x <= 180, DC.gold], ['181–365 يوم', x => x > 180 && x <= 365, DC.info], ['أكثر من سنة', x => x > 365, DC.ok]].map(([l, f, c]) => ({ l, c, v: dd.filter(x => x != null && f(x)).length }));
      const nod = dd.filter(x => x == null).length; const hi = cs.filter(c => c.risk === 'حرج').length, ns = cs.filter(c => c.actionStatus === 'لم يبدأ').length, dn = cs.filter(c => c.actionStatus === 'مكتمل').length;
      const f = []; if (b[0].v) f.push({ t: `${b[0].v} عقد منتهٍ يتطلب إجراء عاجلاً (تجديد أو إخلاء أو تسوية).`, tone: 'bad' }); if (b[1].v) f.push({ t: `${b[1].v} عقد ينتهي خلال 90 يومًا ويجب بدء إجراءات الإشعار والتجديد.`, tone: 'warn' }); if (hi) f.push({ t: `${hi} عقد مصنف حرج المخاطر.`, tone: 'bad' }); if (nod) f.push({ t: `${nod} عقد بدون تاريخ انتهاء مكتمل؛ يلزم استكمال البيانات.`, tone: 'info' });
      return { title: 'لوحة مؤشرات العقود الإيجارية', sub: 'الاستحقاقات والمخاطر وحالة الإجراءات', stamp: todayAr(),
        kpis: [{ l: 'إجمالي العقود', v: cs.length, tone: 'navy' }, { l: 'منتهية', v: b[0].v, tone: 'bad' }, { l: 'تنتهي خلال 90 يوم', v: b[1].v, tone: 'warn' }, { l: 'حرجة المخاطر', v: hi, tone: 'bad' }, { l: 'لم يبدأ إجراؤها', v: ns, tone: 'gold' }, { l: 'إجراء مكتمل', v: dn, tone: 'ok' }],
        charts: [{ type: 'cols', title: 'توزيع العقود حسب تاريخ الانتهاء', data: b }, { type: 'donut', title: 'حالة الإجراءات', data: tally(cs, c => c.actionStatus).map(x => ({ ...x, c: { 'مكتمل': DC.ok, 'قيد المتابعة': DC.warn, 'لم يبدأ': DC.bad }[x.l] })), unit: 'عقد' }, { type: 'donut', title: 'مستوى المخاطر', data: tally(cs, c => c.risk).map(x => ({ ...x, c: { 'حرج': DC.bad, 'متوسط': DC.warn, 'منخفض': DC.ok }[x.l] })), unit: 'عقد' }, { type: 'bars', title: 'العقود حسب المدينة', data: tally(cs, c => c.city), max: 6 }], findings: f };
    },
    correspondence(S) {
      const inc = S.incoming || [], out = S.outgoing || [], all = [...inc.map(r => ({ ...r, _t: 'وارد', _e: r.sendingEntity, _d: r.dateReceivedGregorian })), ...out.map(r => ({ ...r, _t: 'صادر', _e: r.recipientEntity, _d: r.dateSentGregorian }))];
      const fu = all.filter(r => r.needsFollowUp === 'نعم').length, imp = all.filter(r => r.importance === 'مهم').length, newI = inc.filter(r => r.status === 'جديدة').length;
      const f = []; if (fu) f.push({ t: `${fu} معاملة تحتاج متابعة.`, tone: 'warn' }); if (newI) f.push({ t: `${newI} وارد جديد لم يُعالج بعد.`, tone: 'bad' }); const te = tally(all, r => r._e)[0]; if (te) f.push({ t: `أكثر جهة مراسلةً: ${te.l} (${te.v} معاملة).`, tone: 'info' }); if (imp) f.push({ t: `${imp} معاملة مصنفة مهمة.`, tone: 'gold' });
      return { title: 'لوحة مؤشرات الصادر والوارد', sub: 'حركة المعاملات والجهات والمتابعة', stamp: todayAr(),
        kpis: [{ l: 'إجمالي المعاملات', v: all.length, tone: 'navy' }, { l: 'وارد', v: inc.length, tone: 'info' }, { l: 'صادر', v: out.length, tone: 'ok' }, { l: 'تحتاج متابعة', v: fu, tone: 'warn' }, { l: 'مهمة', v: imp, tone: 'gold' }, { l: 'وارد جديد', v: newI, tone: 'bad' }],
        charts: [{ type: 'donut', title: 'وارد وصادر', data: [{ l: 'وارد', v: inc.length, c: DC.info }, { l: 'صادر', v: out.length, c: DC.ok }], unit: 'معاملة' }, { type: 'donut', title: 'حالة المعاملات', data: tally(all, r => r.status || r.deliveryStatus), unit: 'معاملة' }, { type: 'bars', title: 'أكثر الجهات مراسلة', data: tally(all, r => r._e), max: 6 }, { type: 'cols', title: 'حركة المعاملات الشهرية', data: byMonth(all.map(r => r._d), 8) }], findings: f };
    },
    licenses(S) {
      const rows = []; try { ENTITY_ORDER.forEach(t => (S.entities[t] || []).forEach(r => rows.push({ t, r, a: alertTier(t, r).label, d: daysBetween(recordExpiry(r)), fee: Number(r.fees) || 0 }))); } catch (e) { return null; }
      const isU = x => /منته/.test(x.a) && !/قريب/.test(x.a), urgent = x => /عاجل|قريب/.test(x.a);
      const exp = rows.filter(isU).length, urg = rows.filter(urgent).length, fees = rows.reduce((a, x) => a + x.fee, 0), br = new Set(rows.map(x => x.r.branch).filter(Boolean)).size;
      const TT = t => { try { return ENTITY_CONFIG[t].title; } catch (e) { return t; } };
      const f = []; if (exp) f.push({ t: `${exp} ترخيص منتهٍ ويحتاج تجديدًا فوريًا.`, tone: 'bad' }); if (urg) f.push({ t: `${urg} ترخيص عاجل أو قريب الانتهاء.`, tone: 'warn' }); const tp = tally(rows.filter(x => isU(x) || urgent(x)), x => TT(x.t))[0]; if (tp) f.push({ t: `أكثر الأنواع حاجة للتجديد: ${tp.l} (${tp.v}).`, tone: 'info' }); f.push({ t: `الرسوم المسجلة في النظام: ${fmt(fees)} ريال وليست بالضرورة مبالغ مستحقة.`, tone: 'gold' });
      return { title: 'لوحة مؤشرات التراخيص الحكومية', sub: 'حالات التراخيص والجهات والاستحقاقات', stamp: todayAr(),
        kpis: [{ l: 'إجمالي السجلات', v: rows.length, tone: 'navy' }, { l: 'أنواع التراخيص', v: ENTITY_ORDER.length, tone: 'info' }, { l: 'منتهية', v: exp, tone: 'bad' }, { l: 'عاجلة / قريبة', v: urg, tone: 'warn' }, { l: 'سارية', v: rows.length - exp - urg, tone: 'ok' }, { l: 'الرسوم المسجلة', v: fmt(fees), tone: 'gold', n: 'ريال' }],
        charts: [{ type: 'donut', title: 'حالة التراخيص', data: tally(rows, x => x.a).map(x => ({ ...x, c: /منته/.test(x.l) ? DC.bad : /عاجل/.test(x.l) ? DC.warn : /قريب/.test(x.l) ? DC.gold : /ساري|سارية/.test(x.l) ? DC.ok : /متابع/.test(x.l) ? DC.info : DC.mute })), unit: 'سجل' }, { type: 'ring', title: 'نسبة التراخيص السارية', pct: pct(rows.length - exp - urg, rows.length), l: `${rows.length - exp - urg} من ${rows.length} سجل`, note: 'السارية غير المنتهية وغير القريبة من الانتهاء' }, { type: 'bars', title: 'السجلات حسب نوع الترخيص', data: tally(rows, x => TT(x.t)), max: 7 }, { type: 'bars', title: 'المنتهية والعاجلة حسب النوع', data: tally(rows.filter(x => isU(x) || urgent(x)), x => TT(x.t)), max: 7 }], findings: f };
    },
    projects(S) {
      let ps = [], ts = []; try { ps = visibleProjects(); ts = ps.flatMap(p => tasksOf(p.name)); } catch (e) { return null; }
      const dn = ts.filter(t => t.status === 'مكتمل').length, run = ts.filter(t => t.status === 'قيد التنفيذ').length, ns = ts.filter(t => t.status === 'لم يبدأ').length;
      const late = ts.filter(t => t.status !== 'مكتمل' && dDays(t.dueDate) != null && dDays(t.dueDate) < 0).length, hi = ts.filter(t => t.risk === 'مرتفع' && t.status !== 'مكتمل').length;
      const prog = ps.map(p => { const s = projectStats(p.name); return { l: p.name.replace(/^مشروع\s*/, ''), v: Math.round(s.pct * 100), s }; }).sort((a, b) => b.v - a.v);
      const f = []; if (late) f.push({ t: `${late} مهمة متأخرة عن موعدها وتحتاج معالجة.`, tone: 'bad' }); if (hi) f.push({ t: `${hi} مهمة مفتوحة عالية المخاطر.`, tone: 'warn' }); const lo = prog.slice().reverse()[0]; if (lo) f.push({ t: `أقل المشاريع إنجازًا: ${lo.l} (${lo.v}%).`, tone: 'info' }); const emp = tally(ts.filter(t => t.status !== 'مكتمل'), t => (ps.find(p => p.name === t.project) || {}).employee)[0]; if (emp) f.push({ t: `أكثر الموظفين مهامًا مفتوحة: ${emp.l} (${emp.v}).`, tone: 'gold' });
      return { title: 'لوحة مؤشرات المشاريع', sub: 'الإنجاز والمهام والمخاطر', stamp: todayAr(),
        kpis: [{ l: 'المشاريع', v: ps.length, tone: 'navy' }, { l: 'إجمالي المهام', v: ts.length, tone: 'info' }, { l: 'مكتملة', v: dn, tone: 'ok' }, { l: 'قيد التنفيذ', v: run, tone: 'warn' }, { l: 'متأخرة', v: late, tone: 'bad' }, { l: 'عالية المخاطر', v: hi, tone: 'bad', n: 'مفتوحة' }],
        charts: [{ type: 'ring', title: 'نسبة الإنجاز العام', pct: pct(dn, ts.length), l: `${dn} من ${ts.length} مهمة`, note: 'مهام مكتملة من إجمالي المهام' }, { type: 'donut', title: 'حالة المهام', data: [{ l: 'مكتملة', v: dn, c: DC.ok }, { l: 'قيد التنفيذ', v: run, c: DC.warn }, { l: 'لم تبدأ', v: ns, c: DC.mute }], unit: 'مهمة' }, { type: 'bars', title: 'إنجاز المشاريع (%)', data: prog, max: 8, money: false }, { type: 'bars', title: 'المهام المفتوحة حسب المسؤول', data: tally(ts.filter(t => t.status !== 'مكتمل'), t => (ps.find(p => p.name === t.project) || {}).employee), max: 6 }], findings: f };
    },
    shomoos(S) {
      const b = S.branches || [], act = b.filter(x => x.shomoosStatus === 'مفعل').length, mm = b.filter(x => x.managerMatches === 'نعم').length, up = b.filter(x => x.monthlyUpdateStatus === 'مطلوب تحديث').length, pr = b.filter(x => x.hasActivationProof === 'نعم').length;
      const f = []; if (b.length - act) f.push({ t: `${b.length - act} فرع غير مفعّل في شموس.`, tone: 'bad' }); if (up) f.push({ t: `${up} فرع مطلوب تحديثه شهريًا.`, tone: 'warn' }); if (b.length - mm) f.push({ t: `${b.length - mm} فرع لا يطابق مديره المسجل أو لم يُتحقق منه.`, tone: 'warn' }); const tc = tally(b.filter(x => x.shomoosStatus !== 'مفعل'), x => x.city)[0]; if (tc) f.push({ t: `أكثر المدن فروعًا غير مفعّلة: ${tc.l} (${tc.v}).`, tone: 'info' });
      return { title: 'لوحة مؤشرات منصة شموس', sub: 'تفعيل الفروع ومطابقة المديرين والتحديث الشهري', stamp: todayAr(),
        kpis: [{ l: 'إجمالي الفروع', v: b.length, tone: 'navy' }, { l: 'مفعّلة', v: act, tone: 'ok' }, { l: 'غير مفعّلة', v: b.length - act, tone: 'bad' }, { l: 'مطابقة المدير', v: mm, tone: 'info' }, { l: 'مطلوب تحديثها', v: up, tone: 'warn' }, { l: 'لديها إثبات تفعيل', v: pr, tone: 'gold' }],
        charts: [{ type: 'ring', title: 'نسبة التفعيل', pct: pct(act, b.length), l: `${act} من ${b.length} فرع`, note: 'الفروع المفعّلة في منصة شموس' }, { type: 'donut', title: 'مطابقة بيانات المدير', data: tally(b, x => x.managerMatches === 'نعم' ? 'مطابق' : x.managerMatches === 'لا' ? 'غير مطابق' : 'لم يُتحقق').map(x => ({ ...x, c: { 'مطابق': DC.ok, 'غير مطابق': DC.bad, 'لم يُتحقق': DC.mute }[x.l] })), unit: 'فرع' }, { type: 'bars', title: 'الفروع حسب المدينة', data: tally(b, x => x.city), max: 7 }, { type: 'donut', title: 'التحديث الشهري', data: tally(b, x => x.monthlyUpdateStatus || 'محدّث'), unit: 'فرع' }], findings: f };
    },
    violations(S) {
      const v = S.violations || []; let amt = x => Number(x.approvedAmount || x.originalFineAmount) || 0; try { amt = x => Number(effectiveAmount(x)) || 0; } catch (e) {}
      const open = v.filter(x => x.closureStatus !== 'مغلقة'), tot = v.reduce((a, x) => a + amt(x), 0), openAmt = open.reduce((a, x) => a + amt(x), 0), hi = open.filter(x => x.severity === 'عالية').length;
      const topA = sumBy(v, x => x.issuingAuthority, amt);
      const f = []; if (open.length) f.push({ t: `${open.length} مخالفة غير مغلقة بمبالغ تقارب ${fmt(openAmt)} ريال.`, tone: 'bad' }); if (hi) f.push({ t: `${hi} مخالفة مفتوحة عالية الخطورة.`, tone: 'warn' }); if (topA[0]) f.push({ t: `أعلى الجهات من حيث المبالغ: ${topA[0].l} (${fmt(topA[0].v)} ريال).`, tone: 'info' }); const ap = v.filter(x => x.appealResult === 'قيد النظر').length; if (ap) f.push({ t: `${ap} اعتراض قيد النظر.`, tone: 'gold' });
      return { title: 'لوحة مؤشرات المخالفات', sub: 'المخالفات والغرامات وحالة الإغلاق', stamp: todayAr(),
        kpis: [{ l: 'إجمالي المخالفات', v: v.length, tone: 'navy' }, { l: 'مفتوحة', v: open.length, tone: 'bad' }, { l: 'مغلقة', v: v.length - open.length, tone: 'ok' }, { l: 'إجمالي الغرامات', v: fmt(tot), tone: 'gold', n: 'ريال' }, { l: 'غرامات مفتوحة', v: fmt(openAmt), tone: 'warn', n: 'ريال' }, { l: 'عالية الخطورة', v: hi, tone: 'bad', n: 'مفتوحة' }],
        charts: [{ type: 'donut', title: 'حالة المخالفات', data: tally(v, x => x.closureStatus).map(x => ({ ...x, c: { 'مغلقة': DC.ok, 'مفتوحة': DC.bad, 'تحت المعالجة': DC.warn, 'بانتظار السداد': DC.info }[x.l] })), unit: 'مخالفة' }, { type: 'ring', title: 'نسبة الإغلاق', pct: pct(v.length - open.length, v.length), l: `${v.length - open.length} من ${v.length} مخالفة`, note: 'المخالفات المغلقة من إجمالي المسجلة' }, { type: 'bars', title: 'قيمة الغرامات حسب الجهة (ريال)', data: topA, max: 6 }, { type: 'bars', title: 'المخالفات حسب النوع', data: tally(v, x => x.violationType), max: 6 }], findings: f };
    }
  };
  function dashFor(title, opt) {
    try {
      if (opt.letter || opt.noDash || !/تقرير/.test(title || '') || /^\s*(خطاب|عقد)/.test(title || '')) return null;
      const app = document.documentElement.dataset.sccApp || '', fn = DASHP[app], S = sg();
      if (!fn || !S) return null; return fn(S);
    } catch (e) { console.warn('SCCDash', e); return null; }
  }

  function build(doc, opt) {
    const land = !!opt.landscape;
    const W = land ? 297 : 210, H = land ? 210 : 297;
    const hdrH = land ? 21 : 24, ftrH = land ? 20 : 27;
    const bodyW = (W - 28) * MM;
    const pagerH = 6 * MM;                                   // سطر "صفحة س من ص"
    const availFull = (H - 0.8 - hdrH - ftrH - 3) * MM - pagerH - 22;
    const d = dates();

    // عناصر المصدر
    const src = doc.createElement('div'); src.innerHTML = opt.html;
    sanitize(src);
    // أول عنوان رئيسي في المحتوى يصبح عنوان التقرير
    let title = opt.title || doc.title || 'تقرير';
    const COMP = /^\s*شركة الأندية للرياضة\s*$/;
    src.querySelectorAll('h1,h2').forEach(h => { if (COMP.test(h.textContent)) h.remove(); });
    src.querySelectorAll('.report-header p,.lease-paper-head,.lease-paper-title small').forEach(x => { if (/^\s*(إدارة|قسم)?\s*(إدارة|قسم)?\s*العلاقات العامة|تاريخ التقرير|للاستخدام الداخلي/.test(x.textContent) || x.matches('.lease-paper-head')) x.remove(); });
    const h1 = src.querySelector('h1') || src.querySelector('.report-header h2') || src.querySelector('h2');
    if (h1) { title = cleanText(h1.textContent.trim()) || title; h1.remove(); }
    const sysEl = src.querySelector('.scc40-system,.system-name'); let sys = opt.system || '';
    if (sysEl) { sys = cleanText(sysEl.textContent.trim()); sysEl.remove(); }
    src.querySelectorAll('.ex38-meta,.meta').forEach(m => m.remove());
    try { const dsp = dashFor(title, opt); if (dsp) { const dh = doc.createElement('div'); dh.innerHTML = dashHTML(dsp, land); src.insertBefore(dh.firstElementChild, src.firstChild);
      const gone = e => { const pv = e.previousElementSibling; if (pv && /^H[2-4]$/.test(pv.tagName) && /الملخص|المؤشرات/.test(pv.textContent)) pv.remove(); e.remove(); };
      src.querySelectorAll('.lease-report-kpis,.lx-report-kpis,.report-kpi,.report-summary').forEach(gone);
      const ft = [...src.children].find(e => e.tagName === 'TABLE'); if (ft && !ft.tHead && ft.rows.length <= 4 && !ft.classList.contains('lt-tbl')) gone(ft); } } catch (e) { console.warn('SCCDash', e); }
    const wide = [...src.querySelectorAll('table')].reduce((m, t) => Math.max(m, t.rows[0] ? t.rows[0].cells.length : 0), 0);

    // مرحلة القياس
    const stage = doc.createElement('div');
    stage.style.cssText = `position:absolute;left:-99999px;top:0;width:${bodyW}px;visibility:hidden`;
    const sb = doc.createElement('div'); sb.className = 'scc-body ' + (opt.cls || ''); sb.style.cssText = 'height:auto!important;overflow:visible!important;padding:0!important';
    stage.appendChild(sb); doc.body.appendChild(stage);

    // رأس الصفحة الأولى
    const top = doc.createElement('div');
    top.innerHTML = (sys ? `<div class="scc-sys">${esc(sys)}</div>` : '') +
      `<h1 class="scc-title">${esc(title)}</h1><hr class="scc-rule">` +
      `<div class="scc-meta"><span><b>الجهة:</b> إدارة العلاقات العامة والحكومية</span><span><b>تاريخ الإصدار:</b> <bdi dir="ltr">${d.g}</bdi> م — ${esc(d.h)}</span><span><b>رقم المرجع:</b> <bdi dir="ltr">${d.ref}</bdi></span></div>` +
      (opt.meta ? `<div class="scc-meta">${esc(cleanText(opt.meta))}</div>` : '');
    if (opt.letter) top.innerHTML = '';

    // تسطيح المحتوى إلى كتل قابلة للتقسيم
    const blocks = [];
    (function flat(parent, depth) {
      [...parent.childNodes].forEach(n => {
        if (n.nodeType === 3) { if (n.nodeValue.trim()) { const p = doc.createElement('p'); p.textContent = n.nodeValue.trim(); blocks.push(p); } return; }
        if (n.nodeType !== 1) return;
        const tag = n.tagName;
        if (tag === 'TABLE') { blocks.push(n); return; }
        const kids = [...n.children];
        const isWrapper = ['DIV', 'SECTION', 'MAIN', 'ARTICLE', 'BODY'].includes(tag) && kids.length > 0 &&
          !/grid|kpi|stats|card|cards|tile|panel|summary|(^|\s)lt-/.test(n.className || '') && depth < 4 && !n.style.display.includes('grid') && !n.style.display.includes('flex');
        let tall = true;
        if (isWrapper && depth > 0) { sb.appendChild(n); tall = outerH(n) > availFull * 0.55; sb.removeChild(n); }
        if (isWrapper && tall) flat(n, depth + 1);
        else if (/^(SPAN|SMALL|B|STRONG|EM|I|U|BDI|LABEL|SUP|SUB|MARK)$/.test(tag)) { const dv = doc.createElement('div'); dv.appendChild(n); blocks.push(dv); }
        else blocks.push(n);
      });
    })(src, 0);

    // وضع الكتل
    const pages = [[]]; let first = true, used = 0;
    const avail = () => availFull;
    // ارتفاع رأس الصفحة الأولى
    sb.appendChild(top); let topH = outerH(top); top.remove();
    used = topH;
    const place = el => {
      const lim = avail();
      if (el.tagName === 'TABLE') {
        const hostTmp = doc.createElement('div'); hostTmp.className = 'scc-body ' + (opt.cls || '');
        // قياس الجدول داخل نفس القوالب
        sb.appendChild(el); const th = outerH(el);
        const remain = lim - used;
        if (th <= remain) { sb.removeChild(el); pages[pages.length - 1].push(el); used += th; return; }
        sb.removeChild(el);
        const minRows = 120; // لا نبدأ جدولًا في أسفل الصفحة إذا لم يتسع لترويسته وصف على الأقل
        const startNew = remain < minRows;
        if (startNew) { pages.push([]); used = 0; }
        const parts = splitTable(el, sb, lim, lim - used, doc);
        parts.forEach((t, i) => {
          sb.appendChild(t); const h = outerH(t); sb.removeChild(t);
          if (i > 0) { pages.push([]); used = 0; }
          pages[pages.length - 1].push(t); used += h;
        });
        return;
      }
      sb.appendChild(el); const h = outerH(el); sb.removeChild(el);
      const isHead = /^H[1-6]$/.test(el.tagName);
      if (used + h + (isHead ? 70 : 0) > lim && pages[pages.length - 1].length) { pages.push([]); used = 0; }
      pages[pages.length - 1].push(el); used += h;
      if (el.classList && el.classList.contains('dsh') && blocks.length > 1 && (lim - used) < lim * 0.28) { pages.push([]); used = 0; }
    };
    blocks.forEach(place);
    const lastRoom = avail() - used;
    stage.remove();

    // بناء الصفحات
    const host = doc.getElementById('scc-pages'); host.innerHTML = '';
    const mkPage = () => {
      const s = doc.createElement('section'); s.className = 'scc-sheet';
      const lh = doc.createElement('img'); lh.className = 'scc-lh'; lh.src = HDR; lh.alt = '';
      const bd = doc.createElement('div'); bd.className = 'scc-body ' + (opt.cls || '');
      const fw = doc.createElement('div'); fw.className = 'scc-ftw';
      fw.innerHTML = `<div class="scc-pg"><span>${esc(title)}</span><span><bdi dir="ltr">${d.ref}</bdi></span><span class="scc-no"></span></div>`;
      const ft = doc.createElement('img'); ft.className = 'scc-ft'; ft.src = FTR; ft.alt = '';
      fw.appendChild(ft); s.append(lh, bd, fw); host.appendChild(s); return bd;
    };
    pages.forEach((items, i) => { const bd = mkPage(); if (i === 0) bd.appendChild(top); items.forEach(x => bd.appendChild(x)); });

    // تسوية: قياس الصفحات الفعلية ونقل أي زيادة إلى الصفحة التالية
    const over = bd => bd.scrollHeight > bd.clientHeight + 1;
    for (let i = 0; i < host.children.length && i < 60; i++) {
      let bd = host.children[i].querySelector('.scc-body'), guard = 0;
      while (over(bd) && bd.children.length > 0 && guard++ < 400) {
        const last = bd.lastElementChild;
        let nxt = host.children[i + 1] && host.children[i + 1].querySelector('.scc-body');
        if (!nxt) nxt = mkPage();
        const rowsN = last.tagName === 'TABLE' ? last.tBodies[0] && last.tBodies[0].rows.length : 0;
        if (rowsN > 1) {
          // انقل آخر صف إلى جدول متابع في بداية الصفحة التالية
          let cont = nxt.firstElementChild;
          if (!(cont && cont.dataset && cont.dataset.cont === last.dataset.cid)) {
            last.dataset.cid = last.dataset.cid || ('t' + Math.random().toString(36).slice(2, 7));
            cont = last.cloneNode(false); cont.dataset.cid = last.dataset.cid; cont.dataset.cont = last.dataset.cid;
            const cg = last.querySelector('colgroup'); if (cg) cont.appendChild(cg.cloneNode(true));
            if (last.tHead) cont.appendChild(last.tHead.cloneNode(true));
            cont.appendChild(doc.createElement('tbody')); nxt.insertBefore(cont, nxt.firstChild);
          }
          cont.tBodies[0].insertBefore(last.tBodies[0].rows[rowsN - 1], cont.tBodies[0].firstChild);
        } else {
          if (bd.children.length === 1 && i === 0 && last === top) break;       // لا نحرّك ترويسة الصفحة الأولى
          if (bd.children.length === 1) break;                                  // عنصر أطول من صفحة: يبقى كما هو
          nxt.insertBefore(last, nxt.firstChild);
        }
      }
    }
    // حذف الصفحات الفارغة ثم الترقيم والتوقيع
    [...host.children].forEach(sh => { if (!sh.querySelector('.scc-body').children.length) sh.remove(); });
    const N = host.children.length;
    [...host.children].forEach((sh, i) => { sh.querySelector('.scc-no').textContent = `صفحة ${i + 1} من ${N}`; });
    if (!opt.noSign) {
      const lb = host.lastElementChild.querySelector('.scc-body');
      const sg = doc.createElement('div'); sg.className = 'scc-sign';
      sg.innerHTML = '<div><b>إعداد</b>الاسم والتوقيع</div><div><b>مراجعة</b>الاسم والتوقيع</div><div><b>اعتماد</b>الاسم والتوقيع</div>';
      lb.appendChild(sg);
      if (over(lb)) sg.remove();
    }
    const win = doc.defaultView, sheetPx = W * MM;
    const fit = () => { host.style.zoom = win.innerWidth < sheetPx + 24 ? String(Math.max(0.3, (win.innerWidth - 10) / sheetPx)) : ''; };
    fit(); win.addEventListener('resize', fit);
    doc.title = title;
    return { pages: N, wide };
  }


  /* ---------- تصدير Word (docx حقيقي) بهوية الاتفاقيات: Traditional Arabic + جدول بترويسة سوداء وحدود رمادية ---------- */
  const crcT = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ c >>> 1 : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = b => { let c = ~0; for (let i = 0; i < b.length; i++) c = crcT[(c ^ b[i]) & 255] ^ c >>> 8; return ~c >>> 0; };
  function zipFiles(files, mime) {
    const en = new TextEncoder(), out = [], cd = []; let off = 0;
    const le = (n, l) => { const a = []; for (let i = 0; i < l; i++) a.push(n >>> i * 8 & 255); return a; };
    for (const [n, d] of files) {
      const N = en.encode(n), D = typeof d === 'string' ? en.encode(d) : d, c = crc32(D);
      const h = [...le(20, 2), ...le(0x800, 2), 0, 0, 0, 0, ...le(0x5C21, 2), ...le(c, 4), ...le(D.length, 4), ...le(D.length, 4), ...le(N.length, 2), 0, 0];
      out.push(Uint8Array.from([80, 75, 3, 4, ...h]), N, D);
      cd.push(Uint8Array.from([80, 75, 1, 2, 20, 0, ...h, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...le(off, 4)]), N);
      off += 30 + N.length + D.length;
    }
    const cl = cd.reduce((s, x) => s + x.length, 0);
    return new Blob([...out, ...cd, Uint8Array.from([80, 75, 5, 6, 0, 0, 0, 0, ...le(files.length, 2), ...le(files.length, 2), ...le(cl, 4), ...le(off, 4), 0, 0])], { type: mime });
  }
  const xe = s => String(s ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  async function wordExport(w) {
    const d = w.document, host = d.getElementById('scc-pages'), land = !!w.__sccLand;
    const FN = 'Traditional Arabic', GRID = 'BFBFBF', PW = land ? 16838 : 11906, MG = 794, CW = PW - MG * 2;
    const title = (d.title || 'تقرير').trim(), refEl = host.querySelector('.scc-pg bdi'), ref = refEl ? refEl.textContent : '';
    const txt = el => cleanText((el.textContent || '').replace(/\s+/g, ' ').trim());
    const run = (t, o = {}) => `<w:r><w:rPr><w:rFonts w:ascii="${FN}" w:hAnsi="${FN}" w:cs="${FN}"/>${o.b ? '<w:b/><w:bCs/>' : ''}${o.c ? `<w:color w:val="${o.c}"/>` : ''}<w:sz w:val="${o.s || 28}"/><w:szCs w:val="${o.s || 28}"/>${o.ltr ? '' : '<w:rtl/>'}</w:rPr><w:t xml:space="preserve">${xe(t)}</w:t></w:r>`;
    const P = (r, o = {}) => `<w:p><w:pPr>${o.keep ? '<w:keepNext/>' : ''}<w:bidi/>${o.bd ? `<w:pBdr><w:bottom w:val="single" w:sz="8" w:space="4" w:color="${o.bd}"/></w:pBdr>` : ''}<w:spacing w:before="${o.bf || 0}" w:after="${o.af ?? 120}" w:line="300" w:lineRule="auto"/><w:jc w:val="${o.j || 'start'}"/></w:pPr>${r}</w:p>`;
    const items = [];
    host.querySelectorAll('.scc-body').forEach(bd => [...bd.children].forEach(el => {
      if (el.tagName === 'TABLE' && el.dataset.cont) { const prev = items.slice().reverse().find(x => x.rows && x.cid === el.dataset.cont); if (prev) { prev.rows.push(...tRows(el, true)); return; } }
      if (el.tagName === 'TABLE') items.push({ rows: tRows(el), cid: el.dataset.cid || el.dataset.cont }); else items.push({ el });
    }));
    function tRows(t, skipHead) {
      const rows = [];
      [...t.rows].forEach(tr => {
        const inHead = tr.parentNode.tagName === 'THEAD'; if (skipHead && inHead) return;
        const cells = [...tr.cells].map(c => ({ t: txt(c), span: c.colSpan || 1 }));
        if (cells.some(c => c.t)) rows.push({ head: inHead || (!tr.parentNode.tagName.match(/TBODY|TFOOT/) && [...tr.cells].every(c => c.tagName === 'TH')) || (rows.length === 0 && [...tr.cells].every(c => c.tagName === 'TH')), cells });
      });
      return rows;
    }
    function table(rows) {
      const n = Math.max(1, ...rows.map(r => r.cells.reduce((s, c) => s + c.span, 0)));
      const sc = Array(n).fill(0), cnt = Array(n).fill(0), tk = Array(n).fill(0);
      rows.forEach(r => { let k = 0; r.cells.forEach(c => { if (c.span === 1 && k < n) { sc[k] += r.head ? Math.min(c.t.length, 14) * .8 : c.t.length; cnt[k]++;  const lt = Math.max(0, ...c.t.split(/\s+/).map(x => x.length * (/\d/.test(x) ? 1.3 : 1))); if (lt > tk[k]) tk[k] = lt; } k += c.span; }); });
      let wt = sc.map((s, i) => { const a = cnt[i] ? s / cnt[i] : 8; const w0 = a <= 3.2 ? 3 : Math.min(40, Math.max(8, a)); return Math.max(w0, Math.min(tk[i], 16) * 1.4 + 1); });
      const tot = wt.reduce((a, b) => a + b, 0), ws = wt.map(x => Math.floor(x / tot * CW));
      const fs = n <= 4 ? 26 : n <= 7 ? 22 : n <= 10 ? 19 : 16;
      return `<w:tbl><w:tblPr><w:bidiVisual/><w:tblW w:w="${CW}" w:type="dxa"/><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(b => `<w:${b} w:val="single" w:sz="4" w:color="${GRID}"/>`).join('')}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="90" w:type="dxa"/><w:right w:w="90" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${ws.map(x => `<w:gridCol w:w="${x}"/>`).join('')}</w:tblGrid>${rows.map((r, ri) => {
        let k = 0;
        return `<w:tr><w:trPr><w:cantSplit/>${r.head ? '<w:tblHeader/>' : ''}</w:trPr>${r.cells.map(c => {
          const wd = ws.slice(k, k + c.span).reduce((a, b) => a + b, 0) || ws[0], first = k === 0; k += c.span;
          const fill = r.head ? '111111' : (ri % 2 ? 'F7F7F7' : 'FFFFFF');
          return `<w:tc><w:tcPr><w:tcW w:w="${wd}" w:type="dxa"/>${c.span > 1 ? `<w:gridSpan w:val="${c.span}"/>` : ''}<w:shd w:val="clear" w:color="auto" w:fill="${fill}"/><w:vAlign w:val="center"/></w:tcPr>${P(run(c.t || ' ', { b: r.head, c: r.head ? 'FFFFFF' : '', s: fs }), { j: r.head || (first && c.t.length <= 4) ? 'center' : 'start', bf: 50, af: 50 })}</w:tc>`;
        }).join('')}</w:tr>`;
      }).join('')}</w:tbl>${P('', { af: 80 })}`;
    }
    const body = [];
    function blk(el) {
      const tag = el.tagName, cl = el.className && el.className.baseVal === undefined ? String(el.className) : '';
      if (/^(SCRIPT|STYLE|BUTTON|SVG|CANVAS|IMG|HR)$/i.test(tag) && !/scc-rule/.test(cl)) return;
      if (/scc-rule/.test(cl)) { body.push(P('', { bd: 'C9A24A', af: 160 })); return; }
      if (/(^|\s)dsh(\s|$)/.test(cl)) {
        const tt = el.querySelector('.dsh-hd b'); if (tt) body.push(P(run(txt(tt), { b: 1, s: 34 }), { keep: 1, bf: 120, af: 60, bd: 'C9A24A' }));
        const tl = [...el.querySelectorAll('.dsh-tl')];
        if (tl.length) body.push(table([{ head: true, cells: tl.map(x => ({ t: txt(x.querySelector('span')), span: 1 })) }, { head: false, cells: tl.map(x => ({ t: txt(x.querySelector('b')), span: 1 })) }]));
        el.querySelectorAll('.dsh-pn').forEach(pn => {
          const pt = pn.querySelector('.dsh-pt'), rs = [];
          pn.querySelectorAll('.dsh-lg').forEach(r => rs.push([txt(r.querySelector('span')), txt(r.querySelector('b')) + ' (' + txt(r.querySelector('em')) + ')']));
          pn.querySelectorAll('.dsh-br').forEach(r => rs.push([txt(r.querySelector('.dsh-bl')), txt(r.querySelector('b'))]));
          pn.querySelectorAll('.dsh-cc').forEach(r => rs.push([txt(r.querySelector('span')), txt(r.querySelector('b')) || '0']));
          const rg = pn.querySelector('.dsh-rg .dsh-ct b'); if (rg) rs.push([txt(pn.querySelector('.dsh-rn b')), txt(rg)]);
          if (pt && rs.length) { body.push(P(run(txt(pt), { b: 1, s: 26 }), { keep: 1, bf: 100, af: 40 })); body.push(table([{ head: true, cells: [{ t: 'البيان', span: 1 }, { t: 'القيمة', span: 1 }] }, ...rs.map(r => ({ head: false, cells: r.map(t => ({ t, span: 1 })) }))])); }
        });
        const fl = [...el.querySelectorAll('.dsh-fd li')]; if (fl.length) { body.push(P(run('أبرز الملاحظات والتوصيات', { b: 1, s: 26 }), { keep: 1, bf: 100, af: 40 })); fl.forEach(li => body.push(P(run('• ' + txt(li)), { af: 60 }))); }
        return;
      }
      if (/scc-sys/.test(cl)) { body.push(P(run(txt(el), { s: 22, c: '666666', b: 1 }), { af: 80 })); return; }
      if (/scc-title/.test(cl)) { body.push(P(run(txt(el), { b: 1, s: 44 }), { j: 'center', af: 60, bf: 60 })); return; }
      if (/scc-meta/.test(cl)) { const t = [...el.children].map(txt).filter(Boolean).join('   |   ') || txt(el); if (t) body.push(P(t.split(/(RPT-\d+-\d+|\d{2}\/\d{2}\/\d{4})/).filter(Boolean).map(x => run(x, { s: 22, c: '555555', ltr: /^(RPT-|\d{2}\/)/.test(x) })).join(''), { j: 'center', af: 100 })); return; }
      if (/scc-sign/.test(cl)) {
        const cs = [...el.children].map(c => { const b = c.querySelector('b'); return { h: b ? txt(b) : '', t: txt(c).replace(b ? txt(b) : '', '').trim() }; }), w3 = Math.floor(CW / (cs.length || 1));
        body.push(P('', { af: 160 }) + `<w:tbl><w:tblPr><w:bidiVisual/><w:tblW w:w="${CW}" w:type="dxa"/><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(b => `<w:${b} w:val="single" w:sz="4" w:color="${GRID}"/>`).join('')}</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${cs.map(() => `<w:gridCol w:w="${w3}"/>`).join('')}</w:tblGrid><w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="1500"/></w:trPr>${cs.map(c => `<w:tc><w:tcPr><w:tcW w:w="${w3}" w:type="dxa"/></w:tcPr>${P(run(c.h, { b: 1, s: 26 }), { j: 'center', af: 60 })}${P(run(' '), { af: 500 })}${P(run(c.t, { s: 20, c: '666666' }), { j: 'center', af: 0 })}</w:tc>`).join('')}</w:tr></w:tbl>`);
        return;
      }
      if (/(^|\s)lt-date(\s|$)/.test(cl)) { body.push(P(run(txt(el), { s: 24 }), { j: 'start', af: 100 })); return; }
      if (/(^|\s)lt-to(\s|$)/.test(cl)) { const nm = el.querySelector('.lt-name'), rs = el.querySelector('.lt-resp'); body.push(P(run('السادة: ', { b: 1, s: 30 }) + run(nm ? txt(nm) : '', { b: 1, s: 30 }) + run('        ' + (rs ? txt(rs) : ''), { b: 1, s: 30 }), { bf: 60, af: 140 })); return; }
      if (/(^|\s)lt-c(\s|$)/.test(cl)) { body.push(P(run(txt(el), { b: 1, s: 30 }), { j: 'center', bf: 200, af: 200, keep: 1 })); return; }
      if (/(^|\s)lt-sign(\s|$)/.test(cl)) { const bs = [...el.querySelectorAll('b')]; bs.forEach((x, i) => body.push(P(run(txt(x), { b: 1, s: 30 }), { j: 'end', keep: i < bs.length - 1, af: i < bs.length - 1 ? 700 : 100, bf: i === 0 ? 300 : 0 }))); return; }
      if (/(^|\s)lt-p(\s|$)/.test(cl)) { body.push(P(run(txt(el), { b: /(^|\s)lt-b(\s|$)/.test(cl), s: 30 }), { j: 'both', af: 140 })); return; }
      if (/^H[1-6]$/.test(tag)) { const t = txt(el); if (t) body.push(P(run(t, { b: 1, s: tag === 'H1' ? 36 : tag === 'H2' ? 32 : 28 }), { keep: 1, bf: 160, af: 60 })); return; }
      if (tag === 'UL' || tag === 'OL') { [...el.children].forEach((li, i) => { const t = txt(li); if (t) body.push(P(run((tag === 'OL' ? (i + 1) + '. ' : '• ') + t), { af: 60 })); }); return; }
      const kids = [...el.children].filter(k => !/^(SCRIPT|STYLE|BUTTON)$/.test(k.tagName));
      if (/kpi|stat|card|tile|grid/.test(cl) && kids.length > 1 && kids.length <= 16 && kids.every(k => txt(k).length < 140)) {
        const per = Math.min(4, kids.length), rows = []; for (let i = 0; i < kids.length; i += per) rows.push(kids.slice(i, i + per));
        const cw = Math.floor(CW / per);
        body.push(`<w:tbl><w:tblPr><w:bidiVisual/><w:tblW w:w="${CW}" w:type="dxa"/><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(b => `<w:${b} w:val="single" w:sz="4" w:color="${GRID}"/>`).join('')}</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${Array(per).fill(`<w:gridCol w:w="${cw}"/>`).join('')}</w:tblGrid>${rows.map(r => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${Array.from({ length: per }, (_, i) => { const k = r[i]; const leaf = k ? [...k.querySelectorAll('*')].filter(x => !x.children.length && x.textContent.trim()) : []; const ls = leaf.length ? leaf.map(txt) : (k ? [txt(k)] : []); return `<w:tc><w:tcPr><w:tcW w:w="${cw}" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/></w:tcPr>${ls.length ? ls.map((t, j) => P(run(t, { b: j === ls.length - 1 || /^[\d.,٪%\s]+/.test(t) && t.length < 12, s: j === 0 ? 22 : 26 }), { j: 'center', bf: 40, af: 40 })).join('') : P(run(' '), { af: 0 })}</w:tc>`; }).join('')}</w:tr>`).join('')}</w:tbl>${P('', { af: 80 })}`);
        return;
      }
      if (kids.some(k => /^(DIV|P|TABLE|H[1-6]|UL|OL|SECTION|ARTICLE|FIGURE|HEADER|MAIN)$/.test(k.tagName))) { kids.forEach(blk); return; }
      const t = txt(el); if (t) body.push(P(run(t), { j: 'both' }));
    }
    items.forEach(it => it.rows ? it.rows.length && body.push(table(it.rows)) : blk(it.el));
    // الترويسة والتذييل (ورق الشركة) كصور
    const getPng = async u => new Uint8Array(await (await fetch(u)).arrayBuffer());
    let hp = null, fp = null; try { [hp, fp] = await Promise.all([getPng(HDR), getPng(FTR)]); } catch (_) {}
    const mm = 36000, HH = land ? 21 : 24, FH = land ? 20 : 27, Wmm = land ? 297 : 210;
    const fit = (ar, Wm, Hm) => { let w = Wm, h = Wm / ar; if (h > Hm) { h = Hm; w = Hm * ar; } return [Math.round(w * mm), Math.round(h * mm)]; };
    const pic = (rid, cx, cy, i) => `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${i}" name="img${i}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${i}" name="img${i}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
    const [hx, hy] = fit(4840 / 556, Wmm, HH), [fx, fy] = fit(4840 / 636, Wmm, FH);
    const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"', XH = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', RT = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
    const rel = l => XH + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${l.map(([i, t, g]) => `<Relationship Id="${i}" Type="${RT + t}" Target="${g}"/>`).join('')}</Relationships>`;
    const ind = `<w:ind w:left="${-MG}" w:right="${-MG}"/>`;
    const hdr = XH + `<w:hdr ${NS}><w:p><w:pPr><w:bidi/><w:spacing w:before="0" w:after="0"/>${ind}<w:jc w:val="center"/></w:pPr>${hp ? pic('rIdI', hx, hy, 901) : ''}</w:p></w:hdr>`;
    const ftr = XH + `<w:ftr ${NS}><w:p><w:pPr><w:bidi/><w:spacing w:before="0" w:after="40"/><w:jc w:val="center"/></w:pPr>${run(title + '  |  ', { s: 16, c: '666666' })}${run(ref, { s: 16, c: '666666', ltr: 1 })}${run('  |  صفحة ', { s: 16, c: '666666' })}<w:fldSimple w:instr="PAGE"><w:r><w:rPr><w:sz w:val="16"/></w:rPr><w:t>1</w:t></w:r></w:fldSimple>${run(' من ', { s: 16, c: '666666' })}<w:fldSimple w:instr="NUMPAGES"><w:r><w:rPr><w:sz w:val="16"/></w:rPr><w:t>1</w:t></w:r></w:fldSimple></w:p><w:p><w:pPr><w:bidi/><w:spacing w:before="0" w:after="0"/>${ind}<w:jc w:val="center"/></w:pPr>${fp ? pic('rIdI', fx, fy, 902) : ''}</w:p></w:ftr>`;
    const TW = Math.round(HH * 56.7) + 300, BW = Math.round(FH * 56.7) + 420;
    const sect = `<w:sectPr><w:headerReference w:type="default" r:id="rIdH"/><w:footerReference w:type="default" r:id="rIdF"/><w:pgSz w:w="${PW}" w:h="${land ? 11906 : 16838}"${land ? ' w:orient="landscape"' : ''}/><w:pgMar w:top="${TW}" w:right="${MG}" w:bottom="${BW}" w:left="${MG}" w:header="0" w:footer="0" w:gutter="0"/><w:bidi/></w:sectPr>`;
    const doc = XH + `<w:document ${NS}><w:body>${body.join('')}${sect}</w:body></w:document>`;
    const files = [
      ['[Content_Types].xml', XH + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>'],
      ['_rels/.rels', rel([['rId1', 'officeDocument', 'word/document.xml']])],
      ['word/document.xml', doc], ['word/header1.xml', hdr], ['word/footer1.xml', ftr],
      ['word/_rels/document.xml.rels', rel([['rIdH', 'header', 'header1.xml'], ['rIdF', 'footer', 'footer1.xml']])],
      ['word/_rels/header1.xml.rels', rel(hp ? [['rIdI', 'image', 'media/h.png']] : [])], ['word/_rels/footer1.xml.rels', rel(fp ? [['rIdI', 'image', 'media/f.png']] : [])]
    ];
    if (hp) files.push(['word/media/h.png', hp]); if (fp) files.push(['word/media/f.png', fp]);
    const blob = zipFiles(files, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    const a = d.createElement('a'); a.href = URL.createObjectURL(blob); a.download = (title.replace(/[^\p{L}\p{N} ._-]/gu, ' ').replace(/\s+/g, ' ').trim() || 'تقرير') + '.docx';
    d.body.appendChild(a); a.click(); setTimeout(() => { a.remove(); URL.revokeObjectURL(a.href); }, 4000);
  }

  function esc(x) { return String(x ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  /* ---------- فتح نافذة التقرير ---------- */
  function shell(w, land, title) {
    const d = w.document;
    d.open();
    d.write(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>${FONTCSS}</style><style id="scc-print-css">${css(land)}</style></head><body><div id="scc-bar"><b>${esc(title)}</b><div class="acts"><button id="scc-print" type="button">طباعة / حفظ PDF</button><button class="wd" id="scc-word" type="button">تصدير Word</button><button class="sec" id="scc-close" type="button">إغلاق</button></div></div><div id="scc-pages"></div></body></html>`);
    d.close();
    d.getElementById('scc-print').onclick = async () => {
      await Promise.all([...d.images].map(i => i.decode ? i.decode().catch(() => {}) : 0));
      w.focus(); w.print();
    };
    d.getElementById('scc-close').onclick = () => w.close();
    d.getElementById('scc-word').onclick = async e => { const b = e.currentTarget, t = b.textContent; b.disabled = true; b.textContent = 'جارٍ الإعداد…'; try { await wordExport(w); } catch (x) { console.error('SCCWord', x); w.alert('تعذر إعداد ملف Word'); } b.disabled = false; b.textContent = t; };
  }
  function ready(w, fn) {
    const d = w.document;
    const imgs = () => [...d.images];
    Promise.all(imgs().map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))).then(() => setTimeout(fn, 30));
  }

  function openReport(opt) {
    const w = window.__sccOpen('', '_blank');
    if (!w) { alert('يرجى السماح بالنوافذ المنبثقة لعرض التقرير'); return null; }
    w.__sccFormal = true;
    render(w, opt);
    return w;
  }
  function render(w, opt) {
    const land = opt.orientation ? opt.orientation === 'landscape' : false;
    const html = opt.node ? opt.node.outerHTML : (opt.html || '');
    // قرار الاتجاه التلقائي: جداول عريضة => أفقي
    let landscape = land;
    if (!opt.orientation) {
      const t = document.createElement('div'); t.innerHTML = html;
      const wide = [...t.querySelectorAll('table')].reduce((m, x) => Math.max(m, x.rows[0] ? x.rows[0].cells.length : 0), 0);
      landscape = wide >= 8;
    }
    w.__sccLand = landscape;
    shell(w, landscape, opt.title || 'تقرير');
    if (opt.styles) { const st = w.document.createElement('style'); st.id = 'scc-page-styles'; st.textContent = opt.styles; w.document.head.insertBefore(st, w.document.getElementById('scc-print-css')); }
    // انتظر الصور ثم قسّم
    const run = () => { try { build(w.document, { ...opt, html, landscape }); } catch (e) { console.error('SCCPrint', e); w.document.getElementById('scc-pages').innerHTML = '<p style="padding:30px;text-align:center">تعذر إعداد التقرير. أعد المحاولة.</p>'; } };
    const fl = w.document.fonts; (fl && fl.load ? Promise.race([Promise.all([fl.load('400 14px Cairo', 'abc ابجد'), fl.load('700 14px Cairo', 'abc ابجد'), fl.load('600 14px Cairo', 'abc ابجد')]), new Promise(r => setTimeout(r, 1800))]) : Promise.resolve()).catch(() => {}).then(() => setTimeout(run, 20));
  }

  /* ---------- تحويل النوافذ القديمة تلقائيًا ---------- */
  function isReportDoc(d) {
    const b = d.body; if (!b) return false;
    if (b.querySelector('iframe,embed,object') && b.textContent.trim().length < 40) return false;       // عارض مرفقات
    if (b.querySelector('#scc-pages')) return false;
    if (b.querySelector('#title,#search,#field,#columns')) return false;                                  // نافذة إعداد التقرير التفاعلية
    return b.textContent.trim().length > 10 || !!b.querySelector('table,svg,img');
  }
  function formalize(w) {
    if (!w || w.closed || w.__sccFormal) return;
    let d; try { d = w.document; } catch (_) { return; }
    if (!isReportDoc(d)) return;
    w.__sccFormal = true;
    const styleText = [...d.querySelectorAll('style')].map(s => s.textContent).join('\n');
    const landscape = /size\s*:\s*A4\s+landscape|size\s*:\s*landscape/i.test(styleText);
    // المحتوى: الجذر الأنسب
    const root = d.querySelector('main.ex38-sheet,main,.ex38-sheet,.sheet,.report,#report,article') || d.body;
    const cls = (root.className && root !== d.body) ? String(root.className).replace(/\bex38-sheet\b/, 'ex38-sheet') : '';
    const clone = root.cloneNode(true);
    const headStyles = [...d.querySelectorAll('style:not(#page)')].map(s => s.textContent)
      .map(t => t.replace(/@page\s*\{(?:[^{}]|\{[^{}]*\})*\}/g, '').replace(/@media\s+print\s*\{(?:[^{}]|\{[^{}]*\})*\}/g, ''));
    const title = d.title || '';
    // إعادة كتابة المستند بالقالب الرسمي مع الإبقاء على أنماط المحتوى (جداول، بطاقات…)
    const html = clone.innerHTML;
    shell(w, landscape, title);
    const st = w.document.createElement('style'); st.id = 'scc-orig-styles';
    // أنماط المحتوى الأصلية فقط ما كان داخل .ex38-sheet أو جداول أو بطاقات، وتجنّب قواعد body/header/footer/@page
    st.textContent = headStyles.join('\n').replace(/(^|\})\s*(html|body|header|footer|\*)\s*(,[^{]*)?\{[^}]*\}/g, '$1');
    w.document.head.insertBefore(st, w.document.getElementById('scc-print-css'));
    setTimeout(() => { try { build(w.document, { title, html, landscape, cls }); w.__sccAfter && w.__sccAfter(); } catch (e) { console.error('SCCPrint', e); } }, 20);
  }

  /* ---------- أنماط محتوى الصفحة الحالية (للطباعة من داخل النظام) ---------- */
  function harvestStyles(node) {
    const classes = new Set(); const tags = new Set();
    [node, ...node.querySelectorAll('*')].forEach(e => { e.classList && e.classList.forEach(c => classes.add(c)); });
    let out = '';
    const test = sel => { for (const m of sel.matchAll(/\.([\w-]+)/g)) if (classes.has(m[1])) return true; return false; };
    const bad = /(^|[\s,>+~])(html|body|\*|:root|\.sidebar|\.topbar|\.modal|\.overlay|\.nav-item|header|footer)(?![\w-])/;
    const walk = rules => {
      for (const r of rules) {
        try {
          if (r.type === 1) { const sel = r.selectorText; if (!sel) continue; const keep = sel.split(',').filter(x => test(x) && !bad.test(x)); if (keep.length) out += keep.join(',') + '{' + r.style.cssText + '}\n'; }
          else if (r.type === 4 && !/print|max-width|min-width/.test(r.conditionText || r.media.mediaText)) walk(r.cssRules);
        } catch (_) {}
      }
    };
    for (const sh of document.styleSheets) { try { walk(sh.cssRules); } catch (_) {} }
    return out;
  }
  function systemName() {
    const e = document.querySelector('.sidebar .brand h1,.sidebar .brand h2,.sidebar .brand-text h1,.topbar .brand h1,.sidebar .brand b');
    return e ? e.textContent.trim() : '';
  }

  /* ---------- window.print() من داخل الصفحة: يحوّل التقرير الظاهر إلى النموذج الرسمي ---------- */
  const origPrint = window.print.bind(window);
  window.__sccRawPrint = origPrint;
  const visible = e => e && e.getClientRects().length > 0;
  window.print = function () {
    try {
      if (document.body.classList.contains('printing-letter') || document.querySelector('#modalLetter.show,#modalLetter[open]')) return origPrint();
      const sheet = document.getElementById('scc-print-sheet');
      const el = sheet ? (sheet.querySelector('.report-doc,.lease-paper') || sheet) :
        [...document.querySelectorAll('.report-doc,.lease-paper,#govDoc')].find(visible);
      if (el) {
        const po = { title: el.dataset && el.dataset.rpTitle || '', system: systemName(), node: el, styles: harvestStyles(el) };
        if (el.dataset && el.dataset.rpOrient) po.orientation = el.dataset.rpOrient;
        if (el.dataset && el.dataset.rpLetter) { po.letter = true; po.noSign = true; po.html = el.innerHTML; delete po.node; }
        const w = openReport(po);
        if (w) return;
      }
    } catch (e) { console.error('SCCPrint', e); }
    return origPrint();
  };

  /* ---------- اعتراض window.open ---------- */
  const origOpen = window.open.bind(window);
  window.__sccOpen = origOpen;
  window.open = function (url, target, feat) {
    const w = origOpen.apply(window, arguments);
    try {
      if (w && (url === '' || url == null || url === 'about:blank') && !/noopener/.test(feat || '')) hook(w);
    } catch (_) {}
    return w;
  };
  function hook(w) {
    const d = w.document; let t = 0, writes = 0;
    const kick = () => { clearTimeout(t); t = setTimeout(() => { if (writes) formalize(w); }, 160); };
    const rp = w.print.bind(w); let wantPrint = false;
    w.print = function () { if (w.__sccFormal) return rp(); wantPrint = true; };
    w.__sccAfter = () => { if (wantPrint) { wantPrint = false; setTimeout(() => { try { rp(); } catch (_) {} }, 500); } };
    const ow = d.write.bind(d), oc = d.close.bind(d);
    d.write = function () { writes++; const r = ow.apply(d, arguments); kick(); return r; };
    d.writeln = d.write;
    d.close = function () { const r = oc(); kick(); return r; };
  }

  window.SCCPrint = { open: openReport, formalize, cleanText, dates };
})();

/* إتاحة (v29.6.1): يضيف أسماء وصفية فقط للعناصر التي تفتقدها — لا يغيّر مظهرًا ولا بيانات ولا سلوكًا */
(function () {
  'use strict';
  var Q = 'button,a[href],[role=button],img,input:not([type=hidden]),select,textarea';
  function txt(e) { return ((e && e.textContent) || '').replace(/\s+/g, ' ').trim(); }
  function fix(e) {
    var tg = e.tagName;
    if (tg === 'IMG') { if (e.getAttribute('alt') === null) e.setAttribute('alt', (e.getAttribute('title') || e.getAttribute('aria-label') || '').trim()); return; }
    if (e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.getAttribute('title')) return;
    if (/^(BUTTON|A)$/.test(tg) || e.getAttribute('role') === 'button') {
      if (txt(e)) return;
      if (e.hasAttribute('data-slide')) e.setAttribute('aria-label', 'الشريحة ' + (Number(e.getAttribute('data-slide')) + 1));
      else if (e.id === 'v4EyeSwitch') e.setAttribute('aria-label', 'حماية العين');
      return;
    }
    if (e.id && document.querySelector('label[for="' + e.id.replace(/"/g, '') + '"]')) return;
    if (e.closest('label') || e.getAttribute('placeholder')) return;
    if (e.type === 'file') { e.setAttribute('aria-label', 'اختيار ملف'); return; }
    var c = e.parentElement, lb = null;
    for (var i = 0; i < 2 && c && !lb; i++, c = c.parentElement) {
      var ls = c.querySelectorAll(':scope > label'), cs = c.querySelectorAll(':scope > input:not([type=hidden]),:scope > select,:scope > textarea');
      if (ls.length === 1 && cs.length === 1) lb = ls[0];
    }
    if (lb && txt(lb)) e.setAttribute('aria-label', txt(lb));
  }
  function run() { try { var n = document.querySelectorAll(Q); for (var i = 0; i < n.length; i++) fix(n[i]); } catch (_) {} }
  var t = null;
  function later() { clearTimeout(t); t = setTimeout(run, 900); }
  function start() {
    run(); setTimeout(run, 1800); setTimeout(run, 5000);
    try { new MutationObserver(function (m) { for (var i = 0; i < m.length; i++) if (m[i].addedNodes && m[i].addedNodes.length) { later(); return; } }).observe(document.body, { childList: true, subtree: true }); } catch (_) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
