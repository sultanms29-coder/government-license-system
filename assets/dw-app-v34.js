/* خلية العمل — نظام متابعة الأعمال اليومية (v34)
 * محرك واحد نظيف: بيانات + سير عمل + مزامنة + واجهة + لوحة متابعة بالرسوم المتحركة.
 * متوافق مع البيانات القديمة (نفس مفاتيح التخزين ونفس سجل app_state: alandiyah-daily-work). */
(() => {
  'use strict';
  const WS = 'alandiyah-daily-work';
  const K = { users: 'dailyUsersV21', tasks: 'dailyTasksV2', audit: 'dailyAuditV2', props: 'dailyProposedTasksV23', rec: 'dailyRecurringV2', notes: 'dailyManagerNotes', goals: 'dailyMonthlyGoals', winners: 'dailyMonthlyWinnersV24', tomb: 'dailyTaskTombstonesV281851', dtomb: 'dailyUserTombstonesV281870' };
  const DIRTY = 'dwDirtyV34', CFGKEY = 'srco-daily-work-supabase-cfg', MASTER = 'scc-v11-supabase-master';

  /* تخزين مرن: عند امتلاء ذاكرة المتصفح لا تتعطل الشاشة ولا الرفع للسحابة */
  const MEM = {}; let lowStore = false, lowWarned = false;
  function freeSafe() { let n = 0; for (const k of ['srco-utilities-local-backup', 'scc-prayer-times-cache']) { try { if (localStorage.getItem(k) != null) { localStorage.removeItem(k); n++; } } catch (_) { } } return n; }
  function biggestKey() { try { let b = ['', 0]; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i), l = (k.length + (localStorage.getItem(k) || '').length) * 2; if (l > b[1]) b = [k, l]; } return b[0] ? b[0].replace(/^srco-|^scc-/, '') + ' ' + (b[1] / 1048576).toFixed(1) + 'MB' : ''; } catch (_) { return ''; } }
  function lsw(k, v) { try { localStorage.setItem(k, v); delete MEM[k]; return true; } catch (_) { try { freeSafe(); localStorage.setItem(k, v); delete MEM[k]; return true; } catch (_2) { MEM[k] = v; lowStore = true; return false; } } }
  const isDirty = () => { try { return Object.prototype.hasOwnProperty.call(MEM, DIRTY) || localStorage.getItem(DIRTY) === '1'; } catch (_) { return Object.prototype.hasOwnProperty.call(MEM, DIRTY); } };
  const setDirty = () => { lsw(DIRTY, '1'); };
  const clearDirty = () => { delete MEM[DIRTY]; try { localStorage.removeItem(DIRTY); } catch (_) { } };
  const PUBLIC_CFG = { projectUrl: 'https://jpoijlgrfsctritfpbrp.supabase.co', anonKey: 'sb_publishable_dgqd0XKp02TfZqw_DyUZNQ_vTe--SXX' };
  const OPEN_STATES = ['جديدة', 'قيد التنفيذ', 'بانتظار جهة أخرى', 'معلقة'];
  const PRIO = ['عالية', 'متوسطة', 'منخفضة'];

  /* ───────────── أدوات عامة ───────────── */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const parse = v => { try { return JSON.parse(v); } catch (_) { return null; } };
  const stable = v => { try { return JSON.stringify(v); } catch (_) { return ''; } };
  const nowISO = () => new Date().toISOString();
  const fmtDay = d => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh' }).format(d);
  const today = () => fmtDay(new Date());
  const dayOf = iso => iso ? fmtDay(new Date(iso)) : '';
  const addDays = (ymd, n) => { const d = new Date(ymd + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const diffDays = (a, b) => Math.round((new Date(a + 'T12:00:00Z') - new Date(b + 'T12:00:00Z')) / 864e5);
  const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const nf = new Intl.NumberFormat('ar-SA-u-nu-latn');
  const fmtDate = ymd => ymd ? new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { timeZone: 'Asia/Riyadh', day: 'numeric', month: 'short' }).format(new Date(ymd + 'T12:00:00Z')) : '';
  const fmtTime = iso => iso ? new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { timeZone: 'Asia/Riyadh', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: true }).format(new Date(iso)) : '';
  const hhmm = d => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Riyadh', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d);
  const firstName = n => String(n || '').trim().split(/\s+/)[0] || '';
  const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const norm = s => String(s || '').replace(/[\u064B-\u065F\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim().toLowerCase();
  const durText = ms => {
    const m = Math.max(0, Math.round(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60);
    if (d) return `${d} ${d === 1 ? 'يوم' : d === 2 ? 'يومان' : d <= 10 ? 'أيام' : 'يومًا'}${h ? ' و' + h + ' س' : ''}`;
    if (h) return `${h} ساعة${m % 60 ? ' و' + (m % 60) + ' د' : ''}`;
    return `${m || 1} دقيقة`;
  };

  /* ───────────── الحالة والتخزين ───────────── */
  const S = { users: [], tasks: [], audit: [], props: [], rec: [], notes: [], goals: {}, winners: [], tomb: {}, dtomb: {} };
  let me = null, view = 'dashboard', filters = { status: 'open', emp: 'all', q: '', prio: 'all' }, repPeriod = 'month', repEmp = 'all', applying = false;

  function loadAll() {
    S.users = parse(localStorage.getItem(K.users)) || [];
    S.tasks = parse(localStorage.getItem(K.tasks)) || [];
    S.audit = parse(localStorage.getItem(K.audit)) || [];
    S.props = parse(localStorage.getItem(K.props)) || [];
    S.rec = parse(localStorage.getItem(K.rec)) || [];
    S.notes = parse(localStorage.getItem(K.notes)) || [];
    S.goals = parse(localStorage.getItem(K.goals)) || {};
    S.winners = parse(localStorage.getItem(K.winners)) || [];
    S.tomb = parse(localStorage.getItem(K.tomb)) || {};
    S.dtomb = parse(localStorage.getItem(K.dtomb)) || {};
    normalizeAll();
  }
  function normalizeAll() {
    if (!Array.isArray(S.users)) S.users = [];
    S.users.forEach(u => { delete u.password; if (u.active === undefined) u.active = true; });
    if (!S.users.some(u => u.role === 'admin')) S.users.unshift({ id: 'admin', username: 'مدير النظام', name: 'مدير النظام', role: 'admin', title: 'صلاحية كاملة', active: true });
    S.tasks = (Array.isArray(S.tasks) ? S.tasks : []).filter(t => t && t.id != null && !S.tomb[String(t.id)]);
    S.tasks.forEach(t => {
      if (!t.title) t.title = 'مهمة بدون عنوان';
      if (!t.status) t.status = 'جديدة';
      if (t.status === 'مغلقة') { t.finalClosure = true; if (!t.closedAt) t.closedAt = t.reviewedAt || t.updatedAt || t.createdAt || nowISO(); if (!t.closedOn) t.closedOn = dayOf(t.closedAt); }
      if (!Array.isArray(t.updates)) t.updates = [];
      if (!t.createdAt) t.createdAt = t.updatedAt || nowISO();
    });
    S.props = Array.isArray(S.props) ? S.props : [];
    S.audit = Array.isArray(S.audit) ? S.audit : [];
  }
  function persist() {
    const put = (k, v) => { if (!lsw(k, v)) lowStore = true; };
    lowStore = false;
    put(K.users, stable(S.users)); put(K.tasks, stable(S.tasks));
    put(K.audit, stable(S.audit.slice(0, lowStore ? 100 : 600))); put(K.props, stable(S.props));
    put(K.rec, stable(S.rec)); put(K.notes, stable(S.notes));
    put(K.goals, stable(S.goals)); put(K.winners, stable(S.winners));
    put(K.tomb, stable(S.tomb)); put(K.dtomb, stable(S.dtomb));
    if (lowStore && !lowWarned) { lowWarned = true; toast('ذاكرة الجهاز ممتلئة — مهامك محفوظة وتُرفع للسحابة. اضغط هنا للتنظيف' + (biggestKey() ? ' · أكبر مستهلك: ' + biggestKey() : '')); setTimeout(() => { const t = document.getElementById('dwToast'); if (t) { t.style.pointerEvents = 'auto'; t.style.cursor = 'pointer'; t.onclick = () => window.sccStorageCleaner && window.sccStorageCleaner(); } }, 50); }
  }
  const snapshot = () => ({ users: S.users, monthlyWinners: S.winners, tasks: S.tasks, auditLog: S.audit, recurring: S.rec, managerNotes: S.notes, monthlyGoals: S.goals, proposedTasks: S.props, tombstones: S.tomb, deletedUsers: S.dtomb });
  function commit() { persist(); setDirty(); schedulePush(); render(); }
  function logA(action, t, detail = '') {
    S.audit.unshift({ id: uid('a'), at: nowISO(), user: me?.name || 'النظام', action, taskId: t?.id ?? null, title: t?.title || '', detail });
    S.audit = S.audit.slice(0, 600);
  }
  function touch(t, type, text, status) {
    const stamp = nowISO();
    t.workflowRevision = (Number(t.workflowRevision) || 0) + 1; t.lastActivity = stamp; t.updatedAt = stamp;
    (t.updates || (t.updates = [])).push({ id: uid('e'), at: stamp, user: me?.name || 'النظام', type, text, status: status || t.status });
  }

  /* ───────────── دوال المهام ───────────── */
  const userById = id => S.users.find(u => String(u.id) === String(id));
  const nameOf = id => userById(id)?.name || 'موظف غير معروف';
  const employees = () => S.users.filter(u => u.role !== 'admin' && u.active !== false);
  const isAdmin = () => me?.role === 'admin';
  const isClosed = t => t.status === 'مغلقة';
  const isOpen = t => !isClosed(t);
  const hasDeadline = t => !!t.due && !t.autoRegisteredDate;
  const isLate = t => isOpen(t) && t.status !== 'بانتظار الاعتماد' && hasDeadline(t) && t.due < today();
  const lastTouch = t => Date.parse(t.lastActivity || t.updatedAt || t.createdAt) || 0;
  const isStale = t => isOpen(t) && t.status !== 'بانتظار الاعتماد' && !isLate(t) && (Date.now() - lastTouch(t)) > 3 * 864e5;
  const isWaitingApproval = t => t.status === 'بانتظار الاعتماد';
  const myTasks = () => S.tasks.filter(t => String(t.assignee) === String(me?.id));
  const scope = () => isAdmin() ? S.tasks : myTasks();
  const mayAct = t => isAdmin() || String(t.assignee) === String(me?.id);
  const prioRank = p => ({ حرجة: 0, عاجلة: 0, عالية: 1, متوسطة: 2, منخفضة: 3 }[p] ?? 2);
  const needsApproval = t => t.approvalRequired !== false && userById(t.assignee)?.role !== 'admin';
  function displayStatus(t) { return isLate(t) && t.status !== 'بانتظار جهة أخرى' ? 'متأخرة' : t.status; }
  const monthKey = d => (d || today()).slice(0, 7);
  function closedBetween(a, b, list = S.tasks) { return list.filter(t => isClosed(t) && (t.closedOn || dayOf(t.closedAt)) >= a && (t.closedOn || dayOf(t.closedAt)) <= b); }
  const onTime = t => !hasDeadline(t) || (t.closedOn || dayOf(t.closedAt)) <= t.due;
  const weightOf = t => Number(t.weight) || 2;
  function empStats(id, a, b) {
    const mine = S.tasks.filter(t => String(t.assignee) === String(id));
    const done = closedBetween(a, b, mine);
    const open = mine.filter(isOpen);
    const q = done.map(t => Number(t.quality) || 4);
    const pts = done.reduce((s, t) => s + weightOf(t) * ((Number(t.quality) || 4) / 4) + (onTime(t) ? 1 : 0), 0);
    return {
      open: open.length, late: open.filter(isLate).length, waiting: open.filter(isWaitingApproval).length, done: done.length,
      onTime: done.length ? Math.round(100 * done.filter(onTime).length / done.length) : null,
      quality: q.length ? +(q.reduce((x, y) => x + y, 0) / q.length).toFixed(1) : null, points: Math.round(pts * 10) / 10
    };
  }

  /* ───────────── سير العمل (كل الانتقالات في مكان واحد) ───────────── */
  const need = (c, m) => { if (!c) { toast(m); return false; } return true; };
  const W = {
    create(f) {
      if (!need(f.title?.trim(), 'اكتب عنوان المهمة')) return;
      const stamp = nowISO(), assignee = isAdmin() ? f.assignee : me.id;
      if (!need(assignee, 'اختر الموظف')) return;
      const hasDue = !!f.due;
      const t = {
        id: uid('dw'), title: f.title.trim(), desc: (f.desc || '').trim(), assignee, assigneeName: nameOf(assignee), priority: f.priority || 'متوسطة',
        due: hasDue ? f.due : today(), autoRegisteredDate: !hasDue, registeredOn: today(), status: 'جديدة', weight: Number(f.weight) || 2, category: f.category || '',
        approvalRequired: true, createdAt: stamp, lastActivity: stamp, updatedAt: stamp, updates: [], workflowRevision: 1, createdBy: me.name
      };
      if (!isAdmin()) { t.status = 'قيد التنفيذ'; t.selfCreated = true; }
      S.tasks.unshift(t); touch(t, 'created', isAdmin() ? `أُسندت إلى ${nameOf(assignee)}` : 'سجّلها الموظف بنفسه'); t.workflowRevision = 1;
      logA('إنشاء مهمة', t, isAdmin() ? 'إلى ' + nameOf(assignee) : 'تسجيل ذاتي'); commit(); toast('تم تسجيل المهمة');
    },
    start(id) { const t = byId(id); if (!t || !mayAct(t) || t.status !== 'جديدة') return; t.status = 'قيد التنفيذ'; t.startedAt = nowISO(); touch(t, 'started', 'بدأ العمل على المهمة'); logA('بدء العمل', t); commit(); toast('بدأت العمل — بالتوفيق'); },
    update(id, f) {
      const t = byId(id); if (!t || !mayAct(t) || isClosed(t)) return;
      const note = (f.note || '').trim(), st = f.status || t.status;
      if (!need(note || st !== t.status || f.due, 'اكتب ملاحظة أو غيّر الحالة')) return;
      if (isWaitingApproval(t) && st === t.status) { toast('المهمة بانتظار اعتماد المدير'); return; }
      const prev = t.status; if (OPEN_STATES.includes(st)) t.status = st;
      if (f.due && f.due !== t.due) { t.due = f.due; t.autoRegisteredDate = false; }
      touch(t, 'updated', note || `تغيّرت الحالة إلى ${t.status}`, t.status); logA('تحديث مهمة', t, `${prev} ← ${t.status}${note ? ' • ' + note : ''}`); commit(); toast('تم التحديث');
    },
    requestClose(id, f) {
      const t = byId(id); if (!t || !mayAct(t) || isClosed(t)) return;
      const result = (f.result || '').trim(); if (!need(result, 'اكتب نتيجة المهمة وما تم إنجازه')) return;
      t.result = result; t.evidence = (f.evidence || '').trim();
      if (!needsApproval(t) || isAdmin()) return W.finalize(t, { rating: 'ممتاز', direct: true });
      t.status = 'بانتظار الاعتماد'; t.closeRequestedAt = nowISO(); t.approval = true;
      touch(t, 'closure-request', `رفع للإغلاق: ${result}`, 'بانتظار الاعتماد'); logA('رفع للإغلاق', t, 'بانتظار اعتماد المدير'); commit(); toast('رُفعت للمدير لاعتماد الإغلاق');
    },
    finalize(t, { rating, note, direct }) {
      const map = { استثنائي: 5, ممتاز: 4, عادي: 3 }, stamp = nowISO();
      t.status = 'مغلقة'; t.approval = false; t.finalClosure = true; t.closedAt = stamp; t.closedOn = today();
      t.managerRating = rating || 'ممتاز'; t.quality = map[t.managerRating] || 4; t.reviewedBy = me.name; t.reviewedAt = stamp;
      touch(t, direct ? 'closed' : 'closure-approved', direct ? `أُغلقت المهمة${note ? ': ' + note : ''}` : `اعتماد الإغلاق: ${t.managerRating}${note ? ' — ' + note : ''}`, 'مغلقة');
      logA(direct ? 'إغلاق مهمة' : 'اعتماد وإغلاق', t, `${t.managerRating} • المدة ${durText(Date.parse(stamp) - Date.parse(t.createdAt))}`); commit(); toast('أُغلقت المهمة ✔');
    },
    approve(id, rating) { const t = byId(id); if (!t || !isAdmin() || isClosed(t)) return; W.finalize(t, { rating }); },
    forceClose(id, f) { const t = byId(id); if (!t || !isAdmin() || isClosed(t)) return; if (f.result?.trim()) t.result = f.result.trim(); W.finalize(t, { rating: f.rating || 'عادي', note: f.result?.trim(), direct: true }); },
    giveBack(id, reason) {
      const t = byId(id); if (!t || !isAdmin() || isClosed(t)) return; if (!need((reason || '').trim(), 'اكتب سبب الإعادة للموظف')) return;
      t.status = 'قيد التنفيذ'; t.approval = false; t.reopened = (t.reopened || 0) + 1; t.managerReturnNote = reason.trim();
      touch(t, 'closure-returned', `أُعيدت من المدير: ${reason.trim()}`, 'قيد التنفيذ'); logA('إعادة للموظف', t, reason.trim()); commit(); toast('أُعيدت المهمة للموظف');
    },
    reopen(id) { const t = byId(id); if (!t || !isAdmin() || !isClosed(t)) return; t.status = 'قيد التنفيذ'; t.finalClosure = false; t.closedAt = ''; t.closedOn = ''; t.reopened = (t.reopened || 0) + 1; touch(t, 'reopened', 'أُعيد فتح المهمة', 'قيد التنفيذ'); logA('إعادة فتح مهمة', t); commit(); toast('أُعيد فتح المهمة'); },
    reassign(id, to) { const t = byId(id); if (!t || !isAdmin() || !to || to === t.assignee) return; const from = nameOf(t.assignee); t.assignee = to; t.assigneeName = nameOf(to); touch(t, 'reassigned', `نُقلت من ${from} إلى ${nameOf(to)}`); logA('نقل مهمة', t, `${from} ← ${nameOf(to)}`); commit(); toast('نُقلت المهمة'); },
    remove(id) { const t = byId(id); if (!t || !isAdmin()) return; S.tomb[String(t.id)] = nowISO(); S.tasks = S.tasks.filter(x => x !== t); logA('حذف مهمة', t); commit(); toast('حُذفت المهمة'); },
    nudge(id, text) { const t = byId(id); if (!t || !isAdmin()) return; t.nudge = { at: nowISO(), by: me.name, text: (text || '').trim() || 'يرجى إعطاء هذه المهمة أولوية اليوم', ack: false }; touch(t, 'nudge', 'تنبيه عاجل من المدير: ' + t.nudge.text); logA('تنبيه عاجل', t, t.nudge.text); commit(); toast('أُرسل التنبيه'); },
    ack(id) { const t = byId(id); if (!t || !mayAct(t) || !t.nudge) return; t.nudge.ack = true; t.nudge.ackAt = nowISO(); touch(t, 'nudge-ack', 'اطّلع الموظف على التنبيه'); commit(); },
    propose(f) {
      if (!need(f.title?.trim(), 'اكتب عنوان المهمة')) return;
      S.props.unshift({ id: uid('p'), title: f.title.trim(), desc: (f.desc || '').trim(), priority: f.priority || 'متوسطة', requestedBy: me.id, requestedAt: nowISO(), updatedAt: nowISO(), status: 'بانتظار اعتماد المدير', updates: [] });
      logA('طلب إنشاء مهمة', null, `${f.title.trim()} • ${me.name}`); commit(); toast('أُرسل الطلب للمدير');
    },
    approveProp(id) {
      const r = S.props.find(x => x.id === id); if (!r || !isAdmin() || r.status !== 'بانتظار اعتماد المدير') return;
      const stamp = nowISO(), t = {
        id: uid('dw'), title: r.title, desc: r.desc, assignee: r.requestedBy, assigneeName: nameOf(r.requestedBy), priority: r.priority || 'متوسطة', due: today(), autoRegisteredDate: true, registeredOn: today(),
        status: 'قيد التنفيذ', weight: 2, approvalRequired: true, createdAt: stamp, lastActivity: stamp, updatedAt: stamp, updates: [], workflowRevision: 1, fromRequest: r.id, createdBy: nameOf(r.requestedBy)
      };
      S.tasks.unshift(t); touch(t, 'created', 'اعتمد المدير الطلب وسُجّلت المهمة'); t.workflowRevision = 1;
      r.status = 'تم الاعتماد'; r.approvedTaskId = t.id; r.approvedAt = stamp; r.updatedAt = stamp; logA('اعتماد طلب مهمة', t, nameOf(r.requestedBy)); commit(); toast('اعتُمدت وأُضيفت للمهام');
    },
    rejectProp(id, reason) { const r = S.props.find(x => x.id === id); if (!r || !isAdmin()) return; r.status = 'مرفوضة'; r.rejectReason = (reason || '').trim(); r.updatedAt = nowISO(); logA('رفض طلب مهمة', null, `${r.title} • ${r.rejectReason}`); commit(); toast('رُفض الطلب'); }
  };
  const byId = id => S.tasks.find(t => String(t.id) === String(id));

  /* ───────────── المهام المتكررة ───────────── */
  function runRecurring() {
    const day = today(); let n = 0;
    S.rec.forEach(r => {
      if (!r || r.active === false || r.lastGen === day || !userById(r.assignee)) return;
      const dow = new Date(day + 'T12:00:00Z').getUTCDay(), dom = +day.slice(8);
      const due = r.freq === 'daily' || (r.freq === 'weekly' && dow === (+r.dow || 0)) || (r.freq === 'monthly' && dom === (+r.dom || 1));
      if (!due) return;
      const stamp = nowISO(), t = { id: uid('dw'), title: r.title, desc: r.desc || '', assignee: r.assignee, assigneeName: nameOf(r.assignee), priority: r.priority || 'متوسطة', due: day, autoRegisteredDate: true, registeredOn: day, status: 'جديدة', weight: 2, approvalRequired: true, createdAt: stamp, lastActivity: stamp, updatedAt: stamp, updates: [], workflowRevision: 1, recurringId: r.id, createdBy: 'جدولة تلقائية' };
      if (S.tasks.some(x => x.recurringId === r.id && x.registeredOn === day)) { r.lastGen = day; return; }
      S.tasks.unshift(t); r.lastGen = day; r.updatedAt = stamp; n++;
    });
    if (n) { logA('جدولة تلقائية', null, `${n} مهمة متكررة`); commit(); }
  }

  /* ───────────── المزامنة ───────────── */
  let client = null, channel = null, clientKey = '', busy = false, again = false, saveTimer = null, lastRev = 0, lastOk = 0, wd = null;
  const cid = (() => { let x = localStorage.getItem('srco-daily-work-client-id') || localStorage.getItem('scc-client-id'); if (!x) { x = 'c-' + uid(''); } lsw('srco-daily-work-client-id', x); return x; })();
  let rtOk = false, fails = 0, retryT = null;
  function setSync(state, text) {
    const box = $('#syncStatusBox'), tx = $('#syncStatusText'); if (!box) return;
    const cls = 'sync-status ' + state; if (box.className !== cls) box.className = cls;
    if (tx && tx.textContent !== text) tx.textContent = text;
    const b = $('#dwConnDot'); if (b && b.dataset.state !== state) b.dataset.state = state;
  }
  /* إعادة محاولة ذكية بتأخير متصاعد (3→60 ث) بدل الانتظار الأعمى — لا تعمل دون اتصال */
  function retryLater() {
    clearTimeout(retryT);
    if (!navigator.onLine) return;
    const d = [3, 6, 12, 25, 45, 60][Math.min(fails, 5)]; fails++;
    setSync('err', 'تعذرت المزامنة — إعادة المحاولة بعد ' + d + ' ث');
    retryT = setTimeout(() => { isDirty() ? push() : pull(); }, d * 1000);
  }
  function syncedOk() { fails = 0; clearTimeout(retryT); }
  function cfg() {
    for (const k of [CFGKEY, MASTER, 'srco-license-sync-cfg', 'scc-home-cloud-v4']) { const c = parse(localStorage.getItem(k)); const u = c?.projectUrl || c?.url, a = c?.anonKey || c?.key; if (u && a) return { projectUrl: u, anonKey: a }; }
    try { const c = window.SCCSharedCloud?.(); if (c?.projectUrl && c?.anonKey) return c; } catch (_) { }
    return PUBLIC_CFG;
  }
  function connect() {
    const c = cfg(); if (!window.supabase?.createClient) return false;
    const k = c.projectUrl + '|' + c.anonKey;
    if (k !== clientKey) {
      try { if (client && channel) client.removeChannel(channel); } catch (_) { }
      client = window.supabase.createClient(String(c.projectUrl).replace(/\/+$/, ''), c.anonKey, { auth: { persistSession: false, autoRefreshToken: false }, realtime: { params: { eventsPerSecond: 8 } } });
      clientKey = k;
      try { channel = client.channel('dw-' + WS).on('postgres_changes', { event: '*', schema: 'public', table: 'app_state', filter: 'workspace_id=eq.' + WS }, p => { if (p.new?.client_id !== cid) pull(); }).subscribe(st => { rtOk = (st === 'SUBSCRIBED'); }); } catch (_) { }
    }
    return true;
  }
  const recTime = x => Date.parse(x?.updatedAt || x?.reviewedAt || x?.approvedAt || x?.closeRequestedAt || x?.lastActivity || x?.requestedAt || x?.createdAt || x?.at || 0) || 0;
  const keyOf = x => String(x?.id ?? x?.username ?? stable(x));
  const mergeById = (a, b) => { const m = new Map(); for (const x of (Array.isArray(b) ? b : [])) if (x) m.set(keyOf(x), x); for (const x of (Array.isArray(a) ? a : [])) { if (!x) continue; const k = keyOf(x), o = m.get(k); if (!o || recTime(x) >= recTime(o)) m.set(k, x); } return [...m.values()]; };
  const evKey = x => String(x?.id || [x?.at, x?.user, x?.text, x?.status, x?.type].join('|'));
  const mergeEvents = (a, b) => { const m = new Map(); for (const x of [...(Array.isArray(b) ? b : []), ...(Array.isArray(a) ? a : [])]) if (x) m.set(evKey(x), x); return [...m.values()].sort((x, y) => recTime(x) - recTime(y)); };
  function mergeTask(a, b) {
    if (!a) return b; if (!b) return a;
    const ar = Number(a.workflowRevision || 0), br = Number(b.workflowRevision || 0);
    const newer = ar === br ? (recTime(a) >= recTime(b) ? a : b) : (ar > br ? a : b), older = newer === a ? b : a;
    const out = { ...older, ...newer }; out.updates = mergeEvents(a.updates, b.updates); out.workflowRevision = Math.max(ar, br);
    if (newer.status !== 'مغلقة') { /* إعادة الفتح تفوز بالنسخة الأحدث */ }
    return out;
  }
  const mergeTasks = (a, b) => { const m = new Map(); for (const x of (Array.isArray(b) ? b : [])) if (x) m.set(keyOf(x), x); for (const x of (Array.isArray(a) ? a : [])) { if (!x) continue; const k = keyOf(x); m.set(k, mergeTask(x, m.get(k))); } return [...m.values()]; };
  function mergeProp(a, b) { if (!a) return b; if (!b) return a; const n = recTime(a) >= recTime(b) ? a : b, o = n === a ? b : a, out = { ...o, ...n }; if (a.approvedTaskId || b.approvedTaskId) { const ap = a.approvedTaskId ? a : b; out.approvedTaskId = ap.approvedTaskId; out.status = 'تم الاعتماد'; } return out; }
  const mergeProps = (a, b) => { const m = new Map(); for (const x of (Array.isArray(b) ? b : [])) if (x) m.set(keyOf(x), x); for (const x of (Array.isArray(a) ? a : [])) { if (!x) continue; const k = keyOf(x); m.set(k, mergeProp(x, m.get(k))); } return [...m.values()]; };
  function merge(a, b) {
    if (!a) return b; if (!b) return a;
    const tomb = { ...(b.tombstones || {}), ...(a.tombstones || {}) }, du = { ...(b.deletedUsers || {}), ...(a.deletedUsers || {}) };
    const r = { users: mergeById(a.users, b.users), monthlyWinners: mergeById(a.monthlyWinners, b.monthlyWinners), tasks: mergeTasks(a.tasks, b.tasks), auditLog: mergeById(a.auditLog, b.auditLog).sort((x, y) => recTime(y) - recTime(x)).slice(0, 600), recurring: mergeById(a.recurring, b.recurring), managerNotes: mergeById(a.managerNotes, b.managerNotes), proposedTasks: mergeProps(a.proposedTasks, b.proposedTasks), monthlyGoals: { ...(b.monthlyGoals || {}), ...(a.monthlyGoals || {}) }, tombstones: tomb, deletedUsers: du };
    r.tasks = r.tasks.filter(x => !tomb[String(x?.id)]); r.users = r.users.filter(x => x?.role === 'admin' || !du[String(x?.id)]);
    return r;
  }
  function hydrate(p) {
    if (!p) return; applying = true;
    try {
      S.users = p.users || S.users; S.winners = p.monthlyWinners || S.winners; S.tasks = p.tasks || S.tasks; S.audit = p.auditLog || S.audit; S.rec = p.recurring || S.rec;
      S.notes = p.managerNotes || S.notes; S.props = p.proposedTasks || S.props; S.goals = p.monthlyGoals || S.goals; S.tomb = p.tombstones || S.tomb; S.dtomb = p.deletedUsers || S.dtomb;
      normalizeAll(); persist(); if (me) me = userById(me.id) || me;
    } finally { applying = false; }
    render();
  }
  function schedulePush(ms = 250) { clearTimeout(saveTimer); saveTimer = setTimeout(push, ms); }
  const withTimeout = (p, ms = 15000) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
  async function readCloud() { const { data, error } = await withTimeout(client.from('app_state').select('payload,revision,client_id').eq('workspace_id', WS).maybeSingle()); if (error) throw error; return data || null; }
  async function push(manual) {
    if (applying) return false;
    if (!navigator.onLine) { setSync('err', 'غير متصل — محفوظ محليًا'); return false; }
    if (busy) { again = true; return false; }
    if (!connect()) { setSync('err', 'تعذر تحميل مكتبة الاتصال'); return false; }
    busy = true; setSync('syncing', 'جارٍ المزامنة…');
    clearTimeout(wd); wd = setTimeout(() => { busy = false; setSync('err', 'تعذرت المزامنة — إعادة المحاولة'); setTimeout(() => push(), 4000); }, 25000);
    try {
      for (let i = 0; i < 3; i++) {
        const remote = await readCloud(), merged = merge(snapshot(), remote?.payload || null);
        const rev = Math.max(Date.now(), Number(remote?.revision || 0) + 1, lastRev + 1);
        const env = { workspace_id: WS, payload: merged, revision: rev, updated_at: nowISO(), updated_by: me?.name || 'مستخدم النظام', client_id: cid };
        const q = remote ? client.from('app_state').update(env).eq('workspace_id', WS).eq('revision', remote.revision) : client.from('app_state').insert(env);
        const r = await withTimeout(q.select('revision'));
        if (r.error || r.data?.length !== 1) continue;
        lastRev = rev; hydrate(merge(snapshot(), merged)); clearDirty(); lastOk = Date.now(); syncedOk(); setSync('ok', 'متصل — آخر مزامنة ' + hhmm(new Date())); return true;
      }
      throw new Error('conflict');
    } catch (_) { setDirty(); if (navigator.onLine) retryLater(); else setSync('err', 'غير متصل — محفوظ محليًا'); return false; }
    finally { clearTimeout(wd); busy = false; if (again) { again = false; schedulePush(300); } }
  }
  async function pull() {
    if (busy) { again = true; return; }
    if (!navigator.onLine) { setSync('err', 'غير متصل — محفوظ محليًا'); return; }
    if (!connect()) { setSync('err', 'تعذر تحميل مكتبة الاتصال'); return; }
    busy = true; setSync('syncing', 'جارٍ التحديث…'); let needPush = false;
    clearTimeout(wd); wd = setTimeout(() => { busy = false; setSync('err', 'تعذر التحديث — إعادة المحاولة'); }, 25000);
    try {
      const row = await readCloud();
      if (!row?.payload) needPush = true;
      else {
        lastRev = Math.max(lastRev, Number(row.revision || 0));
        const merged = merge(snapshot(), row.payload);
        hydrate(merged);
        needPush = stable(merged) !== stable(row.payload) || isDirty();
        lastOk = Date.now(); syncedOk(); setSync('ok', 'متصل — آخر مزامنة ' + hhmm(new Date()));
      }
    } catch (_) { if (navigator.onLine) retryLater(); else setSync('err', 'غير متصل — محفوظ محليًا'); }
    finally { clearTimeout(wd); busy = false; }
    if (needPush) schedulePush(150);
  }
  async function checkRev() {
    if (busy || !navigator.onLine || !connect()) return;
    try { const { data } = await withTimeout(client.from('app_state').select('revision').eq('workspace_id', WS).maybeSingle()); const r = Number(data?.revision || 0); if (isDirty()) return push(); if (r && r !== lastRev) return pull(); if (Date.now() - lastOk > 60000) { lastOk = Date.now(); setSync('ok', 'متصل — آخر مزامنة ' + hhmm(new Date())); } } catch (_) { setSync('err', 'تعذر الاتصال بالسحابة — إعادة المحاولة'); }
  }
  window.dailySyncNow = async () => { const t0 = Date.now(); if (isDirty()) await push(true); await pull(); return lastOk >= t0; };
  function startSync() {
    pull();
    (function tick() { if (!document.hidden) checkRev(); setTimeout(tick, rtOk ? 15000 : 7000); })();
    addEventListener('online', () => { fails = 0; isDirty() ? push() : pull(); });
    addEventListener('offline', () => setSync('err', 'غير متصل — محفوظ محليًا'));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) checkRev(); else if (isDirty() && navigator.onLine && !busy) push(); });
    addEventListener('pagehide', () => { if (isDirty() && navigator.onLine && !busy) push(); });
    addEventListener('pageshow', e => { if (e.persisted) checkRev(); });
    addEventListener('focus', () => checkRev());
  }

  /* ───────────── الدخول الموحّد من حساب المنصة ───────────── */
  const platformUser = () => { try { return window.SCC_CURRENT_USER || parse(sessionStorage.getItem('scc-v17-current-user')) || parse(localStorage.getItem('scc-v17-remember')); } catch (_) { return null; } };
  function resolveMe() {
    const pu = platformUser(); if (!pu) return null;
    const us = S.users.filter(u => u.active !== false);
    if (pu.role === 'admin') return us.find(u => u.role === 'admin');
    const n = norm(pu.name), un = norm(pu.username), emps = us.filter(u => u.role !== 'admin');
    let f = emps.find(u => norm(u.name) === n || norm(u.username) === un || norm(u.username) === n) || emps.find(u => { const a = norm(u.name); return n.length > 2 && (a.includes(n) || n.includes(a)); });
    if (!f && (pu.name || pu.username)) {
      f = { id: uid('u'), username: pu.username || pu.name, name: pu.name || pu.username, role: 'employee', title: pu.title || 'موظف', active: true, createdAt: nowISO(), updatedAt: nowISO() };
      S.users.push(f); logA('ربط حساب المنصة', null, f.name); persist(); setDirty();
    }
    return f || null;
  }

  /* ───────────── واجهة: أدوات ───────────── */
  const IC = {
    dash: '<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>', tasks: '<path d="M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
    inbox: '<path d="M4 13l2.4-7.2A2 2 0 0 1 8.3 4.5h7.4a2 2 0 0 1 1.9 1.3L20 13v5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18z"/><path d="M4 13h4.5l1 2h5l1-2H20"/>',
    team: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.5-3.2 2.8-5 5.5-5s5 1.8 5.5 5M16 5.6a3 3 0 0 1 0 5.8M18.5 14.4c1.5.7 2.5 2.1 2.8 4.1"/>',
    report: '<path d="M4 20V4M4 20h16M8 16v-5M13 16V7M18 16V4"/>', more: '<path d="M4 6h16M4 12h16M4 18h16"/>', plus: '<path d="M12 5v14M5 12h14"/>', check: '<path d="M5 12.5l4.2 4.2L19 7"/>',
    play: '<path d="M8 5.5v13l11-6.5z"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>', alert: '<path d="M12 4l9 15.5H3zM12 10v4.5M12 17.5v.1"/>', clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    back: '<path d="M15 5l-7 7 7 7"/>', sync: '<path d="M20 7v5h-5M4 17v-5h5M5.6 9A8 8 0 0 1 19 7l1 1M18.4 15A8 8 0 0 1 5 17l-1-1"/>', bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.6-3.6 3.5-5.5 7-5.5s6.4 1.9 7 5.5"/>', down: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>', up: '<path d="M12 20V9M7 13l5-5 5 5M5 4h14"/>',
    star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9 6.8 19.7l1-5.9L3.5 9.7l5.9-.8z"/>', flame: '<path d="M12 3c1 3.5 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .2 1.5 1 2 2 2-.5-3 0-6 1-8z"/>', swap: '<path d="M7 7h12l-3-3M17 17H5l3 3"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>', repeat: '<path d="M17 3l3 3-3 3M20 6H8a4 4 0 0 0-4 4M7 21l-3-3 3-3M4 18h12a4 4 0 0 0 4-4"/>', log: '<path d="M5 4h14v16H5zM8 9h8M8 13h8M8 17h5"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.3M12 18.2v2.3M3.5 12h2.3M18.2 12h2.3M6 6l1.6 1.6M16.4 16.4L18 18M6 18l1.6-1.6M16.4 7.6L18 6"/>'
  };
  const svg = (n, s = 20) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ''}</svg>`;
  function toast(m) { let t = $('#dwToast'); if (!t) { t = document.createElement('div'); t.id = 'dwToast'; t.setAttribute('role', 'status'); document.body.appendChild(t); } t.textContent = m; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2800); }
  function modal(title, body, foot) {
    closeModal();
    const m = document.createElement('div'); m.id = 'dwModal'; m.className = 'dw-modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = `<div class="dw-sheet"><header><h3>${esc(title)}</h3><button type="button" class="dw-x" data-close aria-label="إغلاق">${svg('x', 18)}</button></header><div class="dw-sheet-body">${body}</div>${foot ? `<footer>${foot}</footer>` : ''}</div>`;
    m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) closeModal(); });
    document.body.appendChild(m); document.documentElement.classList.add('dw-lock');
    setTimeout(() => { (m.querySelector('[autofocus]') || m.querySelector('input,textarea,select'))?.focus({ preventScroll: true }); }, 80);
    return m;
  }
  function closeModal() { $('#dwModal')?.remove(); document.documentElement.classList.remove('dw-lock'); }
  const val = id => ($('#' + id)?.value ?? '');
  const empOptions = (sel) => employees().map(u => `<option value="${esc(u.id)}" ${String(u.id) === String(sel) ? 'selected' : ''}>${esc(u.name)}</option>`).join('');
  const prioOptions = sel => PRIO.map(p => `<option ${p === sel ? 'selected' : ''}>${p}</option>`).join('');

  /* ───────────── النوافذ ───────────── */
  function dlgNew() {
    const adm = isAdmin();
    modal(adm ? 'إسناد مهمة جديدة' : 'تسجيل مهمة جديدة', `
      <div class="dw-form">
        <label class="full">عنوان المهمة<input id="fTitle" autofocus placeholder="ماذا يجب أن يُنجَز؟" maxlength="140"></label>
        ${adm ? `<label>الموظف<select id="fAssignee">${empOptions()}</select></label>` : ''}
        <label>الأولوية<select id="fPriority">${prioOptions('متوسطة')}</select></label>
        <label>موعد التسليم <small>(اختياري)</small><input id="fDue" type="date" min="${today()}"></label>
        <label class="full">تفاصيل <small>(اختياري)</small><textarea id="fDesc" rows="3" placeholder="أي ملاحظات تساعد على التنفيذ"></textarea></label>
      </div>
      ${adm ? '' : '<p class="dw-hint">ستُسجَّل مباشرة في مهامك بحالة «قيد التنفيذ». للمهام التي تحتاج موافقة قبل البدء استخدم «اقتراح مهمة».</p>'}`,
      `<button class="dw-btn pri" data-do="create">${svg('check', 18)} ${adm ? 'إسناد' : 'تسجيل'}</button><button class="dw-btn" data-close>إلغاء</button>`);
  }
  const dlgPropose = () => modal('اقتراح مهمة للمدير', `<div class="dw-form"><label class="full">عنوان المهمة<input id="fTitle" autofocus placeholder="المهمة التي تقترح تنفيذها"></label><label>الأولوية<select id="fPriority">${prioOptions('متوسطة')}</select></label><label class="full">لماذا / التفاصيل<textarea id="fDesc" rows="3"></textarea></label></div>`, `<button class="dw-btn pri" data-do="propose">إرسال للمدير</button><button class="dw-btn" data-close>إلغاء</button>`);
  function dlgUpdate(id) {
    const t = byId(id); if (!t) return;
    modal('تحديث المهمة', `<h4 class="dw-sub-title">${esc(t.title)}</h4><div class="dw-form">
      <label>الحالة<select id="uStatus">${OPEN_STATES.map(s => `<option ${s === t.status ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
      <label>موعد جديد <small>(اختياري)</small><input id="uDue" type="date" value="${hasDeadline(t) ? esc(t.due) : ''}"></label>
      <label class="full">ملاحظة التحديث<textarea id="uNote" rows="3" autofocus placeholder="ما الذي تم؟ وما التالي؟"></textarea></label></div>`,
      `<button class="dw-btn pri" data-do="update" data-id="${esc(id)}">حفظ التحديث</button><button class="dw-btn" data-close>إلغاء</button>`);
  }
  function dlgClose(id) {
    const t = byId(id); if (!t) return; const direct = !needsApproval(t) || isAdmin();
    modal(direct ? 'إغلاق المهمة' : 'رفع المهمة لاعتماد الإغلاق', `<h4 class="dw-sub-title">${esc(t.title)}</h4><div class="dw-form">
      <label class="full">نتيجة المهمة وما تم إنجازه<textarea id="cResult" rows="4" autofocus placeholder="اكتب النتيجة النهائية">${esc(t.result || '')}</textarea></label>
      <label class="full">مرجع الإنجاز <small>(اختياري)</small><input id="cEvidence" value="${esc(t.evidence || '')}" placeholder="رقم معاملة أو خطاب أو رابط"></label>
      </div><p class="dw-hint">${direct ? 'ستُغلق المهمة مباشرة.' : 'ستبقى المهمة مفتوحة لك حتى يعتمد المدير الإغلاق.'}</p>`,
      `<button class="dw-btn ok" data-do="close" data-id="${esc(id)}">${svg('check', 18)} ${direct ? 'إغلاق' : 'رفع للمدير'}</button><button class="dw-btn" data-close>إلغاء</button>`);
  }
  function dlgReview(id) {
    const t = byId(id); if (!t) return;
    modal('مراجعة إغلاق المهمة', `<h4 class="dw-sub-title">${esc(t.title)}</h4><p class="dw-muted">${esc(nameOf(t.assignee))} • المدة ${durText((Date.parse(t.closeRequestedAt) || Date.now()) - Date.parse(t.createdAt))}</p>
      <div class="dw-quote"><b>النتيجة</b><p>${esc(t.result || 'لم تُسجَّل نتيجة')}</p>${t.evidence ? `<small>المرجع: ${esc(t.evidence)}</small>` : ''}</div>
      <h5 class="dw-sub-title">تقييم المهمة</h5><div class="dw-rate"><button class="dw-btn ok" data-do="approve" data-id="${esc(id)}" data-rating="استثنائي">${svg('star', 17)} استثنائي</button><button class="dw-btn pri" data-do="approve" data-id="${esc(id)}" data-rating="ممتاز">ممتاز</button><button class="dw-btn" data-do="approve" data-id="${esc(id)}" data-rating="عادي">عادي</button></div>
      <div class="dw-form" style="margin-top:12px"><label class="full">أو أعدها للموظف مع ملاحظة<textarea id="rReason" rows="2" placeholder="ما المطلوب استكماله؟"></textarea></label></div>`,
      `<button class="dw-btn bad" data-do="giveback" data-id="${esc(id)}">إعادة للموظف</button><button class="dw-btn" data-close>إغلاق</button>`);
  }
  function dlgForce(id) {
    const t = byId(id); if (!t) return;
    modal('إغلاق مباشر من المدير', `<h4 class="dw-sub-title">${esc(t.title)}</h4><div class="dw-form"><label class="full">ملاحظة الإغلاق <small>(اختياري)</small><textarea id="cResult" rows="3" autofocus>${esc(t.result || '')}</textarea></label><label>التقييم<select id="cRating"><option>ممتاز</option><option>استثنائي</option><option selected>عادي</option></select></label></div><p class="dw-hint">يُغلق فورًا دون انتظار طلب إغلاق من الموظف، ويُسجَّل في سجل النشاط.</p>`,
      `<button class="dw-btn ok" data-do="force" data-id="${esc(id)}">${svg('check', 18)} إغلاق الآن</button><button class="dw-btn" data-close>إلغاء</button>`);
  }
  function dlgDetail(id) {
    const t = byId(id); if (!t) return;
    const ev = [...(t.updates || [])].reverse().slice(0, 40).map(u => `<li><i></i><div><b>${esc(u.text || u.type)}</b><small>${esc(u.user || '')} • ${fmtTime(u.at)}</small></div></li>`).join('') || '<li class="empty">لا توجد أحداث بعد</li>';
    const adm = isAdmin(), open = isOpen(t);
    modal('تفاصيل المهمة', `<div class="dw-detail"><h4>${esc(t.title)}</h4><div class="dw-meta">${statusChip(t)}${prioChip(t)}<span class="dw-chip">${svg('user', 14)} ${esc(nameOf(t.assignee))}</span>${dueChip(t)}</div>
      ${t.desc ? `<p>${esc(t.desc)}</p>` : ''}
      <dl class="dw-dl"><div><dt>سُجّلت</dt><dd>${fmtTime(t.createdAt)}</dd></div><div><dt>المدة</dt><dd>${durText((isClosed(t) ? Date.parse(t.closedAt) : Date.now()) - Date.parse(t.createdAt))}</dd></div>${t.managerRating ? `<div><dt>التقييم</dt><dd>${esc(t.managerRating)}</dd></div>` : ''}${t.result ? `<div class="full"><dt>النتيجة</dt><dd>${esc(t.result)}</dd></div>` : ''}${t.managerReturnNote ? `<div class="full"><dt>آخر ملاحظة إعادة</dt><dd>${esc(t.managerReturnNote)}</dd></div>` : ''}</dl>
      ${adm && open ? `<div class="dw-form"><label>نقل المهمة إلى<select id="dReassign"><option value="">—</option>${empOptions()}</select></label></div>` : ''}
      <h5 class="dw-sub-title">سجل المهمة</h5><ul class="dw-timeline">${ev}</ul></div>`,
      `${adm && open ? `<button class="dw-btn" data-do="reassign" data-id="${esc(id)}">${svg('swap', 16)} نقل</button><button class="dw-btn" data-do="nudge" data-id="${esc(id)}">${svg('bell', 16)} تنبيه عاجل</button>` : ''}${adm && isClosed(t) ? `<button class="dw-btn" data-do="reopen" data-id="${esc(id)}">إعادة فتح</button>` : ''}${adm ? `<button class="dw-btn bad" data-do="remove" data-id="${esc(id)}">${svg('trash', 16)} حذف</button>` : ''}<button class="dw-btn" data-close>إغلاق</button>`);
  }
  function dlgUser(id) {
    const u = id ? userById(id) : null;
    modal(u ? 'تعديل بيانات موظف' : 'إضافة موظف', `<div class="dw-form"><label class="full">الاسم الكامل<input id="uName" autofocus value="${esc(u?.name || '')}"></label><label>اسم المستخدم في المنصة<input id="uUser" value="${esc(u?.username || '')}"></label><label>المسمى الوظيفي<input id="uTitle" value="${esc(u?.title || '')}"></label><label>الحالة<select id="uActive"><option value="1" ${u?.active !== false ? 'selected' : ''}>نشط</option><option value="0" ${u?.active === false ? 'selected' : ''}>موقوف</option></select></label></div><p class="dw-hint">يرتبط الموظف بحسابه في المنصة تلقائيًا عند الدخول (بالاسم أو اسم المستخدم).</p>`,
      `<button class="dw-btn pri" data-do="saveuser" data-id="${esc(id || '')}">حفظ</button>${u && u.role !== 'admin' ? `<button class="dw-btn bad" data-do="deluser" data-id="${esc(id)}">حذف</button>` : ''}<button class="dw-btn" data-close>إلغاء</button>`);
  }
  function dlgRecurring() {
    const list = S.rec.filter(r => r && r.active !== false).map(r => `<li><div><b>${esc(r.title)}</b><small>${esc(nameOf(r.assignee))} • ${r.freq === 'daily' ? 'يوميًا' : r.freq === 'weekly' ? 'أسبوعيًا' : 'شهريًا'}</small></div><button class="dw-btn sm bad" data-do="delrec" data-id="${esc(r.id)}">حذف</button></li>`).join('') || '<li class="empty">لا توجد مهام متكررة</li>';
    modal('المهام المتكررة', `<ul class="dw-list">${list}</ul><h5 class="dw-sub-title">إضافة جدولة</h5><div class="dw-form"><label class="full">عنوان المهمة<input id="rTitle"></label><label>الموظف<select id="rAssignee">${empOptions()}</select></label><label>التكرار<select id="rFreq"><option value="daily">يوميًا</option><option value="weekly">أسبوعيًا</option><option value="monthly">شهريًا</option></select></label><label>يوم الأسبوع<select id="rDow">${['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'].map((d, i) => `<option value="${i}">${d}</option>`).join('')}</select></label><label>يوم الشهر<input id="rDom" type="number" min="1" max="28" value="1"></label></div>`,
      `<button class="dw-btn pri" data-do="addrec">إضافة</button><button class="dw-btn" data-close>إغلاق</button>`);
  }

  /* ───────────── مكونات العرض ───────────── */
  function statusChip(t) { const s = displayStatus(t), c = s === 'مغلقة' ? 'ok' : s === 'متأخرة' ? 'bad' : /انتظار/.test(s) ? 'wait' : s === 'قيد التنفيذ' ? 'go' : s === 'معلقة' ? 'hold' : ''; return `<span class="dw-st ${c}">${esc(s)}</span>`; }
  const prioChip = t => { const p = t.priority || 'متوسطة', c = prioRank(p) <= 1 ? 'hi' : prioRank(p) === 2 ? 'md' : 'lo'; return `<span class="dw-chip pr-${c}">${esc(p)}</span>`; };
  function dueChip(t) {
    if (isClosed(t)) return t.closedOn ? `<span class="dw-chip">${svg('check', 14)} أُغلقت ${fmtDate(t.closedOn)}</span>` : '';
    if (isWaitingApproval(t)) return '';
    if (!hasDeadline(t)) { const age = diffDays(today(), dayOf(t.createdAt)); return `<span class="dw-chip ${isStale(t) ? 'warn' : ''}">${svg('clock', 14)} ${age <= 0 ? 'سُجّلت اليوم' : 'منذ ' + age + (age === 1 ? ' يوم' : ' أيام')}</span>`; }
    const d = diffDays(t.due, today());
    if (d < 0) return `<span class="dw-chip bad">${svg('alert', 14)} متأخرة ${-d} ${-d === 1 ? 'يوم' : 'أيام'}</span>`;
    if (d === 0) return `<span class="dw-chip warn">${svg('clock', 14)} اليوم</span>`;
    if (d === 1) return `<span class="dw-chip">${svg('clock', 14)} غدًا</span>`;
    return `<span class="dw-chip">${svg('clock', 14)} ${fmtDate(t.due)}</span>`;
  }
  function actions(t) {
    const adm = isAdmin(), mine = String(t.assignee) === String(me?.id), open = isOpen(t), b = [];
    if (!open) { b.push(`<button class="dw-btn" data-do="detail" data-id="${esc(t.id)}">التفاصيل</button>`); return b.join(''); }
    if (isWaitingApproval(t)) {
      if (adm) { b.push(`<button class="dw-btn pri" data-do="review" data-id="${esc(t.id)}">${svg('check', 18)} مراجعة واعتماد</button>`); }
      else b.push('<span class="dw-note">بانتظار اعتماد المدير…</span>');
      b.push(`<button class="dw-btn" data-do="detail" data-id="${esc(t.id)}">التفاصيل</button>`); return b.join('');
    }
    if (mine || adm) {
      if (t.status === 'جديدة' && (mine || adm)) b.push(`<button class="dw-btn pri" data-do="start" data-id="${esc(t.id)}">${svg('play', 17)} ابدأ العمل</button>`);
      b.push(`<button class="dw-btn" data-do="upd" data-id="${esc(t.id)}">${svg('edit', 17)} تحديث</button>`);
      if (adm && !mine && needsApproval(t)) b.push(`<button class="dw-btn ok" data-do="force" data-id="${esc(t.id)}" data-open="force">${svg('check', 18)} إغلاق</button>`);
      else b.push(`<button class="dw-btn ok" data-do="closedlg" data-id="${esc(t.id)}">${svg('check', 18)} ${needsApproval(t) && !adm ? 'أنجزتها' : 'إغلاق'}</button>`);
    }
    b.push(`<button class="dw-btn ghost" data-do="detail" data-id="${esc(t.id)}">التفاصيل</button>`); return b.join('');
  }
  function card(t) {
    const adm = isAdmin(), nudge = t.nudge && !t.nudge.ack && String(t.assignee) === String(me?.id);
    return `<article class="dw-card ${isLate(t) ? 'is-late' : ''} p-${prioRank(t.priority) <= 1 ? 'hi' : prioRank(t.priority) === 2 ? 'md' : 'lo'}">
      ${nudge ? `<div class="dw-nudge">${svg('bell', 16)}<span>تنبيه عاجل من ${esc(t.nudge.by)}: ${esc(t.nudge.text)}</span><button class="dw-btn sm" data-do="ack" data-id="${esc(t.id)}">اطّلعت</button></div>` : ''}
      <div class="dw-card-top"><h4>${esc(t.title)}</h4>${statusChip(t)}</div>
      ${t.desc ? `<p class="dw-desc">${esc(t.desc.length > 130 ? t.desc.slice(0, 130) + '…' : t.desc)}</p>` : ''}
      <div class="dw-meta">${dueChip(t)}${prioChip(t)}${adm ? `<span class="dw-chip who">${svg('user', 14)} ${esc(nameOf(t.assignee))}</span>` : ''}${t.reopened ? '<span class="dw-chip warn">أُعيدت</span>' : ''}</div>
      ${t.managerReturnNote && t.status === 'قيد التنفيذ' ? `<div class="dw-return">ملاحظة المدير: ${esc(t.managerReturnNote)}</div>` : ''}
      <div class="dw-actions">${actions(t)}</div></article>`;
  }
  const empty = (t, s) => `<div class="dw-empty"><div class="dw-empty-ico">${svg('check', 34)}</div><h4>${t}</h4>${s ? `<p>${s}</p>` : ''}</div>`;

  /* ───────────── الرسوم والمؤشرات ───────────── */
  const COL = { new: '#5aa9ff', go: '#2ec47f', wait: '#f0a93b', appr: '#b58cff', late: '#e05252', done: '#8fa0b2' };
  function donut(parts, total, label) {
    const R = 52, C = 2 * Math.PI * R; let off = 0, segs = '';
    const sum = parts.reduce((s, p) => s + p.v, 0) || 1;
    parts.filter(p => p.v > 0).forEach((p, i) => {
      const len = (p.v / sum) * C, gap = parts.filter(x => x.v > 0).length > 1 ? 2.5 : 0;
      segs += `<circle class="seg" cx="70" cy="70" r="${R}" fill="none" stroke="${p.c}" stroke-width="16" stroke-linecap="butt" style="stroke-dasharray:0 ${C};transition-delay:${i * 90}ms" data-len="${Math.max(0, len - gap)}" data-c="${C}" transform="rotate(${-90 + (off / C) * 360} 70 70)"><title>${esc(p.l)}: ${p.v}</title></circle>`; off += len;
    });
    return `<svg viewBox="0 0 140 140" class="dw-donut" role="img" aria-label="${esc(label)}"><circle cx="70" cy="70" r="${R}" fill="none" stroke="var(--dw-track)" stroke-width="16"/>${segs}<text x="70" y="68" text-anchor="middle" class="dn-n" data-count="${total}">0</text><text x="70" y="86" text-anchor="middle" class="dn-l">${esc(label)}</text></svg>`;
  }
  function lineChart(days, sA, sB) {
    const W = 560, H = 190, pl = 28, pr = 10, pt = 14, pb = 26, n = days.length, mx = Math.max(3, ...sA, ...sB), step = Math.max(1, Math.ceil(mx / 4)), top = step * Math.ceil(mx / step);
    const x = i => pl + (i * (W - pl - pr)) / (n - 1), y = v => pt + (1 - v / top) * (H - pt - pb);
    const path = s => s.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join(' ');
    const smooth = s => { let d = `M${x(0).toFixed(1)} ${y(s[0]).toFixed(1)}`; for (let i = 1; i < n; i++) { const cx = (x(i - 1) + x(i)) / 2; d += ` C${cx.toFixed(1)} ${y(s[i - 1]).toFixed(1)} ${cx.toFixed(1)} ${y(s[i]).toFixed(1)} ${x(i).toFixed(1)} ${y(s[i]).toFixed(1)}`; } return d; };
    let grid = ''; for (let g = 0; g <= top; g += step) grid += `<line x1="${pl}" x2="${W - pr}" y1="${y(g)}" y2="${y(g)}" class="gl"/><text x="${pl - 6}" y="${y(g) + 4}" text-anchor="end" class="gt">${g}</text>`;
    const labels = days.map((d, i) => i % 2 === 0 || i === n - 1 ? `<text x="${x(i)}" y="${H - 7}" text-anchor="middle" class="gt">${+d.slice(8)}</text>` : '').join('');
    const area = `${smooth(sA)} L${x(n - 1)} ${y(0)} L${x(0)} ${y(0)} Z`;
    const dots = (s, c) => s.map((v, i) => v ? `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="3.4" fill="${c}" class="dot"><title>${fmtDate(days[i])}: ${v}</title></circle>` : '').join('');
    return `<svg viewBox="0 0 ${W} ${H}" class="dw-line" role="img" aria-label="المنجز مقابل المسجّل خلال ١٤ يومًا"><defs><linearGradient id="gA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2ec47f" stop-opacity=".45"/><stop offset="1" stop-color="#2ec47f" stop-opacity="0"/></linearGradient></defs>${grid}${labels}<path d="${area}" fill="url(#gA)" class="area"/><path d="${smooth(sB)}" pathLength="1" class="ln ln-b"/><path d="${smooth(sA)}" pathLength="1" class="ln ln-a"/>${dots(sB, '#d6a434')}${dots(sA, '#2ec47f')}</svg>`;
  }
  function gauge(pct, label) {
    const p = pct == null ? 0 : Math.max(0, Math.min(100, pct)), R = 56, L = Math.PI * R;
    const col = pct == null ? '#8fa0b2' : pct >= 85 ? '#2ec47f' : pct >= 65 ? '#f0a93b' : '#e05252';
    return `<svg viewBox="0 0 140 90" class="dw-gauge" role="img" aria-label="${esc(label)}"><path d="M14 76 A56 56 0 0 1 126 76" fill="none" stroke="var(--dw-track)" stroke-width="13" stroke-linecap="round"/><path class="gv" d="M14 76 A56 56 0 0 1 126 76" fill="none" stroke="${col}" stroke-width="13" stroke-linecap="round" style="stroke-dasharray:0 ${L}" data-len="${(p / 100) * L}" data-c="${L}"/><text x="70" y="66" text-anchor="middle" class="dn-n" ${pct == null ? '' : `data-count="${Math.round(p)}" data-suf="%"`}>${pct == null ? '—' : '0'}</text><text x="70" y="84" text-anchor="middle" class="dn-l">${esc(label)}</text></svg>`;
  }
  function heatStrip(map) {
    const end = today(), cells = []; const start = addDays(end, -34);
    const mx = Math.max(1, ...Object.values(map));
    const first = new Date(start + 'T12:00:00Z').getUTCDay();
    let html = '';
    for (let i = 0; i < first; i++) html += '<i class="hc pad"></i>';
    for (let i = 0; i < 35; i++) { const d = addDays(start, i), v = map[d] || 0, a = v ? .22 + .78 * (v / mx) : 0; html += `<i class="hc" style="--a:${a.toFixed(2)};transition-delay:${i * 14}ms" title="${fmtDate(d)}: ${v} نشاط"></i>`; }
    return `<div class="dw-heat" aria-label="النشاط خلال ٣٥ يومًا">${html}</div>`;
  }
  function sparkline(vals, col) {
    const w = 90, h = 28, mx = Math.max(1, ...vals), n = vals.length;
    const pts = vals.map((v, i) => `${(i * w / (n - 1)).toFixed(1)},${(h - 3 - (v / mx) * (h - 6)).toFixed(1)}`).join(' ');
    return `<svg viewBox="0 0 ${w} ${h}" class="dw-spark" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" pathLength="1" class="ln"/></svg>`;
  }
  function animateIn(root) {
    const run = el => {
      $$('[data-count]', el).forEach(n => { const to = +n.dataset.count, suf = n.dataset.suf || ''; if (reduceMotion() || !to) { n.textContent = nf.format(to) + suf; return; } const t0 = performance.now(), dur = 900; const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); n.textContent = nf.format(Math.round(to * e)) + suf; if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); });
      $$('.seg,.gv', el).forEach(c => { c.style.strokeDasharray = `${c.dataset.len} ${c.dataset.c}`; });
      $$('.bar-fill', el).forEach(b => b.style.width = b.dataset.w + '%');
      el.classList.add('in');
    };
    if (reduceMotion() || !('IntersectionObserver' in window)) { $$('.dw-anim', root).forEach(run); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }), { threshold: .05 });
    $$('.dw-anim', root).forEach(el => io.observe(el));
  }

  /* ───────────── لوحة المتابعة ───────────── */
  function dashboard() {
    const adm = isAdmin(), list = scope(), tdy = today(), mStart = tdy.slice(0, 8) + '01', d30 = addDays(tdy, -29);
    const open = list.filter(isOpen), late = open.filter(isLate), appr = open.filter(isWaitingApproval);
    const doneM = closedBetween(mStart, tdy, list), done30 = closedBetween(d30, tdy, list);
    const ontime = done30.length ? Math.round(100 * done30.filter(onTime).length / done30.length) : null;
    const days = Array.from({ length: 14 }, (_, i) => addDays(tdy, i - 13));
    const created = days.map(d => list.filter(t => dayOf(t.createdAt) === d).length), closedS = days.map(d => list.filter(t => isClosed(t) && (t.closedOn || dayOf(t.closedAt)) === d).length);
    const ctr = (k, f) => days.map(d => f(d));
    const parts = [
      { l: 'جديدة', v: open.filter(t => t.status === 'جديدة' && !isLate(t)).length, c: COL.new },
      { l: 'قيد التنفيذ', v: open.filter(t => t.status === 'قيد التنفيذ' && !isLate(t)).length, c: COL.go },
      { l: 'بانتظار جهة/معلقة', v: open.filter(t => (t.status === 'بانتظار جهة أخرى' || t.status === 'معلقة') && !isLate(t)).length, c: COL.wait },
      { l: 'بانتظار الاعتماد', v: appr.length, c: COL.appr },
      { l: 'متأخرة', v: late.length, c: COL.late },
      { l: 'أُغلقت (٣٠ يومًا)', v: done30.length, c: COL.done }
    ];
    const totalParts = parts.reduce((s, p) => s + p.v, 0);
    const heatMap = {}; (adm ? S.audit : list.flatMap(t => t.updates || [])).forEach(a => { const d = dayOf(a.at); if (d >= addDays(tdy, -34)) heatMap[d] = (heatMap[d] || 0) + 1; });
    const kpi = (cls, label, n, spark, col, sub) => `<div class="dw-kpi ${cls}"><div class="k-top"><span>${label}</span>${sparkline(spark, col)}</div><b data-count="${n}">0</b>${sub ? `<small>${sub}</small>` : ''}</div>`;
    const spOpen = days.map((d, i) => list.filter(t => dayOf(t.createdAt) <= d && (!isClosed(t) || (t.closedOn || dayOf(t.closedAt)) > d)).length);
    let h = `<section class="dw-hero"><div><h2>${isAdmin() ? 'لوحة متابعة الفريق' : 'لوحة أدائي'}</h2><p>${late.length ? `<b class="bad">${late.length}</b> مهمة متأخرة تحتاج تدخّلًا` : 'لا توجد مهام متأخرة — استمر على هذا الأداء'}${appr.length ? ` • <b class="appr">${appr.length}</b> بانتظار الاعتماد` : ''}</p></div><div class="dw-hero-btn"><button class="dw-btn pri" data-do="new">${svg('plus', 18)} ${adm ? 'إسناد مهمة' : 'تسجيل مهمة'}</button></div></section>
    <section class="dw-kpis dw-anim">${kpi('k-open', 'مهام مفتوحة', open.length, spOpen, '#5aa9ff', adm ? `${employees().length} موظف` : '')}${kpi('k-late', 'متأخرة', late.length, days.map(d => list.filter(t => hasDeadline(t) && t.due < d && (!isClosed(t) || (t.closedOn || dayOf(t.closedAt)) >= d)).length), '#e05252', 'تجاوزت موعدها')}${kpi('k-appr', 'بانتظار الاعتماد', appr.length, ctr(0, d => list.filter(t => dayOf(t.closeRequestedAt) === d).length), '#b58cff', adm ? 'تحتاج قرارك' : 'لدى المدير')}${kpi('k-done', 'أُنجزت هذا الشهر', doneM.length, closedS, '#2ec47f', done30.length ? `${done30.length} خلال ٣٠ يومًا` : '')}</section>
    <div class="dw-grid">
      <section class="dw-panel dw-anim"><header><h3>توزيع المهام</h3><small>الحالة الراهنة</small></header><div class="dw-donut-wrap">${totalParts ? donut(parts, totalParts, 'مهمة') : empty('لا توجد بيانات بعد')}<ul class="dw-legend">${parts.map(p => `<li><i style="background:${p.c}"></i><span>${p.l}</span><b>${p.v}</b></li>`).join('')}</ul></div></section>
      <section class="dw-panel dw-anim"><header><h3>الالتزام بالمواعيد</h3><small>آخر ٣٠ يومًا</small></header><div class="dw-gauge-wrap">${gauge(ontime, 'نسبة الإنجاز في الموعد')}<p class="dw-muted">${done30.length ? `من أصل ${done30.length} مهمة مغلقة` : 'لا توجد مهام مغلقة بعد'}</p></div>${(() => { const q = done30.map(t => Number(t.quality) || 4), a = q.length ? (q.reduce((x, y) => x + y, 0) / q.length) : null; return a ? `<div class="dw-stars" title="متوسط جودة الإنجاز">${[1, 2, 3, 4, 5].map(i => `<span class="${a >= i - .25 ? 'on' : ''}">${svg('star', 20)}</span>`).join('')}<b>${a.toFixed(1)}</b><small>جودة الإنجاز</small></div>` : ''; })()}</section>
      <section class="dw-panel wide dw-anim"><header><h3>المسجَّل مقابل المُنجَز</h3><div class="dw-key"><span><i style="background:#d6a434"></i>مسجّلة</span><span><i style="background:#2ec47f"></i>مُنجزة</span></div></header>${lineChart(days, closedS, created)}</section>`;
    if (adm) {
      const emps = employees().map(u => ({ u, s: empStats(u.id, mStart, tdy) })).sort((a, b) => b.s.open - a.s.open), mxOpen = Math.max(1, ...emps.map(e => e.s.open));
      h += `<section class="dw-panel wide dw-anim"><header><h3>عبء العمل على الفريق</h3><small>المهام المفتوحة لكل موظف</small></header><div class="dw-bars">${emps.map(({ u, s }) => `<button class="bar-row" data-do="emp" data-id="${esc(u.id)}"><span class="bn">${esc(u.name)}</span><span class="bt"><i class="bar-fill" data-w="${Math.round(100 * s.open / mxOpen)}" style="width:0"></i><em>${s.open}</em></span>${s.late ? `<span class="dw-chip bad sm">${s.late} متأخرة</span>` : '<span class="dw-chip ok sm">منتظم</span>'}</button>`).join('') || empty('أضف موظفين من تبويب الفريق')}</div></section>`;
      const top = employees().map(u => ({ u, s: empStats(u.id, mStart, tdy) })).filter(x => x.s.done).sort((a, b) => b.s.points - a.s.points).slice(0, 3);
      h += `<section class="dw-panel dw-anim"><header><h3>نجوم الشهر</h3><small>حسب النقاط</small></header><ol class="dw-podium">${top.map((x, i) => `<li class="r${i + 1}"><span class="medal">${i + 1}</span><div><b>${esc(x.u.name)}</b><small>${x.s.done} مهمة • ${x.s.onTime == null ? '' : x.s.onTime + '% في الموعد'}</small></div><em>${x.s.points}</em></li>`).join('') || '<li class="empty">ستظهر النجوم مع أول إغلاقات الشهر</li>'}</ol></section>`;
    } else {
      const byP = ['عالية', 'متوسطة', 'منخفضة'].map(p => ({ p, n: open.filter(t => (prioRank(t.priority) <= 1 ? 'عالية' : prioRank(t.priority) === 2 ? 'متوسطة' : 'منخفضة') === p).length })), mxp = Math.max(1, ...byP.map(x => x.n));
      const st = empStats(me.id, mStart, tdy);
      h += `<section class="dw-panel dw-anim"><header><h3>أولويات مهامي</h3><small>المفتوحة حاليًا</small></header><div class="dw-bars">${byP.map(x => `<div class="bar-row"><span class="bn">${x.p}</span><span class="bt"><i class="bar-fill pr-${x.p === 'عالية' ? 'hi' : x.p === 'متوسطة' ? 'md' : 'lo'}" data-w="${Math.round(100 * x.n / mxp)}" style="width:0"></i><em>${x.n}</em></span></div>`).join('')}</div><div class="dw-points"><span>${svg('flame', 20)} نقاطي هذا الشهر</span><b data-count="${Math.round(st.points)}">0</b></div></section>`;
    }
    h += `<section class="dw-panel dw-anim"><header><h3>خريطة النشاط</h3><small>آخر ٣٥ يومًا</small></header>${heatStrip(heatMap)}<div class="dw-heat-key"><span>أقل</span><i style="--a:.2"></i><i style="--a:.5"></i><i style="--a:.8"></i><i style="--a:1"></i><span>أكثر</span></div></section>`;
    const attention = open.filter(t => isLate(t) || isWaitingApproval(t) || isStale(t) || (t.nudge && !t.nudge.ack)).sort((a, b) => (isLate(b) - isLate(a)) || (prioRank(a.priority) - prioRank(b.priority))).slice(0, 5);
    h += `<section class="dw-panel wide"><header><h3>تحتاج انتباهك</h3><small>${attention.length ? attention.length + ' عناصر' : ''}</small></header>${attention.length ? `<div class="dw-cards">${attention.map(card).join('')}</div>` : empty('كل شيء تحت السيطرة', 'لا توجد مهام متأخرة أو راكدة')}</section>`;
    const feed = S.audit.filter(a => adm || a.user === me.name).slice(0, 6);
    h += `<section class="dw-panel wide"><header><h3>آخر النشاط</h3><button class="dw-link" data-view="activity">عرض الكل</button></header><ul class="dw-timeline">${feed.map(a => `<li><i></i><div><b>${esc(a.action)}${a.title ? ' — ' + esc(a.title) : ''}</b><small>${esc(a.user)} • ${fmtTime(a.at)}</small></div></li>`).join('') || '<li class="empty">لا يوجد نشاط بعد</li>'}</ul></section></div>`;
    return h;
  }

  /* ───────────── العروض الأخرى ───────────── */
  function tasksView() {
    const adm = isAdmin(); let list = scope();
    const f = filters;
    const cnt = { open: list.filter(isOpen).length, late: list.filter(isLate).length, appr: list.filter(isWaitingApproval).length, done: list.filter(isClosed).length, all: list.length };
    if (f.status === 'open') list = list.filter(isOpen); else if (f.status === 'late') list = list.filter(isLate); else if (f.status === 'appr') list = list.filter(isWaitingApproval); else if (f.status === 'done') list = list.filter(isClosed);
    if (f.emp !== 'all') list = list.filter(t => String(t.assignee) === String(f.emp));
    if (f.prio !== 'all') list = list.filter(t => (prioRank(t.priority) <= 1 ? 'عالية' : prioRank(t.priority) === 2 ? 'متوسطة' : 'منخفضة') === f.prio);
    if (f.q) { const q = norm(f.q); list = list.filter(t => norm(t.title + ' ' + (t.desc || '') + ' ' + nameOf(t.assignee)).includes(q)); }
    list.sort((a, b) => f.status === 'done' ? (Date.parse(b.closedAt) || 0) - (Date.parse(a.closedAt) || 0) : (isLate(b) - isLate(a)) || (isWaitingApproval(b) - isWaitingApproval(a)) || (prioRank(a.priority) - prioRank(b.priority)) || lastTouch(b) - lastTouch(a));
    const chips = [['open', 'المفتوحة', cnt.open], ['late', 'المتأخرة', cnt.late], ['appr', 'بانتظار الاعتماد', cnt.appr], ['done', 'المنجزة', cnt.done], ['all', 'الكل', cnt.all]];
    return `<div class="dw-toolbar"><div class="dw-chips" role="tablist">${chips.map(([k, l, n]) => `<button role="tab" aria-selected="${f.status === k}" class="${f.status === k ? 'on' : ''}" data-f="${k}">${l}<em>${n}</em></button>`).join('')}</div>
      <div class="dw-filters"><input id="fQ" type="search" placeholder="بحث في المهام" value="${esc(f.q)}" autocomplete="off">${adm ? `<select id="fEmp"><option value="all">كل الموظفين</option>${employees().map(u => `<option value="${esc(u.id)}" ${String(f.emp) === String(u.id) ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}</select>` : ''}<select id="fPrio">${['all|كل الأولويات', 'عالية|عالية', 'متوسطة|متوسطة', 'منخفضة|منخفضة'].map(x => { const [v, l] = x.split('|'); return `<option value="${v}" ${f.prio === v ? 'selected' : ''}>${l}</option>`; }).join('')}</select></div></div>
      ${list.length ? `<div class="dw-cards">${list.map(card).join('')}</div>` : empty('لا توجد مهام هنا', f.status === 'open' ? 'ابدأ بتسجيل مهمة جديدة' : '')}`;
  }
  function inboxView() {
    const pend = S.tasks.filter(t => isWaitingApproval(t)), props = S.props.filter(r => r.status === 'بانتظار اعتماد المدير');
    return `<section class="dw-panel"><header><h3>طلبات اعتماد الإغلاق</h3><small>${pend.length}</small></header>${pend.length ? `<div class="dw-cards">${pend.map(card).join('')}</div>` : empty('لا توجد طلبات إغلاق')}</section>
    <section class="dw-panel"><header><h3>مهام مقترحة من الموظفين</h3><small>${props.length}</small></header>${props.length ? `<div class="dw-cards">${props.map(r => `<article class="dw-card"><div class="dw-card-top"><h4>${esc(r.title)}</h4><span class="dw-st wait">بانتظار قرارك</span></div>${r.desc ? `<p class="dw-desc">${esc(r.desc)}</p>` : ''}<div class="dw-meta"><span class="dw-chip who">${svg('user', 14)} ${esc(nameOf(r.requestedBy))}</span><span class="dw-chip">${fmtTime(r.requestedAt)}</span><span class="dw-chip">${esc(r.priority || '')}</span></div><div class="dw-actions"><button class="dw-btn pri" data-do="aprop" data-id="${esc(r.id)}">${svg('check', 18)} اعتماد وتسجيل</button><button class="dw-btn bad" data-do="rprop" data-id="${esc(r.id)}">رفض</button></div></article>`).join('')}</div>` : empty('لا توجد مقترحات')}</section>`;
  }
  function mineProps() { const mine = S.props.filter(r => r.requestedBy === me.id).slice(0, 5); return mine.length ? `<section class="dw-panel"><header><h3>طلباتي للمدير</h3></header><ul class="dw-list">${mine.map(r => `<li><div><b>${esc(r.title)}</b><small>${fmtTime(r.requestedAt)}${r.rejectReason ? ' • ' + esc(r.rejectReason) : ''}</small></div><span class="dw-st ${r.status === 'تم الاعتماد' ? 'ok' : r.status === 'مرفوضة' ? 'bad' : 'wait'}">${esc(r.status)}</span></li>`).join('')}</ul></section>` : ''; }
  function teamView() {
    const tdy = today(), mStart = tdy.slice(0, 8) + '01';
    const rows = S.users.filter(u => u.role !== 'admin').map(u => ({ u, s: empStats(u.id, mStart, tdy) }));
    return `<div class="dw-toolbar"><div class="dw-chips"><button class="on" disabled>أداء الفريق — ${new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { timeZone: 'Asia/Riyadh', month: 'long' }).format(new Date())}</button></div><div class="dw-filters"><button class="dw-btn pri" data-do="adduser">${svg('plus', 17)} إضافة موظف</button></div></div>
    <div class="dw-team">${rows.map(({ u, s }) => `<article class="dw-card team ${u.active === false ? 'off' : ''}"><div class="dw-card-top"><h4>${esc(u.name)}</h4>${u.active === false ? '<span class="dw-st">موقوف</span>' : ''}</div><small class="dw-muted">${esc(u.title || '')}</small>
      <div class="dw-mini"><div><b>${s.open}</b><span>مفتوحة</span></div><div class="${s.late ? 'bad' : ''}"><b>${s.late}</b><span>متأخرة</span></div><div><b>${s.done}</b><span>أُنجزت</span></div><div><b>${s.onTime == null ? '—' : s.onTime + '%'}</b><span>في الموعد</span></div><div><b>${s.quality ?? '—'}</b><span>الجودة</span></div><div><b>${s.points}</b><span>النقاط</span></div></div>
      <div class="dw-actions"><button class="dw-btn" data-do="emp" data-id="${esc(u.id)}">مهامه</button><button class="dw-btn" data-do="edituser" data-id="${esc(u.id)}">تعديل</button></div></article>`).join('') || empty('لا يوجد موظفون', 'يُضاف الموظف تلقائيًا عند أول دخول له، أو أضفه يدويًا')}</div>`;
  }
  const periodRange = p => { const t = today(); if (p === 'week') return [addDays(t, -6), t]; if (p === 'month') return [t.slice(0, 8) + '01', t]; if (p === 'last') { const d = new Date(t.slice(0, 8) + '01T12:00:00Z'); d.setUTCDate(0); const e = d.toISOString().slice(0, 10); return [e.slice(0, 8) + '01', e]; } return [addDays(t, -89), t]; };
  function reportRows() {
    const [a, b] = periodRange(repPeriod); let list = (isAdmin() ? S.tasks : myTasks()).filter(t => { const reg = t.registeredOn || dayOf(t.createdAt), cl = t.closedOn || dayOf(t.closedAt); return (reg >= a && reg <= b) || (isClosed(t) && cl >= a && cl <= b) || (isOpen(t) && reg <= b); });
    if (repEmp !== 'all') list = list.filter(t => String(t.assignee) === String(repEmp)); return { a, b, list };
  }
  function reportsView() {
    const { a, b, list } = reportRows(), done = list.filter(isClosed), open = list.filter(isOpen), ot = done.length ? Math.round(100 * done.filter(onTime).length / done.length) : null;
    return `<div class="dw-toolbar"><div class="dw-chips">${[['week', 'آخر ٧ أيام'], ['month', 'هذا الشهر'], ['last', 'الشهر الماضي'], ['q', 'آخر ٩٠ يومًا']].map(([k, l]) => `<button class="${repPeriod === k ? 'on' : ''}" data-rp="${k}">${l}</button>`).join('')}</div><div class="dw-filters">${isAdmin() ? `<select id="rEmp"><option value="all">كل الموظفين</option>${employees().map(u => `<option value="${esc(u.id)}" ${String(repEmp) === String(u.id) ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}</select>` : ''}<button class="dw-btn" data-do="print">طباعة</button><button class="dw-btn" data-do="csv">${svg('down', 16)} تصدير Excel</button></div></div>
    <section class="dw-kpis"><div class="dw-kpi"><div class="k-top"><span>إجمالي المهام</span></div><b>${list.length}</b></div><div class="dw-kpi k-done"><div class="k-top"><span>المنجزة</span></div><b>${done.length}</b></div><div class="dw-kpi k-open"><div class="k-top"><span>المفتوحة</span></div><b>${open.length}</b></div><div class="dw-kpi"><div class="k-top"><span>في الموعد</span></div><b>${ot == null ? '—' : ot + '%'}</b></div></section>
    <section class="dw-panel"><header><h3>تفاصيل الفترة ${fmtDate(a)} – ${fmtDate(b)}</h3></header><div class="dw-tablewrap"><table class="dw-table"><thead><tr><th>المهمة</th><th>الموظف</th><th>الحالة</th><th>التسجيل</th><th>الإغلاق</th><th>التقييم</th></tr></thead><tbody>${list.slice(0, 200).map(t => `<tr><td data-l="المهمة">${esc(t.title)}</td><td data-l="الموظف">${esc(nameOf(t.assignee))}</td><td data-l="الحالة">${esc(displayStatus(t))}</td><td data-l="التسجيل">${fmtDate(t.registeredOn || dayOf(t.createdAt))}</td><td data-l="الإغلاق">${t.closedOn ? fmtDate(t.closedOn) : '—'}</td><td data-l="التقييم">${esc(t.managerRating || '—')}</td></tr>`).join('') || '<tr><td colspan="6" class="empty">لا توجد بيانات في هذه الفترة</td></tr>'}</tbody></table></div></section>`;
  }
  const activityView = () => `<section class="dw-panel"><header><h3>سجل النشاط</h3><small>آخر ${Math.min(120, S.audit.length)} عملية</small></header><ul class="dw-timeline big">${S.audit.filter(a => isAdmin() || a.user === me.name).slice(0, 120).map(a => `<li><i></i><div><b>${esc(a.action)}${a.title ? ' — ' + esc(a.title) : ''}</b><small>${esc(a.user)} • ${fmtTime(a.at)}${a.detail ? ' • ' + esc(a.detail) : ''}</small></div></li>`).join('') || '<li class="empty">لا يوجد نشاط</li>'}</ul></section>`;
  function moreView() {
    const adm = isAdmin();
    const row = (ico, t, s, d, id) => `<button class="dw-more" ${d}>${svg(ico, 22)}<span><b>${t}</b><small>${s}</small></span></button>`;
    return `<div class="dw-moregrid">
      ${!adm ? row('plus', 'اقتراح مهمة للمدير', 'مهمة تحتاج موافقة قبل البدء', 'data-do="propose-dlg"') : ''}
      ${adm ? row('repeat', 'المهام المتكررة', 'جدولة يومية/أسبوعية/شهرية', 'data-do="recdlg"') : ''}
      ${row('log', 'سجل النشاط', 'كل ما جرى في النظام', 'data-view="activity"')}
      ${row('sync', 'تحديث المزامنة الآن', 'مزامنة البيانات مع السحابة', 'data-do="sync" id="employeeSyncBtn"')}
      ${row('moon', 'تبديل المظهر', 'فاتح / داكن', 'data-do="theme"')}
      ${adm ? row('down', 'تصدير نسخة احتياطية', 'ملف JSON بكل البيانات', 'data-do="export" id="exportBtn"') : ''}
      ${adm ? row('up', 'استيراد نسخة احتياطية', 'دمج آمن دون فقد بيانات', 'data-do="import" id="importBtn"') : ''}
      ${row('back', 'العودة للمنصة', 'الصفحة الرئيسية', 'data-do="home"')}</div>${!adm ? mineProps() : ''}`;
  }

  /* ───────────── الهيكل والتوجيه ───────────── */
  const TITLES = { dashboard: ['لوحة المتابعة', 'مؤشرات الأداء والإنجاز'], tasks: ['المهام', 'استلام المهمة حتى إغلاقها'], inbox: ['طلبات الاعتماد', 'إغلاقات ومقترحات بانتظار قرارك'], team: ['الفريق', 'أداء الموظفين وإدارتهم'], reports: ['التقارير', 'ملخصات الفترة والتصدير'], activity: ['سجل النشاط', 'تدقيق كامل للعمليات'], more: ['المزيد', 'أدوات وإعدادات'] };
  function navItems() {
    const adm = isAdmin(), pend = S.tasks.filter(isWaitingApproval).length + S.props.filter(r => r.status === 'بانتظار اعتماد المدير').length;
    const mineLate = myTasks().filter(isLate).length;
    return [['dashboard', 'dash', 'لوحة المتابعة', 0], ['tasks', 'tasks', 'المهام', adm ? 0 : mineLate], ...(adm ? [['inbox', 'inbox', 'طلبات الاعتماد', pend], ['team', 'team', 'الفريق', 0]] : []), ['reports', 'report', 'التقارير', 0], ['more', 'more', 'المزيد', 0]];
  }
  function renderNav() {
    const items = navItems(), side = $('#dwNav'), bot = $('#dwBottom'); const sel = view === 'activity' ? 'more' : view;
    const html = items.map(([k, ic, l, n]) => `<button class="nav-item ${sel === k ? 'active' : ''}" data-view="${k}" aria-current="${sel === k ? 'page' : 'false'}">${svg(ic, 20)}<span>${l}</span>${n ? `<em class="nb">${n}</em>` : ''}</button>`).join('');
    if (side && side.dataset.h !== html) { side.dataset.h = html; side.innerHTML = html; }
    const bh = items.slice(0, 5).map(([k, ic, l, n]) => `<button class="${sel === k ? 'active' : ''}" data-view="${k}">${svg(ic, 22)}<span>${l.replace('لوحة المتابعة', 'الرئيسية').replace('طلبات الاعتماد', 'الاعتماد')}</span>${n ? `<em class="nb">${n}</em>` : ''}</button>`).join('');
    if (bot && bot.dataset.h !== bh) { bot.dataset.h = bh; bot.innerHTML = bh; }
  }
  function render() {
    if (applying || !me) return;
    const host = $('#dwView'); if (!host) return;
    renderNav();
    const [t, s] = TITLES[view] || TITLES.dashboard; $('#topTitle').textContent = t; $('#topSub').textContent = s;
    const ss = host.scrollTop, wy = window.scrollY, active = document.activeElement?.id, selS = document.activeElement?.selectionStart;
    let h = ''; try {
      h = view === 'dashboard' ? dashboard() : view === 'tasks' ? tasksView() : view === 'inbox' ? inboxView() : view === 'team' ? teamView() : view === 'reports' ? reportsView() : view === 'activity' ? activityView() : moreView();
    } catch (e) { console.error('dw render', e); h = empty('تعذر عرض هذه الصفحة', 'أعد تحميل الصفحة'); }
    if (host.dataset.h !== h) { host.dataset.h = h; host.innerHTML = h; animateIn(host); }
    $('#userChip').textContent = me.name; $('#userRole').textContent = isAdmin() ? 'مدير' : (me.title || 'موظف');
    const fab = $('#dwFab'); if (fab) fab.hidden = !['dashboard', 'tasks'].includes(view);
    if (active === 'fQ') { const el = $('#fQ'); if (el) { el.focus(); try { el.setSelectionRange(selS, selS); } catch (_) { } } }
    window.scrollTo(0, wy);
  }
  function go(v) { view = v; $('#sidebar')?.classList.remove('open'); document.body.classList.remove('scc-mobile-drawer-open'); try { sessionStorage.setItem('dwView', v); } catch (_) { } render(); window.scrollTo(0, 0); }

  /* ───────────── الأحداث ───────────── */
  function csvEscape(v) { v = String(v ?? ''); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function exportCSV() {
    const { list } = reportRows(), head = ['المهمة', 'الموظف', 'الحالة', 'الأولوية', 'تاريخ التسجيل', 'تاريخ الإغلاق', 'التقييم', 'النتيجة'];
    const rows = list.map(t => [t.title, nameOf(t.assignee), displayStatus(t), t.priority, t.registeredOn || dayOf(t.createdAt), t.closedOn || '', t.managerRating || '', t.result || '']);
    const blob = new Blob(['\ufeff' + [head, ...rows].map(r => r.map(csvEscape).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'تقرير-الأعمال-اليومية-' + today() + '.csv'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function printReport() {
    const { a, b, list } = reportRows(), w = window.open('', '_blank'); if (!w) { toast('اسمح بالنوافذ المنبثقة للطباعة'); return; }
    const done = list.filter(isClosed).length;
    w.document.write(`<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>تقرير الأعمال اليومية</title><style>body{font-family:Cairo,Tahoma,sans-serif;padding:18px;color:#111}h1{font-size:18px;margin:0 0 4px}p{margin:0 0 12px;color:#555;font-size:12px}table{width:100%;border-collapse:collapse;font-size:11px}th,td{border:1px solid #ccc;padding:5px 7px;text-align:right}th{background:#f1f3f5}tr{page-break-inside:avoid}</style></head><body><h1>تقرير متابعة الأعمال اليومية</h1><p>الفترة: ${a} إلى ${b} • الإجمالي ${list.length} • المنجزة ${done}</p><table><thead><tr><th>المهمة</th><th>الموظف</th><th>الحالة</th><th>التسجيل</th><th>الإغلاق</th><th>التقييم</th></tr></thead><tbody>${list.map(t => `<tr><td>${esc(t.title)}</td><td>${esc(nameOf(t.assignee))}</td><td>${esc(displayStatus(t))}</td><td>${esc(t.registeredOn || dayOf(t.createdAt))}</td><td>${esc(t.closedOn || '—')}</td><td>${esc(t.managerRating || '—')}</td></tr>`).join('')}</tbody></table></body></html>`);
    w.document.close(); setTimeout(() => { try { w.print(); } catch (_) { } }, 400);
  }
  function exportBackup() { const blob = new Blob([JSON.stringify({ app: 'daily-work', at: nowISO(), data: snapshot() }, null, 1)], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'نسخة-الأعمال-اليومية-' + today() + '.json'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  function importBackup() {
    const i = document.createElement('input'); i.type = 'file'; i.accept = 'application/json,.json';
    i.onchange = async () => { try { const j = JSON.parse(await i.files[0].text()), d = j.data || j; hydrate(merge(snapshot(), d)); commit(); toast('تم الاستيراد والدمج'); } catch (_) { toast('ملف غير صالح'); } };
    i.click();
  }
  const DO = {
    new: () => dlgNew(), create: () => { W.create({ title: val('fTitle'), assignee: val('fAssignee'), priority: val('fPriority'), due: val('fDue'), desc: val('fDesc') }); closeModal(); },
    'propose-dlg': () => dlgPropose(), propose: () => { if (val('fTitle').trim()) { W.propose({ title: val('fTitle'), priority: val('fPriority'), desc: val('fDesc') }); closeModal(); } else toast('اكتب عنوان المهمة'); },
    start: id => W.start(id), upd: id => dlgUpdate(id), update: id => { W.update(id, { status: val('uStatus'), due: val('uDue'), note: val('uNote') }); closeModal(); },
    closedlg: id => dlgClose(id), close: id => { const t = byId(id); if (!val('cResult').trim()) return toast('اكتب نتيجة المهمة وما تم إنجازه'); W.requestClose(id, { result: val('cResult'), evidence: val('cEvidence') }); closeModal(); },
    review: id => dlgReview(id), approve: (id, el) => { W.approve(id, el.dataset.rating); closeModal(); }, giveback: id => { if (!val('rReason').trim()) return toast('اكتب سبب الإعادة للموظف'); W.giveBack(id, val('rReason')); closeModal(); },
    force: (id, el) => { if (el.dataset.open === 'force') { dlgForce(id); } else { W.forceClose(id, { result: val('cResult'), rating: val('cRating') }); closeModal(); } },
    detail: id => dlgDetail(id), reassign: id => { const to = val('dReassign'); if (!to) return toast('اختر الموظف'); W.reassign(id, to); closeModal(); }, nudge: id => { const t = prompt('نص التنبيه (اختياري):', 'يرجى إعطاء هذه المهمة أولوية اليوم'); if (t === null) return; W.nudge(id, t); closeModal(); },
    reopen: id => { W.reopen(id); closeModal(); }, remove: id => { if (confirm('حذف المهمة نهائيًا؟')) { W.remove(id); closeModal(); } }, ack: id => W.ack(id),
    aprop: id => W.approveProp(id), rprop: id => { const r = prompt('سبب الرفض (اختياري):', ''); if (r === null) return; W.rejectProp(id, r); },
    emp: id => { filters = { ...filters, emp: id, status: 'open' }; go('tasks'); },
    adduser: () => dlgUser(''), edituser: id => dlgUser(id),
    saveuser: id => { const name = val('uName').trim(); if (!name) return toast('اكتب اسم الموظف'); const f = { name, username: val('uUser').trim() || name, title: val('uTitle').trim(), active: val('uActive') !== '0' }; if (id) { const u = userById(id); Object.assign(u, f, { updatedAt: nowISO() }); logA('تعديل موظف', null, name); } else { S.users.push({ id: uid('u'), role: 'employee', createdAt: nowISO(), updatedAt: nowISO(), ...f }); logA('إضافة موظف', null, name); } commit(); closeModal(); toast('تم الحفظ'); },
    deluser: id => { const u = userById(id); if (!u || u.role === 'admin') return; if (!confirm(`حذف ${u.name}؟ ستبقى مهامه محفوظة.`)) return; S.dtomb[String(id)] = nowISO(); S.users = S.users.filter(x => x !== u); logA('حذف موظف', null, u.name); commit(); closeModal(); },
    recdlg: () => dlgRecurring(), addrec: () => { if (!val('rTitle').trim()) return toast('اكتب عنوان المهمة'); S.rec.push({ id: uid('r'), title: val('rTitle').trim(), assignee: val('rAssignee'), freq: val('rFreq'), dow: +val('rDow'), dom: +val('rDom') || 1, active: true, updatedAt: nowISO() }); logA('جدولة مهمة متكررة', null, val('rTitle')); commit(); dlgRecurring(); },
    delrec: id => { const r = S.rec.find(x => x.id === id); if (r) { r.active = false; r.updatedAt = nowISO(); commit(); dlgRecurring(); } },
    print: () => printReport(), csv: () => exportCSV(), export: () => exportBackup(), import: () => importBackup(),
    sync: async () => { toast('جارٍ المزامنة…'); let ok = false; try { ok = await window.dailySyncNow(); } catch (_) { } toast(ok ? 'تمت المزامنة ✓' : (navigator.onLine ? 'تعذرت المزامنة — ستُعاد المحاولة تلقائيًا' : 'لا يوجد اتصال — تغييراتك محفوظة وسترفع عند عودته')); }, theme: () => toggleTheme(), home: () => { location.href = '../../index.html'; }
  };
  function onClick(e) {
    const f = e.target.closest('[data-f]'); if (f) { filters.status = f.dataset.f; render(); return; }
    const rp = e.target.closest('[data-rp]'); if (rp) { repPeriod = rp.dataset.rp; render(); return; }
    const v = e.target.closest('[data-view]'); if (v) { go(v.dataset.view); return; }
    const d = e.target.closest('[data-do]'); if (d) { e.preventDefault(); const fn = DO[d.dataset.do]; if (fn) fn(d.dataset.id, d); return; }
    if (e.target.closest('#dwFab')) dlgNew();
    if (e.target.closest('#menuToggle')) { $('#sidebar').classList.toggle('open'); document.body.classList.toggle('scc-mobile-drawer-open', $('#sidebar').classList.contains('open')); }
    if (e.target.id === 'navShade') { $('#sidebar').classList.remove('open'); document.body.classList.remove('scc-mobile-drawer-open'); }
  }
  function onInput(e) {
    if (e.target.id === 'fQ') { filters.q = e.target.value; render(); }
    else if (e.target.id === 'fEmp') { filters.emp = e.target.value; render(); } else if (e.target.id === 'fPrio') { filters.prio = e.target.value; render(); } else if (e.target.id === 'rEmp') { repEmp = e.target.value; render(); }
  }
  function toggleTheme() { const d = document.documentElement, n = d.dataset.theme === 'light' ? 'dark' : 'light'; d.dataset.theme = n; try { localStorage.setItem('dw26-theme', n); } catch (_) { } }

  /* ───────────── الإقلاع ───────────── */
  function boot() {
    try { const th = localStorage.getItem('dw26-theme'); if (th) document.documentElement.dataset.theme = th; } catch (_) { }
    loadAll(); me = resolveMe();
    document.addEventListener('click', onClick); document.addEventListener('input', onInput); document.addEventListener('change', onInput);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
    if (!me) { $('#dwView').innerHTML = `<div class="dw-empty"><div class="dw-empty-ico">${svg('user', 34)}</div><h4>يلزم تسجيل الدخول من المنصة</h4><p>ارجع للصفحة الرئيسية وسجّل دخولك، ثم افتح نظام الأعمال اليومية.</p><button class="dw-btn pri" data-do="home">الصفحة الرئيسية</button></div>`; setSync('err', 'غير مسجّل'); return; }
    try { const sv = sessionStorage.getItem('dwView'); if (sv && TITLES[sv] && (sv !== 'inbox' && sv !== 'team' || isAdmin())) view = sv; } catch (_) { }
    runRecurring(); render(); startSync();
    window.DailyWork = { state: S, workflow: W, snapshot, merge, render, go, isClosed, isLate };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
