(function () {
  'use strict';

  const hostname = (typeof window !== 'undefined' && window.location && window.location.hostname)
    ? String(window.location.hostname).toLowerCase()
    : 'elamantravel.com';
  const isLocalDev = ['localhost', '127.0.0.1', '0.0.0.0', '::1'].includes(hostname);

  window.ELAMAN_API_URL = window.ELAMAN_API_URL || (isLocalDev ? 'http://localhost:8000' : 'https://api.elamantravel.com');
  window.ELAMAN_PUBLIC_SITE_URL = window.ELAMAN_PUBLIC_SITE_URL || (isLocalDev ? 'http://localhost:3000' : 'https://elamantravel.com');

  // Shared single-flight /settings/ loader (compatible with both getElamanSettings() and ELAMAN_SETTINGS_PROMISE)
  let _settingsPromise = null;
  window.getElamanSettings = function (forceRefresh) {
    if (!forceRefresh && _settingsPromise) {
      return _settingsPromise;
    }
    const base = String(window.ELAMAN_API_URL || 'https://api.elamantravel.com').replace(/\/+$/, '');
    _settingsPromise = fetch(`${base}/settings/`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .catch(() => null);
    window.ELAMAN_SETTINGS_PROMISE = _settingsPromise;
    return _settingsPromise;
  };

  if (typeof window !== 'undefined' && typeof fetch === 'function') {
    window.getElamanSettings(false);
  }
})();
