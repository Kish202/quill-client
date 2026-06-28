import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

import type { InsuranceCompany } from "./companies";
import { sicLabel } from "./companies";
import type { CompanyDetail, FeedRow } from "./api";
import {
  companyName,
  titleCase,
  formatDate,
  formatBytes,
  formatUsdCompact,
  formatFiscalYearEnd,
} from "./format";
import { formLabel } from "./forms";

// Brand palette
const INK: [number, number, number] = [43, 41, 38]; // #2b2926
const LIME: [number, number, number] = [235, 242, 18]; // #ebf212
const HEAD_BG: [number, number, number] = [245, 245, 243];
const HEAD_TX: [number, number, number] = [67, 67, 67];
const LINE: [number, number, number] = [223, 223, 224];
const BODY_TX: [number, number, number] = [40, 40, 40];

const fill = (pdf: jsPDF, c: [number, number, number]) =>
  pdf.setFillColor(c[0], c[1], c[2]);
const draw = (pdf: jsPDF, c: [number, number, number]) =>
  pdf.setDrawColor(c[0], c[1], c[2]);
const ink = (pdf: jsPDF, c: [number, number, number]) =>
  pdf.setTextColor(c[0], c[1], c[2]);

// jsPDF's built-in Helvetica is Latin-1 only — fold smart punctuation, drop the rest.
const s = (t: unknown): string =>
  String(t ?? "")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/…/g, "...")
    .replace(/·/g, "-")
    .replace(/[^\x00-\xFF]/g, "");

const today = () =>
  new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

/* ---------------------- cover illustration (my own SVG) ---------------------- */

function coverSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="420" viewBox="0 0 1000 420" fill="none">
    <rect x="360" y="58" width="280" height="320" rx="16" fill="#34332f" stroke="#ebf212" stroke-width="2.5"/>
    <rect x="392" y="92" width="120" height="14" rx="7" fill="#ebf212"/>
    <rect x="392" y="118" width="216" height="8" rx="4" fill="#6b6a66"/>
    <g fill="#56554f">
      <rect x="392" y="158" width="216" height="7" rx="3.5"/>
      <rect x="392" y="176" width="196" height="7" rx="3.5"/>
      <rect x="392" y="194" width="216" height="7" rx="3.5"/>
      <rect x="392" y="212" width="150" height="7" rx="3.5"/>
    </g>
    <rect x="392" y="242" width="92" height="22" rx="11" fill="#2f7a44"/>
    <g fill="#56554f">
      <rect x="392" y="292" width="216" height="7" rx="3.5"/>
      <rect x="392" y="310" width="176" height="7" rx="3.5"/>
      <rect x="392" y="328" width="206" height="7" rx="3.5"/>
    </g>
    <g transform="translate(566,250) rotate(18) scale(4.2)" fill="none" stroke="#ebf212" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/>
      <line x1="16" y1="8" x2="2" y2="22"/>
      <line x1="17.5" y1="15" x2="9" y2="15"/>
    </g>
    <g stroke="#ebf212" stroke-width="2.2" stroke-linecap="round" opacity="0.85">
      <path d="M150 116 h24 M162 104 v24"/>
      <path d="M832 300 h20 M842 290 v20"/>
    </g>
    <g fill="#ebf212" opacity="0.8">
      <circle cx="232" cy="300" r="5"/>
      <circle cx="790" cy="118" r="5"/>
      <circle cx="168" cy="220" r="3"/>
      <circle cx="812" cy="210" r="3"/>
    </g>
  </svg>`;
}

function svgToPng(svg: string, width: number, height: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("no canvas context"));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("svg render failed"));
    };
    img.src = url;
  });
}

/* ------------------------------- cover page -------------------------------- */

async function coverPage(
  pdf: jsPDF,
  title: string,
  subtitle: string,
  meta: string[]
) {
  const w = pdf.internal.pageSize.getWidth();
  const h = pdf.internal.pageSize.getHeight();
  const m = 16;

  fill(pdf, INK);
  pdf.rect(0, 0, w, h, "F");

  // brand wordmark
  fill(pdf, LIME);
  pdf.roundedRect(m, m, 6, 6, 1.5, 1.5, "F");
  ink(pdf, [255, 255, 255]);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(15);
  pdf.text("Quill", m + 9, m + 5);

  // title
  pdf.setFontSize(30);
  ink(pdf, [255, 255, 255]);
  const titleLines = pdf.splitTextToSize(s(title), w - 2 * m);
  pdf.text(titleLines, m, 86);

  // subtitle
  if (subtitle) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(13);
    ink(pdf, [190, 190, 188]);
    pdf.text(s(subtitle), m, 86 + titleLines.length * 11 + 2);
  }

  // illustration
  try {
    const png = await svgToPng(coverSvg(), 1000, 420);
    const iw = w - 2 * m;
    pdf.addImage(png, "PNG", m, 116, iw, iw * 0.42);
  } catch {
    // illustration is decorative — skip on failure
  }

  // meta
  pdf.setFontSize(11);
  ink(pdf, [210, 210, 208]);
  let my = 234;
  for (const line of meta) {
    pdf.text(s(line), m, my);
    my += 7;
  }

  // footer
  const fy = h - 22;
  draw(pdf, LIME);
  pdf.setLineWidth(0.6);
  pdf.line(m, fy, w - m, fy);
  pdf.setFontSize(10);
  ink(pdf, [170, 170, 168]);
  pdf.text("Quill - Insurance SEC Filings", m, fy + 8);
  pdf.text(today(), w - m, fy + 8, { align: "right" });

  pdf.addPage();
}

/* ------------------------------- content bits ------------------------------ */

function heading(pdf: jsPDF, text: string, y: number): number {
  const h = pdf.internal.pageSize.getHeight();
  if (y > h - 30) {
    pdf.addPage();
    y = 20;
  }
  fill(pdf, LIME);
  pdf.roundedRect(14, y - 4, 3, 5, 1, 1, "F");
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(14);
  ink(pdf, INK);
  pdf.text(s(text), 20, y);
  return y + 8;
}

type ColStyles = Record<
  number,
  { cellWidth?: number | "auto"; fontStyle?: "bold" }
>;

function table(
  pdf: jsPDF,
  head: string[],
  body: string[][],
  startY: number,
  columnStyles?: ColStyles
): number {
  autoTable(pdf, {
    startY,
    head: [head.map(s)],
    body: body.map((r) => r.map(s)),
    theme: "grid",
    headStyles: {
      fillColor: HEAD_BG,
      textColor: HEAD_TX,
      fontStyle: "bold",
      fontSize: 9,
      cellPadding: 2.5,
    },
    styles: {
      fontSize: 8.5,
      textColor: BODY_TX,
      lineColor: LINE,
      lineWidth: 0.3,
      cellPadding: 2.5,
      overflow: "linebreak",
    },
    margin: { left: 14, right: 14 },
    columnStyles,
  });
  return (
    (pdf as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable
      .finalY + 10
  );
}

/* ------------------------------- public API -------------------------------- */

/** A cover + grid table of companies (used by the Companies and Watchlists pages). */
export async function downloadCompaniesPdf(
  rows: InsuranceCompany[],
  opts: { title: string; subtitle?: string; filename: string }
) {
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  await coverPage(pdf, opts.title, opts.subtitle ?? "", [
    `${rows.length} ${rows.length === 1 ? "company" : "companies"}`,
    "Source: SEC EDGAR",
    `Generated ${today()}`,
  ]);

  let y = heading(pdf, opts.title, 20);
  const body = rows.map((c) => [
    companyName(c.name),
    c.ticker,
    c.cik,
    sicLabel(c.sic),
    c.exchange || "-",
    `${titleCase(c.city)}${c.state ? ", " + c.state : ""}`,
  ]);
  table(pdf, ["Company", "Ticker", "CIK", "Line of business", "Exchange", "Headquarters"], body, y, {
    0: { cellWidth: 48 },
    1: { cellWidth: 18 },
    2: { cellWidth: 24 },
    3: { cellWidth: 34 },
    4: { cellWidth: 22 },
    5: { cellWidth: "auto" },
  });

  pdf.save(opts.filename);
}

/** A cover + full profile, financials, and filings for one company. */
export async function downloadCompanyPdf(detail: CompanyDetail) {
  const { company, filings, financials } = detail;
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  const ticker = company.tickers?.[0] || "";
  const subtitle = [ticker, company.exchanges?.[0], sicLabel(company.sic)]
    .filter(Boolean)
    .join(" - ");

  await coverPage(pdf, titleCase(company.name), subtitle, [
    `CIK ${company.cik}`,
    `${filings.length} recent filings`,
    `Generated ${today()}`,
  ]);

  // Profile
  let y = heading(pdf, "Company profile", 20);
  const hq = company.address
    ? `${titleCase(company.address.city || "")}${
        company.address.stateOrCountry ? ", " + company.address.stateOrCountry : ""
      }`
    : "-";
  y = table(
    pdf,
    ["Field", "Value"],
    [
      ["CIK", company.cik],
      ["Ticker", ticker || "-"],
      ["Exchange", company.exchanges?.[0] || "-"],
      ["Line of business", `${company.sic} - ${company.sicDescription || sicLabel(company.sic)}`],
      ["Headquarters", hq],
      ["Fiscal year end", formatFiscalYearEnd(company.fiscalYearEnd)],
      ["Incorporated", company.stateOfIncorporation || "-"],
      ["Website", company.website || "-"],
    ],
    y,
    { 0: { cellWidth: 50, fontStyle: "bold" }, 1: { cellWidth: "auto" } }
  );

  // Financials
  const hasFin =
    financials &&
    (financials.revenue != null ||
      financials.netIncome != null ||
      financials.assets != null ||
      financials.equity != null);
  if (hasFin && financials) {
    y = heading(pdf, `Financial highlights${financials.fy ? ` (FY ${financials.fy})` : ""}`, y);
    y = table(
      pdf,
      ["Metric", "Latest annual (XBRL)"],
      [
        ["Total revenue", financials.revenue != null ? formatUsdCompact(financials.revenue) : "-"],
        ["Net income", financials.netIncome != null ? formatUsdCompact(financials.netIncome) : "-"],
        ["Total assets", financials.assets != null ? formatUsdCompact(financials.assets) : "-"],
        ["Shareholders' equity", financials.equity != null ? formatUsdCompact(financials.equity) : "-"],
      ],
      y,
      { 0: { cellWidth: 70, fontStyle: "bold" }, 1: { cellWidth: "auto" } }
    );
  }

  // Filings
  y = heading(pdf, "Recent filings", y);
  const fbody = filings.slice(0, 80).map((f) => [
    f.form,
    f.primaryDocDescription || formLabel(f.form),
    formatDate(f.filingDate),
    f.reportDate ? formatDate(f.reportDate) : "-",
    formatBytes(f.size),
  ]);
  table(pdf, ["Form", "Description", "Filed", "Period", "Size"], fbody, y, {
    0: { cellWidth: 20 },
    1: { cellWidth: "auto" },
    2: { cellWidth: 26 },
    3: { cellWidth: 26 },
    4: { cellWidth: 20 },
  });

  pdf.save(`quill-${ticker || company.cik}.pdf`);
}

/** A cover + grid table of a filings feed (used by the Exports page). */
export async function downloadFilingsPdf(
  rows: FeedRow[],
  opts: { title: string; subtitle?: string; filename: string }
) {
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  await coverPage(pdf, opts.title, opts.subtitle ?? "", [
    `${rows.length} filings`,
    "Source: SEC EDGAR full-text search",
    `Generated ${today()}`,
  ]);

  let y = heading(pdf, opts.title, 20);
  const body = rows.map((r) => [
    companyName(r.company),
    r.ticker || "-",
    r.form,
    formatDate(r.filedAt),
    r.cik,
  ]);
  table(pdf, ["Company", "Ticker", "Form", "Filed", "CIK"], body, y, {
    0: { cellWidth: "auto" },
    1: { cellWidth: 22 },
    2: { cellWidth: 26 },
    3: { cellWidth: 30 },
    4: { cellWidth: 30 },
  });

  pdf.save(opts.filename);
}
