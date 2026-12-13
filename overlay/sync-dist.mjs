import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcFile = path.resolve(__dirname, '../dist/index.js');
const destDir = path.resolve(__dirname, 'vendor');
const destFile = path.join(destDir, 'yellow-umbrella.js');

if (!fs.existsSync(srcFile)) {
  console.error('Error: ../dist/index.js not found. Run "npm run build" in the repo root first.');
  process.exit(1);
}

fs.mkdirSync(destDir, { recursive: true });
fs.copyFileSync(srcFile, destFile);
console.log('Synced dist/index.js -> overlay/vendor/yellow-umbrella.js');
