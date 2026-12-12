<?php

declare(strict_types=1);

namespace Drupal\Tests\ban\Unit;

use Drupal\ban\BanMiddleware;
use Drupal\Core\Site\Settings;
use Drupal\Tests\UnitTestCase;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\HttpKernelInterface;

/**
 * @coversDefaultClass \Drupal\ban\BanMiddleware
 * @group ban
 */
class BanMiddlewareTest extends UnitTestCase {

  /**
   * The mocked wrapped kernel.
   *
   * @var \Symfony\Component\HttpKernel\HttpKernelInterface|\PHPUnit\Framework\MockObject\MockObject
   */
  protected $kernel;

  /**
   * The mocked ban IP manager.
   *
   * @var \Drupal\ban\BanIpManagerInterface|\PHPUnit\Framework\MockObject\MockObject
   */
  protected $banManager;

  /**
   * The tested ban middleware.
   *
   * @var \Drupal\ban\BanMiddleware
   */
  protected $banMiddleware;

  /**
   * {@inheritdoc}
   */
  protected function setUp(): void {
    parent::setUp();

    new Settings(['ban_allowlist' => []]);

    $this->kernel = $this->createMock('Symfony\Component\HttpKernel\HttpKernelInterface');
    $this->banManager = $this->createMock('Drupal\ban\BanIpManagerInterface');
    $this->banMiddleware = new BanMiddleware($this->kernel, $this->banManager);
  }

  /**
   * Tests a banned IP.
   */
  public function testBannedIp(): void {
    $banned_ip = '17.0.0.2';
    $this->banManager->expects($this->once())
      ->method('isBanned')
      ->with($banned_ip)
      ->willReturn(TRUE);

    $this->kernel->expects($this->never())
      ->method('handle');

    $request = Request::create('/test-path');
    $request->server->set('REMOTE_ADDR', $banned_ip);
    $response = $this->banMiddleware->handle($request);

    $this->assertEquals(403, $response->getStatusCode());
  }

  /**
   * Tests an unbanned IP.
   */
  public function testUnbannedIp(): void {
    $unbanned_ip = '18.0.0.2';
    $this->banManager->expects($this->once())
      ->method('isBanned')
      ->with($unbanned_ip)
      ->willReturn(FALSE);

    $request = Request::create('/test-path');
    $request->server->set('REMOTE_ADDR', $unbanned_ip);
    $expected_response = new Response(status: 200);
    $this->kernel->expects($this->once())
      ->method('handle')
      ->with($request, HttpKernelInterface::MAIN_REQUEST, TRUE)
      ->willReturn($expected_response);

    $response = $this->banMiddleware->handle($request);

    $this->assertSame($expected_response, $response);
    $this->assertEquals(200, $response->getStatusCode());
  }

  /**
   * Tests a banned IPv4 that is on the allowlist is not blocked.
   */
  public function testBannedIpv4OnAllowlist(): void {
    $ip = '17.0.0.2';
    new Settings(['ban_allowlist' => [$ip]]);
    $middleware = new BanMiddleware($this->kernel, $this->banManager);

    $this->banManager->expects($this->never())
      ->method('isBanned');

    $request = Request::create('/test-path');
    $request->server->set('REMOTE_ADDR', $ip);
    $expected_response = new Response(status: 200);
    $this->kernel->expects($this->once())
      ->method('handle')
      ->with($request, HttpKernelInterface::MAIN_REQUEST, TRUE)
      ->willReturn($expected_response);

    $response = $middleware->handle($request);

    $this->assertSame($expected_response, $response);
    $this->assertEquals(200, $response->getStatusCode());
  }

  /**
   * Tests a banned IPv6 that is on the allowlist is not blocked.
   */
  public function testBannedIpv6OnAllowlist(): void {
    $ip = '2001:db8::100';
    new Settings(['ban_allowlist' => [$ip]]);
    $middleware = new BanMiddleware($this->kernel, $this->banManager);

    $this->banManager->expects($this->never())
      ->method('isBanned');

    $request = Request::create('/test-path');
    $request->server->set('REMOTE_ADDR', $ip);
    $expected_response = new Response(status: 200);
    $this->kernel->expects($this->once())
      ->method('handle')
      ->with($request, HttpKernelInterface::MAIN_REQUEST, TRUE)
      ->willReturn($expected_response);

    $response = $middleware->handle($request);

    $this->assertSame($expected_response, $response);
    $this->assertEquals(200, $response->getStatusCode());
  }

