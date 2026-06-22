// ──────────────────────────────────────────────
// WebPilot AI — Entry Point
// ──────────────────────────────────────────────
// Intelligent Website Automation Agent
// Powered by: Gemini 2.5 Flash + Playwright
// Architecture: Single-Shot Planner
// ──────────────────────────────────────────────

import 'dotenv/config';
import { GoogleGenAI, Type } from '@google/genai';
import { browserManager } from './services/browserManager.js';
import { logger } from './services/logger.js';

// Import our local tools
import { executeOpenBrowser } from './tools/openBrowser.js';
import { executeNavigate } from './tools/navigate.js';
import { executeScroll } from './tools/scroll.js';
import { executeInspectPage } from './tools/inspectPage.js';
import { executeSendKeys } from './tools/sendKeys.js';
import { executeTakeScreenshot } from './tools/screenshot.js';

const TASK = `
Navigate to https://ui.shadcn.com/docs/forms/react-hook-form

Your goal is to find the Bug Report form on this page and fill it in with the following information:
- Bug Title: "WebPilot AI Test Report"
- Description: "This bug report was filled autonomously by WebPilot AI, an intelligent agent."

Important notes about the form:
- The form is a "Bug Report" card with fields labeled "Bug Title" and "Description"
- The Bug Title field is an <input> with id "form-rhf-demo-title"
- The Description field is a <textarea> with id "form-rhf-demo-description"
- The Submit button is a <button> with type="submit" and form="form-rhf-demo"
- Bug Title must be 5-32 characters
- Description must be 20-100 characters
- After filling, click the Submit button to submit the form
`;

async function main(): Promise<void> {
  // ── Startup ──────────────────────────────
  logger.banner('WebPilot AI — Intelligent Website Automation Agent');
  logger.info('Architecture: Single-Shot Planner');
  logger.divider();

  if (
    !process.env.GOOGLE_GENAI_API_KEY ||
    process.env.GOOGLE_GENAI_API_KEY === 'your_api_key_here'
  ) {
    logger.error('GOOGLE_GENAI_API_KEY not set in .env');
    process.exit(1);
  }

  logger.info('API key validated ✓');
  logger.divider('Phase 1: Local Perception');

  try {
    // 1. Local Initialization (Perception Phase)
    await executeOpenBrowser();
    await executeNavigate({ url: 'https://ui.shadcn.com/docs/forms/react-hook-form' });
    await executeScroll({ direction: 'down', amount: 300 });
    const inspectionData = await executeInspectPage();

    logger.divider('Phase 2: Single-Shot Planning (LLM)');
    logger.info('Sending Task + DOM Context to Gemini...');

    // 2. Planning Phase
    const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_GENAI_API_KEY });
    
    const prompt = `
You are WebPilot AI, an intelligent browser automation agent.
You need to create an execution plan for the following task:

<TASK>
${TASK}
</TASK>

Here is the current state of the DOM (interactive elements only):
<DOM>
${JSON.stringify(inspectionData, null, 2)}
</DOM>

Generate a strict JSON execution plan. The plan must be an object with an "actions" array.
Each action must be an object with:
- "tool": either "send_keys" or "click"
- "selector": the CSS selector to target
- "text": (only if tool is send_keys) the text to type

For clicking the submit button, use a valid selector from the DOM elements provided.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            planDescription: { type: Type.STRING },
            actions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  tool: { type: Type.STRING, enum: ['send_keys', 'click'] },
                  selector: { type: Type.STRING },
                  text: { type: Type.STRING },
                },
                required: ['tool', 'selector'],
              },
            },
          },
          required: ['planDescription', 'actions'],
        },
      },
    });

    const planText = response.text;
    if (!planText) {
      throw new Error('Gemini returned empty response');
    }

    const plan = JSON.parse(planText);
    logger.reason(`Plan Generated: ${plan.planDescription}`);
    logger.debug(JSON.stringify(plan.actions, null, 2));

    logger.divider('Phase 3: Local Execution');

    // 3. Execution Phase
    for (const action of plan.actions) {
      if (action.tool === 'send_keys') {
        await executeSendKeys({ selector: action.selector, text: action.text });
      } else if (action.tool === 'click') {
        logger.tool('click', { selector: action.selector });
        const page = browserManager.getPage();
        await page.locator(action.selector).click();
        await page.waitForTimeout(500); // brief pause after click
        logger.success(`Clicked element: ${action.selector}`);
      }
    }

    logger.divider('Phase 4: Verification');
    await executeTakeScreenshot();

    logger.divider('Session Complete');
    logger.elapsed();

  } catch (err) {
    logger.error('Agent execution failed', err instanceof Error ? err : undefined);
    console.error(err);
  } finally {
    logger.success('WebPilot AI session ended');
    logger.info('Browser session is being kept open for inspection.');
    logger.info('Press Ctrl+C to exit and close the browser.');
    process.stdin.resume();
  }
}

main();
