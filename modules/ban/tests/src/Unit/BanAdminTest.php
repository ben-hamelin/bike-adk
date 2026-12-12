<?php

declare(strict_types=1);

namespace Drupal\Tests\ban\Unit;

use Drupal\ban\BanIpManagerInterface;
use Drupal\ban\Form\BanAdmin;
use Drupal\Core\Form\FormStateInterface;
use Drupal\Core\Messenger\MessengerInterface;
use Drupal\Core\Routing\UrlGeneratorInterface;
use Drupal\Core\Site\Settings;
use Drupal\Core\TempStore\PrivateTempStoreFactory;
use Drupal\Tests\UnitTestCase;
use Symfony\Component\DependencyInjection\ContainerInterface;
use PHPUnit\Framework\MockObject\MockObject;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\RequestStack;

/**
 * Tests the BanAdmin form.
 *
 * @coversDefaultClass \Drupal\ban\Form\BanAdmin
 * @group ban
 */
class BanAdminTest extends UnitTestCase {

  /**
   * Tests various user input to confirm correct validation.
   *
   * @covers ::validateForm
   * @dataProvider providerIpValidation
   */
  public function testIpValidation(string $ip, bool $isBanned, ?string $error): void {
    new Settings([]);
    $manager = $this->getIpManagerMock();
    $manager->expects($this->once())
      ->method('isBanned')
      ->with($ip)
      ->willReturn($isBanned);

    $formObject = new BanAdmin($manager, $this->getTempStoreMock());
    $formObject->setStringTranslation($this->getStringTranslationStub());
    $formObject->setRequestStack($this->getRequestStackMock());

    $formState = $this->createMock(FormStateInterface::class);
    $formState->expects($this->any())
      ->method('getValue')
      ->with('ip')
      ->willReturn($ip);
    $formState->expects($this->any())
      ->method('getTriggeringElement')
      ->willReturn([
        '#name' => 'submit_add',
      ]);

    if ($error === NULL) {
      $formState->expects($this->never())
        ->method('setErrorByName');
    }
    else {
      $formState->expects($this->once())
        ->method('setErrorByName')
        ->with('ip', $error);
    }

    $form = [];
    $formObject->validateForm($form, $formState);
  }

  /**
   * Tests that IP addresses on the "ban_allowlist" setting can't be banned.
   *
   * @covers ::validateForm
   * @dataProvider providerAllowlistValidation
   */
  public function testAllowlistValidation(array $settings, string $ip, bool $expectError): void {
    new Settings($settings);

    $manager = $this->getIpManagerMock();
    $manager->expects($this->once())
      ->method('isBanned')
      ->with($ip)
      ->willReturn(FALSE);

    $formObject = new BanAdmin($manager, $this->getTempStoreMock());
    $formObject->setStringTranslation($this->getStringTranslationStub());
    $formObject->setRequestStack($this->getRequestStackMock());

    $formState = $this->createMock(FormStateInterface::class);
    $formState->expects($this->any())
      ->method('getValue')
      ->with('ip')
      ->willReturn($ip);
    $formState->expects($this->any())
      ->method('getTriggeringElement')
      ->willReturn([
        '#name' => 'submit_add',
      ]);

    if ($expectError) {
      $formState->expects($this->once())
        ->method('setErrorByName')
        ->with('ip', 'The IP address <em class="placeholder">' . $ip . '</em> is on the allowlist. Remove it from the allowlist before banning it.');
    }
    else {
      $formState->expects($this->never())
        ->method('setErrorByName');
    }

    $form = [];
    $formObject->validateForm($form, $formState);
  }

  /**
   * Data provider for testAllowlistValidation().
   */
  public static function providerAllowlistValidation(): array {
    return [
      'ip on the allowlist' => [
        ['ban_allowlist' => ['10.0.0.5']],
        '10.0.0.5',
        TRUE,
      ],
      'ip in an allowlisted subnet' => [
        ['ban_allowlist' => ['10.0.0.0/24']],
        '10.0.0.5',
        TRUE,
      ],
      'ipv6 in an allowlisted subnet' => [
        ['ban_allowlist' => ['2001:db8::/64']],
        '2001:db8::1',
        TRUE,
      ],
      'ip not on the allowlist' => [
        ['ban_allowlist' => ['10.0.0.0/24']],
        '10.0.1.5',
        FALSE,
      ],
      'no allowlist' => [
        [],
        '10.0.0.5',
        FALSE,
      ],
      // Only "ban_allowlist" is used, like in BanMiddleware and buildForm():
      'unrelated allowlist setting' => [
        ['allowlist' => ['10.0.0.0/24']],
        '10.0.0.5',
        FALSE,
      ],
    ];
  }

