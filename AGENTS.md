# Bike Adirondacks

Drupal Composer legacy layout with the repository root as the webroot. Custom code lives in `modules/custom/bikeadk_misc` and `themes/custom/bikeadk`. Configuration sync uses `sites/default/config`.

## Local workflow

- Use DDEV for PHP, Composer, and Drush. Start with `ddev start`.
- Install locked dependencies with `ddev composer install`. Make targeted dependency updates and review both Composer files.
- Inspect with `ddev drush status`, `ddev drush updatedb:status`, and `ddev drush config:status`.
- After code updates use `ddev drush updatedb -y` and `ddev drush cr`, then check affected pages.
- Export deliberate local config changes with `ddev drush cex -y`. Review the YAML diff. Config import replaces active configuration, so inspect the direction and diff first.
- Run Upgrade Status before changing major Drupal versions. Preserve custom Twig functions, theme libraries, and Webform behavior.

## Production and publishing

Production operations require explicit permission before any write, including config exports, cache rebuilds, database updates, or deployments. Read-only SSH inspection and downloads are permitted. Follow the repeatable release procedure in `SITE-UPDATES.md`. Keep connection details and backups outside this public repository.

The primary remote `origin` points to `git@github.com:ben-hamelin/bike-adk.git`. Review every publication for secrets and private data. Keep database dumps, private settings, credentials, and uploaded content outside Git. Preserve existing local work before refreshing production files.

Use reviewed source on `main` and feature branches in this checkout. Require the Release test gate before merging. Keep private fixtures and licensed assets in `ben-hamelin/bike-adk-test-fixtures`. Historical branches retain private configuration and must not be merged into the reviewed public main history.

## Tests

Use Node 24 and `npm ci`. `npm run test:smoke` is read-only against the current local site. `npm run test:local` restores fixtures only into the isolated `bike-adk-test` DDEV project and tests the current working tree. `npm run test:upgrade` rehearses the Drupal 10 database upgrade there. See TESTING.md for fixture maintenance, UI mode, visual baselines, and CI. Never update screenshot baselines automatically to conceal a failure.
