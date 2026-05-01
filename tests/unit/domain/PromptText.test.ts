/**
 * Unit tests: PromptText value object (TypeScript)
 */

import { PromptText } from "@/domain/value-objects/PromptText";

describe("PromptText", () => {
  it("accepts valid text", () => {
    const p = new PromptText("Hello, Claude!");
    expect(p.value).toBe("Hello, Claude!");
  });

  it("trims surrounding whitespace", () => {
    const p = new PromptText("   trimmed   ");
    expect(p.value).toBe("trimmed");
  });

  it("throws on empty string", () => {
    expect(() => new PromptText("")).toThrow("must not be empty");
  });

  it("throws on whitespace-only string", () => {
    expect(() => new PromptText("   ")).toThrow("must not be empty");
  });

  it("throws when exceeding max length", () => {
    expect(() => new PromptText("x".repeat(32_001))).toThrow("maximum length");
  });

  it("equality holds for same text", () => {
    expect(new PromptText("hi").equals(new PromptText("hi"))).toBe(true);
  });

  it("inequality holds for different text", () => {
    expect(new PromptText("hi").equals(new PromptText("bye"))).toBe(false);
  });
});
