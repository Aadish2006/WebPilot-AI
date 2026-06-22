// ──────────────────────────────────────────────
// WebPilot AI — Browser Manager Service
// ──────────────────────────────────────────────

import { chromium, Browser, BrowserContext, Page } from 'playwright';
import { logger } from './logger.js';
import { BrowserError } from './errors.js';

/**
 * Singleton service that manages the Playwright browser lifecycle.
 * 
 * Ensures only one browser instance exists at a time.
 * Provides access to the active page for all tools.
 * Runs in headful mode with slowMo for demo visibility.
 */
class BrowserManager {
  private browser: Browser | null = null;
  private context: BrowserContext | null = null;
  private page: Page | null = null;
  private _isLaunched = false;

  /**
   * Launch a new Chromium browser instance.
   * Headful mode with slowMo for visible demo during viva.
   */
  async launch(): Promise<void> {
    if (this._isLaunched) {
      logger.warn('Browser already launched — reusing existing instance');
      return;
    }

    try {
      logger.info('Launching Chromium browser...');

      this.browser = await chromium.launch({
        headless: false,
        slowMo: 50,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--window-size=1280,900',
        ],
      });

      this.context = await this.browser.newContext({
        viewport: { width: 1280, height: 900 },
        userAgent:
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      });

      this.page = await this.context.newPage();
      this._isLaunched = true;

      logger.success('Browser launched successfully');
    } catch (err) {
      throw new BrowserError('Failed to launch browser', {
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  /**
   * Get the active page. Throws if browser is not launched.
   */
  getPage(): Page {
    if (!this.page || !this._isLaunched) {
      throw new BrowserError(
        'Browser not launched. Call open_browser tool first.',
      );
    }
    return this.page;
  }

  /**
   * Check if the browser is currently launched.
   */
  get isLaunched(): boolean {
    return this._isLaunched;
  }

  /**
   * Gracefully close the browser and clean up all resources.
   */
  async close(): Promise<void> {
    try {
      if (this.page) {
        await this.page.close().catch(() => {});
        this.page = null;
      }
      if (this.context) {
        await this.context.close().catch(() => {});
        this.context = null;
      }
      if (this.browser) {
        await this.browser.close().catch(() => {});
        this.browser = null;
      }
      this._isLaunched = false;
      logger.info('Browser closed and resources cleaned up');
    } catch (err) {
      logger.error('Error during browser cleanup', err instanceof Error ? err : undefined);
    }
  }
}

/**
 * Singleton instance — imported by all tool modules.
 */
export const browserManager = new BrowserManager();
