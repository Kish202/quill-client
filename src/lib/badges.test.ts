import { describe, it, expect } from "vitest";
import { sicTone } from "./badges";

describe("sicTone", () => {
  it("returns a tinted class for known SIC codes", () => {
    expect(sicTone("6331")).toContain("bg-");
    expect(sicTone("6311")).toContain("dark:");
  });
  it("falls back for unknown SIC codes", () => {
    expect(sicTone("9999")).toBe("bg-canvas text-foreground/60");
  });
});
