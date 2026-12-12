<?php

declare(strict_types=1);

namespace Drupal\ban\Command;

use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Helper\Table;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;

/**
 * Lists all banned IP addresses.
 */
#[AsCommand(
  name: 'ban:list',
  description: 'Lists all banned IP addresses.',
)]
class ListCommand extends BanCommandBase {

  /**
   * {@inheritdoc}
   */
  protected function execute(InputInterface $input, OutputInterface $output): int {
    $io = new SymfonyStyle($input, $output);
    $banned_ips = $this->banIpManager->findAll();
    $rows = [];

    foreach ($banned_ips as $ban) {
      $rows[] = [$ban->iid, $ban->ip];
    }

    if (empty($rows)) {
      $io->info('No IP addresses are currently banned.');
      return Command::SUCCESS;
    }

    $table = new Table($output);
    $table->setHeaders(['Ban ID', 'IP Address']);
    $table->setRows($rows);
    $table->render();

    return Command::SUCCESS;
  }

}
