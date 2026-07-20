import { describe, it, expect, vi } from "vitest";
import { cn, transitionView, parseSqliteDate } from "./utils";

describe("utils", () => {
  describe("cn", () => {
    it("should merge tailwind classes properly", () => {
      expect(cn("bg-red-500", "bg-blue-500")).toBe("bg-blue-500");
      expect(cn("px-2 py-1", "p-4")).toBe("p-4");
    });
    
    it("should conditionally apply classes", () => {
      expect(cn("base-class", true && "active", false && "inactive")).toBe("base-class active");
    });
  });

  describe("transitionView", () => {
    it("should call startViewTransition if available", () => {
      const startViewTransition = vi.fn();
      document.startViewTransition = startViewTransition as any;
      const cb = vi.fn();
      
      transitionView(cb);
      
      expect(startViewTransition).toHaveBeenCalledWith(cb);
    });

    it("should call callback directly if startViewTransition is not available", () => {
      // @ts-ignore
      delete document.startViewTransition;
      const cb = vi.fn();
      
      transitionView(cb);
      
      expect(cb).toHaveBeenCalled();
    });
  });

  describe("parseSqliteDate", () => {
    it("should parse SQLite format correctly (YYYY-MM-DD HH:MM:SS)", () => {
      const dateStr = "2023-10-15 14:30:00";
      const result = parseSqliteDate(dateStr);
      expect(result.toISOString()).toBe("2023-10-15T14:30:00.000Z");
    });

    it("should parse ISO string correctly", () => {
      const dateStr = "2023-10-15T14:30:00Z";
      const result = parseSqliteDate(dateStr);
      expect(result.toISOString()).toBe("2023-10-15T14:30:00.000Z");
    });

    it("should parse standard dates", () => {
      const dateStr = "2023-10-15";
      const result = parseSqliteDate(dateStr);
      // Depending on timezone it will parse to midnight UTC
      expect(!isNaN(result.getTime())).toBe(true);
    });
  });
});
