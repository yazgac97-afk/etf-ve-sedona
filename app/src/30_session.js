/* Session controller: one active practice session, persisted as a draft, with one timer that measures real active time.
   Every step change goes through advance(seq, fn): a stale seq (double tap, timer + button at once) is ignored. */
(function () {
  const S = ES.Storage, U = ES.U;
  const now = () => Date.now();
  const Sess = ES.Sess = {
    cur: null, tickId: null, listeners: [],
    begin(flow, data, step) {
      this.end(true);
      this.cur = { id: U.uid('s'), flow, step: step || null, data: data || {}, seq: 0, timer: null, paused: false, needResume: false, startedAt: now(), lang: ES.Data.settings.lang };
      this.save(); return this.cur;
    },
    /* draft snapshot: timer stored with accumulated active ms only, so reopening never counts the time the app was closed */
    save() {
      if (!this.cur) return;
      const c = this.cur; const snap = Object.assign({}, c, { timer: c.timer ? Object.assign({}, c.timer, { active: this.active(), since: null }) : null });
      const r = S.set('draft', snap);
      if (!r.ok && ES.UI) ES.UI.onPersist(r, 'draft');
    },
    restore() {
      const d = S.get('draft', null);
      if (!d || !d.flow || !ES.Flows[d.flow]) return null;
      d.paused = true; d.needResume = true; if (d.timer) d.timer.since = null;
      this.cur = d; return d;
    },
    end(silent) { this.clearTick(); this.stopVoice(); this.cur = null; S.remove('draft'); if (!silent && ES.UI) ES.UI.render(); },
    /* guarded transition */
    advance(seq, fn) {
      const c = this.cur; if (!c) return false;
      if (seq != null && +seq !== c.seq) return false;
      c.seq++; fn(c); this.save(); if (ES.UI) ES.UI.render(); return true;
    },
    /* ---- timer ---- */
    startTimer(ms, opts) {
      const c = this.cur; if (!c) return;
      c.timer = { dur: ms, active: 0, since: null, done: false, seqAt: c.seq, kind: (opts && opts.kind) || 'step' };
      if (!c.paused) c.timer.since = now();
      this.ensureTick();
    },
    noTimer() { if (this.cur) this.cur.timer = null; this.clearTick(); },
    active() { const t = this.cur && this.cur.timer; if (!t) return 0; return t.active + (t.since != null ? now() - t.since : 0); },
    remaining() { const t = this.cur && this.cur.timer; if (!t) return 0; return Math.max(0, t.dur - this.active()); },
    pause(reason) {
      const c = this.cur; if (!c) return;
      if (c.timer && c.timer.since != null) { c.timer.active += now() - c.timer.since; c.timer.since = null; }
      c.paused = true; c.pauseReason = reason || 'user';
      if (reason === 'background') c.needResume = true;
      this.stopVoice(); this.save();
    },
    resume() {
      const c = this.cur; if (!c) return;
      c.paused = false; c.needResume = false; c.pauseReason = null;
      if (c.timer && !c.timer.done && c.timer.since == null) c.timer.since = now();
      this.ensureTick(); this.save();
    },
    togglePause() { if (!this.cur) return; if (this.cur.paused) this.resume(); else this.pause('user'); ES.UI.render(); },
    ensureTick() { if (this.tickId == null) this.tickId = setInterval(() => this.tick(), 100); },
    clearTick() { if (this.tickId != null) { clearInterval(this.tickId); this.tickId = null; } },
    tick() {
      const c = this.cur; if (!c || !c.timer) { this.clearTick(); return; }
      const t = c.timer; if (t.done) { this.clearTick(); return; }
      const rem = this.remaining();
      const flow = ES.Flows[c.flow];
      if (flow && flow.onTick) flow.onTick(c, this.active(), rem);
      ES.UI.updateTimerDom(rem, t.dur, this.active());
      if (rem <= 0 && t.since != null) {
        t.active = t.dur; t.since = null; t.done = true; this.clearTick();
        const seq = t.seqAt;
        if (flow && flow.onTimerDone) flow.onTimerDone(c, seq);
      }
    },
    /* ---- optional voice guidance: off by default, reads only guidance strings ---- */
    say(text) {
      if (!ES.Data.settings.voice || !('speechSynthesis' in window) || !text) return;
      try {
        const lang = ES.Data.settings.lang === 'en' ? 'en' : 'tr';
        const v = speechSynthesis.getVoices().find(x => (x.lang || '').toLowerCase().startsWith(lang));
        if (!v) return;
        speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = 0.95; speechSynthesis.speak(u);
      } catch (e) { }
    },
    stopVoice() { try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) { } }
  };
  ES.Flows = {};
  /* background / foreground: pause, then ask before continuing */
  document.addEventListener('visibilitychange', () => {
    const running = c => c && c.timer && !c.timer.done && !c.paused;
    if (document.hidden && Sess.cur) { if (running(Sess.cur)) Sess.pause('background'); else Sess.save(); }
    if (!document.hidden && Sess.cur && Sess.cur.needResume && ES.UI) ES.UI.render();
  });
  window.addEventListener('pagehide', () => { const c = Sess.cur; if (c) { if (c.timer && !c.timer.done && !c.paused) Sess.pause('background'); else Sess.save(); } });
  window.__esPause = () => { const c = Sess.cur; if (c && c.timer && !c.timer.done && !c.paused) { Sess.pause('background'); if (ES.UI) ES.UI.render(); } else if (c) Sess.save(); };
})();
