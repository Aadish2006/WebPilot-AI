// ──────────────────────────────────────────────
// WebPilot AI — Tool: inspect_page (KEY TOOL)
// ──────────────────────────────────────────────

import { FunctionTool } from '@google/adk';
import { z } from 'zod/v4';
import { browserManager } from '../services/browserManager.js';
import { logger } from '../services/logger.js';
import { InspectionError } from '../services/errors.js';

export async function executeInspectPage() {
  logger.tool('inspect_page');
  logger.info('Page inspection started...');

  try {
    const page = browserManager.getPage();

    const elements = await page.evaluate(() => {
      // @ts-ignore
      window.__name = new Function('f', 'return f;');

      /**
       * Generate a unique CSS selector for an element.
       */
      const getSelector = (el: Element): string => {
        // Prefer ID
        if (el.id) return `#${el.id}`;

        // Try name attribute
        const name = el.getAttribute('name');
        if (name) return `${el.tagName.toLowerCase()}[name="${name}"]`;

        // Try placeholder
        const placeholder = el.getAttribute('placeholder');
        if (placeholder)
          return `${el.tagName.toLowerCase()}[placeholder="${placeholder}"]`;

        // Try aria-label
        const ariaLabel = el.getAttribute('aria-label');
        if (ariaLabel)
          return `${el.tagName.toLowerCase()}[aria-label="${ariaLabel}"]`;

        // Try data-testid
        const testId = el.getAttribute('data-testid');
        if (testId) return `[data-testid="${testId}"]`;

        // Fallback: build a path using nth-child
        const parts: string[] = [];
        let current: Element | null = el;
        while (current && current !== document.body) {
          const parent: Element | null = current.parentElement;
          if (!parent) break;
          const currentTag = current.tagName;
          const siblings = Array.from(parent.children).filter(
            (c: Element) => c.tagName === currentTag,
          );
          if (siblings.length > 1) {
            const index = siblings.indexOf(current) + 1;
            parts.unshift(
              `${current.tagName.toLowerCase()}:nth-of-type(${index})`,
            );
          } else {
            parts.unshift(current.tagName.toLowerCase());
          }
          current = parent;
        }
        return parts.join(' > ');
      };

      /**
       * Find the label text associated with an element.
       */
      const getLabel = (el: Element): string => {
        // Check for label via 'for' attribute
        const id = el.id;
        if (id) {
          const label = document.querySelector(`label[for="${id}"]`);
          if (label) return label.textContent?.trim() || '';
        }

        // Check for ancestor label
        const parentLabel = el.closest('label');
        if (parentLabel) return parentLabel.textContent?.trim() || '';

        // Check for aria-labelledby
        const labelledBy = el.getAttribute('aria-labelledby');
        if (labelledBy) {
          const refEl = document.getElementById(labelledBy);
          if (refEl) return refEl.textContent?.trim() || '';
        }

        // Check for aria-label
        const ariaLabel = el.getAttribute('aria-label');
        if (ariaLabel) return ariaLabel;

        // Check preceding sibling or parent for text
        const prev = el.previousElementSibling;
        if (prev && prev.tagName === 'LABEL')
          return prev.textContent?.trim() || '';

        return '';
      };

      // ── Extract all interactive elements ──

      const inputs = Array.from(
        document.querySelectorAll('input:not([type="hidden"])'),
      ).map((el) => ({
        tag: 'input',
        type: (el as HTMLInputElement).type || 'text',
        id: el.id || null,
        name: el.getAttribute('name') || null,
        placeholder: el.getAttribute('placeholder') || null,
        label: getLabel(el),
        value: (el as HTMLInputElement).value || null,
        selector: getSelector(el),
        required: el.hasAttribute('required'),
      }));

      const textareas = Array.from(
        document.querySelectorAll('textarea'),
      ).map((el) => ({
        tag: 'textarea',
        id: el.id || null,
        name: el.getAttribute('name') || null,
        placeholder: el.getAttribute('placeholder') || null,
        label: getLabel(el),
        value: (el as HTMLTextAreaElement).value || null,
        selector: getSelector(el),
        required: el.hasAttribute('required'),
      }));

      const buttons = Array.from(
        document.querySelectorAll(
          'button, input[type="submit"], input[type="button"]',
        ),
      ).map((el) => ({
        tag: el.tagName.toLowerCase(),
        text: el.textContent?.trim() || null,
        type: el.getAttribute('type') || null,
        id: el.id || null,
        selector: getSelector(el),
      }));

      const selects = Array.from(document.querySelectorAll('select')).map(
        (el) => ({
          tag: 'select',
          id: el.id || null,
          name: el.getAttribute('name') || null,
          label: getLabel(el),
          options: Array.from((el as HTMLSelectElement).options).map(
            (opt) => ({
              value: opt.value,
              text: opt.textContent?.trim() || '',
              selected: opt.selected,
            }),
          ),
          selector: getSelector(el),
        }),
      );

      return { inputs, textareas, buttons, selects };
    });

    // Log the findings
    logger.info(`Found ${elements.inputs.length} input(s)`);
    logger.info(`Found ${elements.textareas.length} textarea(s)`);
    logger.info(`Found ${elements.buttons.length} button(s)`);
    logger.info(`Found ${elements.selects.length} select(s)`);

    // Log details for inputs and textareas (most relevant)
    for (const input of elements.inputs) {
      logger.debug(
        `  Input: label="${input.label}" placeholder="${input.placeholder}" selector="${input.selector}"`,
      );
    }
    for (const ta of elements.textareas) {
      logger.debug(
        `  Textarea: label="${ta.label}" placeholder="${ta.placeholder}" selector="${ta.selector}"`,
      );
    }

    return {
      status: 'success',
      message: `Page inspection complete. Found ${elements.inputs.length} inputs, ${elements.textareas.length} textareas, ${elements.buttons.length} buttons, ${elements.selects.length} selects. Use the selector field to target elements with send_keys.`,
      ...elements,
    };
  } catch (err) {
    const reason = err instanceof Error ? err.message : 'Unknown error';
    logger.error(`Inspection failed: ${reason}`);
    throw new InspectionError(reason);
  }
}

/**
 * The most important tool in the agent's toolkit.
 * 
 * Extracts all interactive elements from the current page,
 * returning structured data that Gemini uses to reason about
 * which elements correspond to which form fields.
 * 
 * This is what makes the agent INTELLIGENT rather than hardcoded.
 */
export const inspectPageTool = new FunctionTool({
  name: 'inspect_page',
  description:
    'Inspect the current page and extract all interactive elements (inputs, textareas, buttons, selects, links). Returns structured data about each element including its tag, type, id, name, placeholder, associated label text, current value, and a CSS selector you can use with send_keys. ALWAYS call this before interacting with form elements.',
  parameters: z.object({}),
  execute: executeInspectPage,
});
