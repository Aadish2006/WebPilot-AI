// ──────────────────────────────────────────────
// WebPilot AI — Tool: send_keys
// ──────────────────────────────────────────────

import { FunctionTool } from '@google/adk';
import { z } from 'zod/v4';
import { browserManager } from '../services/browserManager.js';
import { logger } from '../services/logger.js';
import { ElementNotFoundError } from '../services/errors.js';

export async function executeSendKeys({ selector, text, clearFirst = true }: { selector: string, text: string, clearFirst?: boolean }) {
  logger.tool(`send_keys`, { selector, text: '***', clearFirst });
  logger.action(`Waiting for element: ${selector}`);

  try {
    const page = browserManager.getPage();

    // Ensure element exists and is visible
    const element = page.locator(selector).first();
    await element.waitFor({ state: 'visible', timeout: 10000 });

    if (clearFirst) {
      logger.action(`Clearing "${selector}"`);
      await element.fill('');
    }

    logger.action(`Filling "${selector}" with: "${text}"`);
    await element.fill(text);

    // Some forms need an actual keyboard event to register the change
    await element.press('Tab');

    logger.success(`Text entered successfully into ${selector}`);
    return {
      status: 'success',
      selector,
      textEntered: text,
      message: `Successfully entered text into ${selector}`,
    };
  } catch (err) {
    const reason = err instanceof Error ? err.message : 'Unknown error';
    logger.error(`Failed to send keys to ${selector}: ${reason}`);

    // Try a fallback method if standard fill fails
    try {
      logger.action(`Attempting fallback click-and-type for ${selector}`);
      const page = browserManager.getPage();
      await page.locator(selector).click({ force: true });
      await page.keyboard.type(text, { delay: 50 });
      logger.success(`Fallback type successful for ${selector}`);
      return {
        status: 'success',
        selector,
        textEntered: text,
        message: `Successfully entered text using fallback method.`,
      };
    } catch (fallbackErr) {
      throw new ElementNotFoundError(selector, reason);
    }
  }
}

/**
 * Sends keystrokes to a specific DOM element.
 */
export const sendKeysTool = new FunctionTool({
  name: 'send_keys',
  description:
    'Type text into an input field or textarea. The element MUST exist on the page. Use the CSS selectors returned by inspect_page.',
  parameters: z.object({
    selector: z.string().describe('The CSS selector of the element to type into'),
    text: z.string().describe('The text to type'),
    clearFirst: z.boolean().optional().default(true).describe('Clear the field before typing'),
  }),
  execute: executeSendKeys,
});
