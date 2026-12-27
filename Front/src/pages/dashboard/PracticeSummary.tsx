import { ChevronDown } from "lucide-react";
import type { TopConditions } from "@/types/doctor";
import { ChronicConditionsPanel } from "./ChronicConditionsPanel";
import { AllergiesPanel } from "./AllergiesPanel";

interface PracticeSummaryProps {
  topConditions?: TopConditions;
}

export function PracticeSummary({ topConditions }: PracticeSummaryProps) {
  return (
    <details id="practice-summary" className="group rounded-[10px] border border-[#D9D5C8] bg-[#EAF1EF]">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block text-xl font-semibold tracking-tight">What your patients have in common</span>
          <span className="block text-sm text-hp-ink-2">Most frequent chronic conditions and reported allergies</span>
        </span>
        <ChevronDown aria-hidden="true" className="h-5 w-5 shrink-0 text-hp-green transition-transform group-open:rotate-180" />
      </summary>
      <div className="grid grid-cols-1 gap-6 px-5 pb-5 lg:grid-cols-2">
        <ChronicConditionsPanel items={topConditions?.topChronicDiseases} />
        <AllergiesPanel items={topConditions?.topAllergies} />
      </div>
    </details>
  );
}
