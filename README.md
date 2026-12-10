# Bike Adirondacks

Drupal 10 production source snapshot prepared for Drupal 11 development. Uses a repository-root webroot, Composer, and DDEV with PHP 8.3 and MariaDB 10.11.

Run `ddev start`, then `ddev composer install`. Import an authorized database backup with `ddev import-db --file=/path/to/backup.sql.gz`, then run `ddev drush cr`. Database backups and uploaded media are supplied privately. Configuration is in `sites/default/config`.

This public snapshot has fresh history and cleared integration credentials. Restore credentials through private environment settings before using integrations. The theme expects a separately licensed FSLightbox Pro 3.3.4 asset at `themes/custom/bikeadk/plugins/fslightbox-pro-3.3.4/fslightbox.js`. Obtain and install it privately under its license.

Production operations require explicit owner permission. See AGENTS.md for development guidance. This repository currently targets Drupal 10 while upgrade blockers are assessed.

The public theme's legacy Instagram token is cleared. Supply authorized integration settings privately. Production SSH details and the original local work backups are stored outside this repository.
