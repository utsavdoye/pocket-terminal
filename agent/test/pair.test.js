// pair.js: an update (the installer runs "pair.js --if-none") must not pair the same phone again.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync, spawn } = require('child_process');
const ok = (name, v, info) => { console.log((v ? '✓ ' : '✗ ') + name); if (!v) { process.exitCode = 1; if (info) console.log('   ' + info); } };
const PAIR = path.join(__dirname, '..', 'pair.js');

const home = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-pair-'));
fs.writeFileSync(path.join(home, 'direct.json'), JSON.stringify({ name: 'Mac', devices: [{ id: 'a1', name: 'My iPhone', added: Date.now() }] }));
const r = spawnSync(process.execPath, [PAIR, '--if-none'], { encoding: 'utf8', timeout: 10000, env: { ...process.env, POCKET_HOME: home, POCKET_VIA_NPX: '1' } });
ok('pair --if-none with a phone paired: says so, shows no QR code, exits at once', r.status === 0 && /Paired with My iPhone/.test(r.stdout) && /npx pocket-terminal pair/.test(r.stdout) && !/Scan|#join=/.test(r.stdout), r.stdout + r.stderr);
ok('and keeps the phone list as it was', JSON.parse(fs.readFileSync(path.join(home, 'direct.json'), 'utf8')).devices.length === 1);

const empty = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-pair-'));
const p = spawn(process.execPath, [PAIR, '--if-none', '--print-link'], { env: { ...process.env, POCKET_HOME: empty } });
let out = ''; p.stdout.on('data', (d) => { out += d; });
const t = setTimeout(() => p.kill(), 8000);
let said = false;
const done = () => { if (said) return; said = true; clearTimeout(t); p.kill(); ok('pair --if-none with no phone: starts pairing (a one-time link)', /^LINK .*#join=/m.test(out), out); };
p.stdout.on('data', () => { if (/^LINK /m.test(out)) done(); });
p.on('exit', () => { if (!/^LINK /m.test(out)) done(); });

// "npx pocket-terminal open" against an older agent (it hangs up on "terminals"): says to update, no confusing error.
if (process.platform !== 'win32') {
  const net = require('net');
  const old = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-old-'));
  fs.writeFileSync(path.join(old, 'ctl.token'), 'tok', { mode: 0o600 });
  const srv = net.createServer((c) => c.once('data', () => c.destroy())).listen(path.join(old, 'ctl.sock'), () => {
    const o = spawn(process.execPath, [path.join(__dirname, '..', 'run.js'), '--open'], { env: { ...process.env, POCKET_HOME: old } });
    let txt = ''; o.stdout.on('data', (d) => { txt += d; });
    const t2 = setTimeout(() => o.kill(), 8000);
    o.on('exit', (code) => { clearTimeout(t2); srv.close(); ok('open with an older agent: says to update first', code === 1 && /older/.test(txt) && /npx pocket-terminal@latest/.test(txt), txt); });
  });
}
