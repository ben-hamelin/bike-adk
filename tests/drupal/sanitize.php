<?php
// Run against a private, disposable clone before exporting a fixture.
if (getenv('DDEV_PROJECT') !== 'bike-adk-test') {
  throw new \RuntimeException('Fixture sanitization requires bike-adk-test.');
}
$database = \Drupal::database();
$manager = \Drupal::entityTypeManager();
$factory = \Drupal::configFactory();
// Remove submissions and credentials stored outside configuration.
foreach (['webform_submission_data', 'webform_submission', 'sessions', 'watchdog', 'queue', 'protected_pages', 'users_data', 'key_value_expire', 'captcha_sessions', 'honeypot_user', 'config_export', 'config_import', 'config_snapshot'] as $table) {
  if ($database->schema()->tableExists($table)) $database->truncate($table)->execute();
}
// Installed entity/schema definitions and update registries are required by upgrade hooks.
$migrationCollections = [
  'system.schema',
  'post_update',
  'core.equivalent_updates',
  'entity.definitions.installed',
  'entity.storage_schema.sql',
  'entity.definitions.bundle_field_map',
];
$database->delete('key_value')->condition('collection', $migrationCollections, 'NOT IN')->execute();
foreach ($database->schema()->findTables('cache%') as $table) $database->truncate($table)->execute();
foreach ($manager->getStorage('user')->loadMultiple() as $user) {
  if (!$user->id()) continue;
  $user->setUsername('fixture-user-' . $user->id());
  $user->setEmail('user-' . $user->id() . '@example.test');
  if ($user->hasField('init')) $user->set('init', 'user-' . $user->id() . '@example.test');
  $user->setPassword(bin2hex(random_bytes(32)));
  $user->block();
  foreach ($user->getFields() as $field) {
    if (!$field->getFieldDefinition()->getFieldStorageDefinition()->isBaseField()) $field->setValue([]);
  }
  $user->save();
}
foreach (['node', 'media', 'comment', 'block_content'] as $type) {
  if (!$manager->hasDefinition($type)) continue;
  $storage = $manager->getStorage($type);
  foreach ($storage->loadMultiple() as $entity) {
    if (method_exists($entity, 'isPublished') && !$entity->isPublished()) {
      $entity->delete();
      continue;
    }
    if ($entity->hasField('uid')) $entity->set('uid', 0);
    if ($entity->hasField('revision_uid')) $entity->set('revision_uid', 0);
    $entity->save();
    if (method_exists($storage, 'revisionIds')) {
      foreach ($storage->revisionIds($entity) as $revision) {
        if ((string) $revision !== (string) $entity->getRevisionId()) $storage->deleteRevision($revision);
      }
    }
  }
}
// Replace secret scalar configuration and personal email addresses recursively.
$clean = function ($value, $key = '') use (&$clean) {
  if (is_array($value)) {
    foreach ($value as $name => $item) $value[$name] = $clean($item, (string) $name);
    return $value;
  }
  if (!is_string($value)) return $value;
  if (preg_match('/(?:password|api.?key|secret.?key|private.?key|secret|access.?token|refresh.?token|client.?id|merchant.?id|location.?id)$/i', $key)) return '';
  $value = preg_replace('/[A-Z0-9._%+\-]+@[A-Z0-9.\-]+\.[A-Z]{2,}/i', 'fixture@example.test', $value);
  return $value;
};
foreach ($factory->listAll() as $name) {
  $config = $factory->getEditable($name);
  if (stripos($name, 'commerce') !== FALSE) { $config->delete(); continue; }
  $config->setData($clean($config->getRawData()))->save();
}
// Build an allowlist from published content references. Include paragraphs and their revisions.
$files = [];
$seen = [];
$visit = function ($entity) use (&$visit, &$files, &$seen) {
  if (!$entity instanceof \Drupal\Core\Entity\ContentEntityInterface) return;
  $identity = $entity->getEntityTypeId() . ':' . $entity->id() . ':' . ($entity->getRevisionId() ?? '');
  if (isset($seen[$identity])) return;
  $seen[$identity] = TRUE;
  if (in_array($entity->getEntityTypeId(), ['user', 'webform_submission'])) return;
  if (method_exists($entity, 'isPublished') && !$entity->isPublished()) return;
  if ($entity->getEntityTypeId() === 'file') {
    $uri = $entity->getFileUri();
    if (str_starts_with($uri, 'public://')) $files[] = substr($uri, 9);
    return;
  }
  foreach ($entity->referencedEntities() as $referenced) $visit($referenced);
};
foreach (['node', 'taxonomy_term', 'block_content'] as $type) {
  foreach ($manager->getStorage($type)->loadMultiple() as $entity) $visit($entity);
}
$allowed = array_unique($files);
foreach ($manager->getStorage('file')->loadMultiple() as $file) {
  $uri = $file->getFileUri();
  if (!str_starts_with($uri, 'public://') || !in_array(substr($uri, 9), $allowed)) {
    // Remove only the record. Source media lives outside this disposable workspace.
    $database->delete('file_managed')->condition('fid', $file->id())->execute();
    continue;
  }
  $file->setOwnerId(0);
  $file->set('filename', basename($uri));
  $file->save();
}
file_put_contents(DRUPAL_ROOT . '/.ddev/fixture-media.json', json_encode(array_values($allowed), JSON_PRETTY_PRINT));
foreach ($database->schema()->findTables('cache%') as $table) $database->truncate($table)->execute();
$database->truncate('watchdog')->execute();
echo "Sanitized accounts, submissions, credentials, private content, revisions, and file records.\n";
