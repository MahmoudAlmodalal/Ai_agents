import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const testFiles = [];

function discover(directory) {
  for (const entry of readdirSync(join(root, directory), { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) discover(path);
    else if (entry.isFile() && /\.test\.tsx?$/.test(entry.name)) testFiles.push(path);
  }
}

discover('src');
if (!testFiles.length) {
  console.error('No unit test files were found in src/.');
  process.exit(1);
}

const result = spawnSync(process.execPath, [
  '--import', 'tsx', '--test', ...process.argv.slice(2), ...testFiles.sort(),
], { cwd: root, stdio: 'inherit' });

if (result.error) console.error(result.error.message);
process.exitCode = result.status ?? 1;
