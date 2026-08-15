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

const StatCard = ({ label, value, color }) => (
  <div className="border border-[var(--border-c)] bg-[var(--surface)] rounded-xl p-4 flex-1 text-center">
    <div className="text-2xl font-display font-semibold" style={{ color: color || "var(--text)" }}>
      {value}
    </div>
    <div className="text-xs uppercase tracking-wide text-[var(--text-muted)] mt-1">{label}</div>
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
          <StatCard label="Completed" value={statusData[2].count} color="#4ade80" />
          <StatCard label="Currently Reading" value={statusData[1].count} color="var(--gold)" />
          <StatCard
            label="Avg Rating"
            value={avgRating === "—" ? avgRating : `${avgRating} ★`}
            color="var(--gold)"
          />
        </div>

        <div className="border border-[var(--border-c)] bg-[var(--surface)] rounded-xl p-4">
          <p className="text-sm font-display font-semibold text-[var(--text-muted)] mb-3">
            Status Breakdown
          </p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={statusData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff14" />
              <XAxis dataKey="name" stroke="#8b90a0" fontSize={12} />
              <YAxis allowDecimals={false} stroke="#8b90a0" fontSize={12} />
              <Tooltip
                contentStyle={{
                  background: "#1b1f2a",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: 8,
                  color: "#ede9e3",
                }}
              />
              <Bar dataKey="count" fill="#e3a94c" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="border border-[var(--border-c)] bg-[var(--surface)] rounded-xl p-4">
          <p className="text-sm font-display font-semibold text-[var(--text-muted)] mb-3">
            Books Added Over Time
          </p>
          {monthlyData.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">No data yet — add some books first.</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff14" />
                <XAxis dataKey="month" stroke="#8b90a0" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#8b90a0" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: "#1b1f2a",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 8,
                    color: "#ede9e3",
                  }}
                />
                <Bar dataKey="count" fill="#e3a94c" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;