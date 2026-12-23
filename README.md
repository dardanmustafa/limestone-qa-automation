# QA Automation Engineer: test task

UI and API tests in Playwright + TypeScript, a Postman collection and two SQL queries.

| Part | Where |
| --- | --- |
| 1. Automation framework | `src/`, `tests/`, `playwright.config.ts` |
| 2. Postman collection and environment | `postman/` |
| 3. SQL queries | `sql/queries.sql` |
| Optional: CI workflow | `.github/workflows/tests.yml` |

## Install and run

Requires Node.js 20 or newer.

```bash
npm ci
npx playwright install chromium
cp .env.example .env
```

```bash
npm test                                             # full suite
npm run test:ui                                      # UI only (runs the login setup first)
npm run test:api                                     # API only, no browser
npx playwright test tests/ui/checkout.spec.ts        # a single file
npx playwright test -g "Checkout as standard_user"   # a single test by title
npx playwright test --grep @known-defect             # known defects only
npm run typecheck
npm run postman                                      # the collection through Newman (downloaded by npx)
```

To use the Postman app, import both files from `postman/`, select the **JSONPlaceholder** environment and run the whole collection in order.

In the W3Schools editor, run the two SQL queries one at a time.

## Report

```bash
npm run report
```

This opens the HTML report of the last run. The `problem_user` test has a `@known-defect` tag and a `fail` annotation that describes the defect. Playwright counts an expected failure as passed, so filter by the tag to see known defects.

In CI, every run publishes the same report, also when tests fail: open the run in the **Actions** tab and download the `playwright-report` artifact.

## Design decisions

1. **Layers.** Tests state intent, page objects own selectors, API clients own URLs, and fixtures connect them. A change in a page or an endpoint is fixed in one place.
2. **Types come from the Zod schemas.** A response body stays `unknown` until `parse()` validates it, so the types and the contract cannot drift apart.
3. **Login happens once per user** in the setup project. Each test starts from the saved session in its own browser context, so tests share no cart and run in parallel.
4. **Totals are calculated in cents** from the prices shown when the items are added. This avoids both hardcoded totals and float rounding.
5. **`problem_user` is an expected failure (`test.fail`), not a skip.** A skipped test says nothing, and a red one teaches the team to ignore red. This one still runs, is tagged `@known-defect` in the report, and checks every symptom first, so it turns red if the defect is fixed or changes.
6. **The non-persisting `POST`.** The test asserts what the service really does: 201, then 404 on reading the post back. Reading an existing post first proves that the 404 means "not saved".
7. **One optional item: CI.** It type-checks, runs both suites and the Postman collection, and publishes the report. I skipped the other optional items, other browsers and visual checks on purpose: they add volume but no new decision.
8. **At 500 tests and five engineers:** code owners per feature, tags, sharded CI, a lint ban on raw selectors in tests, and a ticket for every known defect. Login would move to a per-worker fixture, because the session cookie expires after 10 minutes.

## Assumptions

- **Tax is 8%, rounded to the nearest cent.** The shop never states its rate, so I inferred it from the totals it shows. It is one constant in `src/domain/pricing.ts`.
- **The `problem_user` defect under test is the checkout form:** the last name goes into the first name field and its own field stays empty, so checkout stops with "Last Name is required". This user also cannot add three of the six products to the cart. I chose two products that can be added, so that the test reaches checkout.
- **The credentials in `.env.example` are not secret.** They are published on the saucedemo login page. Real ones would come from CI secrets.
- **Extra fields in an API response are allowed.** Missing, empty or wrongly typed fields fail the contract.
- **One retry is allowed**, because both targets are public sites. JSONPlaceholder occasionally stalled for 10 to 20 seconds, or timed out, while I was building this. A test that needs its retry is reported as flaky, not as a clean pass.
- **In Postman, the first user is selected**, not a random one, so that a failure can be reproduced.
- **In SQL, "total value" uses the current product price**, as the task defines it. The database stores no price per order.
