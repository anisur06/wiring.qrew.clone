const { spawnSync, spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const rootDir = path.resolve(__dirname, '..');
const nextAppDir = path.join(rootDir, 'next-app');
const nextBin = path.join(nextAppDir, 'node_modules', 'next', 'dist', 'bin', 'next');
const mode = process.argv[2] || 'start';
const port = String(process.env.PORT || 3000);

function getLocalEnv() {
  const env = { ...process.env };
  delete env.GITHUB_ACTIONS;
  delete env.NEXT_EXPORT;
  delete env.NEXT_PUBLIC_BASE_PATH;
  return env;
}

function ensureDependencies() {
  if (fs.existsSync(nextBin)) return;
  const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const result = spawnSync(npmCmd, ['install'], {
    cwd: nextAppDir,
    stdio: 'inherit',
    env: getLocalEnv(),
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function needsServerBuild() {
  const dotNext = path.join(nextAppDir, '.next');
  const buildId = path.join(dotNext, 'BUILD_ID');
  const exportDetail = path.join(dotNext, 'export-detail.json');
  const routesManifest = path.join(dotNext, 'routes-manifest.json');

  if (!fs.existsSync(buildId) || fs.existsSync(exportDetail)) {
    return true;
  }

  try {
    const manifest = JSON.parse(fs.readFileSync(routesManifest, 'utf8'));
    if (manifest.basePath) return true;
  } catch {
    return true;
  }

  return false;
}

function runNextSync(args) {
  const result = spawnSync(process.execPath, [nextBin, ...args], {
    cwd: nextAppDir,
    stdio: 'inherit',
    env: getLocalEnv(),
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function runNextServe(args) {
  const child = spawn(process.execPath, [nextBin, ...args], {
    cwd: nextAppDir,
    stdio: 'inherit',
    env: getLocalEnv(),
  });
  child.on('exit', (code, signal) => {
    if (signal) {
      process.kill(process.pid, signal);
      return;
    }
    process.exit(code ?? 0);
  });
}

ensureDependencies();

if (mode === 'dev') {
  runNextServe(['dev', '-p', port]);
} else if (mode === 'build') {
  runNextSync(['build']);
} else {
  if (needsServerBuild()) {
    runNextSync(['build']);
  }
  runNextServe(['start', '-p', port]);
}
