# Code Lingo

在使用 Claude 工作的同时自然地学习任何语言。Code Lingo 在每次回复末尾提供实时语言提示，不打断你的工作流。

## 工作原理

当你用**母语**与 Claude 交流时，Code Lingo 会展示如何用**目标语言**表达同样的内容。当你尝试用目标语言写作时，它会纠正语法并建议更好的表达方式。

提示出现在每次回复的末尾，用 `---` 分隔：

```
[Claude 的正常回复]

---
📝 English Tip:
Your message: "帮我写一个排序函数"
In English: "Help me write a sorting function"
Key phrase: "sorting function" (排序函数)
```

## 安装

### Claude Code（插件方式）

1. 添加插件市场：

```
/plugin marketplace add huiyu/code-lingo
```

2. 安装插件：

```
/plugin install code-lingo@code-lingo
```

3. 设置目标语言：

```
/lingo-setup English
```

如果跳过第 3 步，Code Lingo 会在首次使用时自动提示你设置。

### Claude Desktop（桌面扩展）

**方式 A：一键安装（推荐）**

从 [Releases](https://github.com/huiyu/code-lingo/releases) 页面下载 `code-lingo.mcpb`，拖入 Claude Desktop 的设置窗口即可。

**方式 B：从源码构建**

```bash
git clone https://github.com/huiyu/code-lingo.git
cd code-lingo
npm install
npx @anthropic-ai/mcpb pack
```

将生成的 `code-lingo.mcpb` 拖入 Claude Desktop 即可安装。

## 使用方式

### 斜杠命令（Claude Code）

| 命令 | 说明 |
|------|------|
| `/lingo-setup [语言]` | 设置或更改目标语言 |
| `/lingo-on` | 开启语言提示 |
| `/lingo-off` | 临时关闭语言提示 |

### MCP 工具（Claude Desktop）

Claude Desktop 会自动使用 MCP 工具。你也可以直接对 Claude 说：

- "帮我设置学习日语"
- "关闭语言提示"
- "把目标语言改成法语"

### 配置文件

配置保存在 `~/.claude/code-lingo.json`：

```json
{
  "target_language": "English",
  "native_language": "Chinese",
  "enabled": true
}
```

## 架构

| 平台 | 机制 | 说明 |
|------|------|------|
| Claude Code | Hook (`UserPromptSubmit`) | 自动注入语言指令到上下文，零工具调用开销 |
| Claude Desktop | MCP Server (`.mcpb` 扩展) | 拖拽一键安装，通过 Desktop Extension 格式分发 |

两者共享同一配置文件 `~/.claude/code-lingo.json`。

## 许可证

[MIT](LICENSE)
