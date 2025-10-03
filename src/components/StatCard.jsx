"use client";

export const StatCard = ({ title, current, previous, compare, format }) => {
  const percentChange = (current, previous) => {
    if (!previous || previous === 0) return "N/A";
    return (((current - previous) / previous) * 100).toFixed(1);
  };

  const valueFormat = format ? format(current) : current;
  const prevFormat = format ? format(previous) : previous;

  return (
    <div className="bg-gray-100 flex-1 p-4 rounded-lg">
      <p className="font-semibold text-sm text-gray-500">{title}</p>
      <div className="flex items-baseline gap-2">
        <p className="font-medium flex gap-1 text-lg text-black">
          {valueFormat}
        </p>
        {compare && (
          <p className="text-sm text-gray-500">
            vs {prevFormat} (
            <span
              className={`font-semibold ${
                percentChange(current, previous) > 0
                  ? "text-green-600"
                  : "text-red-600"
              }`}
            >
              {percentChange(current, previous) > 0 ? "+" : ""}
              {percentChange(current, previous)}%
            </span>
            )
          </p>
        )}
      </div>
    </div>
  );
};
