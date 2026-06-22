# 🏗️ Architecture Document — WebPilot AI

## Design Philosophy

WebPilot AI follows the **modern AI agent architecture** pattern used by tools like Browser Use and OpenAI Agents SDK:

```
Reasoning Layer  →  Tool Layer  →  Environment
(Gemini)            (ADK Tools)     (Browser)
```

The key insight: **separate the brain from the hands**. Gemini handles *what to do* and *why*, while Playwright handles *how* to do it.

---

## Why Gemini + ADK (not just Playwright)?

| Approach | Intelligence | Adaptability | Viva Score |
|:--|:--|:--|:--|
| Plain Playwright script | ❌ None | ❌ Breaks on changes | Low |
| Playwright + if/else logic | ⚠️ Minimal | ⚠️ Limited | Medium |
| **Gemini + ADK + Playwright** | ✅ Full reasoning | ✅ Adapts dynamically | **High** |

### The Problem

A hardcoded script like `page.fill("#name", "Aadish")` has zero intelligence. If the examiner asks "what if the ID changes?", the answer is "it breaks."

### The Solution

WebPilot AI inspects the page first, discovers elements dynamically, and uses Gemini to reason about which element serves which purpose. If IDs change, the agent adapts by reading labels, placeholders, and other attributes.

---

## Agent Loop: Perceive → Reason → Act → Verify

### 1. Perceive

The `inspect_page` tool traverses the DOM and extracts all interactive elements:

```json
{
  "inputs": [
    {
      "tag": "input",
      "type": "text",
      "placeholder": "shadcn",
      "label": "Username",
      "selector": "#username"
    }
  ],
  "textareas": [
    {
      "tag": "textarea",
      "placeholder": "Tell us a little bit about yourself",
      "label": "Bio",
      "selector": "#bio"
    }
  ]
}
```

### 2. Reason

Gemini receives this structured data and decides:

- "The input with label 'Username' corresponds to the 'Name' field in the task"
- "The textarea with label 'Bio' corresponds to the 'Description' field"
- "I should use selector '#username' for the name and '#bio' for the description"

### 3. Act

The agent calls `send_keys` with the discovered selectors:

```
send_keys(selector="#username", text="Aadish")
send_keys(selector="#bio", text="This form was filled by WebPilot AI...")
```

### 4. Verify

The agent takes a screenshot and optionally uses Gemini Vision to confirm:

```
take_screenshot(filename="form_filled")
analyze_screenshot(question="Are both form fields filled correctly?")
```

---

## Tool Design Principles

### Modular Architecture

Each tool is a standalone `FunctionTool` from Google ADK with:
- **Zod schema** for parameter validation
- **Descriptive metadata** that helps Gemini understand when to use it
- **Error handling** with custom error classes
- **Logging** for every action

### Tool Categories

| Category | Tools | Purpose |
|:--|:--|:--|
| **Lifecycle** | `open_browser` | Browser management |
| **Navigation** | `navigate_to_url` | Page navigation |
| **Perception** | `inspect_page`, `take_screenshot`, `analyze_screenshot` | Understanding the page |
| **Action** | `send_keys`, `click_on_screen`, `double_click`, `scroll` | Interacting with elements |

---

## Error Handling Strategy

### Custom Error Hierarchy

```
WebPilotError (base)
├── BrowserError        — Browser launch/management failures
├── NavigationError     — URL navigation failures
├── ElementNotFoundError — Selector targeting failures
├── ScreenshotError     — Screenshot capture failures
└── InspectionError     — DOM inspection failures
```

Each error includes:
- **Context**: URL, selector, or action that failed
- **Timestamp**: When the error occurred
- **Stack trace**: For debugging

### Resilience Patterns

- `send_keys`: Falls back from `page.fill()` to `click + keyboard.type()`
- `navigate_to_url`: 30-second timeout with meaningful error messages
- `inspect_page`: Graceful handling of iframes and shadow DOM
- All tools: Try/catch with structured error returns

---

## Logging Design

The logger uses **semantic levels** that map to the agent workflow:

| Level | Color | Purpose |
|:--|:--|:--|
| `INFO` | Cyan | General status updates |
| `ACTION` | Blue | Browser actions being performed |
| `REASON` | Magenta | Gemini's reasoning and decisions |
| `TOOL` | White | Tool invocations with parameters |
| `SUCCESS` | Green | Completed actions |
| `WARN` | Yellow | Non-critical issues |
| `ERROR` | Red | Failures |
| `DEBUG` | Gray | Verbose details |

This creates a professional terminal output that clearly shows the agent's thought process during the demo.

---

## Session Management

The agent uses ADK's `InMemoryRunner` for session management:

1. **Runner** initializes with the root agent
2. **Session** is created for a user
3. **Task** is sent as a user message
4. **Events** are streamed back — agent thoughts, tool calls, tool results
5. **Browser** is cleaned up in the `finally` block

---

## Configuration

| Variable | Purpose | Location |
|:--|:--|:--|
| `GOOGLE_GENAI_API_KEY` | Gemini API authentication | `.env` |
| `slowMo: 50` | Browser action delay for demo | `browserManager.ts` |
| `headless: false` | Visible browser for demo | `browserManager.ts` |
| `viewport: 1280x900` | Consistent screenshot size | `browserManager.ts` |
