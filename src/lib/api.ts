// Typed client for the Quill Express API. In dev, Vite proxies /api → :3001
// (keeps it same-origin so the auth cookie flows). In prod, set VITE_API_URL.

const BASE = import.meta.env.VITE_API_URL || "";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function api<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
    ...opts,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(res.status, (data as { error?: string })?.error || res.statusText);
  }
  return data as T;
}

/* ------------------------------- Types ------------------------------- */

export type FeedRow = {
  cik: string;
  company: string;
  ticker: string;
  sic: string;
  form: string;
  filedAt: string;
  documentUrl: string;
  accessionNoDash: string;
  isSeed: boolean;
};

export type Filing = {
  accessionNumber: string;
  accessionNoDash: string;
  form: string;
  filingDate: string;
  reportDate: string;
  acceptanceDateTime: string;
  primaryDocument: string;
  primaryDocDescription: string;
  items: string;
  size: number;
  isXBRL: boolean;
  indexUrl: string;
  documentUrl: string;
};

export type KeyFinancials = {
  revenue: number | null;
  netIncome: number | null;
  assets: number | null;
  equity: number | null;
  fy: string | null;
};

export type CompanyHeader = {
  cik: string;
  name: string;
  sic: string;
  sicDescription: string;
  tickers: string[];
  exchanges: string[];
  fiscalYearEnd?: string;
  stateOfIncorporation?: string;
  website?: string;
  address?: { street1?: string; city?: string; stateOrCountry?: string; zipCode?: string };
};

export type CompanyDetail = {
  company: CompanyHeader;
  filings: Filing[];
  financials: KeyFinancials | null;
};

export type FilingsResponse = {
  total: number;
  returned: number;
  rows: FeedRow[];
  error?: string;
};

export type HomeStats = {
  companies: number;
  filingsThisWeek: number;
  eightK30d: number;
  recent: FeedRow[];
};

/* ----------------------------- Endpoints ----------------------------- */

export function getFilings(params: {
  q?: string;
  forms?: string;
  from?: number;
  startdt?: string;
  enddt?: string;
}): Promise<FilingsResponse> {
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  if (params.forms) sp.set("forms", params.forms);
  if (params.from) sp.set("from", String(params.from));
  if (params.startdt) sp.set("startdt", params.startdt);
  if (params.enddt) sp.set("enddt", params.enddt);
  return api<FilingsResponse>(`/api/filings?${sp.toString()}`);
}

export function getCompany(cik: string): Promise<CompanyDetail> {
  return api<CompanyDetail>(`/api/companies/${cik}`);
}

export function getHome(): Promise<HomeStats> {
  return api<HomeStats>("/api/home");
}

export type FinancialsRow = { cik: string; fin: KeyFinancials | null };
export function getFinancials(): Promise<{ rows: FinancialsRow[] }> {
  return api<{ rows: FinancialsRow[] }>("/api/financials");
}

/* ----------------------- Verification / reset ----------------------- */

export const forgotPassword = (email: string) =>
  api<{ ok: boolean }>("/api/auth/forgot", {
    method: "POST",
    body: JSON.stringify({ email }),
  });

export const resetPassword = (token: string, password: string) =>
  api<{ ok: boolean }>("/api/auth/reset", {
    method: "POST",
    body: JSON.stringify({ token, password }),
  });

export const resendVerification = (email: string) =>
  api<{ ok: boolean }>("/api/auth/resend-verification", {
    method: "POST",
    body: JSON.stringify({ email }),
  });

/* -------------------------------- Alerts -------------------------------- */

export type AlertPrefs = {
  enabled: boolean;
  watchlistOnly: boolean;
  forms: string; // comma-separated form families
  frequency: "realtime" | "daily" | "weekly";
  email: string;
};

export const getAlerts = () => api<AlertPrefs>("/api/alerts");

export const saveAlerts = (p: AlertPrefs) =>
  api<{ ok: boolean }>("/api/alerts", { method: "PUT", body: JSON.stringify(p) });

export const testAlert = (p: {
  watchlistOnly: boolean;
  forms: string;
  email: string;
}) =>
  api<{ ok: boolean; count: number }>("/api/alerts/test", {
    method: "POST",
    body: JSON.stringify(p),
  });
