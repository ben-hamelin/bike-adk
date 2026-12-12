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

Production operations require explicit permission before any write, including config exports, cache rebuilds, database updates, or deployments. Read-only SSH inspection and downloads are permitted. Local private connection details and backups live in `../bike-adk-private/OPERATIONS.md`.

The primary remote `origin` points to `git@github.com:ben-hamelin/bike-adk.git`. Review every publication for secrets and private data. Keep database dumps, private settings, credentials, and uploaded content outside Git. Preserve existing local work before refreshing production files.

The local `production-refresh` and `drupal11-preparation` branches retain historical private configuration. Public `origin/main` has independent reviewed history. Publish updates through the reviewed snapshot checkout at `../bike-adk-private/public-snapshot`, clearing secrets and excluding licensed assets before committing there. Never push local private-history branches to GitHub.
