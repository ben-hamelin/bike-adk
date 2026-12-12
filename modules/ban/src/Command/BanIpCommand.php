<?php

declare(strict_types=1);

namespace Drupal\ban\Command;

use Drupal\Core\Site\Settings;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputArgument;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;
use Symfony\Component\HttpFoundation\IpUtils;

/**
 * Bans an IP address.
 */
#[AsCommand(
  name: 'ban:ban',
  description: 'Bans an IP address.',
)]
class BanIpCommand extends BanCommandBase {

  /**
   * {@inheritdoc}
   */
  protected function configure(): void {
    $this->addArgument('ip', InputArgument::REQUIRED, 'The IP address to ban.');
  }

  /**
   * {@inheritdoc}
   */
  protected function execute(InputInterface $input, OutputInterface $output): int {
    $io = new SymfonyStyle($input, $output);
    $ip = $input->getArgument('ip');

    if (!filter_var($ip, FILTER_VALIDATE_IP)) {
      $io->error(sprintf('The value "%s" is not a valid IP address.', $ip));
      return Command::FAILURE;
    }

    $allowList = Settings::get('ban_allowlist', []);
    if (IpUtils::checkIp($ip, $allowList)) {
      $io->warning(sprintf('The IP address %s is on the allowlist. Remove it first before banning.', $ip));
      return Command::FAILURE;
    }

    if ($this->banIpManager->isBanned($ip)) {
      $io->warning(sprintf('The IP address %s is already banned.', $ip));
      return Command::SUCCESS;
    }

    $this->banIpManager->banIp($ip);
    $io->success(sprintf('The IP address %s has been banned.', $ip));
    return Command::SUCCESS;
  }

}
