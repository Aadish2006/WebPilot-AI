// ──────────────────────────────────────────────
// WebPilot AI — Tool: scroll
// ──────────────────────────────────────────────

import { FunctionTool } from '@google/adk';
import { z } from 'zod/v4';
import { browserManager } from '../services/browserManager.js';
import { logger } from '../services/logger.js';

export async function executeScroll({ direction, amount }: { direction: 'up' | 'down', amount: number }) {
  logger.tool(`scroll`, { direction, amount });
  logger.action(`Scrolling ${direction} by ${amount}px`);

  try {
    const page = browserManager.getPage();

    // Execute scroll in browser context
    await page.evaluate(
      ({ dir, px }) => {
        window.scrollBy({
          top: dir === 'down' ? px : -px,
          left: 0,
          behavior: 'smooth',
        });
      },
      { dir: direction, px: amount },
    );

    // Wait for scroll animation
    await page.waitForTimeout(500);

    logger.success(`Scrolled ${direction} by ${amount}px`);
    return {
      status: 'success',
      direction,
      pixels: amount,
      message: `Successfully scrolled ${direction} by ${amount} pixels.`,
    };
  } catch (err) {
    const reason = err instanceof Error ? err.message : 'Unknown error';
    logger.error(`Scroll failed: ${reason}`);
    return { status: 'error', message: reason };
  }
}

/**
 * Scrolls the page up or down.
 */
export const scrollTool = new FunctionTool({
  name: 'scroll',
  description:
    'Scroll the page up or down to make elements visible. Use this if an element is not currently in the viewport.',
  parameters: z.object({
    direction: z.enum(['up', 'down']),
    amount: z.number().default(300).describe('Amount of pixels to scroll'),
  }),
  execute: executeScroll,
});