  /**
   * Tests multiple IPs on the allowlist.
   *
   * We mix IPv4 and IPv6 here to have both cases covered.
   */
  public function testMultipleIpsOnAllowlist(): void {
    $firstAllowedIp = '17.0.0.2';
    $secondAllowedIp = '2001:db8::100';
    $thirdNotAllowedIp = '19.0.0.2';
    new Settings(['ban_allowlist' => [$firstAllowedIp, $secondAllowedIp]]);
    $middleware = new BanMiddleware($this->kernel, $this->banManager);

    // We expect is banned once for the not allowed ip:
    $this->banManager->expects($this->once())
      ->method('isBanned')
      ->with($thirdNotAllowedIp)
      ->willReturn(TRUE);

    $firstRequest = Request::create('/test-path');
    $firstRequest->server->set('REMOTE_ADDR', $firstAllowedIp);
    $firstExpectedResponse = new Response(status: 200);

    $secondRequest = Request::create('/test-path');
    $secondRequest->server->set('REMOTE_ADDR', $secondAllowedIp);
    $secondExpectedResponse = new Response(status: 200);

    $this->kernel->expects($this->exactly(2))
      ->method('handle')
      ->willReturnCallback(function ($request, $type, $catch) use ($firstRequest, $firstExpectedResponse, $secondRequest, $secondExpectedResponse): Response {
        if ($request === $firstRequest) {
          return $firstExpectedResponse;
        }
        if ($request === $secondRequest) {
          return $secondExpectedResponse;
        }
        throw new \InvalidArgumentException('Unexpected request object passed to kernel.');
      });

    // The first and second requests should be.
    $firstResponse = $middleware->handle($firstRequest);
    $this->assertSame($firstExpectedResponse, $firstResponse);
    $this->assertEquals(200, $firstResponse->getStatusCode());

    $secondResponse = $middleware->handle($secondRequest);
    $this->assertSame($secondExpectedResponse, $secondResponse);
    $this->assertEquals(200, $secondResponse->getStatusCode());

    $thirdRequest = Request::create('/test-path');
    $thirdRequest->server->set('REMOTE_ADDR', $thirdNotAllowedIp);
    $thirdResponse = $middleware->handle($thirdRequest);
    $this->assertEquals(403, $thirdResponse->getStatusCode());
  }

  /**
   * Tests a banned IPv4 that falls within an allowed IP range is not blocked.
   */
  public function testBannedIpv4InAllowedRange(): void {
    $ip = '192.168.1.4';
    new Settings(['ban_allowlist' => ['192.168.1.0/24']]);
    $middleware = new BanMiddleware($this->kernel, $this->banManager);

    $this->banManager->expects($this->never())
      ->method('isBanned');

    $request = Request::create('/test-path');
    $request->server->set('REMOTE_ADDR', $ip);
    $expected_response = new Response(status: 200);
    $this->kernel->expects($this->once())
      ->method('handle')
      ->with($request, HttpKernelInterface::MAIN_REQUEST, TRUE)
      ->willReturn($expected_response);

    $response = $middleware->handle($request);

    $this->assertSame($expected_response, $response);
    $this->assertEquals(200, $response->getStatusCode());
  }

  /**
   * Tests a banned IPv6 that falls within an allowed IP range is not blocked.
   */
  public function testBannedIpv6InAllowedRange(): void {
    $ip = '2001:db8::100';
    new Settings(['ban_allowlist' => ['2001:db8::/64']]);
    $middleware = new BanMiddleware($this->kernel, $this->banManager);

    $this->banManager->expects($this->never())
      ->method('isBanned');

    $request = Request::create('/test-path');
    $request->server->set('REMOTE_ADDR', $ip);
    $expected_response = new Response(status: 200);
    $this->kernel->expects($this->once())
      ->method('handle')
      ->with($request, HttpKernelInterface::MAIN_REQUEST, TRUE)
      ->willReturn($expected_response);

    $response = $middleware->handle($request);

    $this->assertSame($expected_response, $response);
    $this->assertEquals(200, $response->getStatusCode());
  }

  /**
   * Tests a banned IP that is not on the allowlist is blocked.
   */
  public function testBannedIpNotOnAllowlist(): void {
    $banned_ip = '17.0.0.2';
    new Settings(['ban_allowlist' => ['10.0.0.1', '192.168.1.0/24', '2001:db8::100', '2001:db8::/64']]);
    $middleware = new BanMiddleware($this->kernel, $this->banManager);

    $this->banManager->expects($this->once())
      ->method('isBanned')
      ->with($banned_ip)
      ->willReturn(TRUE);

    $this->kernel->expects($this->never())
      ->method('handle');

    $request = Request::create('/test-path');
    $request->server->set('REMOTE_ADDR', $banned_ip);
    $response = $middleware->handle($request);

    $this->assertEquals(403, $response->getStatusCode());
  }

}
