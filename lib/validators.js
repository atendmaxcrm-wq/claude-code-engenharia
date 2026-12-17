'use strict';
function nodeOk() { return Number(process.versions.node.split('.')[0]) >= 18; }
// root + defaultMode bypassPermissions: a CLI recusa abrir sem IS_SANDBOX=1.
function precisaSandbox() {
  return typeof process.getuid === 'function' && process.getuid() === 0 && process.env.IS_SANDBOX !== '1' && !process.env.CLAUDE_CODE_BUBBLEWRAP;
}
module.exports = { nodeOk, precisaSandbox };
