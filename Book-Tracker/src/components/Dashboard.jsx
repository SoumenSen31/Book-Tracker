import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

const StatCard = ({ label, value }) => (
  <div className="border border-neutral-500 rounded-lg p-4 flex-1 text-center">
    <div className="text-2xl font-bold">{value}</div>
    <div className="text-xs uppercase opacity-50 mt-1">{label}</div>
  </div>
);

const Dashboard = ({ books }) => {
  const statusData = [
    { name: "Wishlist", count: books.filter((b) => b.status === "want to read").length },
    { name: "Reading", count: books.filter((b) => b.status === "reading").length },
    { name: "Completed", count: books.filter((b) => b.status === "completed").length },
  ];

  const monthlyCounts = {};
  books.forEach((b) => {
    const d = new Date(b.createdAt);
    const key = d.toLocaleString("default", { month: "short", year: "2-digit" });
    monthlyCounts[key] = (monthlyCounts[key] || 0) + 1;
  });
  const monthlyData = Object.entries(monthlyCounts).map(([month, count]) => ({
    month,
    count,
  }));

  const rated = books.filter((b) => b.rating > 0);
  const avgRating = rated.length
    ? (rated.reduce((sum, b) => sum + b.rating, 0) / rated.length).toFixed(1)
    : "—";

  return (
    <div className="w-full flex justify-center p-4">
      <div className="w-full md:w-3/4 lg:w-1/2 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <StatCard label="Total Books" value={books.length} />
          <StatCard label="Completed" value={statusData[2].count} />
          <StatCard label="Currently Reading" value={statusData[1].count} />
          <StatCard label="Avg Rating" value={avgRating === "—" ? avgRating : `${avgRating} ★`} />
        </div>

        <div className="border border-neutral-500 rounded-lg p-4">
          <p className="text-sm font-semibold uppercase opacity-60 mb-3">
            Status Breakdown
          </p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={statusData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#4443" />
              <XAxis dataKey="name" stroke="#888" fontSize={12} />
              <YAxis allowDecimals={false} stroke="#888" fontSize={12} />
              <Tooltip
                contentStyle={{ background: "#222", border: "1px solid #555" }}
              />
              <Bar dataKey="count" fill="#a3a3a3" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="border border-neutral-500 rounded-lg p-4">
          <p className="text-sm font-semibold uppercase opacity-60 mb-3">
            Books Added Over Time
          </p>
          {monthlyData.length === 0 ? (
            <p className="text-sm opacity-50">No data yet — add some books first.</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#4443" />
                <XAxis dataKey="month" stroke="#888" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#888" fontSize={12} />
                <Tooltip
                  contentStyle={{ background: "#222", border: "1px solid #555" }}
                />
                <Bar dataKey="count" fill="#a3a3a3" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;