import WelcomeHero from "./WelcomeHero";
import VisitSection from "./VisitSection";
import NoteBanner from "./NoteBanner";
import ChartSection from "./ChartSection";
import SearchSection from "./SearchSection";
import MetricsSection from "./MetricsSection";
import RulesSection from "./RulesSection";
import DemoSection from "./DemoSection";
import WelcomeFooter from "./WelcomeFooter";

export default function Welcome() {
  return (
    <div className="landing overflow-x-clip bg-white leading-[1.55] text-hp-ink antialiased">
      <WelcomeHero />
      <VisitSection />
      <NoteBanner />
      <ChartSection />
      <SearchSection />
      <MetricsSection />
      <RulesSection />
      <DemoSection />
      <WelcomeFooter />
    </div>
  );
}
