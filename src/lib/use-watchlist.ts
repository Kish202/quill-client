import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import { useAuth } from "./auth";

const KEY = ["watchlist"];

/** Shared watchlist state (React Query cache) — every component stays in sync. */
export function useWatchlist() {
  const { user } = useAuth();
  const qc = useQueryClient();

  const { data: ciks = [], isLoading } = useQuery({
    queryKey: KEY,
    queryFn: () => api<{ ciks: string[] }>("/api/watchlist").then((d) => d.ciks),
    enabled: !!user,
  });

  const mutation = useMutation({
    mutationFn: ({ cik, on }: { cik: string; on: boolean }) =>
      api("/api/watchlist", {
        method: on ? "DELETE" : "POST",
        body: JSON.stringify({ cik }),
      }),
    onMutate: async ({ cik, on }) => {
      await qc.cancelQueries({ queryKey: KEY });
      const prev = qc.getQueryData<string[]>(KEY);
      qc.setQueryData<string[]>(KEY, (old = []) =>
        on ? old.filter((c) => c !== cik) : [...old, cik]
      );
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(KEY, ctx.prev);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: KEY }),
  });

  const has = (cik: string) => ciks.includes(cik.padStart(10, "0"));

  const toggle = (cik: string) => {
    const padded = cik.padStart(10, "0");
    mutation.mutate({ cik: padded, on: ciks.includes(padded) });
  };

  return { ciks, ready: !isLoading, has, toggle };
}
