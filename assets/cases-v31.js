/* cases-v31.js — نظام القضايا: عدادات الجلسات والقطعية، القضايا المنتهية، تراضي ونافذ
   يعمل فوق apps/cases/index.html ويستخدم نفس البيانات (state.cases / state.settlements / state.nafith)
   دون تغيير شكل التخزين أو المزامنة. */
(() => {
  'use strict';
  if (window.SCCCases) return;

  const D = 864e5;
  const FINAL_DAYS = 30;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const E = v => (typeof esc === 'function' ? esc(v) : String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));

  /* ───────── أيقونات (نفس نمط scc-line) ───────── */
  const I = {
    gavel: 'M12 3v18 M6 21h12 M4 7h16 M7 7l-3.5 7a3.5 3.5 0 0 0 7 0z M17 7l-3.5 7a3.5 3.5 0 0 0 7 0z',
    cal: 'M3 5h18v16H3z M7 2v6 M17 2v6 M3 10h18',
    calClock: 'M3 5h18v16H3z M7 2v6 M17 2v6 M3 10h18 M12 13v3l2 1.5',
    check: 'M5 12.5l4.5 4.5L19 7',
    seal: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M9 12l2 2 4-4',
    exec: 'M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16 M8.5 12h7 M12.5 8.5L16 12l-3.5 3.5',
    pause: 'M8 5v14 M16 5v14',
    archive: 'M3 4h18v4H3z M5 8v12h14V8 M9.5 14l2 2 3.5-4',
    hand: 'M2 12l4-4 4 1 3-2 4 3 5-1 M6 8v8l4 3 3-2 M22 10v6l-5 3-4-3 M10 16l2 1.5',
    doc: 'M6 3h9l4 4v14H6z M14 3v5h5 M9 13h7 M9 17h5',
    clock: 'M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16 M12 8v5l3 2',
    alert: 'M12 3l10 18H2z M12 10v5 M12 18h.01',
    search: 'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14 M15 15l6 6',
    plus: 'M12 5v14 M5 12h14',
    undo: 'M3 11a9 9 0 1 1 3 7 M3 4v7h7',
    ext: 'M14 4h6v6 M20 4l-9 9 M18 14v6H4V6h6',
    print: 'M6 9V3h12v6 M6 18H4v-8h16v8h-2 M7 14h10v7H7z',
    bank: 'M3 10l9-6 9 6 M5 10v8 M9.5 10v8 M14.5 10v8 M19 10v8 M3 21h18',
    inbox: 'M3 13l3-8h12l3 8 M3 13v6h18v-6 M3 13h5l1 2h6l1-2h5',
    wallet: 'M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M3 7V6a2 2 0 0 1 2-2h11 M16 13.5h.01',
  };
  const svg = (p, c = '') => `<svg class="cv-i ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;

  /* ───────── تواريخ (توقيت الجهاز المحلي) ───────── */
  const pad = n => String(n).padStart(2, '0');
  const todayStr = () => { const t = new Date(); return t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate()); };
  function diff(s) {
    if (!s || !/^\d{4}-\d{2}-\d{2}/.test(s)) return null;
    const [y, m, d] = s.slice(0, 10).split('-').map(Number);
    const t = new Date();
    return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(t.getFullYear(), t.getMonth(), t.getDate())) / D);
  }
  function addDays(s, n) {
    const [y, m, d] = s.slice(0, 10).split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
  }
  const fmtG = s => { try { return new Date(s + 'T12:00:00').toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); } catch (_) { return s; } };
  const fmtGs = s => { try { return new Date(s + 'T12:00:00').toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (_) { return s; } };
  const fmtH = s => { try { return new Date(s + 'T12:00:00Z').toLocaleDateString('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); } catch (_) { return ''; } };
  const unit = n => (n === 1 ? 'يوم' : n === 2 ? 'يومان' : n <= 10 ? 'أيام' : 'يومًا');
  const money = n => Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
  const can = k => { try { return typeof hasPermission === 'function' ? hasPermission(k) : true; } catch (_) { return true; } };

  /* ───────── تصنيف القضايا ───────── */
  const kindOf = c => { const s = c.stage; return s === 'مغلقة' ? 'closed' : s === 'تم الحكم' ? 'judged' : s === 'تحت التنفيذ' ? 'exec' : s === 'معلقة' ? 'hold' : 'active'; };
  const LBL = { active: 'منظورة', judged: 'صدر الحكم', exec: 'تحت التنفيذ', hold: 'معلقة', closed: 'منتهية' };
  const KICO = { active: I.calClock, judged: I.seal, exec: I.exec, hold: I.pause, closed: I.archive };
  const SET_ENDED = ['تم الصلح', 'تعذر الصلح', 'مغلق'];
  const NF_ACTIVE = ['في الانتظار', 'معتمد', 'تحت التنفيذ'];
  const NF_ENDED = ['مسدد', 'ملغى', 'مرفوض'];
  const setEnded = s => SET_ENDED.includes(s.requestStatus);
  const nfList = () => (Array.isArray(state.nafith) ? state.nafith : []);

  function finality(c) {
    if (!c.judgmentDate) return null;
    const end = addDays(c.judgmentDate, FINAL_DAYS);
    const left = diff(end);
    return { end, left: Math.max(0, left), final: left <= 0, elapsed: Math.min(FINAL_DAYS, Math.max(0, FINAL_DAYS - left)) };
  }

  /* ───────── تنبيه اليوم الأخير ───────── */
  const critCase = c => { const k = kindOf(c); if (k === 'active') { const d = diff(c.hearingDate); return d !== null && d >= 0 && d <= 1; } if (k === 'judged') { const f = finality(c); return !!f && !f.final && f.left === 1; } return false; };
  const critSettle = s => !setEnded(s) && (() => { const d = diff(s.settlementDate); return d !== null && d >= 0 && d <= 1; })();
  const critNf = r => !NF_ENDED.includes(r.status) && (() => { const d = diff(r.due); return d !== null && d >= 0 && d <= 1; })();
  function urgentList() {
    const out = [];
    state.cases.filter(critCase).forEach(c => out.push({ key: 'c' + c.id, label: `قضية ${c.caseNumber}`, when: kindOf(c) === 'judged' ? 'تكتسب الحكم القطعية غدًا' : (diff(c.hearingDate) === 0 ? 'جلستها اليوم' : 'جلستها غدًا'), open: () => openCaseModal(c.id) }));
    state.settlements.filter(critSettle).forEach(s => out.push({ key: 's' + s.id, label: `طلب تراضي ${s.requestNumber}`, when: diff(s.settlementDate) === 0 ? 'موعد الصلح اليوم' : 'موعد الصلح غدًا', open: () => openSettlementModal(s.id) }));
    nfList().filter(critNf).forEach(r => out.push({ key: 'n' + r.id, label: `سند نافذ ${r.number}`, when: diff(r.due) === 0 ? 'يستحق اليوم' : 'يستحق غدًا', open: () => nfEdit(r) }));
    return out;
  }
  const audio = { el: null, playing: false };
  function alertSound() { if (!audio.el) { audio.el = new Audio('../../assets/case-alert-soft.mp3'); audio.el.preload = 'auto'; audio.el.addEventListener('ended', () => { audio.playing = false; paintBar(); }); } return audio.el; }
  function stopSound() { try { if (audio.el) { audio.el.pause(); audio.el.currentTime = 0; } } catch (_) { } audio.playing = false; paintBar(); }
  const playedKey = 'scc-case-alert-played';
  const sig = () => todayStr() + '|' + urgentList().map(u => u.key).sort().join(',');
  function soundEnabled() { try { return typeof reminderCfg === 'undefined' || reminderCfg.sound !== false; } catch (_) { return true; } }
  async function tryPlay() {
    if (!soundEnabled() || audio.playing) return;
    const sg = sig();
    if (!urgentList().length) return;
    let last = ''; try { last = localStorage.getItem(playedKey) || ''; } catch (_) { }
    if (last === sg) return;
    const a = alertSound();
    try {
      a.currentTime = 0; await a.play();
      audio.playing = true;
      try { localStorage.setItem(playedKey, sg); } catch (_) { }
      paintBar();
    } catch (_) { armGesture(); }
  }
  let armed = false;
  function armGesture() {
    if (armed) return; armed = true;
    const go = () => { armed = false; ['pointerdown', 'keydown', 'touchend'].forEach(ev => document.removeEventListener(ev, go, true)); tryPlay(); };
    ['pointerdown', 'keydown', 'touchend'].forEach(ev => document.addEventListener(ev, go, true));
  }
  function paintBar() {
    const app = $('#app'); if (!app || app.style.display === 'none') return;
    const main = $('.main'); if (!main) return;
    let bar = $('#cvAlertBar');
    const list = urgentList();
    if (!list.length) { if (bar) bar.remove(); return; }
    if (!bar) { bar = document.createElement('div'); bar.id = 'cvAlertBar'; bar.setAttribute('role', 'alert'); const host = $('#viewHost'); main.insertBefore(bar, host); bar.addEventListener('click', e => {
      if (e.target.closest('[data-mute]')) { stopSound(); return; }
      if (e.target.closest('[data-replay]')) { alertSound().currentTime = 0; alertSound().play().then(() => { audio.playing = true; paintBar(); }).catch(() => { }); return; }
      const it = e.target.closest('[data-urgent]'); if (it) { const u = urgentList().find(x => x.key === it.dataset.urgent); if (u) u.open(); }
    }); }
    bar.innerHTML = `<div class="cv-ab-h">${svg(I.alert)}<b>تنبيه عاجل — ${list.length} ${list.length === 1 ? 'عنصر' : 'عناصر'} بقي عليها يوم واحد أو أقل</b>${soundEnabled() ? (audio.playing ? `<button type="button" data-mute class="cv-ab-btn">إيقاف الصوت</button>` : `<button type="button" data-replay class="cv-ab-btn">تشغيل الصوت</button>`) : ''}</div>
      <div class="cv-ab-l">${list.map(u => `<button type="button" data-urgent="${E(u.key)}" class="cv-ab-i"><b>${E(u.label)}</b><span>${u.when}</span></button>`).join('')}</div>`;
  }
  function refreshAlerts() { paintBar(); tryPlay(); }

  function counts() {
    const cases = state.cases.filter(c => kindOf(c) !== 'closed').length;
    const closedC = state.cases.length - cases;
    const settle = state.settlements.filter(s => !setEnded(s)).length;
    const closedS = state.settlements.length - settle;
    const nafith = nfList().filter(r => !NF_ENDED.includes(r.status)).length;
    const closedN = nfList().length - nafith;
    return { cases, settle, nafith, closed: closedC + closedS + closedN, closedC, closedS, closedN };
  }

  /* ───────── عدادات ───────── */
  function cdHtml(cd) {
    if (!cd) return '';
    const main = cd.icon ? `${svg(cd.icon, 'cv-cd-i')}<b class="w">${cd.word}</b>`
      : cd.word ? `<b class="w">${cd.word}</b>`
        : cd.num != null ? `<b>${cd.num}</b><em>${cd.unit}</em>` : `<b>—</b>`;
    return `<div class="cv-cd ${cd.cls}">${main}<small>${cd.cap}</small>${cd.bar != null ? `<i class="cv-bar" aria-hidden="true"><u style="width:${cd.bar}%"></u></i>` : ''}</div>`;
  }
  function dateCd(dateStr, cap, opts = {}) {
    const d = diff(dateStr);
    if (d === null) return { cls: 'none', big: true, cap: opts.noneCap || 'لا يوجد موعد' };
    if (d < 0) return { cls: 'late', num: -d, unit: unit(-d), cap: opts.lateCap || 'مضت على الموعد — حدّث' };
    if (d === 0) return { cls: 'urgent crit', word: 'اليوم', cap };
    if (d === 1) return { cls: 'urgent crit', word: 'غدًا', cap };
    return { cls: d <= 7 ? 'urgent' : d <= 30 ? 'soon' : 'ok', num: d, unit: unit(d), cap };
  }
  function caseCd(c) {
    const k = kindOf(c);
    if (k === 'active') return dateCd(c.hearingDate, 'على الجلسة', { noneCap: 'حدد موعد الجلسة', lateCap: 'مضت على الجلسة — حدّث' });
    if (k === 'judged') {
      const f = finality(c);
      if (!f) return { cls: 'none', big: true, cap: 'حدد تاريخ الحكم' };
      if (f.final) return { cls: 'done', icon: I.check, word: 'قطعي', cap: 'اكتسب القطعية' };
      return { cls: f.left === 1 ? 'urgent crit' : f.left <= 5 ? 'urgent' : f.left <= 15 ? 'soon' : 'ok', num: f.left, unit: unit(f.left), cap: 'للقطعية', bar: Math.round(f.elapsed / FINAL_DAYS * 100) };
    }
    return null;
  }

  /* ───────── مكونات مشتركة ───────── */
  const snip = (l, t) => (t && String(t).trim() ? `<p><i>${l}</i><span>${E(String(t).trim())}</span></p>` : '');
  const sideBadge = side => `<span class="cv-side ${side === 'ضد الشركة' ? 'against' : 'for'}">${E(side || '')}</span>`;
  const emptyBox = (ic, t, sub) => `<div class="cv-empty">${svg(ic)}<b>${t}</b>${sub ? `<span>${sub}</span>` : ''}</div>`;
  const TONE = { all: 'n', active: 'blue', judged: 'violet', exec: 'teal', hold: 'amber', late: 'red', over: 'red', open: 'blue', date: 'amber', done: 'green', closed: 'green', 'في الانتظار': 'amber', 'معتمد': 'blue', 'تحت التنفيذ': 'teal', soon: 'amber' };
  const tabsHtml = (tabs, cur) => `<div class="cv-tabs" role="tablist">${tabs.map(([k, l, n]) => `<button type="button" role="tab" aria-selected="${k === cur}" class="cv-tab${k === cur ? ' on' : ''}${k === 'late' && n ? ' warn' : ''}" data-tone="${TONE[k] || 'n'}" data-tab="${k}">${l}<span>${n}</span></button>`).join('')}</div>`;
  const toolbar = (ph, extra = '') => `<div class="cv-tools"><label class="cv-search">${svg(I.search)}<input type="search" id="cvQ" placeholder="${ph}" autocomplete="off"></label>${extra}</div>`;

  /* ───────── القضايا القائمة ───────── */
  const caseTab = { v: 'all' };
  function caseRow(c) {
    const k = kindOf(c), cd = caseCd(c), f = k === 'judged' ? finality(c) : null;
    let when = '';
    if (k === 'active' && c.hearingDate) {
      const hj = fmtH(c.hearingDate);
      when = `<div class="cv-when">${svg(I.cal)}<span>${fmtG(c.hearingDate)}${c.hearingTime ? ' · ' + E(c.hearingTime) : ''}</span>${hj ? `<span class="cv-h">${hj}</span>` : ''}</div>`;
    } else if (k === 'judged' && c.judgmentDate) {
      when = `<div class="cv-when">${svg(I.seal)}<span>صدر الحكم ${fmtGs(c.judgmentDate)}</span>${f ? `<span class="cv-h">القطعية: ${fmtGs(f.end)}</span>` : ''}</div>`;
    } else if (k === 'exec' && c.specialStatusText) {
      when = `<div class="cv-when">${svg(I.exec)}<span>${E(c.specialStatusText)}</span></div>`;
    }
    const lines = k === 'active' ? snip('آخر جلسة', c.lastSession) + snip('المطلوب', c.requiredAction) + (!c.lastSession && !c.requiredAction ? snip('ملاحظات', c.notes) : '')
      : snip('المطلوب', c.requiredAction) + snip('ملاحظات', c.notes);
    const act = (k === 'judged' && f && f.final && can('edit')) ? `<button type="button" class="cv-act" data-close-case="${E(c.id)}">${svg(I.archive)} نقل للمنتهية</button>` : '';
    const late = k === 'active' && c.hearingDate && diff(c.hearingDate) < 0;
    const crit = critCase(c);
    return `<article class="cv-row k-${k}${late ? ' is-late' : ''}${crit ? ' is-crit' : ''}" data-case="${E(c.id)}" tabindex="0" role="button" aria-label="قضية ${E(c.caseNumber)}">
      <div class="cv-ico">${svg(KICO[k])}</div>
      <div class="cv-main">
        <div class="cv-t"><b dir="ltr">${E(c.caseNumber)}</b>${sideBadge(c.side)}<span class="cv-st st-${k}">${LBL[k]}</span></div>
        <div class="cv-s">${E(c.plaintiff || '—')}${c.category ? ' · ' + E(c.category) : ''}</div>
        ${when}
        ${lines ? `<div class="cv-notes">${lines}</div>` : ''}
      </div>
      <div class="cv-side-cell">${cdHtml(cd)}${act}</div>
    </article>`;
  }
  function caseOrder(a, b) {
    const ca = critCase(a), cb = critCase(b); if (ca !== cb) return ca ? -1 : 1;
    const ko = { active: 0, judged: 1, exec: 2, hold: 3 };
    if (ko[kindOf(a)] !== ko[kindOf(b)]) return ko[kindOf(a)] - ko[kindOf(b)];
    const k = kindOf(a);
    if (k === 'active') { const da = diff(a.hearingDate), db = diff(b.hearingDate); if (da === null && db === null) return 0; if (da === null) return 1; if (db === null) return -1; return da - db; }
    if (k === 'judged') { const fa = finality(a), fb = finality(b); return (fa ? fa.left : 999) - (fb ? fb.left : 999); }
    return 0;
  }
  function drawCasesList() {
    const host = $('#casesList'); if (!host) return;
    const q = (caseFilters.q || '').trim().toLowerCase();
    const qi = $('#cvQ'); if (qi && qi.value !== (caseFilters.q || '')) qi.value = caseFilters.q || '';
    let base = state.cases.filter(c => kindOf(c) !== 'closed').filter(c => {
      if (caseFilters.side && c.side !== caseFilters.side) return false;
      if (q) { const hay = [c.caseNumber, c.category, c.plaintiff, c.notes, c.lastSession, c.requiredAction].join(' ').toLowerCase(); if (!hay.includes(q)) return false; }
      return true;
    });
    const n = f => base.filter(f).length;
    const isLate = c => kindOf(c) === 'active' && c.hearingDate && diff(c.hearingDate) < 0;
    const tabs = [['all', 'الكل', base.length], ['active', 'منظورة', n(c => kindOf(c) === 'active')]];
    const lateN = n(isLate); if (lateN) tabs.push(['late', 'تحتاج تحديث', lateN]);
    tabs.push(['judged', 'صدر الحكم', n(c => kindOf(c) === 'judged')], ['exec', 'تحت التنفيذ', n(c => kindOf(c) === 'exec')], ['hold', 'معلقة', n(c => kindOf(c) === 'hold')]);
    if (!tabs.some(t => t[0] === caseTab.v)) caseTab.v = 'all';
    let list = base.filter(c => caseTab.v === 'all' ? true : caseTab.v === 'late' ? isLate(c) : kindOf(c) === caseTab.v).sort(caseOrder);
    const finalN = base.filter(c => kindOf(c) === 'judged' && finality(c)?.final).length;
    const soonJ = base.filter(c => kindOf(c) === 'judged' && finality(c) && !finality(c).final && finality(c).left <= 7).length;
    const alerts = [
      lateN ? `<button type="button" class="cv-alert warn" data-tab="late">${svg(I.alert)}<span><b>${lateN}</b> ${lateN === 1 ? 'جلسة انقضت وتنتظر' : 'جلسات انقضت وتنتظر'} تحديثك بعد الجلسة</span></button>` : '',
      finalN ? `<button type="button" class="cv-alert ok" data-tab="judged">${svg(I.check)}<span><b>${finalN}</b> ${finalN === 1 ? 'حكم اكتسب' : 'أحكام اكتسبت'} القطعية — يمكن نقلها للمنتهية</span></button>` : '',
      soonJ ? `<button type="button" class="cv-alert info" data-tab="judged">${svg(I.seal)}<span><b>${soonJ}</b> ${soonJ === 1 ? 'حكم يكتسب' : 'أحكام تكتسب'} القطعية خلال 7 أيام</span></button>` : '',
    ].join('');
    host.innerHTML = (alerts ? `<div class="cv-alerts">${alerts}</div>` : '') + tabsHtml(tabs, caseTab.v) +
      (list.length ? `<div class="cv-list">${list.map(caseRow).join('')}</div>`
        : emptyBox(I.gavel, q ? 'لا توجد نتائج مطابقة' : 'لا توجد قضايا في هذا القسم', q ? 'جرّب كلمة بحث أخرى' : 'القضايا المنتهية تجدها في قسم «القضايا المنتهية»'));
  }
  function renderCases(root) {
    caseFilters.q = caseFilters.q || '';
    root.innerHTML = `<div class="cv-wrap">${toolbar('ابحث برقم القضية أو الطرف الآخر…', `<select id="cvSide" aria-label="الجانب"><option value="">ضد ولصالح</option><option value="ضد الشركة">ضد الشركة</option><option value="لصالح الشركة">لصالح الشركة</option></select>`)}<div id="casesList"></div></div>`;
    $('#cvQ', root).value = caseFilters.q;
    $('#cvSide', root).value = caseFilters.side || '';
    $('#cvQ', root).addEventListener('input', e => { caseFilters.q = e.target.value; drawCasesList(); });
    $('#cvSide', root).addEventListener('change', e => { caseFilters.side = e.target.value; drawCasesList(); });
    wireCaseList(root.querySelector('#casesList'));
    drawCasesList();
  }
  function wireCaseList(host) {
    host.addEventListener('click', e => {
      const t = e.target.closest('[data-tab]'); if (t) { caseTab.v = t.dataset.tab; drawCasesList(); return; }
      const cb = e.target.closest('[data-close-case]'); if (cb) { e.stopPropagation(); closeCase(cb.dataset.closeCase); return; }
      const r = e.target.closest('[data-case]'); if (r) openCaseModal(r.dataset.case);
    });
    host.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-case]')) { e.preventDefault(); openCaseModal(e.target.dataset.case); } });
  }
  async function closeCase(id) {
    const c = state.cases.find(x => x.id == id); if (!c) return;
    if (!can('edit')) { toast('لا تملك صلاحية التعديل', '⚠'); return; }
    c.stage = 'مغلقة'; c.closedAt = c.closedAt || todayStr(); c.updatedAt = new Date().toISOString();
    await persist(); renderNavCounts(); updateBell(); renderView(currentView);
    toast('نُقلت القضية إلى المنتهية', '✓');
  }
  async function reopenCase(id) {
    const c = state.cases.find(x => x.id == id); if (!c) return;
    if (!can('edit')) { toast('لا تملك صلاحية التعديل', '⚠'); return; }
    c.stage = 'جلسة قادمة'; c.closedAt = null; c.updatedAt = new Date().toISOString();
    await persist(); renderNavCounts(); updateBell(); renderView(currentView);
    toast('أُعيد فتح القضية', '✓');
  }

  /* ───────── نافذة القضية ───────── */
  function pill(el, txt, cls) { if (!el) return; el.textContent = txt || ''; el.className = 'cv-pill' + (txt ? ' show ' + (cls || '') : ''); }
  function modalSync() {
    const stage = $('#cStage').value;
    const k = kindOf({ stage });
    $$('#cStageSeg button').forEach(b => { const on = b.dataset.v === stage; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    $('#cvSecActive').hidden = k !== 'active';
    $('#cvSecJudged').hidden = k !== 'judged';
    const hd = $('#cHearingDate').value, d = diff(hd);
    if (k === 'active') {
      if (!hd) pill($('#cvHearingCd'), '');
      else if (d < 0) pill($('#cvHearingCd'), `انقضى هذا الموعد منذ ${-d} ${unit(-d)}`, 'late');
      else if (d === 0) pill($('#cvHearingCd'), 'الجلسة اليوم', 'urgent');
      else if (d === 1) pill($('#cvHearingCd'), 'الجلسة غدًا', 'urgent');
      else pill($('#cvHearingCd'), `باقٍ ${d} ${unit(d)} على الجلسة`, d <= 7 ? 'urgent' : d <= 30 ? 'soon' : 'ok');
    }
    const jd = $('#cJudgmentDate').value;
    if (k === 'judged') {
      if (!jd) pill($('#cvFinalityCd'), '');
      else if (diff(jd) > 0) pill($('#cvFinalityCd'), 'تاريخ الحكم في المستقبل', 'late');
      else { const f = finality({ judgmentDate: jd }); pill($('#cvFinalityCd'), f.final ? 'اكتسب الحكم القطعية' : `باقٍ ${f.left} ${unit(f.left)} للقطعية — في ${fmtGs(f.end)}`, f.final ? 'done' : f.left <= 5 ? 'urgent' : f.left <= 15 ? 'soon' : 'ok'); }
    }
  }
  function modalInit() {
    const modal = $('#modalCase'); if (!modal) return;
    const seg = $('#cStageSeg');
    seg.innerHTML = $$('#cStage option').map(o => `<button type="button" role="radio" data-v="${E(o.value)}" class="st-${kindOf({ stage: o.value })}">${svg(KICO[kindOf({ stage: o.value })])}${E(o.textContent)}</button>`).join('');
    if (!modal.dataset.cvWired) {
      modal.dataset.cvWired = '1';
      seg.addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (!b) return; $('#cStage').value = b.dataset.v; modalSync(); });
      modal.addEventListener('input', e => { if (e.target.matches('#cHearingDate,#cJudgmentDate')) modalSync(); });
      modal.addEventListener('change', e => { if (e.target.matches('#cHearingDate,#cJudgmentDate,#cStage')) modalSync(); });
    }
    modalSync();
  }

  /* ───────── القضايا المنتهية ───────── */
  const closedTab = { v: 'cases', q: '' };
  function closedCaseRow(c) {
    const f = c.judgmentDate ? `<div class="cv-when">${svg(I.seal)}<span>صدر الحكم ${fmtGs(c.judgmentDate)}</span></div>` : '';
    const end = c.closedAt || c.judgmentDate || c.hearingDate;
    return `<article class="cv-row k-closed" data-case="${E(c.id)}" tabindex="0" role="button">
      <div class="cv-ico">${svg(I.archive)}</div>
      <div class="cv-main"><div class="cv-t"><b dir="ltr">${E(c.caseNumber)}</b>${sideBadge(c.side)}</div>
        <div class="cv-s">${E(c.plaintiff || '—')}${c.category ? ' · ' + E(c.category) : ''}</div>${f}
        <div class="cv-notes">${snip('آخر جلسة', c.lastSession)}${snip('ملاحظات', c.notes)}</div></div>
      <div class="cv-side-cell">${end ? `<div class="cv-cd none"><small>${c.closedAt ? 'أُغلقت' : c.judgmentDate ? 'صدر الحكم' : 'آخر جلسة'}</small><b class="w sm">${fmtGs(end)}</b></div>` : ''}${can('edit') ? `<button type="button" class="cv-act ghost" data-reopen="case:${E(c.id)}">${svg(I.undo)} إعادة فتح</button>` : ''}</div></article>`;
  }
  function settleRow(s) {
    const ended = setEnded(s);
    const cd = ended ? null : dateCd(s.settlementDate, 'على موعد الصلح', { noneCap: 'لا يوجد موعد', lateCap: 'مضت على الموعد — حدّث' });
    const stCls = s.requestStatus === 'تم الصلح' ? 'st-closed' : s.requestStatus === 'تعذر الصلح' ? 'st-late' : s.requestStatus === 'متأخر' ? 'st-late' : s.requestStatus === 'موعد صلح' ? 'st-active' : 'st-hold';
    const when = s.settlementDate ? `<div class="cv-when">${svg(I.cal)}<span>${fmtG(s.settlementDate)}${s.settlementTime ? ' · ' + E(s.settlementTime) : ''}</span></div>` : '';
    const res = ended && s.settlementResult && s.settlementResult !== 'لا ينطبق' && s.settlementResult !== s.requestStatus ? `<span class="cv-st st-hold">${E(s.settlementResult)}</span>` : '';
    const late = !ended && s.settlementDate && diff(s.settlementDate) < 0;
    return `<article class="cv-row k-settle${ended ? ' k-closed' : ''}${late ? ' is-late' : ''}${critSettle(s) ? ' is-crit' : ''}" data-settle="${E(s.id)}" tabindex="0" role="button">
      <div class="cv-ico">${svg(I.hand)}</div>
      <div class="cv-main"><div class="cv-t"><b dir="ltr">${E(s.requestNumber)}</b>${sideBadge(s.side)}<span class="cv-st ${stCls}">${E(s.requestStatus)}</span>${res}</div>
        <div class="cv-s">${E(s.requester || '—')}${s.otherParty ? ' ← ' + E(s.otherParty) : ''} · ${E(s.requestType || '')}</div>${ended ? '' : when}
        ${(ended ? snip('ملاحظات', s.notes) : snip('المطلوب', s.requiredAction) + snip('ملاحظات', s.notes)) ? `<div class="cv-notes">${ended ? snip('ملاحظات', s.notes) : snip('المطلوب', s.requiredAction) + snip('ملاحظات', s.notes)}</div>` : ''}</div>
      <div class="cv-side-cell">${cdHtml(cd)}${ended && can('edit') ? `<button type="button" class="cv-act ghost" data-reopen="settle:${E(s.id)}">${svg(I.undo)} إعادة فتح</button>` : ''}</div></article>`;
  }
  function nfDays(r) { return diff(r.due); }
  function nfRow(r, ended) {
    const d = nfDays(r);
    const cd = ended ? null : (d === null ? { cls: 'none', big: true, cap: 'بلا استحقاق' } : d < 0 ? { cls: 'late', num: -d, unit: unit(-d), cap: 'تأخر عن الاستحقاق' } : d === 0 ? { cls: 'urgent crit', word: 'اليوم', cap: 'الاستحقاق' } : d === 1 ? { cls: 'urgent crit', word: 'غدًا', cap: 'الاستحقاق' } : { cls: d <= 7 ? 'urgent' : d <= 30 ? 'soon' : 'ok', num: d, unit: unit(d), cap: 'على الاستحقاق' });
    const stc = { 'مسدد': 'st-closed', 'ملغى': 'st-hold', 'مرفوض': 'st-late', 'معتمد': 'st-active', 'تحت التنفيذ': 'st-exec', 'في الانتظار': 'st-hold' }[r.status] || 'st-hold';
    return `<article class="cv-row k-nf${ended ? ' k-closed' : ''}${!ended && critNf(r) ? ' is-crit' : ''}" data-nf="${E(r.id)}" tabindex="0" role="button">
      <div class="cv-ico">${svg(I.bank)}</div>
      <div class="cv-main"><div class="cv-t"><b dir="ltr">${E(r.number)}</b><span class="cv-st ${stc}">${E(r.status)}</span></div>
        <div class="cv-s">${E(r.debtor || '—')}</div>
        <div class="cv-when">${svg(I.wallet)}<span class="cv-money">${money(r.amount)} ر.س</span>${r.due ? `<span class="cv-h">الاستحقاق: ${fmtGs(r.due)}</span>` : ''}</div>
        ${(r.contract || r.reason) ? `<div class="cv-notes">${snip('العقد', r.contract)}${snip('السبب', r.reason)}</div>` : ''}</div>
      <div class="cv-side-cell">${cdHtml(cd)}</div></article>`;
  }
  function drawClosed() {
    const host = $('#closedHost'); if (!host) return;
    const q = closedTab.q.trim().toLowerCase(), k = counts();
    const has = (arr) => arr.join(' ').toLowerCase().includes(q);
    const cases = state.cases.filter(c => kindOf(c) === 'closed' && (!q || has([c.caseNumber, c.plaintiff, c.category, c.notes, c.lastSession]))).sort((a, b) => String(b.closedAt || b.judgmentDate || b.hearingDate || '').localeCompare(String(a.closedAt || a.judgmentDate || a.hearingDate || '')));
    const sets = state.settlements.filter(s => setEnded(s) && (!q || has([s.requestNumber, s.requester, s.otherParty, s.notes]))).sort((a, b) => String(b.settlementDate || b.receivedDate || '').localeCompare(String(a.settlementDate || a.receivedDate || '')));
    const nfs = nfList().filter(r => NF_ENDED.includes(r.status) && (!q || has([r.number, r.debtor, r.contract, r.po]))).sort((a, b) => String(b.due || '').localeCompare(String(a.due || '')));
    const tabs = [['cases', 'قضايا منتهية', k.closedC], ['settle', 'طلبات تراضي', k.closedS], ['nafith', 'سندات نافذ', k.closedN]];
    const body = closedTab.v === 'cases' ? (cases.length ? cases.map(closedCaseRow).join('') : '')
      : closedTab.v === 'settle' ? (sets.length ? sets.map(settleRow).join('') : '')
        : (nfs.length ? nfs.map(r => nfRow(r, true)).join('') : '');
    host.innerHTML = tabsHtml(tabs, closedTab.v) + (body ? `<div class="cv-list">${body}</div>` : emptyBox(I.archive, q ? 'لا توجد نتائج مطابقة' : 'لا توجد عناصر منتهية هنا بعد', 'تظهر هنا القضايا والطلبات والسندات فور انتهائها'));
  }
  function renderClosed(root) {
    root.innerHTML = `<div class="cv-wrap">${toolbar('ابحث في المنتهية…')}<div id="closedHost"></div></div>`;
    const qi = $('#cvQ', root); qi.value = closedTab.q;
    qi.addEventListener('input', e => { closedTab.q = e.target.value; drawClosed(); });
    root.addEventListener('click', e => {
      const t = e.target.closest('[data-tab]'); if (t) { closedTab.v = t.dataset.tab; drawClosed(); return; }
      const ro = e.target.closest('[data-reopen]'); if (ro) { e.stopPropagation(); reopen(ro.dataset.reopen); return; }
      const c = e.target.closest('[data-case]'); if (c) { openCaseModal(c.dataset.case); return; }
      const s = e.target.closest('[data-settle]'); if (s) { openSettlementModal(s.dataset.settle); return; }
      const n = e.target.closest('[data-nf]'); if (n) nfEdit(nfList().find(r => String(r.id) === n.dataset.nf));
    });
    root.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('article[tabindex]')) { e.preventDefault(); e.target.click(); } });
    drawClosed();
  }
  async function reopen(key) {
    const [kind, id] = key.split(':');
    if (!can('edit')) { toast('لا تملك صلاحية التعديل', '⚠'); return; }
    if (kind === 'case') return reopenCase(id);
    const s = state.settlements.find(x => x.id == id); if (!s) return;
    s.requestStatus = s.settlementDate ? 'موعد صلح' : 'جديد'; s.settlementResult = 'لا ينطبق'; s.updatedAt = new Date().toISOString();
    await persist(); renderNavCounts(); renderView(currentView); toast('أُعيد فتح الطلب', '✓');
  }

  /* ───────── طلبات تراضي ───────── */
  const setTab = { v: 'all' };
  function drawSettlementsTable() {
    const host = $('#settleHost'); if (!host) return;
    const q = (settlementFilters.q || '').trim().toLowerCase();
    const qi = $('#cvQ'); if (qi && qi.value !== (settlementFilters.q || '')) qi.value = settlementFilters.q || '';
    // كل الطلبات تظهر هنا (القائمة والمنتهية) حتى لا يبدو السجل فارغًا
    const base = state.settlements.filter(s => !q || [s.requestNumber, s.requester, s.otherParty, s.notes, s.requiredAction].join(' ').toLowerCase().includes(q));
    const isLate = s => !setEnded(s) && s.settlementDate && diff(s.settlementDate) < 0;
    const n = f => base.filter(f).length;
    const lateN = n(s => isLate(s) || (!setEnded(s) && s.requestStatus === 'متأخر'));
    if (setTab.v === 'all') setTab.v = 'open';
    const openN = n(s => !setEnded(s)), doneN = n(s => setEnded(s));
    const tabs = [['open', 'قائمة', openN], ['done', 'منتهية', doneN]];
    const subs = [['open', 'الكل', openN], ['date', 'لها موعد صلح', n(s => !setEnded(s) && s.requestStatus === 'موعد صلح')]];
    if (lateN) subs.push(['late', 'متأخرة', lateN]);
    if (!['open', 'date', 'late', 'done'].includes(setTab.v)) setTab.v = 'open';
    const list = base.filter(s => setTab.v === 'all' ? true : setTab.v === 'open' ? !setEnded(s) : setTab.v === 'date' ? (!setEnded(s) && s.requestStatus === 'موعد صلح') : setTab.v === 'done' ? setEnded(s) : (isLate(s) || (!setEnded(s) && s.requestStatus === 'متأخر')))
      .sort((a, b) => { const ea = setEnded(a) ? 1 : 0, eb = setEnded(b) ? 1 : 0; if (ea !== eb) return ea - eb; const da = diff(a.settlementDate), db = diff(b.settlementDate); if (da === null && db === null) return String(b.receivedDate || '').localeCompare(String(a.receivedDate || '')); if (da === null) return 1; if (db === null) return -1; return da - db; });
    host.innerHTML = tabsHtml(tabs, setTab.v === 'done' ? 'done' : 'open') + (setTab.v === 'done' ? '' : `<div class="cv-sub">${tabsHtml(subs, setTab.v)}</div>`) + (list.length ? `<div class="cv-list">${list.map(settleRow).join('')}</div>` : emptyBox(I.hand, q ? 'لا توجد نتائج مطابقة' : 'لا توجد طلبات تراضي مسجلة', 'أضف طلبًا جديدًا من زر «طلب جديد»'));
  }
  function renderSettlements(root) {
    settlementFilters.q = settlementFilters.q || '';
    root.innerHTML = `<div class="cv-wrap">${toolbar('ابحث برقم الطلب أو مقدمه…')}<div id="settleHost"></div></div>`;
    const qi = $('#cvQ', root); qi.value = settlementFilters.q;
    qi.addEventListener('input', e => { settlementFilters.q = e.target.value; drawSettlementsTable(); });
    const host = $('#settleHost', root);
    host.addEventListener('click', e => {
      const t = e.target.closest('[data-tab]'); if (t) { setTab.v = t.dataset.tab; drawSettlementsTable(); return; }
      const r = e.target.closest('[data-settle]'); if (r) openSettlementModal(r.dataset.settle);
    });
    host.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-settle]')) { e.preventDefault(); openSettlementModal(e.target.dataset.settle); } });
    drawSettlementsTable();
  }
  function settleModalInit() {
    const modal = $('#modalSettlement'); if (!modal) return;
    const sync = () => {
      const d = diff($('#sSettlementDate').value), el = $('#cvSettleCd');
      if (!$('#sSettlementDate').value) pill(el, '');
      else if (d < 0) pill(el, `انقضى هذا الموعد منذ ${-d} ${unit(-d)}`, 'late');
      else if (d === 0) pill(el, 'موعد الصلح اليوم', 'urgent');
      else if (d === 1) pill(el, 'موعد الصلح غدًا', 'urgent');
      else pill(el, `باقٍ ${d} ${unit(d)} على موعد الصلح`, d <= 7 ? 'urgent' : d <= 30 ? 'soon' : 'ok');
      const ob = $('#sOpenCaseBtn'), refer = $('#sSettlementResult').value === 'محال للمحكمة' || $('#sRequestStatus').value === 'تعذر الصلح';
      if (ob) ob.style.display = ($('#sId').value && refer && can('add')) ? 'inline-flex' : 'none';
    };
    if (!modal.dataset.cvWired) {
      modal.dataset.cvWired = '1';
      modal.addEventListener('input', e => { if (e.target.matches('#sSettlementDate')) sync(); });
      modal.addEventListener('change', e => { if (e.target.matches('#sSettlementDate,#sSettlementResult,#sRequestStatus')) sync(); });
      $('#sOpenCaseBtn').addEventListener('click', () => {
        const g = i => $('#' + i).value;
        const data = { requester: g('sRequester'), side: g('sSide'), type: g('sRequestType'), number: g('sRequestNumber') };
        closeModal('modalSettlement');
        openCaseModal(null);
        $('#cPlaintiff').value = data.requester; $('#cSide').value = data.side; $('#cCategory').value = data.type;
        $('#cNotes').value = `ناتجة عن طلب تراضي رقم ${data.number}`;
        modalSync();
      });
    }
    sync();
  }

  /* ───────── سندات نافذ ───────── */
  const nfState = { tab: 'all', q: '' };
  function nfCard(label, val, cls = '') { return `<div class="cv-kpi ${cls}"><span>${label}</span><b>${val}</b></div>`; }
  function nfDraw(root) {
    const all = nfList(), live = all.filter(r => !NF_ENDED.includes(r.status));
    const q = nfState.q.trim().toLowerCase();
    const base = live.filter(r => !q || [r.number, r.debtor, r.contract, r.po].join(' ').toLowerCase().includes(q));
    const soon = r => nfDays(r) !== null && nfDays(r) >= 0 && nfDays(r) <= 30;
    const over = r => nfDays(r) !== null && nfDays(r) < 0;
    const n = f => base.filter(f).length;
    const tabs = [['all', 'الكل', base.length], ['في الانتظار', 'في الانتظار', n(r => r.status === 'في الانتظار')], ['معتمد', 'معتمدة', n(r => r.status === 'معتمد')], ['تحت التنفيذ', 'تحت التنفيذ', n(r => r.status === 'تحت التنفيذ')], ['soon', 'تستحق خلال 30 يومًا', n(soon)]];
    const overN = n(over); if (overN) tabs.push(['over', 'متأخرة', overN]);
    if (!tabs.some(t => t[0] === nfState.tab)) nfState.tab = 'all';
    const list = base.filter(r => nfState.tab === 'all' ? true : nfState.tab === 'soon' ? soon(r) : nfState.tab === 'over' ? over(r) : r.status === nfState.tab)
      .sort((a, b) => String(a.due || '9999').localeCompare(String(b.due || '9999')));
    const total = live.reduce((s, r) => s + Number(r.amount || 0), 0);
    $('#nfKpis', root).innerHTML = nfCard('سندات قائمة', live.length) + nfCard('إجمالي القيمة (ر.س)', money(total)) + nfCard('تستحق خلال 30 يومًا', live.filter(soon).length, live.filter(soon).length ? 'soon' : '') + nfCard('متأخرة', live.filter(over).length, live.filter(over).length ? 'late' : '');
    $('#nfHost', root).innerHTML = tabsHtml(tabs, nfState.tab) + (list.length ? `<div class="cv-list">${list.map(r => nfRow(r, false)).join('')}</div>` : emptyBox(I.bank, q ? 'لا توجد نتائج مطابقة' : 'لا توجد سندات قائمة', 'السندات المسددة أو الملغاة أو المرفوضة تجدها في «القضايا المنتهية»'));
  }
  function renderNafith(root) {
    root.innerHTML = `<div class="cv-wrap">
      <div class="cv-nfhead"><span class="cv-nflogo"><img src="data:image/webp;base64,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" alt="نافذ" width="44" height="44"></span>
        <div><h2>سندات نافذ</h2><p>متابعة داخلية — تحقق من الحالة الرسمية عبر منصة نافذ</p></div>
        <div class="cv-nfbtns"><button type="button" class="cv-btn gold" id="nfAdd">${svg(I.plus)} إضافة سند</button>
          <a class="cv-btn" href="https://nafith.sa" target="_blank" rel="noopener noreferrer">${svg(I.ext)} منصة نافذ</a>
          <button type="button" class="cv-btn" id="nfPrint">${svg(I.print)} طباعة</button></div></div>
      <div class="cv-kpis" id="nfKpis"></div>
      ${toolbar('ابحث بالرقم أو المدين أو العقد…')}
      <div id="nfHost"></div></div>`;
    const qi = $('#cvQ', root); qi.value = nfState.q;
    qi.addEventListener('input', e => { nfState.q = e.target.value; nfDraw(root); });
    $('#nfAdd', root).onclick = () => { if (!can('add')) return toast('صلاحيتك للاطلاع فقط', '⚠'); nfEdit(); };
    $('#nfPrint', root).onclick = () => {
      const live = nfList().filter(r => !NF_ENDED.includes(r.status)).sort((a, b) => String(a.due || '9999').localeCompare(String(b.due || '9999')));
      if (!window.SCCPrint) { window.print(); return; }
      const total = live.reduce((t, r) => t + Number(r.amount || 0), 0);
      const soon = live.filter(r => { const d = nfDays(r); return d !== null && d >= 0 && d <= 30; }).length, over = live.filter(r => { const d = nfDays(r); return d !== null && d < 0; }).length;
      const left = r => { const d = nfDays(r); return d === null ? '—' : d < 0 ? `متأخر ${-d} يومًا` : d === 0 ? 'اليوم' : d === 1 ? 'غدًا' : `${d} يومًا`; };
      const kpi = [['سندات قائمة', live.length], ['إجمالي القيمة (ر.س)', money(total)], ['تستحق خلال 30 يومًا', soon], ['متأخرة', over]];
      const html = `<h2>بيان سندات نافذ القائمة</h2><div class="lt-p">بيان بالسندات القائمة لدى شركة الأندية للرياضة عبر منصة نافذ حتى تاريخ اليوم</div>
<table class="report-table report-kpi"><thead><tr>${kpi.map(k => `<th>${k[0]}</th>`).join('')}</tr></thead><tbody><tr>${kpi.map(k => `<td>${k[1]}</td>`).join('')}</tr></tbody></table>
<table class="lt-tbl"><thead><tr><th>م</th><th>رقم السند</th><th>اسم المدين</th><th>العقد / أمر الشراء</th><th>القيمة (ر.س)</th><th>تاريخ الاستحقاق</th><th>المتبقي</th><th>الحالة</th></tr></thead><tbody>${live.length ? live.map((r, i) => `<tr><td class="nw">${i + 1}</td><td class="nw"><b>${E(r.number || '')}</b></td><td>${E(r.debtor || '—')}</td><td>${E([r.contract, r.po].filter(Boolean).join(' / ') || '—')}</td><td class="nw">${money(Number(r.amount || 0))}</td><td class="nw">${E(r.due || '—')}</td><td class="nw">${left(r)}</td><td>${E(r.status || '—')}</td></tr>`).join('') : '<tr><td colspan="8">لا توجد سندات قائمة</td></tr>'}</tbody></table>`;
      SCCPrint.open({ title: 'بيان سندات نافذ', system: 'متابعة القضايا', html, orientation: 'portrait', noDash: true, noSign: false });
    };
    $('#nfHost', root).addEventListener('click', e => {
      const t = e.target.closest('[data-tab]'); if (t) { nfState.tab = t.dataset.tab; nfDraw(root); return; }
      const r = e.target.closest('[data-nf]'); if (r) nfEdit(nfList().find(x => String(x.id) === r.dataset.nf));
    });
    $('#nfHost', root).addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-nf]')) { e.preventDefault(); e.target.click(); } });
    nfDraw(root);
  }
  function nfEdit(r) {
    const isNew = !r; r = r || {};
    const statuses = ['في الانتظار', 'معتمد', 'تحت التنفيذ', 'مسدد', 'ملغى', 'مرفوض'];
    const f = (k, l, t = 'text', extra = '') => `<label class="cv-f">${l}<input name="${k}" type="${t}" ${extra} value="${E(r[k] ?? (k === 'creditor' ? 'شركة الأندية للرياضة' : ''))}"></label>`;
    const d = document.createElement('dialog'); d.className = 'cv-dlg';
    d.innerHTML = `<form method="dialog" class="cv-dform" novalidate>
      <div class="cv-dh"><h3>${isNew ? 'إضافة سند' : 'تحديث السند'}</h3><button type="button" class="cv-x" data-x aria-label="إغلاق">✕</button></div>
      <div class="cv-grid2">${f('number', 'رقم السند', 'text', 'required inputmode="numeric" autocomplete="off"')}
        <label class="cv-f">الحالة<select name="status">${statuses.map(x => `<option ${x === (r.status || 'في الانتظار') ? 'selected' : ''}>${x}</option>`).join('')}</select></label></div>
      ${f('debtor', 'اسم المدين', 'text', 'required autocomplete="off"')}
      <div class="cv-grid2">${f('amount', 'القيمة (ريال)', 'number', 'required min="0.01" step="0.01"')}${f('due', 'تاريخ الاستحقاق', 'date', 'required')}</div>
      <details class="cv-more"><summary>تفاصيل إضافية (اختياري)</summary>
        <div class="cv-grid2">${f('contract', 'رقم العقد')}${f('po', 'أمر الشراء')}${f('department', 'الإدارة')}${f('created', 'تاريخ الإنشاء', 'date')}${f('national', 'الرقم الوطني الموحد', 'text', 'inputmode="numeric"')}${f('creditor', 'الدائن')}</div>
        ${f('reason', 'سبب الإنشاء')}${f('notes', 'ملاحظات')}
        <label class="cv-f">مرفق PDF (حتى 1 ميغابايت)<input type="file" accept="application/pdf" name="pdf"></label>
        ${r.pdf ? `<button type="button" class="cv-btn" data-dl>عرض المرفق الحالي</button>` : ''}
      </details>
      <p class="cv-msg" role="alert" hidden></p>
      <div class="cv-df"><button type="submit" class="cv-btn gold">حفظ</button><button type="button" class="cv-btn" data-x>إلغاء</button></div>
      ${r.updatedAt ? `<small class="cv-meta">آخر تحديث: ${E(String(r.updatedAt).slice(0, 10))}${r.updatedBy ? ' — ' + E(r.updatedBy) : ''}</small>` : ''}
    </form>`;
    document.body.append(d);
    d.addEventListener('close', () => d.remove());
    $$('[data-x]', d).forEach(b => b.onclick = () => d.close());
    const dl = $('[data-dl]', d); if (dl) dl.onclick = () => { const a = document.createElement('a'); a.href = r.pdf; a.download = 'nafith.pdf'; a.click(); };
    const msg = $('.cv-msg', d), fail = t => { msg.textContent = t; msg.hidden = false; };
    $('form', d).onsubmit = async ev => {
      ev.preventDefault();
      if (!currentUser) return;
      if (!can(isNew ? 'add' : 'edit')) return fail('لا تملك صلاحية ' + (isNew ? 'الإضافة' : 'التعديل'));
      const fd = new FormData(ev.target), v = {};
      ['number', 'debtor', 'national', 'creditor', 'amount', 'created', 'due', 'reason', 'contract', 'po', 'department', 'notes'].forEach(k => v[k] = String(fd.get(k) || '').trim());
      if (!v.number || !v.debtor || !v.due || !(Number(v.amount) > 0)) return fail('أكمل رقم السند والمدين والقيمة وتاريخ الاستحقاق');
      if (nfList().some(x => x.number === v.number && x.id !== r.id)) return fail('رقم السند مسجل مسبقًا');
      if (!v.created) v.created = r.created || todayStr();
      if (v.due < v.created) return fail('تاريخ الاستحقاق يسبق تاريخ الإنشاء');
      const file = fd.get('pdf'); let pdf = r.pdf || '';
      if (file && file.size) {
        if (file.type !== 'application/pdf') return fail('المرفق يجب أن يكون PDF');
        if (file.size > 1048576) return fail('حجم المرفق يتجاوز 1 ميغابايت');
        pdf = await new Promise((res, rej) => { const rd = new FileReader(); rd.onload = () => res(rd.result); rd.onerror = rej; rd.readAsDataURL(file); });
      }
      const item = { ...r, ...v, amount: Number(v.amount), status: fd.get('status'), pdf, id: r.id || 'nf-' + Date.now(), updatedAt: new Date().toISOString(), updatedBy: currentUser.name || '' };
      state.nafith = [...nfList().filter(x => x.id !== item.id), item];
      d.close(); renderNavCounts();
      await persist(false);
      renderView(currentView);
      toast(NF_ENDED.includes(item.status) ? 'تم الحفظ — نُقل السند إلى المنتهية' : 'تم حفظ السند', '✓');
    };
    d.showModal();
  }

  /* ───────── الجلسات القادمة: تنبيه التحديث ───────── */
  const origHearings = window.renderHearings;
  if (typeof origHearings === 'function') {
    window.renderHearings = function (root) {
      origHearings(root);
      $$('.panel', root).forEach(p => { if (/مواعيد سابقة/.test(p.textContent)) p.remove(); });
      const late = state.cases.filter(c => kindOf(c) === 'active' && c.hearingDate && diff(c.hearingDate) < 0).sort((a, b) => diff(a.hearingDate) - diff(b.hearingDate));
      if (!late.length) return;
      const box = document.createElement('section'); box.className = 'cv-late-box';
      box.innerHTML = `<h3>${svg(I.alert)} جلسات انقضت وتنتظر تحديثك <span>${late.length}</span></h3><p>حدّث تاريخ الجلسة القادمة وما تم في آخر جلسة.</p>
        <div class="cv-list">${late.map(caseRow).join('')}</div>`;
      root.insertBefore(box, root.children[1] || null);
      wireCaseList(box);
    };
  }

  /* ───────── ربط عام ───────── */
  Object.assign(window, { renderCases, drawCasesList, renderSettlements, drawSettlementsTable, renderNafith, renderClosed });
  window.SCCCases = { counts, kindOf, finality, diff, modalInit, settleModalInit, closeCase, reopenCase, LBL };
  const origRV = window.renderView;
  if (typeof origRV === 'function') window.renderView = function () { const r = origRV.apply(this, arguments); setTimeout(refreshAlerts, 400); return r; };
  window.SCCCases.urgentList = urgentList; window.SCCCases.refreshAlerts = refreshAlerts; window.SCCCases.stopSound = stopSound;
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refreshAlerts(); });
  setInterval(refreshAlerts, 60000);
  setTimeout(refreshAlerts, 1500);
  try { renderNavCounts(); } catch (_) { }
  /* لوحة القيادة رُسمت قبل تحميل هذه الوحدة؛ نعيد رسمها لتُحتسب المراحل بشكل صحيح */
  try { if (typeof currentView !== 'undefined' && currentView === 'dashboard' && typeof renderView === 'function') renderView('dashboard'); } catch (_) { }
})();
