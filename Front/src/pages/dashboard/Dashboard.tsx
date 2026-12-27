import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { getPatientsNeedingFollowUp } from "@/services/patients.service";
import { getDoctorData, getDoctorInsights, getDoctorStats, getRecentActivity, getTopConditions } from "@/services/doctor.service";
import { getConsultationsPage } from "@/services/consultations.service";
import { DoctorHeader } from "./DoctorHeader";
import { StatsRow } from "./StatsRow";
import { PendingSignatures } from "./PendingSignatures";
import { QuickActions } from "./QuickActions";
import { FollowUpsPanel } from "./FollowUpsPanel";
import { RecentActivityList } from "./RecentActivityList";
import { MonthlyChart } from "./MonthlyChart";
import { PracticeMetrics } from "./PracticeMetrics";
import Reveal from "@/components/common/Reveal";
import { PracticeSummary } from "./PracticeSummary";

const PENDING_PREVIEW = 5;

export default function Dashboard() {

  //datos del doctor
  const { data: doctorData, isLoading: isDoctorLoading, error: doctorError } = useQuery({
    queryKey: ["doctorData"],
    queryFn: getDoctorData,
  });

  const { data: insights, isLoading: isInsightsLoading, error: insightsError } = useQuery({
    queryKey: ["doctorInsights"],
    queryFn: getDoctorInsights,
  });

  //datos estadisticas de consultas, pacientes y demas
  const { data: doctorStats, isLoading: isDoctorStatsLoading, error: doctorStatsError } = useQuery({
    queryKey: ["doctorStats"],
    queryFn: getDoctorStats,
  });

  //condiciones cronicas y alergias
  const { data: topConditions } = useQuery({
    queryKey: ["topConditions"],
    queryFn: getTopConditions,
  });

  const { data: followUps } = useQuery({
    queryKey: ["patientsNeedingFollowUp"],
    queryFn: getPatientsNeedingFollowUp,
  });

  const { data: pending } = useQuery({
    queryKey: ["consultations", "pending-preview"],
    queryFn: () => getConsultationsPage({ status: "pending", limit: PENDING_PREVIEW }),
  });

  const { data: activity } = useQuery({
    queryKey: ["recentActivity"],
    queryFn: getRecentActivity,
  });

  const location = useLocation();

  useEffect(() => {
    if (location.hash && !isInsightsLoading && !isDoctorLoading && !isDoctorStatsLoading) {
      const el = document.getElementById(location.hash.slice(1));
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [location, isInsightsLoading, isDoctorLoading, isDoctorStatsLoading]);

  if (isInsightsLoading || isDoctorLoading || isDoctorStatsLoading) {
    return (
      <div className="animate-pulse p-8 text-hp-ink-2">
        Getting your day ready...
      </div>
    );
  }

  const error = insightsError || doctorError || doctorStatsError;

  if (error) {
    return (
      <div className="flex items-center justify-between rounded-[10px] border border-red-300 bg-red-50 p-6 text-sm font-medium text-red-700">
        <span>We could not load your dashboard: {error.message}</span>
        <button
          onClick={() => window.location.reload()}
          className="font-semibold underline underline-offset-2 hover:opacity-80 transition-opacity"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-8">
      <Reveal>
        <DoctorHeader doctorData={doctorData} pendingCount={doctorStats?.pendingDrafts ?? 0} />
      </Reveal>

      <Reveal delay={100}>
        <QuickActions />
      </Reveal>

      <Reveal delay={200}>
        <StatsRow
          totalPatients={insights?.totalPatients ?? 0}
          totalConsultations={doctorStats?.totalConsultations ?? 0}
          pendingDrafts={doctorStats?.pendingDrafts ?? 0}
        />
      </Reveal>

      <Reveal>
        <PendingSignatures consultations={pending?.items} total={doctorStats?.pendingDrafts ?? 0} />
      </Reveal>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Reveal>
          <FollowUpsPanel patients={followUps} />
        </Reveal>
        <Reveal delay={150}>
          <RecentActivityList activity={activity} />
        </Reveal>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Reveal>
          <MonthlyChart months={insights?.monthlyConsultations} />
        </Reveal>
        <Reveal delay={150}>
          <PracticeMetrics insights={insights} />
        </Reveal>
      </div>

      <Reveal>
        <PracticeSummary topConditions={topConditions} />
      </Reveal>
    </div>
  );
}
