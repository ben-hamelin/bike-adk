# Drupal 11 local upgrade

## Drupal 11.5.1 security update — December 20, 2026

Updated Drupal core from 11.5.0 to 11.5.1 with its required dependency updates. Also updated `composer/installers` to 2.4.0 and `symfony/cache` to 7.4.27 to clear three Composer security advisories. Composer validation and audit pass. The local site bootstraps on Drupal 11.5.1, has no pending database updates, and matches exported configuration. Node 24 source checks and eight local smoke checks pass. The isolated current-fixture suite and Drupal 10 database upgrade rehearsal each pass all 52 browser and visual checks.

PR #4 passed the Release test gate and manual Upgrade rehearsal gate, then merged as `16e2aa12a9b2660e9f6b1f9f29208e64f5e2375c`. Production code and database backups were verified outside the webroot before deployment. Only the two reviewed Composer files were transferred; the production Composer install and Drush database/cache commands completed. Production reports Drupal 11.5.1 with no pending database updates, no config differences, and no Composer advisories. The homepage, event, road and gravel searches, contact page, and login each returned HTTP 200. Recent Drupal log entries showed only unrelated missing-page warnings.

Verified locally on December 10, 2026 with Drupal 10.6.23, PHP 8.3, MariaDB 10.11, and Drush 12.5.3. Database import, Drupal bootstrap, cache rebuild, configuration synchronization, and homepage/event HTTP responses pass.

Updated Better Exposed Filters to 7.2.0, Image Widget Crop to 3.0.0, Inline Entity Form to 3.1.0, and Mailchimp to 3.1.6. Retained enabled jQuery UI Datepicker and Touch Punch as explicit Composer requirements. Exported the resulting Views configuration updates.

Removed the obsolete Modernizr override and deprecated Twig spaceless filter from the custom theme. Both custom projects passed Upgrade Status. A Composer dry run with the final constraints resolved Drupal 11.4.14 and Drush 13.8.1. The local project was subsequently upgraded to Drupal 11.5.0 on December 12, 2026, with Drush 13.8.1. Database updates completed successfully and DDEV now uses the Drupal 11 project type. The pre-upgrade database backup is stored privately at `../bike-adk-private/pre-drupal11-2026-12-12.sql.gz`.

The full contributed-extension scan reports manual review findings, including contributed PHPStan compatibility findings and deprecated Webform jQuery UI libraries. Resolve these during upgrade testing. Composer resolution establishes dependency compatibility and was followed by a successful local database upgrade. Full editorial and external-integration acceptance testing remains before production deployment.

The December 2026 upgrade notes identified MySQL 5.7 in an earlier production dump. Production was subsequently upgraded to Drupal 11.5.0. On December 20, 2026, read-only production inspection confirmed Drupal 11.5.0, PHP 8.3.38 CLI, successful bootstrap, no pending database updates, and no configuration differences. Recheck the live database and web PHP compatibility before any future major upgrade. Uploaded media may differ from the local site.

Public config and theme integration secrets have been cleared. FSLightbox Pro is supplied privately under its license.

After the Drupal 11 restart, the homepage, event page, road and gravel ride searches, contact form, and login page returned HTTP 200 with rendered forms. Composer validation passed, config sync matched active config, and no database updates remained. External integration submissions and full editorial acceptance testing remain pending.

Visitor acceptance and screenshot checks are now maintained in the Playwright suite described in TESTING.md. The fixture uses normalized image crops and synthetic contact submissions with captured mail. Editorial workflows, exact production crop placement, and external registration/payment services require manual acceptance before deployment.
