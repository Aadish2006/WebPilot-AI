// ──────────────────────────────────────────────
// WebPilot AI — Tool: open_browser
// ──────────────────────────────────────────────

import { FunctionTool } from '@google/adk';
import { z } from 'zod/v4';
import { browserManager } from '../services/browserManager.js';
import { logger } from '../services/logger.js';

export async function executeOpenBrowser() {
  logger.tool('open_browser');

  try {
    await browserManager.launch();
    return {
      status: 'success',
      message: 'Browser launched successfully. You can now navigate to a URL.',
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    logger.error(`Failed to open browser: ${message}`);
    return { status: 'error', message };
  }
}

/**
 * Opens a new Chromium browser instance.
 * Must be called before any other browser interaction tools.
 */
export const openBrowserTool = new FunctionTool({
  name: 'open_browser',
  description:
    'Launch a new browser instance. This must be called before any other browser tool. Only call this once at the beginning.',
  parameters: z.object({}),
  execute: executeOpenBrowser,
});
