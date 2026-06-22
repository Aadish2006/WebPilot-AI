// ──────────────────────────────────────────────
// WebPilot AI — Tool: double_click
// ──────────────────────────────────────────────

import { FunctionTool } from '@google/adk';
import { z } from 'zod/v4';
import { browserManager } from '../services/browserManager.js';
import { logger } from '../services/logger.js';

/**
 * Performs a double-click at exact x, y coordinates.
 */
export const doubleClickTool = new FunctionTool({
  name: 'double_click',
  description:
    'Double-click at specific x, y coordinates on the page. Useful for selecting text or triggering double-click actions.',
  parameters: z.object({
    x: z.number().describe('X coordinate (pixels from left)'),
    y: z.number().describe('Y coordinate (pixels from top)'),
  }),
  execute: async ({ x, y }) => {
    logger.tool('double_click', { x, y });

    try {
      const page = browserManager.getPage();

      logger.action(`Double-clicking at (${x}, ${y})`);
      await page.mouse.dblclick(x, y);

      // Brief wait for any triggered actions
      await page.waitForTimeout(500);

      logger.success(`Double-clicked at (${x}, ${y})`);

      return {
        status: 'success',
        x,
        y,
        message: `Successfully double-clicked at coordinates (${x}, ${y}).`,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      logger.error(`Double-click failed at (${x}, ${y}): ${message}`);
      return { status: 'error', message };
    }
  },
});
