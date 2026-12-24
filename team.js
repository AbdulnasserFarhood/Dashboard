/* =========================================================
   متابعة الفريق — يقرأ ويكتب إلى نفس Google Sheet القديم
   (يعرض كل المهام، الأحدث أولاً، مع تحديث تلقائي كل دقيقة)
   ========================================================= */
(function () {
  "use strict";

  /* ===== الإعدادات: نفس رابط الـ Web App السابق ===== */
  const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzHkm-Oa1bvLQLOEbkvkSp71cUri_25mO8D9MUOaww3VzeYvNzuQUrjPPVCv6KqV1PV/exec';
  const DEFAULT_PROJECT = 'RoboGeex';
  /* =================================================== */

  const PEOPLE = [
    { n: 'Abdulnasser', k: 'abdulnasser', photo: 'team/abdulnasser.jpg', link: 'https://www.robogeex.com/odoo/action-469' },
    { n: 'Khaled Moussa', k: 'khaled', photo: 'team/khaled.jpg', link: 'https://www.robogeex.com/odoo/action-469' },
    // link: زر يفتح الموقع الرسمي لتسجيل المهام (اختياري)
    { n: 'Osama Ammar', k: 'osama', photo: 'team/osama.jpg', link: 'https://attendance.35-252-108-239.sslip.io/en/dashboard' },
    { n: 'Ali Khalaf', k: 'ali', photo: 'team/ali.jpg', link: 'https://attendance.35-252-108-239.sslip.io/en/tasks/1684' },
  ];
  const TYPES = ['مونتاج', 'تصميم جرافيك', 'كتابة محتوى', 'تصوير فيديو', 'تصوير فوتوغرافي', 'توثيق ومتابعة', 'تحرير وترجمة', 'تغطية فعالية', 'تسويق', 'أخرى', 'تنسيق مناهج'];
  const PROJECTS = ['RoboGeex', 'InJoy Toys', 'FGC', 'FGC & RoboGeex', 'curricula'];

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // أيقونة الغياب: 01 برتقالي (عادي) · 02 أصفر (غائب اليوم)
  const ABS_ICON = '<svg class="abs-ic" viewBox="0 0 236.01 147.36" aria-hidden="true"><path d="M129.13,142.73c-.72-2.11-1.25-4.04-1.24-6.35l.07-56.4c0-5.98,5.13-10.05,10.85-10.05l83.33.03c6.06,0,10.39,4.97,10.39,10.67l-.03,20.33c0,2.05-1.8,3.4-3.58,3.32s-3.3-1.4-3.3-3.42l-.03-20.67c0-1.75-1.57-3.32-3.45-3.32h-83.77c-2.01,0-3.54,1.6-3.54,3.55v56.81c0,2,1.41,3.76,3.58,3.76h83.7c2.08,0,3.49-1.75,3.49-3.59l.03-20.62c0-1.84,1.79-3.17,3.31-3.24s3.54,1.19,3.55,3.06l.06,19.86c0,2.05-.48,4.08-1.26,6.09M4.85,142.6c-.85-2.01-1.32-3.72-1.32-5.76v-56.16c0-5.9,4.33-10.66,10.32-10.7l6.97-.05c4.48-8.4,11.46-14.93,20.5-18.63-10.54-6.79-15.28-18.65-12.3-30.53C31.72,10.07,40.93,1.91,52.11,0h7.37c11.15,1.66,20.4,10.11,23.12,20.69,3.08,11.98-1.84,23.84-12.18,30.59,8.94,3.62,16.05,10.07,20.48,18.65h6.46c5.47-.03,10.73,4.1,10.73,10.04l.05,57.62c0,1.66-.65,3.3-1.33,4.98M76.59,27.69c0-11.46-9.29-20.76-20.76-20.76s-20.76,9.29-20.76,20.76,9.29,20.76,20.76,20.76,20.76-9.29,20.76-20.76ZM82.81,69.88c-6.47-9.74-16.74-14.51-27.22-14.47-10.45.03-20.41,5.26-26.7,14.51l53.92-.04ZM97.83,140.99c2.26-.36,3.4-1.79,3.4-3.77v-56.8c0-1.95-1.54-3.55-3.55-3.55H13.92c-2.05.17-3.23,1.39-3.47,3.38v57.09c0,1.95,1.43,3.65,3.5,3.65h83.88Z"/><path d="M204.83,50.79l-7.33,7.33c-2.08,2.24-6.03,2.92-8.33.67l-8.94-8.76-8.42,8.35c-2.29,2.26-5.91,2.27-8.3.34l-8.34-8.34c-1.86-2.27-2.1-5.89.06-8.07l8.63-8.69-8.17-8.15c-2.48-2.46-2.72-6.22-.28-8.84l7.6-7.61c2.4-2.46,6.34-2.61,8.81-.14l8.4,8.37,8.94-8.81c2.38-2.34,6.5-1.47,8.5.8l7.66,7.68c1.92,2.38,1.92,6.01-.34,8.29l-8.34,8.42,8.56,8.69c2.34,2.38,1.84,6.34-.37,8.47Z"/><path d="M185.96,112.35h-11.66c-1.77,0-3.08-2.03-3.09-3.39,0-1.9,1.39-3.48,3.48-3.49l10.63-.03c2.11,0,3.58,1.15,3.83,3.13.19,1.49-.97,3.78-3.19,3.78Z"/><path d="M98.66,76.92c1.37,0,2.48,1.11,2.48,2.48v58.47c0,1.37-1.11,2.48-2.48,2.48H13.01c-1.37,0-2.48-1.11-2.48-2.48v-58.47c0-1.37,1.11-2.48,2.48-2.48h85.65ZM98.66,69.92H13.01c-5.24,0-9.48,4.25-9.48,9.48v58.47c0,5.24,4.25,9.48,9.48,9.48h85.65c5.24,0,9.48-4.25,9.48-9.48v-58.47c0-5.24-4.25-9.48-9.48-9.48h0Z"/><path d="M223.04,76.92c1.37,0,2.48,1.11,2.48,2.48v58.47c0,1.37-1.11,2.48-2.48,2.48h-85.65c-1.37,0-2.48-1.11-2.48-2.48v-58.47c0-1.37,1.11-2.48,2.48-2.48h85.65ZM223.04,69.92h-85.65c-5.24,0-9.48,4.25-9.48,9.48v58.47c0,5.24,4.25,9.48,9.48,9.48h85.65c5.24,0,9.48-4.25,9.48-9.48v-58.47c0-5.24-4.25-9.48-9.48-9.48h0Z"/></svg>';
  const ABS_ICON_ON = '<svg class="abs-ic" viewBox="0 0 236.01 147.36" aria-hidden="true"><path d="M129.13,142.73c-.72-2.11-1.25-4.04-1.24-6.35l.07-56.4c0-5.98,5.13-10.05,10.85-10.05l83.33.03c6.06,0,10.39,4.97,10.39,10.67l-.03,20.33c0,2.05-1.8,3.4-3.58,3.32s-3.3-1.4-3.3-3.42l-.03-20.67c0-1.75-1.57-3.32-3.45-3.32h-83.77c-2.01,0-3.54,1.6-3.54,3.55v56.81c0,2,1.41,3.76,3.58,3.76h83.7c2.08,0,3.49-1.75,3.49-3.59l.03-20.62c0-1.84,1.79-3.17,3.31-3.24s3.54,1.19,3.55,3.06l.06,19.86c0,2.05-.48,4.08-1.26,6.09M4.85,142.6c-.85-2.01-1.32-3.72-1.32-5.76v-56.16c0-5.9,4.33-10.66,10.32-10.7l6.97-.05c4.48-8.4,11.46-14.93,20.5-18.63-10.54-6.79-15.28-18.65-12.3-30.53C31.72,10.07,40.93,1.91,52.11,0h7.37c11.15,1.66,20.4,10.11,23.12,20.69,3.08,11.98-1.84,23.84-12.18,30.59,8.94,3.62,16.05,10.07,20.48,18.65h6.46c5.47-.03,10.73,4.1,10.73,10.04l.05,57.62c0,1.66-.65,3.3-1.33,4.98M76.59,27.69c0-11.46-9.29-20.76-20.76-20.76s-20.76,9.29-20.76,20.76,9.29,20.76,20.76,20.76,20.76-9.29,20.76-20.76ZM82.81,69.88c-6.47-9.74-16.74-14.51-27.22-14.47-10.45.03-20.41,5.26-26.7,14.51l53.92-.04ZM97.83,140.99c2.26-.36,3.4-1.79,3.4-3.77v-56.8c0-1.95-1.54-3.55-3.55-3.55H13.92c-2.05.17-3.23,1.39-3.47,3.38v57.09c0,1.95,1.43,3.65,3.5,3.65h83.88Z"/><path d="M204.83,50.79l-7.34,7.33c-2.07,2.24-6.03,2.92-8.32.67l-8.94-8.76-8.43,8.35c-2.28,2.26-5.9,2.27-8.29.34l-8.34-8.34c-1.87-2.27-2.11-5.89.06-8.07l8.63-8.69-8.18-8.15c-2.47-2.46-2.72-6.22-.28-8.84l7.61-7.61c2.4-2.46,6.34-2.61,8.81-.14l8.4,8.37,8.93-8.81c2.38-2.34,6.51-1.47,8.51.8l7.66,7.68c1.91,2.38,1.91,6.01-.35,8.29l-8.34,8.42,8.57,8.69c2.34,2.38,1.83,6.34-.37,8.47Z"/><path d="M185.96,112.35h-11.66c-1.77,0-3.08-2.03-3.09-3.39,0-1.9,1.39-3.48,3.48-3.49l10.63-.03c2.11,0,3.58,1.15,3.83,3.13.19,1.49-.97,3.78-3.19,3.78Z"/><path d="M61.92,112.3l-11.64.09c-2.03.01-3.43-1.81-3.42-3.37.01-2.22,1.58-3.58,3.84-3.58l10.64.03c1.92,0,3.27,1.38,3.47,3.16.13,1.22-.94,3.66-2.89,3.67Z"/><path d="M98.68,76.92c1.37,0,2.48,1.11,2.48,2.48v58.47c0,1.37-1.11,2.48-2.48,2.48H13.02c-1.37,0-2.48-1.11-2.48-2.48v-58.47c0-1.37,1.11-2.48,2.48-2.48h85.65ZM98.68,69.92H13.02c-5.24,0-9.48,4.25-9.48,9.48v58.47c0,5.24,4.25,9.48,9.48,9.48h85.65c5.24,0,9.48-4.25,9.48-9.48v-58.47c0-5.24-4.25-9.48-9.48-9.48h0Z"/><path d="M223.02,76.92c1.37,0,2.48,1.11,2.48,2.48v58.47c0,1.37-1.11,2.48-2.48,2.48h-85.65c-1.37,0-2.48-1.11-2.48-2.48v-58.47c0-1.37,1.11-2.48,2.48-2.48h85.65ZM223.02,69.92h-85.65c-5.24,0-9.48,4.25-9.48,9.48v58.47c0,5.24,4.25,9.48,9.48,9.48h85.65c5.24,0,9.48-4.25,9.48-9.48v-58.47c0-5.24-4.25-9.48-9.48-9.48h0Z"/></svg>';

  const cols = $("teamCols");
  const status = $("teamStatus");
  if (!cols) return; // لوحة الفريق غير موجودة في هذه الصفحة

  let rows = [], cur = 0;

  /* ----- بناء الأعمدة ----- */
  $("team-n-0").textContent = PEOPLE[0].n;
  if (PEOPLE[0].link) {
    const btns = document.querySelector('.team-sup .ch-btns');
    if (btns) btns.insertAdjacentHTML('afterbegin', `<a class="team-ext" href="${esc(PEOPLE[0].link)}" target="_blank" rel="noopener" title="فتح الموقع الرسمي لتسجيل مهام ${esc(PEOPLE[0].n)}">↗ التسجيل الرسمي</a>`);
  }
  cols.innerHTML = PEOPLE.slice(1).map((p, i) => {
    const idx = i + 1;
    return `<div class="box team-col">
      <div class="ch"><strong>${esc(p.n)}</strong><span class="ch-btns">${p.link ? `<a class="team-ext" href="${esc(p.link)}" target="_blank" rel="noopener" title="فتح الموقع الرسمي لتسجيل مهام ${esc(p.n)}">↗ الرسمي</a>` : ''}<button class="team-brk" type="button" data-brk="${idx}" disabled>☕ استراحة</button><button class="team-abs" type="button" data-abs="${idx}" title="تسجيل غياب اليوم">${ABS_ICON}<span>غياب</span></button></span><button class="team-plus" type="button" data-i="${idx}" title="إضافة مهمة">+</button></div>
      <div class="brk-warn" id="team-bw-${idx}" hidden></div>
      <div class="stat" id="team-s-${idx}"></div>
      <div id="team-t-${idx}"></div>
      <div id="team-l-${idx}"></div>
    </div>`;
  }).join("");

  $("teamTy").innerHTML = TYPES.map((t) => `<option>${esc(t)}</option>`).join("");
  $("teamPr").innerHTML = PROJECTS.map((t) => `<option ${t === DEFAULT_PROJECT ? 'selected' : ''}>${esc(t)}</option>`).join("");

  /* ----- عرض مهام كل شخص ----- */
  // كل شخص: أحدث المهام أولاً. الإحصائية للشهر الحالي، والقائمة تعرض آخر SHOW_N مهام مع زر "عرض المزيد"
  const SHOW_N = 2;
  const expanded = new Set();
  const thisMonth = () => new Date().toLocaleDateString('en-CA').slice(0, 7); // "2026-11"
  const DAY = 86400000;
  const OPEN_DAYS = 3;      // مهمة غير مكتملة أقدم من هذا = تنبيه
  const LOOKBACK_DAYS = 30; // لا ننبّه على مهام أقدم من شهر
  const BEST_MIN = 5;       // أقل عدد مهام بالشهر لدخول مقارنة «الأفضل أداءً»
  const TEAM_PHOTO = 'team/team.jpg'; // صورة الفريق على كرت المجموع
  const WEEK_HOURS = 35;    // ساعات الدوام المطلوبة بالأسبوع (الأحد → الخميس)
  const MONTH_HOURS = 152;  // ساعات الدوام المطلوبة بالشهر
  const SHIFT_END = 16;     // اليوم الحالي يُحسب ضمن المطلوب بعد هذه الساعة فقط
  const WORK_DAYS = [0, 1, 2, 3, 4]; // الأحد → الخميس
  let holidays = [];        // من ورقة «العطل»

  const belongs = (p, r) => String(r.name || '').toLowerCase().includes(String(p.k).toLowerCase());
  const stOf = (r) => String(r.status || '').trim();
  const isAbsence = (r) => stOf(r) === 'غياب';
  const isDone = (r) => stOf(r) === 'تم';
  const inMonth = (r) => String(r.date).startsWith(thisMonth());
  const daysAgo = (r) => Math.floor((Date.now() - new Date(String(r.date) + 'T00:00:00').getTime()) / DAY);
  const noTime = (r) => !isAbsence(r) && !(parseFloat(r.hours) > 0) && !r.timer;
  // نفس المهمة رغم اختلاف الأحرف الكبيرة والمسافات وبادئة Fusion 360
  const normDesc = (s) => String(s || '').toLowerCase().replace(/^fusion 360 \|\s*/, '').replace(/\s+/g, ' ').trim();
  // مفتاح «مرن» يجمع الأخطاء الإملائية الشائعة (certeficate = certificate)
  const looseKey = (s) => normDesc(s).replace(/[aeiouy]/g, '').replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim();

  function personMonth(p) {
    const list = rows.filter((r) => belongs(p, r) && inMonth(r) && !isAbsence(r));
    const done = list.filter(isDone).length;
    return { list, total: list.length, done, pct: list.length ? Math.round(done / list.length * 100) : 0 };
  }
  // آخر سجل لكل مهمة عند الشخص + آخر موعد تسليم مسجّل لهذه المهمة
  const todayIso = () => new Date().toLocaleDateString('en-CA');
  function latestByTask(p) {
    const latest = new Map(), due = new Map();
    rows.filter((r) => belongs(p, r) && !isAbsence(r) && daysAgo(r) <= LOOKBACK_DAYS).forEach((r) => {
      const k = looseKey(r.desc);
      const c = latest.get(k);
      if (!c || String(r.date) > String(c.date) || (r.date === c.date && r._i > c._i)) latest.set(k, r);
      if (r.due) { const d = due.get(k); if (!d || String(r.date) >= String(d.date)) due.set(k, { date: r.date, due: r.due }); }
    });
    return [...latest.entries()].map(([k, r]) => ({ r, due: due.has(k) ? due.get(k).due : '' }));
  }
  // متأخرة: موعد التسليم مرّ وآخر سجل للمهمة ليس «تم»
  let lateDue = new Map(); // صف → موعد التسليم الذي مرّ
  const daysLate = (due) => Math.floor((new Date(todayIso() + 'T00:00:00') - new Date(due + 'T00:00:00')) / DAY);
  function lateTasks(p) {
    return latestByTask(p).filter((x) => !isDone(x.r) && x.due && x.due < todayIso())
      .map((x) => { lateDue.set(x.r, x.due); return x.r; });
  }
  // مفتوحة: آخر سجل ليس «تم» وعمره أكثر من 3 أيام (والمتأخرة لها تنبيهها الخاص)
  function openTasks(p) {
    return latestByTask(p).filter((x) => !isDone(x.r) && daysAgo(x.r) > OPEN_DAYS && !(x.due && x.due < todayIso())).map((x) => x.r);
  }

  let flags = new Map(); // صف → ['time', 'open']
  const addFlag = (r, f) => flags.set(r, [...(flags.get(r) || []), f]);

  function taskCard(r) {
    const f = flags.get(r) || [];
    return `<div class="team-task${f.length ? ' flagged' : ''}">${esc(r.desc)}<div class="m"><span>${esc(r.date)}</span><span class="${isDone(r) ? 'ok' : 'pt'}">${esc(r.status)}</span><span>${esc(r.hours || '—')} س</span>${r.timer ? `<span class="tm" title="المدة الفعلية من المؤقت">⏱ ${esc(r.timer)}</span>` : ''}${r.due && !isDone(r) ? `<span class="due" title="موعد التسليم">📅 ${esc(r.due)}</span>` : ''}</div>`
      + (f.length ? `<div class="flags">${f.includes('late') ? `<span class="flag late" title="موعد التسليم ${esc(lateDue.get(r))} مرّ ولم تُسجَّل المهمة «تم»">⏰ متأخرة ${daysLate(lateDue.get(r))} يوم عن موعدها</span>` : ''}${f.includes('time') ? '<span class="flag" title="لا يوجد وقت بداية/نهاية ولا مدة مؤقت لهذه المهمة">⏱ بلا وقت مسجّل</span>' : ''}${f.includes('open') ? `<span class="flag open" title="آخر حالة لهذه المهمة ليست «تم»">⚠️ مفتوحة منذ ${daysAgo(r)} أيام</span>` : ''}</div>` : '')
      // أزرار الإصلاح السريع — تعدّل نفس الصف في الشيت مباشرة
      + (f.length && r.row ? `<div class="fix" data-row="${r.row}">
          ${f.includes('open') || f.includes('late') ? '<button type="button" class="fix-btn done" data-fix="done">✓ تمّت</button>' : ''}
          ${f.includes('time') ? '<button type="button" class="fix-btn" data-fix="time">+ وقت</button>' : ''}
        </div>
        <div class="fix-time" data-row="${r.row}" hidden>
          <label>من <input type="time" step="900" value="09:00" class="ft-start"></label>
          <label>إلى <input type="time" step="900" value="10:00" class="ft-end"></label>
          <button type="button" class="fix-btn done" data-fix="save-time">حفظ</button>
          <button type="button" class="fix-btn" data-fix="cancel-time">إلغاء</button>
        </div>
        <div class="fix-err"></div>` : '')
      + `</div>`;
  }

  function render() {
    flags = new Map();
    lateDue = new Map();
    const alerts = [];
    PEOPLE.forEach((p, i) => {
      const mine = rows
        .filter((r) => belongs(p, r))
        // الأحدث تاريخاً أولاً؛ وفي نفس اليوم الصف المضاف لاحقاً في الشيت أولاً
        .sort((a, b) => String(b.date).localeCompare(String(a.date)) || b._i - a._i);
      const ms = personMonth(p);
      const hours = ms.list.reduce((a, r) => a + (parseFloat(r.hours) || 0), 0);
      const missing = ms.list.filter(noTime);
      const open = openTasks(p);
      const late = lateTasks(p);
      late.forEach((r) => addFlag(r, 'late'));
      missing.forEach((r) => addFlag(r, 'time'));
      open.forEach((r) => addFlag(r, 'open'));
      if (missing.length || open.length || late.length) alerts.push({ i, missing: missing.length, open: open.length, late: late.length });

      const statEl = $("team-s-" + i);
      const listEl = $("team-l-" + i);
      if (statEl) statEl.textContent = `هذا الشهر: ${ms.total} مهام · ${hours.toFixed(2)} ساعة · إنجاز ${ms.pct}%`;
      if (listEl) {
        const rest = mine.slice(SHOW_N);
        const isOpen = expanded.has(i);
        listEl.innerHTML = (mine.slice(0, SHOW_N).map(taskCard).join('') || '<div class="team-msg">لا مهام بعد</div>')
          + (rest.length ? `
            <div class="team-extra${isOpen ? ' open' : ''}" id="team-x-${i}"><div class="team-extra-inner">${rest.map(taskCard).join('')}</div></div>
            <button type="button" class="team-more${isOpen ? ' open' : ''}" data-more="${i}" aria-expanded="${isOpen}">
              <span class="lbl">${moreLabel(isOpen, mine.length)}</span><span class="chev">▾</span>
            </button>` : '');
      }
    });
    renderAlerts(alerts);
    renderStats();
    renderAbsence();
    renderResults();
  }

  /* =========================================================
     ☕ الاستراحة: 12:15 → 1:00. بعد 1:05 إذا لم تُنهَ يظهر تحذير أحمر في عمود الشخص
     ========================================================= */
  const BREAK_FROM = [12, 15], BREAK_TO = [13, 0], BREAK_GRACE = 5; // دقائق سماح بعد نهاية الاستراحة
  let breaks = [], breakSkew = 0;
  const p2 = (x) => String(x).padStart(2, '0');
  const brkHm = (ms) => { const d = new Date(ms); return p2(d.getHours()) + ':' + p2(d.getMinutes()); };
  const nowMs = () => Date.now() + breakSkew;
  const atToday = (hm, plusMin) => { const d = new Date(nowMs()); d.setHours(hm[0], hm[1] + (plusMin || 0), 0, 0); return d.getTime(); };
  function setBreaks(list, serverNow) {
    if (Array.isArray(list)) breaks = list;
    if (serverNow) breakSkew = serverNow - Date.now();
    renderBreaks();
  }
  function breakOf(i) {
    const k = String(PEOPLE[i].k).toLowerCase();
    const mine = breaks.filter((b) => String(b.name).toLowerCase().includes(k) && b.start);
    return mine.find((b) => !b.end) || mine.sort((a, b) => b.start - a.start)[0] || null;
  }
  function renderBreaks() {
    const t = nowMs(), from = atToday(BREAK_FROM), to = atToday(BREAK_TO), grace = atToday(BREAK_TO, BREAK_GRACE);
    const inWindow = t >= from && t < to;
    document.querySelectorAll('.team-brk').forEach((btn) => {
      if (btn.dataset.busy) return;
      const i = +btn.dataset.brk, b = breakOf(i);
      const active = b && !b.end, late = active && t > grace;
      const col = btn.closest('.team-col, .team-sup');
      const warn = $("team-bw-" + i);
      btn.className = 'team-brk' + (active ? ' on' : '') + (late ? ' late' : '');
      if (active) {
        btn.disabled = false;
        btn.textContent = late ? `⚠️ إنهاء الاستراحة` : `☕ إنهاء · باقي ${Math.max(0, Math.ceil((to - t) / 60000))} د`;
        btn.title = 'بدأت الاستراحة ' + brkHm(b.start) + ' — اضغط عند الرجوع';
      } else {
        btn.disabled = !inWindow;
        if (b) btn.innerHTML = `☕ <span dir="ltr">${brkHm(b.start)}–${brkHm(b.end)}</span>`; else btn.textContent = '☕ استراحة';
        btn.title = inWindow ? 'بدء الاستراحة (حتى 1:00)' : 'الاستراحة من 12:15 حتى 1:00';
      }
      col && col.classList.toggle('brk-late', !!late);
      if (!warn) return;
      if (late) {
        warn.hidden = false; warn.className = 'brk-warn';
        warn.textContent = `⚠️ لم يُنهِ الاستراحة — متأخر ${Math.round((t - to) / 60000)} دقيقة (بدأت ${brkHm(b.start)})`;
      } else if (b && b.end && b.end > grace) {
        warn.hidden = false; warn.className = 'brk-warn soft';
        warn.textContent = `⚠️ رجع من الاستراحة متأخراً ${Math.round((b.end - to) / 60000)} دقيقة (الساعة ${brkHm(b.end)})`;
      } else {
        warn.hidden = true;
      }
    });
  }
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('.team-brk');
    if (!btn || btn.disabled || btn.dataset.busy) return;
    const i = +btn.dataset.brk, b = breakOf(i);
    const action = b && !b.end ? 'break-end' : 'break-start';
    btn.dataset.busy = '1'; btn.disabled = true; btn.textContent = '…';
    try {
      const j = await (await fetch(SCRIPT_URL, { method: 'POST', body: JSON.stringify({ action, name: PEOPLE[i].n, key: teamKey }) })).json();
      if (j.auth === false) { showAuth(j.error); return; }
      if (!j.ok) status.textContent = j.error || 'تعذّر تسجيل الاستراحة';
      delete btn.dataset.busy;
      setBreaks(j.breaks, j.now);
    } catch (x) {
      status.textContent = 'تعذّر الاتصال بالشيت — حاول مجدداً';
    } finally {
      delete btn.dataset.busy; renderBreaks();
    }
  });
  setInterval(() => { if (!document.hidden) renderBreaks(); }, 15 * 1000);

  /* =========================================================
     📊 النتائج: بطاقة لكل شخص بنتائج شهر كامل (الشهر يُختار من القائمة)
     ========================================================= */
  const AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const RES_COLORS = ['#156082', '#FBC132', '#E97132', '#FB416A'];
  const monthLabel = (ym) => { const [y, m] = ym.split('-').map(Number); return AR_MONTHS[m - 1] + ' ' + y; };
  let resMonth = '';
  function monthResult(p, ym) {
    const [y, m] = ym.split('-').map(Number);
    const mine = rows.filter((r) => belongs(p, r) && String(r.date).startsWith(ym));
    const tasks = mine.filter((r) => !isAbsence(r));
    const done = tasks.filter(isDone);
    const absent = new Set(mine.filter(isAbsence).map((r) => r.date)).size;
    const noTimeN = tasks.filter((r) => !(parseFloat(r.hours) > 0) && !r.timer).length;
    const h = hoursStats(p, new Date(y, m - 1, 1), new Date(y, m, 0), MONTH_HOURS);
    // متأخرة: موعد التسليم مرّ وآخر سجل للمهمة (خلال الشهر) ليس «تم»
    const monthEnd = ym + '-31', today = isoOf(new Date());
    const cut = today < monthEnd ? today : monthEnd;
    const latest = new Map(), due = new Map();
    tasks.forEach((r) => {
      const k = looseKey(r.desc), c = latest.get(k);
      if (!c || String(r.date) > String(c.date) || (r.date === c.date && r._i > c._i)) latest.set(k, r);
      if (r.due && (!due.has(k) || String(r.date) >= String(due.get(k).date))) due.set(k, r);
    });
    const late = [...latest.entries()].filter(([k, r]) => !isDone(r) && due.has(k) && due.get(k).due < cut).length;
    const types = {};
    tasks.forEach((r) => { const t = String(r.type || '').trim() || 'بدون نوع'; types[t] = (types[t] || 0) + 1; });
    const doneNames = [];
    done.forEach((r) => { if (!doneNames.some((x) => looseKey(x) === looseKey(r.desc))) doneNames.push(r.desc); });
    return { total: tasks.length, done: done.length, pct: tasks.length ? Math.round(done.length / tasks.length * 100) : 0,
      hours: h.logged, target: h.target, absent, late, noTime: noTimeN,
      types: Object.entries(types).sort((a, b) => b[1] - a[1]).slice(0, 4), doneNames };
  }
  function resCard(p, i, R, best) {
    const sup = i === 0;
    const kpi = (v, l, cls) => `<div class="res-kpi${cls ? ' ' + cls : ''}"><b>${v}</b><span>${l}</span></div>`;
    const hp = R.target ? Math.min(100, Math.round(R.hours / R.target * 100)) : 0;
    return `<article class="res-card${sup ? ' sup' : ''}${best ? ' best' : ''}" style="--c:${RES_COLORS[i % RES_COLORS.length]}">
      ${best ? '<span class="res-crown">👑 الأفضل أداءً</span>' : ''}
      <header class="res-head">
        ${p.photo ? `<img class="res-ph" src="${esc(p.photo)}" alt="${esc(p.n)}" loading="lazy">` : `<span class="res-ph">${esc(p.n.charAt(0))}</span>`}
        <div><h3>${esc(p.n)}</h3><small>${sup ? 'المشرف' : 'فريق الميديا'}</small></div>
      </header>
      <div class="res-kpis">
        ${kpi(R.total, 'مهمة')}
        ${kpi(R.done, 'مكتملة')}
        ${kpi(R.pct + '%', 'نسبة الإنجاز')}
        ${kpi(R.hours + `<small> / ${R.target}</small>`, 'ساعة عمل', R.target && R.hours < R.target * 0.8 && monthIsPast(resMonth) ? 'low' : '')}
        ${kpi(R.absent, 'يوم غياب', R.absent ? 'warn' : '')}
        ${kpi(R.late, 'متأخرة', R.late ? 'warn' : '')}
        ${kpi(R.noTime, 'بلا وقت', R.noTime ? 'warn' : '')}
      </div>
      <div class="res-bars">
        <div class="res-bar"><span>الإنجاز</span><i><em style="width:${R.pct}%"></em></i><b>${R.pct}%</b></div>
        <div class="res-bar"><span>الساعات</span><i><em style="width:${hp}%"></em></i><b>${hp}%</b></div>
      </div>
      ${R.types.length ? `<div class="res-types">${R.types.map(([t, n]) => `<span>${esc(t)} <b>${n}</b></span>`).join('')}</div>` : ''}
      ${R.doneNames.length ? `<details class="res-done"><summary>المهام المكتملة (${R.doneNames.length})</summary><ul>${R.doneNames.map((d) => `<li>${esc(d)}</li>`).join('')}</ul></details>` : '<p class="res-empty">لا مهام مكتملة في هذا الشهر</p>'}
    </article>`;
  }
  const monthIsPast = (ym) => ym < thisMonth();
  function renderResults() {
    const sel = $("resMonth"), supBox = $("resSup"), colsBox = $("resCols");
    if (!sel || !supBox) return;
    const months = [...new Set(rows.map((r) => String(r.date).slice(0, 7)).filter((x) => /^\d{4}-\d{2}$/.test(x)).concat(thisMonth()))].sort().reverse();
    if (!resMonth || !months.includes(resMonth)) resMonth = thisMonth();
    const opts = months.map((ym) => `<option value="${ym}"${ym === resMonth ? ' selected' : ''}>${monthLabel(ym)}</option>`).join('');
    if (sel.innerHTML !== opts) sel.innerHTML = opts;
    if (!rows.length) {
      supBox.innerHTML = '';
      colsBox.innerHTML = `<p class="res-empty">${teamKey ? 'جارٍ تحميل البيانات…' : 'أدخل مفتاح الفريق من تبويب «متابعة الفريق» لعرض النتائج'}</p>`;
      $("resSummary").textContent = '—';
      return;
    }
    const res = PEOPLE.map((p) => monthResult(p, resMonth));
    let best = -1, bestSc = -1;
    res.forEach((R, i) => { if (i === 0 || R.total < BEST_MIN) return; const sc = (R.done + 2) / (R.total + 4); if (sc > bestSc) { bestSc = sc; best = i; } });
    supBox.innerHTML = resCard(PEOPLE[0], 0, res[0], false);
    colsBox.innerHTML = PEOPLE.slice(1).map((p, k) => resCard(p, k + 1, res[k + 1], best === k + 1)).join('');
    const T = res.reduce((a, R) => ({ t: a.t + R.total, d: a.d + R.done, h: a.h + R.hours }), { t: 0, d: 0, h: 0 });
    $("resSummary").textContent = `${monthLabel(resMonth)} · الفريق: ${T.t} مهمة · ${T.d} مكتملة (${T.t ? Math.round(T.d / T.t * 100) : 0}%) · ${Math.round(T.h * 10) / 10} ساعة`;
  }
  document.addEventListener('change', (e) => { if (e.target.id === 'resMonth') { resMonth = e.target.value; renderResults(); } });
  document.addEventListener('tab-change', (e) => { if (e.detail === 'results') renderResults(); });

  /* ----- زر غياب اليوم (أيقونة الغياب: برتقالي عادةً، أصفر عند تسجيل الغياب) ----- */
  const absentToday = (i) => rows.some((r) => belongs(PEOPLE[i], r) && isAbsence(r) && r.date === isoOf(new Date()));
  function renderAbsence() {
    document.querySelectorAll('.team-abs').forEach((b) => {
      if (b.disabled) return;
      const on = absentToday(+b.dataset.abs);
      b.classList.toggle('on', on);
      b.innerHTML = (on ? ABS_ICON_ON : ABS_ICON) + '<span>' + (on ? 'غائب اليوم' : 'غياب') + '</span>';
      b.title = on ? 'مسجّل غياب اليوم — اضغط للإلغاء' : 'تسجيل غياب اليوم';
    });
  }
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('.team-abs');
    if (!b || b.disabled) return;
    const i = +b.dataset.abs, p = PEOPLE[i], today = isoOf(new Date()), on = absentToday(i);
    const hasTasks = rows.some((r) => belongs(p, r) && !isAbsence(r) && r.date === today);
    const q = on ? `إلغاء غياب اليوم (${today}) لـ ${p.n}؟`
      : `تسجيل «غياب» لـ ${p.n} بتاريخ اليوم ${today}؟` + (hasTasks ? '\n\nتنبيه: عنده مهام مسجّلة اليوم.' : '');
    if (!confirm(q)) return;
    b.disabled = true; b.innerHTML = (on ? ABS_ICON_ON : ABS_ICON) + '<span>…</span>';
    const err = await postTask({ action: on ? 'absence-undo' : 'absence', name: p.n, date: today });
    b.disabled = false;
    if (err) { status.textContent = 'تعذّر تسجيل الغياب: ' + err; renderAbsence(); return; }
    if (on) rows = rows.filter((r) => !(belongs(p, r) && isAbsence(r) && r.date === today));
    else rows.push({ name: p.n, desc: 'غياب', date: today, status: 'غياب', hours: '', _i: rows.length });
    render(); load();
  });

  /* ----- شريط التنبيهات أعلى تبويب الفريق ----- */
  function renderAlerts(list) {
    const box = $("teamAlerts");
    if (!box) return;
    if (!list.length) {
      box.className = 'team-alerts ok';
      box.innerHTML = '✅ لا تنبيهات — كل مهام الشهر مسجّلة بوقت، ولا مهام متأخرة عن موعدها، ولا مهام مفتوحة أكثر من 3 أيام';
      return;
    }
    const sum = (f) => list.reduce((a, x) => a + (x[f] || 0), 0);
    const lt = sum('late'), tm = sum('missing'), op = sum('open');
    box.className = 'team-alerts';
    box.innerHTML = `<b>⚠️ تنبيهات:</b> ${[lt ? `${lt} مهمة متأخرة عن موعد التسليم` : '', tm ? `${tm} مهمة بلا وقت مسجّل` : '', op ? `${op} مهمة مفتوحة منذ أكثر من 3 أيام` : ''].filter(Boolean).join(' · ')}
      <div class="alert-chips">${list.map((x) => `<button type="button" class="alert-chip" data-jump="${x.i}">${esc(PEOPLE[x.i].n)}: ${[x.late ? `⏰ ${x.late}` : '', x.missing ? `⏱ ${x.missing}` : '', x.open ? `⚠️ ${x.open}` : ''].filter(Boolean).join(' · ')}</button>`).join('')}</div>`;
  }
  // الضغط على اسم: تُفتح قائمة مهامه كاملة ونذهب إليها
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-jump]');
    if (!b) return;
    const i = +b.dataset.jump;
    expanded.add(i);
    render();
    const box = $("team-l-" + i).closest('.box');
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash');
  });

  /* =========================================================
     بطاقات مهام الشهر (يسار الصفحة): تظهر بالتتابع، والعدد ونسبة الإنجاز يتصاعدان من 0
     ========================================================= */
  const statsBox = $("teamStats");
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let loaded = false;
  let bestTimer = null;

  function countUp(el, from, to, dur = 1000, suffix = '') {
    cancelAnimationFrame(el._raf);
    if (reduceMotion) { el.textContent = to + suffix; return; }
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) el._raf = requestAnimationFrame(step);
    };
    el._raf = requestAnimationFrame(step);
  }
  function teamTabActive() { return $("panel-team").classList.contains('active'); }

  // «الأفضل أداءً»: أعلى نسبة إنجاز مع مراعاة حجم العمل — (المكتمل + 2) ÷ (الكل + 4)
  // حتى لا يتفوّق 5 من 5 على 18 من 19. المشرف خارج المقارنة، وحد أدنى BEST_MIN مهام.
  function bestIndex() {
    let best = -1, score = -1;
    PEOPLE.forEach((p, i) => {
      if (i === 0) return;
      const s = personMonth(p);
      if (s.total < BEST_MIN) return;
      const sc = (s.done + 2) / (s.total + 4);
      if (sc > score + 1e-9 || (Math.abs(sc - score) < 1e-9 && s.done > personMonth(PEOPLE[best]).done)) { best = i; score = sc; }
    });
    return best;
  }

  function statCard(i, avatar, name, cls) {
    return `
        <div class="stat-wrap${cls}" style="--d:${i}" data-card="${i === PEOPLE.length ? 'total' : i}">
          <div class="stat-card">
            <span class="sc-best" title="أعلى نسبة إنجاز هذا الشهر مع مراعاة عدد المهام (${BEST_MIN} مهام على الأقل). المشرف خارج المقارنة.">👑 الأفضل أداءً</span>
            <div class="sc-avatar">${avatar}</div>
            <div class="sc-body">
              <div class="sc-name">${name}</div>
              <div class="sc-line"><span class="sc-num">0</span> مهمة خلال هذا الشهر</div>
              <div class="sc-rate" title="المهام المكتملة (تم) من مهام هذا الشهر"><span class="sc-bar"><i></i></span><span class="sc-pct">0%</span> إنجاز</div>
              <div class="sc-week wk" title="ساعات المهام المسجّلة هذا الأسبوع مقابل المطلوب (${WEEK_HOURS} ساعة، ناقص أيام العطل والغياب). الرقم الأحمر = متأخر عن المطلوب حتى اليوم."><span class="sc-wbar"><i></i></span><span class="sc-wtxt">هالأسبوع: <b>0</b> من ${WEEK_HOURS} س</span></div>
              <div class="sc-week mo" title="ساعات المهام المسجّلة هذا الشهر مقابل المطلوب (${MONTH_HOURS} ساعة، ناقص أيام العطل والغياب). الرقم الأحمر = متأخر عن المطلوب حتى اليوم."><span class="sc-wbar"><i></i></span><span class="sc-wtxt">هالشهر: <b>0</b> من ${MONTH_HOURS} س</span></div>
            </div>
          </div>
        </div>`;
  }

  function cardData(key) {
    if (key === 'total') {
      const all = PEOPLE.map(personMonth);
      const total = all.reduce((a, s) => a + s.total, 0), done = all.reduce((a, s) => a + s.done, 0);
      return { total, pct: total ? Math.round(done / total * 100) : 0 };
    }
    return personMonth(PEOPLE[+key]);
  }

  /* ----- ساعات الأسبوع والشهر: المسجّل مقابل المطلوب ----- */
  const isoOf = (d) => d.toLocaleDateString('en-CA');
  // target = الهدف الكامل للفترة. أيام العطل والغياب تُنقص الهدف بنسبتها من أيام الدوام.
  function hoursStats(p, start, end, target) {
    const now = new Date(), today = isoOf(now), s0 = isoOf(start), e0 = isoOf(end);
    const mine = rows.filter((r) => belongs(p, r) && r.date >= s0 && r.date <= e0);
    const absent = new Set(mine.filter(isAbsence).map((r) => r.date));
    const off = (iso) => holidays.some((h) => iso >= h.from && iso <= h.to && (!h.name || p.n.toLowerCase().includes(h.name.toLowerCase()) || h.name.toLowerCase().includes(String(p.k).toLowerCase())));
    let all = 0, work = 0, elapsed = 0;
    for (const d = new Date(start); isoOf(d) <= e0; d.setDate(d.getDate() + 1)) {
      if (!WORK_DAYS.includes(d.getDay())) continue;
      all++;
      const iso = isoOf(d);
      if (absent.has(iso) || off(iso)) continue;
      work++;
      if (iso < today || (iso === today && now.getHours() >= SHIFT_END)) elapsed++;
    }
    const logged = mine.filter((r) => !isAbsence(r) && r.date <= today).reduce((a, r) => a + (parseFloat(r.hours) || 0), 0);
    return {
      logged: Math.round(logged * 10) / 10,
      target: all ? Math.round(target * work / all) : 0,   // الهدف بعد خصم العطل والغياب
      pace: all ? target * elapsed / all : 0,              // المطلوب حتى الآن (للّون الأحمر)
    };
  }
  function weekStats(p) {
    const now = new Date(), start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay()); // الأحد
    const end = new Date(start); end.setDate(start.getDate() + 6);
    return hoursStats(p, start, end, WEEK_HOURS);
  }
  function monthStats(p) {
    const now = new Date();
    return hoursStats(p, new Date(now.getFullYear(), now.getMonth(), 1), new Date(now.getFullYear(), now.getMonth() + 1, 0), MONTH_HOURS);
  }
  const sumHours = (list) => list.reduce((a, x) => ({ logged: Math.round((a.logged + x.logged) * 10) / 10, target: a.target + x.target, pace: a.pace + x.pace }), { logged: 0, target: 0, pace: 0 });
  function hoursLine(el, label, h) {
    el.querySelector('.sc-wtxt').innerHTML = `${label}: <b>${h.logged}</b> من ${h.target} س`;
    el.querySelector('.sc-wbar i').style.width = (h.target ? Math.min(100, h.logged / h.target * 100) : 0) + '%';
    el.classList.toggle('low', h.pace > 0 && h.logged < h.pace * 0.8);
  }

  function renderStats() {
    renderProj();
    if (!statsBox) return;
    if (!statsBox.children.length) {
      // صورة لكل شخص (إن لم تُحمَّل يظهر الحرف الأول بدلها)
      const av = (src, alt, fallback) => src
        ? `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" onerror="this.replaceWith(document.createTextNode('${fallback}'))">`
        : fallback;
      statsBox.innerHTML = PEOPLE.map((p, i) => statCard(i, av(p.photo, p.n, esc(p.n.trim().charAt(0).toUpperCase())), esc(p.n), p.photo ? ' has-photo' : '')).join('')
        + statCard(PEOPLE.length, av(TEAM_PHOTO, 'فريق الميديا', '∑'), 'مجموع مهام الفريق', ' total has-photo');
    }
    const best = bestIndex();
    const weeks = PEOPLE.map(weekStats), months = PEOPLE.map(monthStats);
    statsBox.querySelectorAll('.stat-wrap').forEach((w) => {
      const d = cardData(w.dataset.card);
      const tot = w.dataset.card === 'total';
      hoursLine(w.querySelector('.sc-week.wk'), 'هالأسبوع', tot ? sumHours(weeks) : weeks[+w.dataset.card]);
      hoursLine(w.querySelector('.sc-week.mo'), 'هالشهر', tot ? sumHours(months) : months[+w.dataset.card]);
      w.classList.toggle('best', String(best) === w.dataset.card);
      const num = w.querySelector('.sc-num'), pct = w.querySelector('.sc-pct'), bar = w.querySelector('.sc-bar i');
      const oldN = num.dataset.target, oldP = pct.dataset.target;
      num.dataset.target = d.total;
      pct.dataset.target = d.pct;
      // بعد العرض الأول: عند التحديث التلقائي تتحرك القيم من الحالية للجديدة فقط
      if (statsBox.classList.contains('play') && !w._pending) {
        if (oldN !== undefined && +oldN !== d.total) countUp(num, parseInt(num.textContent) || 0, d.total, 600);
        if (oldP !== undefined && +oldP !== d.pct) countUp(pct, parseInt(pct.textContent) || 0, d.pct, 600, '%');
        bar.style.width = d.pct + '%';
      }
    });
  }

  function playStats() {
    playProj();
    if (!statsBox || !loaded) return;
    statsBox.classList.remove('play', 'show-best');
    void statsBox.offsetWidth; // لإعادة تشغيل حركة الظهور
    statsBox.classList.add('play');
    clearTimeout(bestTimer);
    const wraps = [...statsBox.querySelectorAll('.stat-wrap')];
    wraps.forEach((w, i) => {
      const num = w.querySelector('.sc-num'), pct = w.querySelector('.sc-pct'), bar = w.querySelector('.sc-bar i');
      cancelAnimationFrame(num._raf); cancelAnimationFrame(pct._raf); clearTimeout(w._pending);
      num.textContent = '0'; pct.textContent = '0%'; bar.style.width = '0%';
      // يبدأ العدّ وامتلاء الشريط لحظة ظهور البطاقة نفسها
      w._pending = setTimeout(() => {
        w._pending = null;
        countUp(num, 0, +num.dataset.target);
        countUp(pct, 0, +pct.dataset.target, 1000, '%');
        bar.style.width = pct.dataset.target + '%';
      }, reduceMotion ? 0 : i * 350 + 250);
    });
    // التاج يظهر بعد انتهاء عدّ كل البطاقات
    bestTimer = setTimeout(() => statsBox.classList.add('show-best'), reduceMotion ? 0 : (wraps.length - 1) * 350 + 1400);
  }


  /* =========================================================
     بطاقات المشاريع (يمين الصفحة): ساعات وعدد مهام كل مشروع هذا الشهر
     المطابقة بالاسم: «FGC & RoboGeex» بتنحسب ضمن RoboGeex
     ========================================================= */
  const PROJ_CARDS = [
    { k: 'robogeex', n: 'RoboGeex', test: /robo\s*geex/i, icon: 'R', c: '#E95F4F' },
    { k: 'injoy', n: 'InJoy Toys', test: /in\s*joy/i, icon: 'J', c: '#7A5AF8' },
  ];
  const projBox = $("teamProj");
  const r1 = (x) => Math.round(x * 10) / 10;
  function projData(pc) {
    const mon = rows.filter((r) => inMonth(r) && !isAbsence(r));
    const teamH = mon.reduce((a, r) => a + (parseFloat(r.hours) || 0), 0);
    const mine = mon.filter((r) => pc.test.test(String(r.project || '')));
    const hours = mine.reduce((a, r) => a + (parseFloat(r.hours) || 0), 0);
    const now = new Date(), wk0 = isoOf(new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay()));
    const week = rows.filter((r) => !isAbsence(r) && String(r.date) >= wk0 && pc.test.test(String(r.project || '')));
    const ever = rows.filter((r) => !isAbsence(r) && pc.test.test(String(r.project || ''))); // من أول السجل
    return {
      hours: r1(hours), tasks: mine.length,
      share: teamH ? Math.round(hours / teamH * 100) : 0,
      wHours: r1(week.reduce((a, r) => a + (parseFloat(r.hours) || 0), 0)), wTasks: week.length,
      allHours: r1(ever.reduce((a, r) => a + (parseFloat(r.hours) || 0), 0)), allTasks: ever.length,
    };
  }
  function countUpDec(el, from, to, dur = 1000) {
    cancelAnimationFrame(el._raf);
    const fmt = (v) => (Number.isInteger(to) ? Math.round(v) : v.toFixed(1));
    if (reduceMotion) { el.textContent = fmt(to); return; }
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = fmt(from + (to - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) el._raf = requestAnimationFrame(step);
    };
    el._raf = requestAnimationFrame(step);
  }
  function renderProj() {
    if (!projBox) return;
    if (!projBox.children.length) {
      projBox.innerHTML = PROJ_CARDS.map((pc, i) => `
        <div class="stat-wrap proj" style="--d:${i};--c:${pc.c};--c-ink:#fff" data-proj="${i}">
          <button type="button" class="pj-tab" aria-expanded="false" title="اكبس لعرض ساعات ${esc(pc.n)}"><b>${pc.icon}</b><span>${esc(pc.n)}</span></button>
          <div class="stat-card">
            <div class="sc-avatar">${pc.icon}</div>
            <div class="sc-body">
              <div class="sc-name">${esc(pc.n)}</div>
              <div class="sc-line"><span class="sc-num">0</span> ساعة هالشهر</div>
              <div class="sc-rate" title="حصة هذا المشروع من كل ساعات الفريق المسجّلة هذا الشهر"><span class="sc-bar"><i></i></span><span class="sc-pct">0%</span> من الساعات</div>
              <div class="sc-week pj-m"><span class="sc-wtxt">📋 هالشهر: <b>0</b> مهمة</span></div>
              <div class="sc-week pj-w"><span class="sc-wtxt">هالأسبوع: <b>0</b> س · 0 مهمة</span></div>
              <div class="sc-all" title="مجموع كل الساعات والمهام المسجّلة لهذا المشروع من أول السجل"><span>∑ من البداية</span><b>0</b> س · <em>0</em> مهمة</div>
            </div>
          </div>
        </div>`).join('');
    }
    projBox.querySelectorAll('.stat-wrap').forEach((w) => {
      const d = projData(PROJ_CARDS[+w.dataset.proj]);
      w.querySelector('.pj-m .sc-wtxt').innerHTML = `📋 هالشهر: <b>${d.tasks}</b> مهمة`;
      w.querySelector('.pj-w .sc-wtxt').innerHTML = `هالأسبوع: <b>${d.wHours}</b> س · ${d.wTasks} مهمة`;
      w.querySelector('.sc-all').innerHTML = `<span>∑ من البداية</span><b>${d.allHours.toLocaleString('en')}</b> س · <em>${d.allTasks}</em> مهمة`;
      const num = w.querySelector('.sc-num'), pct = w.querySelector('.sc-pct'), bar = w.querySelector('.sc-bar i');
      const oldN = num.dataset.target, oldP = pct.dataset.target;
      num.dataset.target = d.hours; pct.dataset.target = d.share;
      if (projBox.classList.contains('play') && !w._pending) {
        if (oldN !== undefined && +oldN !== d.hours) countUpDec(num, parseFloat(num.textContent) || 0, d.hours, 600);
        if (oldP !== undefined && +oldP !== d.share) countUp(pct, parseInt(pct.textContent) || 0, d.share, 600, '%');
        bar.style.width = d.share + '%';
      }
    });
  }
  /* شاشة غير عريضة كفاية: البطاقات بتصير شرائط بالطول، وبالكبس بتنفتح فوق المحتوى */
  if (projBox) {
    const closeAll = (except) => projBox.querySelectorAll('.stat-wrap.open').forEach((w) => {
      if (w === except) return;
      w.classList.remove('open'); w.querySelector('.pj-tab').setAttribute('aria-expanded', 'false');
    });
    projBox.addEventListener('click', (e) => {
      const w = e.target.closest('.stat-wrap.proj'); if (!w) return;
      if (!getComputedStyle(w.querySelector('.pj-tab')).display.includes('flex')) return; // البطاقات مفتوحة أصلاً
      const open = !w.classList.contains('open');
      closeAll(w);
      w.classList.toggle('open', open);
      w.querySelector('.pj-tab').setAttribute('aria-expanded', open);
      if (open) {
        // تنفتح يمين الشريط بالمساحة الفاضية؛ وإذا ما في محل كفاية بنزيحها لتضل جوّا الشاشة
        // العرض = المساحة الفاضية بين المحتوى وطرف الشاشة (بين 210 و262)، وما بتغطّي المحتوى إلا إذا ما في محل أبداً
        const card = w.querySelector('.stat-card');
        const vw = document.documentElement.clientWidth;
        const main = document.querySelector('#panel-team > .team-main:not([hidden]), #panel-team > .team-auth:not([hidden])');
        const mainR = main ? main.getBoundingClientRect().right : w.getBoundingClientRect().left - 24;
        const wr = w.getBoundingClientRect(), wrapL = wr.left;
        let width, left;
        if (wr.right + 10 + 262 <= vw - 8) { width = 262; left = wr.right + 10; } // محل كفاية: يمين الشريط
        else {
          width = Math.max(210, Math.min(262, vw - 8 - (mainR + 8)));
          left = Math.min(mainR + 8, vw - 8 - width); // ضيّق: بعد المحتوى مباشرة
        }
        card.style.width = width + 'px';
        card.style.left = Math.round(left - wrapL) + 'px';
      }
      if (open) { // نعيد العدّ لما تنفتح
        const num = w.querySelector('.sc-num'), pct = w.querySelector('.sc-pct'), bar = w.querySelector('.sc-bar i');
        bar.style.width = '0%';
        countUpDec(num, 0, +num.dataset.target || 0, 800);
        countUp(pct, 0, +pct.dataset.target || 0, 800, '%');
        requestAnimationFrame(() => { bar.style.width = (pct.dataset.target || 0) + '%'; });
      }
    });
    document.addEventListener('pointerdown', (e) => { if (!projBox.contains(e.target)) closeAll(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(); });
  }
  function playProj() {
    if (!projBox || !loaded) return;
    projBox.classList.remove('play'); void projBox.offsetWidth; projBox.classList.add('play');
    projBox.querySelectorAll('.stat-wrap').forEach((w, i) => {
      const num = w.querySelector('.sc-num'), pct = w.querySelector('.sc-pct'), bar = w.querySelector('.sc-bar i');
      cancelAnimationFrame(num._raf); cancelAnimationFrame(pct._raf); clearTimeout(w._pending);
      num.textContent = '0'; pct.textContent = '0%'; bar.style.width = '0%';
      w._pending = setTimeout(() => {
        w._pending = null;
        countUpDec(num, 0, +num.dataset.target);
        countUp(pct, 0, +pct.dataset.target, 1000, '%');
        bar.style.width = pct.dataset.target + '%';
      }, reduceMotion ? 0 : i * 350 + 250);
    });
  }

  document.addEventListener('tab-change', (e) => { if (e.detail === 'team') playStats(); });

  function moreLabel(open, total) {
    return open ? 'إخفاء المهام' : `عرض كل المهام (${total})`;
  }

  // فتح/إغلاق القائمة بدون إعادة رسم، حتى تظهر حركة الانزلاق
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-more]');
    if (!b) return;
    const i = +b.dataset.more;
    const open = !expanded.has(i);
    open ? expanded.add(i) : expanded.delete(i);
    $("team-x-" + i).classList.toggle('open', open);
    b.classList.toggle('open', open);
    b.setAttribute('aria-expanded', open);
    b.querySelector('.lbl').textContent = moreLabel(open, $("team-x-" + i).querySelectorAll('.team-task').length + SHOW_N);
  });

  /* ----- تحميل البيانات من الشيت (بدون كاش، وتحديث تلقائي) ----- */
  /* ----- 🔑 مفتاح الفريق: يُحفظ على هذا الجهاز ويُرسل مع كل قراءة وكتابة ----- */
  const KEY_STORE = 'team_key_v1';
  let teamKey = '';
  try { teamKey = localStorage.getItem(KEY_STORE) || ''; } catch (e) {}
  const panel = $("panel-team");

  function showAuth(msg) {
    panel.classList.add('locked');
    $("teamAuth").hidden = false;
    $("teamAuthErr").textContent = msg || '';
    status.textContent = 'بانتظار مفتاح الفريق';
    setTimeout(() => $("teamKeyInput").focus(), 50);
  }
  function hideAuth() {
    panel.classList.remove('locked');
    $("teamAuth").hidden = true;
  }
  $("teamAuthForm").addEventListener('submit', (e) => {
    e.preventDefault();
    teamKey = $("teamKeyInput").value.trim();
    try { localStorage.setItem(KEY_STORE, teamKey); } catch (x) {}
    $("teamKeyInput").value = '';
    $("teamAuthErr").textContent = 'جارٍ التحقق…';
    load(true);
  });
  $("teamKeyReset").addEventListener('click', () => {
    if (!confirm('تغيير مفتاح الفريق على هذا الجهاز؟')) return;
    teamKey = '';
    try { localStorage.removeItem(KEY_STORE); } catch (x) {}
    rows = []; render(); showAuth();
  });

  let loading = false, pendingRender = false;
  async function load(fromAuth) {
    if (SCRIPT_URL.startsWith('PASTE')) { status.textContent = 'ضع رابط الـ Web App في SCRIPT_URL'; return; }
    if (!teamKey) { showAuth(); return; }
    if (loading) return;
    loading = true;
    try {
      const j = await (await fetch(SCRIPT_URL + '?key=' + encodeURIComponent(teamKey) + '&t=' + Date.now(), { cache: 'no-store' })).json();
      if (j.auth === false) { loading = false; showAuth(fromAuth ? j.error : ''); return; }
      if (!j.version || j.version < 5) throw new Error('الشيت: السكربت المنشور نسخة قديمة — بـ Apps Script اعمل Deploy ← Manage deployments ← ✏️ ← New version');
      if (j.error) throw new Error('الشيت ردّ بخطأ: ' + j.error);
      hideAuth();
      rows = (j.rows || []).map((r, idx) => ({ ...r, _i: idx }));
      holidays = j.holidays || [];
      setBreaks(j.breaks, j.now);
      applyTimers(j);
      // لا نعيد الرسم أثناء إدخال وقت لمهمة حتى لا يضيع ما يُكتب
      if (document.querySelector('.fix-time:not([hidden])')) { pendingRender = true; loading = false; return; }
      status.textContent = 'آخر تحديث: ' + new Date().toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' }) + ' · ' + rows.length + ' مهمة';
      render();
      if (!loaded) { loaded = true; if (teamTabActive()) playStats(); }
    } catch (e) {
      // رسالة واضحة بدل "تعذّر التحميل" فقط، حتى يُعرف السبب
      status.textContent = e.message.startsWith('الشيت')
        ? e.message
        : 'تعذّر الوصول للشيت — تأكد أن النشر على «Anyone» وأن رابط SCRIPT_URL هو رابط النشر الحالي';
    }
    loading = false;
  }
  setInterval(() => { if (!document.hidden) load(); }, 60 * 1000); // كل دقيقة
  document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); }); // عند الرجوع للصفحة

  /* ----- فتح نافذة إضافة مهمة ----- */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.team-plus');
    if (!b) return;
    cur = +b.dataset.i;
    $("teamDialogTitle").textContent = 'مهمة جديدة – ' + PEOPLE[cur].n;
    $("teamDate").value = new Date().toLocaleDateString('en-CA');
    $("teamErr").textContent = '';
    $("teamDesc").value = '';
    hideAc();
    $("teamNt").value = '';
    $("teamDue").value = '';
    // حركة "نبضة" على زر + ثم تُفتح النافذة بعدها مباشرة
    b.classList.remove('pop');
    void b.offsetWidth;
    b.classList.add('pop');
    setTimeout(() => { $("teamDlg").showModal(); $("teamDesc").focus(); }, 220);
  });

  $("teamCancel").addEventListener('click', () => $("teamDlg").close());

  /* ----- اقتراح تلقائي لوصف المهمة (لتوحيد التسمية) ----- */
  const acBox = $("teamAc"), descEl = $("teamDesc");
  let acItems = [], acSel = -1;

  function taskIndex() {
    const groups = new Map();
    rows.forEach((r) => {
      const text = String(r.desc || '').replace(/^fusion 360 \|\s*/i, '').trim();
      const k = looseKey(text);
      if (!text || !k || isAbsence(r)) return;
      let g = groups.get(k);
      if (!g) { g = { k, variants: new Map(), count: 0, last: '', people: new Set(), type: '', project: '' }; groups.set(k, g); }
      g.count++;
      g.variants.set(text, (g.variants.get(text) || 0) + 1);
      PEOPLE.forEach((p, i) => { if (belongs(p, r)) g.people.add(i); });
      if (String(r.date) >= g.last) { g.last = String(r.date); g.type = r.type; g.project = r.project; }
    });
    // الكتابة الأكثر استخداماً هي المعتمدة لكل مجموعة
    groups.forEach((g) => { g.text = [...g.variants.entries()].sort((a, b) => b[1] - a[1])[0][0]; });
    return [...groups.values()];
  }

  function hideAc() { acBox.hidden = true; acBox.innerHTML = ''; acItems = []; acSel = -1; }
  function showAc() {
    const q = descEl.value.trim(), qn = normDesc(q), ql = looseKey(q);
    if (qn.length < 2) return hideAc();
    acItems = taskIndex()
      .filter((g) => normDesc(g.text) !== qn && (normDesc(g.text).includes(qn) || (ql.length >= 2 && g.k.includes(ql))))
      .sort((a, b) => (b.people.has(cur) - a.people.has(cur)) || b.count - a.count || b.last.localeCompare(a.last))
      .slice(0, 6);
    if (!acItems.length) return hideAc();
    acSel = -1;
    acBox.innerHTML = '<div class="ac-head">مهام مستخدمة سابقاً — اختر واحدة لتوحيد الاسم</div>'
      + acItems.map((g, i) => `<div class="ac-item" role="option" data-ac="${i}"><span>${esc(g.text)}</span><small>${g.count} مرة${g.type ? ' · ' + esc(g.type) : ''}</small></div>`).join('');
    acBox.hidden = false;
  }
  function pickAc(i) {
    const g = acItems[i];
    if (!g) return;
    descEl.value = g.text;
    if (g.type && TYPES.includes(g.type)) $("teamTy").value = g.type;
    if (g.project && PROJECTS.includes(g.project)) $("teamPr").value = g.project;
    hideAc();
    descEl.focus();
  }
  descEl.addEventListener('input', showAc);
  descEl.addEventListener('blur', () => setTimeout(hideAc, 120));
  descEl.addEventListener('keydown', (e) => {
    if (acBox.hidden) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      acSel = (acSel + (e.key === 'ArrowDown' ? 1 : -1) + acItems.length) % acItems.length;
      acBox.querySelectorAll('.ac-item').forEach((el, i) => el.classList.toggle('sel', i === acSel));
    } else if (e.key === 'Enter' && acSel >= 0) {
      e.preventDefault(); pickAc(acSel);
    } else if (e.key === 'Escape') {
      e.preventDefault(); hideAc(); // يغلق الاقتراحات فقط، لا النافذة
    }
  });
  acBox.addEventListener('mousedown', (e) => {
    const it = e.target.closest('[data-ac]');
    if (it) { e.preventDefault(); pickAc(+it.dataset.ac); }
  });

  /* يرسل صفاً واحداً للشيت. يرجّع null عند النجاح، أو نص الخطأ */
  async function postTask(payload) {
    try {
      const res = await fetch(SCRIPT_URL, { method: 'POST', body: JSON.stringify({ ...payload, key: teamKey }) });
      const j = await res.json();
      if (j.auth === false) { showAuth(j.error); return j.error || 'مفتاح الفريق غير صحيح'; }
      return j.ok ? null : (j.error || 'فشل الإضافة');
    } catch (x) {
      return 'تعذّر الاتصال بالشيت، تحقق من الرابط وصلاحيات النشر';
    }
  }

  $("teamForm").addEventListener('submit', async (e) => {
    e.preventDefault();
    const go = $("teamGo");
    if (go.classList.contains('is-busy')) return;
    go.disabled = true;
    go.classList.remove('is-err');
    go.classList.add('is-busy');
    go.innerHTML = '<span class="spin" aria-hidden="true"></span>جارٍ الإضافة…';
    $("teamErr").textContent = '';
    const err = await postTask({
      name: PEOPLE[cur].n, desc: $("teamDesc").value.trim(), date: $("teamDate").value,
      start: $("teamT1").value, end: $("teamT2").value,
      status: $("teamSt").value, type: $("teamTy").value, project: $("teamPr").value, notes: $("teamNt").value,
      due: $("teamDue").value,
    });
    go.classList.remove('is-busy');
    if (err) {
      $("teamErr").textContent = err;
      go.textContent = 'إضافة للشيت';
      void go.offsetWidth; go.classList.add('is-err'); // هزّة خفيفة
    } else {
      go.classList.add('is-done');
      go.textContent = '✓ انضافت';
      await new Promise((r) => setTimeout(r, 700));
      $("teamDlg").close();
      go.classList.remove('is-done');
      go.textContent = 'إضافة للشيت';
      load();
    }
    go.disabled = false;
  });

  /* ----- الإصلاح السريع: «تمّت» و«+ وقت» على المهام التي عليها تنبيه ----- */
  async function updateRow(r, changes, card) {
    const btns = card.querySelectorAll('.fix button, .fix-time button');
    btns.forEach((b) => { b.disabled = true; });
    card.querySelector('.fix-err').textContent = '';
    const err = await postTask({ action: 'update', row: r.row, name: r.name, desc: r.desc, ...changes });
    if (err) {
      card.querySelector('.fix-err').textContent = err;
      btns.forEach((b) => { b.disabled = false; });
      return false;
    }
    return true;
  }
  const toMin = (t) => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m; };

  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-fix]');
    if (!b) return;
    const card = b.closest('.team-task');
    const rowNum = +(b.closest('[data-row]').dataset.row);
    const r = rows.find((x) => x.row === rowNum);
    if (!r) return;
    const act = b.dataset.fix;
    const timeBox = card.querySelector('.fix-time');

    if (act === 'time') { timeBox.hidden = false; card.querySelector('.fix').hidden = true; timeBox.querySelector('.ft-start').focus(); return; }
    if (act === 'cancel-time') {
      timeBox.hidden = true; card.querySelector('.fix').hidden = false;
      if (pendingRender) { pendingRender = false; render(); }
      return;
    }
    if (act === 'done') {
      if (await updateRow(r, { status: 'تم' }, card)) { r.status = 'تم'; render(); load(); }
      return;
    }
    if (act === 'save-time') {
      const start = timeBox.querySelector('.ft-start').value, end = timeBox.querySelector('.ft-end').value;
      if (!start || !end || toMin(end) <= toMin(start)) { card.querySelector('.fix-err').textContent = 'وقت النهاية يجب أن يكون بعد وقت البداية'; return; }
      if (await updateRow(r, { start, end }, card)) {
        r.start = start; r.end = end; r.hours = Math.round((toMin(end) - toMin(start)) / 60 * 100) / 100;
        timeBox.hidden = true; pendingRender = false;
        render(); load();
      }
    }
  });

  /* =========================================================
     ⏱ مؤقت المهمة — مشترك بين كل الأجهزة (محفوظ في ورقة «مؤقتات» بالشيت)
     كل عملية تُرسل للشيت وتعود منه القائمة المحدّثة، والوقت بتوقيت الخادم،
     فيكمل الشخص من أي جهاز، ويرى المشرف من يعمل على ماذا الآن.
     ========================================================= */
  let timers = [];
  let clockOffset = 0;   // فرق ساعة هذا الجهاز عن الخادم
  let timerBusy = 0;     // عمليات قيد الإرسال: لا نستبدل القائمة أثناءها
  const now = () => Date.now() + clockOffset;
  const personOf = (t) => PEOPLE.findIndex((p) => belongs(p, t));

  const pad = (n) => String(n).padStart(2, '0');
  const hhmm = (d) => pad(d.getHours()) + ':' + pad(d.getMinutes());
  function workedMs(t, at = now()) {
    return at - t.startedAt - t.pausedTotal - (t.pausedAt != null ? at - t.pausedAt : 0);
  }
  function fmtElapsed(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map(pad).join(':');
  }
  function fmtSince(ms) {
    const m = Math.floor(Math.max(0, ms) / 60000);
    if (m < 1) return 'منذ أقل من دقيقة';
    if (m < 60) return `منذ ${m} دقيقة`;
    return `منذ ${Math.floor(m / 60)} س و${m % 60} د`;
  }

  function setTimers(list, serverNow) {
    if (typeof serverNow === 'number') clockOffset = serverNow - Date.now();
    timers = (list || []).map((t) => ({ ...t, person: personOf(t) }));
    renderTimers();
    renderLive();
  }
  // تستدعيها load() بعد كل تحميل كامل
  function applyTimers(j) {
    if (timerBusy || !j.timers) return;
    setTimers(j.timers, j.now);
    migrateLocalTimers();
  }

  async function timerAct(payload) {
    timerBusy++;
    try {
      const res = await fetch(SCRIPT_URL, { method: 'POST', body: JSON.stringify({ ...payload, key: teamKey }) });
      const j = await res.json();
      if (j.auth === false) { showAuth(j.error); return j.error || 'مفتاح الفريق غير صحيح'; }
      if (j.timers) setTimers(j.timers, j.now);
      return j.ok ? null : (j.error || 'فشلت العملية');
    } catch (e) {
      return 'تعذّر الاتصال بالشيت — حاول مجدداً';
    } finally {
      timerBusy--;
    }
  }

  // نقل المؤقتات القديمة المحفوظة في هذا المتصفح فقط إلى الشيت (مرة واحدة)
  let migrated = false;
  function migrateLocalTimers() {
    if (migrated) return;
    migrated = true;
    let old = [];
    try { old = JSON.parse(localStorage.getItem('team_timers_v1') || '[]'); } catch (e) {}
    if (!old.length) return;
    const list = old.filter((t) => PEOPLE[t.person]).map((t) => ({ ...t, name: PEOPLE[t.person].n }));
    timerAct({ action: 'timer-import', timers: list }).then((err) => {
      if (!err) try { localStorage.removeItem('team_timers_v1'); } catch (e) {}
    });
  }

  function timerCard(t) {
    const running = t.pausedAt == null;
    const dis = t.pending ? ' disabled' : '';
    const opt = (v) => `<option${(t.finalStatus || 'تم') === v ? ' selected' : ''}>${v}</option>`;
    return `<div class="timer-card ${running ? 'running' : 'paused'}" data-id="${esc(t.id)}">
        <span class="timer-badge">${t.pending ? '… جارٍ الحفظ' : running ? '● قيد العمل' : '⏸ متوقف مؤقتاً'}</span>
        <div class="timer-desc">${esc(t.desc)}</div>
        <div class="timer-clock" data-clock="${esc(t.id)}">${fmtElapsed(workedMs(t))}</div>
        <div class="timer-sub">بدأ ${hhmm(new Date(t.startedAt))}${running ? '' : ' · أوقف ' + hhmm(new Date(t.pausedAt))}</div>
        <div class="timer-actions">
          ${running
            ? `<button type="button" class="pause" data-act="pause"${dis}>⏸ إيقاف مؤقت</button>`
            : `<button type="button" class="resume" data-act="resume"${dis}>▶ استئناف</button>`}
          <select data-role="status" title="حالة المهمة عند الإنهاء"${dis}>${opt('تم')}${opt('جزئي')}${opt('لم يكتمل')}</select>
          <button type="button" class="finish" data-act="finish"${dis}>⏹ إنهاء وإرسال</button>
          <button type="button" class="cancel" data-act="cancel" title="إلغاء المؤقت دون إرسال"${dis}>✕</button>
        </div>
        <div class="timer-err"></div>
      </div>`;
  }

  function renderTimers() {
    PEOPLE.forEach((p, i) => {
      const box = $("team-t-" + i);
      if (!box) return;
      const mine = timers.filter((x) => x.person === i)
        // الشغّال أولاً، ثم المتوقفة الأحدث توقفاً
        .sort((a, b) => ((a.pausedAt == null) === (b.pausedAt == null))
          ? (b.pausedAt || b.startedAt) - (a.pausedAt || a.startedAt)
          : (a.pausedAt == null ? -1 : 1));
      const paused = mine.filter((x) => x.pausedAt != null).length;
      box.innerHTML = mine.map(timerCard).join('')
        + (paused > 1 ? `<div class="timer-note">${paused} مهام متوقفة — اضغط «استئناف» لمتابعة أي منها من حيث توقفت</div>` : '');
    });
  }

  /* «الآن»: من يعمل على ماذا — يراه الجميع، والمشرف خصوصاً */
  function renderLive() {
    const box = $("teamLive");
    if (!box) return;
    const running = timers.filter((t) => t.pausedAt == null);
    const paused = timers.length - running.length;
    if (!timers.length) { box.innerHTML = '<span class="live-idle">لا أحد يعمل على مؤقت الآن</span>'; return; }
    box.innerHTML = running.map((t) => `<div class="live-row"><span class="live-dot"></span><b>${esc(t.name)}</b> يعمل الآن على: ${esc(t.desc)} · <span data-live="${esc(t.id)}">${fmtSince(workedMs(t))}</span></div>`).join('')
      + (paused ? `<div class="live-paused">⏸ ${paused} ${paused === 1 ? 'مهمة متوقفة' : 'مهام متوقفة'} مؤقتاً</div>` : '');
  }

  $("teamStartTimer").addEventListener('click', async () => {
    const desc = $("teamDesc").value.trim();
    if (!desc) { $("teamErr").textContent = 'اكتب وصف المهمة أولاً'; $("teamDesc").focus(); return; }
    const payload = { action: 'timer-start', name: PEOPLE[cur].n, desc, type: $("teamTy").value, project: $("teamPr").value, notes: $("teamNt").value, due: $("teamDue").value };
    // عرض فوري على هذا الجهاز، ثم تثبيت من الشيت
    const at = now();
    timers.forEach((x) => { if (x.person === cur && x.pausedAt == null) x.pausedAt = at; });
    timers.push({ ...payload, id: 'tmp-' + Date.now(), person: cur, startedAt: at, pausedTotal: 0, pausedAt: null, finalStatus: 'تم', pending: true });
    renderTimers(); renderLive();
    $("teamDlg").close();
    const err = await timerAct(payload);
    if (err) status.textContent = 'تعذّر بدء المؤقت: ' + err;
  });

  function cardError(id, msg) {
    const card = document.querySelector(`.timer-card[data-id="${CSS.escape(id)}"]`);
    if (card) card.querySelector('.timer-err').textContent = msg;
    else status.textContent = msg;
  }

  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('.timer-card [data-act]');
    if (!btn) return;
    const card = btn.closest('.timer-card');
    const t = timers.find((x) => x.id === card.dataset.id);
    if (!t || t.pending) return;
    const act = btn.dataset.act;
    const at = now();

    if (act === 'pause' || act === 'resume') {
      if (act === 'pause') { if (t.pausedAt == null) t.pausedAt = at; }
      else {
        timers.forEach((x) => { if (x !== t && x.person === t.person && x.pausedAt == null) x.pausedAt = at; });
        if (t.pausedAt != null) { t.pausedTotal += at - t.pausedAt; t.pausedAt = null; }
      }
      renderTimers(); renderLive();
      const err = await timerAct({ action: 'timer-' + act, id: t.id });
      if (err) cardError(t.id, err);
    } else if (act === 'cancel') {
      if (!confirm('إلغاء المؤقت؟ لن يُرسل أي شيء للشيت.')) return;
      timers = timers.filter((x) => x !== t);
      renderTimers(); renderLive();
      const err = await timerAct({ action: 'timer-cancel', id: t.id });
      if (err) status.textContent = err;
    } else if (act === 'finish') {
      const start = new Date(t.startedAt);
      const worked = workedMs(t, at);
      let end = new Date(t.startedAt + Math.max(60 * 1000, worked)); // دقيقة على الأقل لوقت النهاية
      if (end.toDateString() !== start.toDateString()) { end = new Date(start); end.setHours(23, 59, 0, 0); }
      card.querySelectorAll('button, select').forEach((el) => { el.disabled = true; });
      card.querySelector('.timer-err').textContent = '';
      const err = await timerAct({
        action: 'timer-finish', id: t.id,
        date: start.toLocaleDateString('en-CA'), start: hhmm(start), end: hhmm(end),
        timer: fmtElapsed(worked), // المدة الفعلية بالثانية (بدون أوقات الإيقاف)
        status: card.querySelector('[data-role="status"]').value,
      });
      if (err) { cardError(t.id, err + ' — المؤقت محفوظ، جرّب مرة ثانية'); renderTimers(); return; }
      await load();
    }
  });

  document.addEventListener('change', (e) => {
    const sel = e.target.closest('.timer-card [data-role="status"]');
    if (!sel) return;
    const t = timers.find((x) => x.id === sel.closest('.timer-card').dataset.id);
    if (!t || t.pending) return;
    t.finalStatus = sel.value;
    timerAct({ action: 'timer-status', id: t.id, finalStatus: sel.value });
  });

  // كل ثانية: العدّادات وسطر «الآن» دون إعادة بناء البطاقات
  setInterval(() => {
    document.querySelectorAll('[data-clock]').forEach((el) => {
      const t = timers.find((x) => x.id === el.dataset.clock);
      if (t) el.textContent = fmtElapsed(workedMs(t));
    });
    document.querySelectorAll('[data-live]').forEach((el) => {
      const t = timers.find((x) => x.id === el.dataset.live);
      if (t) el.textContent = fmtSince(workedMs(t));
    });
  }, 1000);

  // كل 20 ثانية: جلب المؤقتات فقط (طلب خفيف) لرؤية ما بدأه أو أوقفه الآخرون من أجهزتهم
  setInterval(async () => {
    if (document.hidden || !teamKey || timerBusy || !loaded) return;
    try {
      const j = await (await fetch(SCRIPT_URL + '?only=timers&key=' + encodeURIComponent(teamKey) + '&t=' + Date.now(), { cache: 'no-store' })).json();
      if (j.timers && !timerBusy) setTimers(j.timers, j.now);
      if (j.breaks) setBreaks(j.breaks, j.now);
    } catch (e) {}
  }, 20 * 1000);

  load();
})();

