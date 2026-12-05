# Dultrix website

The marketing site for Dultrix, built with Next.js and exported as static files.

## Develop

```bash
npm run dev     # local dev server
npm run build   # production build
```

## End-to-end tests

The Playwright suite runs with AutoHeal-QA (vendored in `vendor/`), on a desktop and a mobile project.

```bash
npm run test:e2e         # build the site, serve it on 127.0.0.1:3100, run the suite
npm run test:e2e:drill   # UI change drill: shows a renamed selector being healed
npm run test:drill:unit  # unit tests for the drill
```

Set `BASE_URL` to test an already running site instead of building one.

Reports are written under `reports/`:

- `reports/html` - Playwright HTML report
- `reports/autoheal/summary.json` - AutoHeal-QA summary, including healing events
- `reports/drill` - drill output

AI recovery is off and the tests reach no external service, so no API keys or secrets are needed.
