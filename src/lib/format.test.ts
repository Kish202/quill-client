import { describe, it, expect } from "vitest";
import {
  formatDate,
  companyName,
  titleCase,
  formatUsdCompact,
  formatBytes,
  formatFiscalYearEnd,
  formatNumber,
} from "./format";

describe("formatDate", () => {
  it("formats an ISO date", () => {
    expect(formatDate("2026-06-26")).toBe("Jun 26, 2026");
  });
  it("returns a dash for empty input", () => {
    expect(formatDate()).toBe("—");
  });
});

describe("companyName", () => {
  it("strips a trailing /XX state suffix and title-cases", () => {
    expect(companyName("CLOVER HEALTH INVESTMENTS, CORP. /DE")).toBe(
      "Clover Health Investments, Corp."
    );
  });
  it("title-cases a plain name", () => {
    expect(companyName("ALLSTATE CORP")).toBe("Allstate Corp");
  });
});

describe("titleCase", () => {
  it("title-cases a city", () => {
    expect(titleCase("MAYFIELD VILLAGE")).toBe("Mayfield Village");
  });
  it("keeps Llc/Plc upper", () => {
    expect(titleCase("ACME LLC")).toBe("Acme LLC");
  });
});

describe("formatUsdCompact", () => {
  it("compacts millions and billions", () => {
    expect(formatUsdCompact(1_234_567)).toBe("$1.23M");
    expect(formatUsdCompact(2_500_000_000)).toBe("$2.50B");
  });
  it("handles null", () => {
    expect(formatUsdCompact(undefined)).toBe("—");
  });
});

describe("formatBytes / formatFiscalYearEnd / formatNumber", () => {
  it("formats bytes", () => {
    expect(formatBytes(2048)).toBe("2 KB");
  });
  it("formats fiscal year end MMDD", () => {
    expect(formatFiscalYearEnd("1231")).toBe("Dec 31");
  });
  it("formats numbers with separators", () => {
    expect(formatNumber(1234567)).toBe("1,234,567");
  });
});
