#!/usr/bin/env node
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkgRoot = path.resolve(__dirname, '..');
const overlayMain = path.join(pkgRoot, 'overlay', 'main.cjs');

function parseArgs(argv) {
  const env = { ...process.env };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if ((arg === '--preset' || arg === '-p') && argv[i + 1]) {
      env.YU_PRESET = argv[++i];
    } else if ((arg === '--interaction' || arg === '-i') && argv[i + 1]) {
      env.YU_INTERACTION = argv[++i];
    } else if ((arg === '--intensity' || arg === '-d') && argv[i + 1]) {
      env.YU_INTENSITY = argv[++i];
    } else if (arg === '--help' || arg === '-h') {
      console.log(`yellow-umbrella — System-wide seasonal screen overlay

Usage:
  npx yellow-umbrella [options]

Options:
  -p, --preset <name>        snow | christmas | new-year | halloween | valentines | diwali | sakura | autumn | fireflies | rain
  -i, --interaction <mode>   repel | attract | swirl | none
  -d, --intensity <number>   0.5 | 1 | 1.5 | 2
  -h, --help                 Show this help message`);
      process.exit(0);
    }
  }
  return env;
}

function resolveElectronBinary() {
  const require = createRequire(import.meta.url);
  const candidates = [
    path.join(pkgRoot, 'overlay', 'node_modules', 'electron'),
    path.join(os.homedir(), '.yellow-umbrella-overlay', 'node_modules', 'electron'),
  ];

  for (const candidate of candidates) {
    try {
      const bin = require(candidate);
      if (typeof bin === 'string' && fs.existsSync(bin)) {
        return bin;
      }
    } catch {
      // Not installed at this candidate
    }
  }

  try {
    const bin = require('electron');
    if (typeof bin === 'string' && fs.existsSync(bin)) {
      return bin;
    }
  } catch {
    // Not installed in current resolution path
  }

  return null;
}

function installElectronOnce() {
  const cacheDir = path.join(os.homedir(), '.yellow-umbrella-overlay');
  fs.mkdirSync(cacheDir, { recursive: true });
  const pkgJsonPath = path.join(cacheDir, 'package.json');
  if (!fs.existsSync(pkgJsonPath)) {
    fs.writeFileSync(
      pkgJsonPath,
      JSON.stringify({ name: 'yellow-umbrella-electron-cache', private: true }, null, 2)
    );
  }

  console.log('Setting up yellow-umbrella desktop overlay (first run only, installing Electron)...');
  const res =
    process.platform === 'win32'
      ? spawnSync('cmd.exe', ['/c', 'npm', 'install', '--no-save', 'electron@^33.2.0'], {
          cwd: cacheDir,
          stdio: 'inherit',
        })
      : spawnSync('npm', ['install', '--no-save', 'electron@^33.2.0'], {
          cwd: cacheDir,
          stdio: 'inherit',
        });

  if (res.status !== 0) {
    console.error('Failed to install Electron for the desktop overlay.');
    process.exit(res.status ?? 1);
  }

  return resolveElectronBinary();
}

const env = parseArgs(process.argv.slice(2));
// Ensure Electron doesn't launch in plain Node.js mode when invoked from IDE terminals
delete env.ELECTRON_RUN_AS_NODE;

let electronBin = resolveElectronBinary();
if (!electronBin) {
  electronBin = installElectronOnce();
}

if (!electronBin) {
  console.error('Could not locate Electron binary.');
  process.exit(1);
}

const child = spawn(electronBin, [overlayMain], {
  env,
  stdio: 'inherit',
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
