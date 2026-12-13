import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync, readdirSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const runtime = join(root, '.test-runtime');
export const workspace = resolve(process.env.BIKE_TEST_WORKSPACE || join(homedir(), '.cache', 'bike-adk-acceptance', 'site'));
const pin = JSON.parse(readFileSync(join(root, 'tests/fixture.json')));
export function run(command, args, cwd = root, capture = false) {
  return execFileSync(command, args, { cwd, stdio: capture ? 'pipe' : 'inherit', encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}
export function ddev(args, capture = false) { return run('ddev', args, workspace, capture); }
function hash(file) { return createHash('sha256').update(readFileSync(file)).digest('hex'); }
function assertTestProject() {
  const config = readFileSync(join(workspace, '.ddev/config.yaml'), 'utf8');
  if (!/^name: bike-adk-test$/m.test(config) || workspace === root) {
    throw new Error('Refusing to operate outside the isolated bike-adk-test workspace.');
  }
}
function getFixture() {
  const fixture = resolve(process.env.BIKE_TEST_FIXTURE || join(homedir(), '.cache', 'bike-adk-acceptance', 'fixture'));
  if (!existsSync(join(fixture, 'manifest.json'))) {
    mkdirSync(dirname(fixture), { recursive: true });
    run('git', ['clone', '--depth=1', '--branch', pin.release,
      `git@github.com:${pin.repository}.git`, fixture]);
  }
  const manifestFile = join(fixture, 'manifest.json');
  if (existsSync(join(fixture, '.git')) && hash(manifestFile) !== pin.manifestSha256) {
    run('git', ['fetch', '--depth=1', 'origin', 'tag', pin.release], fixture);
    run('git', ['checkout', '--detach', pin.release], fixture);
  }
  if (hash(manifestFile) !== pin.manifestSha256) throw new Error('Fixture manifest checksum mismatch.');
  const manifest = JSON.parse(readFileSync(manifestFile));
  for (const [file, checksum] of Object.entries(manifest.files)) {
    if (resolve(fixture, file).startsWith(fixture + '/') && hash(join(fixture, file)) === checksum) continue;
    throw new Error(`Fixture file checksum mismatch: ${file}`);
  }
  return { fixture, manifest };
}
function copySource() {
  mkdirSync(workspace, { recursive: true });
  // Copy current tracked and untracked source, including unstaged edits, not Git history or ignored private data.
  const names = run('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], root, true).split('\0');
  const files = [...new Set(names)].filter(name => name && existsSync(join(root, name)) &&
    !/^(\.ddev\/|sites\/default\/settings|sites\/default\/files\/|vendor\/|node_modules\/|\.test-runtime\/)/.test(name));
  const listing = join(runtime, 'source-list');
  writeFileSync(listing, files.join('\n') + '\n');
  // Empty only the known disposable source tree, retaining DDEV's project identity.
  for (const name of readdirSync(workspace)) {
    if (name !== '.ddev') rmSync(join(workspace, name), { recursive: true, force: true });
  }
  run('rsync', ['-a', '--files-from=' + listing, root + '/', workspace + '/']);
  mkdirSync(join(workspace, '.ddev'), { recursive: true });
  writeFileSync(join(workspace, '.ddev/config.yaml'),
    'name: bike-adk-test\ntype: drupal11\ndocroot: .\nphp_version: "8.3"\nwebserver_type: nginx-fpm\ndatabase:\n  type: mariadb\n  version: "10.11"\nnodejs_version: "24"\ncomposer_version: "2"\nperformance_mode: none\n');
  mkdirSync(join(workspace, 'sites/default'), { recursive: true });
  writeFileSync(join(workspace, 'sites/default/settings.php'),
    "<?php\nrequire __DIR__ . '/settings.ddev.php';\nrequire DRUPAL_ROOT . '/tests/drupal/settings.test.php';\n");
}
export function health() {
  assertTestProject();
  const status = JSON.parse(ddev(['drush', 'status', '--format=json'], true));
  if (!String(status['drupal-version']).startsWith('11.') || status.bootstrap !== 'Successful') {
    throw new Error('Drupal 11 did not bootstrap successfully.');
  }
  const updates = JSON.parse(ddev(['drush', 'updatedb:status', '--format=json'], true).trim() || '{}');
  if (Object.keys(updates).length) throw new Error('Database updates remain pending.');
  const errors = ddev(['drush', 'sql:query', 'SELECT COUNT(*) FROM watchdog WHERE severity <= 3'], true).trim();
  if (errors !== '0') throw new Error(`Drupal recorded ${errors} errors. Inspect the isolated watchdog log.`);
}
function prepare() {
  mkdirSync(runtime, { recursive: true });
  // A prior test workspace is reusable only after its identity has been verified.
  if (existsSync(workspace) && readdirSync(workspace).length) assertTestProject();
  const { fixture, manifest } = getFixture();
  copySource();
  assertTestProject();
  ddev(['start']);
  ddev(['composer', 'install', '--no-interaction']);
  const database = process.argv.includes('--upgrade') ? 'database-d10.sql.gz' : 'database.sql.gz';
  if (!manifest.files[database]) throw new Error(`Fixture does not provide ${database}`);
  ddev(['import-db', '--file=' + join(fixture, database)]);
  run('tar', ['-xzf', join(fixture, 'media.tar.gz'), '-C', workspace]);
  ddev(['drush', 'updatedb', '-y']);
  ddev(['drush', 'php:script', 'tests/drupal/audit.php']);
  ddev(['drush', 'config:import', '-y']);
  // Verify source configuration before applying deliberate test-only overrides.
  ddev(['drush', 'php:script', 'tests/drupal/verify-config.php']);
  ddev(['drush', 'php:script', 'tests/drupal/prepare.php']);
  ddev(['drush', 'cr']);
  writeFileSync(join(runtime, 'environment.json'), JSON.stringify({ workspace, baseURL: 'http://ddev-bike-adk-test-web', fixture: pin.release }));
  health();
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv[2] === 'prepare') prepare();
  else if (process.argv[2] === 'health') health();
  else throw new Error('Expected prepare or health.');
}
