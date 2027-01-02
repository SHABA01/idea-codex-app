import BaseChart from "../../components/charts/BaseChart";
import { activityTimeline } from "../../utils/dashboardChartData";

const ActivityWidget = () => {
  return (
    <BaseChart
      type="line"
      data={activityTimeline}
      options={{
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false } },
          y: { ticks: { precision: 0 } }
        }
      }}
    />
  );
};

export default ActivityWidget;
