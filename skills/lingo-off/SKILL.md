---
name: lingo-off
description: Temporarily disable Code Lingo language learning
allowed-tools: ["Read", "Write"]
---

Temporarily disable Code Lingo language learning.

1. Read `~/.claude/code-lingo.json`
2. If the file doesn't exist, tell the user there's nothing to disable
3. Set `enabled` to `false` and write back
4. Confirm: "Code Lingo disabled. Use /lingo-on to re-enable."
