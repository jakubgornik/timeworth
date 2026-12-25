import { lazy, Suspense } from "react";
import SectionHeader from "@/components/section-header";
import SectionWrapper from "@/components/section-wrapper";
import { Card } from "@/components/ui/card";
import { useCurrentUser } from "@/hooks/user/use-current-user";
import OnboardingContent from "@/modules/dashboard/onboarding-content";

const ManagerDashboard = lazy(
  () => import("@/modules/dashboard/manager-dashboard")
);
const WorkEntriesTimetable = lazy(
  () => import("@/modules/dashboard/work-entries-timetable")
);

export default function DashboardPage() {
  const { data: user } = useCurrentUser();
  const Dashboard =
    user?.organization?.managerId === user?.id
      ? ManagerDashboard
      : WorkEntriesTimetable;

  return (
    <>
      <SectionHeader title="Dashboard Page" />
      <SectionWrapper className="h-full">
        <Card className="w-full h-full bg-primary">
          {user?.organization ? (
            <Suspense
              fallback={
                <p role="status" className="p-4 text-secondary">
                  Loading dashboard...
                </p>
              }
            >
              <Dashboard />
            </Suspense>
          ) : (
            <OnboardingContent />
          )}
        </Card>
      </SectionWrapper>
    </>
  );
}
