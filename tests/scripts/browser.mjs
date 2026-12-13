import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { root, runtime, workspace, run, health, ddev } from './environment.mjs';

const mode = process.argv[2] || 'acceptance';
if (!existsSync(join(runtime, 'environment.json'))) throw new Error('Run npm run test:prepare first.');
const state = JSON.parse(readFileSync(join(runtime, 'environment.json')));
if (state.workspace !== workspace) throw new Error('Prepared workspace differs from the selected workspace.');
const pin = JSON.parse(readFileSync(join(root, 'tests/fixture.json')));
if (state.fixture !== pin.release || state.manifestSha256 !== pin.manifestSha256) throw new Error('Fixture pin changed. Run npm run test:prepare before reusing this workspace.');
const version = JSON.parse(readFileSync(join(root, 'package.json'))).devDependencies['@playwright/test'];
const args = ['run', '--rm', '--init', '--ipc=host', '--ulimit=core=0', `--platform=linux/${process.arch === 'arm64' ? 'arm64' : 'amd64'}`,
  '--network=ddev-bike-adk-test_default', '-v', `${root}:/work`, '-w', '/work',
  '-e', 'PLAYWRIGHT_BASE_URL=http://ddev-bike-adk-test-web', '-e', 'BIKE_TEST_DISPOSABLE=1',
  '-e', `CI=${process.env.CI || ''}`, '-e', 'PLAYWRIGHT_HTML_OPEN=never'];
if (mode === 'ui') args.push('-p', '127.0.0.1:9323:9323');
args.push(`mcr.microsoft.com/playwright:v${version}-noble`, 'npx', 'playwright', 'test');
if (mode === 'acceptance') args.push('--project=smoke', '--project=chromium', '--project=mobile', '--project=firefox', '--project=webkit', '--project=visual-desktop', '--project=visual-mobile');
else if (mode.startsWith('visual')) args.push('--project=visual-desktop', '--project=visual-mobile');
else if (mode === 'ui') args.push('--ui', '--ui-host=0.0.0.0', '--ui-port=9323');
else throw new Error(`Unknown mode: ${mode}`);
if (mode === 'visual-update') args.push('--update-snapshots');
run('docker', args);
health();

if (mode === 'acceptance') ddev(['drush', 'php:script', 'tests/drupal/verify-mail.php']);
