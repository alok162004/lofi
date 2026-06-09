import winston from "winston";
import path from "path";
import fs from "fs";

// Ensure logs directory exists
const logsDir = path.join(process.cwd(), "logs");
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const { combine, timestamp, printf, colorize, errors } = winston.format;

// ─── Log format ───────────────────────────────────────────────
const logFormat = printf(({ level, message, timestamp, stack }) => {
  return `${timestamp} [${level}]: ${stack || message}`;
});

// ─── Logger instance ──────────────────────────────────────────
const logger = winston.createLogger({
  level: process.env.NODE_ENV === "production" ? "info" : "debug",
  format: combine(
    timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    errors({ stack: true }),
    logFormat
  ),
  transports: [
    // Console — colorized for development
    new winston.transports.Console({
      format: combine(
        colorize({ all: true }),
        timestamp({ format: "HH:mm:ss" }),
        errors({ stack: true }),
        printf(({ level, message, timestamp, stack }) =>
          `${timestamp} [${level}]: ${stack || message}`
        )
      ),
      silent: process.env.NODE_ENV === "test",
    }),

    // File — errors only
    new winston.transports.File({
      filename: path.join(logsDir, "error.log"),
      level: "error",
      maxsize: 5_242_880, // 5 MB
      maxFiles: 5,
    }),

    // File — all levels
    new winston.transports.File({
      filename: path.join(logsDir, "combined.log"),
      maxsize: 10_485_760, // 10 MB
      maxFiles: 5,
    }),
  ],
});

// ─── Morgan stream ────────────────────────────────────────────
// Usage in index.ts: morgan("combined", { stream: logger.stream })
export const morganStream = {
  write: (message: string) => {
    logger.http(message.trim());
  },
};

export default logger;
