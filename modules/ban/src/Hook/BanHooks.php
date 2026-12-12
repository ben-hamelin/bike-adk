<?php

namespace Drupal\ban\Hook;

use Drupal\Component\Utility\Html;
use Drupal\Core\StringTranslation\StringTranslationTrait;
use Drupal\Core\Routing\RouteMatchInterface;
use Drupal\Core\Hook\Attribute\Hook;

/**
 * Hook implementations for ban.
 */
class BanHooks {
  use StringTranslationTrait;

  /**
   * Implements hook_help().
   */
  #[Hook('help')]
  public function help(string $route_name, RouteMatchInterface $route_match): ?string {
    switch ($route_name) {
      case 'help.page.ban':
        $readmePath = dirname(__DIR__, 2) . '/README.md';
        $text = file_get_contents($readmePath);
        if ($text) {
          return '<pre>' . Html::escape($text) . '</pre>';
        }

      case 'ban.admin_page':
        return '<p>' . $this->t('IP addresses listed here are banned from your site. Banned addresses are completely forbidden from accessing the site and instead see a brief message explaining the situation.') . '</p>';
    }
    return NULL;
  }

}
