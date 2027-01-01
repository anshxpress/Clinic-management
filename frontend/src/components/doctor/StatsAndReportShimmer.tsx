export default function StatsAndReportShimmer() {
  return (
    <div className="animate-pulse space-y-6 m-4">
      {/* Shimmer chart content */}
      <div className="h-[320px] w-full bg-gray-200 rounded-xl"></div>

      {/* OPTIONAL TEXT AREA BELOW CHART */}
      <div className="space-y-3 pt-4">
        <div className="h-5 w-48 bg-gray-200 rounded-md"></div>
        <div className="h-5 w-64 bg-gray-200 rounded-md"></div>
      </div>
    </div>
  );
}
