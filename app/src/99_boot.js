/* Boot: load data, detect 6.2 data (no automatic import), restore an unfinished session, render. */
(function () {
  const D = ES.Data;
  D.load();
  if (!D.settings.lang) D.settings.lang = 'tr'; /* 6.2 default; EN is one tap away */
  ES.legacyInfo = ES.Legacy.detect();
  /* language from 6.2 if this is a first start */
  if (!D.meta.booted && ES.legacyInfo.lang) D.settings.lang = ES.legacyInfo.lang;
  if (!D.meta.booted) { D.meta.booted = Date.now(); D.persist('meta'); D.persist('settings'); }
  const c = ES.Sess.restore();
  ES.UI.route = { tab: 'today' };
  ES.UI.render();
  /* voices load asynchronously in some browsers */
  if ('speechSynthesis' in window && speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', () => { if (ES.UI.route.tab === 'settings') ES.UI.render(); });
})();
