#!/usr/bin/env node
// "npx pocket-terminal run <command>": runs the command in a Pocket Terminal session.
// It shows right here, in this window, as usual, and on your phone too. Close this window or
// walk away: it keeps running, and your phone carries on (questions and all).
//
// "npx pocket-terminal open [N]": the other way round. A terminal already running in Pocket
// Terminal (say, Claude Code you started on the phone) opens here too: the same live screen in
// both places, and you can type in either. Without N it lists them and asks which.

const os = require('os');
const path = require('path');
const readline = require('readline');
const { connect, lines } = require('./lib/local');

const DIR = process.env.POCKET_HOME || path.join(os.homedir(), '.pocket-terminal');
const args = process.argv.slice(2);
const OPEN = args[0] === '--open';
const NOT_RUNNING = 'Pocket Terminal is not running on this computer. Start it with:  npx pocket-terminal';
const size = () => ({ cols: process.stdout.columns || 80, rows: process.stdout.rows || 24 });

// One answer from the agent (the list of terminals).
const ask = (msg) => new Promise((resolve, reject) => connect(DIR, msg).then((c) => { lines(c, (m) => { resolve(m); c.end(); }); c.on('close', () => resolve(null)); }, reject));

async function pick() {
  const r = await ask({ t: 'terminals' });
  if (!r) { console.log('The Pocket Terminal running on this computer is older and can\'t do this yet. Update it first:\n\n  npx pocket-terminal@latest\n\nthen run this again.'); process.exit(1); } // an older agent hangs up on a request it doesn't know
  const list = (r && r.list) || [];
  if (!list.length) { console.log('No terminals are running in Pocket Terminal. Start one on your phone, or here:  npx pocket-terminal run claude'); process.exit(0); }
  const nice = (t) => `${t.program || 'Shell'}${t.folder ? '  ' + t.folder : ''}  (${t.state})`;
  const n = Number(args[1]);
  if (n >= 1 && n <= list.length) return list[n - 1].id;
  list.forEach((t, i) => console.log(`${i + 1}. ${nice(t)}`));
  if (args[1]) { console.log(`\nThere is no number ${args[1]}. Pick one from the list.`); process.exit(1); }
  if (list.length === 1) return list[0].id;
  if (!process.stdin.isTTY) { console.log('\nOpen one with:  npx pocket-terminal open <number>'); process.exit(0); }
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const a = await new Promise((res) => rl.question('\nWhich one? Type its number: ', res)); rl.close();
  const i = Number(a);
  if (!(i >= 1 && i <= list.length)) { console.log('Nothing opened.'); process.exit(1); }
  return list[i - 1].id;
}

(async () => {
  let c;
  try {
    if (OPEN) c = await connect(DIR, { t: 'open', id: await pick(), ...size() });
    else {
      const cmd = args.join(' ').trim() || (process.platform === 'win32' ? 'powershell.exe -NoLogo' : (process.env.SHELL || '/bin/bash') + ' -l');
      c = await connect(DIR, { t: 'run', cmd, cwd: process.cwd(), env: process.env, ...size() });
    }
  } catch {
    console.error(NOT_RUNNING);
    process.exit(1);
  }
  const dim = (s) => (process.stderr.isTTY ? `\x1b[2m${s}\x1b[0m` : s);
  process.stderr.write(dim(OPEN ? '⧉ The same terminal as on your phone. Close this window anytime: it keeps running.\n' : '⧉ Also live on your phone (⋯ → Agents & terminals). Close this window anytime: it keeps running.\n'));
  const tty = process.stdin.isTTY;
  if (tty) process.stdin.setRawMode(true);
  process.stdin.resume();
  process.stdin.on('data', (d) => c.write(JSON.stringify({ t: 'i', d: d.toString('utf8') }) + '\n'));
  process.stdout.on('resize', () => c.write(JSON.stringify({ t: 'r', ...size() }) + '\n'));
  let code = 0;
  lines(c, (m) => {
    if (m.t === 'o') process.stdout.write(m.d);
    else if (m.t === 'exit') { code = m.code | 0; c.end(); }
    else if (m.t === 'error') { process.stderr.write(m.error + '\n'); code = 1; c.end(); }
  });
  const done = () => { if (tty) try { process.stdin.setRawMode(false); } catch {} process.exit(code); };
  c.on('close', done); c.on('error', done);
})();
