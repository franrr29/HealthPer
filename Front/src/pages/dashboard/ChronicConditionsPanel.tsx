import type { TopConditions } from "@/types/doctor";
import { Panel } from "./Panel";
import { RankingList } from "./RankingList";

export function ChronicConditionsPanel({ items = [] }: { items?: TopConditions["topChronicDiseases"] }) {
  return (
    <Panel id="chronic-conditions" title="Chronic conditions">
      <RankingList items={items.map((item) => ({ name: item.condition, count: item.patientCount }))} barColor="bg-hp-green" />
    </Panel>
  );
}
