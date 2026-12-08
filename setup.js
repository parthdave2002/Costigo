const { spawnSync } = require('node:child_process');
const path = require('node:path');

const apps = ['AI Planner Backend', 'AI Planner Frontend'];
const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';

for (const app of apps) {
  const appPath = path.join(__dirname, app);
  console.log(`\nInstalling dependencies in ${app}...`);

  const result = spawnSync(npmCommand, ['install'], {
    cwd: appPath,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });

  if (result.error) {
    console.error(`Could not install dependencies in ${app}: ${result.error.message}`);
    process.exit(1);
  }

  if (result.status !== 0) {
    console.error(`Dependency installation failed in ${app}.`);
    process.exit(result.status ?? 1);
  }
}

console.log('\nDependencies installed. Start the apps manually in separate terminals:');
console.log('  Backend terminal:');
console.log('    Set-Location "AI Planner Backend"');
console.log('    npm run dev');
console.log('  Frontend terminal:');
console.log('    Set-Location "AI Planner Frontend"');
console.log('    npm run dev');
