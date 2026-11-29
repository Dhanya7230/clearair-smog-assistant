/**
 * Structured Logger Utility
 * Provides safe, structured logging without leaking sensitive stack traces to clients.
 */

type LogLevel = "debug" | "info" | "warn" | "error";

interface LogPayload {
  message: string;
  context?: string;
  data?: Record<string, unknown>;
  error?: Error | unknown;
}

function formatError(err: unknown): string {
  if (err instanceof Error) {
    return `${err.name}: ${err.message}`;
  }
  return String(err);
}

class Logger {
  private isDevelopment = process.env.NODE_ENV !== "production";

  private log(level: LogLevel, payload: LogPayload): void {
    const timestamp = new Date().toISOString();
    const prefix = `[${timestamp}] [${level.toUpperCase()}]${payload.context ? ` [${payload.context}]` : ""}:`;

    if (level === "error") {
      const errDetail = payload.error ? ` | Error: ${formatError(payload.error)}` : "";
      process.stderr.write(`${prefix} ${payload.message}${errDetail}\n`);
    } else if (level === "warn") {
      process.stdout.write(`${prefix} ${payload.message}\n`);
    } else if (this.isDevelopment) {
      process.stdout.write(`${prefix} ${payload.message}\n`);
    }
  }

  /**
   * Log informational messages
   * @param message Informational log text
   * @param context Context string (e.g. module or handler name)
   * @param data Optional structured metadata
   */
  public info(message: string, context?: string, data?: Record<string, unknown>): void {
    this.log("info", { message, context, data });
  }

  /**
   * Log warning messages
   * @param message Warning text
   * @param context Context string
   * @param data Optional structured metadata
   */
  public warn(message: string, context?: string, data?: Record<string, unknown>): void {
    this.log("warn", { message, context, data });
  }

  /**
   * Log error messages securely
   * @param message Error description
   * @param context Context string
   * @param error Underlying error object
   */
  public error(message: string, context?: string, error?: unknown): void {
    this.log("error", { message, context, error });
  }
}

export const logger = new Logger();
