/* Core: utilities, storage, data model, legacy (6.2) migration, import/export, statistics. No DOM rendering here. */
(function () {
  const U = ES.U = {};
  U.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  U.uid = p => (p || 'e') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  U.hash = s => { let h = 0x811c9dc5; for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
  U.clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  U.isScore = v => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 10;
  U.score = v => (v === '' || v == null || isNaN(+v)) ? null : (U.isScore(+v) ? +v : null);
  /* local calendar helpers: all period boundaries use the device's local midnight */
  U.dayStart = ms => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); };
  U.dayKey = ms => { const d = new Date(ms); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  U.parseDay = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); if (!m) return null; return new Date(+m[1], +m[2] - 1, +m[3]).getTime(); };
  U.addDays = (ms, n) => { const d = new Date(ms); d.setDate(d.getDate() + n); return d.getTime(); };
  U.weekStart = ms => { const d = new Date(U.dayStart(ms)); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return d.getTime(); }; /* Monday */
  U.seeded = (arr, seed) => { const a = arr.map((v, i) => [v, i]); let h = parseInt(U.hash(seed), 16) || 1; for (let i = a.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- storage: every key is namespaced so other local HTML apps sharing file:// storage can't collide ---------- */
  const PFX = 'es7:';
  const S = ES.Storage = {
    PFX,
    get(key, def) { try { const v = localStorage.getItem(PFX + key); return v == null ? def : JSON.parse(v); } catch (e) { return def; } },
    /* returns {ok, err}; verifies the write by reading it back so the UI never says "saved" when it wasn't */
    set(key, val) {
      let s; try { s = JSON.stringify(val); } catch (e) { return { ok: false, err: e }; }
      try { localStorage.setItem(PFX + key, s); if (localStorage.getItem(PFX + key) !== s) throw new Error('verify-failed'); return { ok: true }; }
      catch (e) { return { ok: false, err: e }; }
    },
    remove(key) { try { localStorage.removeItem(PFX + key); } catch (e) { } },
    legacyGet(key) { try { const v = localStorage.getItem(key); return v == null ? undefined : JSON.parse(v); } catch (e) { return null; } },
    legacyRaw(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  };

  /* ---------- data ---------- */
  const DEFAULT_SETTINGS = {
    lang: null, theme: 'system', textScale: 1, tapSec: 6, tapMode: 'timed', /* timed | quick | manual */
    weeklyGoal: 5, showGoal: true, showStreak: true, voice: false, reducedMotion: 'system',
    textView: false, lessonSize: 17,
    ai: { provider: 'anthropic', model: 'claude-haiku-5-5', version: '2026-10-21', maxTokens: 700, keyMode: 'session' }
  };
  const D = ES.Data = {
    events: [], settings: null, learn: {}, plan: {}, meta: {}, trash: [], dirty: new Set(), lastError: null,
    load() {
      this.events = S.get('events', []);
      if (!Array.isArray(this.events)) this.events = [];
      const st = S.get('settings', {});
      this.settings = Object.assign({}, DEFAULT_SETTINGS, st || {});
      this.settings.ai = Object.assign({}, DEFAULT_SETTINGS.ai, (st && st.ai) || {});
      this.learn = S.get('learn', {}) || {};
      this.plan = S.get('plan', {}) || {};
      this.meta = S.get('meta', {}) || {};
      this.trash = S.get('trash', []) || [];
    },
    /* persist one area; on failure keep in memory, flag it and report so the UI can offer retry + backup */
    persist(area) {
      const map = { events: this.events, settings: this.settings, learn: this.learn, plan: this.plan, meta: this.meta, trash: this.trash };
      const r = S.set(area, map[area]);
      if (r.ok) { this.dirty.delete(area); if (!this.dirty.size) this.lastError = null; }
      else { this.dirty.add(area); this.lastError = r.err; }
      if (ES.UI && ES.UI.onPersist) ES.UI.onPersist(r, area);
      return r.ok;
    },
    retry() { let ok = true; for (const a of Array.from(this.dirty)) ok = this.persist(a) && ok; return ok; },
    get(id) { return this.events.find(e => e.id === id) || null; },
    upsert(ev) {
      ev.updatedAt = Date.now();
      const i = this.events.findIndex(e => e.id === ev.id);
      if (i >= 0) this.events[i] = ev; else this.events.push(ev);
      this.events.sort((a, b) => b.createdAt - a.createdAt);
      return this.persist('events');
    },
    remove(id) {
      const i = this.events.findIndex(e => e.id === id); if (i < 0) return false;
      const [ev] = this.events.splice(i, 1);
      this.trash.unshift({ at: Date.now(), ev }); this.trash = this.trash.slice(0, 50);
      const ok = this.persist('events'); this.persist('trash'); return ok;
    },
    undoRemove(id) {
      const i = this.trash.findIndex(t => t.ev.id === id); if (i < 0) return false;
      const [t] = this.trash.splice(i, 1); this.events.push(t.ev); this.events.sort((a, b) => b.createdAt - a.createdAt);
      const ok = this.persist('events'); this.persist('trash'); return ok;
    },
    setSetting(k, v) { this.settings[k] = v; return this.persist('settings'); }
  };

  /* event factory (schema 7) */
  ES.newEvent = (kind, extra) => Object.assign({
    id: U.uid('ev'), schema: ES.SCHEMA, kind, createdAt: Date.now(), updatedAt: Date.now(), status: 'done',
    topic: '', body: null, want: null, way: null, intent: null,
    start: null, practice: null, outcomeScore: null,
    rounds: [], outcome: { status: null, expected: '', actual: '', at: null },
    awaiting: false, note: '', legacy: null
  }, extra || {});

  /* ---------- 6.2 legacy migration ---------- */
  const M62 = { EFT: 'eft', Sedona: 'sedona', Prep: 'prep' };
  const wantFrom62 = w => { if (!w) return null; const k = String(w).toLowerCase(); for (const x of ES.WANTS) if (x.tr[0].toLowerCase() === k || x.en[0].toLowerCase() === k) return x.id; return null; };
  const bodyFrom62 = w => { if (!w) return null; const k = String(w).toLowerCase(); for (const b of ES.BODY_AREAS) if (b.tr[0].toLowerCase() === k || b.en[0].toLowerCase() === k || (k.startsWith(b.tr[0].toLowerCase().slice(0, 4)))) return b.id; return null; };
  const wayFrom62 = w => { if (!w) return null; const k = String(w).toLowerCase(); if (/bırak|let go/.test(k)) return 'letgo'; if (/karşıla|welcome/.test(k)) return 'welcome'; if (/dal|dive/.test(k)) return 'dive'; return null; };
  ES.Legacy = {
    idFor(r) { return 'v62-' + r.t + '-' + U.hash((r.m || '') + '|' + (r.k || '')); },
    /* convert one 6.2 record; never invents values: missing scores stay null, unticked "approached" stays unspecified */
    convert(r) {
      if (!r || typeof r !== 'object' || !M62[r.m] || typeof r.t !== 'number' || !isFinite(r.t)) return null;
      const kind = M62[r.m];
      const ev = ES.newEvent(kind, {
        id: this.idFor(r), createdAt: r.t, updatedAt: r.t, topic: String(r.k || '').slice(0, 500),
        start: U.isScore(r.pre) ? r.pre : null, practice: U.isScore(r.post) ? r.post : null,
        note: typeof r.n === 'string' ? r.n : '',
        legacy: { src: '6.2', raw: r }
      });
      if (kind === 'eft') ev.body = bodyFrom62(r.w); else ev.want = wantFrom62(r.w);
      if (kind === 'sedona') ev.way = wayFrom62(r.way);
      if (kind === 'prep') ev.intent = null;
      ev.outcome.status = r.ap === true ? 'talked' : 'unspecified';
      ev.rounds = [{ type: kind === 'prep' ? 'prep' : kind, at: r.t, pre: ev.start, post: ev.practice, legacy: true }];
      return ev;
    },
    /* look for 6.2 data in the shared, un-namespaced keys; validate shape so another app's "yr" isn't imported blindly */
    detect(src) {
      /* src: an "old data" export file made by eski-veriyi-aktar.html; otherwise read the old keys directly */
      const get = k => src ? src[k] : S.legacyGet(k);
      const yr = get('yr');
      const out = { found: false, records: [], invalid: 0, settings: null, read: [], hasKey: false, lang: null, mode: null };
      if (Array.isArray(yr)) for (const r of yr) { const ev = this.convert(r); if (ev) out.records.push(ev); else out.invalid++; }
      const set = get('set'); if (set && typeof set === 'object' && ('tap' in set || 'goal' in set)) out.settings = set;
      const rd = get('read'); if (Array.isArray(rd)) out.read = rd.filter(t => ES.LEGACY_LESSON_TITLES[t]);
      const lg = get('lang'); if (lg === 'tr' || lg === 'en') out.lang = lg;
      const md = get('mode'); if (md === 'dark' || md === 'light') out.mode = md;
      out.hasKey = src ? false : !!S.legacyRaw('key');
      out.found = out.records.length > 0 || !!out.settings || out.read.length > 0;
      return out;
    },
    /* idempotent: re-running adds nothing new; the old keys are left untouched */
    apply(det) {
      const have = new Set(D.events.map(e => e.id)); const added = [];
      for (const ev of det.records) if (!have.has(ev.id)) { D.events.push(ev); added.push(ev.id); }
      D.events.sort((a, b) => b.createdAt - a.createdAt);
      if (det.settings) {
        if (U.isScore(det.settings.goal) || (typeof det.settings.goal === 'number' && det.settings.goal >= 1 && det.settings.goal <= 14)) D.settings.weeklyGoal = det.settings.goal;
        if (typeof det.settings.tap === 'number' && det.settings.tap >= 3 && det.settings.tap <= 12) D.settings.tapSec = det.settings.tap;
      }
      if (!D.settings.lang && det.lang) D.settings.lang = det.lang;
      if (det.mode && !D.meta.themeFromLegacy) { D.settings.theme = det.mode; D.meta.themeFromLegacy = true; }
      for (const title of det.read) { const id = ES.LEGACY_LESSON_TITLES[title]; const L = D.learn[id] || (D.learn[id] = {}); if (!L.state) L.state = 'opened62'; }
      D.meta.migrated62 = { at: Date.now(), added, total: det.records.length };
      const ok = D.persist('events') && D.persist('settings') && D.persist('learn') && D.persist('meta');
      return { ok, added: added.length, skipped: det.records.length - added.length };
    },
    undo() {
      const m = D.meta.migrated62; if (!m) return false;
      const ids = new Set(m.added); D.events = D.events.filter(e => !ids.has(e.id));
      D.meta.migrated62 = null; D.meta.migrationDismissed = false;
      return D.persist('events') && D.persist('meta');
    }
  };

  /* ---------- statistics ---------- */
  ES.Stats = {
    /* filter: {period:'7d'|'30d'|'all'|'custom', from:'YYYY-MM-DD', to:'YYYY-MM-DD', kind:'all'|kind, q:''} */
    filter(events, f, now) {
      now = now || Date.now();
      let from = -Infinity, to = Infinity;
      if (f.period === '7d') from = now - 7 * 864e5;           /* rolling 7 × 24 h — not "this week" */
      else if (f.period === '30d') from = now - 30 * 864e5;
      else if (f.period === 'custom') { const a = U.parseDay(f.from), b = U.parseDay(f.to); if (a != null) from = a; if (b != null) to = U.addDays(b, 1) - 1; }
      const q = (f.q || '').trim().toLocaleLowerCase();
      return events.filter(e => e.createdAt >= from && e.createdAt <= to && (!f.kind || f.kind === 'all' || e.kind === f.kind) && (!q || (e.topic || '').toLocaleLowerCase().includes(q)));
    },
    summary(events) {
      const pairs = events.filter(e => U.isScore(e.start) && U.isScore(e.practice));
      const sum = pairs.reduce((s, e) => s + (e.start - e.practice), 0);
      const avg = pairs.length ? sum / pairs.length : null; /* positive = decrease */
      const oc = { talked: 0, not_talked: 0, not_suitable: 0, unspecified: 0, none: 0 };
      for (const e of events) { const s = e.outcome && e.outcome.status; if (s && oc[s] != null) oc[s]++; else oc.none++; }
      return { count: events.length, pairs: pairs.length, avg, outcomes: oc };
    },
    thisWeek(events, now) { const ws = U.weekStart(now || Date.now()); return events.filter(e => e.createdAt >= ws).length; },
    streak(events, now) {
      const days = new Set(events.map(e => U.dayKey(e.createdAt))); let n = 0; let d = U.dayStart(now || Date.now());
      if (!days.has(U.dayKey(d))) d = U.addDays(d, -1);
      while (days.has(U.dayKey(d))) { n++; d = U.addDays(d, -1); }
      return n;
    }
  };

  /* ---------- CSV ---------- */
  const csvCell = v => {
    let s = v == null ? '' : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; /* neutralise spreadsheet formulas */
    return '"' + s.replace(/"/g, '""') + '"';
  };
  ES.CSV = {
    cols: ['id', 'date_local', 'kind', 'topic', 'body_or_want', 'way', 'intent', 'score_start', 'score_after_practice', 'score_after_event', 'outcome', 'expected', 'actual', 'rounds', 'note'],
    build(events, withNotes) {
      const rows = [this.cols.filter(c => withNotes || c !== 'note')];
      for (const e of events) {
        const d = new Date(e.createdAt);
        const local = U.dayKey(e.createdAt) + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
        const r = [e.id, local, e.kind, e.topic, e.kind === 'eft' ? (e.body || '') : (e.want || ''), e.way || '', e.intent || '',
          e.start ?? '', e.practice ?? '', e.outcomeScore ?? '', (e.outcome && e.outcome.status) || '', (e.outcome && e.outcome.expected) || '', (e.outcome && e.outcome.actual) || '', (e.rounds || []).length];
        if (withNotes) r.push(e.note || '');
        rows.push(r);
      }
      return '\ufeff' + rows.map(r => r.map(csvCell).join(';')).join('\r\n') + '\r\n';
    },
    /* RFC-4180-ish parser: quotes, doubled quotes, embedded newlines; auto-detects , or ; */
    parse(text) {
      text = String(text).replace(/^\ufeff/, '');
      const first = text.split(/\r?\n/, 1)[0] || ''; const sep = (first.split(';').length > first.split(',').length) ? ';' : ',';
      const rows = []; let row = [], cell = '', q = false;
      for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
        else if (c === '"') q = true; else if (c === sep) { row.push(cell); cell = ''; }
        else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
        else cell += c;
      }
      if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
      return rows.filter(r => r.length > 1 || (r[0] || '').trim() !== '');
    },
    /* 6.2 export format: method,date,topic,want_or_body,way,sud_before,sud_after,approached,note */
    from62(text) {
      const rows = this.parse(text); if (!rows.length) return { ok: false, reason: 'empty' };
      const h = rows[0].map(x => x.trim());
      const need = ['method', 'date', 'topic', 'want_or_body', 'way', 'sud_before', 'sud_after', 'approached', 'note'];
      if (need.some((k, i) => h[i] !== k)) return { ok: false, reason: 'header' };
      const recs = []; let invalid = 0;
      for (const r of rows.slice(1)) {
        const t = Date.parse(r[1]); const sc = x => (x === '' || x == null) ? undefined : +x;
        const raw = { m: r[0], t, k: r[2], w: r[3] || '', way: r[4] || '', pre: sc(r[5]), post: sc(r[6]), ap: r[7] === '1', n: r[8] || '' };
        const ev = ES.Legacy.convert(raw); if (ev) { ev.legacy.src = '6.2-csv'; recs.push(ev); } else invalid++;
      }
      return { ok: true, records: recs, invalid };
    }
  };

  /* ---------- JSON backup (versioned, restorable, never contains API keys) ---------- */
  ES.Backup = {
    build(withNotes) {
      const ev = D.events.map(e => withNotes ? e : Object.assign({}, e, { note: '', outcome: Object.assign({}, e.outcome, { expected: '', actual: '' }), legacy: e.legacy ? { src: e.legacy.src } : null }));
      const settings = Object.assign({}, D.settings, { ai: Object.assign({}, D.settings.ai) });
      delete settings.ai.key;
      return JSON.stringify({ app: 'eft-ve-sedona', schema: ES.SCHEMA, version: ES.VERSION, exportedAt: new Date().toISOString(), includesNotes: !!withNotes, settings, learn: D.learn, plan: D.plan, events: ev }, null, 1);
    },
    validateEvent(e) {
      if (!e || typeof e !== 'object' || typeof e.id !== 'string' || !e.id || e.id.length > 120) return null;
      if (!['quick', 'prep', 'eft', 'sedona'].includes(e.kind) || typeof e.createdAt !== 'number') return null;
      const ok = ES.newEvent(e.kind);
      const out = Object.assign(ok, {
        id: e.id, createdAt: e.createdAt, updatedAt: typeof e.updatedAt === 'number' ? e.updatedAt : e.createdAt, status: e.status === 'draft' ? 'draft' : 'done',
        topic: typeof e.topic === 'string' ? e.topic.slice(0, 2000) : '', body: typeof e.body === 'string' ? e.body : null, want: typeof e.want === 'string' ? e.want : null,
        way: typeof e.way === 'string' ? e.way : null, intent: typeof e.intent === 'string' ? e.intent : null,
        start: U.isScore(e.start) ? e.start : null, practice: U.isScore(e.practice) ? e.practice : null, outcomeScore: U.isScore(e.outcomeScore) ? e.outcomeScore : null,
        rounds: Array.isArray(e.rounds) ? e.rounds.slice(0, 200).filter(r => r && typeof r === 'object') : [],
        outcome: { status: ['talked', 'not_talked', 'not_suitable', 'unspecified'].includes(e.outcome && e.outcome.status) ? e.outcome.status : null, expected: String((e.outcome && e.outcome.expected) || '').slice(0, 4000), actual: String((e.outcome && e.outcome.actual) || '').slice(0, 4000), at: (e.outcome && typeof e.outcome.at === 'number') ? e.outcome.at : null },
        awaiting: !!e.awaiting, note: typeof e.note === 'string' ? e.note.slice(0, 8000) : '', legacy: e.legacy && typeof e.legacy === 'object' ? { src: String(e.legacy.src || '') } : null
      });
      return out;
    },
    /* returns preview without touching storage */
    preview(text) {
      let j; try { j = JSON.parse(text); } catch (e) { return { ok: false, reason: 'json' }; }
      if (!j || j.app !== 'eft-ve-sedona' || typeof j.schema !== 'number') return { ok: false, reason: 'format' };
      if (j.schema > ES.SCHEMA) return { ok: false, reason: 'newer' };
      const evs = []; let invalid = 0;
      for (const e of (Array.isArray(j.events) ? j.events : [])) { const v = this.validateEvent(e); if (v) evs.push(v); else invalid++; }
      const have = new Map(D.events.map(e => [e.id, e]));
      const fresh = evs.filter(e => !have.has(e.id)).length, updated = evs.filter(e => have.has(e.id) && e.updatedAt > have.get(e.id).updatedAt).length;
      return { ok: true, data: j, events: evs, invalid, fresh, updated, same: evs.length - fresh - updated, includesNotes: !!j.includesNotes, exportedAt: j.exportedAt };
    },
    /* merge by id (newer wins); takes a snapshot first so the import can be rolled back */
    apply(pv, opts) {
      D.meta.importSnapshot = { at: Date.now(), events: JSON.parse(JSON.stringify(D.events)), learn: JSON.parse(JSON.stringify(D.learn)), plan: JSON.parse(JSON.stringify(D.plan)) };
      if (!D.persist('meta')) { D.meta.importSnapshot = null; return { ok: false, reason: 'snapshot' }; }
      const map = new Map(D.events.map(e => [e.id, e]));
      for (const e of pv.events) { const cur = map.get(e.id); if (!cur || e.updatedAt > cur.updatedAt) map.set(e.id, e); }
      D.events = Array.from(map.values()).sort((a, b) => b.createdAt - a.createdAt);
      if (opts && opts.withProgress && pv.data) {
        const L = pv.data.learn; if (L && typeof L === 'object') for (const k of Object.keys(L)) if (ES.LESSON_META[k] && L[k] && typeof L[k] === 'object') D.learn[k] = Object.assign({}, D.learn[k] || {}, L[k]);
        const P = pv.data.plan; if (P && typeof P === 'object') Object.assign(D.plan, P);
      }
      const ok = D.persist('events') && D.persist('learn') && D.persist('plan');
      return { ok };
    },
    rollback() {
      const s = D.meta.importSnapshot; if (!s) return false;
      D.events = s.events; D.learn = s.learn; D.plan = s.plan; D.meta.importSnapshot = null;
      return D.persist('events') && D.persist('learn') && D.persist('plan') && D.persist('meta');
    },
    /* merge records from a 6.2 CSV: same deterministic ids as the local migration, so nothing duplicates */
    applyRecords(recs) {
      D.meta.importSnapshot = { at: Date.now(), events: JSON.parse(JSON.stringify(D.events)), learn: JSON.parse(JSON.stringify(D.learn)), plan: JSON.parse(JSON.stringify(D.plan)) };
      if (!D.persist('meta')) return { ok: false };
      const have = new Set(D.events.map(e => e.id)); let added = 0;
      for (const e of recs) if (!have.has(e.id)) { D.events.push(e); have.add(e.id); added++; }
      D.events.sort((a, b) => b.createdAt - a.createdAt);
      return { ok: D.persist('events'), added, skipped: recs.length - added };
    }
  };
})();
