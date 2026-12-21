/* واجهة الأعمال اليومية الجديدة (v33) — بسيطة وموجّهة للموظف.
   تعمل فوق نفس البيانات والمزامنة وسير العمل الموجود (tasks/users/proposedTasks/save/...). */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const G = n => { try { return (0, eval)(n); } catch (_) { return undefined; } };   // الوصول للمتغيرات العامة (let/const)
  let root, view = 'today', filterEmp = 'all', legacy = false, mounted = false;

  const ic = {
    check: '<path d="M5 12.5l4.2 4.2L19 7"/>',
    play: '<path d="M8 5.5v13l11-6.5z"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    alert: '<path d="M12 4l9 15.5H3z"/><path d="M12 10v4.5M12 17.5v.1"/>',
    users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.5-3.2 2.8-5 5.5-5s5 1.8 5.5 5"/><path d="M16 5.6a3 3 0 0 1 0 5.8M18.5 14.4c1.5.7 2.5 2.1 2.8 4.1"/>',
    inbox: '<path d="M4 13l2.4-7.2A2 2 0 0 1 8.3 4.5h7.4a2 2 0 0 1 1.9 1.3L20 13"/><path d="M4 13v5a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 18v-5h-4.5l-1 2h-5l-1-2z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    more: '<circle cx="5.5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18.5" cy="12" r="1.3"/>',
    home: '<path d="M4 11l8-6.5 8 6.5"/><path d="M6 10v9h12v-9"/>',
    list: '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><path d="M4.5 6.5h.1M4.5 12h.1M4.5 17.5h.1"/>',
    cloud: '<path d="M7 18a4 4 0 0 1-.5-7.97A6 6 0 0 1 18 9.5a4.5 4.5 0 0 1-.5 8.5z"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    out: '<path d="M10 5H6a1.5 1.5 0 0 0-1.5 1.5v11A1.5 1.5 0 0 0 6 19h4"/><path d="M14 8l4 4-4 4M18 12H9"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.3M12 18.2v2.3M3.5 12h2.3M18.2 12h2.3M6 6l1.6 1.6M16.4 16.4L18 18M6 18l1.6-1.6M16.4 7.6L18 6"/>'
  };
  const svg = (n, s = 20) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic[n] || ''}</svg>`;

  /* ───────── أدوات ───────── */
  const me = () => G('currentUser');
  const isAdmin = () => me()?.role === 'admin';
  const allTasks = () => G('tasks') || [];
  const closed = t => { try { return G('isClosed')(t); } catch (_) { return t.status === 'مغلقة'; } };
  const late = t => { try { return G('isLate')(t); } catch (_) { return false; } };
  const nameOf = id => { try { return G('empName')(id); } catch (_) { return id; } };
  const today = () => { try { return G('todayISO')(); } catch (_) { return new Date().toISOString().slice(0, 10); } };
  const firstName = n => String(n || '').trim().split(/\s+/)[0] || '';
  const dayDiff = iso => { if (!iso) return 0; return Math.round((new Date(iso + 'T12:00:00') - new Date(today() + 'T12:00:00')) / 864e5); };
  const riyadhHour = () => +new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Riyadh', hour: '2-digit', hourCycle: 'h23' }).format(new Date());
  const greet = () => { const h = riyadhHour(); return h < 5 ? 'مساء الخير' : h < 12 ? 'صباح الخير' : h < 17 ? 'طاب يومك' : 'مساء الخير'; };
  const dateLine = () => new Intl.DateTimeFormat('ar-SA-u-ca-gregory', { timeZone: 'Asia/Riyadh', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  function toast(m) {
    let t = $('#dwToast'); if (!t) { t = document.createElement('div'); t.id = 'dwToast'; document.body.appendChild(t); }
    t.textContent = m; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2600);
  }
  async function quiet(fn) { const a = window.alert; window.alert = m => toast(String(m)); try { return await fn(); } finally { window.alert = a; } }

  function dueChip(t) {
    if (closed(t)) return '';
    const d = dayDiff(t.due);
    if (t.status === 'بانتظار الاعتماد') return '';
    if (d < 0) return `<span class="dw-chip bad">${svg('alert', 14)} متأخرة ${Math.abs(d)} ${Math.abs(d) === 1 ? 'يوم' : 'أيام'}</span>`;
    if (d === 0) return `<span class="dw-chip warn">${svg('clock', 14)} اليوم</span>`;
    if (d === 1) return `<span class="dw-chip">${svg('clock', 14)} غدًا</span>`;
    return `<span class="dw-chip">${svg('clock', 14)} ${esc(t.due)}</span>`;
  }
  const stChip = t => {
    const s = (() => { try { return G('displayStatus')(t); } catch (_) { return t.status; } })();
    const cls = s === 'مغلقة' ? 'ok' : s === 'متأخرة' ? 'bad' : /انتظار/.test(s) ? 'wait' : s === 'قيد التنفيذ' ? 'go' : '';
    return `<span class="dw-st ${cls}">${esc(s)}</span>`;
  };
  const prio = t => ['حرجة', 'عاجلة', 'عالية'].includes(t.priority) ? 'hi' : t.priority === 'متوسطة' ? 'md' : 'lo';

  /* ───────── البطاقات ───────── */
  function card(t) {
    const mine = String(t.assignee) === String(me()?.id);
    const waiting = t.status === 'بانتظار الاعتماد';
    let act = '';
    if (isAdmin()) {
      act = waiting
        ? `<button class="dw-btn pri" data-a="approve">${svg('check', 18)} اعتماد</button><button class="dw-btn" data-a="return">إعادة للموظف</button>`
        : `<button class="dw-btn" data-a="detail">التفاصيل</button>`;
    } else if (mine && !waiting && !closed(t)) {
      act = t.status === 'جديدة'
        ? `<button class="dw-btn pri" data-a="start">${svg('play', 17)} ابدأ العمل</button><button class="dw-btn" data-a="update">${svg('edit', 17)} تحديث</button>`
        : `<button class="dw-btn" data-a="update">${svg('edit', 17)} تحديث</button><button class="dw-btn ok" data-a="close">${svg('check', 18)} أنجزتها</button>`;
    } else if (waiting) act = '<span class="dw-note">بانتظار اعتماد المدير…</span>';
    return `<article class="dw-card p-${prio(t)} ${late(t) ? 'is-late' : ''}" data-id="${esc(t.id)}">
      <div class="dw-card-top"><h4>${esc(t.title)}</h4>${stChip(t)}</div>
      <div class="dw-meta">${dueChip(t)}${isAdmin() ? `<span class="dw-chip who">${svg('users', 14)} ${esc(nameOf(t.assignee))}</span>` : ''}${t.externalWaiting ? '<span class="dw-chip">طرف خارجي</span>' : ''}${t.carry ? '<span class="dw-chip warn">مرحّلة</span>' : ''}</div>
      ${(t.updates && t.updates.length && !closed(t)) ? `<p class="dw-last">${esc(String((t.updates[t.updates.length - 1] || {}).text || '').slice(0, 110))}</p>` : ''}
      ${act ? `<div class="dw-actions">${act}</div>` : ''}</article>`;
  }
  const reqCard = r => `<article class="dw-card req"><div class="dw-card-top"><h4>${esc(r.title)}</h4><span class="dw-st wait">طلب بانتظار الاعتماد</span></div>${isAdmin() ? `<div class="dw-meta"><span class="dw-chip who">${svg('users', 14)} ${esc(r.requestedByName || nameOf(r.requestedBy))}</span></div>${r.desc ? `<p class="dw-last">${esc(r.desc)}</p>` : ''}<div class="dw-actions"><button class="dw-btn pri" data-r="ok" data-rid="${esc(r.id)}">${svg('check', 18)} اعتماد</button><button class="dw-btn" data-r="no" data-rid="${esc(r.id)}">رفض</button></div>` : '<p class="dw-last">سيظهر ضمن مهامك فور اعتماد المدير.</p>'}</article>`;

  const section = (title, list, cls = '', empty = '') => list.length
    ? `<section class="dw-sec ${cls}"><h3>${title}<b>${list.length}</b></h3><div class="dw-list">${list.join('')}</div></section>` : (empty ? `<div class="dw-empty">${empty}</div>` : '');

  /* ───────── العروض ───────── */
  function visibleTasks() {
    let a = allTasks();
    if (!isAdmin()) a = a.filter(t => String(t.assignee) === String(me()?.id));
    else if (filterEmp !== 'all') a = a.filter(t => String(t.assignee) === filterEmp);
    return a;
  }
  function stats(a) {
    const open = a.filter(t => !closed(t));
    return {
      late: open.filter(t => late(t) && t.status !== 'بانتظار الاعتماد').length,
      doing: open.filter(t => t.status === 'قيد التنفيذ' || t.status === 'بانتظار جهة أخرى').length,
      wait: open.filter(t => t.status === 'بانتظار الاعتماد').length,
      done: a.filter(t => closed(t) && new Date(t.closedAt || 0).getMonth() === new Date().getMonth()).length,
      open: open.length
    };
  }
  function hero(a) {
    const st = stats(a), total = st.open + st.done, pct = total ? Math.round(st.done / total * 100) : 0;
    const msg = st.late ? `عندك ${st.late} ${st.late === 1 ? 'مهمة متأخرة' : 'مهام متأخرة'} — ابدأ بها` : st.open ? `${st.open} ${st.open === 1 ? 'مهمة مفتوحة' : 'مهام مفتوحة'} اليوم` : 'لا توجد مهام مفتوحة — أحسنت!';
    return `<section class="dw-hero"><div><p class="dw-date">${esc(dateLine())}</p><h2>${greet()}${isAdmin() ? '' : '، ' + esc(firstName(me()?.name))}</h2><p class="dw-sub">${esc(msg)}</p></div>
      <div class="dw-pie" style="--p:${pct}"><div class="in"><b>${pct}%</b><span>إنجاز الشهر</span></div></div></section>
      <div class="dw-stats"><div class="s bad"><b>${st.late}</b><span>متأخرة</span></div><div class="s go"><b>${st.doing}</b><span>قيد التنفيذ</span></div><div class="s wait"><b>${st.wait}</b><span>بانتظار الاعتماد</span></div><div class="s ok"><b>${st.done}</b><span>منجزة بالشهر</span></div></div>`;
  }
  function addBox() {
    if (isAdmin()) {
      const emps = (G('employeeUsers') ? G('employeeUsers')() : []);
      return `<form class="dw-add" id="dwAdd"><input id="dwAddTitle" placeholder="مهمة جديدة… اكتب العنوان ثم أضف" autocomplete="off"><select id="dwAddWho" aria-label="الموظف">${emps.map(u => `<option value="${esc(u.id)}">${esc(u.name)}</option>`).join('')}</select><button class="dw-btn pri" type="submit">${svg('plus', 18)} إضافة</button></form>`;
    }
    return `<form class="dw-add" id="dwAdd"><input id="dwAddTitle" placeholder="ماذا ستنجز؟ اكتب المهمة واضغط إضافة" autocomplete="off"><button class="dw-btn pri" type="submit">${svg('plus', 18)} إضافة</button></form><p class="dw-hint">تُرسل مهمتك للمدير لاعتمادها ثم تظهر في قائمتك.</p>`;
  }
  function todayView() {
    const a = visibleTasks(), open = a.filter(t => !closed(t));
    const waiting = open.filter(t => t.status === 'بانتظار الاعتماد');
    const act = open.filter(t => t.status !== 'بانتظار الاعتماد');
    const L = act.filter(t => late(t)), T = act.filter(t => !late(t) && dayDiff(t.due) <= 0), U = act.filter(t => !late(t) && dayDiff(t.due) > 0);
    const reqs = (G('proposedTasks') || []).filter(r => r.status === 'بانتظار اعتماد المدير' && (isAdmin() || String(r.requestedBy) === String(me()?.id)));
    const sorter = (x, y) => (['حرجة', 'عاجلة', 'عالية', 'متوسطة', 'عادية'].indexOf(x.priority) - ['حرجة', 'عاجلة', 'عالية', 'متوسطة', 'عادية'].indexOf(y.priority));
    const emp = isAdmin() ? `<div class="dw-chips" role="tablist"><button class="${filterEmp === 'all' ? 'on' : ''}" data-emp="all">الكل</button>${(G('employeeUsers')() || []).map(u => `<button class="${filterEmp === String(u.id) ? 'on' : ''}" data-emp="${esc(u.id)}">${esc(firstName(u.name))}</button>`).join('')}</div>` : '';
    return hero(a) + addBox() + emp +
      section('متأخرة', L.sort(sorter).map(card), 'late') +
      section('مهام اليوم', T.sort(sorter).map(card)) +
      section('قادمة', U.sort((x, y) => String(x.due).localeCompare(String(y.due))).map(card)) +
      section(isAdmin() ? 'طلبات مهام بانتظار اعتمادك' : 'طلباتي بانتظار الاعتماد', reqs.map(reqCard), 'wait') +
      section('بانتظار اعتماد الإغلاق', waiting.map(card), 'wait') +
      (!act.length && !waiting.length && !reqs.length ? '<div class="dw-empty big">لا توجد مهام مفتوحة. أضف مهمة جديدة من الأعلى.</div>' : '');
  }
  function doneView() {
    const a = visibleTasks().filter(closed).sort((x, y) => String(y.closedAt || '').localeCompare(String(x.closedAt || ''))).slice(0, 60);
    return section('المنجزة مؤخرًا', a.map(t => `<article class="dw-card done" data-id="${esc(t.id)}"><div class="dw-card-top"><h4>${esc(t.title)}</h4><span class="dw-st ok">مغلقة</span></div><div class="dw-meta"><span class="dw-chip">${svg('check', 14)} ${esc(String(t.closedAt || '').slice(0, 10))}</span>${isAdmin() ? `<span class="dw-chip who">${esc(nameOf(t.assignee))}</span>` : ''}${t.quality ? `<span class="dw-chip">جودة ${esc(t.quality)}/5</span>` : ''}</div></article>`), '', 'لا توجد مهام منجزة بعد.');
  }
  function teamView() {
    const arr = G('monthTasks')(new Date().getMonth());
    return `<section class="dw-sec"><h3>الفريق</h3><div class="dw-team">${(G('employeeUsers')() || []).map(u => {
      const mine = allTasks().filter(t => String(t.assignee) === String(u.id)), s = stats(mine); let sc = 0; try { sc = G('employeeScore')(u.id, arr).score; } catch (_) { }
      return `<button class="dw-emp" data-emp="${esc(u.id)}"><span class="av">${esc(u.name.slice(0, 1))}</span><b>${esc(u.name)}</b><small>${esc(u.title || '')}</small><div class="mini"><i class="bad">${s.late}<em>متأخرة</em></i><i>${s.open}<em>مفتوحة</em></i><i class="ok">${s.done}<em>منجزة</em></i></div><div class="bar"><u style="width:${Math.min(100, sc)}%"></u></div><small>مؤشر الأداء ${sc}%</small></button>`;
    }).join('')}</div></section>`;
  }
  function moreView() {
    return `<section class="dw-sec"><h3>المزيد</h3><div class="dw-menu">
      ${isAdmin() ? `<button data-m="legacy">${svg('gear')}<span><b>الإدارة المتقدمة</b><small>التقارير، الأهداف، المتكررة، المستخدمون، سجل العمليات</small></span></button>` : ''}
      <button data-m="platform">${svg('home')}<span><b>العودة للمنصة</b><small>الصفحة الرئيسية</small></span></button>
      <button data-m="logout">${svg('out')}<span><b>تسجيل الخروج</b><small>${esc(me()?.name || '')}</small></span></button></div></section>`;
  }

  function badge() {
    const n = isAdmin() ? ((G('proposedTasks') || []).filter(r => r.status === 'بانتظار اعتماد المدير').length + allTasks().filter(t => t.status === 'بانتظار الاعتماد').length) : 0;
    return n ? `<em class="bdg">${n}</em>` : '';
  }
  function shell(body) {
    const tabs = [['today', 'اليوم', 'home'], ['done', 'المنجزة', 'check']];
    if (isAdmin()) tabs.push(['team', 'الفريق', 'users']);
    tabs.push(['more', 'المزيد', 'more']);
    const nav = tabs.map(([k, l, i]) => `<button class="${view === k ? 'on' : ''}" data-v="${k}">${svg(i, 21)}<span>${l}</span>${k === 'today' ? badge() : ''}</button>`).join('');
    return `<header class="dw-top"><div class="dw-brand"><span class="lg">${svg('check', 20)}</span><div><b>أعمالي اليومية</b><small>${esc(me()?.name || '')} · ${esc(me()?.title || '')}</small></div></div>
      <nav class="dw-tabs" aria-label="التنقل">${nav}</nav>
      <span class="dw-sync" data-daily-sync><i class="sync-dot"></i><span>جارٍ التحقق…</span></span></header>
      <main class="dw-main">${body}</main><nav class="dw-bottom" aria-label="التنقل">${nav}</nav>`;
  }

  function render() {
    if (!me()) return;
    if (!root) {
      root = document.createElement('div'); root.id = 'dw33'; root.dir = 'rtl'; document.body.appendChild(root);
      root.addEventListener('click', onClick); root.addEventListener('submit', onSubmit);
    }
    document.body.classList.add('dw33-on');
    document.body.classList.toggle('dw33-legacy', legacy);
    const keepY = scrollY, focused = document.activeElement && document.activeElement.id === 'dwAddTitle' ? document.getElementById('dwAddTitle').value : null;
    const body = view === 'done' ? doneView() : view === 'team' && isAdmin() ? teamView() : view === 'more' ? moreView() : todayView();
    root.innerHTML = shell(body);
    if (focused !== null) { const i = $('#dwAddTitle'); if (i) { i.value = focused; i.focus(); } }
    scrollTo(0, keepY);
    mounted = true;
  }

  /* ───────── التفاعل ───────── */
  const byId = id => allTasks().find(t => String(t.id) === String(id));
  function start(t) {
    const stamp = G('nowISO')();
    t.status = 'قيد التنفيذ'; if (!t.startedAt) t.startedAt = stamp; if (!t.firstResponseAt) t.firstResponseAt = stamp;
    t.workflowRevision = (Number(t.workflowRevision) || 0) + 1; t.lastActivity = stamp; t.updatedAt = stamp;
    (t.updates || (t.updates = [])).push({ id: 'evt' + Date.now().toString(36), at: stamp, user: me().name, type: 'update', text: 'بدأ العمل على المهمة', status: 'قيد التنفيذ' });
    G('logAction')('بدء مهمة', t, 'قيد التنفيذ'); G('save')(); G('renderAll')(); toast('بدأت العمل ✓');
  }
  async function onClick(e) {
    const b = e.target.closest('button'); const cardEl = e.target.closest('.dw-card[data-id]');
    if (b && b.dataset.v) { view = b.dataset.v; if (view !== 'today') filterEmp = 'all'; render(); scrollTo(0, 0); return; }
    if (b && b.dataset.emp) { filterEmp = b.dataset.emp; view = 'today'; render(); return; }
    if (b && b.dataset.m) {
      if (b.dataset.m === 'legacy') { legacy = true; render(); scrollTo(0, 0); }
      if (b.dataset.m === 'platform') location.href = '../../index.html';
      if (b.dataset.m === 'logout') G('logout')();
      return;
    }
    if (b && b.dataset.r) {
      const r = (G('proposedTasks') || []).find(x => String(x.id) === b.dataset.rid); if (!r) return;
      await quiet(() => b.dataset.r === 'ok' ? G('approveProposedTask')(r.id) : G('rejectProposedTask')(r.id)); return;
    }
    if (b && b.dataset.a && cardEl) {
      const t = byId(cardEl.dataset.id); if (!t) return;
      const a = b.dataset.a;
      if (a === 'start') return start(t);
      if (a === 'update') return G('openUpdate')(t.id);
      if (a === 'close') return G('openClose')(t.id);
      if (a === 'detail') return G('openDetail')(t.id);
      if (a === 'approve') return G('approveTask')(t.id);
      if (a === 'return') return G('returnTask')(t.id);
      return;
    }
    if (cardEl && !b) { const t = byId(cardEl.dataset.id); if (t) G('openDetail')(t.id); }
  }
  async function onSubmit(e) {
    if (e.target.id !== 'dwAdd') return;
    e.preventDefault();
    const title = $('#dwAddTitle').value.trim(); if (!title) { $('#dwAddTitle').focus(); return; }
    if (isAdmin()) {
      const who = $('#dwAddWho').value;
      try { G('fillAssignees')(); } catch (_) { }
      $('#fTitle').value = title; $('#fAssignee').value = who;
      const before = allTasks().length;
      await quiet(() => G('createTask')());
      if (allTasks().length > before) toast('تمت إضافة المهمة وإسنادها');
    } else {
      G('openEmployeeTaskRequest')();
      const p = $('#pTitle'); if (!p) return; p.value = title;
      const before = (G('proposedTasks') || []).length;
      await quiet(() => G('submitEmployeeTaskRequest')());
      if ((G('proposedTasks') || []).length > before) toast('أُرسلت للمدير لاعتمادها');
      else try { G('closeActionModal')(); } catch (_) { }
    }
    view = 'today'; render();
    const i = $('#dwAddTitle'); if (i) i.value = '';
  }

  /* ───────── دخول موحّد من حساب المنصة ───────── */
  const norm = s => String(s || '').replace(/[\u064B-\u065F\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim().toLowerCase();
  function platformUser() {
    try { return window.SCC_CURRENT_USER || JSON.parse(sessionStorage.getItem('scc-v17-current-user') || 'null') || JSON.parse(localStorage.getItem('scc-v17-remember') || 'null'); } catch (_) { return null; }
  }
  function matchDaily(pu) {
    if (!pu) return null;
    const us = (G('users') || []).filter(u => u.active !== false);
    if (pu.role === 'admin') return us.find(u => u.role === 'admin') || null;
    const n = norm(pu.name), un = norm(pu.username), emps = us.filter(u => u.role === 'employee');
    return emps.find(u => norm(u.name) === n || norm(u.username) === un || norm(u.username) === n) ||
      emps.find(u => { const a = norm(u.name); return n.length > 2 && (a.includes(n) || n.includes(a)); }) || null;
  }
  function autoLogin() {
    if (me()) return;
    const f = matchDaily(platformUser()); if (!f) return;
    try { (0, eval)('(u=>{currentUser=u})')(f); } catch (_) { return; }
    try { sessionStorage.setItem('dailyUser', f.id); } catch (_) { }
    $('#login')?.classList.add('hidden'); $('#publicHome')?.classList.add('hidden');
    try { G('applyRole')(); G('renderAll')(); } catch (_) { }
  }

  /* ───────── التنسيق ───────── */
  const css = `
