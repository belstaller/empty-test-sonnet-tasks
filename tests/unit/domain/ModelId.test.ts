/**
 * Unit tests: ModelId value object (TypeScript)
 */

import { ModelId } from "@/domain/value-objects/ModelId";

describe("ModelId", () => {
  it("accepts a valid provider/model string", () => {
    const id = new ModelId("anthropic/claude-3-5-sonnet");
    expect(id.value).toBe("anthropic/claude-3-5-sonnet");
  });

  it("exposes provider and modelName", () => {
    const id = new ModelId("openai/gpt-4o");
    expect(id.provider).toBe("openai");
    expect(id.modelName).toBe("gpt-4o");
  });

  it("throws on empty string", () => {
    expect(() => new ModelId("")).toThrow("must not be empty");
  });

  it("throws on invalid format (no slash)", () => {
    expect(() => new ModelId("claude")).toThrow("invalid");
  });

  it("equals returns true for same value", () => {
    const a = new ModelId("anthropic/claude-3-5-sonnet");
    const b = new ModelId("anthropic/claude-3-5-sonnet");
    expect(a.equals(b)).toBe(true);
  });

  it("equals returns false for different values", () => {
    const a = new ModelId("anthropic/claude-3-5-sonnet");
    const b = new ModelId("openai/gpt-4o");
    expect(a.equals(b)).toBe(false);
  });

  it("defaultSonnet returns the correct model", () => {
    const id = ModelId.defaultSonnet();
    expect(id.value).toBe("anthropic/claude-3-5-sonnet");
  });
});