  /**
   * Test form submission.
   */
  public function testSubmit(): void {
    $ip = '1.2.3.4';

    $manager = $this->getIpManagerMock();
    $manager->expects($this->once())
      ->method('banIp')
      ->with($ip);

    $messenger = $this->createMock(MessengerInterface::class);
    $messenger->expects($this->once())->method('addStatus');

    $formObject = new BanAdmin($manager, $this->getTempStoreMock());
    $formObject->setStringTranslation($this->getStringTranslationStub());
    $formObject->setMessenger($messenger);

    $formState = $this->createMock(FormStateInterface::class);
    $formState->expects($this->any())
      ->method('getValue')
      ->with('ip')
      ->willReturn($ip);
    $formState->expects($this->any())
      ->method('getTriggeringElement')
      ->willReturn([
        '#name' => 'submit_add',
      ]);

    $form = [];
    $formObject->submitForm($form, $formState);
  }

  /**
   * Test passing an IP address as a route parameter.
   *
   * @covers ::buildForm
   */
  public function testRouteParameter(): void {
    new Settings([]);

    $urlGenerator = $this->createMock(UrlGeneratorInterface::class);
    $urlGenerator->expects($this->any())
      ->method('generateFromRoute')
      ->willReturnCallback(function (string $name, array $parameters = [], array $options = [], bool $collectBubbleableMetadata = FALSE): string {
        if ($name === 'help.page' && ($parameters['name'] ?? '') === 'ban') {
          return '/admin/help/ban';
        }
        $this->fail('Unexpected generateFromRoute() for route ' . $name);
      });

    $container = $this->createMock(ContainerInterface::class);
    $container->expects($this->any())
      ->method('get')
      ->willReturnCallback(function (string $id) use ($urlGenerator) {
        if ($id === 'url_generator') {
          return $urlGenerator;
        }
        return NULL;
      });
    \Drupal::setContainer($container);

    $ip = '1.2.3.4';
    $formObject = new BanAdmin($this->getIpManagerMock(), $this->getTempStoreMock());
    $formObject->setStringTranslation($this->getStringTranslationStub());
    $formState = $this->createMock(FormStateInterface::class);
    $form = $formObject->buildForm([], $formState, $ip);
    $this->assertSame($ip, $form['add_ip_wrapper']['ip']['#default_value']);
  }

  /**
   * Data provider for testIpValidation().
   */
  public static function providerIpValidation(): array {
    return [
      'valid ip' => ['1.2.3.3', FALSE, NULL],
      'already blocked' => ['1.2.3.3', TRUE, 'This IP address is already banned.'],
      'reserved ip' => ['255.255.255.255', FALSE, 'Enter a valid IP address.'],
      'fqdn' => ['test.example.com', FALSE, 'Enter a valid IP address.'],
      'empty' => ['', FALSE, 'Enter a valid IP address.'],
      'client ip' => ['127.0.0.1', FALSE, 'You may not ban your own IP address.'],
    ];
  }

  /**
   * Get a request stack with a dummy IP.
   */
  protected function getRequestStackMock(): RequestStack {
    $request = $this->createMock(Request::class);
    $request->expects($this->any())
      ->method('getClientIp')
      ->willReturn('127.0.0.1');

    $requestStack = $this->createMock(RequestStack::class);
    $requestStack->expects($this->any())
      ->method('getCurrentRequest')
      ->willReturn($request);

    return $requestStack;
  }

  /**
   * Get the mocked IP manager service.
   */
  protected function getIpManagerMock(): BanIpManagerInterface&MockObject {
    $manager = $this->createMock(BanIpManagerInterface::class);
    $manager->expects($this->any())
      ->method('findAll')
      ->willReturn([]);
    return $manager;
  }

  /**
   * Get the mocked Temp Store service.
   *
   * @return \Drupal\Core\TempStore\PrivateTempStoreFactory|\PHPUnit\Framework\MockObject\MockObject
   *   The mocked temp store service.
   */
  protected function getTempStoreMock(): PrivateTempStoreFactory&MockObject {
    $tempStore = $this->createMock(PrivateTempStoreFactory::class);
    $tempStore->expects($this->any())
      ->method('get')
      ->willReturn(NULL);
    return $tempStore;
  }

}
