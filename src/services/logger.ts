// ──────────────────────────────────────────────
// WebPilot AI — Professional Logger Service
// ──────────────────────────────────────────────

import chalk from 'chalk';

/**
 * Log levels with semantic meaning for the agent workflow.
 */
type LogLevel =
  | 'INFO'
  | 'WARN'
  | 'ERROR'
  | 'SUCCESS'
  | 'REASON'
  | 'ACTION'
  | 'DEBUG'
  | 'TOOL';

/**
 * Color-coded, timestamped logger for professional terminal output.
 * 
 * Designed to impress during viva demonstrations —
 * each log level has a distinct color and semantic meaning:
 * 
 *   INFO    → General information (cyan)
 *   WARN    → Warnings (yellow)
 *   ERROR   → Errors (red)
 *   SUCCESS → Completed actions (green)
 *   REASON  → Gemini's reasoning decisions (magenta)
 *   ACTION  → Browser actions being performed (blue)
 *   TOOL    → Tool invocations (white/dim)
 *   DEBUG   → Verbose details (gray)
 */
class Logger {
  private startTime: number;

  constructor() {
    this.startTime = Date.now();
  }

  /**
   * Format the current timestamp as HH:MM:SS.
   */
  private getTimestamp(): string {
    const now = new Date();
    return now.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  }

  /**
   * Get the elapsed time since the logger was initialized.
   */
  private getElapsed(): string {
    const elapsed = Date.now() - this.startTime;
    const seconds = Math.floor(elapsed / 1000);
    const ms = elapsed % 1000;
    return `${seconds}.${ms.toString().padStart(3, '0')}s`;
  }

  /**
   * Apply color formatting based on log level.
   */
  private colorize(level: LogLevel, text: string): string {
    switch (level) {
      case 'INFO':
        return chalk.cyan(text);
      case 'WARN':
        return chalk.yellow(text);
      case 'ERROR':
        return chalk.red(text);
      case 'SUCCESS':
        return chalk.green(text);
      case 'REASON':
        return chalk.magenta(text);
      case 'ACTION':
        return chalk.blue(text);
      case 'TOOL':
        return chalk.white(text);
      case 'DEBUG':
        return chalk.gray(text);
    }
  }

  /**
   * Format and print a log line.
   */
  private log(level: LogLevel, message: string): void {
    const timestamp = chalk.dim(`[${this.getTimestamp()}]`);
    const levelTag = this.colorize(level, `[${level.padEnd(7)}]`);
    console.log(`${timestamp} ${levelTag} ${message}`);
  }

  // ── Public logging methods ─────────────────

  info(message: string): void {
    this.log('INFO', message);
  }

  warn(message: string): void {
    this.log('WARN', chalk.yellow(message));
  }

  error(message: string, err?: Error): void {
    this.log('ERROR', chalk.red(message));
    if (err?.stack) {
      console.log(chalk.dim(err.stack));
    }
  }

  success(message: string): void {
    this.log('SUCCESS', chalk.green(message));
  }

  reason(message: string): void {
    this.log('REASON', chalk.magenta(message));
  }

  action(message: string): void {
    this.log('ACTION', chalk.blue(message));
  }

  tool(toolName: string, args?: Record<string, unknown>): void {
    const argsStr = args ? ` ${chalk.dim(JSON.stringify(args))}` : '';
    this.log('TOOL', `${chalk.bold(toolName)}${argsStr}`);
  }

  debug(message: string): void {
    this.log('DEBUG', chalk.gray(message));
  }

  // ── Special formatters ─────────────────────

  /**
   * Print a prominent startup banner.
   */
  banner(title: string): void {
    const line = '═'.repeat(60);
    console.log('');
    console.log(chalk.cyan.bold(`╔${line}╗`));
    console.log(chalk.cyan.bold(`║${title.padStart((60 + title.length) / 2).padEnd(60)}║`));
    console.log(chalk.cyan.bold(`╚${line}╝`));
    console.log('');
  }

  /**
   * Print a section divider.
   */
  divider(label?: string): void {
    if (label) {
      const side = '─'.repeat(Math.max(2, (56 - label.length) / 2));
      console.log(chalk.dim(`  ${side} ${label} ${side}`));
    } else {
      console.log(chalk.dim(`  ${'─'.repeat(58)}`));
    }
  }

  /**
   * Print elapsed time summary.
   */
  elapsed(): void {
    this.log('INFO', `Total elapsed: ${chalk.bold(this.getElapsed())}`);
  }

  /**
   * Reset the start time (for timing individual operations).
   */
  resetTimer(): void {
    this.startTime = Date.now();
  }
}

/**
 * Singleton logger instance — import this throughout the project.
 */
export const logger = new Logger();
