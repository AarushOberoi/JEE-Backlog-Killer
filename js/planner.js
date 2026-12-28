/* =====================================================================
   JEE Backlog Killer — planning engine (pure functions, no DOM)
   Work is scheduled as tasks: each chapter is a list of subtopic tasks
   (concepts + practice problems) followed by PYQ sets. Time is used only
   internally, to keep each day within the student's availability; the UI
   never shows durations.
   ===================================================================== */
(function (root) {
  const J = root.JEE;
  const CLASS12_START = '2027-03-01';
  const INTERVALS = [1, 3, 7, 14, 30]; // spaced-repetition ladder (days)
  const FAST_FACTOR = 0.6; // fast-track = key concepts + fewer problems/PYQs
  const SUBJ_ORDER = ['P', 'C', 'M'];
  const LEARN_SHARE = 0.8; // concepts + practice problems; the rest is PYQs
  const MAX_PART = 60; // internal: biggest single task before a subtopic is split
  const MIN_PER_PROBLEM = 3, MIN_PER_PYQ = 4, PYQ_SET = 20;

  // ------------------------------------------------------------ dates
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (dt) => `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
  const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);
  const dow = (s) => parse(s).getDay();
  const todayStr = () => ymd(new Date());
  const r15 = (m) => Math.max(0, Math.round(m / 15) * 15);
  const f15 = (m) => Math.max(0, Math.floor(m / 15) * 15);
  const clone = (o) => JSON.parse(JSON.stringify(o));

  // ------------------------------------------------------------ analysis
  const CH = {}; J.CHAPTERS.forEach((c) => (CH[c.id] = c));
  const C12 = {}; J.CLASS12.forEach((c) => (C12[c.id] = c));

  const PRI_LABEL = {
    1: 'High-weightage + Class 12 prerequisite',
    2: 'Essential Class 12 prerequisite',
    3: 'High weightage',
    4: 'Medium / low weightage',
  };

  (function analyze() {
    J.CHAPTERS.forEach((c) => {
      c.tier = c.tierOverride || c.w.tier;
      c.coreW = +c.c12.filter((x) => x.core).reduce((s, x) => s + C12[x.id].avg, 0).toFixed(1);
      c.suppW = +c.c12.filter((x) => !x.core).reduce((s, x) => s + C12[x.id].avg, 0).toFixed(1);
      c.impact = +(c.coreW + 0.5 * c.suppW).toFixed(1);
      c.essential = c.coreW >= 5;
      c.high = c.tier === 'High';
      c.basePri = c.high && c.essential ? 1 : c.essential ? 2 : c.high ? 3 : 4;
      c.unlocks = J.CHAPTERS.filter((o) => o.pre.includes(c.id)).map((o) => o.id);
    });
    const memo = {};
    const best = (id) => {
      if (memo[id]) return memo[id];
      const c = CH[id];
      let res = { pri: c.basePri, by: null };
      c.unlocks.forEach((u) => { const b = best(u); if (b.pri < res.pri) res = { pri: b.pri, by: b.by || u }; });
      return (memo[id] = res);
    };
    J.CHAPTERS.forEach((c) => { const b = best(c.id); c.pri = b.pri; c.pulledBy = b.pri < c.basePri ? b.by : null; });
  })();

  function cmpChapters(a, b) {
    const A = CH[a], B = CH[b];
    return A.pri - B.pri || B.w.avg - A.w.avg || B.impact - A.impact || A.hours - B.hours;
  }

  function orderIds(ids) {
    const rem = new Set(ids), out = [];
    while (rem.size) {
      const avail = [...rem].filter((id) => CH[id].pre.every((p) => !rem.has(p)));
      const pool = avail.length ? avail : [...rem];
      pool.sort(cmpChapters);
      out.push(pool[0]);
      rem.delete(pool[0]);
    }
    return out;
  }

  function priorityReasons(c) {
    const r = [];
    r.push(c.tierOverride
      ? `${c.tier} weightage for the Class 11 part (unit average ${c.w.avg}%)`
      : `${c.tier} weightage: ${c.w.avg}% of ${J.SUBJECTS[c.subj].name} questions (2024–26), asked in ${c.w.shifts}/35 shifts`);
    const core = c.c12.filter((x) => x.core).map((x) => C12[x.id].name);
    if (core.length) r.push(`Core prerequisite for ${core.join(', ')}`);
    else if (c.c12.length) r.push(`Supports ${c.c12.map((x) => C12[x.id].name).join(', ')}`);
    else r.push('No Class 12 chapter depends on it directly');
    if (c.pulledBy) r.push(`Comes early because ${CH[c.pulledBy].name} needs it first`);
    return r;
  }

  // ------------------------------------------------------------ chapter tasks
  // A subtopic becomes 1 task (concepts + problems) or, when large, a few concept
  // tasks followed by practice-problem sets. PYQs come last, in sets.
  const ITEMS = {};
  const r5 = (n) => Math.max(5, Math.round(n / 5) * 5);
  function items(id) {
    if (ITEMS[id]) return ITEMS[id];
    const c = CH[id];
    const tot = c.hours * 60;
    const learnTot = tot * LEARN_SHARE, pyqTot = tot - learnTot;
    const W = c.topicList.reduce((s, t) => s + t[1], 0);
    const out = [];
    c.topicList.forEach(([name, w], i) => {
      const base = (learnTot * w) / W;
      const n = Math.max(1, Math.ceil(base / MAX_PART));
      const nc = n === 1 ? 1 : Math.ceil(n / 2), np = n - nc;
      const problems = r5((base * 0.5) / MIN_PER_PROBLEM);
      for (let j = 0; j < n; j++) {
        const practice = n > 1 && j >= nc;
        out.push({ key: `t${i}.${j}`, kind: 'topic', topic: name, part: j, parts: n, nc, np,
          problems: n === 1 ? problems : practice ? r5(problems / np) : 0, base: base / n });
      }
    });
    const nPyq = Math.max(10, Math.round(pyqTot / MIN_PER_PYQ / 5) * 5);
    const sets = Math.max(1, Math.round(nPyq / PYQ_SET));
    const per = Math.round(nPyq / sets / 5) * 5 || 5;
    for (let k = 0; k < sets; k++) out.push({ key: `q${k}`, kind: 'pyq', count: k < sets - 1 ? per : Math.max(5, nPyq - per * (sets - 1)), set: k, sets, base: pyqTot / sets });
    return (ITEMS[id] = out);
  }
  const itemByKey = (id, key) => items(id).find((x) => x.key === key);
  const itemBase = (it, fast) => it.base * (fast ? FAST_FACTOR : 1);
  const fastN = (n, fast) => (fast ? r5(n * FAST_FACTOR) : n);

  // What the student sees for one or more parts of the same subtopic (or a PYQ set).
  function itemLabel(id, keys, fast) {
    keys = [].concat(keys);
    const its = keys.map((k) => itemByKey(id, k)).filter(Boolean).sort((a, b) => a.part - b.part);
    const it = its[0];
    if (!it) return { name: String(keys[0]), detail: '' };
    if (it.kind === 'pyq') {
      const n = its.reduce((s, x) => s + fastN(x.count, fast), 0);
      return { name: `Practice ${n} PYQs`, detail: it.sets > 1 && its.length < it.sets ? `JEE Main questions from this chapter · set ${its.map((x) => x.set + 1).join(' & ')} of ${it.sets}` : 'JEE Main questions from this chapter' };
    }
    const concepts = fast ? 'Key concepts & examples' : 'Concepts & solved examples';
    if (it.parts === 1) return { name: it.topic, detail: `${concepts} + ${fastN(it.problems, fast)} practice problems` };
    const cp = its.filter((x) => x.part < x.nc), pp = its.filter((x) => x.part >= x.nc);
    const bits = [];
    if (cp.length) {
      const a = cp[0].part + 1, b = cp[cp.length - 1].part + 1;
      bits.push(cp.length === it.nc ? concepts : `${concepts} (${a === b ? 'part ' + a : 'parts ' + a + '–' + b} of ${it.nc})`);
    }
    if (pp.length) {
      const n = pp.reduce((s, x) => s + fastN(x.problems, fast), 0);
      bits.push(cp.length ? `${n} practice problems` : `Solve ${n} practice problems`);
    }
    return { name: it.topic, detail: bits.join(' + ') };
  }

  function totalBase(id, fast) { return items(id).reduce((s, it) => s + itemBase(it, fast), 0); }
  function remainingBase(cs, id, fast) { return items(id).reduce((s, it) => s + (cs.doneItems[it.key] ? 0 : itemBase(it, fast)), 0); }
  function doneFraction(cs, id) {
    const d = items(id).reduce((s, it) => s + (cs.doneItems[it.key] ? it.base : 0), 0);
    return Math.min(1, d / totalBase(id, false));
  }
  function isComplete(cs, id) { return items(id).every((it) => cs.doneItems[it.key]); }
  function countItems(cs, id) { const all = items(id); return { done: all.filter((it) => cs.doneItems[it.key]).length, total: all.length }; }

  function fillToFraction(cs, id, frac) {
    cs.doneItems = {};
    const target = totalBase(id, false) * frac;
    let acc = 0;
    for (const it of items(id)) { if (acc + it.base / 2 > target) break; cs.doneItems[it.key] = true; acc += it.base; }
  }

  function initChapterState(status) {
    return { status, doneItems: {}, completedOn: null, sr: null, testPending: false, testScore: null, weak: false };
  }

  function buildChapterStates(answers, startDate) {
    const ch = {}, pre = [];
    J.CHAPTERS.forEach((c) => {
      const a = answers[c.id] || { status: 'none' };
      const cs = initChapterState(a.status);
      if (a.status === 'done') {
        items(c.id).forEach((it) => (cs.doneItems[it.key] = true));
        cs.completedOn = 'before';
        cs.testPending = true;
        pre.push(c.id);
      } else if (a.status === 'partial') fillToFraction(cs, c.id, (a.pct || 50) / 100);
      ch[c.id] = cs;
    });
    pre.sort(cmpChapters).forEach((id, i) => {
      ch[id].sr = { stage: 1, due: addDays(startDate, 1 + Math.floor((i * 13) / Math.max(1, pre.length))) };
    });
    return ch;
  }

  // ------------------------------------------------------------ capacity (internal)
  function capacityFor(settings, date) {
    if (settings.overrides && settings.overrides[date] != null) return Math.round(settings.overrides[date] * 60);
    const wd = dow(date);
    return Math.round(((wd === 0 || wd === 6) ? settings.weekendHours : settings.weekdayHours) * 60);
  }
  function revisionMinutes(id, stage, weak) {
    const base = Math.min(45, Math.max(20, r15(CH[id].hours * 60 * 0.05) || 20));
    const m = stage <= 1 ? base : Math.max(15, r15(base * 0.75));
    return weak ? r15(m * 1.25) : m;
  }

  // ------------------------------------------------------------ task application
  function applyTask(st, task, date) {
    const cs = task.ch ? st.ch[task.ch] : null;
    switch (task.type) {
      case 'learn':
        cs.doneItems[task.item] = true;
        if (!cs.completedOn && isComplete(cs, task.ch)) {
          cs.completedOn = date;
          cs.sr = { stage: 0, due: addDays(date, INTERVALS[0]) };
          cs.testPending = true;
        }
        break;
      case 'revision':
        if (!cs.sr) cs.sr = { stage: 0, due: date };
        cs.sr.stage += 1;
        cs.sr.due = addDays(date, INTERVALS[Math.min(cs.sr.stage, INTERVALS.length - 1)]);
        cs.lastRevised = date;
        break;
      case 'ctest': cs.testPending = false; break;
      case 'weak': cs.weak = false; break;
      default: break;
    }
  }

  // ------------------------------------------------------------ simulation
  function simulate(state, opts) {
    const settings = state.settings;
    const st = { ch: clone(state.ch) };
    const pace = state.pace || { P: 1, C: 1, M: 1 };
    const fast = opts.fast || new Set();
    const deferred = opts.deferred || new Set();
    const from = opts.from;
    const last = addDays(CLASS12_START, -1);
    const nDays = diffDays(from, CLASS12_START);
    const finalStart = nDays >= 21 ? addDays(CLASS12_START, -3) : null;

    const backlog = J.CHAPTERS.map((c) => c.id).filter((id) => !deferred.has(id) && !isComplete(st.ch[id], id));
    const queues = { P: [], C: [], M: [] };
    orderIds(backlog).forEach((id) => queues[CH[id].subj].push(id));
    const credit = { P: 0, C: 0, M: 0 };
    const finish = {};
    const days = [];
    let learningEnd = null;

    const remDisp = (s) => queues[s].reduce((sum, id) => sum + remainingBase(st.ch[id], id, fast.has(id)) * pace[s], 0);
    const completedIds = () => J.CHAPTERS.map((c) => c.id).filter((id) => st.ch[id].completedOn);

    for (let date = from; diffDays(date, last) >= 0; date = addDays(date, 1)) {
      const cap = capacityFor(settings, date);
      const wd = dow(date);
      const tasks = [];
      let left = cap;
      const isFinal = finalStart && diffDays(finalStart, date) >= 0;
      const isMock = wd === Number(settings.mockDay) && !isFinal;
      const isCTest = wd === Number(settings.testDay) && !isFinal;
      const add = (t) => { tasks.push(t); left -= t.minutes; return t; };

      const consume = (s, alloc, d) => {
        let leftM = alloc, used = 0;
        while (queues[s].length) {
          const id = queues[s][0];
          const f = fast.has(id);
          const cs = st.ch[id];
          const it = items(id).find((x) => !cs.doneItems[x.key]);
          if (!it) { queues[s].shift(); continue; }
          const disp = itemBase(it, f) * pace[s];
          if (leftM < disp * (used ? 0.7 : 0.5)) break;
          tasks.push({ type: 'learn', subj: s, ch: id, item: it.key, minutes: Math.round(disp), fast: f });
          applyTask(st, { type: 'learn', ch: id, item: it.key }, d);
          leftM -= disp; used += disp;
          if (cs.completedOn === d) { finish[id] = d; queues[s].shift(); learningEnd = d; }
        }
        return used;
      };

      const doLearning = (limit) => {
        let L = Math.min(left, limit == null ? left : limit);
        const active = SUBJ_ORDER.filter((s) => queues[s].length);
        if (L < 15 || !active.length) return 0;
        const rem = {}; let tot = 0;
        active.forEach((s) => { rem[s] = remDisp(s); tot += rem[s]; });
        SUBJ_ORDER.forEach((s) => { if (!queues[s].length) credit[s] = 0; });
        active.forEach((s) => (credit[s] += (L * rem[s]) / tot));
        const MIN = L >= 150 ? 45 : 30;
        let used = 0;
        const run = (s, alloc) => { const u = consume(s, alloc, date); credit[s] -= u; L -= u; used += u; };
        for (const s of [...active].sort((a, b) => credit[b] - credit[a])) {
          if (L < 15) break;
          const alloc = Math.min(L, f15(credit[s]));
          if (alloc < MIN) continue;
          run(s, alloc);
        }
        for (const s of [...active].sort((a, b) => credit[b] - credit[a])) {
          if (L < 15) break;
          if (queues[s].length) run(s, L);
        }
        left -= used;
        return used;
      };

      // 1. Tests
      if (isMock && completedIds().length >= 2 && cap >= 90) {
        const mockLen = cap >= 300 ? 180 : Math.max(60, Math.min(180, r15(cap * 0.4)));
        add({ type: 'mock', minutes: mockLen, chapters: completedIds().length, full: mockLen >= 180 });
        add({ type: 'analysis', minutes: Math.max(30, r15(mockLen / 3)), of: 'mock' });
        const weak = J.CHAPTERS.filter((c) => st.ch[c.id].weak).slice(0, 2);
        if (weak.length) weak.forEach((c) => { add({ type: 'weak', subj: c.subj, ch: c.id, minutes: 45 }); applyTask(st, { type: 'weak', ch: c.id }, date); });
        else if (left >= 30) add({ type: 'errorlog', minutes: 20 });
      }
      if (isCTest) {
        const pending = J.CHAPTERS.map((c) => c.id)
          .filter((id) => st.ch[id].testPending && st.ch[id].completedOn && st.ch[id].completedOn !== date)
          .sort((a, b) => {
            const A = st.ch[a].completedOn, B = st.ch[b].completedOn;
            if (A === 'before' && B !== 'before') return 1;
            if (B === 'before' && A !== 'before') return -1;
            return cmpChapters(a, b);
          });
        let budget = Math.floor(cap * 0.5), n = 0;
        for (const id of pending) {
          if (n >= 3 || budget < 45) break;
          add({ type: 'ctest', subj: CH[id].subj, ch: id, minutes: 45, diagnostic: st.ch[id].completedOn === 'before' });
          applyTask(st, { type: 'ctest', ch: id }, date);
          budget -= 45; n++;
        }
        if (n) add({ type: 'analysis', minutes: 15 + 10 * n, of: 'ctest' });
      }

      // 2. Final stretch learning when the plan is tight
      if (isFinal && opts.useBuffer) doLearning();

      // 3. Spaced revision
      const revCap = Math.max(20, Math.floor(cap * (isMock ? 0.15 : isFinal ? 0.5 : 0.3)));
      let revUsed = 0;
      J.CHAPTERS.map((c) => c.id)
        .filter((id) => st.ch[id].sr && diffDays(st.ch[id].sr.due, date) >= 0)
        .sort((a, b) => diffDays(st.ch[b].sr.due, st.ch[a].sr.due) || cmpChapters(a, b))
        .forEach((id) => {
          const cs = st.ch[id];
          const m = revisionMinutes(id, cs.sr.stage, cs.weak);
          if (revUsed + m > revCap || m > left) return;
          add({ type: 'revision', subj: CH[id].subj, ch: id, minutes: m, stage: cs.sr.stage, overdue: diffDays(cs.sr.due, date) });
          applyTask(st, { type: 'revision', ch: id }, date);
          revUsed += m;
        });

      // 4. New chapter work (the weekly buffer on mock day stays protected)
      if (!isFinal) {
        if (isMock) doLearning(left - Math.min(left, opts.useBuffer ? 45 : 90));
        else doLearning();
      }

      // 5. Final stretch & buffers
      if (isFinal && left >= 30) {
        const idx = diffDays(finalStart, date);
        if (idx === 1 && left >= 120 && completedIds().length >= 2) {
          const ml = Math.min(180, r15(left * 0.6));
          add({ type: 'mock', minutes: ml, chapters: completedIds().length, final: true, full: ml >= 180 });
          if (left >= 30) add({ type: 'analysis', minutes: Math.min(left, Math.max(30, r15(ml / 3))), of: 'mock' });
        }
        if (idx === 2 && left >= 45) add({ type: 'preview', minutes: Math.min(60, f15(left / 2)) });
        if (left >= 90) { const per = f15(left / 3); SUBJ_ORDER.forEach((s) => add({ type: 'grand', subj: s, minutes: per })); }
        else if (left >= 30) add({ type: 'grand', subj: null, minutes: f15(left) });
      }
      if (left >= 15 && (isMock || isFinal)) add({ type: 'buffer', minutes: f15(left), mock: isMock });

      days.push({ date, cap, kind: isFinal ? 'final' : isMock ? 'mock' : isCTest ? 'test' : 'study', tasks });
    }

    const unfinished = SUBJ_ORDER.flatMap((s) => queues[s]);
    return { days, finish, unfinished, learningEnd, nDays };
  }

  // ------------------------------------------------------------ plan builder
  // Ladder: normal → use buffers → fast-track P4 → defer least valuable chapters.
  function buildPlan(state, from) {
    const backlogIds = J.CHAPTERS.map((c) => c.id).filter((id) => !isComplete(state.ch[id], id));
    const base = { from };
    let res = simulate(state, base);
    let status = 'ok', fast = new Set(), deferred = new Set(), useBuffer = false;
    if (res.unfinished.length) { useBuffer = true; res = simulate(state, { ...base, useBuffer }); status = 'tight'; }
    if (res.unfinished.length) {
      fast = new Set(backlogIds.filter((id) => CH[id].pri === 4));
      res = simulate(state, { ...base, useBuffer, fast });
      status = 'fasttrack';
    }
    if (res.unfinished.length) {
      status = 'deferred';
      for (let guard = 0; guard < 60 && res.unfinished.length; guard++) {
        const active = backlogIds.filter((id) => !deferred.has(id));
        const neededBy = (id) => active.some((o) => o !== id && dependsOn(o, id));
        const cand = active.filter((id) => !neededBy(id)).sort(cmpChapters).pop();
        if (!cand) break;
        deferred.add(cand);
        res = simulate(state, { ...base, useBuffer, fast, deferred });
      }
    }
    return { generatedFor: from, status, fast: [...fast], deferred: [...deferred], finish: res.finish, learningEnd: res.learningEnd, days: res.days };
  }

  function dependsOn(a, b, seen = new Set()) {
    if (seen.has(a)) return false; seen.add(a);
    return CH[a].pre.some((p) => p === b || dependsOn(p, b, seen));
  }

  // ------------------------------------------------------------ ordering & ids
  const RANK = { mock: 0, ctest: 1, analysis: 2, weak: 3, errorlog: 4, revision: 5, learn: 6, grand: 7, preview: 8, buffer: 9 };
  function orderTasks(day) {
    day.tasks.sort((a, b) => (RANK[a.type] - RANK[b.type]) || (a.type === 'learn' && b.type === 'learn' ? SUBJ_ORDER.indexOf(a.subj) - SUBJ_ORDER.indexOf(b.subj) : 0));
  }
  function assignIds(day) {
    const seen = {};
    day.tasks.forEach((t) => {
      let id = `${day.date}|${t.type}|${t.ch || t.subj || t.of || ''}|${t.item || ''}`;
      seen[id] = (seen[id] || 0) + 1;
      if (seen[id] > 1) id += `#${seen[id]}`;
      t.id = id;
      t.date = day.date;
    });
  }
  function finalizeDays(days) { days.forEach((d) => { orderTasks(d); assignIds(d); }); return days; }

  // ------------------------------------------------------------ metrics
  function metrics(state, today) {
    const subj = {};
    let tot = 0, done = 0;
    SUBJ_ORDER.forEach((s) => (subj[s] = { tot: 0, done: 0, chapters: 0, completed: 0 }));
    J.CHAPTERS.forEach((c) => {
      const t = totalBase(c.id, false);
      const fr = doneFraction(state.ch[c.id], c.id);
      subj[c.subj].tot += t; subj[c.subj].done += t * fr;
      subj[c.subj].chapters += 1; if (state.ch[c.id].completedOn) subj[c.subj].completed += 1;
      tot += t; done += t * fr;
    });
    SUBJ_ORDER.forEach((s) => { subj[s].completion = subj[s].done / subj[s].tot; subj[s].backlog = 1 - subj[s].completion; });
    let wSum = 0, mSum = 0;
    J.CHAPTERS.forEach((c) => {
      const cs = state.ch[c.id];
      const comp = doneFraction(cs, c.id);
      const quality = cs.testScore != null ? 0.4 + 0.6 * (cs.testScore / 100) : comp >= 1 ? 0.8 : 0.7;
      const overdue = cs.sr ? diffDays(cs.sr.due, today) : 0;
      const mastery = comp * quality * (overdue > 7 ? 0.85 : 1) * (cs.weak ? 0.85 : 1);
      const wgt = c.w.avg + c.impact || 1;
      wSum += wgt; mSum += wgt * mastery;
    });
    return { subj, overall: done / tot, readiness: Math.round((100 * mSum) / wSum), daysLeft: diffDays(today, CLASS12_START) };
  }

  function streak(log, today) {
    const ok = (d) => { const e = log[d]; if (!e) return null; if (!e.planned) return 'rest'; return e.done >= 0.5 * e.planned; };
    let n = ok(today) === true ? 1 : 0;
    for (let d = addDays(today, -1), i = 0; i < 400; d = addDays(d, -1), i++) {
      const v = ok(d);
      if (v === null || v === false) break;
      if (v === true) n++;
    }
    return n;
  }

  const api = {
    CLASS12_START, INTERVALS, PRI_LABEL, FAST_FACTOR, CH, C12, SUBJ_ORDER,
    ymd, parse, addDays, diffDays, dow, todayStr, clone,
    orderIds, cmpChapters, priorityReasons, dependsOn,
    items, itemLabel, totalBase, remainingBase, doneFraction, isComplete, countItems, fillToFraction,
    buildChapterStates, initChapterState, capacityFor, applyTask, simulate, buildPlan, finalizeDays, orderTasks, metrics, streak,
  };
  root.Planner = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
