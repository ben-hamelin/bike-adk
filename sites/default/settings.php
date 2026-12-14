<?php
$settings['config_sync_directory'] = 'sites/default/config';
$settings['hash_salt'] = getenv('DRUPAL_HASH_SALT') ?: 'local-development-only';
if (getenv('IS_DDEV_PROJECT') === 'true' && is_readable(__DIR__ . '/settings.ddev.php')) {
  require __DIR__ . '/settings.ddev.php';
  if (getenv('DDEV_PROJECT') === 'bike-adk') {
    $config['config_split.config_split.local']['status'] = TRUE;
  }
}
if (is_readable(__DIR__ . '/settings.local.php')) {
  require __DIR__ . '/settings.local.php';
}
