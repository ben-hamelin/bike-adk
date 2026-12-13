<?php
if (getenv('DDEV_PROJECT') !== 'bike-adk-test') throw new \RuntimeException('Test project required.');
$messages = \Drupal::state()->get('system.test_mail_collector', []);
if (count($messages) < 4) throw new \RuntimeException('Expected captured contact mail from all four browser projects.');
foreach ($messages as $message) {
  if (!str_contains($message['to'], '@example.test')) throw new \RuntimeException('Captured mail used an unexpected recipient.');
}
echo count($messages) . " synthetic contact messages captured locally.\n";
