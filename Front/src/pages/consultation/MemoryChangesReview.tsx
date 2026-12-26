import type { MemoryChange } from "@/types/consultation";

const FIELD_LABELS: Record<MemoryChange["field"], string> = {
  allergies: "Allergies",
  medications: "Medications",
  chronic_diseases: "Chronic conditions",
};

interface MemoryChangesReviewProps {
  changes: MemoryChange[];
  onConfirm: () => void;
  onCancel: () => void;
}

export default function MemoryChangesReview({ changes, onConfirm, onCancel }: MemoryChangesReviewProps) {
  return (
    <div role="region" aria-label="Patient memory changes" className="space-y-3">
      <p className="text-sm font-semibold text-foreground">Changes to the patient memory</p>

      {changes.length === 0 ? (
        <p className="text-sm text-muted-foreground">No changes to allergies, medications or chronic conditions.</p>
      ) : (
        <ul className="space-y-2 text-sm">
          {changes.map((change) => (
            <li key={change.field} className="rounded-lg border border-border/60 bg-muted/60 p-3">
              <span className="font-medium text-foreground">{FIELD_LABELS[change.field]}</span>
              {change.added.map((item) => (
                <p key={`+${item}`} className="text-emerald-700">+ Added: {item}</p>
              ))}
              {change.removed.map((item) => (
                <p key={`-${item}`} className="text-rose-700">− Removed: {item}</p>
              ))}
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          onClick={onConfirm}
          className="neu-card rounded-xl border border-navy-elevated/60 bg-navy-elevated px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:brightness-110"
        >
          Confirm and sign
        </button>
        <button onClick={onCancel} className="rounded-xl border border-border px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground">
          Cancel
        </button>
      </div>
    </div>
  );
}
