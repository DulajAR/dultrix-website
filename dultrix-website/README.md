# Dultrix website

The marketing site for Dultrix, built with Next.js and exported as static files.

## Develop

```bash
npm run dev     # local dev server
npm run build   # production build
```

## End-to-end tests

The Playwright suite runs with AutoHeal-QA (vendored in `vendor/`), on a desktop and a mobile project.

Requirements: Node 22 or newer. On the first run, install the browser with `npx playwright install chromium`.

```bash
npm run test:e2e         # build the site, serve it on 127.0.0.1:3100, run the suite
npm run test:e2e:drill   # UI change drill (about 20 minutes, needs ports 3100 and 3101 free)
npm run test:drill:unit  # unit tests for the drill
```

The drill applies simulated UI changes to a copy of the site. It shows that renames are healed and also that real regressions still fail the suite. Its results describe those simulated changes only.

`npm run test:e2e` runs `npm run build`, which needs network access: `next/font` downloads the Google font at build time. The tests themselves reach no external service. The production build also type-checks the test files (`tsconfig.json` includes them), so a type error in a test breaks `npm run build`.

Set `BASE_URL` to test an already running site instead of building one.

Reports are written under `reports/`:

- `reports/html` - Playwright HTML report
- `reports/autoheal/summary.json` - AutoHeal-QA summary, including healing events. It always shows 2 healing events, from the deliberate heals in `tests/e2e/fixtures.spec.ts`. Any other heal means a selector went stale.
- `reports/drill` - drill output

AI recovery is off and the tests reach no external service, so no API keys or secrets are needed.
