(() => {
  'use strict';
  const button = document.getElementById('install-app');
  const help = document.getElementById('install-help');
  const standalone = matchMedia('(display-mode: standalone)');
  let deferredPrompt = null;
  const installed = () => standalone.matches || navigator.standalone === true;
  function sync() { button.hidden = installed(); if (installed()) help.hidden = true; }
  function message(value) { help.textContent = value; help.hidden = false; }
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault(); deferredPrompt = event; sync();
  });
  window.addEventListener('appinstalled', () => { deferredPrompt = null; button.hidden = true; help.hidden = true; });
  standalone.addEventListener('change', sync);
  button.addEventListener('click', async () => {
    if (installed()) { sync(); return; }
    if (!window.isSecureContext || !('serviceWorker' in navigator)) {
      message('افتح الموقع عبر GitHub Pages باستخدام HTTPS للتثبيت.'); return;
    }
    if (!deferredPrompt) {
      message('من قائمة Edge اختر التطبيقات ثم تثبيت هذا الموقع كتطبيق، أو من قائمة Chrome اختر تثبيت الصفحة كتطبيق (إن ظهر الخيار).'); return;
    }
    const prompt = deferredPrompt; deferredPrompt = null; button.disabled = true;
    try { await prompt.prompt(); const result = await prompt.userChoice; if (result.outcome === 'accepted') { button.hidden = true; help.hidden = true; } else { message('يمكنك إعادة المحاولة من قائمة المتصفح.'); } }
    catch { message('استخدم خيار التثبيت من قائمة المتصفح.'); }
    finally { button.disabled = false; }
  });
  sync();
  if ('serviceWorker' in navigator && window.isSecureContext && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('./sw.js').catch(error => console.warn('PWA registration failed', error));
  }
})();
