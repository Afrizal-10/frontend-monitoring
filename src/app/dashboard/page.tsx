import TemperatureAlert from "@/components/alert/TemperatureAlert";
import {
  DashboardHeader,
  SummaryCards,
  TemperatureTrend,
  LatestTemperature,
  AverageRackChart,
  RecentActivity,
} from "@/components/dashboard";

export default function DashboardPage() {
  return (
    <div className="p-6 space-y-6">
      <TemperatureAlert />
      <DashboardHeader />
      <SummaryCards />
      <TemperatureTrend />
      <div className="grid lg:grid-cols-2 gap-6">
        <LatestTemperature />
        <AverageRackChart />
      </div>
      <RecentActivity />
    </div>
  );
}
