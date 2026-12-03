# Aashraya client

React 19 + Vite frontend. See the [root README](../README.md) for setup and scripts.

```
src/
  api/client.js        axios instance (auth header, session expiry)
  context/             auth and toast providers
  i18n/                English and Nepali strings (en.js, ne.js)
  config/crisis.js     helpline numbers shown across the app
  components/          shared UI (navbar, forms, posts, map, ...)
  pages/               one file per route; admin/ for admin and writer pages
  lib/                 moods, charts, formatting helpers
  test/                page render tests with a mocked API
public/sw.js           service worker (offline shell, never caches /api)
```

Add any new UI text to both `src/i18n/en.js` and `src/i18n/ne.js`; `npm run check:i18n` will catch gaps.
