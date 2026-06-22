# 🤖 WebPilot AI — Intelligent Website Automation Agent

> An AI-powered browser automation agent that **perceives**, **reasons**, and **acts** on web pages autonomously — powered by Gemini 2.5 Flash, Google ADK, and Playwright.

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Gemini](https://img.shields.io/badge/Gemini_2.5_Flash-8E75B2?style=for-the-badge&logo=google&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)
![ADK](https://img.shields.io/badge/Google_ADK-4285F4?style=for-the-badge&logo=google&logoColor=white)

---

## 📋 Overview

WebPilot AI is **not** a hardcoded automation script. It is a genuine AI agent that:

1. **Perceives** the page by inspecting the DOM and extracting interactive elements
2. **Reasons** about which elements match the task requirements using Gemini
3. **Acts** on the page using Playwright browser tools
4. **Verifies** success by taking and analyzing screenshots

This follows the modern AI Agent architecture: **Reasoning Layer + Tool Layer + Environment**.

---

## 🏗️ Architecture

```
User Goal (Natural Language)
         │
         ▼
┌─────────────────────────┐
│   Gemini 2.5 Flash      │  ← Reasoning Engine
│   (via Google ADK)       │
└────────────┬────────────┘
             │
             ▼
┌─────────────────────────┐
│   ADK LlmAgent          │  ← Tool Orchestration
│   (rootAgent)            │
└────────────┬────────────┘
             │
    ┌────────┼────────┐
    ▼        ▼        ▼
┌───────┐┌───────┐┌───────┐
│Inspect││Screen ││Analyze│  ← Perception Tools
│ Page  ││ shot  ││ Shot  │
└───┬───┘└───┬───┘└───┬───┘
    └────────┼────────┘
             ▼
┌─────────────────────────┐
│   Decision Engine       │  ← Gemini Reasoning
│   (Which field? Which   │
│    selector? What value?)│
└────────────┬────────────┘
             │
    ┌────────┼────────────┐
    ▼        ▼            ▼
┌───────┐┌───────┐  ┌─────────┐
│Send   ││Click  │  │Scroll / │  ← Action Tools
│Keys   ││Screen │  │Dbl-Click│
└───┬───┘└───┬───┘  └────┬────┘
    └────────┼───────────┘
             ▼
┌─────────────────────────┐
│   Browser (Chromium)    │  ← Environment
└─────────────────────────┘
```

---

## 🛠️ Tech Stack

| Technology | Purpose |
|:--|:--|
| **TypeScript** | Type-safe codebase |
| **Google ADK** | Agent framework with LlmAgent + FunctionTool |
| **Gemini 2.5 Flash** | LLM reasoning engine |
| **Playwright** | Browser automation |
| **Zod** | Tool parameter schema validation |
| **Chalk** | Professional colored terminal logging |
| **dotenv** | Environment configuration |

---

## 🚀 Setup & Run

### Prerequisites

- **Node.js** ≥ 18
- **Gemini API Key** — Free at [aistudio.google.com](https://aistudio.google.com/apikey)

### Installation

```bash
# 1. Clone / enter the project
cd Website_Automation_Agent

# 2. Install dependencies
npm install

# 3. Install Playwright browsers
npx playwright install chromium

# 4. Configure API key
# Edit .env and add your GOOGLE_GENAI_API_KEY
```

### Run the Agent

```bash
npm start
```

The agent will:
1. Open a visible Chromium browser
2. Navigate to the shadcn/ui form page
3. Inspect the page to discover form fields
4. Fill in Name and Description intelligently
5. Take a verification screenshot

---

## 📁 Project Structure

```
webpilot-ai/
├── src/
│   ├── agent/
│   │   └── rootAgent.ts          # ADK LlmAgent definition
│   │
│   ├── tools/
│   │   ├── openBrowser.ts        # Launch browser
│   │   ├── navigate.ts           # Navigate to URL
│   │   ├── inspectPage.ts        # DOM inspection (KEY TOOL)
│   │   ├── sendKeys.ts           # Fill form fields
│   │   ├── click.ts              # Click at coordinates
│   │   ├── doubleClick.ts        # Double-click at coordinates
│   │   ├── scroll.ts             # Scroll page
│   │   ├── screenshot.ts         # Capture screenshots
│   │   └── analyzeScreenshot.ts  # Gemini Vision analysis
│   │
│   ├── services/
│   │   ├── browserManager.ts     # Playwright singleton
│   │   ├── logger.ts             # Professional colored logging
│   │   └── errors.ts             # Custom error classes
│   │
│   ├── prompts/
│   │   └── systemPrompt.ts       # Agent system instructions
│   │
│   └── index.ts                  # Entry point + InMemoryRunner
│
├── screenshots/                  # Auto-generated screenshots
├── package.json
├── tsconfig.json
├── .env                          # API key (not committed)
├── .gitignore
├── README.md                     # This file
└── ARCHITECTURE.md               # Design document
```

---

## 🧰 Tools Reference

| Tool | Description | Key Parameters |
|:--|:--|:--|
| `open_browser` | Launch Chromium browser instance | — |
| `navigate_to_url` | Navigate to a URL | `url` |
| `inspect_page` | Extract all interactive elements ⭐ | — |
| `send_keys` | Type text into form fields | `selector`, `text` |
| `click_on_screen` | Click at coordinates | `x`, `y` |
| `double_click` | Double-click at coordinates | `x`, `y` |
| `scroll` | Scroll page up or down | `direction`, `amount` |
| `take_screenshot` | Capture browser screenshot | `filename` |
| `analyze_screenshot` | Vision AI analysis of screenshot | `question` |

---

## 🧠 Why This Architecture?

### The Problem with Hardcoded Automation

```typescript
// ❌ Fragile — breaks when IDs change
page.fill("#name", "Aadish");
```

### The WebPilot AI Approach

```
// ✅ Intelligent — adapts to any page structure
1. inspect_page()    → discovers all form fields
2. Gemini analyzes   → "field with label 'Name' = selector '#username'"
3. send_keys()       → fills the correct field
```

If the page changes its HTML structure, the agent **adapts** because it inspects first and reasons about what it finds.

---

## 📊 Agent Workflow Example

```
[22:30:01] [INFO]    Browser opened successfully
[22:30:02] [ACTION]  → Navigating to shadcn form page
[22:30:04] [INFO]    Page loaded: "React Hook Form"
[22:30:04] [ACTION]  → Inspecting page...
[22:30:05] [INFO]    Found 1 input, 1 textarea, 2 buttons
[22:30:05] [REASON]  Input has label "Username" → this is the Name field
[22:30:05] [REASON]  Textarea has label "Bio" → this is the Description field
[22:30:06] [ACTION]  → Filling Name field with "Aadish"
[22:30:06] [SUCCESS] Text entered successfully
[22:30:07] [ACTION]  → Filling Description field
[22:30:07] [SUCCESS] Text entered successfully
[22:30:08] [ACTION]  → Capturing verification screenshot
[22:30:08] [SUCCESS] Screenshot saved
[22:30:09] [SUCCESS] Task completed ✓
```

---

## 📝 License

MIT — Aadish
