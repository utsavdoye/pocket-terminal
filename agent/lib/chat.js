// The chat view: what you and Claude Code said in a session running outside Pocket Terminal (its
// own window, VS Code, the desktop app). Read-only, live. It comes from Claude Code's own log on
// this computer (~/.claude/projects/…/<session>.jsonl, the path its hooks give us), and goes only
// to your paired phone over the same end-to-end encrypted link as your terminals. Never logged,
// never kept. Turn it off: npx pocket-terminal chat off

const fs = require('fs');
const fsp = fs.promises;
const os = require('os');
const path = require('path');

const MAX_ITEMS = 300, MAX_TEXT = 4000, MAX_READ = 8 << 20;

const offFile = (dir) => path.join(dir, 'chat-off');
const isOff = (dir) => fs.existsSync(offFile(dir));
function setOff(dir, off) { if (off) fs.writeFileSync(offFile(dir), '', { mode: 0o600 }); else try { fs.unlinkSync(offFile(dir)); } catch {} }

// Only Claude Code's own logs, nothing else on this computer (the path comes from a hook).
function okFile(f) {
  try {
    const root = fs.realpathSync(path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'projects'));
    const real = fs.realpathSync(String(f));
    return real.startsWith(root + path.sep) && real.endsWith('.jsonl') ? real : null;
  } catch { return null; }
}

// One short line saying what a tool does ("Run: npm test", "Edit ~/app/main.js").
function describe(tool, input = {}) {
  const short = (s, n = 160) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const file = (p) => short(String(p || '').replace(os.homedir(), '~'), 120);
  switch (tool) {
    case 'Bash': return `Run: ${short(input.command)}`;
    case 'Edit': case 'MultiEdit': return `Edit ${file(input.file_path)}`;
    case 'Write': return `Write ${file(input.file_path)}`;
    case 'NotebookEdit': return `Edit notebook ${file(input.notebook_path)}`;
    case 'WebFetch': return `Open ${short(input.url, 120)}`;
    case 'WebSearch': return `Search the web: ${short(input.query, 120)}`;
    default: return `Use ${short(tool, 60)}${input && typeof input === 'object' && Object.keys(input).length ? ': ' + short(JSON.stringify(input), 120) : ''}`;
  }
}

// What Claude Code adds to your turn on its own (slash commands, task notices…): not your words.
const HIDDEN = /^\s*<(command-|local-command|task-notification|system-reminder|bash-|user-prompt-submit-hook)/;

// One log line → chat items: { who: 'you' | 'claude' | 'tool', t: text }.
function items(line) {
  let o; try { o = JSON.parse(line); } catch { return []; }
  if ((o.type !== 'user' && o.type !== 'assistant') || o.isMeta || o.isSidechain || o.isCompactSummary) return [];
  const c = o.message && o.message.content, out = [];
  const add = (who, t) => { t = String(t || '').trim(); if (t) out.push({ who, t: t.length > MAX_TEXT ? t.slice(0, MAX_TEXT) + '…' : t }); };
  for (const b of typeof c === 'string' ? [{ type: 'text', text: c }] : Array.isArray(c) ? c : []) {
    if (b.type === 'text' && o.type === 'user') { if (!HIDDEN.test(b.text)) add('you', String(b.text).replace(/<\/?pasted_content[^>]*>/g, '')); }
    else if (b.type === 'text') add('claude', b.text);
    else if (b.type === 'tool_use' && o.type === 'assistant') add('tool', describe(b.name, b.input));
  }
  return out;
}

// The chat so far (its last MAX_ITEMS), then whatever is added, checked every second.
// send(items, first): items is null if the log can't be read.
function follow(file, send) {
  let at = 0, first = true, stopped = false, t = null;
  (async () => {
    while (!stopped) {
      try {
        const st = await fsp.stat(file);
        if (st.size < at) at = 0; // a new log in its place
        if (first && st.size - at > MAX_READ) at = st.size - MAX_READ; // shortcut: a huge log shows its last 8 MB only
        let got = [];
        if (st.size > at) {
          const buf = Buffer.alloc(st.size - at), fh = await fsp.open(file, 'r');
          try { await fh.read(buf, 0, buf.length, at); } finally { await fh.close(); }
          const end = buf.lastIndexOf(10); // whole lines only: the last one may still be being written
          if (end >= 0) { at += end + 1; got = buf.subarray(0, end).toString('utf8').split('\n').flatMap(items); }
        }
        if (stopped) return;
        if (first) send(got.slice(-MAX_ITEMS), true); else if (got.length) send(got, false);
        first = false;
      } catch { if (first && !stopped) { send(null, true); return; } }
      await new Promise((r) => { t = setTimeout(r, 1000); });
    }
  })();
  return { stop: () => { stopped = true; clearTimeout(t); } };
}

module.exports = { follow, items, okFile, describe, isOff, setOff };
