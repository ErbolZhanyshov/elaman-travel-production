(function () {
  'use strict';

  const hostname = (typeof window !== 'undefined' && window.location && window.location.hostname)
    ? String(window.location.hostname).toLowerCase()
    : 'elamantravel.com';
  const isLocalDev = ['localhost', '127.0.0.1', '0.0.0.0', '::1'].includes(hostname);

  window.ELAMAN_API_URL = window.ELAMAN_API_URL || (isLocalDev ? 'http://localhost:8000' : 'https://api.elamantravel.com');
  window.ELAMAN_PUBLIC_SITE_URL = window.ELAMAN_PUBLIC_SITE_URL || (isLocalDev ? 'http://localhost:3000' : 'https://elamantravel.com');
})();
