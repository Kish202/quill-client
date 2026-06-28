import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "./api";

export type InsuranceCompany = {
  cik: string;
  ticker: string;
  name: string;
  sic: string;
  sicDescription: string;
  exchange: string;
  state: string;
  city: string;
  fiscalYearEnd: string;
};

export const SIC_LABELS: Record<string, string> = {
  "6311": "Life Insurance",
  "6321": "Accident & Health",
  "6324": "Health Plans",
  "6331": "Property & Casualty",
  "6351": "Surety & Mortgage",
  "6361": "Title Insurance",
  "6411": "Insurance Brokers",
  "6282": "Investment Advice",
};

export function sicLabel(sic: string): string {
  return SIC_LABELS[sic] ?? "Insurance";
}

/** The full insurer index (static seed served by the API; cached forever). */
export function useCompanies() {
  return useQuery({
    queryKey: ["companies"],
    queryFn: () =>
      api<{ companies: InsuranceCompany[] }>("/api/companies").then((d) => d.companies),
    staleTime: Infinity,
  });
}

/** cik → company lookup map. */
export function useCompanyMap() {
  const { data } = useCompanies();
  return useMemo(
    () => new Map((data ?? []).map((c) => [c.cik, c])),
    [data]
  );
}
