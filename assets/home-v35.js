/* الواجهة الرئيسية v35 — أيقونات موحّدة + تفاعل بطاقات الأنظمة + آخر الأنظمة المفتوحة */
(() => {
  'use strict';
  const ICONS = {
    licenses: '<path d="M7 3h8l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M15 3v4h4"/><path d="M9.2 14.2l2 2 3.8-4"/>',
    projects: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18"/><path d="M8 13h5M8 16.5h8"/>',
    cases: '<path d="M12 3v18M7 21h10M5 7h14"/><path d="M5 7l-2.5 6a3 3 0 0 0 5 0L5 7zM19 7l-2.5 6a3 3 0 0 0 5 0L19 7z"/>',
    contracts: '<path d="M7 3h8l4 4v6"/><path d="M7 3a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h5"/><path d="M15 3v4h4M9 9h3M9 13h3"/><path d="M14.5 20.5l1.2-3.3 5-5a1.4 1.4 0 0 1 2 2l-5 5z"/>',
    reports: '<rect x="3.5" y="4" width="17" height="16.5" rx="3"/><path d="M3.5 9h17"/><path d="M8.2 17v-3.4M12 17v-6M15.8 17v-4.4"/>',
    'daily-work': '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/><path d="M9 15.2l2 2 4-4.2"/>',
    correspondence: '<rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="M3.8 7.5l8.2 6 8.2-6"/>',
    violations: '<path d="M12 3.2l9 15.6H3z"/><path d="M12 9.6v4.6M12 17.2v.1"/>',
    shomoos: '<path d="M12 3l7.5 3v5.5c0 4.5-3 8-7.5 9.5-4.5-1.5-7.5-5-7.5-9.5V6z"/><path d="M8.8 12.2l2.2 2.2 4.2-4.5"/>',
    utilities: '<path d="M13 2.8L5 13.5h6l-1 7.7 8-10.7h-6z"/>'
  };
  const svg = id => `<svg class="hi" viewBox="0 0 24 24" aria-hidden="true">${ICONS[id] || ICONS.projects}</svg>`;
  const RK = 'scc-home-recent-v35';
  const read = () => { try { return JSON.parse(localStorage.getItem(RK)) || []; } catch (_) { return []; } };
  const accentOf = id => ({ licenses: '212,175,55', projects: '77,163,255', cases: '167,139,250', contracts: '45,212,191', 'daily-work': '52,211,153', reports: '232,199,122', correspondence: '251,146,60', violations: '248,113,113', shomoos: '56,189,248', utilities: '132,204,22' }[id] || '212,175,55');

  function iconize() {
    const grid = document.getElementById('approvedSystemsGrid'); if (!grid) return;
    grid.querySelectorAll('a.system-card').forEach(card => {
      const box = card.querySelector('.sys-icon'); if (!box || box.dataset.h35) return;
      const id = card.dataset.appId; box.dataset.h35 = '1'; const op = card.querySelector('.open'); if (op) op.textContent = 'فتح النظام'; box.insertAdjacentHTML('beforeend', svg(id));
      // صورة المعاينة عند فتح النظام تستخدم نفس الأيقونة الموحّدة
      const img = box.querySelector('img'), rgb = accentOf(id);
      if (img) {
        const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" rx="26" fill="#12181f"/><rect x="2" y="2" width="92" height="92" rx="24" fill="none" stroke="rgb(${rgb})" stroke-opacity=".6" stroke-width="3"/><g transform="translate(24 24) scale(2)" fill="none" stroke="rgb(${rgb})" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${ICONS[id] || ICONS.projects}</g></svg>`;
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
      }
      card.addEventListener('pointermove', e => { const r = card.getBoundingClientRect(); card.style.setProperty('--mx', (e.clientX - r.left) + 'px'); card.style.setProperty('--my', (e.clientY - r.top) + 'px'); }, { passive: true });
      card.addEventListener('click', () => { try { const t = [id, ...read().filter(x => x !== id)].slice(0, 3); localStorage.setItem(RK, JSON.stringify(t)); } catch (_) { } });
    });
  }
  function recent() {
    const grid = document.getElementById('approvedSystemsGrid'); if (!grid) return;
    let bar = document.getElementById('h35Recent');
    if (!bar) { bar = document.createElement('div'); bar.id = 'h35Recent'; bar.className = 'h35-recent'; bar.hidden = true; grid.parentNode.insertBefore(bar, grid); }
    const items = read().map(id => grid.querySelector(`a.system-card[data-app-id="${id}"]`)).filter(c => c && getComputedStyle(c).display !== 'none');
    if (!items.length) { bar.hidden = true; return; }
    bar.hidden = false;
    bar.innerHTML = '<b>آخر ما فتحته:</b>' + items.map(c => { const id = c.dataset.appId; return `<a href="${c.getAttribute('href')}" style="--sc:${accentOf(id)}"><i>${svg(id)}</i>${c.querySelector('h3')?.textContent || ''}</a>`; }).join('');
  }
  function countUp() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.querySelectorAll('.quick-stats .stat b').forEach(b => {
      const m = /^(\d+)$/.exec(b.textContent.trim()); if (!m) return; const to = +m[1]; let t0;
      const step = t => { t0 = t0 || t; const k = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 3); b.textContent = Math.round(to * e); if (k < 1) requestAnimationFrame(step); };
      b.textContent = '0'; requestAnimationFrame(step);
    });
  }
  function run() { iconize(); recent(); }
  const boot = () => { run(); [400, 1200, 2800].forEach(t => setTimeout(run, t)); const g = document.getElementById('approvedSystemsGrid'); if (g) new MutationObserver(() => { clearTimeout(boot.t); boot.t = setTimeout(run, 120); }).observe(g, { childList: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  addEventListener('pageshow', recent);
})();
