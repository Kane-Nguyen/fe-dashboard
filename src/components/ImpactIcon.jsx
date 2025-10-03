import { TrendingDown, TrendingUp } from "lucide-react";

export const ImpactIcons = ({
  chartData,
  compare,
  chartWidth = 1400,
  chartHeight = 500,
}) => {
  if (!compare) return null;

  const barWidth = chartWidth / chartData.length;
  const chartTop = 60; // Approximate space for chart title/legend

  return (
    <div
      className="absolute pointer-events-none"
      style={{
        width: chartWidth,
        height: chartHeight + chartTop,
        top: 0,
        left: 0,
      }}
    >
      {chartData.map((dayData, index) => {
        const hasImpact =
          dayData.hasNegativeImpact || dayData.hasPositiveImpact;
        if (!hasImpact) return null;

        const xPosition = index * barWidth + barWidth / 2 - 12; // Center icon over bar
        const isPositive = dayData.hasPositiveImpact;

        return (
          <div
            key={dayData.day}
            className="absolute flex items-center justify-center"
            style={{
              left: xPosition,
              top: chartTop - 30, // Position above the chart
              width: 24,
              height: 24,
              backgroundColor: isPositive ? "#22C55E" : "#FF4444",
              borderRadius: "50%",
              color: "white",
              fontSize: "12px",
              fontWeight: "bold",
              boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
            }}
            title={`${dayData.day}: ${
              isPositive ? "Current week is higher" : "Previous week was higher"
            }`}
          >
            {isPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
          </div>
        );
      })}
    </div>
  );
};
