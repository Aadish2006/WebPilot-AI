// ──────────────────────────────────────────────
// WebPilot AI — Tool: click_on_screen
// ──────────────────────────────────────────────

import { FunctionTool } from '@google/adk';
import { z } from 'zod/v4';
import { browserManager } from '../services/browserManager.js';
import { logger } from '../services/logger.js';

export async function executeClick(x: number, y: number) {
  const page = browserManager.getPage();

  logger.action(`Clicking at (${x}, ${y})`);
  await page.mouse.click(x, y);

  // Brief wait for any triggered actions
  await page.waitForTimeout(500);

  logger.success(`Clicked at (${x}, ${y})`);

  return {
    status: 'success',
    x,
    y,
    message: `Successfully clicked at coordinates (${x}, ${y}).`,
  };
}

/**
 * Performs a single mouse click at exact x, y coordinates.
 */
export const clickOnScreenTool = new FunctionTool({
  name: 'click_on_screen',
  description:
    'Click at specific x, y coordinates on the page. Use this for elements that cannot be targeted with CSS selectors, or to click at specific visual positions.',
  parameters: z.object({
    x: z.number().describe('X coordinate (pixels from left)'),
    y: z.number().describe('Y coordinate (pixels from top)'),
  }),
  execute: async ({ x, y }) => {
    logger.tool('click_on_screen', { x, y });

    try {
      return await executeClick(x, y);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      logger.error(`Click failed at (${x}, ${y}): ${message}`);
      return { status: 'error', message };
    }
  },
});
