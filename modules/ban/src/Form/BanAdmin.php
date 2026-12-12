<?php

namespace Drupal\ban\Form;

use Drupal\Core\DependencyInjection\AutowireTrait;
use Drupal\Core\Form\FormBase;
use Drupal\ban\BanIpManagerInterface;
use Drupal\Core\Form\FormStateInterface;
use Drupal\Core\Site\Settings;
use Drupal\Core\Url;
use Drupal\Core\TempStore\PrivateTempStoreFactory;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Symfony\Component\HttpFoundation\IpUtils;

/**
 * Displays banned IP addresses.
 *
 * @internal
 */
class BanAdmin extends FormBase {

  use AutowireTrait;

  /**
   * Constructs a new BanAdmin object.
   *
   * @param \Drupal\ban\BanIpManagerInterface $ipManager
   *   The ban IP manager.
   * @param \Drupal\Core\TempStore\PrivateTempStoreFactory $tempStoreFactory
   *   The tempstore factory.
   */
  public function __construct(
    protected BanIpManagerInterface $ipManager,
    protected PrivateTempStoreFactory $tempStoreFactory,
  ) {}

  /**
   * {@inheritdoc}
   */
  public static function create(ContainerInterface $container): self {
    return new static(
      $container->get('ban.ip_manager'),
      $container->get('tempstore.private'),
    );
  }

  /**
   * {@inheritdoc}
   */
  public function getFormId() {
    return 'ban_ip_form';
  }

  /**
   * {@inheritdoc}
   *
   * @param array $form
   *   A nested array form elements comprising the form.
   * @param \Drupal\Core\Form\FormStateInterface $form_state
   *   The current state of the form.
   * @param string $default_ip
   *   (optional) IP address to be passed on to
   *   \Drupal::formBuilder()->getForm() for use as the default value of the IP
   *   address form field.
   */
  public function buildForm(array $form, FormStateInterface $form_state, $default_ip = '') {
    $options = [];
    $header = [
      'address' => $this->t('Banned IP addresses'),
      'operations' => $this->t('Operations'),
    ];
    $result = $this->ipManager->findAll();
    foreach ($result as $ip) {
      $row = [];
      $row['address'] = $ip->ip;
      $links = [];
      $links['delete'] = [
        'title' => $this->t('Unban'),
        'url' => Url::fromRoute('ban.delete', ['ban_id' => $ip->iid]),
      ];
      $row['operations'] = [
        'data' => [
          '#type' => 'operations',
          '#links' => $links,
        ],
      ];
      $options[] = $row;
    }

    $form['allowlist_wrapper'] = [
      '#type' => 'details',
      '#title' => $this->t('IP allowlist'),
      '#description' => $this->t('IP addresses / subnet ranges in this list will never be blocked. They are defined in settings.php. For further information visit the help page or read the README.'),
      '#open' => FALSE,
      '#weight' => 0,
    ];

    $allowlist = Settings::get('ban_allowlist', []);

    if (!empty($allowlist)) {
      $form['allowlist_wrapper']['allowlist'] = [
        '#theme' => 'item_list',
        '#items' => $allowlist,
      ];
    }
    else {
      $form['allowlist_wrapper']['allowlist'] = [
        // Use the same style as tableselect's #empty:
        '#markup' => '<div class="empty message">' . $this->t('No IP addresses / subnet ranges defined in <code>ban_allowlist</code> setting.') . '</div>',
      ];
    }

    $form['banned_ips_wrapper'] = [
      '#type' => 'details',
      '#title' => $this->t('Banned IP addresses'),
      '#open' => TRUE,
      '#weight' => 10,
    ];

    $form['banned_ips_wrapper']['ban_ip_banning_table'] = [
      '#type' => 'tableselect',
      '#header' => $header,
      '#options' => $options,
      '#empty' => $this->t('No blocked IP addresses.'),
    ];

    if (!empty($options)) {
      $form['banned_ips_wrapper']['delete'] = [
        '#type' => 'submit',
        '#value' => $this->t('Unban selected IPs'),
        '#name' => 'submit_delete',
      ];
    }

    $form['add_ip_wrapper'] = [
      '#type' => 'details',
      '#title' => $this->t('Ban IP address'),
      '#open' => TRUE,
      '#weight' => 20,
    ];

    $form['add_ip_wrapper']['ip'] = [
      '#title' => $this->t('IP address to ban'),
      '#type' => 'textfield',
      '#size' => 48,
      '#maxlength' => 40,
      '#default_value' => $default_ip,
      '#description' => $this->t('Enter a valid IPv4 or IPv6 address to ban.<br />Subnet ranges are not supported (for performance reasons).'),
    ];
    $form['add_ip_wrapper']['actions'] = ['#type' => 'actions'];
    $form['add_ip_wrapper']['actions']['submit'] = [
      '#type' => 'submit',
      '#value' => $this->t('Add to ban'),
      '#name' => 'submit_add',
    ];

    return $form;
  }

