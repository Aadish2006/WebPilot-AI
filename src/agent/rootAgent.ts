// ──────────────────────────────────────────────
// WebPilot AI — Root Agent Definition
// ──────────────────────────────────────────────

import { LlmAgent } from '@google/adk';
import { systemPrompt } from '../prompts/systemPrompt.js';

// Import all tools
import { openBrowserTool } from '../tools/openBrowser.js';
import { navigateToUrlTool } from '../tools/navigate.js';
import { inspectPageTool } from '../tools/inspectPage.js';
import { sendKeysTool } from '../tools/sendKeys.js';
import { clickOnScreenTool } from '../tools/click.js';
import { doubleClickTool } from '../tools/doubleClick.js';
import { scrollTool } from '../tools/scroll.js';
import { takeScreenshotTool } from '../tools/screenshot.js';
import { analyzeScreenshotTool } from '../tools/analyzeScreenshot.js';

/**
 * The root ADK agent — WebPilot AI.
 * 
 * Architecture:
 *   Gemini 2.5 Flash (Reasoning Engine)
 *       ↓
 *   LlmAgent (Tool Orchestration via ADK)
 *       ↓
 *   9 FunctionTools (Browser Control via Playwright)
 *       ↓
 *   Real Chromium Browser
 * 
 * The agent follows a Perceive → Reason → Act → Verify loop:
 * 1. Perceive: inspect_page / take_screenshot / analyze_screenshot
 * 2. Reason:  Gemini analyzes page structure, matches fields to intent
 * 3. Act:     send_keys / click_on_screen / double_click / scroll
 * 4. Verify:  take_screenshot / analyze_screenshot
 */
export const rootAgent = new LlmAgent({
  name: 'webpilot_ai',
  model: 'gemini-1.5-flash',
  description:
    'WebPilot AI — An intelligent website automation agent that autonomously navigates, inspects, reasons about, and interacts with web pages using Gemini as a reasoning engine and Playwright for browser control.',
  instruction: systemPrompt,
  tools: [
    openBrowserTool,
    navigateToUrlTool,
    inspectPageTool,
    sendKeysTool,
    clickOnScreenTool,
    doubleClickTool,
    scrollTool,
    takeScreenshotTool,
    analyzeScreenshotTool,
  ],
});
