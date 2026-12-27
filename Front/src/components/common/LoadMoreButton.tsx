interface LoadMoreButtonProps {
  hasMore: boolean;
  isLoading: boolean;
  onClick: () => void;
}

export function LoadMoreButton({ hasMore, isLoading, onClick }: LoadMoreButtonProps) {
  if (!hasMore) return null;

  return (
    <div className="flex justify-center">
      <button
        type="button"
        onClick={onClick}
        disabled={isLoading}
        className="btn-secondary"
      >
        {isLoading ? "Loading…" : "Load more"}
      </button>
    </div>
  );
}
