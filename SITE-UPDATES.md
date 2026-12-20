# Drupal core updates

## Local release

Start from a clean `main` and create a feature branch. Check the current Drupal release notes and make a targeted update with `ddev composer update 'drupal/core-*' --with-all-dependencies`. Review `composer.json`, `composer.lock`, scaffold files, and `composer audit`. Run `ddev drush updatedb:status`, `ddev drush updatedb -y`, `ddev drush cr`, and `ddev drush config:status`. Export configuration only for deliberate changes.

Use Node 24 and `npm ci`. Run `npm run test:check`, `npm run test:smoke`, `npm run test:local`, and `npm run test:upgrade`. Review any visual difference; never update baselines to hide a failure. Open a PR and require the Release test gate before merging. Push the reviewed merge commit to GitHub.

## Production release

Production writes require explicit permission. Confirm the production Drupal version, PHP version, database update status, and config status read-only before deployment. Record the exact release commit. Take a database backup and a code backup outside the webroot; verify the archive, table count, and dump completion marker before changing the site. Review an `rsync` dry run from the reviewed `main` source; transfer only necessary source, Composer files, and scaffold files. Preserve production settings, public and private uploads, licensed assets, and other private files. Do not use `--delete` against the live webroot.

In the production site directory, run `php ~/bin/composer install --no-dev --no-interaction --prefer-dist`, followed by the site's `vendor/bin/drush updatedb -y`, `vendor/bin/drush cr`, `vendor/bin/drush updatedb:status`, and `vendor/bin/drush config:status`. Check the Drupal version and smoke test the homepage, searches, event, contact, and login pages without submitting forms. If deployment fails, restore the code and database backups and verify the restored site. Record the version, release commit, date, tests, and deployment result in `UPGRADE.md` after each update.
