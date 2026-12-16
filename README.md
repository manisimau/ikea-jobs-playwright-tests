# IKEA Jobs – Playwright UI Tests

End-to-end UI tests for the IKEA careers site (https://jobs.ikea.com), written in Playwright + TypeScript with the Page Object Model.

The suite started as an AI-generated bootcamp project and was refactored by hand: fixed waits, swallowed errors and assertions that could never fail were removed, and every rewritten check was proven to fail when the behaviour it covers is broken.

## What is covered

| Scenario                 | File                         | What it verifies                                                                                                                                                        |
| ------------------------ | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Search and save a job | `tests/ui/scenario1.spec.ts` | Search for "Manager" returns results; the opened job's title matches the clicked card; after saving, the badge shows `Saved jobs (1)` and the job appears in Saved Jobs |
| 2. Job alert form        | `tests/ui/scenario2.spec.ts` | Email, category and location (picked from the typeahead) keep the entered values. The form is filled but **not submitted**                                              |
| 3. Pagination            | `tests/ui/scenario3.spec.ts` | Clicking Next moves the page picker to `2` and shows a different first result                                                                                           |

The site has no sort control, so there is no sorting test.

## Tech stack

- Playwright Test, TypeScript
- ESLint (`no-floating-promises` for specs), Prettier
- Husky: `lint-staged` on commit, `type-check` on push
- GitHub Actions

## Prerequisites

- Node.js 20.19+ or 22.13+ (required by ESLint 10; Playwright needs 20+)
- Internet access: tests run against the live site

## Installation

```bash
git clone https://github.com/manisimau/ikea-jobs-playwright-tests.git
cd ikea-jobs-playwright-tests
npm ci
npx playwright install
```

## Running tests

```bash
npx playwright test                                 # all tests, Chromium + Firefox (6 runs)
npx playwright test tests/ui/scenario1.spec.ts      # one scenario
npx playwright test --project=chromium              # one browser
npx playwright test --headed                        # watch the browser
npx playwright test --trace on                      # record a trace locally
npx playwright show-report                          # open the last HTML report
```

Static checks:

```bash
npm run type-check
npm run lint
npm run format:check
```

## Configuration

Source of truth: `playwright.config.ts`.

| Setting             | Local                                                              | CI (`CI` env set)                      |
| ------------------- | ------------------------------------------------------------------ | -------------------------------------- |
| Browsers (projects) | `chromium`, `firefox`                                              | same                                   |
| Workers / parallel  | 1, not fully parallel                                              | same                                   |
| Retries             | 0                                                                  | 1                                      |
| Test timeout        | 60 s                                                               | 180 s                                  |
| Navigation timeout  | 30 s                                                               | 120 s                                  |
| Trace               | `on-first-retry` (no retries locally → no trace; use `--trace on`) | recorded on the retry of a failed test |
| Screenshots / video | not configured (Playwright default: off)                           | same                                   |
| Reporter            | HTML                                                               | HTML                                   |

`baseURL` is not set. URLs live in `src/constants/urls.ts`.

## Project structure

```
src/
  components/      Buttons, Dropdowns, TextInput – thin wrappers around Locator
  constants/       testData.ts (search keyword, form data), urls.ts
  fixtures/        testFixtures.ts – page objects + cookie consent preset
  pages/           BasePage, HomePage, JobsPage, JobDetailsPage
  utils/           emailGenerator.ts – unique email per run
tests/ui/          scenario1-3.spec.ts
```

## Design decisions

- **Cookie banner:** the `context` fixture sets the `CookieConsent` cookie before the test starts, so the banner never appears. This replaced an earlier `page.addLocatorHandler` approach, which closed the banner but let the page reload mid-test.
- **No fixed waits:** no `waitForTimeout`, no manual retry loops. Only web-first assertions (`toBeVisible`, `toHaveText`, `toHaveValue`), which retry until the timeout.
- **No swallowed errors:** no `try/catch` that returns `false` or `''`. A broken step fails at that step with a real error.
- **Scoped locators:** job cards are located as `ul.job-list--search-results > li.job-list__item`, not by keywords in titles. A keyword match passed on an empty search (a footer link matched) and failed for other job titles.
- **Real oracles:** e.g. scenario 1 compares the clicked card's title with the details page `h1`, instead of checking that "some heading is not empty".
- **Proven to fail:** each rewritten check was run once against broken input (wrong card, empty search, wrong button name) to confirm it turns red with a clear message.

## Known limitations

- Tests depend on live data: if "Manager" returns no results, or a single page of results, scenarios 1 and 3 fail by design.
- Search for "Manager" also returns jobs without "Manager" in the title. It probably matches descriptions too; not confirmed.
- Scenario 1's last step only checks that the saved job title is non-empty, not that it is the job that was saved.
- Scenario 2 does not submit the form, to avoid creating real subscriptions.

## CI

`.github/workflows/playwright.yml` runs on push and pull request to `main`/`master`: `npm ci`, installs browsers, runs all tests, and uploads `playwright-report/` as an artifact (30 days).
