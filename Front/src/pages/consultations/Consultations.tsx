import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { useCursorPages } from "@/hooks/useCursorPages";
import { getConsultationsPage } from "@/services/consultations.service";
import { LoadMoreButton } from "@/components/common/LoadMoreButton";
import type { ConsultationFilter } from "@/types/consultation";
import { formatShortDate } from "@/lib/utils";
import { ConsultationStatusBadge } from "@/components/common/ConsultationStatusBadge";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "pending", label: "Unsigned" },
  { value: "draft", label: "Draft" },
  { value: "reviewed", label: "Reviewed" },
  { value: "signed", label: "Signed" },
] as const satisfies readonly { value: ConsultationFilter; label: string }[];

export default function Consultations() {
  const [searchParams] = useSearchParams();
  const [filter, setFilter] = useState<ConsultationFilter>(
    () => FILTERS.find((f) => f.value === searchParams.get("status"))?.value ?? "all",
  );

  const { items: consultations, isLoading, error, hasNextPage, isFetchingNextPage, fetchNextPage } = useCursorPages(
    ["consultations", "list", filter],
    (cursor) => getConsultationsPage({ status: filter, cursor }),
  );

  if (error) {
    return (
      <div className="alert-error p-6">
        We could not load your visits: {error.message}
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <h1 className="page-title">Visits</h1>

      <div role="tablist" aria-label="Filter by status" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {FILTERS.map((f) => {
          const isActive = filter === f.value;
          return (
            <button
              key={f.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setFilter(f.value)}
              className={`shrink-0 touch-manipulation rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hp-green focus-visible:ring-offset-2 ${
                isActive
                  ? "border-hp-green bg-hp-green text-white"
                  : "border-input bg-white text-hp-ink-2 hover:border-hp-green"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <div className="card overflow-hidden">
        {consultations.length === 0 ? (
          <p className="px-6 py-5 text-sm text-muted-foreground">
            {isLoading ? "Getting your visits…" : filter === "all" ? "No visits yet." : "No visits with this status."}
          </p>
        ) : (
          consultations.map((consultation, i) => (
            <Link
              key={consultation.id}
              to={`/patients/${consultation.patient_id}/consultations/${consultation.id}`}
              className={`flex min-w-0 items-center gap-3 px-5 py-4 transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-hp-green sm:px-6 ${i === 0 ? "" : "border-t border-border/70"}`}
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{consultation.patient_name}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {formatShortDate(consultation.created_at)}
                </p>
              </div>
              <ConsultationStatusBadge status={consultation.status} />
              <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground" />
            </Link>
          ))
        )}
      </div>

      <LoadMoreButton hasMore={hasNextPage} isLoading={isFetchingNextPage} onClick={() => fetchNextPage()} />
    </div>
  );
}
