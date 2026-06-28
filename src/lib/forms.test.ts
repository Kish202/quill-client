import { describe, it, expect } from "vitest";
import { formLabel, formTone, FORM_FILTERS } from "./forms";

describe("formLabel", () => {
  it("maps known forms to friendly labels", () => {
    expect(formLabel("10-K")).toBe("Annual report");
    expect(formLabel("8-K")).toBe("Current report");
    expect(formLabel("DEF 14A")).toBe("Proxy statement");
  });
  it("falls back to 'Filing' for unknown forms", () => {
    expect(formLabel("ZZZ")).toBe("Filing");
  });
});

describe("formTone", () => {
  it("returns tailwind classes per form family", () => {
    expect(formTone("10-K")).toContain("bg-");
    expect(formTone("8-K")).toContain("bg-");
  });
});

describe("FORM_FILTERS", () => {
  it("exposes filter buckets", () => {
    expect(FORM_FILTERS.length).toBeGreaterThan(0);
    expect(FORM_FILTERS[0]).toHaveProperty("forms");
  });
});
