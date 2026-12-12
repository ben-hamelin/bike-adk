# Ban Module

The Ban module allows administrators to ban visits to their site from individual
IP addresses. This is typically used to block spam or malicious traffic.

## Features

- **IP Banning**: Administrators can manually add IP addresses to the ban list
from the administrative interface.
- **Middleware**: The module intercepts requests early in the Drupal bootstrap
process via HTTP middleware, ensuring that banned IPs are blocked efficiently
with a `403 Forbidden` response.
- **CLI Commands**: Manage banned IPs from the command line via `dr` (Drupal
  11.4+) or Drush (13.7+): `ban:ban`, `ban:unban`, `ban:list`, `ban:flush`.

## IP-Allowlist

To prevent certain IP addresses from ever being banned (e.g., your static
company IP or a specific server), you can define an **allowlist** in your site's
`settings.php` file. 

Add the following to your `settings.php`:

```php
$settings['ban_allowlist'] = [
  '192.168.1.100', // A single IP address
  '10.0.0.0/24',   // A subnet range
  '2001:db8::100', // A single IPv6 address
  '2001:db8:abcd::/48', // An IPv6 subnet range
];
```

**Caution**: These IPs are permanently allow-listed. Traffic from these
addresses will never be restricted or blocked by the ban module.

## Administration

To manage banned IPs through the UI, navigate to
**Configuration > People > IP address bans** (`/admin/config/people/ban`).

You must have the "ban IP addresses" permission to access this page.
