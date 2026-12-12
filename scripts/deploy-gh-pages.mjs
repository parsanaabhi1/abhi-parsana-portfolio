import { execFileSync } from 'node:child_process';
import { existsSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = process.cwd();
const gitDir = resolve(root, '.git');
const distDir = resolve(root, 'dist');

if (!existsSync(distDir)) {
  console.error('dist/ directory not found. Run "npm run build" first.');
  process.exit(1);
}

const nojekyllPath = join(distDir, '.nojekyll');
if (!existsSync(nojekyllPath)) {
  writeFileSync(nojekyllPath, '');
}

const headSha = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
const tempIndex = join(tmpdir(), `gh-pages-index-${process.pid}-${Date.now()}`);

function git(args, env = process.env) {
  return execFileSync('git', args, { cwd: root, env, encoding: 'utf8' }).trim();
}

try {
  const indexEnv = { ...process.env, GIT_INDEX_FILE: tempIndex };
  git(['--git-dir', gitDir, '--work-tree', distDir, 'add', '-A'], indexEnv);
  const treeSha = git(['--git-dir', gitDir, 'write-tree'], indexEnv);
  const commitSha = git(['--git-dir', gitDir, 'commit-tree', treeSha, '-m', `Deploy ${headSha} to GitHub Pages`]);
  git(['push', 'origin', `${commitSha}:refs/heads/gh-pages`, '--force']);
  console.log(`Deployed ${headSha} (${commitSha.slice(0, 7)}) to origin/gh-pages.`);
} finally {
  rmSync(tempIndex, { force: true });
}