/* =========================================================
   منتقي الوقت — بديل حقل الوقت الأصلي (بطيء وصغير)
   يحوّل كل input[type=time] لزر، وبالكبس بتطلع لوحة:
   ساعات 1–12 + صباحاً/مساءً + الدقائق كل ربع ساعة.
   القيمة الحقيقية بتضل بالحقل الأصلي (HH:MM) فباقي الكود ما بيتغيّر.
   ========================================================= */
(() => {
  const MINS = ['00', '15', '30', '45'];
  const proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  let open = null; // { input, pop, btn }

  const parse = (v) => {
    const m = /^(\d{1,2}):(\d{2})/.exec(v || '');
    if (!m) return { h: 9, m: 0 };
    return { h: Math.min(23, +m[1]), m: Math.round(+m[2] / 15) * 15 % 60 };
  };
  const fmt = (h, m) => String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  const label = (v) => {
    const { h, m } = parse(v);
    const h12 = h % 12 || 12;
    return `<b>${h12}:${String(m).padStart(2, '0')}</b><i>${h < 12 ? 'صباحاً' : 'مساءً'}</i>`;
  };

  function enhance(input) {
    if (input.dataset.tp) return;
    input.dataset.tp = '1';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tp-btn';
    btn.setAttribute('aria-haspopup', 'dialog');
    const refresh = () => { btn.innerHTML = '<span class="tp-ico" aria-hidden="true">🕘</span>' + label(proto.get.call(input)); };
    // أي كود بيكتب .value بيحدّث الزر تلقائياً
    Object.defineProperty(input, 'value', {
      configurable: true,
      get() { return proto.get.call(this); },
      set(v) { proto.set.call(this, v); refresh(); },
    });
    input.value = fmt(...Object.values(parse(proto.get.call(input))));
    input.type = 'hidden';
    input.after(btn);
    input.focus = () => btn.focus();
    btn.addEventListener('click', () => (open && open.input === input ? close() : show(input, btn)));
    refresh();
  }

  function show(input, btn) {
    close();
    const pop = document.createElement('div');
    pop.className = 'tp-pop';
    pop.setAttribute('role', 'dialog');
    const draw = () => {
      const { h, m } = parse(input.value);
      const pm = h >= 12, h12 = h % 12 || 12;
      pop.innerHTML =
        `<div class="tp-seg">
           <button type="button" data-ap="am" class="${pm ? '' : 'on'}">صباحاً</button>
           <button type="button" data-ap="pm" class="${pm ? 'on' : ''}">مساءً</button>
         </div>
         <p class="tp-cap">الساعة</p>
         <div class="tp-hours">${[...Array(12)].map((_, i) => i + 1).map((n) => `<button type="button" data-h="${n}" class="${n === h12 ? 'on' : ''}">${n}</button>`).join('')}</div>
         <p class="tp-cap">الدقيقة</p>
         <div class="tp-mins">${MINS.map((x) => `<button type="button" data-m="${x}" class="${+x === m ? 'on' : ''}">${x}</button>`).join('')}</div>`;
    };
    const set = (h, m) => { input.value = fmt(h, m); input.dispatchEvent(new Event('change', { bubbles: true })); draw(); };
    pop.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const { h, m } = parse(input.value);
      const pm = h >= 12;
      if (b.dataset.ap) set((h % 12) + (b.dataset.ap === 'pm' ? 12 : 0), m);
      else if (b.dataset.h) set((+b.dataset.h % 12) + (pm ? 12 : 0), m);
      else if (b.dataset.m) { set(h, +b.dataset.m); setTimeout(close, 140); } // اختيار الدقيقة = خلصنا
    });
    draw();
    (btn.closest('dialog') || document.body).appendChild(pop);
    btn.classList.add('open');
    open = { input, pop, btn };
    place();
    requestAnimationFrame(() => pop.classList.add('in'));
    pop.querySelector('.tp-hours .on')?.focus();
  }

  function place() {
    if (!open) return;
    const r = open.btn.getBoundingClientRect(), p = open.pop;
    const w = p.offsetWidth, hgt = p.offsetHeight;
    let left = r.right - w; // محاذاة يمين (RTL)
    left = Math.max(8, Math.min(left, innerWidth - w - 8));
    const below = r.bottom + 6 + hgt < innerHeight - 8;
    p.style.left = left + 'px';
    p.style.top = (below ? r.bottom + 6 : Math.max(8, r.top - 6 - hgt)) + 'px';
    p.classList.toggle('up', !below);
  }

  function close() {
    if (!open) return;
    const { pop, btn } = open;
    open = null;
    btn.classList.remove('open');
    pop.classList.remove('in');
    setTimeout(() => pop.remove(), 150);
  }

  document.addEventListener('pointerdown', (e) => {
    if (open && !open.pop.contains(e.target) && !open.btn.contains(e.target)) close();
  }, true);
  document.addEventListener('keydown', (e) => {
    if (open && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); const b = open.btn; close(); b.focus(); }
  }, true);
  addEventListener('resize', close);
  document.addEventListener('scroll', (e) => { if (open && !open.pop.contains(e.target)) place(); }, true);
  document.addEventListener('close', close, true); // سكّرت النافذة → سكّر اللوحة

  const scan = (root) => root.querySelectorAll?.('input[type="time"]').forEach(enhance);
  scan(document);
  new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => n.nodeType === 1 && scan(n.matches?.('input[type="time"]') ? n.parentNode : n))))
    .observe(document.body, { childList: true, subtree: true });
})();
