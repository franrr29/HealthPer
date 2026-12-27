interface DeleteConfirmModalProps {
  patientName: string;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteConfirmModal({ patientName, isDeleting, onCancel, onConfirm }: DeleteConfirmModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-hp-ink/40 p-4 backdrop-blur-sm">
      <div className="card w-full max-w-sm animate-pop space-y-4 p-5">
        <h3 className="section-title">Delete patient</h3>
        <p className="text-sm text-hp-ink-2">
          Are you sure you want to delete <span className="font-bold text-hp-ink">{patientName}</span>? This can't be undone.
        </p>
        <div className="flex justify-end gap-2">
          <button onClick={onCancel} disabled={isDeleting} className="btn-secondary">Cancel</button>
          <button onClick={onConfirm} disabled={isDeleting} className="btn-danger">
            {isDeleting ? "Deleting..." : "Delete patient"}
          </button>
        </div>
      </div>
    </div>
  );
}
