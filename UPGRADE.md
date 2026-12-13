# Drupal 11 local upgrade

Verified locally on December 10, 2026 with Drupal 10.6.23, PHP 8.3, MariaDB 10.11, and Drush 12.5.3. Database import, Drupal bootstrap, cache rebuild, configuration synchronization, and homepage/event HTTP responses pass.

Updated Better Exposed Filters to 7.2.0, Image Widget Crop to 3.0.0, Inline Entity Form to 3.1.0, and Mailchimp to 3.1.6. Retained enabled jQuery UI Datepicker and Touch Punch as explicit Composer requirements. Exported the resulting Views configuration updates.

Removed the obsolete Modernizr override and deprecated Twig spaceless filter from the custom theme. Both custom projects passed Upgrade Status. A Composer dry run with the final constraints resolved Drupal 11.4.14 and Drush 13.8.1. The local project was subsequently upgraded to Drupal 11.5.0 on December 12, 2026, with Drush 13.8.1. Database updates completed successfully and DDEV now uses the Drupal 11 project type. The pre-upgrade database backup is stored privately at `../bike-adk-private/pre-drupal11-2026-12-12.sql.gz`.

The full contributed-extension scan reports manual review findings, including contributed PHPStan compatibility findings and deprecated Webform jQuery UI libraries. Resolve these during upgrade testing. Composer resolution establishes dependency compatibility and was followed by a successful local database upgrade. Full editorial and external-integration acceptance testing remains before production deployment.

Production's database dump identifies MySQL 5.7. The installed mysql57 contributed driver must be retained and tested if production stays on that platform, or production database hosting must be upgraded with owner permission. Production web PHP compatibility remains unverified. Uploaded media was outside the requested refresh and local media may differ from production.

Public config and theme integration secrets have been cleared. FSLightbox Pro is supplied privately under its license.

After the Drupal 11 restart, the homepage, event page, road and gravel ride searches, contact form, and login page returned HTTP 200 with rendered forms. Composer validation passed, config sync matched active config, and no database updates remained. External integration submissions and full editorial acceptance testing remain pending.

Visitor acceptance and screenshot checks are now maintained in the Playwright suite described in TESTING.md. The fixture uses normalized image crops and synthetic contact submissions with captured mail. Editorial workflows, exact production crop placement, and external registration/payment services require manual acceptance before deployment.
