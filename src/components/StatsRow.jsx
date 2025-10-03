"use client";

import { StatCard } from "./StatCard";

export const StatsRow = ({
  totalCurrent,
  totalPrev,
  avgCurrent,
  avgPrev,
  totalCoversCurrent,
  totalCoversPrev,
  compare,
}) => {
  return (
    <div className="flex flex-row justify-between items-center gap-4 mb-8">
      <StatCard
        title="Total Revenue"
        current={totalCurrent}
        previous={totalPrev}
        compare={compare}
        format={(v) => `$${v}`}
      />
      <StatCard
        title="Average per day"
        current={avgCurrent.toFixed(2)}
        previous={avgPrev.toFixed(2)}
        compare={compare}
        format={(v) => `$${v}`}
      />
      <StatCard
        title="Total Covers"
        current={totalCoversCurrent}
        previous={totalCoversPrev}
        compare={compare}
      />
    </div>
  );
};
