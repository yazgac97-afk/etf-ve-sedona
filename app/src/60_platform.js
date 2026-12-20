/* Platform adapters. The Android shell adds "EFTveSedonaAndroid" to the user agent and answers prompt() commands:
   ES_EXIT → move app to background; ES_SAVE\n<mime>\n<name>\n<content> → system "save as" dialog; result comes back via __esSaved(code). */
(function () {
  const t = ES.t, UI = ES.UI;
  const isAndroid = /EFTveSedonaAndroid/.test(navigator.userAgent || '');
  ES.Platform = {
    isAndroid,
    name: () => isAndroid ? 'Android' : (/Windows/.test(navigator.userAgent || '') ? 'Windows' : t('browser')),
    exit() { if (isAndroid) { try { window.prompt('ES_EXIT'); } catch (e) { } } },
    saveFile(name, mime, text) {
      if (isAndroid) {
        try { const r = window.prompt('ES_SAVE\n' + mime + '\n' + name + '\n' + text); if (r !== '1') UI.toast(t('saveDialogFail')); } catch (e) { UI.toast(t('saveDialogFail')); }
        return;
      }
      try {
        const blob = new Blob([text], { type: mime + ';charset=utf-8' }); const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000); UI.toast(t('downloadStarted', name));
      } catch (e) { UI.toast(t('saveDialogFail')); }
    }
  };
  /* Android: system night mode changed while the app was open */
  window.__esNight = v => { UI.androidNight = !!+v; UI.applyTheme(); };
  /* Android: 1 saved, 0 failed, 2 cancelled */
  window.__esSaved = code => UI.toast(+code === 1 ? t('fileSaved') : +code === 2 ? t('saveCancelled') : t('saveDialogFail'));
})();
