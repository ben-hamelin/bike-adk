<?php

/**
 * Load services definition file.
 */
$settings['container_yamls'][] = __DIR__ . '/services.yml';

/**
 * Include the Pantheon-specific settings file.
 *
 * n.b. The settings.pantheon.php file makes some changes
 *      that affect all envrionments that this site
 *      exists in.  Always include this file, even in
 *      a local development environment, to insure that
 *      the site settings remain consistent.
 */
include __DIR__ . "/settings.pantheon.php";

/*
function isSecure() {
  return
    (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' && $_SERVER['HTTPS'] !== 'OFF')
    || $_SERVER['SERVER_PORT'] == 443;
}
*/

// Redirect the no access items to the root.
if (0 === strpos(($_SERVER['REQUEST_URI'] ?? ''), '/no-full-display')) {
  header('HTTP/1.0 301 Moved Permanently');
  header('Location: /');
  exit();
}


// Require www.
if (isset($_SERVER['PANTHEON_ENVIRONMENT']) &&
  ($_SERVER['PANTHEON_ENVIRONMENT'] === 'live') &&
  // Check if Drupal or WordPress is running via command line
  (php_sapi_name() != "cli")) {
  if ($_SERVER['HTTP_HOST'] != 'www.bikeadirondacks.com') {
    header('HTTP/1.0 301 Moved Permanently');
    header('Location: https://www.bikeadirondacks.com'. $_SERVER['REQUEST_URI']);
    exit();
  }
}

// force secure
if (defined('PANTHEON_ENVIRONMENT')) {
  if (PANTHEON_ENVIRONMENT == 'live') {
    if (php_sapi_name() != "cli" && !isSecure()) {
      header('HTTP/1.0 301 Moved Permanently');
      header('Location: https://www.bikeadirondacks.com' . $_SERVER['REQUEST_URI']);
      exit();
    }
  }
}

/**
 * If there is a local settings file, then include it
 */
$local_settings = __DIR__ . "/settings.local.php";
if (file_exists($local_settings)) {
  include $local_settings;
}

// Automatically generated include for settings managed by ddev.
$ddev_settings = dirname(__FILE__) . '/settings.ddev.php';
if (getenv('IS_DDEV_PROJECT') == 'true' && is_readable($ddev_settings)) {
  require $ddev_settings;
}
