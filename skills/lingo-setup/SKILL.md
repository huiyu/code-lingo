---
name: lingo-setup
description: Set up Code Lingo language learning. Configure what language to learn.
argument-hint: "[target language]"
allowed-tools: ["Read", "Write"]
---

Help the user set up Code Lingo language learning.

## Steps

1. **Determine target language:**
   - If the user provided an argument (e.g., `/lingo-setup English`), use that as the target language
   - Otherwise, ask: "What language would you like to learn?"

2. **Determine native language:**
   - Infer from the user's current writing language (e.g., if they write in Chinese, native = Chinese)
   - Confirm with the user if unsure

3. **Write config** to `~/.claude/code-lingo.json`:

```json
{
  "target_language": "<target>",
  "native_language": "<native>",
  "enabled": true
}
```

4. **Confirm** setup is complete. Tell the user:
   - Language learning is now active
   - Use `/lingo-off` to temporarily disable
   - Use `/lingo-setup` again to change languages
