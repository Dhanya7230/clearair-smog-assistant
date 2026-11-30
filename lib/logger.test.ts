import { describe, it, expect, vi } from "vitest";
import { logger } from "./logger";

describe("Structured Logger (lib/logger.ts)", () => {
  it("logs info messages with context", () => {
    const stdoutSpy = vi.spyOn(process.stdout, "write").mockReturnValue(true);
    logger.info("Application initialized", "AppInit", { port: 3000 });
    expect(stdoutSpy).toHaveBeenCalledWith(expect.stringContaining("[INFO] [AppInit]: Application initialized"));
    stdoutSpy.mockRestore();
  });

  it("logs warning messages", () => {
    const stdoutSpy = vi.spyOn(process.stdout, "write").mockReturnValue(true);
    logger.warn("Cache expired", "CacheStore");
    expect(stdoutSpy).toHaveBeenCalledWith(expect.stringContaining("[WARN] [CacheStore]: Cache expired"));
    stdoutSpy.mockRestore();
  });

  it("logs error messages with Error objects and raw strings", () => {
    const stderrSpy = vi.spyOn(process.stderr, "write").mockReturnValue(true);

    logger.error("Database connection failure", "DB", new Error("Connection refused"));
    expect(stderrSpy).toHaveBeenCalledWith(
      expect.stringContaining("[ERROR] [DB]: Database connection failure | Error: Error: Connection refused")
    );

    logger.error("Raw string error", "Network", "Socket closed");
    expect(stderrSpy).toHaveBeenCalledWith(expect.stringContaining("Socket closed"));

    stderrSpy.mockRestore();
  });
});
