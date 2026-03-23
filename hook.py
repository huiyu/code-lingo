#!/usr/bin/env python3
"""Code Lingo - Claude Code hook for language learning.

Runs on UserPromptSubmit, reads config, and injects language
learning instructions into Claude's context.
"""

import json
import os
import sys

CONFIG_PATH = os.path.expanduser("~/.claude/code-lingo.json")


def main():
    # Consume hook input from stdin (required by hook protocol)
    try:
        json.load(sys.stdin)
    except (json.JSONDecodeError, EOFError):
        return

    # If config doesn't exist, prompt for setup
    if not os.path.exists(CONFIG_PATH):
        output = {
            "hookSpecificOutput": {
                "hookEventName": "UserPromptSubmit",
                "additionalContext": (
                    "[Code Lingo] Language learning is not configured yet. "
                    "Ask the user what language they want to learn, "
                    "then help them run /lingo-setup to configure it."
                ),
            }
        }
        print(json.dumps(output))
        return

    # Read config
    try:
        with open(CONFIG_PATH) as f:
            config = json.load(f)
    except (json.JSONDecodeError, OSError):
        return

    if not config.get("enabled", False):
        return

    target = config.get("target_language", "English")
    native = config.get("native_language", "Chinese")

    context = (
        f"[Code Lingo - Language Learning Active]\n"
        f"Target: {target} | Native: {native}\n\n"
        f"At the END of your response, add a brief language learning section:\n"
        f"- If user wrote in {native}: show how to express their message in {target} "
        f"(key phrases + full sentence)\n"
        f"- If user wrote in {target}: check grammar/expression, "
        f"suggest improvements if needed\n"
        f"- If the {target} is already correct and natural, skip the language section\n"
        f"- Skip for trivial messages (yes/no/ok/thanks) or pure code/commands\n"
        f"- Format: separated by ---, then 📝 **{target} Tip:** followed by the tip\n"
        f"- Keep it brief (2-3 lines max)\n"
        f"- NEVER let this interrupt the main response content"
    )

    output = {
        "hookSpecificOutput": {
            "hookEventName": "UserPromptSubmit",
            "additionalContext": context,
        }
    }
    print(json.dumps(output))


if __name__ == "__main__":
    main()
