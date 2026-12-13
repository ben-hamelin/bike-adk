<?php
if (getenv('DDEV_PROJECT') !== 'bike-adk-test') {
  throw new \RuntimeException('Refusing to change a non-test database.');
}
// These changes belong only to the disposable database, after config import.
$factory = \Drupal::configFactory();
$mail = $factory->getEditable('system.mail');
$interfaces = array_fill_keys(array_keys($mail->get('interface') ?? []), 'test_mail_collector');
$interfaces['default'] = 'test_mail_collector';
$mail->set('interface', $interfaces)->save();
// Fixture photos are downsized; production pixel-coordinate crops cannot be reused.
$cropStorage = \Drupal::entityTypeManager()->getStorage('crop');
$cropStorage->delete($cropStorage->loadMultiple());
foreach ($factory->listAll('captcha.captcha_point.') as $name) {
  $factory->getEditable($name)->set('status', FALSE)->save();
}
foreach (\Drupal::entityTypeManager()->getStorage('webform')->loadMultiple() as $webform) {
  foreach ($webform->getHandlers() as $handler) {
    if ($handler->getPluginId() === 'email') {
      $configuration = $handler->getConfiguration();
      $configuration['settings']['to_mail'] = 'contact@example.test';
      $configuration['settings']['cc_mail'] = '';
      $configuration['settings']['bcc_mail'] = '';
      $handler->setConfiguration($configuration);
    }
    else {
      $handler->disable();
    }
  }
  $webform->save();
}
\Drupal::state()->set('system.test_mail_collector', []);
// Start the error check at the end of setup, not at the historical log contents.
\Drupal::database()->truncate('watchdog')->execute();
echo "Test-only CAPTCHA, handlers, and local mail capture configured.\n";
