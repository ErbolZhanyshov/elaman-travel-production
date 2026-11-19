(function () {
  'use strict';

  const hostname = (typeof window !== 'undefined' && window.location && window.location.hostname)
    ? String(window.location.hostname).toLowerCase()
    : 'elamantravel.com';
  const isLocalDev = ['localhost', '127.0.0.1', '0.0.0.0', '::1'].includes(hostname);

  window.ELAMAN_API_URL = window.ELAMAN_API_URL || (isLocalDev ? 'http://localhost:8000' : 'https://api.elamantravel.com');
  window.ELAMAN_PUBLIC_SITE_URL = window.ELAMAN_PUBLIC_SITE_URL || (isLocalDev ? 'http://localhost:3000' : 'https://elamantravel.com');

  if (typeof window !== 'undefined') {
    // Start single shared settings fetch as early as possible in <head>
    if (!window.ELAMAN_SETTINGS_PROMISE && typeof fetch === 'function') {
      try {
        const apiBase = String(window.ELAMAN_API_URL).replace(/\/+$/, '');
        window.ELAMAN_SETTINGS_PROMISE = fetch(`${apiBase}/settings/`)
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null);
      } catch (_) {
        window.ELAMAN_SETTINGS_PROMISE = null;
      }
    }
  }
})();
