/* تكبير ذكي على شاشات الكمبيوتر: الأنظمة الفرعية تتناسب مع عرض الشاشة تلقائيًا (الجوال والتابلت بلا تغيير) */
(() => {
  if (!/\/apps\//.test(location.pathname)) return;
  const root = document.documentElement;
  if (root.hasAttribute('data-no-scale')) return;
  const calc = () => {
    let pref = 'auto';
    try { pref = localStorage.getItem('scc_desktop_scale') || 'auto'; } catch (e) {}
    const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
    const w = Math.max(screen.width || 0, 0) && Math.min(window.outerWidth || innerWidth, screen.width || innerWidth) || innerWidth;
    let z = 1;
    if (pref !== 'off' && fine && w >= 1200) z = Math.min(1.3, Math.max(1, w / 1300));
    if (pref !== 'off' && pref !== 'auto' && !isNaN(parseFloat(pref))) z = Math.min(1.8, Math.max(.8, parseFloat(pref)));
    z = Math.round(z * 100) / 100;
    if (z === 1) root.style.removeProperty('zoom'); else root.style.zoom = z;
    root.setAttribute('data-scc-scale', String(z));
  };
  calc();
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(calc, 150); });
})();
/* زر العودة للرئيسية الموحّد — نفس الشكل ونفس المكان في كل الأنظمة */
(() => {
  if (!/\/apps\//.test(location.pathname)) return;
  const HOME = new URL('../../index.html', location.href).pathname.replace(/\/apps\/[^/]+\/\.\.\/\.\./, '');
  const css = `
  .scc-home-fab{position:fixed;z-index:1900;top:calc(env(safe-area-inset-top,0px) + 12px);left:calc(env(safe-area-inset-left,0px) + 14px);width:46px;height:46px;border-radius:15px;display:grid;place-items:center;text-decoration:none;color:#2a1d00;
    background:linear-gradient(145deg,#fff1b8 0%,#f0c94a 38%,#c9951f 100%);box-shadow:0 0 0 1px rgba(255,236,170,.65) inset,0 -2px 5px rgba(120,80,0,.28) inset,0 8px 20px rgba(160,115,10,.38),0 2px 5px rgba(0,0,0,.25);transition:transform .22s cubic-bezier(.2,.8,.2,1),box-shadow .22s;-webkit-tap-highlight-color:transparent}
  .scc-home-fab::before{content:'';position:absolute;inset:-4px;border-radius:19px;border:1.5px solid rgba(214,164,52,.45);opacity:.0;transition:opacity .22s,inset .22s}
  .scc-home-fab:hover,.scc-home-fab:focus-visible{transform:translateY(-2px) scale(1.04);box-shadow:0 0 0 1px rgba(255,236,170,.8) inset,0 -2px 5px rgba(120,80,0,.28) inset,0 12px 26px rgba(160,115,10,.5),0 2px 5px rgba(0,0,0,.25);outline:none}
  .scc-home-fab:hover::before,.scc-home-fab:focus-visible::before{opacity:1;inset:-6px}
  .scc-home-fab:active{transform:scale(.94)}
  .scc-home-fab svg{width:25px;height:25px;display:block;filter:drop-shadow(0 1px 0 rgba(255,255,255,.45))}
  .scc-home-fab .tip{position:absolute;top:calc(100% + 8px);left:0;background:#111a24;color:#f3e3a8;font:700 12px Cairo,Tahoma,sans-serif;padding:5px 11px;border-radius:9px;white-space:nowrap;opacity:0;transform:translateY(-4px);pointer-events:none;transition:.18s;border:1px solid rgba(214,164,52,.4)}
  .scc-home-fab:hover .tip{opacity:1;transform:none}
  body.scc-home-pad .scc-home-pad-el{padding-left:calc(74px + env(safe-area-inset-left,0px))!important}
  @media(max-width:900px){.scc-home-fab{width:42px;height:42px;border-radius:13px;top:calc(env(safe-area-inset-top,0px) + 10px);left:calc(env(safe-area-inset-left,0px) + 10px)}.scc-home-fab svg{width:23px;height:23px}.scc-home-fab .tip{display:none}body.scc-home-pad .scc-home-pad-el{padding-left:calc(62px + env(safe-area-inset-left,0px))!important}}
  [data-scc-old-home],.v16-home-btn,.portal-home-btn,.v2742-top-home,.v2742-login-home,.scc-home-return,.v8-home-btn,.v12-login-home,header>a.back{display:none!important}

  .scc-home-slot{display:flex;align-items:center;gap:12px;flex:none;align-self:center;padding-inline-end:14px;margin-inline-end:4px;position:relative;order:-9999}
  .scc-home-slot::after{content:'';position:absolute;inset-inline-end:0;top:50%;height:30px;width:1px;transform:translateY(-50%);background:linear-gradient(180deg,transparent,rgba(201,149,31,.7),transparent)}
  .scc-home-btn{display:inline-flex;align-items:center;gap:9px;height:44px;padding:0 16px 0 14px;border-radius:14px;text-decoration:none;color:#2a1d00;font:800 14.5px Cairo,Tahoma,sans-serif;white-space:nowrap;background:linear-gradient(145deg,#fff1b8 0%,#f0c94a 40%,#c9951f 100%);box-shadow:0 0 0 1px rgba(255,236,170,.7) inset,0 -2px 4px rgba(120,80,0,.25) inset,0 6px 14px rgba(160,115,10,.32);transition:transform .2s,box-shadow .2s;-webkit-tap-highlight-color:transparent}
  .scc-home-btn svg{width:22px;height:22px;display:block;flex:none;filter:drop-shadow(0 1px 0 rgba(255,255,255,.45))}
  .scc-home-btn:hover,.scc-home-btn:focus-visible{transform:translateY(-1px);box-shadow:0 0 0 1px rgba(255,236,170,.9) inset,0 -2px 4px rgba(120,80,0,.25) inset,0 10px 20px rgba(160,115,10,.45);outline:none}
  .scc-home-btn:active{transform:scale(.96)}
  html.scc-home-inbar .scc-home-fab{display:none!important}
  html.scc-home-inbar body.scc-home-pad .scc-home-pad-el{padding-left:revert!important}
  @media(max-width:900px){.scc-home-slot{padding-inline-end:8px;margin-inline-end:0}.scc-home-btn{width:42px;height:42px;padding:0;justify-content:center;border-radius:13px}.scc-home-btn span{display:none}}
  @media print{.scc-home-slot{display:none!important}}
  @media print{.scc-home-fab{display:none!important}}`;
  const ICON = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3.6 11.4 11.1 4.6a1.3 1.3 0 0 1 1.8 0l7.5 6.8" stroke="#2a1d00" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.6 10.2V19a1.4 1.4 0 0 0 1.4 1.4h10A1.4 1.4 0 0 0 18.4 19v-8.8" fill="rgba(255,250,225,.55)" stroke="#2a1d00" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 20.4v-5a2 2 0 0 1 4 0v5" stroke="#2a1d00" stroke-width="1.9" stroke-linecap="round"/><path d="M16.2 6.2V4.4" stroke="#2a1d00" stroke-width="1.9" stroke-linecap="round"/></svg>';
  const LABEL = /الرئيسية|المنصة|العودة|الصفحة الرئيسية/;
  function ensure() {
    if (!document.body) return;
    if (!document.querySelector('.scc-home-fab')) {
      const a = document.createElement('a'); a.className = 'scc-home-fab'; a.href = '../../index.html'; a.setAttribute('aria-label', 'الصفحة الرئيسية'); a.title = 'الصفحة الرئيسية';
      a.innerHTML = ICON + '<span class="tip">الصفحة الرئيسية</span>'; document.body.appendChild(a);
    }
    document.querySelectorAll('a[href$="index.html"],a.scc-home-return,button.scc-home-return').forEach(e => {
      if (e.classList.contains('scc-home-fab') || e.classList.contains('scc-home-btn')) return;
      const h = e.getAttribute('href') || '';
      if (e.tagName === 'A' && !/^(\.\.\/)+index\.html$/.test(h) && !e.classList.contains('scc-home-return')) return;
      if (!(e.classList.contains('scc-home-return') || LABEL.test((e.textContent || '') + (e.getAttribute('aria-label') || '') + (e.title || '')))) return;
      if (e.closest('.dw-moregrid,.sidebar,#sidebar,aside')) return;
      e.setAttribute('data-scc-old-home','1');
    });
    // الزر جزء من الشريط العلوي (أول عنصر في الشريط) — وإن لم يوجد شريط يبقى الزر العائم
    const bar = document.querySelector('.topbar') || [...document.querySelectorAll('header')].find(h => { const r = h.getBoundingClientRect(); return r.top < 6 && r.width > innerWidth * .6 && r.height < 220 && getComputedStyle(h).display !== 'none' });
    if (bar && getComputedStyle(bar).display !== 'none') {
      document.documentElement.classList.add('scc-home-inbar');
      let slot = bar.querySelector(':scope > .scc-home-slot');
      if (!slot) {
        slot = document.createElement('div'); slot.className = 'scc-home-slot';
        slot.innerHTML = '<a class="scc-home-btn" href="../../index.html" aria-label="الصفحة الرئيسية" title="الصفحة الرئيسية">' + ICON + '<span>الرئيسية</span></a>';
        bar.insertBefore(slot, bar.firstChild);
      }
    } else { document.documentElement.classList.remove('scc-home-inbar'); }
    // مساحة للزر داخل شريط الصفحة العلوي
    const top = [...document.querySelectorAll('.topbar,header,.head,.top,.page-head')].find(h => { const r = h.getBoundingClientRect(), c = getComputedStyle(h); return r.top < 6 && r.width > innerWidth * .6 && r.height < 220 && c.display !== 'none' });
    document.querySelectorAll('.scc-home-pad-el').forEach(e => e !== top && e.classList.remove('scc-home-pad-el'));
    if (top && !document.documentElement.classList.contains('scc-home-inbar')) { top.classList.add('scc-home-pad-el'); document.body.classList.add('scc-home-pad'); }
  }
  const st = document.createElement('style'); st.id = 'scc-home-css'; st.textContent = css; document.head.appendChild(st);
  let t; const later = () => { clearTimeout(t); t = setTimeout(ensure, 150); };
  const start = () => { ensure(); new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); addEventListener('resize', later); [600, 1800].forEach(x => setTimeout(ensure, x)); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
