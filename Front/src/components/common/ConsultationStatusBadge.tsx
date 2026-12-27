import { CheckCircle2, Eye, PencilLine } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const statusStyle: Record<string, { label: string; pill: string; icon: LucideIcon }> = {
  signed: { label: "Signed", pill: "bg-[#E4EFEC] text-hp-green", icon: CheckCircle2 },
  reviewed: { label: "Reviewed", pill: "bg-[#BFE3D6] text-hp-green-dark", icon: Eye },
  draft: { label: "Draft", pill: "bg-[#F7DE9C] text-hp-ink", icon: PencilLine },
};

export function ConsultationStatusBadge({ status }: { status: string }) {
  const style = statusStyle[status] ?? { label: status, pill: "bg-muted text-hp-ink-2", icon: PencilLine };
  const Icon = style.icon;

  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${style.pill}`}>
      <Icon aria-hidden="true" className="h-3.5 w-3.5" />
      {style.label}
    </span>
  );
}
