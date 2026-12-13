# Local acceptance tests

Use Node 24 (`nvm use`), DDEV, Docker, and `npm ci`. Install the smoke browser once with `npx playwright install chromium`.

`npm run test:smoke` checks the current site without submitting forms. Set `PLAYWRIGHT_BASE_URL` to override its default `http://bike-adk.ddev.site`.

`npm run test:local` copies your current tracked and untracked source, including unstaged edits, into a separate DDEV project named `bike-adk-test`. It replaces only that project's database with a verified private fixture, installs dependencies, applies database updates and your exported configuration, and runs visitor and visual checks. Ignored private files and your development database are excluded. Export intended config changes before testing them.

The default disposable workspace is `~/.cache/bike-adk-acceptance/site`. `BIKE_TEST_WORKSPACE` can select a different empty directory. A populated directory must already identify itself as `bike-adk-test`. The fixture cache is `~/.cache/bike-adk-acceptance/fixture`; `BIKE_TEST_FIXTURE` can select an existing verified fixture directory. A pinned manifest and per-file checksums prevent using an unintended database.

Re-run `npm run test:prepare` after changing app source or exported config when using the reuse/UI commands. After preparation, use `npm run test:acceptance`, `npm run test:ui`, or `npm run test:visual`. UI mode is available at `http://localhost:9323`. Full tests submit synthetic contact messages only in the isolated project. Mail is captured through Drupal's test mail collector. CAPTCHA, marketing requests, and external handlers receive test-only treatment. External payment and registration services need separate manual checks.

Browsers run in the version-pinned official Linux Playwright image. Apple Silicon uses native Linux ARM browsers because x86 emulation can crash Chromium. GitHub runs Linux x86. Review CI screenshot differences when architecture or browser versions change. Screenshot baselines cover the first viewport on the homepage, road search, event detail, and contact form at desktop and mobile widths.

Use `npm run test:visual:update` to deliberately regenerate baselines, inspect the changed images, and commit accepted changes. Visual checks let jQuery startup animations finish before pausing the browser clock. Freezing `Date.now()` during startup leaves menu animations unfinished. Normal CI never updates baselines. View failures with `npm run test:report`; traces, screenshots, and logs are retained for seven days in GitHub Actions. A test passing only after a retry still fails the gate.

The project's Mutagen configuration excludes temporary test reports, runtime state, and browser crash dumps. After changing that configuration, run `ddev mutagen reset` and `ddev start` to recreate the file-sync cache. Database volumes are preserved.

## Fixtures

The private `ben-hamelin/bike-adk-test-fixtures` repository publishes tagged fixture releases. Local downloads use your authenticated SSH access. CI uses `FIXTURE_SSH_KEY`, a read-only deploy key limited to that repository. The public repository stores only the release tag and manifest checksum in `tests/fixture.json`. Never commit database archives, the deploy key, or FSLightbox Pro into the public repository.

Fixture maintenance runs against a disposable clone. Copy `tests/drupal/sanitize.php` and `audit.php` into that clone, import an authorized backup, and run both with `ddev drush php:script`. The sanitizer replaces accounts and credentials, removes submissions and private content, and emits `.ddev/fixture-media.json`. Export the sanitized database, then use `tests/scripts/build-fixture.py` with the pinned Pillow version from `tests/fixture-requirements.txt` to package allowlisted public media and permitted licensed assets. `--extra-media` supplies a directory of public images missing from the local source. Photos are downsized and metadata removed. Test setup clears pixel-coordinate crop records and uses centered image-style crops for those resized photos. Editorial crop placement requires separate manual acceptance. Review the resulting database, missing-media manifest, and assets before publishing a new immutable release and updating its checksum.

The fixture includes a separately sanitized `database-d10.sql.gz`. `npm run test:upgrade` starts with that database, applies the checked-out Drupal 11 updates, and runs the suite. The manual GitHub workflow exposes the same upgrade option and reports a separate Upgrade rehearsal gate, so it can run alongside the normal release check.

## GitHub and launch

Develop on feature branches and open a PR into `main`. Source checks and Visitor acceptance feed the required Release test gate on PRs and pushes to main. Branch pushes report a separate Branch test gate, and manual current-fixture runs report a Manual test gate. This prevents a cancelled branch run from leaving a duplicate failed required check on a passing PR. Pushes and PRs run the suite automatically. A fork PR cannot access private fixtures and requires a maintainer to review and import the changes onto a trusted repository branch. A skipped acceptance job does not pass the release gate.

Before deploying, run the manual upgrade rehearsal on the proposed release commit and complete editorial and integration acceptance checks. Automated checks exercise the fixture content and visitor workflows. Production operations still require explicit permission.
