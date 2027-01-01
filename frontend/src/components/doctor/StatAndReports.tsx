import { useEffect, useState } from "react";
import { useFetch } from "../../utils/useFetch";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import StatsAndReportShimmer from "./StatsAndReportShimmer";
import type { ChartData } from "../../utils";
import { format, parseISO } from "date-fns";

const StatAndReports = () => {
  const navItems = [
    { id: "overview", label: "Overview" },
    { id: "appointments", label: "Appointments" },
    { id: "revenue", label: "Collections" },
    { id: "peak", label: "Peak Hours" },
  ];

  const [active, setActive] = useState("overview");

  const getMonday = () => {
    const today = new Date(Date.now() + 330 * 60000);
    const day = today.getUTCDay();
    const diff = today.getUTCDate() - day + (day === 0 ? -6 : 1);
    return new Date(today.setUTCDate(diff)).toISOString().slice(0, 10);
  };

  const getSunday = () => {
    const monday = new Date(getMonday());
    monday.setUTCDate(monday.getUTCDate() + 6);
    return monday.toISOString().slice(0, 10);
  };

  const [dateRange, setDateRange] = useState({
    from: getMonday(),
    to: getSunday(),
  });

  const [chartData, setChartData] = useState<ChartData | null>(null);
  let url = `appointment/stats/overview?from=${dateRange.from}&to=${dateRange.to}`;

  if (active === "appointments")
    url = `appointment/stats/appointments?from=${dateRange.from}&to=${dateRange.to}`;

  if (active === "revenue")
    url = `appointment/stats/revenue?from=${dateRange.from}&to=${dateRange.to}`;

  if (active === "peak")
    url = `appointment/stats/peak-hours?from=${dateRange.from}&to=${dateRange.to}`;

  const { data, loading, error } = useFetch<ChartData>(url);

  useEffect(() => {
    if (data) {
      setChartData(data);
    }
  }, [data]);

  const formatDate = (dateStr: string) => {
    try {
      if (!dateStr) return "";
      return format(parseISO(dateStr), "dd MMM");
    } catch {
      return dateStr;
    }
  };

  const SummaryCard = ({
    title,
    value,
    color,
  }: {
    title: string;
    value: string | number;
    color: string;
  }) => (
    <div
      className={`report-metric p-4 rounded-xl border-l-4 ${color} bg-white shadow-sm flex flex-col gap-1`}
    >
      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
        {title}
      </span>
      <span className="text-2xl font-bold text-gray-800">{value}</span>
    </div>
  );

  if (loading) return <StatsAndReportShimmer />;
  if (error)
    return <div className="text-red-500 text-center p-4">Error: {error}</div>;

  const renderCharts = () => {
    if (active === "overview") {
      const {
        totalAppointments = 0,
        totalRevenue = 0,
        totalDiscount = 0,
        status = [],
      } = Array.isArray(chartData)?{}:chartData || {};

      const pieData = status.map((s) => ({
        name: s.status?.toLowerCase(),
        value: s.count,
      }));

      const COLORS = {
        resolved: "#00A6FB",
        scheduled: "#FF9800",
        pending: "#9CA3AF",
        completed: "#4CAF50",
        booked: "#6366F1",
        cancelled: "#EF4444",
      };

      return (
        <div className="report-overview">
          <div className="overview-metrics">
            <SummaryCard
              title="Appointments"
              value={totalAppointments}
              color="border-blue-500"
            />
            {(
              [
                "billed",
                "outstanding",
                "cash",
                "online",
                "refunds",
                "expenses",
              ] as const
            ).map((key) => (
              <SummaryCard
                key={key}
                title={
                  key === "outstanding"
                    ? "Due on invoices in range"
                    : key.charAt(0).toUpperCase() + key.slice(1)
                }
                value={
                  "₹" + Number((!Array.isArray(chartData) && chartData?.[key]) || 0).toLocaleString("en-IN")
                }
                color="border-blue-500"
              />
            ))}
            <SummaryCard
              title="Net collections"
              value={`₹${Number(totalRevenue).toLocaleString()}`}
              color="border-green-500"
            />
            <SummaryCard
              title="Total Discount"
              value={`₹${Number(totalDiscount).toLocaleString()}`}
              color="border-red-500"
            />
          </div>

          <h3 className="font-semibold text-lg mb-4 text-gray-700">
            Appointment Status Distribution
          </h3>
          <div className="w-full h-[300px] flex justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  innerRadius="50%"
                  outerRadius="80%"
                  paddingAngle={5}
                >
                  {pieData.map((entry, i: number) => (
                    <Cell
                      key={i}
                      fill={
                        COLORS[entry.name as keyof typeof COLORS] || "#CBD5E1"
                      }
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    border: "none",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      );
    }

    if (active === "appointments") {
      return (
        <div className="py-4">
          <h3 className="font-semibold text-lg mb-4 text-gray-700">
            Appointments Over Time
          </h3>
          <div className="w-full h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={Array.isArray(chartData) ? chartData : []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="label"
                  tickFormatter={formatDate}
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  labelFormatter={label=>formatDate(String(label))}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "none",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#00A6FB"
                  strokeWidth={3}
                  dot={{
                    r: 4,
                    fill: "#00A6FB",
                    strokeWidth: 2,
                    stroke: "#fff",
                  }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      );
    }

    if (active === "revenue") {
      return (
        <div className="py-4">
          <h3 className="font-semibold text-lg mb-4 text-gray-700">
            Daily net collections
          </h3>
          <div className="w-full h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={Array.isArray(chartData) ? chartData : []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="date"
                  tickFormatter={formatDate}
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  labelFormatter={label=>formatDate(String(label))}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "none",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                  }}
                  formatter={(value) => [
                    `₹${Number(value || 0).toLocaleString()}`,
                    "Revenue",
                  ]}
                />
                <Bar
                  dataKey="amount"
                  fill="#00A6FB"
                  radius={[4, 4, 0, 0]}
                  barSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      );
    }

    if (active === "peak") {
      const days = [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ];

      const rows = Array.isArray(chartData) ? chartData.filter(row=>"hour" in row) : [];
      const columns = new Map(
        rows.map((row) => [row.day + "-" + row.hour, Number(row.count)]),
      );
      const hours = Array.from({ length: 24 }, (_, hour) => hour).filter(
        (hour) => rows.some((row) => row.hour === hour),
      );
      const maxCount = Math.max(1, ...columns.values());
      return (
        <>
          <h3>Appointments by hour</h3>
          {!hours.length ? (
            <p>No appointments in this period.</p>
          ) : (
            <div
              className="overflow-x-auto"
              tabIndex={0}
              aria-label="Appointments by day and hour"
            >
              <table className="peak-table">
                <thead>
                  <tr>
                    <th scope="col">Hour</th>
                    {days.map((day) => (
                      <th scope="col" key={day} title={day}>
                        {day.slice(0, 3)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {hours.map((hour) => (
                    <tr key={hour}>
                      <th scope="row">{String(hour).padStart(2, "0")}:00</th>
                      {days.map((day) => {
                        const count = columns.get(day + "-" + hour) || 0;
                        return (
                          <td
                            key={day}
                            style={{
                              backgroundColor:
                                "rgba(18,103,170," +
                                (count / maxCount) * 0.3 +
                                ")",
                            }}
                          >
                            {count || "–"}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      );
    }

    return null;
  };

  return (
    <section className="reports">
      <h1>Stats and reports</h1>
      <div className="admin-panel">
        <div className="report-controls">
          <nav className="flex flex-wrap gap-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                aria-pressed={active === item.id}
                onClick={() => setActive(item.id)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  active === item.id
                    ? "bg-[#2AC28E] text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="report-dates">
            <div className="flex items-center gap-2">
              <label className="text-gray-500 font-medium whitespace-nowrap">
                From:
              </label>
              <input
                type="date"
                value={dateRange.from}
                onChange={(e) =>
                  setDateRange((prev) => ({ ...prev, from: e.target.value }))
                }
                className="bg-white border border-gray-300 rounded px-2 py-1 outline-none focus:border-[#2AC28E]"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-gray-500 font-medium whitespace-nowrap">
                To:
              </label>
              <input
                type="date"
                value={dateRange.to}
                onChange={(e) =>
                  setDateRange((prev) => ({ ...prev, to: e.target.value }))
                }
                className="bg-white border border-gray-300 rounded px-2 py-1 outline-none focus:border-[#2AC28E]"
              />
            </div>
          </div>
        </div>

        <div className="report-body">{renderCharts()}</div>
      </div>
    </section>
  );
};

export default StatAndReports;
