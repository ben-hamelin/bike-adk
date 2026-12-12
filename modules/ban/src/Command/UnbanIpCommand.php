<?php

declare(strict_types=1);

namespace Drupal\ban\Command;

use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputArgument;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;

/**
 * Unbans an IP address.
 */
#[AsCommand(
  name: 'ban:unban',
  description: 'Unbans an IP address.',
)]
class UnbanIpCommand extends BanCommandBase {

  /**
   * {@inheritdoc}
   */
  protected function configure(): void {
    $this->addArgument('ip', InputArgument::REQUIRED, 'The IP address to unban.');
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

    if (!$this->banIpManager->isBanned($ip)) {
      $io->warning(sprintf('The IP address %s is not currently banned.', $ip));
      return Command::SUCCESS;
    }

    $this->banIpManager->unbanIp($ip);
    $io->success(sprintf('The IP address %s has been unbanned.', $ip));
    return Command::SUCCESS;
  }

}
