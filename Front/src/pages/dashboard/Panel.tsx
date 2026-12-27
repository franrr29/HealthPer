type PanelProps = {
  id: string;
  title: string;
  children: React.ReactNode;
};

export function Panel({ id, title, children }: PanelProps) {
  return (
    <section id={id} className="flex h-full scroll-mt-6 flex-col">
      <h2 className="mb-3 text-xl font-semibold tracking-tight">{title}</h2>
      <div className="flex-1 overflow-hidden rounded-[10px] border border-[#D9D5C8] bg-white">{children}</div>
    </section>
  );
}
