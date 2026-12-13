<?php
if (getenv('DDEV_PROJECT') !== 'bike-adk-test') throw new \RuntimeException('Test project required.');
$db = \Drupal::database();
$definitionCount = (int) $db->select('key_value', 'k')
  ->condition('collection', 'entity.definitions.installed')
  ->condition('name', 'path_alias.entity_type')
  ->countQuery()->execute()->fetchField();
if ($definitionCount !== 1) {
  throw new \RuntimeException('Fixture lacks the installed path_alias schema definition required by upgrade hooks.');
}
$checks = [
  'submissions' => (int) $db->select('webform_submission')->countQuery()->execute()->fetchField(),
  'sessions' => (int) $db->select('sessions')->countQuery()->execute()->fetchField(),
  'private_files' => (int) $db->select('file_managed', 'f')->condition('uri', 'private://%', 'LIKE')->countQuery()->execute()->fetchField(),
  'real_accounts' => (int) $db->select('users_field_data', 'u')->condition('uid', 0, '>')->condition('mail', '%@example.test', 'NOT LIKE')->countQuery()->execute()->fetchField(),
];
foreach (['config_export', 'config_import', 'config_snapshot'] as $table) {
  if ($db->schema()->tableExists($table)) $checks[$table] = (int) $db->select($table)->countQuery()->execute()->fetchField();
}
$secretCount = 0;
$inspect = function ($value, $key = '') use (&$inspect, &$secretCount) {
  if (is_array($value)) {
    foreach ($value as $name => $item) $inspect($item, (string) $name);
  }
  elseif (is_string($value) && $value !== '' && preg_match('/(?:password|api.?key|secret.?key|private.?key|secret|access.?token|refresh.?token|client.?id|merchant.?id|location.?id)$/i', $key)) {
    $secretCount++;
  }
};
$storage = \Drupal::service('config.storage');
foreach ($storage->listAll() as $name) $inspect($storage->read($name));
$checks['secret_values'] = $secretCount;
$checks['unpublished_nodes'] = (int) $db->select('node_field_data', 'n')->condition('status', 0)->countQuery()->execute()->fetchField();
$checks['active_accounts'] = (int) $db->select('users_field_data', 'u')->condition('uid', 0, '>')->condition('status', 1)->countQuery()->execute()->fetchField();
foreach ($checks as $name => $count) {
  if ($count) throw new \RuntimeException("Fixture audit failed: $name ($count)");
}
echo json_encode($checks) . PHP_EOL;
