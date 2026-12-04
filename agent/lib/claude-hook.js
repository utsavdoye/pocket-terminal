// The Claude Code hook ("npx pocket-terminal claude on") names Node.js by its full path.
// Homebrew's real path has the version in it, and the next "brew upgrade" deletes it.

const fs = require('fs');

const ours = (h) => h && typeof h.command === 'string' && h.command.includes('hook.js') && h.command.includes('.pocket-terminal');

// Homebrew keeps a link without the version in it (…/opt/node/bin/node): use it when it is the same program.
function stableNode(exe) {
  const m = /^(.*)\/Cellar\/([^/]+)\/[^/]+\/bin\/node$/.exec(exe);
  if (!m) return exe;
  const link = `${m[1]}/opt/${m[2]}/bin/node`;
  try { return fs.realpathSync(link) === fs.realpathSync(exe) ? link : exe; } catch { return exe; }
}

// Our hook in Claude Code's settings file: null = not there, true = every file it names exists, false = one is gone.
function hookWorks(file) {
  let hooks; try { hooks = JSON.parse(fs.readFileSync(file, 'utf8')).hooks; } catch { return null; }
  const cmds = Object.values(hooks || {}).flatMap((ev) => (Array.isArray(ev) ? ev : [])).flatMap((g) => (g && g.hooks) || []).filter(ours).map((h) => h.command);
  if (!cmds.length) return null;
  return cmds.every((c) => [...c.matchAll(/"([^"]+)"/g)].every((m) => fs.existsSync(m[1])));
}

module.exports = { ours, stableNode, hookWorks };
