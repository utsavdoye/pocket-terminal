// The chat view: Claude Code's log turned into chat lines, only from Claude Code's own folder.
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-chat-'));
process.env.CLAUDE_CONFIG_DIR = path.join(tmp, 'claude');
const proj = path.join(tmp, 'claude', 'projects', '-my-app'); fs.mkdirSync(proj, { recursive: true });
const { items, okFile, follow, isOff, setOff } = require('../lib/chat');
const L = (o) => JSON.stringify(o) + '\n';

// What shows, and what doesn't.
assert.deepStrictEqual(items(L({ type: 'user', message: { content: 'fix the login bug' } })), [{ who: 'you', t: 'fix the login bug' }]);
assert.deepStrictEqual(items(L({ type: 'assistant', message: { content: [{ type: 'thinking', thinking: 'hmm' }, { type: 'text', text: 'On it.' }, { type: 'tool_use', name: 'Bash', input: { command: 'npm test' } }] } })),
  [{ who: 'claude', t: 'On it.' }, { who: 'tool', t: 'Run: npm test' }]);
for (const hidden of [
  { type: 'user', isMeta: true, message: { content: 'caveat' } },
  { type: 'user', message: { content: '<command-name>/model</command-name>' } },
  { type: 'user', message: { content: [{ type: 'tool_result', content: 'secret output' }] } },
  { type: 'assistant', isSidechain: true, message: { content: [{ type: 'text', text: 'a subagent' }] } },
  { type: 'file-history-snapshot' },
]) assert.deepStrictEqual(items(L(hidden)), [], JSON.stringify(hidden));
assert.deepStrictEqual(items('not json'), []);
assert.strictEqual(items(L({ type: 'assistant', message: { content: [{ type: 'text', text: 'x'.repeat(9000) }] } }))[0].t.length, 4001);
console.log('✓ chat: your words, Claude\'s replies and its tools; not its thinking, tool output or hidden notes');

// Only Claude Code's own logs can be read.
const log = path.join(proj, 'abc.jsonl'); fs.writeFileSync(log, '');
assert.strictEqual(okFile(log), fs.realpathSync(log));
fs.writeFileSync(path.join(tmp, 'other.jsonl'), '');
assert.strictEqual(okFile(path.join(tmp, 'other.jsonl')), null);
assert.strictEqual(okFile(path.join(proj, '..', '..', '..', 'other.jsonl')), null);
assert.strictEqual(okFile(path.join(proj, 'notes.txt')), null);
assert.strictEqual(okFile(path.join(proj, 'gone.jsonl')), null);
console.log('✓ chat: reads only Claude Code\'s own log files');

// The off switch.
assert.strictEqual(isOff(tmp), false); setOff(tmp, true); assert.strictEqual(isOff(tmp), true); setOff(tmp, false); assert.strictEqual(isOff(tmp), false);
console.log('✓ chat: off and on again');

// Live: the chat so far, then each new line once it is whole.
fs.writeFileSync(log, L({ type: 'user', message: { content: 'hello' } }));
const got = [];
const f = follow(log, (it, first) => got.push({ it, first }));
setTimeout(() => {
  fs.appendFileSync(log, JSON.stringify({ type: 'assistant', message: { content: [{ type: 'text', text: 'Hi!' }] } }).slice(0, 20)); // half a line
  setTimeout(() => {
    fs.appendFileSync(log, JSON.stringify({ type: 'assistant', message: { content: [{ type: 'text', text: 'Hi!' }] } }).slice(20) + '\n');
    setTimeout(() => {
      f.stop();
      assert.deepStrictEqual(got, [{ it: [{ who: 'you', t: 'hello' }], first: true }, { it: [{ who: 'claude', t: 'Hi!' }], first: false }]);
      let bad = null; follow(path.join(proj, 'gone.jsonl'), (it, first) => { bad = { it, first }; });
      setTimeout(() => { assert.deepStrictEqual(bad, { it: null, first: true }); fs.rmSync(tmp, { recursive: true, force: true }); console.log('✓ chat: live, a line at a time, half-written lines wait'); }, 200);
    }, 2300);
  }, 1300);
}, 300);
