import BaseChart from "../../components/charts/BaseChart";
import {
  collaborationsSplit,
  collaborationsHeatmap
} from "../../utils/dashboardChartData";


const CollaborationsWidget = () => {
  return (
    <>
      <BaseChart
        type="bar"
        data={collaborationsSplit}
        options={{
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { display: false } },
            y: { beginAtZero: true }
          }
        }}
      />

      <BaseChart
        type="bar"
        data={collaborationsHeatmap}
        options={{
          plugins: {
            legend: { display: false },
            tooltip: { enabled: true }
          },
          scales: {
            x: { stacked: true },
            y: { stacked: true, display: false }
          }
        }}
      />
    </>
  );
};

export default CollaborationsWidget;
