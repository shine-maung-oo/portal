"use client";

import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    Legend,
} from "recharts";

const COLORS = ["#1D4E89", "#4C8EDB", "#16A394", "#F59E0B", "#EF4444"];

const lineData = [
    { name: "Mon", value: 1200 },
    { name: "Tue", value: 2100 },
    { name: "Wed", value: 1800 },
    { name: "Thu", value: 2400 },
    { name: "Fri", value: 2000 },
    { name: "Sat", value: 2800 },
    { name: "Sun", value: 3200 },
];

const barData = [
    { name: "MPT", volume: 4200 },
    { name: "Ooredoo", volume: 3100 },
    { name: "ATOM", volume: 1800 },
    { name: "Mytel", volume: 2600 },
];

const pieData = [
    { name: "Success", value: 72 },
    { name: "Failed", value: 18 },
    { name: "Pending", value: 10 },
];

const TEXT_COLORS = {
    primary: "#1D4E89",
    primaryLight: "#4C8EDB",
    teal: "#16A394",
    bg: "#F4F6FA",
    sidebar: "#0B1F3A",
    sidebarText: "#8CA3C4",
    success: "#1E9E6C",
    danger: "#D64545",
    warning: "#D98C1F",
    border: "#E2E8F0",
    text: "#16213B",
    textMuted: "#64748B",
};

function SectionTitle({ children, desc }: { children: React.ReactNode; desc?: string }) {
    return (
        <div style={{ marginBottom: 18 }}>
            <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 20, fontWeight: 600, color: TEXT_COLORS.text, margin: 0 }}>{children}</h2>
            {desc && <p style={{ fontSize: 13.5, color: TEXT_COLORS.textMuted, margin: "4px 0 0" }}>{desc}</p>}
        </div>
    );
}

export default function Dashboard() {
    return (
        <div className="bg-slate-50 min-h-screen space-y-6">
            <SectionTitle desc="Real-time visibility into overall transaction volumes, success rates, and spending.">Operational dashboard</SectionTitle>
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card title="Total Txns" value="12,450" />
                <Card title="Success Rate" value="92%" />
                <Card title="Revenue" value="18.2M MMK" />
                <Card title="Active Users" value="1,240" />
            </div>

            {/* Line Chart */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                <h3 className="text-sm font-semibold text-slate-800 mb-4">
                    Transaction Trend
                </h3>

                <div className="h-[320px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={lineData}>
                            <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" />
                            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                            <YAxis tick={{ fontSize: 12 }} />
                            <Tooltip
                                contentStyle={{
                                    borderRadius: 10,
                                    border: "1px solid #E2E8F0",
                                    fontSize: 12,
                                }}
                            />
                            <Line
                                type="monotone"
                                dataKey="value"
                                stroke="#1D4E89"
                                strokeWidth={3}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Bottom charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

                {/* Bar Chart */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                    <h3 className="text-sm font-semibold text-slate-800 mb-4">
                        Operator Volume
                    </h3>

                    <div className="h-[280px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={barData}>
                                <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" />
                                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                                <YAxis tick={{ fontSize: 12 }} />
                                <Tooltip />
                                <Bar dataKey="volume" fill="#4C8EDB" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Pie Chart */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                    <h3 className="text-sm font-semibold text-slate-800 mb-4">
                        Transaction Status
                    </h3>

                    <div className="h-[280px] flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    dataKey="value"
                                    nameKey="name"
                                    outerRadius={90}
                                    label
                                >
                                    {pieData.map((_, i) => (
                                        <Cell
                                            key={i}
                                            fill={COLORS[i % COLORS.length]}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ---------- Card ---------- */

function Card({
    title,
    value,
}: {
    title: string;
    value: string;
}) {
    return (
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
            <p className="text-xs text-slate-500">{title}</p>
            <p className="text-xl font-semibold text-slate-900 mt-1">
                {value}
            </p>
        </div>
    );
}