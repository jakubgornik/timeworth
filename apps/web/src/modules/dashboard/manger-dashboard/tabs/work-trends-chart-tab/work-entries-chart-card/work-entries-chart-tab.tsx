import { useMonthlyTrendData } from "../work-entries-trend-card/work-entries-trend-card.utils";
import { useState, useMemo } from "react";
import { useGetFilteredWorkEntries } from "@/hooks/work-entry/use-filtered-organization-work-entries";
import { WorkEntriesChartCard } from "./work-entries-chart-card";
import { DatePickerWithRange } from "../../date-picker-with-range";
import { UserSelector } from "../../user-selector";
import { WorkEntriesSummaryCard } from "../work-entries-summary-card/work-entries-summary-card";
import { WorkEntriesTrendCard } from "../work-entries-trend-card/work-entries-trend-card";
import { DEFAULT_DATE_RANGE } from "./work-entries-chart.utils";

export function WorkEntriesChartTab() {
  const [dateRange, setDateRange] = useState(DEFAULT_DATE_RANGE);
  const [selectedUserId, setSelectedUserId] = useState<string | undefined>(
    undefined
  );

  const { data, isLoading } = useGetFilteredWorkEntries({
    filter: {
      type: "dateRange",
      from: dateRange.from,
      to: dateRange.to,
    },
    selectedUserId,
  });
  const entries = useMemo(() => data ?? [], [data]);
  const { monthlyData, trendStats } = useMonthlyTrendData(entries);

  return (
    <>
      <div className="flex flex-col lg:flex-row items-center  gap-4 mb-8">
        <div className="flex flex-col sm:flex-row gap-4 animate-fadeIn">
          <DatePickerWithRange
            dateRange={dateRange}
            setDateRange={setDateRange}
          />
          <UserSelector
            selectedUserId={selectedUserId}
            onSelectUser={setSelectedUserId}
          />
        </div>
      </div>
      <WorkEntriesSummaryCard
        data={entries}
        dateRange={dateRange}
        isLoading={isLoading}
      />
      <WorkEntriesTrendCard trendStats={trendStats} isLoading={isLoading} />
      <WorkEntriesChartCard data={monthlyData} isLoading={isLoading} />
    </>
  );
}
