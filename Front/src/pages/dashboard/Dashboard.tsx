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
import { PendingBanner } from "./PendingBanner";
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
      <div className="p-8 text-sm text-muted-foreground animate-pulse">
        Loading dashboard metrics...
      </div>
    );
  }

  const error = insightsError || doctorError || doctorStatsError;

  if (error) {
    return (
      <div className="p-6 rounded-2xl border border-rose-200 bg-rose-50 text-rose-700 text-sm font-medium flex justify-between items-center">
        <span>Error loading dashboard data: {error.message}</span>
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
    <div className="max-w-5xl mx-auto my-4 mb-8 space-y-8 transition-all duration-300 ease-in-out">
      <DoctorHeader doctorData={doctorData} />

      <QuickActions />

      <PendingBanner count={doctorStats?.pendingDrafts ?? 0} />

      <StatsRow
        totalPatients={insights?.totalPatients ?? 0}
        totalConsultations={doctorStats?.totalConsultations ?? 0}
        pendingDrafts={doctorStats?.pendingDrafts ?? 0}
      />

      <PendingSignatures consultations={pending?.items} total={doctorStats?.pendingDrafts ?? 0} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <FollowUpsPanel patients={followUps} />
        <RecentActivityList activity={activity} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <MonthlyChart months={insights?.monthlyConsultations} />
        <PracticeMetrics insights={insights} />
      </div>

      <PracticeSummary topConditions={topConditions} />
    </div>
  );
}
