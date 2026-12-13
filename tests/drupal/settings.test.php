<?php
// Loaded only in the isolated bike-adk-test project.
if (getenv('DDEV_PROJECT') !== 'bike-adk-test') {
  throw new \RuntimeException('Test settings require the isolated bike-adk-test project.');
}
$settings['hash_salt'] = 'bike-adk-disposable-acceptance-fixture';
$settings['file_private_path'] = '/tmp/bike-adk-test-private';
$settings['config_sync_directory'] = 'sites/default/config';
$config['system.mail']['interface']['default'] = 'test_mail_collector';
$config['system.mail']['interface']['webform'] = 'test_mail_collector';
$config['system.site']['mail'] = 'site@example.test';
$config['honeypot.settings']['time_limit'] = 0;
$config['recaptcha.settings']['site_key'] = '';
$config['recaptcha.settings']['secret_key'] = '';
$config['automated_cron.settings']['interval'] = 0;
$config['mailchimp.settings']['api_key'] = '';
