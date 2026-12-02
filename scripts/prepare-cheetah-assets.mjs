import { access, copyFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { createReadStream } from 'node:fs';
import { createGunzip } from 'node:zlib';
import { Writable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const projectRoot = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const target = path.join(projectRoot, 'public', 'cheetah', 'mesh.bin.gz');
async function exists(file) { try { await access(file); return true; } catch { return false; } }
async function validGzip(file) {
  try {
    const size = (await stat(file)).size;
    if (size < 100) return false;
    await pipeline(createReadStream(file), createGunzip(), new Writable({ write(_chunk, _encoding, done) { done(); } }));
    return true;
  } catch { return false; }
}
function roots() {
  const home = os.homedir();
  return [...new Set([path.join(home, 'Downloads'), path.join(home, 'Desktop'), path.join(home, 'OneDrive', 'Downloads'), path.join(home, 'OneDrive', 'Desktop'), process.env.OneDrive ? path.join(process.env.OneDrive, 'Downloads') : '', process.env.OneDrive ? path.join(process.env.OneDrive, 'Desktop') : ''].filter(Boolean))];
}
async function findLocalMesh() {
  const skip = new Set(['node_modules', '.git', 'appdata', 'windows', '$recycle.bin', '.cache', '.npm']);
  for (const base of roots()) {
    if (!(await exists(base))) continue;
    const todo = [base];
    while (todo.length) {
      const dir = todo.pop();
      let entries;
      try { entries = await readdir(dir, { withFileTypes: true }); } catch { continue; }
      for (const entry of entries) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) { if (!skip.has(entry.name.toLowerCase())) todo.push(full); }
        else if (/^mesh.*\.bin\.gz$/i.test(entry.name) && await validGzip(full)) return full;
      }
    }
  }
  return null;
}

if (await exists(target) && await validGzip(target)) {
  console.log('Original cheetah mesh found and validated.');
  process.exit(0);
}
const found = await findLocalMesh();
if (found) {
  await copyFile(found, target);
  console.log(`Original cheetah mesh copied from: ${found}`);
  process.exit(0);
}
console.log('Original mesh.bin.gz not found. The built-in procedural wireframe cheetah will be used; no download is required.');
process.exit(0);
