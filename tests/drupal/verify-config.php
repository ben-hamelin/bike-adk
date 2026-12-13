<?php
$canonical = function ($value) use (&$canonical) {
  if (!is_array($value)) return $value;
  foreach ($value as &$item) $item = $canonical($item);
  if (!array_is_list($value)) ksort($value, SORT_STRING);
  return $value;
};
$active = \Drupal::service('config.storage');
$source = \Drupal::service('config.storage.sync');
foreach (array_unique(array_merge($active->listAll(), $source->listAll())) as $name) {
  if ($canonical($active->read($name)) !== $canonical($source->read($name))) {
    throw new \RuntimeException('Imported configuration differs from source: ' . $name);
  }
}
echo "Active configuration matches source values and list order.\n";
