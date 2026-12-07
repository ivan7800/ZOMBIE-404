// Local equivalent of the blocking web checks in deploy-pages.yml.
// Run from a clean ZOMBIE-404 checkout: node qa-recovery.mjs <expected-commit>
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, openSync, closeSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const expected = process.argv[2];
function git(...args) {
  const r = spawnSync('git', args, { encoding: 'utf8' });
  if (r.error || r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.error?.message ?? r.stderr}`);
  return r.stdout.trim();
}
function verify() {
  if (process.argv.length !== 3 || !/^[a-f0-9]{40}$/i.test(expected ?? '')) throw new Error('Provide the full 40-character expected commit SHA.');
  if (+process.versions.node.split('.')[0] < 22) throw new Error('Node.js 22+ required.');
  if (!existsSync('package-lock.json') || JSON.parse(readFileSync('package.json', 'utf8')).name !== 'zombie-404') throw new Error('Run from the ZOMBIE-404 project root.');
  const sha = git('rev-parse', 'HEAD');
  if (sha !== expected.toLowerCase()) throw new Error(`Wrong HEAD: ${sha}`);
  if (git('status', '--porcelain', '--untracked-files=all')) throw new Error('Use a clean checkout; local changes would invalidate the result.');
  return sha;
}
try {
  const sha = verify();
  const dir = mkdtempSync(join(tmpdir(), 'zombie404-qa-'));
  const report = { sha, node: process.version, platform: process.platform, started: new Date().toISOString(), steps: [], result: 'incomplete', scope: 'web checks only; not a Pages deployment or native certification' };
  const save = () => writeFileSync(join(dir, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  const steps = [
    ['install', ['ci'], true],
    ['audit-production', ['audit', '--omit=dev', '--audit-level=high'], true],
    ['audit-web', ['audit', '--audit-level=high'], true],
    ['audit-native-informative', ['--prefix', 'desktop-tools', 'audit', '--package-lock-only', '--audit-level=moderate'], false],
    ['check', ['run', 'check'], true],
    ['chrome', ['run', 'qa:browser'], true],
  ];
  console.log(`Evidence directory: ${dir}`);
  save();
  for (const [name, args, blocking] of steps) {
    const log = `${name}.log`;
    const fd = openSync(join(dir, log), 'w');
    console.log(`Running ${name}...`);
    let r;
    try {
      // Fixed literal arguments only. Windows npm is a .cmd shim.
      r = spawnSync('npm', args, { shell: process.platform === 'win32', stdio: ['ignore', fd, fd], timeout: 15 * 60 * 1000 });
    } finally { closeSync(fd); }
    const ok = !r.error && r.status === 0;
    report.steps.push({ name, blocking, ok, exitCode: r.status, signal: r.signal, error: r.error?.message ?? null, log });
    save();
    console.log(`${name}: ${ok ? 'PASS' : blocking ? 'FAIL' : 'WARNING'}`);
    if (!ok && blocking) { report.result = 'failed'; break; }
  }
  if (report.result !== 'failed') report.result = 'passed';
  report.finalHead = git('rev-parse', 'HEAD');
  report.workingTreeAfter = git('status', '--porcelain', '--untracked-files=all');
  if (report.finalHead !== sha) report.result = 'failed';
  report.finished = new Date().toISOString();
  save();
  console.log(`Result: ${report.result}; evidence: ${dir}`);
  process.exitCode = report.result === 'passed' ? 0 : 1;
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
