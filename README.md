# Bike Adirondacks

Drupal 11.5 with a repository-root webroot, Composer, PHP 8.3, MariaDB 10.11, and DDEV. Run `ddev start` to install locked dependencies, then import an authorized local database backup. Uploaded media and private settings are supplied separately.

Use Node 24 and `npm ci` for frontend tests. `npm run test:smoke` checks your current local site. `npm run test:local` creates a separate DDEV project and runs visitor and screenshot tests against a pinned, sanitized private fixture. See TESTING.md for setup, UI mode, visual baselines, and GitHub Actions.

GitHub `origin/main` is the reviewed source of truth. Work on feature branches and require the Release test gate before merging. Database backups, integration secrets, and FSLightbox Pro stay private. The test fixture supplies licensed gallery assets only within the isolated test environment. Normal development needs an authorized FSLightbox Pro copy at `themes/custom/bikeadk/plugins/fslightbox-pro-3.3.4/fslightbox.js`.

See AGENTS.md for project conventions and UPGRADE.md for upgrade history. Production changes require explicit owner permission.
