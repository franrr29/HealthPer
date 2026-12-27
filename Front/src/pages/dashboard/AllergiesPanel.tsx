import type { TopConditions } from "@/types/doctor";
import { Panel } from "./Panel";
import { RankingList } from "./RankingList";

export function AllergiesPanel({ items = [] }: { items?: TopConditions["topAllergies"] }) {
  return (
    <Panel id="allergies" title="Reported allergies">
      <RankingList items={items.map((item) => ({ name: item.allergy, count: item.patientCount }))} barColor="bg-hp-coral" />
    </Panel>
  );
}
