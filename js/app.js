/* =====================================================================
   JEE Backlog Killer — UI
   State lives in localStorage on this device. Add ?today=YYYY-MM-DD to
   the URL to preview the app on a different date (testing only).
   ===================================================================== */
(function () {
  const J = window.JEE, P = window.Planner;
  const KEY = 'jbk.v1';
  const $root = document.getElementById('root');
  const $modal = document.getElementById('modal-root');
  const SUBJ = J.SUBJECTS;
  const qs = new URLSearchParams(location.search);
  const today = () => (qs.get('today') && /^\d{4}-\d{2}-\d{2}$/.test(qs.get('today')) ? qs.get('today') : P.todayStr());

  const nm = window.DepMap.nm;

  // ------------------------------------------------------------ icons
  const sv = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;
  const I = {
    week: sv('<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M8 2v4M16 2v4M8 13h3M8 17h6"/>'),
    chart: sv('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    map: sv('<circle cx="5" cy="6" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="12" r="2.5"/><path d="M7.5 6.5c5 0 6 5.5 9 5.5M7.5 17.5c5 0 6-5.5 9-5.5"/>'),
    gear: sv('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    info: sv('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
    x: sv('<path d="M6 6l12 12M18 6 6 18"/>'),
    check: sv('<path d="M5 12.5 10 17 19 7.5"/>', 'stroke-width="3"'),
    arrow: sv('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    left: sv('<path d="M15 6l-6 6 6 6"/>'),
    right: sv('<path d="M9 6l6 6-6 6"/>'),
    flame: sv('<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.3 1.6 1.2 2.5 2 2.5 0-3 0-5 1-8z"/>'),
    warn: sv('<path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17h.01"/>'),
    ok: sv('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/>'),
    refresh: sv('<path d="M20 11a8 8 0 0 0-14.9-3.5M4 4v4h4M4 13a8 8 0 0 0 14.9 3.5M20 20v-4h-4"/>'),
    target: sv('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'),
    book: sv('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/>'),
  };

  // ------------------------------------------------------------ helpers
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtD = (s, o = { day: 'numeric', month: 'short' }) => P.parse(s).toLocaleDateString('en-IN', o);
  const fmtDW = (s) => fmtD(s, { weekday: 'short', day: 'numeric', month: 'short' });
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const WDL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const pct = (x) => `${Math.round(x * 100)}%`;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const subjPill = (s) => `<span class="pill ${s}">${SUBJ[s].name}</span>`;
  const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);

  function defaultSettings() {
    return { weekdayHours: 4, weekendHours: 6, testDay: 6, mockDay: 0, overrides: {}, theme: 'auto' };
  }
  function fresh() {
    return { v: 2, onboarded: false, profile: { name: '' }, settings: defaultSettings(), ch: {}, pace: { P: 1, C: 1, M: 1 }, log: {}, plan: null, tests: [], notice: null, startDate: null };
  }
  // Version 1 stored progress as minutes per phase; version 2 stores ticked tasks.
  function migrate(s) {
    if (s.v === 1) {
      Object.keys(s.ch || {}).forEach((id) => {
        if (!P.CH[id]) return;
        const old = s.ch[id];
        const cs = { ...P.initChapterState(old.status), completedOn: old.completedOn, sr: old.sr, testPending: old.testPending, testScore: old.testScore, weak: old.weak };
        if (old.completedOn) P.items(id).forEach((it) => (cs.doneItems[it.key] = true));
        else { const d = old.done || {}; P.fillToFraction(cs, id, ((d.theory || 0) + (d.practice || 0) + (d.pyq || 0)) / (P.CH[id].hours * 60)); }
        s.ch[id] = cs;
      });
      s.plan = null; s.v = 2;
      Object.values(s.log || {}).forEach((l) => (l.tasks = {}));
    }
    return s;
  }
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && (s.v === 1 || s.v === 2)) return migrate(s); } catch (e) { /* ignore */ }
    return fresh();
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage blocked */ } };

  let S = load();
  const ui = { mapSubj: 'P', mapSel: null, weekOffset: 0, popDay: null, paceFor: null, ob: null, obStep: 0 };

  function applyTheme() {
    const t = S.settings.theme || 'auto';
    if (t === 'auto') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', t);
  }

  // ------------------------------------------------------------ log & plan
  const ensureLog = (d) => (S.log[d] = S.log[d] || { planned: 0, done: 0, tasks: {} });
  const isDone = (tk) => !!(S.log[tk.date] && S.log[tk.date].tasks[tk.id]);
  const planned = (day) => sum(day.tasks.filter((t) => t.type !== 'buffer'), (t) => t.minutes);

  function ensurePlan() {
    if (!S.onboarded) return;
    const t = today();
    if (S.plan && S.plan.generatedFor === t) return;
    if (S.plan) {
      let n = 0;
      for (const d of S.plan.days) {
        if (P.diffDays(d.date, t) <= 0) break;
        ensureLog(d.date).planned = planned(d);
        d.tasks.forEach((tk) => { if (tk.type !== 'buffer' && !isDone(tk)) n++; });
      }
      S.notice = n && P.diffDays(t, P.CLASS12_START) > 0 ? { type: 'missed', tasks: n, date: t } : null;
    }
    regenAll();
  }

  function planStart() { const t = today(); return S.startDate && P.diffDays(t, S.startDate) > 0 ? S.startDate : t; }

  function regenAll() {
    const t = today();
    const from = planStart();
    if (P.diffDays(from, P.CLASS12_START) <= 0) { S.plan = { generatedFor: t, status: 'over', days: [], fast: [], deferred: [], finish: {} }; return; }
    const settings = P.clone(S.settings);
    const doneToday = from === t && S.log[t] ? Object.values(S.log[t].tasks).map((x) => x.task) : [];
    if (doneToday.length) {
      settings.overrides = settings.overrides || {};
      settings.overrides[t] = Math.max(0, P.capacityFor(S.settings, t) - sum(doneToday, (x) => x.minutes)) / 60;
    }
    const plan = P.buildPlan({ settings, ch: S.ch, pace: S.pace }, from);
    P.finalizeDays(plan.days);
    if (doneToday.length && plan.days[0] && plan.days[0].date === t) {
      const ids = new Set(doneToday.map((x) => x.id));
      plan.days[0].tasks.forEach((x) => { while (ids.has(x.id)) x.id += '+'; });
      plan.days[0].tasks = [...doneToday, ...plan.days[0].tasks];
      P.orderTasks(plan.days[0]);
    }
    plan.generatedFor = t;
    S.plan = plan;
    if (plan.days[0] && plan.days[0].date === t) ensureLog(t).planned = planned(plan.days[0]);
  }

  function regenFuture() {
    const t = today();
    const todayDay = S.plan && S.plan.days.find((d) => d.date === t);
    if (!todayDay) return regenAll();
    const virt = { settings: S.settings, ch: P.clone(S.ch), pace: S.pace };
    todayDay.tasks.forEach((tk) => { if (!isDone(tk)) P.applyTask(virt, tk, t); });
    const tm = P.addDays(t, 1);
    if (P.diffDays(tm, P.CLASS12_START) <= 0) { S.plan.days = [todayDay]; return; }
    const plan = P.buildPlan(virt, tm);
    P.finalizeDays(plan.days);
    plan.days.unshift(todayDay);
    plan.generatedFor = t;
    plan.fast = [...new Set([...plan.fast, ...todayDay.tasks.filter((x) => x.fast).map((x) => x.ch)])];
    S.plan = plan;
    ensureLog(t).planned = planned(todayDay);
  }

  function findTask(id) {
    for (const d of (S.plan ? S.plan.days : [])) { const tk = d.tasks.find((x) => x.id === id); if (tk) return tk; }
    return null;
  }

  // Tick or untick a set of tasks (one checklist row can hold several).
  function setTasks(ids, done) {
    const t = today();
    const lg = ensureLog(t);
    const todayDay = S.plan.days.find((d) => d.date === t);
    let openTest = null, openMock = false, learnDone = null, early = false;
    ids.forEach((id) => {
      let tk = findTask(id);
      if (!tk) return;
      const cs = tk.ch ? S.ch[tk.ch] : null;
      if (!done) {
        const rec = S.log[tk.date] && S.log[tk.date].tasks[id];
        if (!rec) return;
        const pv = rec.prev;
        if (cs && pv) {
          if (tk.type === 'learn') {
            delete cs.doneItems[tk.item];
            if (cs.completedOn === t && !P.isComplete(cs, tk.ch)) { cs.completedOn = pv.completedOn; cs.sr = pv.sr; cs.testPending = pv.testPending; }
          } else if (tk.type === 'revision') { cs.sr = pv.sr; cs.lastRevised = pv.lastRevised; }
          else if (tk.type === 'ctest') { cs.testPending = pv.testPending; cs.testScore = pv.testScore; cs.weak = pv.weak; }
          else if (tk.type === 'weak') cs.weak = pv.weak;
        }
        S.log[tk.date].done = Math.max(0, S.log[tk.date].done - tk.minutes);
        delete S.log[tk.date].tasks[id];
        return;
      }
      if (isDone(tk)) return;
      if (tk.date !== t) {
        // Done ahead of schedule: it counts for today.
        if (!todayDay || P.diffDays(tk.date, t) > 0) return;
        tk = { ...tk, date: t, id: tk.id + '@early' };
        todayDay.tasks.push(tk); P.orderTasks(todayDay);
        early = true;
      }
      const prev = cs ? P.clone(cs) : null;
      P.applyTask(S, tk, t);
      lg.tasks[tk.id] = { task: P.clone(tk), prev, at: Date.now() };
      lg.done += tk.minutes;
      if (tk.type === 'learn') {
        learnDone = tk;
        if (cs.completedOn === t && prev.completedOn !== t) toast(`${nm(tk.ch)} complete! Revision starts tomorrow and a chapter test comes on ${WDL[S.settings.testDay]}.`);
      }
      if (tk.type === 'ctest') openTest = tk.ch;
      if (tk.type === 'mock') openMock = true;
    });
    if (early && !(learnDone && S.ch[learnDone.ch].completedOn === t)) toast("Done early. It's now in today's targets.");
    ui.paceFor = done && learnDone ? learnDone.subj : null;
    regenFuture();
    save();
    render();
    if (openTest) setTimeout(() => openTestModal(openTest), 50);
    else if (openMock) setTimeout(openMockModal, 50);
  }

  function setPace(subj, f) {
    const old = S.pace[subj];
    S.pace[subj] = +clamp(old * (0.8 + 0.2 * f), 0.6, 1.6).toFixed(3);
    ui.paceFor = null;
    regenFuture(); save(); render();
    toast(f > 1 ? `Noted. Upcoming ${SUBJ[subj].name} days will carry a little less.` : f < 1 ? `Nice. Upcoming ${SUBJ[subj].name} days can carry a little more.` : 'Noted.');
  }

  function recordChapterScore(id, score) {
    const cs = S.ch[id], t = today();
    cs.testScore = score;
    cs.testPending = false;
    S.tests.push({ type: 'chapter', ch: id, date: t, score });
    if (score < 60) {
      cs.weak = true;
      cs.sr = { stage: 0, due: P.addDays(t, 1) };
      toast(`${nm(id)} marked weak: a weak-topic session is added and its revision restarts tomorrow.`);
    } else if (score >= 85 && cs.sr) {
      cs.sr.stage = Math.min(cs.sr.stage + 1, P.INTERVALS.length - 1);
      toast(`Strong score! ${nm(id)} will be revised less often.`);
    } else toast('Score saved.');
    regenFuture(); save(); render();
  }

  // ------------------------------------------------------------ task copy
  function otherLabel(tk) {
    switch (tk.type) {
      case 'revision': return { name: `Revise ${nm(tk.ch)}`, detail: `Re-read your notes & formula sheet, then solve 10 quick problems${tk.overdue > 0 ? ' · overdue' : ''}` };
      case 'ctest': return { name: `${tk.diagnostic ? 'Diagnostic test' : 'Chapter test'}: ${nm(tk.ch)}`, detail: tk.diagnostic ? 'Checks a chapter you marked complete · 25 questions · enter your score after' : '25 JEE Main-level questions · enter your score after' };
      case 'mock': return { name: tk.final ? 'Final mock test' : tk.full ? 'Full mock test' : 'Mini mock test', detail: `${tk.full ? '75 questions (25 each of P, C, M)' : 'Mixed questions'} from all ${tk.chapters} completed chapters · exam conditions` };
      case 'analysis': return { name: 'Mistake analysis', detail: tk.of === 'mock' ? 'Tag every error as concept, calculation or silly, and log it in your error book' : 'Re-solve every wrong test question without looking at the answer' };
      case 'weak': return { name: `Fix weak topic: ${nm(tk.ch)}`, detail: 'Re-learn the concepts you got wrong + 15 targeted problems' };
      case 'errorlog': return { name: 'Error-book review', detail: "Re-attempt last week's wrong questions" };
      case 'grand': return { name: `Grand revision${tk.subj ? ': ' + SUBJ[tk.subj].name : ''}`, detail: 'Formula sheets + one mixed problem set from all completed chapters' };
      case 'preview': return { name: 'Class 12 bridge', detail: 'Read the opening sections of Electric Charges & Fields, Solutions, and Relations & Functions' };
      default: return { name: tk.type, detail: '' };
    }
  }

  // Groups a day's tasks into chapter checklists + a revision/tests list.
  function groupDay(tasks) {
    const chapters = {}, order = [], other = [];
    let buffer = null;
    tasks.forEach((t) => {
      if (t.type === 'learn') {
        if (!chapters[t.ch]) { chapters[t.ch] = { subj: t.subj, ch: t.ch, fast: t.fast, rows: [] }; order.push(t.ch); }
        const rk = t.item.split('.')[0];
        let row = chapters[t.ch].rows.find((r) => r.key === rk);
        if (!row) chapters[t.ch].rows.push((row = { key: rk, tasks: [] }));
        row.tasks.push(t);
      } else if (t.type === 'buffer') buffer = t;
      else other.push(t);
    });
    const groups = order.map((k) => chapters[k]).sort((a, b) => P.SUBJ_ORDER.indexOf(a.subj) - P.SUBJ_ORDER.indexOf(b.subj));
    return { groups, other, buffer };
  }

  // Checklist rows as the student sees them (one row can hold several internal tasks).
  function rowStats(tasks) {
    const { groups, other } = groupDay(tasks);
    const rows = [...groups.flatMap((g) => g.rows.map((r) => r.tasks)), ...other.map((x) => [x])];
    return { total: rows.length, done: rows.filter((r) => r.every(isDone)).length };
  }

  function checkRow({ ids, done, name, detail, enabled }) {
    return `<div class="titem ${done ? 'done' : ''}">
      <button class="check" ${enabled ? `data-act="tick" data-ids="${esc(ids.join(','))}" data-done="${done ? 1 : 0}"` : 'disabled'} aria-label="${done ? 'Mark not done' : 'Mark done'}: ${esc(name)}">${I.check}</button>
      <div class="grow"><div class="titem-name">${esc(name)}</div>${detail ? `<div class="titem-detail">${esc(detail)}</div>` : ''}</div>
    </div>`;
  }

  function dayTargets(date, popup) {
    const day = dayData(date);
    const t = today();
    const isPast = P.diffDays(date, t) > 0;
    const enabled = !isPast;
    const { groups, other, buffer } = groupDay(day.tasks);
    const real = day.tasks.filter((x) => x.type !== 'buffer');
    const rs = rowStats(day.tasks);
    const title = date === t ? "Today's targets" : P.diffDays(t, date) === 1 ? "Tomorrow's targets" : P.diffDays(date, t) === 1 ? "Yesterday's targets" : `${WDL[P.dow(date)]}'s targets`;
    const beforePlan = S.startDate && P.diffDays(date, S.startDate) > 0;
    let body;
    if (!real.length) {
      body = `<div class="empty">${beforePlan ? 'Your plan starts on ' + fmtDW(S.startDate) + '.' : isPast ? 'Nothing was ticked off on this day. Anything unfinished has moved to the coming days.' : P.diffDays(date, P.CLASS12_START) <= 0 ? 'Class 12 has begun.' : 'No tasks on this day.'}</div>`;
    } else {
      const chapterCards = groups.map((g) => {
        const rows = g.rows.map((r) => {
          const lab = P.itemLabel(g.ch, r.tasks.map((x) => x.item), g.fast);
          return checkRow({ ids: r.tasks.map((x) => x.id), done: r.tasks.every(isDone), name: lab.name, detail: lab.detail, enabled });
        }).join('');
        const cnt = P.countItems(S.ch[g.ch], g.ch);
        const pace = ui.paceFor === g.subj && date === t
          ? `<div class="pace"><span class="tiny muted">How is ${SUBJ[g.subj].name} going?</span>
             <button data-act="pace" data-s="${g.subj}" data-f="0.8">Easy</button><button data-act="pace" data-s="${g.subj}" data-f="1">Just right</button><button data-act="pace" data-s="${g.subj}" data-f="1.25">Tough</button></div>` : '';
        return `<div class="tgroup">
          <div class="tg-head"><span class="dot" style="background:var(--${g.subj})"></span><h3>${SUBJ[g.subj].name} – ${esc(P.CH[g.ch].name)}</h3>${g.fast ? '<span class="pill warn">Fast-track</span>' : ''}
            <span class="tg-meta"><span class="bar thin ${g.subj}" style="width:70px"><i style="width:${(100 * cnt.done) / cnt.total}%"></i></span><span class="tiny muted num">${Math.round((100 * cnt.done) / cnt.total)}% of chapter</span></span></div>
          <div class="tg-list">${rows}</div>${pace}</div>`;
      }).join('');
      const otherCard = other.length ? `<div class="tgroup">
          <div class="tg-head"><span class="dot" style="background:var(--rev)"></span><h3>Revision & tests</h3></div>
          <div class="tg-list">${other.map((x) => { const l = otherLabel(x); return checkRow({ ids: [x.id], done: isDone(x), name: l.name, detail: l.detail, enabled }); }).join('')}</div></div>` : '';
      const bufferNote = buffer && !isPast ? `<div class="callout">${I.refresh}<div><b>Catch-up slot.</b> ${buffer.mock ? "Finish anything left over from this week's targets." : 'Use any spare time to finish pending tasks.'}</div></div>` : '';
      body = `<div class="stack-lg">${chapterCards}${otherCard}${bufferNote}</div>`;
    }
    const note = P.diffDays(t, date) > 0 && real.length ? '<p class="tiny muted" style="margin-top:14px">Ahead of schedule? You can tick these early. They count towards today.</p>' : '';
    return `<div class="${popup ? 'targets' : 'card targets'}">
      <div class="card-head"><div><h2>${title}</h2><div class="sub">${fmtD(date, { weekday: 'long', day: 'numeric', month: 'long' })}</div></div>
        <div class="row">${real.length ? `<span class="small b num">${rs.done} of ${rs.total} done</span>` : ''}${popup ? `<button class="btn icon-btn pop-close" data-act="close" aria-label="Close">${I.x}</button>` : ''}</div></div>
      ${real.length ? `<div class="bar thick" style="margin-bottom:20px"><i style="width:${(100 * rs.done) / rs.total}%;background:var(--ok)"></i></div>` : ''}
      ${body}${note}
    </div>`;
  }

  // ------------------------------------------------------------ status block
  function planStatusBlock(compact) {
    const pl = S.plan;
    if (!pl) return '';
    const backlog = J.CHAPTERS.filter((c) => !S.ch[c.id].completedOn);
    if (pl.status === 'over') return `<div class="callout info">${I.info}<div><div class="t">Class 12 has started</div>The backlog window ended on 28 February. Keep revising the chapters that were moved to after March.</div></div>`;
    if (!backlog.length) return `<div class="callout ok">${I.ok}<div><div class="t">No Class 11 backlog</div>Your plan is all revision, chapter tests and weekly mocks until 1 March.</div></div>`;
    const end = pl.learningEnd ? fmtD(pl.learningEnd) : '—';
    const defW = sum(pl.deferred, (id) => P.CH[id].w.avg), allW = sum(backlog, (c) => c.w.avg);
    const cover = allW ? Math.round(100 * (1 - defW / allW)) : 100;
    const defList = pl.deferred.map((id) => nm(id)).join(', ');
    const map = {
      ok: ['ok', I.ok, 'On track', `All ${backlog.length} pending chapters finish by <b>${end}</b>, with weekly catch-up slots and the last 3 days kept for revision.`],
      tight: ['warn', I.warn, 'Tight but doable', `Everything finishes by <b>${end}</b>, but only by using most of the weekly catch-up slots. Try not to skip days.`],
      fasttrack: ['warn', I.warn, 'Not everything fits at full depth', `${pl.fast.length} medium/low-weightage chapters are on <b>fast-track</b>: key concepts and fewer problems. High-priority chapters keep full depth.`],
      deferred: ['bad', I.warn, 'The full backlog does not fit before 1 March', `You will finish <b>${backlog.length - pl.deferred.length} of ${backlog.length}</b> chapters, covering <b>${cover}%</b> of the backlog's JEE weightage. The chapters Class 12 depends on come first. ${pl.deferred.length} chapter${pl.deferred.length > 1 ? 's move' : ' moves'} to after March, to do on weekends alongside Class 12.${compact ? '' : `<details class="defer"><summary>Show which chapters</summary>${esc(defList)}</details>`}`],
    };
    const [cls, ic, t, body] = map[pl.status] || map.ok;
    return `<div class="callout ${cls}">${ic}<div><div class="t">${t}</div>${body}</div></div>`;
  }

  // ------------------------------------------------------------ layout
  const NAV = [['week', 'This week', 'Week', I.week], ['progress', 'Progress', 'Progress', I.chart], ['map', 'Dependency map', 'Map', I.map], ['settings', 'Settings', 'Settings', I.gear]];
  function route() { const h = (location.hash || '').replace(/^#\/?/, ''); return NAV.some((n) => n[0] === h) ? h : 'week'; }

  function shell(view, content) {
    const days = P.diffDays(today(), P.CLASS12_START);
    return `<div class="app">
      <aside class="side">
        <div class="brand"><img class="brand-mark" src="img/logo.png" alt="" width="40" height="40" /><div><div class="brand-name">Backlog Killer</div><div class="brand-sub">JEE · Class 11 → 12</div></div></div>
        <nav class="nav">${NAV.map(([k, l, , ic]) => `<a href="#/${k}" class="${view === k ? 'active' : ''}">${ic}<span>${l}</span></a>`).join('')}</nav>
        <div class="side-foot"><div class="big num">${Math.max(0, days)}</div><div class="small muted">days until Class 12 starts (1 Mar 2027)</div></div>
      </aside>
      <main class="main">${content}</main>
      <nav class="mobile-nav" style="grid-template-columns:repeat(${NAV.length},1fr)">${NAV.map(([k, , s, ic]) => `<a href="#/${k}" class="${view === k ? 'active' : ''}">${ic}<span>${s}</span></a>`).join('')}</nav>
    </div>`;
  }

  // ------------------------------------------------------------ day data (plan or log)
  function dayData(d) {
    const pd = S.plan.days.find((x) => x.date === d);
    if (pd) return { date: d, tasks: pd.tasks, kind: pd.kind };
    const lg = S.log[d];
    return { date: d, tasks: lg ? Object.values(lg.tasks).map((x) => x.task) : [], kind: 'past' };
  }
  function weekStart(d) { const w = P.dow(d); return P.addDays(d, -((w + 6) % 7)); }

  // ------------------------------------------------------------ week view (home)
  function viewWeek() {
    const t = today();
    const ws = P.addDays(weekStart(t), 7 * ui.weekOffset);
    const we = P.addDays(ws, 6);
    const days = [0, 1, 2, 3, 4, 5, 6].map((i) => dayData(P.addDays(ws, i)));
    const first = S.startDate && P.diffDays(S.startDate, t) > 0 ? S.startDate : t;
    const firstLog = Object.keys(S.log).sort()[0];
    const minW = weekStart(firstLog && P.diffDays(firstLog, first) > 0 ? firstLog : first);
    const maxW = weekStart('2027-02-28');
    const canPrev = P.diffDays(minW, ws) > 0, canNext = P.diffDays(ws, maxW) > 0;
    const finishing = Object.entries(S.plan.finish || {}).filter(([, d]) => P.diffDays(ws, d) >= 0 && P.diffDays(d, we) >= 0).map(([id]) => nm(id));
    const notice = S.notice && S.notice.type === 'missed' && ui.weekOffset === 0
      ? `<div class="callout warn" style="margin-bottom:16px">${I.refresh}<div class="grow"><div class="t">Plan rebalanced</div>${S.notice.tasks === 1 ? "1 task from an earlier day wasn't" : S.notice.tasks + " tasks from earlier days weren't"} ticked off, so they have been spread over the coming days.</div><button class="btn sm ghost" data-act="dismiss-notice">Dismiss</button></div>` : '';
    const hour = new Date().getHours();
    const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const label = ui.weekOffset === 0 ? 'This week' : ui.weekOffset === 1 ? 'Next week' : ui.weekOffset === -1 ? 'Last week' : 'Week';

    // Compact day cards: a coloured dot per chapter/test/revision. Clicking opens the topics.
    const cols = days.map((d) => {
      const isT = d.date === t, past = P.diffDays(d.date, t) > 0;
      const { groups, other } = groupDay(d.tasks);
      const rs = rowStats(d.tasks);
      const dots = groups.map((g) => [`var(--${g.subj})`, nm(g.ch)]);
      if (other.some((x) => x.type === 'ctest' || x.type === 'mock')) dots.push(['var(--test)', 'Test']);
      if (other.some((x) => ['revision', 'grand', 'weak'].includes(x.type))) dots.push(['var(--rev)', 'Revision']);
      const label = `${fmtD(d.date, { weekday: 'long', day: 'numeric', month: 'long' })}${isT ? ', today' : ''}. ${rs.total ? `${dots.map((x) => x[1]).join(', ')}. ${rs.done} of ${rs.total} done` : 'No tasks'}`;
      return `<button class="day-col ${isT ? 'today' : ''} ${past ? 'past' : ''}" data-act="openday" data-date="${d.date}" aria-haspopup="dialog" aria-label="${esc(label)}">
        <span class="dh"><span class="dw">${WD[P.dow(d.date)]}</span><span class="dn num">${P.parse(d.date).getDate()}</span></span>
        <span class="dots">${dots.map((x) => `<i style="background:${x[0]}"></i>`).join('')}</span>
        ${rs.total ? `<span class="col-foot"><span class="bar thin"><i style="width:${(100 * rs.done) / rs.total}%;background:var(--ok)"></i></span><span class="tiny muted num">${rs.done}/${rs.total}</span></span>` : ''}
      </button>`;
    }).join('');

    return `<div class="page-head"><div><h1>${greet}${S.profile.name ? ', ' + esc(S.profile.name) : ''}</h1><p>${label}: ${fmtD(ws)} – ${fmtD(we)}${finishing.length ? ` · you'll finish ${esc(finishing.join(', '))}` : ''}</p></div>
      <div class="row"><button class="btn icon-btn" data-act="week" data-d="-1" ${canPrev ? '' : 'disabled'} aria-label="Previous week">${I.left}</button>
      <button class="btn sm" data-act="week" data-d="0" ${ui.weekOffset === 0 ? 'disabled' : ''}>Today</button>
      <button class="btn icon-btn" data-act="week" data-d="1" ${canNext ? '' : 'disabled'} aria-label="Next week">${I.right}</button></div></div>
      ${notice}
      <div class="week-grid">${cols}</div>
      <div style="margin-top:18px">${dayTargets(t)}</div>`;
  }

  // ------------------------------------------------------------ progress
  function ring(value, color, size = 74, stroke = 8, label) {
    const r = (size - stroke) / 2, c = 2 * Math.PI * r;
    return `<div class="ring" style="width:${size}px;height:${size}px"><svg viewBox="0 0 ${size} ${size}">
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--line-2)" stroke-width="${stroke}"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round"
        stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - clamp(value, 0, 1))}"/></svg><div class="val">${label}</div></div>`;
  }

  function viewProgress() {
    const t = today();
    const m = P.metrics(S, t);
    const st = P.streak(S.log, t);
    const pending = P.orderIds(J.CHAPTERS.map((c) => c.id).filter((id) => !S.ch[id].completedOn)).slice(0, 7);
    const up = [];
    S.plan.days.filter((d) => P.diffDays(t, d.date) >= 0 && P.diffDays(t, d.date) <= 7).forEach((d) => d.tasks.forEach((x) => { if (['revision', 'ctest', 'mock'].includes(x.type) && !isDone(x)) up.push(x); }));
    return `<div class="page-head"><div><h1>Progress</h1><p>How far you've come, and what's next.</p></div></div>
      <div class="card hero" style="margin-bottom:18px">
        <div><div class="kpi-label">Days to Class 12</div><div class="kpi num">${Math.max(0, m.daysLeft)}<small>days</small></div><div class="small muted">Class 12 starts on 1 March 2027</div></div>
        <div><div class="kpi-label">Study streak</div><div class="kpi num" style="display:flex;align-items:center;gap:6px"><span style="width:26px;color:var(--ana, #e8590c)">${I.flame}</span>${st}<small>day${st === 1 ? '' : 's'}</small></div><div class="small muted">A day counts when you finish at least half its targets</div></div>
        <div class="ring-wrap">${ring(m.overall, 'var(--accent)', 74, 8, pct(m.overall))}<div><div class="kpi-label">Class 11 done</div><div class="small muted" style="margin-top:4px">${sum(P.SUBJ_ORDER, (s) => m.subj[s].completed)} of ${J.CHAPTERS.length} chapters complete</div></div></div>
        <div class="ring-wrap">${ring(m.readiness / 100, 'var(--ok)', 74, 8, m.readiness)}<div><div class="kpi-label">Class 12 readiness</div><div class="small muted" style="margin-top:4px">Weighted by what Class 12 builds on</div></div></div>
      </div>
      <div class="grid g-12">
        <div class="span-6 card"><div class="card-head"><h2>Plan status</h2><button class="btn sm ghost" data-act="replan">${I.refresh}<span>Rebuild plan</span></button></div>${planStatusBlock(false)}</div>
        <div class="span-6 card"><div class="card-head"><h2>Backlog by subject</h2></div>
          <div class="stack-lg">${P.SUBJ_ORDER.map((s) => { const x = m.subj[s]; return `<div>
            <div class="row between" style="margin-bottom:6px"><span class="row"><span class="dot" style="background:var(--${s})"></span><b>${SUBJ[s].name}</b></span>
            <span class="small num"><b>${pct(x.backlog)}</b> backlog · ${x.completed}/${x.chapters} chapters done</span></div>
            <div class="bar ${s}"><i style="width:${x.completion * 100}%"></i></div></div>`; }).join('')}</div></div>
        <div class="span-6 card"><div class="card-head"><h2>Up next</h2><span class="sub">most important pending chapters</span></div>
          ${pending.length ? pending.map((id) => { const c = P.CH[id]; const fin = S.plan.finish && S.plan.finish[id]; const def = (S.plan.deferred || []).includes(id);
            const core = c.c12.filter((x) => x.core).map((x) => nm(x.id)).slice(0, 3);
            return `<div class="list-row"><span class="dot" style="background:var(--${c.subj})"></span><div class="grow"><div class="b">${esc(nm(id))}</div><div class="tiny muted">${core.length ? 'Class 12 builds on it: ' + esc(core.join(', ')) : c.tier + ' JEE weightage'}</div></div>
            <div style="width:80px"><div class="bar thin ${c.subj}"><i style="width:${P.doneFraction(S.ch[id], id) * 100}%"></i></div></div>
            <span class="small" style="width:92px;text-align:right">${def ? '<span class="pill bad">After March</span>' : fin ? '<span class="muted">by ' + fmtD(fin) + '</span>' : ''}</span></div>`; }).join('') : '<div class="empty">Nothing pending. Great work.</div>'}</div>
        <div class="span-6 card"><div class="card-head"><h2>Upcoming revision & tests</h2><span class="sub">next 7 days</span></div>
          ${up.length ? up.slice(0, 9).map((x) => { const l = otherLabel(x); return `<div class="list-row"><span class="pill ${x.type === 'revision' ? 'rev' : 'test'}">${x.type === 'revision' ? 'Revision' : x.type === 'mock' ? 'Mock' : 'Test'}</span>
            <div class="grow b small">${esc(x.type === 'revision' ? nm(x.ch) : l.name)}</div><span class="small muted">${x.date === t ? 'Today' : fmtDW(x.date)}</span></div>`; }).join('') : '<div class="empty">No revision or tests in the next 7 days.</div>'}</div>
      </div>`;
  }

  // ------------------------------------------------------------ dependency map
  function viewMap() {
    const s = ui.mapSubj, vw = window.innerWidth;
    const width = Math.min(1240, vw - (vw > 860 ? 236 : 0)) - (vw > 860 ? 64 : 32) - 2;
    const status = (id) => { const cs = S.ch[id]; return cs.completedOn ? 'var(--ok)' : P.doneFraction(cs, id) > 0 ? 'var(--warn)' : 'var(--line)'; };
    const info = window.DepMap.info(s, ui.mapSel);
    const selInfo = info
      ? `<div class="callout info">${I.info}<div class="grow"><div class="t">${info.title}</div>${info.body}</div></div>`
      : `<div class="callout">${I.info}<div>Click any chapter to light up everything it needs and everything that needs it. Solid lines are core dependencies; dashed lines help but are not essential. The coloured stripe shows your status: <span style="color:var(--ok)">done</span>, <span style="color:var(--warn)">partial</span>, grey = not started.</div></div>`;
    return `<div class="page-head"><div><h1>Dependency map</h1><p>How each Class 11 chapter feeds the next one and Class 12.</p></div>
      <div class="seg">${P.SUBJ_ORDER.map((k) => `<button class="${ui.mapSubj === k ? 'on' : ''}" data-act="mapsubj" data-v="${k}">${SUBJ[k].name}</button>`).join('')}</div></div>
      <div style="margin-bottom:14px">${selInfo}</div>
      <div class="map-wrap" data-act="mapclear">${window.DepMap.svg({ subj: s, sel: ui.mapSel, width, stripe: status })}</div>`;
  }

  // ------------------------------------------------------------ settings
  // Daily workload is expressed as a simple level, never as hours.
  const LOADS = [[2, 3, 'Light', 'School + coaching most days'], [4, 6, 'Moderate', 'Some free time after school'], [6, 9, 'Heavy', 'Plenty of free time'], [8, 10, 'Maximum', 'Dropping other commitments until March']];
  const loadIdx = (st) => { let b = 0, bd = 1e9; LOADS.forEach((l, i) => { const d = Math.abs(l[0] - st.weekdayHours) + Math.abs(l[1] - st.weekendHours); if (d < bd) { bd = d; b = i; } }); return b; };
  function availabilityFields(st, act) {
    const cur = loadIdx(st);
    return `<div class="field"><label>How much can you take on each day?</label>
        <div class="load-grid">${LOADS.map((l, i) => `<button class="load ${cur === i ? 'on' : ''}" data-act="${act}" data-v="${i}"><b>${l[2]}</b><span class="tiny muted">${l[3]}</span></button>`).join('')}</div>
        <span class="hint">This only decides how many tasks go into each day. Weekends get a few more.</span></div>
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:18px;margin-top:18px">
        <div class="field"><label>Chapter-test day</label><select class="input" data-in="${act === 'ob-load' ? 'ob.' : 's.'}testDay">${WDL.map((w, i) => `<option value="${i}" ${+st.testDay === i ? 'selected' : ''}>${w}</option>`).join('')}</select></div>
        <div class="field"><label>Mock-test day</label><select class="input" data-in="${act === 'ob-load' ? 'ob.' : 's.'}mockDay">${WDL.map((w, i) => `<option value="${i}" ${+st.mockDay === i ? 'selected' : ''}>${w}</option>`).join('')}</select><span class="hint">Pick your freest day</span></div>
      </div>`;
  }

  function viewSettings() {
    const st = ui.settingsDraft || (ui.settingsDraft = P.clone(S.settings));
    const ov = Object.entries(S.settings.overrides || {}).filter(([d]) => P.diffDays(today(), d) >= 0).sort();
    return `<div class="page-head"><div><h1>Settings</h1><p>Change your workload and the plan rebuilds from today.</p></div></div>
      <div class="stack-lg">
        <div class="card"><div class="card-head"><h2>Daily workload</h2></div>${availabilityFields(st, 's-load')}
          <div class="row" style="margin-top:18px"><button class="btn primary" data-act="save-settings">Save & rebuild plan</button><button class="btn ghost" data-act="reset-draft">Discard changes</button></div></div>
        <div class="card"><div class="card-head"><h2>Days off & busy days</h2><span class="sub">exams, functions, travel</span></div>
          <div class="row wrap"><input class="input" type="date" id="ov-date" min="${today()}" max="2027-02-28"/>
            <select class="input" id="ov-kind"><option value="0">Day off</option><option value="0.5">Busy day (half the tasks)</option></select>
            <button class="btn" data-act="add-override">Add</button></div>
          ${ov.length ? `<div class="stack" style="margin-top:12px">${ov.map(([d, h]) => `<div class="row small"><b style="width:140px">${fmtDW(d)}</b><span class="grow">${h === 0 ? 'Day off' : 'Busy day'}</span><button class="btn sm ghost" data-act="del-override" data-d="${d}">Remove</button></div>`).join('')}</div>` : '<p class="small muted" style="margin-top:10px">Tasks from those days move to other days automatically.</p>'}</div>
        <div class="card"><div class="card-head"><h2>Chapters</h2></div>
          <p class="small muted" style="margin-bottom:12px">Finished chapters outside the plan, or need to correct something? Redo the chapter check-in. Your history is kept.</p>
          <button class="btn" data-act="redo-onboarding">Redo chapter check-in</button></div>
        <div class="card"><div class="card-head"><h2>Profile & data</h2><span class="sub">saved only in this browser</span></div>
          <div class="row wrap" style="gap:18px;align-items:flex-end">
            <div class="field"><label>Name</label><input class="input" id="pf-name" value="${esc(S.profile.name)}"/></div>
            <div class="field"><label>Theme</label><div class="seg">${[['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']].map(([k, l]) => `<button class="${(S.settings.theme || 'auto') === k ? 'on' : ''}" data-act="theme" data-v="${k}">${l}</button>`).join('')}</div></div>
            <button class="btn" data-act="save-name">Save name</button>
          </div>
          <hr class="sep"/>
          <div class="row wrap"><button class="btn" data-act="export">Export backup</button><label class="btn">Import backup<input type="file" accept="application/json" id="imp" hidden/></label><button class="btn" data-act="reset-pace">Reset difficulty adjustments</button><button class="btn" data-act="reset-all" style="color:var(--bad)">Erase all data</button></div></div>
      </div>`;
  }

  // ------------------------------------------------------------ onboarding
  function obInit() {
    if (ui.ob) return;
    const answers = {};
    J.CHAPTERS.forEach((c) => {
      const cs = S.ch[c.id];
      answers[c.id] = cs && S.onboarded ? { status: cs.completedOn ? 'done' : P.doneFraction(cs, c.id) > 0 ? 'partial' : 'none', pct: Math.round(P.doneFraction(cs, c.id) * 10) * 10 || 50 } : { status: 'none', pct: 50 };
    });
    ui.ob = { name: S.profile.name || '', answers, settings: P.clone(S.settings), startTomorrow: new Date().getHours() >= 20 };
  }
  const OB_STEPS = ['Welcome', 'Physics', 'Chemistry', 'Mathematics', 'Workload', 'Your backlog'];

  function viewOnboarding() {
    obInit();
    const s = ui.obStep, ob = ui.ob;
    let body = '';
    if (s === 0) {
      const nTopics = sum(J.CHAPTERS, (c) => c.topicList.length);
      body = `<h1>Let's kill your Class 11 backlog.</h1>
        <p class="ob-lead">Tell me what you have finished. I'll turn the rest into a daily checklist of exactly which chapter and topics to cover, running until <b>1 March 2027</b> when Class 12 starts. The chapters Class 12 depends on come first.</p>
        <div class="field" style="max-width:360px"><label for="ob-name">What should I call you?</label><input class="input" id="ob-name" data-in="ob.name" value="${esc(ob.name)}" placeholder="Your first name" autocomplete="given-name"/></div>
        <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-top:30px">
          ${[[I.book, `${J.CHAPTERS.length} chapters, ${nTopics} topics`, 'Every Class 11 chapter in the JEE Main 2027 syllabus'], [I.target, 'Most important first', 'Ordered by JEE weightage and what Class 12 builds on'], [I.refresh, 'Replans itself', 'Missed a task? It moves to the coming days']].map(([ic, a, b]) => `<div class="card flat" style="padding:16px"><div style="width:22px;color:var(--accent);margin-bottom:8px">${ic}</div><div class="b">${a}</div><div class="small muted">${b}</div></div>`).join('')}
        </div>
        <p class="small muted" style="margin-top:24px">Your progress is saved only in this browser on this device.</p>`;
    } else if (s >= 1 && s <= 3) {
      const subj = P.SUBJ_ORDER[s - 1];
      const chs = J.CHAPTERS.filter((c) => c.subj === subj);
      const counts = { done: 0, partial: 0, none: 0 }; chs.forEach((c) => counts[ob.answers[c.id].status]++);
      body = `<div class="row between wrap" style="margin-bottom:6px"><h1>${SUBJ[subj].name}</h1><div class="row small"><span class="pill ok">${counts.done} done</span><span class="pill warn">${counts.partial} partial</span><span class="pill outline">${counts.none} not started</span></div></div>
        <p class="ob-lead">Be honest. "Completed" means you've done theory, practice problems and at least some PYQs. If you only watched lectures, choose "Partly done".</p>
        <div class="row wrap" style="margin-bottom:14px"><span class="small muted">Mark all:</span>${[['none', 'Not started'], ['partial', 'Partly done'], ['done', 'Completed']].map(([k, l]) => `<button class="btn sm" data-act="ob-all" data-s="${subj}" data-v="${k}">${l}</button>`).join('')}</div>
        ${chs.map((c) => { const a = ob.answers[c.id]; return `<div class="ob-ch"><div><div class="b">${esc(c.name)}</div><div class="tiny muted">${esc(c.ncert)}</div></div>
          <div class="seg">${[['none', 'Not started'], ['partial', 'Partly done'], ['done', 'Completed']].map(([k, l]) => `<button class="${a.status === k ? 'on s-' + k : ''}" data-act="ob-set" data-id="${c.id}" data-v="${k}">${l}</button>`).join('')}</div>
          ${a.status === 'partial' ? `<div class="pslider"><span class="tiny muted">About how much is done?</span><input type="range" min="10" max="90" step="10" value="${a.pct}" data-in="ob.pct.${c.id}"/><b class="small num" data-out="ob.pct.${c.id}" style="width:40px">${a.pct}%</b></div>` : ''}</div>`; }).join('')}`;
    } else if (s === 4) {
      body = `<h1>How much can you take on?</h1><p class="ob-lead">Be realistic about school and coaching. A plan you can actually keep up with beats an ambitious one you abandon in a week.</p>
        ${availabilityFields(ob.settings, 'ob-load')}
        <div class="field" style="margin-top:20px"><label>When should the plan start?</label><div class="seg"><button class="${!ob.startTomorrow ? 'on' : ''}" data-act="ob-start" data-v="0">Today</button><button class="${ob.startTomorrow ? 'on' : ''}" data-act="ob-start" data-v="1">Tomorrow</button></div></div>`;
    } else {
      const from = ob.startTomorrow ? P.addDays(today(), 1) : today();
      const ch = P.buildChapterStates(ob.answers, from);
      const tmp = { settings: ob.settings, ch, pace: { P: 1, C: 1, M: 1 } };
      const plan = P.buildPlan(tmp, from);
      const m = P.metrics(tmp, from);
      const backlogCh = J.CHAPTERS.filter((c) => ob.answers[c.id].status !== 'done');
      const prevPlan = S.plan, prevCh = S.ch; S.plan = plan; S.ch = ch;
      const statusHtml = planStatusBlock(false);
      S.plan = prevPlan; S.ch = prevCh;
      body = `<h1>Your backlog${ob.name ? ', ' + esc(ob.name) : ''}</h1><p class="ob-lead">Here's what's left and whether it all fits before 1 March.</p>
        <div class="kpi3">
          <div class="card flat"><div class="kpi-label">Pending</div><div class="kpi num">${backlogCh.length}<small>chapters</small></div><div class="small muted">${backlogCh.filter((c) => ob.answers[c.id].status === 'partial').length} partly done</div></div>
          <div class="card flat"><div class="kpi-label">Days left</div><div class="kpi num">${plan.days.length}<small>days</small></div><div class="small muted">until Class 12 starts</div></div>
          <div class="card flat"><div class="kpi-label">Readiness now</div><div class="kpi num">${m.readiness}<small>/ 100</small></div><div class="small muted">Class 12 readiness score</div></div>
        </div>
        ${statusHtml}
        <div class="card" style="margin-top:18px"><h3 style="margin-bottom:10px">The order you'll study them in</h3>
          ${P.SUBJ_ORDER.map((sj) => { const l = backlogCh.filter((c) => c.subj === sj); return `<div class="list-row" style="align-items:flex-start"><span style="width:100px">${subjPill(sj)}</span><div class="grow small">${l.length ? P.orderIds(l.map((c) => c.id)).map((id, i) => `<span class="pill outline" style="margin:0 4px 4px 0">${i + 1}. ${esc(nm(id))}${ob.answers[id].status === 'partial' ? ' · ' + ob.answers[id].pct + '%' : ''}</span>`).join('') : '<span class="muted">No backlog</span>'}</div></div>`; }).join('')}</div>`;
    }
    const last = s === OB_STEPS.length - 1;
    return `<div class="ob">
      <aside class="ob-side"><div class="brand" style="padding:0"><img class="brand-mark" src="img/logo.png" alt="" width="40" height="40" /><div><div class="brand-name">Backlog Killer</div><div class="brand-sub" style="color:inherit;opacity:.6">JEE · Class 11 → 12</div></div></div>
        <div class="ob-steps">${OB_STEPS.map((l, i) => `<div class="ob-step ${i === s ? 'on' : i < s ? 'done' : ''}"><span class="n">${i < s ? '✓' : i + 1}</span><span>${l}</span></div>`).join('')}</div>
        <div style="margin-top:auto;opacity:.6" class="small">Based on the official JEE Main 2027 syllabus and 2024–26 question data.</div></aside>
      <section class="ob-main">${body}</section>
      <div class="ob-foot"><button class="btn ghost" data-act="ob-back" ${s === 0 ? 'disabled' : ''}>${I.left}<span>Back</span></button>
        <div class="row">${S.onboarded ? '<button class="btn ghost" data-act="ob-cancel">Cancel</button>' : ''}<button class="btn ${last ? 'primary lg' : 'dark'}" data-act="${last ? 'ob-finish' : 'ob-next'}">${last ? 'Build my plan' : 'Continue'} ${I.arrow}</button></div></div>
    </div>`;
  }

  function obFinish() {
    const ob = ui.ob;
    const t = today();
    const from = ob.startTomorrow ? P.addDays(t, 1) : t;
    const keep = S.onboarded ? { log: S.log, tests: S.tests, pace: S.pace } : {};
    S = { ...fresh(), ...keep };
    S.onboarded = true;
    S.profile.name = ob.name.trim();
    S.settings = { ...defaultSettings(), ...ob.settings, overrides: ob.settings.overrides || {} };
    S.ch = P.buildChapterStates(ob.answers, from);
    S.startDate = from;
    if (S.log[t]) S.log[t] = { planned: 0, done: 0, tasks: {} };
    regenAll();
    ui.ob = null; ui.obStep = 0; ui.settingsDraft = null; ui.weekOffset = 0;
    location.hash = '#/week';
    save(); render();
    toast('Your plan is ready.');
  }

  // ------------------------------------------------------------ modals
  function openModal(html, wide) {
    ui.popDay = null;
    $modal.innerHTML = `<div class="modal-bg" data-act="modal-bg"><div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true">${html}</div></div>`;
    const f = $modal.querySelector('input,select,button.primary'); if (f) f.focus();
  }
  function closeModal() {
    const day = ui.popDay;
    ui.popDay = null;
    $modal.innerHTML = '';
    if (day) document.querySelector(`.day-col[data-date="${day}"]`)?.focus();
  }
  function openDay(date) {
    openModal(dayTargets(date, true));
    ui.popDay = date;
    $modal.querySelector('.modal').setAttribute('aria-label', 'Topics for ' + fmtDW(date));
    $modal.querySelector('.pop-close').focus({ preventScroll: true });
  }
  // Redraw in place after a tick, so the popup keeps its scroll position.
  function refreshDay() {
    const box = ui.popDay && $modal.querySelector('.modal');
    if (!box) return;
    const ids = document.activeElement && document.activeElement.dataset.ids;
    box.innerHTML = dayTargets(ui.popDay, true);
    const again = ids && [...box.querySelectorAll('[data-ids]')].find((b) => b.dataset.ids === ids);
    (again || box.querySelector('.pop-close')).focus({ preventScroll: true });
  }

  function openTestModal(id) {
    openModal(`<h2 style="margin-bottom:4px">How did the ${esc(nm(id))} test go?</h2><p class="small muted" style="margin-bottom:16px">Below 60% adds a weak-topic session and restarts its revision. 85% or more means it gets revised less often.</p>
      <input type="hidden" id="tm-ch" value="${id}"/>
      <div class="field"><label>Score (%)</label><div class="row"><input type="range" min="0" max="100" step="1" value="60" id="tm-score" data-in="tm"/><span class="slider-val num" id="tm-out">60%</span></div></div>
      <div class="row" style="justify-content:flex-end;margin-top:20px"><button class="btn ghost" data-act="close">Skip</button><button class="btn primary" data-act="save-test">Save score</button></div>`);
  }

  function openMockModal() {
    const done = J.CHAPTERS.filter((c) => S.ch[c.id].completedOn);
    openModal(`<h2 style="margin-bottom:4px">How did the mock go?</h2><p class="small muted" style="margin-bottom:16px">Enter your score per subject, then tick the chapters where you lost marks because of a concept gap. They get extra sessions.</p>
      <div class="grid" style="grid-template-columns:repeat(3,1fr);gap:12px">${P.SUBJ_ORDER.map((s) => `<div class="field"><label>${SUBJ[s].name} %</label><input class="input" type="number" min="0" max="100" id="mk-${s}" placeholder="0–100"/></div>`).join('')}</div>
      <div class="field" style="margin-top:16px"><label>Chapters with concept mistakes</label>
        <div style="max-height:220px;overflow:auto;border:1px solid var(--line);border-radius:10px;padding:8px">${done.length ? done.map((c) => `<label class="row small" style="padding:4px"><input type="checkbox" value="${c.id}" class="mk-weak"/> ${subjPill(c.subj)} ${esc(c.name)}</label>`).join('') : '<div class="small muted">No completed chapters yet.</div>'}</div></div>
      <div class="row" style="justify-content:flex-end;margin-top:20px"><button class="btn ghost" data-act="close">Skip</button><button class="btn primary" data-act="save-mock">Save</button></div>`, true);
  }

  let toastTimer;
  function toast(msg) {
    let el = document.querySelector('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.remove(), 4200);
  }

  // ------------------------------------------------------------ render & events
  const VIEWS = { week: viewWeek, progress: viewProgress, map: viewMap, settings: viewSettings };

  function render() {
    applyTheme();
    if (!S.onboarded || ui.ob) { $root.innerHTML = viewOnboarding(); return; }
    ensurePlan();
    const v = route();
    $root.innerHTML = shell(v, VIEWS[v]());
    refreshDay();
    save();
  }

  function setPath(obj, path, val) {
    const k = path.split('.');
    let o = obj; for (let i = 0; i < k.length - 1; i++) o = o[k[i]];
    o[k[k.length - 1]] = val;
  }

  document.addEventListener('input', (e) => {
    const el = e.target;
    const key = el.dataset && el.dataset.in;
    if (!key) return;
    const num = el.type === 'range' || el.type === 'number' || el.tagName === 'SELECT';
    const val = num ? Number(el.value) : el.value;
    if (key === 'tm') { document.getElementById('tm-out').textContent = val + '%'; return; }
    if (key.startsWith('ob.pct.')) ui.ob.answers[key.slice(7)].pct = val;
    else if (key === 'ob.name') ui.ob.name = val;
    else if (key.startsWith('ob.')) setPath(ui.ob.settings, key.slice(3), val);
    else if (key.startsWith('s.')) setPath(ui.settingsDraft, key.slice(2), val);
    const out = document.querySelector(`[data-out="${key}"]`);
    if (out) out.textContent = val + '%';
  });
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.id === 'imp' && el.files[0]) {
      const r = new FileReader();
      r.onload = () => { try { const d = JSON.parse(r.result); if (!(d.v === 1 || d.v === 2) || !d.ch) throw new Error('bad'); S = migrate(d); save(); render(); toast('Backup imported.'); } catch (err) { toast('That file is not a Backlog Killer backup.'); } };
      r.readAsText(el.files[0]);
    }
  });

  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]');
    if (!a) return;
    const act = a.dataset.act, id = a.dataset.id, v = a.dataset.v;
    switch (act) {
      case 'tick': setTasks(a.dataset.ids.split(','), a.dataset.done !== '1'); break;
      case 'pace': setPace(a.dataset.s, Number(a.dataset.f)); break;
      case 'openday': ui.paceFor = null; openDay(a.dataset.date); break;
      case 'dismiss-notice': S.notice = null; save(); render(); break;
      case 'replan': regenAll(); save(); render(); toast('Plan rebuilt from your current progress.'); break;
      case 'week': {
        const d = Number(a.dataset.d);
        ui.weekOffset = d === 0 ? 0 : ui.weekOffset + d;
        render(); break;
      }
      case 'mapsubj': ui.mapSubj = v; ui.mapSel = null; render(); break;
      case 'mapsel': e.stopPropagation(); ui.mapSel = ui.mapSel === id ? null : id; render(); break;
      case 'mapclear': if (e.target.closest('.node')) break; if (ui.mapSel) { ui.mapSel = null; render(); } break;
      case 'save-test': { const ch = document.getElementById('tm-ch').value, sc = Number(document.getElementById('tm-score').value); closeModal(); recordChapterScore(ch, sc); break; }
      case 'save-mock': {
        const scores = {}; let ok = true;
        P.SUBJ_ORDER.forEach((s) => { const val = document.getElementById('mk-' + s).value; if (val === '') ok = false; scores[s] = clamp(Number(val), 0, 100); });
        if (!ok) { toast('Enter a score for all three subjects.'); break; }
        const weak = [...document.querySelectorAll('.mk-weak:checked')].map((x) => x.value);
        weak.forEach((w) => { S.ch[w].weak = true; if (S.ch[w].sr) S.ch[w].sr.due = P.addDays(today(), 1); });
        S.tests.push({ type: 'mock', date: today(), scores, weak });
        closeModal(); regenFuture(); save(); render();
        toast(weak.length ? `${weak.length} chapter${weak.length > 1 ? 's' : ''} will get extra sessions.` : 'Mock saved.');
        break;
      }
      case 'close': closeModal(); break;
      case 'modal-bg': if (e.target === a) closeModal(); break;
      case 'ob-load': case 's-load': {
        const L = LOADS[Number(v)];
        const tgt = act === 'ob-load' ? ui.ob.settings : ui.settingsDraft;
        tgt.weekdayHours = L[0]; tgt.weekendHours = L[1];
        render(); break;
      }
      case 'save-settings': S.settings = { ...S.settings, ...ui.settingsDraft, overrides: S.settings.overrides }; ui.settingsDraft = null; regenAll(); save(); render(); toast('Saved. Your plan was rebuilt from today.'); break;
      case 'reset-draft': ui.settingsDraft = null; render(); break;
      case 'add-override': {
        const d = document.getElementById('ov-date').value, k = Number(document.getElementById('ov-kind').value);
        if (!d) { toast('Pick a date first.'); break; }
        S.settings.overrides = S.settings.overrides || {};
        S.settings.overrides[d] = k === 0 ? 0 : P.capacityFor({ ...S.settings, overrides: {} }, d) / 60 * k;
        regenAll(); save(); render(); toast(`${fmtDW(d)} saved. Its tasks moved to other days.`); break;
      }
      case 'del-override': delete S.settings.overrides[a.dataset.d]; regenAll(); save(); render(); break;
      case 'reset-pace': S.pace = { P: 1, C: 1, M: 1 }; regenAll(); save(); render(); toast('Reset.'); break;
      case 'theme': S.settings.theme = v; if (ui.settingsDraft) ui.settingsDraft.theme = v; save(); render(); break;
      case 'save-name': S.profile.name = document.getElementById('pf-name').value.trim(); save(); render(); toast('Saved.'); break;
      case 'export': {
        const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
        const u = URL.createObjectURL(blob); const l = document.createElement('a'); l.href = u; l.download = `backlog-killer-${today()}.json`; l.click(); URL.revokeObjectURL(u); break;
      }
      case 'redo-onboarding': ui.ob = null; obInit(); ui.obStep = 1; render(); window.scrollTo(0, 0); break;
      case 'reset-all':
        if (confirm('Erase your plan, progress and history from this browser? This cannot be undone.')) { localStorage.removeItem(KEY); S = fresh(); ui.ob = null; ui.obStep = 0; render(); }
        break;
      case 'ob-next': ui.obStep = Math.min(OB_STEPS.length - 1, ui.obStep + 1); render(); window.scrollTo(0, 0); break;
      case 'ob-back': ui.obStep = Math.max(0, ui.obStep - 1); render(); window.scrollTo(0, 0); break;
      case 'ob-cancel': ui.ob = null; ui.obStep = 0; render(); break;
      case 'ob-set': ui.ob.answers[id].status = v; render(); break;
      case 'ob-all': J.CHAPTERS.filter((c) => c.subj === a.dataset.s).forEach((c) => (ui.ob.answers[c.id].status = v)); render(); break;
      case 'ob-start': ui.ob.startTomorrow = v === '1'; render(); break;
      case 'ob-finish': obFinish(); break;
      default: break;
    }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
  window.addEventListener('hashchange', () => { if (route() === 'week') ui.weekOffset = 0; closeModal(); render(); window.scrollTo(0, 0); });
  let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (route() === 'map' && S.onboarded && !ui.ob) render(); }, 200); });
  // Roll over to a new day if the tab stays open past midnight.
  setInterval(() => { if (S.onboarded && S.plan && S.plan.generatedFor !== today()) { ui.weekOffset = 0; render(); } }, 60000);

  render();
})();
