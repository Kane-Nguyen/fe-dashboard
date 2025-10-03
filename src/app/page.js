"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { getMetricsCompare } from "@/lib/api";
import html2canvas from "html2canvas";
import { useRef } from "react";
import { ChartColumn, Download } from "lucide-react";
import { ImpactIcons } from "@/components/ImpactIcon";
import { CheckboxFilter } from "@/components/CheckboxFilter";
import { StatsRow } from "@/components/StatsRow";
const formatDate = (date) => {
  return date.toISOString().split("T")[0];
};

const getDateDaysAgo = (days) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return formatDate(date);
};

export default function DashboardPage() {
  const chartRef = useRef(null);
  const [showPOS, setShowPOS] = useState(true);
  const [showEat, setShowEat] = useState(true);
  const [showLabour, setShowLabour] = useState(true);

  const [chartData, setChartData] = useState([]);
  const [compare, setCompare] = useState(false);
  const [start, setStart] = useState(getDateDaysAgo(7));
  const [end, setEnd] = useState(formatDate(new Date()));

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  // Calculate impact for each day (both positive and negative)
  const calculateImpact = (data) => {
    return data.map((dayData) => {
      const currentTotal =
        (dayData.posCurrent || 0) + (dayData.eatCurrent || 0);
      const previousTotal = (dayData.posPrev || 0) + (dayData.eatPrev || 0);

      return {
        ...dayData,
        hasNegativeImpact:
          previousTotal > currentTotal && previousTotal > 0 && currentTotal > 0,
        hasPositiveImpact:
          currentTotal > previousTotal && currentTotal > 0 && previousTotal > 0,
      };
    });
  };
  const handleExportPNG = async () => {
    if (!chartRef.current) return;
    const canvas = await html2canvas(chartRef.current);
    const link = document.createElement("a");
    link.download = "dashboard.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };
  const transformData = (current, previous) => {
    const grouped = {};

    current.forEach((m) => {
      const dateObj = new Date(m.date);
      const dayIndex = dateObj.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
      const day = days[dayIndex];

      if (!grouped[day]) grouped[day] = { day };

      const src = m.source.toLowerCase();
      if (src === "pos")
        grouped[day].posCurrent = (grouped[day].posCurrent || 0) + m.amount;
      if (src === "eatclub" || src === "eat club")
        grouped[day].eatCurrent = (grouped[day].eatCurrent || 0) + m.amount;
      if (src === "labour")
        grouped[day].labourCurrent =
          (grouped[day].labourCurrent || 0) + m.amount;

      // tính covers: chỉ cộng POS + EatClub
      if (src === "pos" || src === "eatclub" || src === "eat club") {
        grouped[day].coversCurrent =
          (grouped[day].coversCurrent || 0) + (m.covers || 0);
      }
    });

    previous.forEach((m) => {
      const dateObj = new Date(m.date);
      const dayIndex = dateObj.getDay();
      const day = days[dayIndex];

      if (!grouped[day]) grouped[day] = { day };

      const src = m.source.toLowerCase();
      if (src === "pos")
        grouped[day].posPrev = (grouped[day].posPrev || 0) + m.amount;
      if (src === "eatclub" || src === "eat club")
        grouped[day].eatPrev = (grouped[day].eatPrev || 0) + m.amount;
      if (src === "labour")
        grouped[day].labourPrev = (grouped[day].labourPrev || 0) + m.amount;

      // covers tuần trước
      if (src === "pos" || src === "eatclub" || src === "eat club") {
        grouped[day].coversPrev =
          (grouped[day].coversPrev || 0) + (m.covers || 0);
      }
    });

    const result = days.map((d) => grouped[d] || { day: d });

    // Log Thursday specifically for debugging
    const thuData = result.find((d) => d.day === "Thu");
    console.log("🗓️ Thursday transformation result:", thuData);
    if (!thuData) {
      console.log("⚠️ No Thursday data found in transformation");
    }

    return result;
  };

  const fetchData = async () => {
    if (!start || !end) return;
    const res = await getMetricsCompare(start, end);
    console.log("📊 Data fetched:", {
      currentWeekCount: res.currentWeek.length,
      previousWeekCount: res.previousWeek.length,
    });

    const transformedData = transformData(res.currentWeek, res.previousWeek);

    // Check specifically for Thursday data
    const thuData = transformedData.find((d) => d.day === "Thu");
    console.log("🔍 Thursday data:", thuData);

    const dataWithImpact = calculateImpact(transformedData);
    setChartData(dataWithImpact);
  };

  // Component to render impact icons (both positive and negative)

  // fetch when start or end changes
  useEffect(() => {
    fetchData();
  }, [start, end]);
  const totalCurrent = chartData.reduce(
    (sum, d) => sum + (d.posCurrent + d.eatCurrent),
    0
  );
  const totalPrev = chartData.reduce(
    (sum, d) => sum + (d.posPrev + d.eatPrev),
    0
  );
  const avgCurrent = totalCurrent / chartData.length || 0;
  const avgPrev = totalPrev / chartData.length || 0;
  const totalCoversCurrent = chartData.reduce(
    (sum, d) => sum + (d.coversCurrent || 0),
    0
  );
  const totalCoversPrev = chartData.reduce(
    (sum, d) => sum + (d.coversPrev || 0),
    0
  );
  const percentChange = (current, previous) => {
    if (!previous || previous === 0) return "N/A";
    return (((current - previous) / previous) * 100).toFixed(1);
  };
  console.log(chartData);
  return (
    <div className="bg-white min-h-screen p-16">
      <div className="flex flex-col gap-4 mb-4">
        {/* Header Row */}
        <div className="flex flex-row justify-between items-center mb-4">
          <h1 className="text-xl font-bold text-black flex-1">
            This Week's Revenue Trend vs Previous Period
          </h1>
          <div className="flex gap-4 items-center flex-1 justify-center">
            <CheckboxFilter
              label="- POS Revenue"
              checked={showPOS}
              onChange={() => setShowPOS(!showPOS)}
            />
            <CheckboxFilter
              label="- EatClub Revenue"
              checked={showEat}
              onChange={() => setShowEat(!showEat)}
            />
            <CheckboxFilter
              label="- Labour Costs"
              checked={showLabour}
              onChange={() => setShowLabour(!showLabour)}
            />
          </div>
          <div className="flex gap-4 flex-1 justify-end">
            <button
              onClick={() => setCompare(!compare)}
              className={`px-4 py-2 rounded-4xl flex gap-2 items-center ${
                compare
                  ? "bg-yellow-400 text-black"
                  : "bg-gray-800 text-white cursor-pointer"
              }`}
            >
              <ChartColumn size={20} />
              Compare to Previous
            </button>
            <button
              onClick={handleExportPNG}
              className="px-4 py-2 bg-gray-200 text-black rounded-4xl flex gap-2 items-center cursor-pointer"
            >
              <Download size={20} /> Export PNG
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <StatsRow
          totalCurrent={totalCurrent}
          totalPrev={totalPrev}
          avgCurrent={avgCurrent}
          avgPrev={avgPrev}
          totalCoversCurrent={totalCoversCurrent}
          totalCoversPrev={totalCoversPrev}
          compare={compare}
        />
      </div>
      <div ref={chartRef} className="flex justify-center items-center">
        <div className="relative flex justify-center">
          <ImpactIcons chartData={chartData} compare={compare} />
          <BarChart width={1400} height={500} data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip />
            <Legend />

            {compare && showPOS && (
              <Bar
                dataKey="posPrev"
                stackId="prev"
                fill="#6b6b6b"
                name="POS (Prev)"
              />
            )}
            {compare && showEat && (
              <Bar
                dataKey="eatPrev"
                stackId="prev"
                fill="#9b98f0"
                name="EatClub (Prev)"
              />
            )}
            {compare && showLabour && (
              <Bar
                dataKey="labourPrev"
                stackId="labourPrev"
                fill="#f0a07a"
                name="Labour (Prev)"
              />
            )}

            {showPOS && (
              <Bar
                dataKey="posCurrent"
                stackId="current"
                fill="#2a2a2a"
                name="POS (Current)"
              />
            )}
            {showEat && (
              <Bar
                dataKey="eatCurrent"
                stackId="current"
                fill="#5955e1"
                name="EatClub (Current)"
              />
            )}
            {showLabour && (
              <Bar
                dataKey="labourCurrent"
                stackId="labourCurrent"
                fill="#e05a2d"
                name="Labour (Current)"
              />
            )}
          </BarChart>
        </div>
      </div>
    </div>
  );
}
