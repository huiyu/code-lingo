#!/usr/bin/env node
/**
 * Code Lingo - MCP Server for language learning.
 *
 * Provides tools for Claude Desktop (and Claude Code) to manage
 * language learning configuration and deliver language tips.
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { join } from "path";
import { homedir } from "os";

const CONFIG_PATH = join(homedir(), ".claude", "code-lingo.json");

function readConfig() {
  if (!existsSync(CONFIG_PATH)) return null;
  try {
    return JSON.parse(readFileSync(CONFIG_PATH, "utf-8"));
  } catch {
    return null;
  }
}

function writeConfig(config) {
  const dir = join(homedir(), ".claude");
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
}

const server = new McpServer({
  name: "code-lingo",
  version: "1.0.0",
  instructions: `You are helping the user learn a language with Code Lingo.

IMPORTANT: At the START of each conversation, call lingo_status to check if language learning is enabled.

When language learning is active, follow these rules for EVERY response:
- If the user wrote in their native language, at the END of your response add a brief section showing how their message could be expressed in the target language (key phrases + full sentence)
- If the user wrote in the target language, check for grammar/expression issues and show corrections at the END
- If the target language usage is already correct and natural, skip the language section
- Skip for trivial messages (yes/no/ok/thanks) or pure code/commands
- Format: separated by ---, then 📝 **[Target Language] Tip:** followed by the tip
- Keep tips brief (2-3 lines max)
- NEVER let language tips interrupt the main response content`,
});

server.tool(
  "lingo_status",
  "Check current language learning configuration. Call this at the start of each conversation.",
  {},
  async () => {
    const config = readConfig();
    if (!config) {
      return {
        content: [
          {
            type: "text",
            text: "Code Lingo is not configured. Ask the user what language they want to learn, then call lingo_setup to configure it.",
          },
        ],
      };
    }
    if (!config.enabled) {
      return {
        content: [
          {
            type: "text",
            text: `Code Lingo is currently disabled. Target: ${config.target_language}, Native: ${config.native_language}. The user can ask to enable it or say "lingo on".`,
          },
        ],
      };
    }
    return {
      content: [
        {
          type: "text",
          text: `Code Lingo is active.\nTarget language: ${config.target_language}\nNative language: ${config.native_language}\n\nProvide language tips at the end of every response following the instructions.`,
        },
      ],
    };
  }
);

server.tool(
  "lingo_setup",
  "Set up language learning configuration",
  {
    target_language: z
      .string()
      .describe("The language the user wants to learn (e.g. English, Japanese)"),
    native_language: z
      .string()
      .describe("The user's native language (e.g. Chinese, Korean)"),
  },
  async ({ target_language, native_language }) => {
    const config = {
      target_language,
      native_language,
      enabled: true,
    };
    writeConfig(config);
    return {
      content: [
        {
          type: "text",
          text: `Code Lingo configured!\nTarget: ${target_language}\nNative: ${native_language}\nStatus: enabled\n\nLanguage learning is now active. Provide tips at the end of every response.`,
        },
      ],
    };
  }
);

server.tool(
  "lingo_toggle",
  "Enable or disable language learning",
  {
    enabled: z
      .boolean()
      .describe("true to enable language learning, false to disable"),
  },
  async ({ enabled }) => {
    const config = readConfig();
    if (!config) {
      return {
        content: [
          {
            type: "text",
            text: "No config found. Please call lingo_setup first to configure languages.",
          },
        ],
      };
    }
    config.enabled = enabled;
    writeConfig(config);
    return {
      content: [
        {
          type: "text",
          text: `Language learning ${enabled ? "enabled" : "disabled"}.${enabled ? " Provide tips at the end of every response." : ""}`,
        },
      ],
    };
  }
);

server.tool(
  "lingo_update",
  "Update language learning settings (change target or native language)",
  {
    target_language: z
      .string()
      .optional()
      .describe("New target language to learn"),
    native_language: z.string().optional().describe("New native language"),
  },
  async ({ target_language, native_language }) => {
    if (!target_language && !native_language) {
      return {
        content: [
          {
            type: "text",
            text: "Please provide at least one of target_language or native_language to update.",
          },
        ],
      };
    }
    const config = readConfig();
    if (!config) {
      return {
        content: [
          {
            type: "text",
            text: "No config found. Please call lingo_setup first.",
          },
        ],
      };
    }
    if (target_language) config.target_language = target_language;
    if (native_language) config.native_language = native_language;
    writeConfig(config);
    return {
      content: [
        {
          type: "text",
          text: `Config updated. Target: ${config.target_language}, Native: ${config.native_language}, Enabled: ${config.enabled}`,
        },
      ],
    };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
