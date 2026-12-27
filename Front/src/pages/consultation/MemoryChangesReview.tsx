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
      <p className="font-bold">What changes in the patient's history</p>

      {changes.length === 0 ? (
        <p className="text-sm text-hp-ink-2">No changes to allergies, medications or chronic conditions.</p>
      ) : (
        <ul className="space-y-2 text-sm">
          {changes.map((change) => (
            <li key={change.field} className="rounded-[10px] border border-border bg-hp-paper p-3">
              <span className="font-bold">{FIELD_LABELS[change.field]}</span>
              {change.added.map((item) => (
                <p key={`+${item}`} className="text-hp-green">+ Added: {item}</p>
              ))}
              {change.removed.map((item) => (
                <p key={`-${item}`} className="text-red-700">− Removed: {item}</p>
              ))}
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap gap-3">
        <button onClick={onConfirm} className="btn-primary">Confirm and sign</button>
        <button onClick={onCancel} className="btn-secondary">Cancel</button>
      </div>
    </div>
  );
}
