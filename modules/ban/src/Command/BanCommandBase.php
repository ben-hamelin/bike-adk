<?php

declare(strict_types=1);

namespace Drupal\ban\Command;

use Drupal\ban\BanIpManagerInterface;
use Symfony\Component\Console\Command\Command;

/**
 * Base class for ban console commands.
 */
abstract class BanCommandBase extends Command {

  public function __construct(
    protected BanIpManagerInterface $banIpManager,
  ) {
    parent::__construct();
  }

}
