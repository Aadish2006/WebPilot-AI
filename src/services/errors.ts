// ──────────────────────────────────────────────
// WebPilot AI — Custom Error Classes
// ──────────────────────────────────────────────

/**
 * Base error class for all WebPilot AI errors.
 * Provides consistent error structure with context.
 */
export class WebPilotError extends Error {
  public readonly context: Record<string, unknown>;
  public readonly timestamp: string;

  constructor(message: string, context: Record<string, unknown> = {}) {
    super(message);
    this.name = 'WebPilotError';
    this.context = context;
    this.timestamp = new Date().toISOString();
  }
}

/**
 * Thrown when browser launch or management fails.
 */
export class BrowserError extends WebPilotError {
  constructor(message: string, context: Record<string, unknown> = {}) {
    super(message, context);
    this.name = 'BrowserError';
  }
}

/**
 * Thrown when page navigation fails (timeout, invalid URL, etc).
 */
export class NavigationError extends WebPilotError {
  constructor(url: string, reason: string) {
    super(`Navigation failed to ${url}: ${reason}`, { url, reason });
    this.name = 'NavigationError';
  }
}

/**
 * Thrown when a target element cannot be found on the page.
 */
export class ElementNotFoundError extends WebPilotError {
  constructor(selector: string, action: string) {
    super(`Element not found: "${selector}" while attempting to ${action}`, {
      selector,
      action,
    });
    this.name = 'ElementNotFoundError';
  }
}

/**
 * Thrown when screenshot capture fails.
 */
export class ScreenshotError extends WebPilotError {
  constructor(reason: string) {
    super(`Screenshot failed: ${reason}`, { reason });
    this.name = 'ScreenshotError';
  }
}

/**
 * Thrown when page inspection fails.
 */
export class InspectionError extends WebPilotError {
  constructor(reason: string) {
    super(`Page inspection failed: ${reason}`, { reason });
    this.name = 'InspectionError';
  }
}
