<?php

declare(strict_types=1);

namespace Drupal\ban\Command;

use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;

/**
 * Unbans all IP addresses.
 */
#[AsCommand(
  name: 'ban:flush',
  description: 'Unbans all IP addresses.',
  aliases: ['ban:unban-all'],
)]
class FlushCommand extends BanCommandBase {

  /**
   * {@inheritdoc}
   */
  protected function execute(InputInterface $input, OutputInterface $output): int {
    $io = new SymfonyStyle($input, $output);
    $count = $this->banIpManager->unbanAllIps();

    if ($count > 0) {
      $io->success(sprintf('Successfully unbanned %d IP address(es).', $count));
    }
    else {
      $io->info('No IP addresses are currently banned.');
    }

    return Command::SUCCESS;
  }

}
