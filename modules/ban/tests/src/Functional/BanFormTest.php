<?php

declare(strict_types=1);

namespace Drupal\Tests\ban\Functional;

use Drupal\Core\Session\AccountInterface;
use Drupal\Tests\BrowserTestBase;

/**
 * Tests various behaviors related to UI and admin Form.
 *
 * @group ban
 */
class BanFormTest extends BrowserTestBase {

  /**
   * {@inheritdoc}
   */
  protected static $modules = [
    'ban',
    'help',
  ];

  /**
   * A user with authenticated permissions.
   *
   * @var \Drupal\Core\Session\AccountInterface
   */
  protected AccountInterface $user;

  /**
   * {@inheritdoc}
   */
  protected $defaultTheme = 'stark';

  /**
   * {@inheritdoc}
   */
  protected function setUp(): void {
    parent::setUp();

    $this->config('system.site')->set('page.front', '/test-page')->save();
    $this->user = $this->drupalCreateUser([]);
    $this->drupalLogin($this->rootUser);
  }

  /**
   * Tests unbanning multiple IP addresses via the UI.
   */
  public function testUnbanning(): void {
    // Create user.
    $admin_user = $this->drupalCreateUser(['ban IP addresses']);
    $this->drupalLogin($admin_user);
    $session = $this->assertSession();
    $page = $this->getSession()->getPage();
    // Create five IP addresses to test the unbanning on.
    $edit = [];
    $ipAddresses = ['1.2.3.4', '11.22.33.44', '123.123.123.123', '111.111.111.111', '222.222.222.222'];
    $this->drupalGet('admin/config/people/ban');
    foreach ($ipAddresses as $ipAddress) {
      $edit['ip'] = $ipAddress;
      $this->submitForm($edit, 'edit-submit');
    }
    // Check that all IP addresses are in the list.
    foreach ($ipAddresses as $ipAddress) {
      $session->pageTextContains($ipAddress);
    }
    // Remove the first and third IP address via the checkboxes and check the
    // list again:
    $page->checkField('edit-ban-ip-banning-table-0');
    $page->checkField('edit-ban-ip-banning-table-2');
    $page->pressButton('edit-delete');
    // Redirection to the unban confirmation form. Check that only the
    // selected IP addresses are being deleted:
    $session->statusCodeEquals(200);
    $session->pageTextContains('1.2.3.4');
    $session->pageTextNotContains('11.22.33.44');
    $session->pageTextNotContains('123.123.123.123');
    $session->pageTextContains('111.111.111.111');
    $session->pageTextNotContains('222.222.222.222');
    $page->pressButton('edit-submit');
    // The IP addresses are deleted now and we are on the list page again. Check
    // that the deleted IP addresses are gone:
    $session->statusCodeEquals(200);
    $session->pageTextNotContains('1.2.3.4');
    $session->pageTextContains('11.22.33.44');
    $session->pageTextContains('123.123.123.123');
    $session->pageTextNotContains('111.111.111.111');
    $session->pageTextContains('222.222.222.222');
  }

  /**
   * Tests that IP addresses on the "ban_allowlist" setting can't be banned.
   */
  public function testAllowlist(): void {
    $settings['settings']['ban_allowlist'] = (object) [
      'value' => ['10.0.0.0/24'],
      'required' => TRUE,
    ];
    $this->writeSettings($settings);

    $this->drupalLogin($this->drupalCreateUser(['ban IP addresses']));
    $session = $this->assertSession();
    $this->drupalGet('admin/config/people/ban');
    // The allowlist is listed on the form:
    $session->pageTextContains('10.0.0.0/24');

    // An IP address in the allowlisted subnet can't be banned:
    $this->submitForm(['ip' => '10.0.0.5'], 'edit-submit');
    $session->pageTextContains('The IP address 10.0.0.5 is on the allowlist. Remove it from the allowlist before banning it.');
    $this->assertFalse($this->container->get('ban.ip_manager')->isBanned('10.0.0.5'));

    // An IP address outside of the allowlist can still be banned:
    $this->submitForm(['ip' => '10.0.1.5'], 'edit-submit');
    $session->pageTextNotContains('is on the allowlist');
    $this->assertTrue($this->container->get('ban.ip_manager')->isBanned('10.0.1.5'));
  }

}