body.dw33-on{background:#eef1f5!important;color:#16202b!important;font-family:Cairo,Tahoma,Arial,sans-serif!important;overflow-x:hidden}
body.dw33-on .public-home,body.dw33-on .login{display:none!important}
body.dw33-on:not(.dw33-legacy) .app,body.dw33-on:not(.dw33-legacy) .fab,body.dw33-on:not(.dw33-legacy) .mobile-nav{display:none!important}
body.dw33-on.dw33-legacy #dw33>:not(.dw-back){display:none!important}
#dw33{display:none}body.dw33-on #dw33{display:block;min-height:100vh;color:#16202b}
#dw33 *{box-sizing:border-box;font-family:inherit}
#dw33 button,#dw33 select,#dw33 input{color:#16202b}
.dw-top .dw-tabs button{color:#cdd5dd!important}#dw33 .dw-top .dw-tabs button.on{color:#1b2128!important}#dw33 .dw-bottom button{color:#66727e}#dw33 .dw-bottom button.on{color:#1b2128}
.dw-chips button.on{color:#fff!important}
.dw-btn.ok{color:#fff!important}
.dw-top{position:sticky;top:0;z-index:30;display:flex;align-items:center;gap:14px;padding:10px 18px;background:#1b2128;color:#fff;box-shadow:0 2px 14px rgba(0,0,0,.18)}
.dw-brand{display:flex;align-items:center;gap:10px;min-width:0}.dw-brand .lg{width:38px;height:38px;border-radius:12px;background:linear-gradient(135deg,#ffd200,#f2b300);color:#1b2128;display:grid;place-items:center;flex:none}
.dw-brand b{display:block;font-size:16px;font-weight:900}.dw-brand small{display:block;font-size:11.5px;opacity:.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:200px}
.dw-tabs{display:flex;gap:4px;margin-inline-start:auto}.dw-tabs button{position:relative;display:flex;align-items:center;gap:7px;padding:9px 14px;border:0;border-radius:11px;background:transparent;color:#cdd5dd;font:700 14px inherit;cursor:pointer}
.dw-tabs button.on{background:#ffd200;color:#1b2128}.dw-tabs button:hover:not(.on){background:rgba(255,255,255,.08)}
.bdg{position:absolute;top:2px;inset-inline-start:2px;min-width:18px;height:18px;border-radius:9px;background:#e5484d;color:#fff;font:800 11px/18px inherit;text-align:center;font-style:normal;padding:0 4px}
.dw-sync{display:inline-flex;align-items:center;gap:7px;padding:6px 11px;border-radius:99px;background:rgba(255,255,255,.08);font-size:11.5px;font-weight:700;white-space:nowrap}
.dw-sync .sync-dot{width:8px;height:8px;border-radius:50%;background:#2ec47f;box-shadow:0 0 0 3px rgba(46,196,127,.25)}.dw-sync.offline .sync-dot{background:#f0a23b;box-shadow:0 0 0 3px rgba(240,162,59,.25)}
.dw-main{max-width:880px;margin:0 auto;padding:18px 16px 110px}
.dw-hero{display:flex;align-items:center;justify-content:space-between;gap:14px;background:linear-gradient(135deg,#1b2128,#2a323b);color:#fff;border-radius:22px;padding:20px 22px;box-shadow:0 10px 30px rgba(20,28,38,.18)}
.dw-hero h2{margin:2px 0 4px;font-size:25px;font-weight:900}.dw-date{margin:0;font-size:12.5px;opacity:.7}.dw-sub{margin:0;font-size:14.5px;color:#ffe36b;font-weight:700}
.dw-pie{--p:0;flex:none;width:96px;height:96px;border-radius:50%;background:conic-gradient(#ffd200 calc(var(--p)*1%),rgba(255,255,255,.14) 0);display:grid;place-items:center;position:relative}
.dw-pie::before{content:'';position:absolute;inset:9px;border-radius:50%;background:#222a32}.dw-pie .in{position:relative;text-align:center;line-height:1.2}.dw-pie b{display:block;font-size:21px;font-weight:900}.dw-pie span{display:block;font-size:9.5px;opacity:.75}
.dw-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:12px 0 16px}.dw-stats .s{background:#fff;border-radius:16px;padding:12px 8px;text-align:center;border:1px solid #e1e6ec}
.dw-stats b{display:block;font-size:24px;font-weight:900}.dw-stats span{font-size:12px;color:#5b6773;font-weight:700}.dw-stats .bad b{color:#d93036}.dw-stats .go b{color:#1d70d8}.dw-stats .wait b{color:#c77700}.dw-stats .ok b{color:#168a55}
.dw-add{display:flex;gap:8px;background:#fff;border:2px solid #ffd200;border-radius:18px;padding:8px;box-shadow:0 6px 18px rgba(255,210,0,.18)}
.dw-add input{flex:1;min-width:0;border:0;outline:0;background:transparent;font:700 16px inherit;color:#16202b;padding:10px 12px}.dw-add select{border:1px solid #d5dbe2;border-radius:12px;background:#f7f9fb;font:700 14px inherit;padding:0 10px;max-width:150px}
.dw-hint{margin:6px 6px 0;font-size:12px;color:#66727e}
.dw-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:42px;padding:0 16px;border-radius:12px;border:1.5px solid #cfd6de;background:#fff;color:#1b2128;font:800 14px inherit;cursor:pointer;white-space:nowrap}
.dw-btn:hover{background:#f2f5f8}.dw-btn.pri{background:#ffd200;border-color:#ffd200}.dw-btn.pri:hover{background:#f5c800}.dw-btn.ok{background:#168a55;border-color:#168a55;color:#fff}.dw-btn.ok:hover{background:#127a4a}
.dw-chips{display:flex;gap:8px;overflow-x:auto;padding:12px 2px 2px;scrollbar-width:none}.dw-chips button{flex:none;padding:8px 16px;border-radius:99px;border:1.5px solid #cfd6de;background:#fff;font:800 13px inherit;cursor:pointer}.dw-chips button.on{background:#1b2128;color:#fff;border-color:#1b2128}
.dw-sec{margin-top:20px}.dw-sec h3{display:flex;align-items:center;gap:8px;margin:0 2px 10px;font-size:16px;font-weight:900}.dw-sec h3 b{background:#dfe5ec;border-radius:99px;font-size:12px;padding:1px 9px}
.dw-sec.late h3{color:#d93036}.dw-sec.late h3 b{background:#fde0e1;color:#d93036}.dw-sec.wait h3{color:#a96500}.dw-sec.wait h3 b{background:#fdecc9}
.dw-list{display:grid;gap:10px}
.dw-card{position:relative;background:#fff;border:1px solid #e1e6ec;border-radius:18px;padding:14px 16px 14px 16px;border-inline-start:5px solid #c7d0da;cursor:pointer;transition:box-shadow .15s,transform .15s}
.dw-card:hover{box-shadow:0 8px 22px rgba(20,28,38,.1)}.dw-card.p-hi{border-inline-start-color:#e5484d}.dw-card.p-md{border-inline-start-color:#f0a23b}.dw-card.p-lo{border-inline-start-color:#7aa7e0}
.dw-card.is-late{background:#fff8f8}.dw-card.req{border-style:dashed;border-inline-start-color:#f0a23b;cursor:default}.dw-card.done{opacity:.85;border-inline-start-color:#2ec47f}
.dw-card-top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}.dw-card h4{margin:0;font-size:16px;font-weight:800;line-height:1.5}
.dw-st{flex:none;padding:3px 11px;border-radius:99px;background:#e9edf2;color:#44505c;font-size:12px;font-weight:800}.dw-st.go{background:#dcecff;color:#1457b0}.dw-st.ok{background:#d9f3e6;color:#127a4a}.dw-st.bad{background:#fde0e1;color:#c02a30}.dw-st.wait{background:#fdecc9;color:#946000}
.dw-meta{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.dw-chip{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:99px;background:#f0f3f7;color:#44505c;font-size:12px;font-weight:700}
.dw-chip.bad{background:#fde0e1;color:#c02a30}.dw-chip.warn{background:#fdecc9;color:#946000}.dw-chip.who{background:#e8eefc;color:#2c4ea0}
.dw-last{margin:8px 0 0;font-size:13px;color:#5b6773;line-height:1.6}.dw-note{font-size:13px;color:#946000;font-weight:800}
.dw-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.dw-actions .dw-btn{flex:1 1 130px}
.dw-empty{margin:18px 0;padding:16px;text-align:center;color:#66727e;font-weight:700}.dw-empty.big{background:#fff;border:2px dashed #cfd6de;border-radius:18px;padding:34px 16px}
.dw-team{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}.dw-emp{display:flex;flex-direction:column;gap:4px;text-align:right;background:#fff;border:1px solid #e1e6ec;border-radius:18px;padding:14px;cursor:pointer;font:inherit}
.dw-emp:hover{box-shadow:0 8px 22px rgba(20,28,38,.1)}.dw-emp .av{width:42px;height:42px;border-radius:14px;background:#ffd200;display:grid;place-items:center;font-weight:900;font-size:18px;margin-bottom:4px}.dw-emp b{font-size:15px}.dw-emp small{color:#66727e}
.dw-emp .mini{display:flex;gap:14px;margin:8px 0}.dw-emp .mini i{font-style:normal;font-size:19px;font-weight:900}.dw-emp .mini em{display:block;font-style:normal;font-size:11px;color:#66727e;font-weight:700}.dw-emp .mini .bad{color:#d93036}.dw-emp .mini .ok{color:#168a55}
.dw-emp .bar{height:7px;border-radius:9px;background:#e6ebf1;overflow:hidden}.dw-emp .bar u{display:block;height:100%;background:linear-gradient(90deg,#ffd200,#2ec47f);border-radius:9px}
.dw-menu{display:grid;gap:10px}.dw-menu button{display:flex;align-items:center;gap:14px;text-align:right;background:#fff;border:1px solid #e1e6ec;border-radius:16px;padding:14px 16px;cursor:pointer;font:inherit}
.dw-menu button svg{flex:none;color:#1b2128}.dw-menu b{display:block;font-size:15px}.dw-menu small{color:#66727e}
.dw-bottom{display:none}
.dw-back{position:fixed;top:12px;inset-inline-start:12px;z-index:9999;padding:10px 18px;border-radius:12px;border:0;background:#ffd200;color:#1b2128;font:800 14px Cairo,Tahoma,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.25);cursor:pointer}
#dwToast{position:fixed;bottom:90px;left:50%;transform:translate(-50%,20px);background:#1b2128;color:#fff;padding:11px 20px;border-radius:14px;font:700 14px Cairo,Tahoma,sans-serif;opacity:0;pointer-events:none;transition:.25s;z-index:99999}#dwToast.show{opacity:1;transform:translate(-50%,0)}
body.dw33-on .modal-card{background:#fff;color:#16202b;border-radius:20px}body.dw33-on .modal-card .field label{color:#16202b;font-weight:800}
body.dw33-on .modal-card input,body.dw33-on .modal-card select,body.dw33-on .modal-card textarea{background:#f7f9fb;color:#16202b;border:1.5px solid #cfd6de;border-radius:12px;font-size:15px}
body.dw33-on .modal-head h3{color:#16202b}body.dw33-on .modal{z-index:10000}
@media(max-width:760px){
 .dw-top{padding:9px 12px}.dw-tabs{display:none}.dw-sync{margin-inline-start:auto}.dw-brand small{max-width:140px}
 .dw-main{padding:14px 12px 120px}.dw-hero{padding:16px}.dw-hero h2{font-size:21px}.dw-pie{width:82px;height:82px}.dw-pie::before{inset:8px}.dw-pie b{font-size:18px}.dw-pie span{font-size:9px}
 .dw-stats{grid-template-columns:repeat(2,1fr)}
 .dw-bottom{display:flex;position:fixed;bottom:0;inset-inline:0;z-index:40;background:#fff;border-top:1px solid #dfe5ec;padding:6px 6px calc(6px + env(safe-area-inset-bottom));box-shadow:0 -6px 20px rgba(20,28,38,.08)}
 .dw-bottom button{position:relative;flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;padding:7px 2px;border:0;border-radius:12px;background:transparent;color:#66727e;font:800 11.5px inherit;cursor:pointer}.dw-bottom button.on{color:#1b2128;background:#fff3b3}
 .dw-add{flex-wrap:wrap}.dw-add input{flex:1 1 100%}.dw-add .dw-btn,.dw-add select{flex:1}
 #dwToast{bottom:96px}
}
@media print{#dw33{display:none!important}}
`;
  const st = document.createElement('style'); st.id = 'dw33-css'; st.textContent = css; document.head.appendChild(st);

  /* ───────── التركيب ───────── */
  function addBackButton() {
    if ($('.dw-back')) return;
    const b = document.createElement('button'); b.className = 'dw-back'; b.textContent = '← الواجهة الجديدة';
    b.onclick = () => { legacy = false; render(); scrollTo(0, 0); };
    root.appendChild(b);
  }
  const _render = render;
  render = function () { _render(); if (legacy) addBackButton(); };

  function hook() {
    const prev = window.renderAll;
    if (typeof prev === 'function' && !prev.__dw33) {
      const w = function () { const r = prev.apply(this, arguments); try { render(); } catch (e) { console.error('dw33', e); } return r; };
      w.__dw33 = true; window.renderAll = w;
    }
  }
  hook();
  window.DW33 = { render, setView: v => { view = v; render(); } };
  const boot = () => { hook(); autoLogin(); if (me() && !mounted) render(); };
  if (document.readyState === 'complete') setTimeout(boot, 0); else addEventListener('load', () => setTimeout(boot, 0));
})();
