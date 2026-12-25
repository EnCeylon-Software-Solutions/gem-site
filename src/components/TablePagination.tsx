import { useEffect, useState, type MouseEvent } from "react";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

/**
 * Client-side paging for a list of rows.
 * `resetKey` (e.g. the current search + filter) jumps back to page 1 when it changes.
 */
export function usePaged<T>(rows: T[], initialSize = 5, resetKey = "") {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(initialSize);
  useEffect(() => setPage(1), [resetKey, size]);
  const pageCount = Math.max(1, Math.ceil(rows.length / size));
  const current = Math.min(page, pageCount);
  const start = (current - 1) * size;
  return {
    rows: rows.slice(start, start + size),
    page: current,
    pageCount,
    size,
    total: rows.length,
    from: rows.length ? start + 1 : 0,
    to: Math.min(start + size, rows.length),
    setPage,
    setSize,
  };
}

type Paged = ReturnType<typeof usePaged<unknown>>;

/** Page numbers with ellipses, e.g. 1 … 4 5 6 … 12 */
function pageList(page: number, count: number): (number | "…")[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  const out: (number | "…")[] = [1];
  const lo = Math.max(2, page - 1);
  const hi = Math.min(count - 1, page + 1);
  if (lo > 2) out.push("…");
  for (let i = lo; i <= hi; i++) out.push(i);
  if (hi < count - 1) out.push("…");
  out.push(count);
  return out;
}

/** Footer for any table: "Showing x–y of n", rows-per-page and page buttons. */
export function TablePagination({
  paged,
  label = "rows",
  sizes = [5, 10, 20],
  className,
}: {
  paged: Pick<Paged, "page" | "pageCount" | "size" | "total" | "from" | "to" | "setPage" | "setSize">;
  label?: string;
  sizes?: number[];
  className?: string;
}) {
  const { page, pageCount, size, total, from, to, setPage, setSize } = paged;
  const go = (n: number) => (e: MouseEvent) => {
    e.preventDefault();
    if (n >= 1 && n <= pageCount && n !== page) setPage(n);
  };

  return (
    <div className={cn("mt-4 flex flex-col items-center justify-between gap-3 border-t pt-4 text-sm sm:flex-row", className)}>
      <div className="flex items-center gap-3 text-muted-foreground">
        <span>
          Showing <span className="font-medium text-foreground tabular-nums">{from}–{to}</span> of{" "}
          <span className="font-medium text-foreground tabular-nums">{total}</span> {label}
        </span>
        <Select value={String(size)} onValueChange={(v) => setSize(Number(v))}>
          <SelectTrigger size="sm" aria-label="Rows per page">
            <SelectValue>{(v: string) => `${v} / page`}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {sizes.map((s) => (
              <SelectItem key={s} value={String(s)}>
                {s} / page
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Pagination className="mx-0 w-auto">
        <PaginationContent className="rounded-lg bg-muted/50 p-1 ring-1 ring-foreground/5">
          <PaginationItem>
            <PaginationPrevious href="#" onClick={go(page - 1)} aria-disabled={page === 1} className="aria-disabled:pointer-events-none aria-disabled:opacity-50" />
          </PaginationItem>
          {pageList(page, pageCount).map((n, i) =>
            n === "…" ? (
              <PaginationItem key={`e${i}`}>
                <PaginationEllipsis />
              </PaginationItem>
            ) : (
              <PaginationItem key={n}>
                <PaginationLink
                  href="#"
                  isActive={n === page}
                  onClick={go(n)}
                  aria-label={`Page ${n}`}
                  className="data-[active=true]:border-transparent data-[active=true]:bg-primary data-[active=true]:text-primary-foreground data-[active=true]:hover:bg-primary/90 data-[active=true]:hover:text-primary-foreground"
                >
                  {n}
                </PaginationLink>
              </PaginationItem>
            ),
          )}
          <PaginationItem>
            <PaginationNext href="#" onClick={go(page + 1)} aria-disabled={page === pageCount} className="aria-disabled:pointer-events-none aria-disabled:opacity-50" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
