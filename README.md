# QA Automation Engineer: test task

UI and API tests in Playwright + TypeScript, a Postman collection and two SQL queries.

| Part | Where |
| --- | --- |
| 1. Automation framework | `src/`, `tests/`, `playwright.config.ts` |
| 2. Postman collection and environment | `postman/` |
| 3. SQL queries | `sql/queries.sql` |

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

## Design decisions

1. **Layers.** Tests state intent, page objects own selectors, API clients own URLs, and fixtures connect them. A change in a page or an endpoint is then fixed in one place.
2. **Types come from the schemas.** Each API type is inferred from its Zod schema, and a response body stays `unknown` until it is parsed, so the types and the contract cannot drift apart. `parse()` is the only way to validate, and it reports every violation at once.
3. **Login happens once per user** in the setup project. Each test starts from the saved session in its own browser context, so carts are never shared and tests run in parallel.
4. **Totals are calculated in cents** from the prices shown when the items are added, then compared with the overview. This avoids both hardcoded totals and float rounding.
5. **`problem_user` is an expected failure (`test.fail`), not a skip.** A skipped test says nothing, and a red one teaches the team to ignore red. This one still runs and is tagged `@known-defect` in the report. The test checks the exact symptom before it expects a failure, so it turns red if the defect is fixed, if it changes, or if an earlier step breaks.
6. **The non-persisting `POST`.** The test asserts what the service really does: 201 with the post echoed back, then 404 on reading it. Reading an existing post first proves that the 404 means "not saved" and not "wrong URL". Against a real API, the last step would expect 200 and the same post.
7. **Skipped on purpose:** all optional items, other browsers and visual checks. They add volume but no new decision. The first one I would add is a CI workflow that publishes the report.
8. **At 500 tests and five engineers:** folders and code owners per feature, `@smoke` and `@regression` tags, sharded CI with a merged report, lint rules that ban raw selectors in tests, test data factories, and a ticket link for every known defect. Login would move to a per-worker fixture, because the saucedemo session cookie expires after 10 minutes and a long run would outlive it.

## Assumptions

- **Tax is 8%, rounded to the nearest cent.** The shop never states its rate, so I inferred it from the totals it shows. It is one constant in `src/domain/pricing.ts`.
- **The `problem_user` defect under test is the checkout form:** the last name goes into the first name field and its own field stays empty, so checkout stops with "Last Name is required". This user also cannot add three of the six products to the cart. I chose two products that can be added, so that the test reaches checkout.
- **The credentials in `.env.example` are not secret.** They are published on the saucedemo login page. Real ones would come from CI secrets.
- **Extra fields in an API response are allowed.** Missing, empty or wrongly typed fields fail the contract.
- **One retry is allowed**, because both targets are public sites. JSONPlaceholder occasionally stalled for 10 to 20 seconds, or timed out, while I was building this. A test that needs its retry is reported as flaky, not as a clean pass.
- **In Postman, the first user is selected**, not a random one, so that a failure can be reproduced.
- **In SQL, "total value" uses the current product price**, as the task defines it. The database stores no price per order.
