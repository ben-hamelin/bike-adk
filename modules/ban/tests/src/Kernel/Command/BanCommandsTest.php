<?php

declare(strict_types=1);

namespace Drupal\Tests\ban\Kernel\Command;

use Drupal\ban\BanIpManagerInterface;
use Drupal\ban\Command\BanIpCommand;
use Drupal\ban\Command\FlushCommand;
use Drupal\ban\Command\ListCommand;
use Drupal\ban\Command\UnbanIpCommand;
use Drupal\KernelTests\KernelTestBase;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\Group;
use PHPUnit\Framework\Attributes\RunTestsInSeparateProcesses;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Tester\CommandTester;

/**
 * Tests the ban module console commands.
 */
#[Group('ban')]
#[RunTestsInSeparateProcesses]
#[CoversClass(BanIpCommand::class)]
#[CoversClass(UnbanIpCommand::class)]
#[CoversClass(FlushCommand::class)]
#[CoversClass(ListCommand::class)]
class BanCommandsTest extends KernelTestBase {

  /**
   * {@inheritdoc}
   */
  protected static $modules = ['ban'];

  /**
   * The ban IP manager.
   */
  protected BanIpManagerInterface $banIpManager;

  /**
   * {@inheritdoc}
   */
  protected function setUp(): void {
    if (version_compare(\Drupal::VERSION, '11.4', '<')) {
      $this->markTestSkipped('dr commands require Drupal 11.4 or higher.');
    }
    parent::setUp();
    $this->installSchema('ban', ['ban_ip']);
    $this->banIpManager = $this->container->get(BanIpManagerInterface::class);
  }

  /**
   * Tests the ban:ban command.
   */
  public function testBanIp(): void {
    $tester = new CommandTester(new BanIpCommand($this->banIpManager));

    $code = $tester->execute(['ip' => '192.168.1.1']);
    $this->assertEquals(Command::SUCCESS, $code);
    $this->assertStringContainsString('192.168.1.1 has been banned', $tester->getDisplay());
    $this->assertTrue($this->banIpManager->isBanned('192.168.1.1'));
  }

  /**
   * Tests banning an already banned IP.
   */
  public function testBanIpAlreadyBanned(): void {
    $this->banIpManager->banIp('192.168.1.1');
    $tester = new CommandTester(new BanIpCommand($this->banIpManager));

    $code = $tester->execute(['ip' => '192.168.1.1']);
    $this->assertEquals(Command::SUCCESS, $code);
    $this->assertStringContainsString('already banned', $tester->getDisplay());
  }

  /**
   * Tests banning an invalid IP.
   */
  public function testBanInvalidIp(): void {
    $tester = new CommandTester(new BanIpCommand($this->banIpManager));

    $code = $tester->execute(['ip' => 'not-an-ip']);
    $this->assertEquals(Command::FAILURE, $code);
    $this->assertStringContainsString('not a valid IP address', $tester->getDisplay());
  }

  /**
   * Tests the ban:unban command.
   */
  public function testUnbanIp(): void {
    $this->banIpManager->banIp('192.168.1.1');
    $tester = new CommandTester(new UnbanIpCommand($this->banIpManager));

    $code = $tester->execute(['ip' => '192.168.1.1']);
    $this->assertEquals(Command::SUCCESS, $code);
    $this->assertStringContainsString('192.168.1.1 has been unbanned', $tester->getDisplay());
    $this->assertFalse($this->banIpManager->isBanned('192.168.1.1'));
  }

  /**
   * Tests unbanning an IP that is not banned.
   */
  public function testUnbanIpNotBanned(): void {
    $tester = new CommandTester(new UnbanIpCommand($this->banIpManager));

    $code = $tester->execute(['ip' => '192.168.1.1']);
    $this->assertEquals(Command::SUCCESS, $code);
    $this->assertStringContainsString('not currently banned', $tester->getDisplay());
  }

  /**
   * Tests the ban:flush command.
   */
  public function testFlush(): void {
    $this->banIpManager->banIp('192.168.1.1');
    $this->banIpManager->banIp('192.168.1.2');
    $tester = new CommandTester(new FlushCommand($this->banIpManager));

    $code = $tester->execute([]);
    $this->assertEquals(Command::SUCCESS, $code);
    $this->assertStringContainsString('unbanned 2 IP address', $tester->getDisplay());
    $this->assertFalse($this->banIpManager->isBanned('192.168.1.1'));
    $this->assertFalse($this->banIpManager->isBanned('192.168.1.2'));
  }

  /**
   * Tests the ban:flush command with no bans.
   */
  public function testFlushEmpty(): void {
    $tester = new CommandTester(new FlushCommand($this->banIpManager));

    $code = $tester->execute([]);
    $this->assertEquals(Command::SUCCESS, $code);
    $this->assertStringContainsString('No IP addresses are currently banned', $tester->getDisplay());
  }

  /**
   * Tests the ban:list command.
   */
  public function testList(): void {
    $this->banIpManager->banIp('10.0.0.1');
    $this->banIpManager->banIp('10.0.0.2');
    $tester = new CommandTester(new ListCommand($this->banIpManager));

    $code = $tester->execute([]);
    $this->assertEquals(Command::SUCCESS, $code);
    $display = $tester->getDisplay();
    $this->assertStringContainsString('10.0.0.1', $display);
    $this->assertStringContainsString('10.0.0.2', $display);
  }

  /**
   * Tests the ban:list command with no bans.
   */
  public function testListEmpty(): void {
    $tester = new CommandTester(new ListCommand($this->banIpManager));

    $code = $tester->execute([]);
    $this->assertEquals(Command::SUCCESS, $code);
    $this->assertStringContainsString('No IP addresses are currently banned', $tester->getDisplay());
  }

}
