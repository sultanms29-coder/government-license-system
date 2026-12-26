/* منصة العلاقات العامة والحكومية — توحيد الشريط الجانبي والأيقونات (v32)
 * الأساسي يبقى ظاهرًا، وكل ما هو إضافي/إداري يُجمع في مجموعة واحدة موحّدة "الإعدادات والإدارة"
 * في كل الأنظمة بنفس الترتيب والمسميات والأيقونات. لا يُنسخ أي زر: تُنقل العناصر نفسها فتبقى وظائفها كما هي.
 */
(() => {
  'use strict';
  if (window.__sccShell) return; window.__sccShell = true;
  const S = (d, extra = '') => `<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"${extra}><path d="${d}"/></svg>`;
  const ICON = {
    dashboard: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    projects: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
    tasks: 'M9 6h11 M9 12h11 M9 18h11 M4 6l1 1 2-2 M4 12l1 1 2-2 M4 18l1 1 2-2',
    employees: 'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M17 4a4 4 0 0 1 0 8 M20 21v-2a4 4 0 0 0-3-4',
    report: 'M4 20V4 M4 20h16 M8 16v-5 M13 16V7 M18 16V4',
    users: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M9.5 12l2 2 3.5-4',
    activity: 'M3 12h4l3-8 4 16 3-8h4',
    check: 'M9 11l3 3 8-8 M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9',
    bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4',
    gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
    sync: 'M20 7v5h-5 M4 17v-5h5 M5.6 9A8 8 0 0 1 19 7l1 1 M18.4 15A8 8 0 0 1 5 17l-1-1',
    cloud: 'M7 18a4 4 0 0 1-.5-7.97A6 6 0 0 1 18 9.5a4.5 4.5 0 0 1-.5 8.5z',
    down: 'M12 4v11 M7 11l5 5 5-5 M5 20h14',
    up: 'M12 20V9 M7 13l5-5 5 5 M5 4h14',
    undo: 'M4 9h11a5 5 0 0 1 0 10H8 M8 5L4 9l4 4',
    import: 'M12 3v12 M7 10l5 5 5-5 M4 20h16',
    more: 'M4 6h16 M4 12h16 M4 18h16',
    chev: 'm6 9 6 6 6-6',
    municipal: 'M3 21h18 M5 21V9l7-5 7 5v12 M9 21v-6h6v6 M9 11h.01 M15 11h.01',
    sports: 'M8 21h8 M12 17v4 M7 4h10v5a5 5 0 0 1-10 0z M17 5h3v2a3 3 0 0 1-3 3 M7 5H4v2a3 3 0 0 0 3 3',
    vending: 'M5 3h14v18H5z M9 7h6 M9 11h2 M13 11h2 M9 15h2 M13 15h2 M10 21h4',
    compliance: 'M9 11l3 3 8-8 M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9',
    trademarks: 'M20 12l-8 8-9-9V3h8z M7.5 7.5h.01',
    commercial: 'M3 8h18v12H3z M8 8V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v3 M3 13h18',
    branches: 'M5 3h14v18H5z M9 7h1 M14 7h1 M9 11h1 M14 11h1 M10 21v-5h4v5',
    pending: 'M12 8v4l3 2 M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18z',
    clock: 'M12 8v4l3 2 M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18z'
  };
  // أولوية الترتيب والمسمّى الموحّد للعناصر الإضافية
  const EXTRAS = [
    ['users', '[data-view="users"],#usersManageBtn', 'المستخدمون والصلاحيات', 'users'],
    ['activity', '[data-view="activity"]', 'سجل النشاط والتدقيق', 'activity'],
    ['integrity', '#integrityCheckBtn', 'فحص التكرارات والتعارضات', 'check'],
    ['reminders', '#reminderSettingsBtn', 'إعدادات التنبيهات', 'bell'],
    ['settings', '[data-view="settings"],[data-page="settings"]', 'الإعدادات العامة', 'gear'],
    ['syncnow', '#employeeSyncBtn', 'تحديث المزامنة', 'sync'],
    ['sync', '#syncSettingsBtn', 'إعدادات المزامنة', 'cloud'],
    ['export', '#exportBtn', 'تصدير نسخة احتياطية', 'down'],
    ['import', '#importBtn', 'استيراد نسخة احتياطية', 'up'],
    ['smartimport', '[data-view="import"]', 'الاستيراد الذكي', 'import'],
    ['reset', '#resetBtn', 'استعادة البيانات الأصلية', 'undo']
  ];
  const FORCE = { municipal: 1, sports: 1, vending: 1, compliance: 1, trademarks: 1, commercial: 1 };
  const CORE_ICON_BY_VIEW = { municipal: 'municipal', sports: 'sports', vending: 'vending', compliance: 'compliance', trademarks: 'trademarks', commercial: 'commercial', dashboard: 'dashboard', dash: 'dashboard', projects: 'projects', tasks: 'tasks', employees: 'employees', report: 'report', reports: 'report', pending: 'pending', expiring: 'clock' };

  function setLabel(btn, text) {
    const nodes = [...btn.childNodes].filter(n => n.nodeType === 3 && n.nodeValue.trim());
    if (nodes.length === 1 && nodes[0].nodeValue.trim() === text) return;
    if (nodes.length) { nodes[0].nodeValue = ' ' + text + ' '; nodes.slice(1).forEach(n => n.remove()); }

  }
  function setIcon(btn, key) {
    if (!ICON[key]) return;
    let ic = btn.querySelector(':scope > .ic');
    if (!ic) { btn.querySelectorAll(':scope > svg').forEach(v => v.remove()); ic = document.createElement('span'); ic.className = 'ic'; btn.insertBefore(ic, btn.firstChild); }
    if (ic.dataset.k === key) return;
    ic.dataset.k = key; ic.innerHTML = S(ICON[key]);
  }

  const css = `
.sidebar .ic{width:22px;height:22px;display:inline-flex!important;align-items:center;justify-content:center;flex:none;font-size:0}
.sidebar .ic svg{width:19px;height:19px;stroke-width:1.7}
.sidebar .nav-item>svg,.sidebar nav button>svg{width:19px;height:19px;flex:none;stroke-width:1.7}
.scc-more-toggle{width:100%;display:flex!important;align-items:center;gap:9px;margin-top:10px!important;border-top:1px solid rgba(184,153,80,.28)!important;border-radius:9px!important;padding-top:12px!important;font-weight:700!important}
.scc-more-toggle .chev{margin-inline-start:auto;display:inline-flex;transition:transform .18s}
.scc-more-toggle .chev svg{width:16px;height:16px}
.scc-more-toggle[aria-expanded=true] .chev{transform:rotate(180deg)}
.scc-more-list{display:none;margin:2px 14px 6px 0;padding-inline-start:8px;border-inline-start:2px solid rgba(184,153,80,.35)}
.scc-more-list.open{display:block}
.scc-more-list .nav-item,.scc-more-list button{font-size:.92em}
.scc-more-list [data-scc-extra="reset"]{color:#c0524a!important}
.sidebar .scc40-toggle,.sidebar details.simple-more>summary{display:none!important}
@media print{.scc-more-toggle,.scc-more-list{display:none!important}}
`;
  const st = document.createElement('style'); st.id = 'scc-shell-css'; st.textContent = css; document.head.appendChild(st);

  let busy = false, timer = 0, obs = null; const OBS = { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'] };
  function visible(el) { return el && !el.hidden && getComputedStyle(el).display !== 'none'; }

  function apply() {
    if (busy) return; busy = true;
    if (obs) obs.disconnect();
    try {
      const side = document.querySelector('aside.sidebar'); if (!side) return;
      const host = side.querySelector(':scope > .nav,:scope > nav') || side;
      // 1) فكّ مجموعات الطيّ القديمة وإظهار ما بداخلها
      side.querySelectorAll('details.simple-more').forEach(d => { [...d.children].forEach(c => { if (c.tagName !== 'SUMMARY') d.before(c); }); d.remove(); });
      side.querySelectorAll('.scc40-toggle').forEach(t => t.remove());
      side.querySelectorAll('.scc40-folded').forEach(n => n.classList.remove('scc40-folded'));
      // 2) أيقونات الأساسي: استبدل الرموز النصية فقط، وأبقِ الأيقونات الموجودة
      host.querySelectorAll('button[data-view],button[data-page]').forEach(b => {
        if (b.closest('.scc-more-list')) return;
        const key = CORE_ICON_BY_VIEW[b.dataset.view || b.dataset.page];
        const ic = b.querySelector(':scope > .ic');
        if (key && FORCE[b.dataset.view]) setIcon(b, key);
        else if (key && ic && !ic.querySelector('svg,img')) setIcon(b, key);
        else if (key && !b.querySelector('svg')) setIcon(b, key);
      });
      // 3) جمع الإضافي في مجموعة واحدة
      const found = [];
      EXTRAS.forEach(([k, sel, label, icon]) => {
        side.querySelectorAll(sel).forEach(b => { if (b.tagName === 'BUTTON' || b.tagName === 'A') found.push([k, b, label, icon]); });
      });
      // لا تُنشئ مجموعة لعنصر واحد فقط (مثل نظام الأعمال اليومية)
      let toggle = side.querySelector('.scc-more-toggle'), list = side.querySelector('.scc-more-list');
      if (found.length < 2 && !list) {
        found.forEach(([k, b, label, icon]) => { setIcon(b, icon); b.dataset.sccExtra = k; });
        return;
      }
      if (!toggle) {
        toggle = document.createElement('button'); toggle.type = 'button'; toggle.className = 'nav-item scc-more-toggle'; toggle.setAttribute('aria-expanded', 'false');
        toggle.innerHTML = `<span class="ic">${S(ICON.gear)}</span><span>الإعدادات والإدارة</span><span class="chev">${S(ICON.chev)}</span>`;
        list = document.createElement('div'); list.className = 'scc-more-list';
        const anchor = side.querySelector(':scope > .sync-status,:scope > .sidebar-foot,:scope > .side-foot,:scope > input[type=file]');
        anchor ? (anchor.before(toggle), anchor.before(list)) : (host.appendChild(toggle), host.appendChild(list));
        toggle.addEventListener('click', () => { const o = toggle.getAttribute('aria-expanded') !== 'true'; toggle.setAttribute('aria-expanded', String(o)); list.classList.toggle('open', o); try { sessionStorage.setItem('scc-more-open', o ? '1' : '0'); } catch (_) {} });
        try { if (sessionStorage.getItem('scc-more-open') === '1') { toggle.setAttribute('aria-expanded', 'true'); list.classList.add('open'); } } catch (_) {}
      }
      found.sort((a, b) => EXTRAS.findIndex(e => e[0] === a[0]) - EXTRAS.findIndex(e => e[0] === b[0]));
      found.forEach(([k, b, label, icon]) => {
        setLabel(b, label); setIcon(b, icon); if (b.dataset.sccExtra !== k) b.dataset.sccExtra = k; if (!b.classList.contains('nav-item')) b.classList.add('nav-item');
        const idx = found.findIndex(f => f[1] === b);
        if (b.parentElement !== list || list.children[idx] !== b) list.insertBefore(b, list.children[idx] || null);
      });
      // 4) نظّف الفواصل الزائدة
      side.querySelectorAll(':scope > .sadu-divider,:scope > nav > .sadu-divider,:scope > .nav > .sadu-divider').forEach(d => { if (!d.nextElementSibling || d.nextElementSibling === toggle) d.remove(); });
      // 5) افتح المجموعة إن كانت الصفحة النشطة بداخلها
      if (list.querySelector('.active')) { toggle.setAttribute('aria-expanded', 'true'); list.classList.add('open'); }
      // 6) أخفِ المجموعة كلها إن لم يكن فيها عنصر ظاهر لهذا المستخدم
      const any = [...list.children].some(visible);
      const want = any ? '' : 'none'; if (toggle.style.display !== want) toggle.style.display = want; if (!any) list.classList.remove('open');
    } finally { busy = false; if (obs) { const sd = document.querySelector('aside.sidebar'); if (sd) obs.observe(sd, OBS); } }
  }

  /* ───────── مؤشر الاتصال والتحديث الموحّد ───────── */
  const CI = {
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18a4 4 0 0 1-.5-7.97A6 6 0 0 1 18 9.5a4.5 4.5 0 0 1-.5 8.5z"/><path d="m9 13 2 2 4-4"/></svg>',
    sync: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="spin"><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.6 9A8 8 0 0 1 19 7l1 1M18.4 15A8 8 0 0 1 5 17l-1-1"/></svg>',
    off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18a4 4 0 0 1-.5-7.97A6 6 0 0 1 9 5.3M18 9.5a4.5 4.5 0 0 1 .5 8.5H8"/><path d="M3 3l18 18"/></svg>',
    local: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="11" rx="2"/><path d="M8 20h8M12 16v4"/></svg>'
  };
  const connCss = `
.scc-conn{display:flex;align-items:center;gap:10px;width:calc(100% - 4px);margin:10px 2px 6px;padding:9px 11px;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:inherit;font:inherit;text-align:right;cursor:pointer;position:relative;overflow:hidden}
.scc-conn .ci{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;flex:none;background:rgba(255,255,255,.08);position:relative}
.scc-conn .ci svg{width:17px;height:17px}
.scc-conn .ct{display:flex;flex-direction:column;min-width:0;line-height:1.35}
.scc-conn .ct b{font-size:12.5px;font-weight:800}
.scc-conn .ct small{font-size:10.5px;opacity:.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.scc-conn.is-ok{border-color:rgba(46,196,127,.38)}.scc-conn.is-ok .ci{background:rgba(46,196,127,.16);color:#2ec47f}
.scc-conn.is-ok .ci::after{content:'';position:absolute;inset:-3px;border-radius:50%;border:2px solid rgba(46,196,127,.45);animation:sccPulse 2.4s ease-out infinite}
.scc-conn.is-sync{border-color:rgba(214,164,52,.45)}.scc-conn.is-sync .ci{background:rgba(214,164,52,.16);color:#d6a434}
.scc-conn.is-off{border-color:rgba(224,82,82,.4)}.scc-conn.is-off .ci{background:rgba(224,82,82,.14);color:#e05252}
.scc-conn.is-local{border-color:rgba(120,150,190,.4)}.scc-conn.is-local .ci{background:rgba(120,150,190,.15);color:#8fb0d8}
.scc-conn .spin{animation:sccSpin 1.1s linear infinite}
@keyframes sccSpin{to{transform:rotate(360deg)}}@keyframes sccPulse{0%{transform:scale(.8);opacity:.9}100%{transform:scale(1.35);opacity:0}}
.sidebar #syncStatusBox,.sidebar .utility-sync-footer{display:none!important}
@media print{.scc-conn{display:none!important}}
@media (prefers-reduced-motion:reduce){.scc-conn .spin,.scc-conn.is-ok .ci::after{animation:none}}
`;
  const cst = document.createElement('style'); cst.id = 'scc-conn-css'; cst.textContent = connCss; document.head.appendChild(cst);
  let chip = null, lastKey = '', lastAt = Date.now();
  const hhmm = t => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Riyadh', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(t);
  function readConn() {
    if (!navigator.onLine) return ['off', 'غير متصل بالإنترنت', 'يعمل محليًا حتى عودة الاتصال'];
    const box = document.getElementById('syncStatusBox'), u = document.getElementById('sync');
    let cls = '', txt = '';
    if (box) { cls = (box.className || '').replace('sync-status', '').trim(); txt = (document.getElementById('syncStatusText') || box).textContent.trim(); }
    else if (u) { cls = u.dataset.state || ''; txt = u.textContent.trim(); }
    else return ['ok', 'متصل', ''];
    if (/تعذر|فشل|خطأ|غير مهيأ|تعارض|غير متصل/.test(txt) || /\berr|error/.test(cls)) return ['off', 'تعذّر الاتصال', txt];
    if (/syncing/.test(cls) || /جارٍ|جاري|رفع|تحميل/.test(txt)) return ['sync', 'جارٍ التحديث', txt];
    if (/warning/.test(cls)) return ['off', 'تنبيه في المزامنة', txt];
    if (/\boff\b/.test(cls) || /محلي|غير مفعّل|فعّل/.test(txt)) return ['local', 'وضع محلي', 'المزامنة غير مفعّلة'];
    return ['ok', 'متصل', txt];
  }
  function paintConn() {
    const side = document.querySelector('aside.sidebar'); if (!side) return;
    const [k, label, detail] = readConn();
    const key = k + '|' + label;
    if (key !== lastKey) { lastKey = key; lastAt = Date.now(); }
    if (!chip || !side.contains(chip)) {
      chip = document.createElement('button'); chip.type = 'button'; chip.id = 'sccConn'; chip.className = 'scc-conn'; chip.setAttribute('role', 'status'); chip.setAttribute('aria-live', 'polite');
      const anchor = side.querySelector(':scope > .sidebar-foot,:scope > .side-foot');
      anchor ? anchor.before(chip) : side.appendChild(chip);
      chip.addEventListener('click', () => {
        const btn = document.getElementById('syncNowBtn') || document.getElementById('utilitiesSyncNow') || document.getElementById('employeeSyncBtn');
        if (lastKey.startsWith('local') || !btn) { const st = document.getElementById('syncSettingsBtn'); if (st && lastKey.startsWith('local')) { st.click(); return; } }
        if (btn) btn.click();
      });
    }
    const cls = 'scc-conn is-' + k, sub = k === 'ok' ? 'آخر تحديث ' + hhmm(lastAt) : k === 'sync' ? 'يرجى الانتظار…' : detail;
    const html = `<span class="ci">${CI[k]}</span><span class="ct"><b>${label}</b><small>${sub || ''}</small></span>`;
    if (chip.className !== cls) chip.className = cls;
    if (chip.dataset.h !== html) { chip.dataset.h = html; chip.innerHTML = html; }
    chip.title = detail || label;
  }
  setInterval(paintConn, 1500); window.addEventListener('online', paintConn); window.addEventListener('offline', paintConn);
  setTimeout(paintConn, 700);
  const later = () => { clearTimeout(timer); timer = setTimeout(apply, 120); };
  function boot() {
    apply();
    const side = document.querySelector('aside.sidebar'); if (!side) return;
    obs = new MutationObserver(later); obs.observe(side, OBS);
    [500, 1500, 3500].forEach(t => setTimeout(apply, t));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 50)); else setTimeout(boot, 50);
  window.addEventListener('load', () => setTimeout(apply, 300));
})();

