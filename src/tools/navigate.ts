// ──────────────────────────────────────────────
// WebPilot AI — Tool: navigate_to_url
// ──────────────────────────────────────────────

import { FunctionTool } from '@google/adk';
import { z } from 'zod/v4';
import { browserManager } from '../services/browserManager.js';
import { logger } from '../services/logger.js';
import { NavigationError } from '../services/errors.js';

/**
 * Navigates the browser to a specified URL.
 */
export async function executeNavigate({ url }: { url: string }) {
  logger.tool(`navigate_to_url`, { url });
  logger.action(`Navigating to: ${url}`);

  try {
    const page = browserManager.getPage();
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    const title = await page.title();

    logger.success(`Page loaded: "${title}"`);
    return {
      status: 'success',
      title,
      url: page.url(),
      message: `Successfully navigated to ${url}. Page title is "${title}".`,
    };
  } catch (err) {
    const reason = err instanceof Error ? err.message : 'Unknown error';
    logger.error(`Failed to navigate: ${reason}`);
    throw new NavigationError(url, reason);
  }
}

/**
 * Navigates the active browser page to a specific URL.
 */
export const navigateToUrlTool = new FunctionTool({
  name: 'navigate_to_url',
  description:
    'Navigate the browser to a specific URL. This must be called after opening the browser and before inspecting or interacting with elements.',
  parameters: z.object({
    url: z.string().url('Must be a valid URL starting with http:// or https://'),
  }),
  execute: executeNavigate,
});
