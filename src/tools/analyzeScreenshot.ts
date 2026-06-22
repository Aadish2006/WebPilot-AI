// ──────────────────────────────────────────────
// WebPilot AI — Tool: analyze_screenshot (Extra Credit)
// ──────────────────────────────────────────────

import { FunctionTool } from '@google/adk';
import { z } from 'zod/v4';
import { GoogleGenAI } from '@google/genai';
import { mkdirSync, existsSync, readFileSync } from 'fs';
import { join, resolve } from 'path';
import { browserManager } from '../services/browserManager.js';
import { logger } from '../services/logger.js';
import { ScreenshotError } from '../services/errors.js';

const SCREENSHOTS_DIR = resolve(process.cwd(), 'screenshots');

/**
 * Captures a screenshot and sends it to Gemini Vision for analysis.
 * 
 * This is the "extra credit" tool that elevates the project from
 * a simple automation script to a genuine AI agent with visual
 * perception capabilities.
 * 
 * Flow: Screenshot → Gemini Vision → Textual Analysis
 */
export const analyzeScreenshotTool = new FunctionTool({
  name: 'analyze_screenshot',
  description:
    'Capture a screenshot and analyze it using Gemini Vision AI. Use this to visually verify form fields are filled correctly, or to understand the visual layout of a page. Returns an AI-generated description of what is visible on screen.',
  parameters: z.object({
    question: z
      .string()
      .optional()
      .default('Describe what you see on this page. Focus on form fields and their current values. Are any fields filled in?')
      .describe('A specific question to ask about the screenshot'),
  }),
  execute: async ({ question }) => {
    logger.tool('analyze_screenshot', { question });

    try {
      const page = browserManager.getPage();

      // Ensure screenshots directory exists
      if (!existsSync(SCREENSHOTS_DIR)) {
        mkdirSync(SCREENSHOTS_DIR, { recursive: true });
      }

      // Capture screenshot
      const timestamp = new Date()
        .toISOString()
        .replace(/[:.]/g, '-')
        .replace('T', '_')
        .slice(0, 19);
      const filePath = join(SCREENSHOTS_DIR, `analysis_${timestamp}.png`);

      logger.action('Capturing screenshot for vision analysis...');
      await page.screenshot({ path: filePath, fullPage: false });

      // Read the screenshot as base64
      const imageBuffer = readFileSync(filePath);
      const base64Image = imageBuffer.toString('base64');

      // Send to Gemini Vision
      logger.reason('Sending screenshot to Gemini Vision for analysis...');

      const genai = new GoogleGenAI({
        apiKey: process.env.GOOGLE_GENAI_API_KEY,
      });

      const response = await genai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: [
          {
            role: 'user',
            parts: [
              {
                inlineData: {
                  mimeType: 'image/png',
                  data: base64Image,
                },
              },
              {
                text: question,
              },
            ],
          },
        ],
      });

      const analysis = response.text || 'No analysis available';

      logger.success('Vision analysis complete');
      logger.reason(`Analysis: ${analysis.slice(0, 200)}...`);

      return {
        status: 'success',
        analysis,
        screenshotPath: filePath,
        message: `Vision analysis complete. Screenshot saved to ${filePath}.`,
      };
    } catch (err) {
      const reason = err instanceof Error ? err.message : 'Unknown error';
      logger.error(`Screenshot analysis failed: ${reason}`);
      throw new ScreenshotError(`Vision analysis failed: ${reason}`);
    }
  },
});