  /**
   * {@inheritdoc}
   */
  public function validateForm(array &$form, FormStateInterface $form_state) {
    // If there is no triggering element for whatever reason, return early
    // (mostly needed for phpstan):
    if ($form_state->getTriggeringElement() === NULL) {
      return;
    }
    if ($form_state->getTriggeringElement()['#name'] === 'submit_add') {
      $ip = trim($form_state->getValue('ip'));
      if ($this->ipManager->isBanned($ip)) {
        $form_state->setErrorByName('ip', $this->t('This IP address is already banned.'));
      }
      elseif ($ip == $this->getRequest()->getClientIP()) {
        $form_state->setErrorByName('ip', $this->t('You may not ban your own IP address.'));
      }
      elseif (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_RES_RANGE) == FALSE) {
        $form_state->setErrorByName('ip', $this->t('Enter a valid IP address.'));
      }
      elseif (IpUtils::checkIp($ip, Settings::get('ban_allowlist', []))) {
        $form_state->setErrorByName('ip', $this->t('The IP address %ip is on the allowlist. Remove it from the allowlist before banning it.', ['%ip' => $ip]));
      }
    }
    elseif ($form_state->getTriggeringElement()['#name'] === 'submit_delete') {
      $tableSelectArray = $form_state->getValue('ban_ip_banning_table');
      if (reset($tableSelectArray) === 0) {
        $form_state->setErrorByName('delete', $this->t('There were no selected IP addresses to unban.'));
      }
    }
  }

  /**
   * {@inheritdoc}
   */
  public function submitForm(array &$form, FormStateInterface $form_state) {
    // If there is no triggering element for whatever reason, return early
    // (mostly needed for phpstan):
    if ($form_state->getTriggeringElement() === NULL) {
      return;
    }
    if ($form_state->getTriggeringElement()['#name'] === 'submit_add') {
      $ip = trim($form_state->getValue('ip'));
      $this->ipManager->banIp($ip);
      $this->messenger()->addStatus($this->t('The IP address %ip has been banned.', ['%ip' => $ip]));
      $form_state->setRedirect('ban.admin_page');
    }
    elseif ($form_state->getTriggeringElement()['#name'] === 'submit_delete') {
      $tableSelectArray = $form_state->getValue('ban_ip_banning_table');
      $tableSelectOptions = $form['banned_ips_wrapper']['ban_ip_banning_table']['#options'];
      $selectedIps = [];
      foreach ($tableSelectArray as $key => $value) {
        // Make sure that unchecked checkboxes (0) aren't written to the array.
        if ($value !== 0) {
          $selectedIps[] = $tableSelectOptions[$key]['address'];
        }
      }
      $this->tempStoreFactory->get('ban_ip_delete_multiple')->set('selected_ips', $selectedIps);
      $form_state->setRedirect('ban.delete.multiple');
    }
  }

}
