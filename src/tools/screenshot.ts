// ──────────────────────────────────────────────
// WebPilot AI — Tool: take_screenshot
// ──────────────────────────────────────────────

import { FunctionTool } from '@google/adk';
import { z } from 'zod/v4';
import { mkdirSync, existsSync } from 'fs';
import { join, resolve } from 'path';
import { browserManager } from '../services/browserManager.js';
import { logger } from '../services/logger.js';
import { ScreenshotError } from '../services/errors.js';

const SCREENSHOTS_DIR = resolve(process.cwd(), 'screenshots');

export async function executeTakeScreenshot({ fullPage = false }: { fullPage?: boolean } = {}) {
  logger.tool('take_screenshot', { fullPage });

  try {
    const page = browserManager.getPage();

    // Ensure artifact directory exists
    const artifactsDir = join(process.cwd(), 'artifacts');
    if (!existsSync(artifactsDir)) {
      mkdirSync(artifactsDir, { recursive: true });
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `screenshot-${timestamp}.png`;
    const filepath = join(artifactsDir, filename);

    logger.action(`Capturing ${fullPage ? 'full page ' : ''}screenshot`);

    await page.screenshot({
      path: filepath,
      fullPage,
    });

    logger.success(`Screenshot saved to artifacts/${filename}`);

    return {
      status: 'success',
      filename,
      filepath,
      message: `Screenshot successfully saved to ${filepath}.`,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    logger.error(`Screenshot failed: ${message}`);
    return { status: 'error', message };
  }
}

/**
 * Takes a screenshot of the current page.
 */
export const takeScreenshotTool = new FunctionTool({
  name: 'take_screenshot',
  description:
    'Take a screenshot of the current page state. Useful for verifying that actions were successful (e.g., verifying a form was submitted).',
  parameters: z.object({
    fullPage: z
      .boolean()
      .optional()
      .default(false)
      .describe('Whether to capture the full scrolling page instead of just the viewport'),
  }),
  execute: executeTakeScreenshot,
});
