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
  font-family:Tahoma,"Segoe UI",Arial,sans-serif!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{width:auto!important;height:auto!important;overflow:visible!important;display:block!important}
#scc-bar{position:sticky;top:0;z-index:50;display:flex;gap:10px;align-items:center;justify-content:space-between;padding:10px 18px;background:#1c3d52;color:#fff;font:600 14px Tahoma,Arial}
#scc-bar b{font-weight:700}#scc-bar .acts{display:flex;gap:8px}
#scc-bar button{font:inherit;border:0;border-radius:8px;padding:8px 18px;cursor:pointer;background:#c9a24a;color:#1b1b1b;font-weight:700}
#scc-bar button.sec{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.4)}
#scc-pages{padding:18px 0 30px}
.scc-sheet{position:relative;width:${W}mm;height:${H - 0.8}mm;margin:0 auto 14px;background:#fff;overflow:hidden;box-shadow:0 2px 14px rgba(0,0,0,.18);display:flex;flex-direction:column}
.scc-lh{display:block;width:100%;height:${hdrH}mm;object-fit:contain;object-position:center top;flex:none}
.scc-ftw{flex:none;margin-top:auto}
.scc-ft{display:block;width:100%;height:${ftrH}mm;object-fit:contain;object-position:center bottom}
.scc-pg{display:flex;justify-content:space-between;align-items:center;padding:0 ${land ? 14 : 14}mm 1.5mm;font-size:9px;color:#51606b;direction:rtl}
.scc-pg span{white-space:nowrap}
.scc-body{flex:1 1 auto;min-height:0;padding:3mm 14mm 0;overflow:hidden;font-size:12.5px;line-height:1.75;color:#17232b;text-align:right;background:#fff!important}
.scc-body{--bg:#fff;--card:#fff;--panel:#fff;--surface:#fff;--surface-2:#f6f8fa;--text:#17232b;--text-muted:#51606b;--muted:#51606b;--border:#cfd8de;--line:#cfd8de;--gold:#a98742;--navy:#1c4960;--ink:#17232b;--cv-bg:#fff;--cv-text:#17232b}
.scc-body *{box-sizing:border-box;max-width:100%}
.scc-body .seal-ring,.scc-body .brand-seal,.scc-body .report-footer,.scc-body .scc27-report,.scc-body .lease-actions,.scc-body .lease-report-tools{display:none!important}
.scc-body .report-doc,.scc-body .lease-paper,.scc-body .report-wrap{background:#fff!important;color:#17232b!important;border:0!important;box-shadow:none!important;padding:0!important;margin:0!important;width:auto!important;max-width:none!important}
.scc-body .report-header,.scc-body .lease-paper-head{background:none!important;border:0!important;padding:0!important;margin:0 0 6px!important;text-align:center!important;display:block!important}
.scc-body .report-note{background:#f6f8fa!important;border:1px solid #cfd8de!important;border-inline-start:4px solid #c9a24a!important;color:#17232b!important;padding:8px 10px;margin:10px 0;border-radius:4px;font-size:12px}
.scc-body,.scc-body.ex38-sheet{max-width:none!important;width:auto!important;margin:0!important;display:block!important;background:#fff!important}
.scc-sys{font-size:11.5px;font-weight:700;color:#51606b;border-bottom:1px solid #cfd8de;padding-bottom:5px;margin:0 0 8px}
.scc-title{font-size:22px!important;font-weight:800!important;color:#173d50!important;text-align:center!important;margin:6px 0 4px!important;line-height:1.5!important;border:0!important;padding:0!important}
.scc-rule{height:3px;border:0;border-top:1px solid #c9a24a;border-bottom:1px solid #c9a24a;margin:4px 0 8px;background:none}
.scc-meta{display:flex;flex-wrap:wrap;gap:4px 22px;justify-content:center;font-size:11px;color:#3f4e58;margin:0 0 12px}
.scc-meta b{color:#173d50}
.scc-body h1,.scc-body h2,.scc-body h3,.scc-body h4{color:#173d50!important;line-height:1.5;margin:12px 0 6px;break-after:avoid}
.scc-body h2{font-size:16px;border-inline-start:4px solid #c9a24a;padding-inline-start:8px}
.scc-body h3{font-size:14px}
.scc-body p{margin:4px 0 8px}
.scc-body table{width:100%;border-collapse:collapse;direction:rtl;font-size:${land ? 10.5 : 11}px;margin:6px 0 10px;background:#fff!important}
.scc-body th,.scc-body td{border:1px solid #c5d0d7!important;padding:5px 6px!important;text-align:right;vertical-align:middle;overflow-wrap:anywhere;word-break:normal;line-height:1.55;color:#17232b!important;background:transparent}
.scc-body th{background:#1c4960!important;color:#fff!important;font-weight:700;text-align:center}
.scc-body tbody tr:nth-child(even) td{background:#f3f6f8!important}
.scc-body td:first-child,.scc-body th:first-child{text-align:center}
.scc-body caption{font-weight:700;margin-bottom:4px;text-align:right}
.scc-body img,.scc-body svg{max-width:100%;height:auto}
.scc-body .kpi-card,.scc-body .card,.scc-body .cx-panel,.scc-body .dx-tile,.scc-body .lx-kpi,.scc-body .summary,.scc-body .ex38-count{background:#f6f8fa!important;border:1px solid #cfd8de!important;color:#17232b!important;box-shadow:none!important;border-radius:6px!important}
.scc-body [class*="grid"],.scc-body [class*="kpis"],.scc-body .kpis,.scc-body .kpi-row,.scc-body .stats{gap:8px!important}
.scc-body [class*="kpis"],.scc-body .kpi-row,.scc-body .stats{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(135px,1fr))!important}
.scc-body [class*=badge],.scc-body [class*=pill],.scc-body [class*=chip],.scc-body [class*=tag],.scc-body [class*=status]{border-style:solid!important;box-shadow:none!important}
.scc-sign{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:22px;font-size:11px;color:#3f4e58;break-inside:avoid}
.scc-sign div{border-top:1px solid #8c9aa4;padding-top:5px;text-align:center;min-height:38px}
.scc-sign b{display:block;color:#173d50;margin-bottom:2px}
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
          !/grid|kpi|stats|card|cards|tile|panel|summary/.test(n.className || '') && depth < 4 && !n.style.display.includes('grid') && !n.style.display.includes('flex');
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
        const minRows = 90; // لا نبدأ جدولًا في أسفل الصفحة إذا لم يتسع لترويسته وصف على الأقل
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

  function esc(x) { return String(x ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  /* ---------- فتح نافذة التقرير ---------- */
  function shell(w, land, title) {
    const d = w.document;
    d.open();
    d.write(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style id="scc-print-css">${css(land)}</style></head><body><div id="scc-bar"><b>${esc(title)}</b><div class="acts"><button id="scc-print" type="button">طباعة / حفظ PDF</button><button class="sec" id="scc-close" type="button">إغلاق</button></div></div><div id="scc-pages"></div></body></html>`);
    d.close();
    d.getElementById('scc-print').onclick = async () => {
      await Promise.all([...d.images].map(i => i.decode ? i.decode().catch(() => {}) : 0));
      w.focus(); w.print();
    };
    d.getElementById('scc-close').onclick = () => w.close();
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
    shell(w, landscape, opt.title || 'تقرير');
    if (opt.styles) { const st = w.document.createElement('style'); st.id = 'scc-page-styles'; st.textContent = opt.styles; w.document.head.insertBefore(st, w.document.getElementById('scc-print-css')); }
    // انتظر الصور ثم قسّم
    const run = () => { try { build(w.document, { ...opt, html, landscape }); } catch (e) { console.error('SCCPrint', e); w.document.getElementById('scc-pages').innerHTML = '<p style="padding:30px;text-align:center">تعذر إعداد التقرير. أعد المحاولة.</p>'; } };
    setTimeout(run, 20);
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
        const w = openReport({ title: '', system: systemName(), node: el, styles: harvestStyles(el) });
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
