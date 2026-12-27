type RankingListProps = {
  items: { name: string; count: number }[];
  barColor: string;
};

export function RankingList({ items, barColor }: RankingListProps) {
  const total = items.reduce((sum, item) => sum + item.count, 0);

  return (
    <ul className="px-5">
      {items.map((item) => (
        <li key={item.name} className="flex items-center gap-4 border-t border-hp-line py-3.5 first:border-t-0">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{item.name}</p>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-hp-line">
              <div className={`h-full rounded-full ${barColor}`} style={{ width: `${total ? Math.round((item.count / total) * 100) : 0}%` }} />
            </div>
          </div>
          <span className="text-xl tabular-nums">{item.count}</span>
        </li>
      ))}
    </ul>
  );
}
