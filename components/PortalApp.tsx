"use client";

import React, { useState } from "react";
import {
  LayoutDashboard, ArrowLeftRight, FileBarChart2, ShieldCheck, Wallet, Radio,
  Users, Building2, KeyRound, UserCog, ChevronDown, ChevronRight, ChevronsLeft,
  ChevronsRight, Menu, X, Plus, Pencil, Trash2, LogOut, Search, RefreshCw,
  Download, Lock,
} from "lucide-react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { loginSuccess, loginFailed, logout } from "@/store/slices/authSlice";
import { setView, toggleSidebarCollapsed, toggleMobileSidebar, closeMobileSidebar, toggleUserMgmtGroup } from "@/store/slices/uiSlice";
import { addUser, updateUser, deleteUser, PortalUser } from "@/store/slices/usersSlice";
import { addRole, updateRole, deleteRole, Role } from "@/store/slices/rolesSlice";
import { togglePermission, addRolePermissions, removeRolePermissions, PAGE_LABELS } from "@/store/slices/permissionsSlice";
import { addMerchant, updateMerchant, deleteMerchant, Merchant } from "@/store/slices/merchantsSlice";
import { retryStarted, retryResolved } from "@/store/slices/transactionsSlice";
import { addAuditEntry } from "@/store/slices/auditSlice";
import { rotateKey } from "@/store/slices/securitySlice";
import { updateProfile } from "@/store/slices/profileSlice";

/* Chart colors only — recharts needs real color strings, not classNames */
const CHART = { primary: "#115A9D", primaryLight: "#2A81C6", line: "#E3E8EE", muted: "#6B6D6E" };

const NAV_GROUPS = [
  { id: "usermgmt", label: "User Management", icon: Users, children: ["users", "roles", "permissions"] },
];
const NAV_ITEMS: Record<string, { label: string; icon: any }> = {
  dashboard: { label: "Dashboard", icon: LayoutDashboard },
  transactions: { label: "Transactions", icon: ArrowLeftRight },
  reports: { label: "Financial Reports", icon: FileBarChart2 },
  audit: { label: "Audit Logs", icon: ShieldCheck },
  balance: { label: "Balance & Credit", icon: Wallet },
  operators: { label: "Operator Status", icon: Radio },
  merchants: { label: "Merchants", icon: Building2 },
  users: { label: "Users", icon: Users },
  roles: { label: "Roles", icon: Lock },
  permissions: { label: "Permissions", icon: ShieldCheck },
  security: { label: "Security · Keys", icon: KeyRound },
  profile: { label: "Profile", icon: UserCog },
};
const NAV_ORDER = ["dashboard", "transactions", "reports", "audit", "balance", "operators", "merchants", "usermgmt", "security", "profile"];

/* ---------------- shared class tokens ---------------- */
const CARD = "bg-white border border-line rounded-xl";
const INPUT = "w-full px-2.5 py-2 rounded-lg border border-line text-[13.5px]";
const TH = "text-left px-3.5 py-2.5 text-[11px] text-muted font-bold uppercase tracking-wide bg-slate-50 whitespace-nowrap";
const TD = "px-3.5 py-2.5 border-t border-line text-[13px]";
const MONO = "font-mono text-[12.5px]";

function SyncPulse({ ok = true, size = 9 }: { ok?: boolean; size?: number }) {
  const dot = ok ? "bg-primaryLight" : "bg-danger";
  return (
    <span className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
      <span className={`absolute inset-0 rounded-full opacity-40 animate-sync-pulse ${dot}`} />
      <span className={`relative rounded-full ${dot}`} style={{ width: size, height: size }} />
    </span>
  );
}
function StatCard({ label, value, sub, accentClass }: { label: string; value: string | number; sub?: string; accentClass?: string }) {
  return (
    <div className={`${CARD} p-4 flex-1 min-w-[160px]`}>
      <div className="text-[12.5px] text-muted mb-1.5">{label}</div>
      <div className="text-[22px] font-bold text-ink font-display">{value}</div>
      {sub && <div className={`text-xs mt-1 ${accentClass || "text-muted"}`}>{sub}</div>}
    </div>
  );
}
function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Success: "bg-emerald-50 text-success", Active: "bg-emerald-50 text-success",
    Failed: "bg-red-50 text-danger", Suspended: "bg-red-50 text-danger", Revoked: "bg-red-50 text-danger",
    Pending: "bg-amber-50 text-warning", Invited: "bg-amber-50 text-warning", "Pending Review": "bg-amber-50 text-warning",
  };
  return <span className={`text-[11.5px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap ${map[status] || map.Pending}`}>{status}</span>;
}
function SectionTitle({ children, desc, action }: { children: React.ReactNode; desc?: string; action?: React.ReactNode }) {
  return (
    <div className="flex justify-between items-start gap-3 flex-wrap mb-5">
      <div>
        <h2 className="font-display text-[19px] font-bold text-ink m-0">{children}</h2>
        {desc && <p className="text-[13px] text-muted mt-1 mb-0 max-w-[560px]">{desc}</p>}
      </div>
      {action}
    </div>
  );
}
function Btn({ children, onClick, variant = "primary", disabled, type = "button" }: any) {
  const styles: Record<string, string> = {
    primary: disabled ? "bg-muted text-white" : "bg-primary text-white",
    ghost: "bg-[#EAF1FB] text-primary",
    danger: "bg-red-50 text-danger",
  };
  return (
    <button type={type} disabled={disabled} onClick={onClick}
      className={`inline-flex items-center gap-1.5 text-[13px] font-semibold border-none rounded-lg px-3.5 py-2 ${disabled ? "cursor-not-allowed" : "cursor-pointer"} ${styles[variant]}`}>
      {children}
    </button>
  );
}
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="mb-3"><div className="text-[12.5px] text-muted mb-1.5">{label}</div>{children}</div>;
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div onClick={onClose} className="fixed inset-0 bg-navy/45 z-[100] flex items-center justify-center p-4">
      <div onClick={(e) => e.stopPropagation()} className={`${CARD} w-full max-w-[440px] max-h-[90vh] overflow-auto p-6`}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="m-0 font-display text-base font-bold">{title}</h3>
          <button onClick={onClose} className="bg-transparent border-none cursor-pointer text-muted"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------------- Login ---------------- */
function Login() {
  const dispatch = useAppDispatch();
  const users = useAppSelector((s) => s.users);
  const error = useAppSelector((s) => s.auth.error);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const u = users.find((x) => x.email.toLowerCase() === email.toLowerCase());
    if (!u || !password) { dispatch(loginFailed("Invalid email or password.")); return; }
    if (u.status === "Suspended") { dispatch(loginFailed("This account has been suspended.")); return; }
    dispatch(loginSuccess({ name: u.name, email: u.email, role: u.role }));
    dispatch(addAuditEntry(u.name, "Security", "Logged in"));
  }
  function demoLogin(role: string) {
    const u = users.find((x) => x.role === role) || users[0];
    dispatch(loginSuccess({ name: u.name, email: u.email, role: u.role }));
    dispatch(addAuditEntry(u.name, "Security", "Logged in (demo)"));
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas p-4">
      <div className={`${CARD} w-full max-w-[380px] p-8`}>
        <div className="flex justify-center mb-1.5">
          <svg width="46" height="46" viewBox="0 0 100 100">
            <defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={CHART.primaryLight} /><stop offset="1" stopColor="#032F5B" /></linearGradient></defs>
            <rect x="18" y="15" width="20" height="70" fill="url(#lg)" rx="3" />
            <rect x="62" y="15" width="20" height="70" fill="url(#lg)" rx="3" />
            <path d="M38 50 Q50 30 62 50 Q50 70 38 50 Z" fill="url(#lg)" />
          </svg>
        </div>
        <div className="text-center font-display font-bold text-xl text-navy">Byte Bridges</div>
        <div className="text-center text-xs text-muted mb-6">AnyTop Merchant Portal</div>
        <form onSubmit={submit}>
          <Field label="Email"><input className={INPUT} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@merchant.com" /></Field>
          <Field label="Password"><input className={INPUT} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" /></Field>
          {error && <div className="text-danger text-[12.5px] mb-2.5">{error}</div>}
          <button type="submit" className="w-full bg-primary text-white border-none rounded-lg py-2.5 font-bold text-sm cursor-pointer">Sign in</button>
        </form>
        <div className="mt-5 pt-4 border-t border-line">
          <div className="text-[11.5px] text-muted mb-2 uppercase tracking-wide">Quick demo login</div>
          <div className="flex gap-1.5 flex-wrap">
            {["Admin", "Manager", "Finance", "Frontline Staff", "Merchant"].map((r) => (
              <button key={r} onClick={() => demoLogin(r)} className="text-[11.5px] font-semibold text-primary bg-[#EAF1FB] border-none rounded-full px-2.5 py-1.5 cursor-pointer">{r}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Dashboard ---------------- */
function Dashboard() {
  const rows = useAppSelector((s) => s.transactions);
  const operators = useAppSelector((s) => s.operators);
  const audit = useAppSelector((s) => s.audit);
  const total = rows.length;
  const success = rows.filter((t) => t.status === "Success").length;
  const spend = rows.filter((t) => t.status === "Success").reduce((a, t) => a + t.amount, 0);
  const fees = rows.filter((t) => t.status === "Success").reduce((a, t) => a + t.fee, 0);
  return (
    <div>
      <SectionTitle desc="Real-time visibility into overall transaction volumes, success rates, and spending across all merchants.">Operational dashboard</SectionTitle>
      <div className="flex gap-3.5 mb-6 flex-wrap">
        <StatCard label="Total transactions (today)" value={total} />
        <StatCard label="Success rate" value={`${Math.round((success / total) * 100)}%`} accentClass="text-success" sub={`${success} of ${total} succeeded`} />
        <StatCard label="Total spend (successful)" value={`${spend.toLocaleString()} MMK`} />
        <StatCard label="Fees collected" value={`${fees.toLocaleString()} MMK`} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-4">
        <div className={`${CARD} p-5`}>
          <div className="text-[13.5px] font-bold text-ink mb-3">Volume by operator</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={operators} barSize={40}>
              <CartesianGrid vertical={false} stroke={CHART.line} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: CHART.muted }} axisLine={{ stroke: CHART.line }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: CHART.muted }} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: "#F4F6FA" }} contentStyle={{ borderRadius: 8, border: `1px solid ${CHART.line}`, fontSize: 12.5 }} />
              <Bar dataKey="volume" fill={CHART.primaryLight} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className={`${CARD} p-5`}>
          <div className="text-[13.5px] font-bold text-ink mb-3">Recent activity</div>
          {audit.slice(0, 5).map((a, i) => (
            <div key={i} className={`flex gap-2.5 py-2 text-[12.5px] ${i === 0 ? "" : "border-t border-line"}`}>
              <span className="text-muted font-mono text-[11.5px] min-w-[78px]">{a.time}</span>
              <span className="text-ink">{a.action}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Transactions ---------------- */
function Transactions() {
  const rows = useAppSelector((s) => s.transactions);
  const currentUser = useAppSelector((s) => s.auth.currentUser);
  const dispatch = useAppDispatch();
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const filtered = rows.filter((t) => {
    const matchQ = !q || t.id.toLowerCase().includes(q.toLowerCase()) || t.phone.includes(q) || t.merchant.toLowerCase().includes(q.toLowerCase());
    const matchS = statusFilter === "All" || t.status === statusFilter;
    return matchQ && matchS;
  });
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  function retry(id: string) {
    dispatch(retryStarted(id));
    dispatch(addAuditEntry(currentUser?.name || "System", "Transactions", `Clicked Retry on ${id}`));
    setTimeout(() => dispatch(retryResolved(id)), 1400);
  }

  return (
    <div>
      <SectionTitle desc="Searchable log of all top-up activity across merchants. Retry is guarded by duplicate-prevention logic.">Top-up transactions</SectionTitle>
      <div className="flex gap-2.5 mb-3.5 flex-wrap">
        <div className="relative flex-1 min-w-[220px] max-w-[320px]">
          <Search size={15} className="absolute left-2.5 top-2.5 text-muted" />
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search ID, phone, or merchant" className={`${INPUT} pl-8`} />
        </div>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className={`${INPUT} !w-auto`}>
          {["All", "Success", "Failed", "Pending"].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className={`${CARD} overflow-x-auto`}>
        <table className="w-full border-collapse text-[13px] min-w-[720px]">
          <thead><tr>{["Transaction ID", "Phone", "Merchant", "Operator", "Channel", "Amount", "Fee", "Status", "Time", ""].map((h) => <th key={h} className={TH}>{h}</th>)}</tr></thead>
          <tbody>
            {paged.map((t) => (
              <tr key={t.id}>
                <td className={`${TD} ${MONO}`}>{t.id}</td>
                <td className={`${TD} ${MONO}`}>{t.phone}</td>
                <td className={TD}>{t.merchant}</td>
                <td className={TD}>{t.operator}</td>
                <td className={TD}>{t.channel}</td>
                <td className={TD}>{t.amount.toLocaleString()} MMK</td>
                <td className={TD}>{t.fee.toLocaleString()} MMK</td>
                <td className={TD}><StatusBadge status={t.status} /></td>
                <td className={`${TD} text-muted`}>{t.time}</td>
                <td className={`${TD} text-right`}>{t.status === "Failed" && <Btn variant="ghost" onClick={() => retry(t.id)}><RefreshCw size={12} /> Retry</Btn>}</td>
              </tr>
            ))}
            {paged.length === 0 && <tr><td colSpan={10} className="p-6 text-center text-muted">No transactions match your filters.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="flex justify-between items-center mt-3 text-[12.5px] text-muted flex-wrap gap-2">
        <span>Showing {paged.length} of {filtered.length} — page size {pageSize}</span>
        <div className="flex gap-1.5">
          <Btn variant="ghost" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</Btn>
          <span className="px-1 py-2">Page {page} / {pageCount}</span>
          <Btn variant="ghost" disabled={page >= pageCount} onClick={() => setPage((p) => p + 1)}>Next</Btn>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Reports ---------------- */
function Reports() {
  const rows = useAppSelector((s) => s.transactions);
  const operators = useAppSelector((s) => s.operators);
  const currentUser = useAppSelector((s) => s.auth.currentUser);
  const dispatch = useAppDispatch();
  const [operator, setOperator] = useState("All");
  const [status, setStatus] = useState("All");

  const filteredRows = rows.filter((t) => (operator === "All" || t.operator === operator) && (status === "All" || t.status === status));
  const volume = filteredRows.reduce((a, t) => a + t.amount, 0);
  const feeTotal = filteredRows.reduce((a, t) => a + t.fee, 0);
  const byDay = [
    { day: "27 Jun", vol: 3.1 }, { day: "28 Jun", vol: 3.8 }, { day: "29 Jun", vol: 4.4 },
    { day: "30 Jun", vol: 3.6 }, { day: "01 Jul", vol: 4.9 }, { day: "02 Jul", vol: 5.2 }, { day: "03 Jul", vol: 4.1 },
  ];

  function exportCsv() {
    const header = "Transaction ID,Phone,Merchant,Operator,Amount,Fee,Status,Time\n";
    const body = filteredRows.map((r) => `${r.id},${r.phone},${r.merchant},${r.operator},${r.amount},${r.fee},${r.status},${r.time}`).join("\n");
    const blob = new Blob([header + body], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "anytop-reconciliation.csv"; a.click(); URL.revokeObjectURL(url);
    dispatch(addAuditEntry(currentUser?.name || "System", "Reports", "Exported reconciliation CSV"));
  }

  return (
    <div>
      <SectionTitle desc="Filter transactional and billing data, then export for reconciliation.">Financial reporting</SectionTitle>
      <div className="flex gap-3.5 mb-5 flex-wrap">
        <StatCard label="Filtered volume" value={`${volume.toLocaleString()} MMK`} />
        <StatCard label="Fees collected" value={`${feeTotal.toLocaleString()} MMK`} />
        <StatCard label="Net settlement" value={`${(volume - feeTotal).toLocaleString()} MMK`} />
      </div>
      <div className={`${CARD} p-5 mb-5`}>
        <div className="text-[13.5px] font-bold mb-3">Volume trend — last 7 days (millions MMK)</div>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={byDay}>
            <CartesianGrid vertical={false} stroke={CHART.line} />
            <XAxis dataKey="day" tick={{ fontSize: 11.5, fill: CHART.muted }} axisLine={{ stroke: CHART.line }} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: CHART.muted }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: 8, border: `1px solid ${CHART.line}`, fontSize: 12.5 }} />
            <Line type="monotone" dataKey="vol" stroke={CHART.primary} strokeWidth={2.5} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="flex gap-2.5 items-center mb-4 flex-wrap">
        <select value={operator} onChange={(e) => setOperator(e.target.value)} className={`${INPUT} !w-auto`}>
          <option>All</option>{operators.map((o) => <option key={o.name}>{o.name}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${INPUT} !w-auto`}>
          {["All", "Success", "Failed", "Pending"].map((s) => <option key={s}>{s}</option>)}
        </select>
        <input type="date" defaultValue="2026-07-01" className={`${INPUT} !w-auto`} />
        <span className="text-muted text-[13px]">to</span>
        <input type="date" defaultValue="2026-07-03" className={`${INPUT} !w-auto`} />
        <div className="ml-auto"><Btn onClick={exportCsv}><Download size={14} /> Export CSV</Btn></div>
      </div>
      <p className="text-[12.5px] text-muted">{filteredRows.length} row(s) match the current filters and will be included in the export.</p>
    </div>
  );
}

/* ---------------- Audit Logs ---------------- */
function AuditLogs() {
  const entries = useAppSelector((s) => s.audit);
  const [staffFilter, setStaffFilter] = useState("All");
  const [moduleFilter, setModuleFilter] = useState("All");
  const staffOptions = ["All", ...Array.from(new Set(entries.map((e) => e.staff)))];
  const moduleOptions = ["All", ...Array.from(new Set(entries.map((e) => e.module)))];
  const filtered = entries.filter((e) => (staffFilter === "All" || e.staff === staffFilter) && (moduleFilter === "All" || e.module === moduleFilter));

  return (
    <div>
      <SectionTitle desc="Chronological log of actions taken within the portal, tagged with staff member and IP address.">Audit logs</SectionTitle>
      <div className="flex gap-2.5 mb-3.5 flex-wrap">
        <select value={staffFilter} onChange={(e) => setStaffFilter(e.target.value)} className={`${INPUT} !w-auto`}>{staffOptions.map((s) => <option key={s}>{s}</option>)}</select>
        <select value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)} className={`${INPUT} !w-auto`}>{moduleOptions.map((s) => <option key={s}>{s}</option>)}</select>
      </div>
      <div className={`${CARD} overflow-x-auto`}>
        <table className="w-full border-collapse text-[13px] min-w-[620px]">
          <thead><tr>{["Time", "Staff", "Module", "Action", "IP Address"].map((h) => <th key={h} className={TH}>{h}</th>)}</tr></thead>
          <tbody>
            {filtered.map((a, i) => (
              <tr key={i}>
                <td className={`${TD} ${MONO} text-muted`}>{a.time}</td>
                <td className={`${TD} font-semibold`}>{a.staff}</td>
                <td className={TD}>{a.module}</td>
                <td className={TD}>{a.action}</td>
                <td className={`${TD} ${MONO} text-muted`}>{a.ip}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------------- Balance & Credit ---------------- */
function Balance() {
  const b = useAppSelector((s) => s.balance);
  const utilization = Math.round((b.creditUsed / b.creditLimit) * 100);
  return (
    <div>
      <SectionTitle desc="Real-time tracking of prepaid float balance, credit limit, and active API configurations.">Balance & credit monitor</SectionTitle>
      <div className="flex gap-3.5 mb-5 flex-wrap">
        <StatCard label="Prepaid float balance" value={`${b.floatBalance.toLocaleString()} MMK`} />
        <StatCard label="Credit limit" value={`${b.creditLimit.toLocaleString()} MMK`} />
        <StatCard label="Credit utilized" value={`${utilization}%`} accentClass={utilization > 85 ? "text-danger" : "text-warning"} sub={`${b.creditUsed.toLocaleString()} MMK used`} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-4">
        <div className={`${CARD} p-5`}>
          <div className="text-[13.5px] font-bold mb-3">Balance trend — last 7 days</div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={b.trend7d}>
              <CartesianGrid vertical={false} stroke={CHART.line} />
              <XAxis dataKey="day" tick={{ fontSize: 11.5, fill: CHART.muted }} axisLine={{ stroke: CHART.line }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: CHART.muted }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1e6).toFixed(0)}M`} />
              <Tooltip contentStyle={{ borderRadius: 8, border: `1px solid ${CHART.line}`, fontSize: 12.5 }} formatter={(v: any) => `${Number(v).toLocaleString()} MMK`} />
              <Line type="monotone" dataKey="balance" stroke={CHART.primary} strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className={`${CARD} p-5`}>
          <div className="text-[13.5px] font-bold mb-1">Credit utilization</div>
          <div className="h-2.5 bg-line rounded-md overflow-hidden my-3">
            <div className={`h-full ${utilization > 85 ? "bg-danger" : "bg-primaryLight"}`} style={{ width: `${utilization}%` }} />
          </div>
          <div className="text-[12.5px] text-muted">{utilization}% of {b.creditLimit.toLocaleString()} MMK limit used.</div>
        </div>
      </div>
      <div className={`${CARD} overflow-x-auto mt-4`}>
        <div className="px-4 py-3.5 text-[13.5px] font-bold border-b border-line">Active API configurations</div>
        <table className="w-full border-collapse text-[13px] min-w-[560px]">
          <thead><tr>{["Name", "Environment", "Created", "Last used", "Status"].map((h) => <th key={h} className={TH}>{h}</th>)}</tr></thead>
          <tbody>{b.apiConfigs.map((cfg) => (
            <tr key={cfg.name}><td className={`${TD} font-semibold`}>{cfg.name}</td><td className={TD}>{cfg.environment}</td><td className={TD}>{cfg.createdOn}</td><td className={TD}>{cfg.lastUsed}</td><td className={TD}><StatusBadge status={cfg.status} /></td></tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------------- Operator Status ---------------- */
function OperatorStatus() {
  const operators = useAppSelector((s) => s.operators);
  return (
    <div>
      <SectionTitle desc="Live status of underlying telecom operators — tell an integration error from a carrier outage at a glance.">Operator status monitor</SectionTitle>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {operators.map((o) => (
          <div key={o.name} className={`${CARD} p-3.5`}>
            <div className="flex justify-between items-center mb-2">
              <span className="font-bold text-[14.5px]">{o.name}</span>
              <SyncPulse ok={o.status === "up"} />
            </div>
            <div className={`text-[12.5px] font-bold mb-2 ${o.status === "up" ? "text-success" : "text-danger"}`}>{o.status === "up" ? "Operational" : "Down"}</div>
            <div className="text-xs text-muted flex justify-between mb-0.5"><span>Latency</span><span>{o.status === "up" ? `${o.latencyMs} ms` : "—"}</span></div>
            <div className="text-xs text-muted flex justify-between mb-0.5"><span>Uptime (30d)</span><span>{o.uptime30d}%</span></div>
            <div className="text-xs text-muted flex justify-between"><span>Last incident</span><span>{o.lastIncident}</span></div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Merchants CRUD ---------------- */
function emptyMerchant(): Omit<Merchant, "id" | "merchantId" | "onboardedDate" | "floatBalance"> {
  return { businessName: "", contactEmail: "", contactPhone: "", status: "Pending Review", creditLimit: 5000000 };
}
function Merchants() {
  const merchants = useAppSelector((s) => s.merchants);
  const currentUser = useAppSelector((s) => s.auth.currentUser);
  const dispatch = useAppDispatch();
  const [modal, setModal] = useState<null | "add" | Merchant>(null);
  const [form, setForm] = useState(emptyMerchant());

  function openAdd() { setForm(emptyMerchant()); setModal("add"); }
  function openEdit(m: Merchant) { setForm(m); setModal(m); }
  function save() {
    if (!form.businessName || !form.contactEmail) return;
    if (modal === "add") { dispatch(addMerchant(form)); dispatch(addAuditEntry(currentUser?.name || "System", "Merchants", `Onboarded merchant ${form.businessName}`)); }
    else if (modal) { dispatch(updateMerchant({ ...(modal as Merchant), ...form })); dispatch(addAuditEntry(currentUser?.name || "System", "Merchants", `Updated merchant ${form.businessName}`)); }
    setModal(null);
  }
  function remove(m: Merchant) {
    if (confirm(`Remove merchant "${m.businessName}"? This cannot be undone.`)) { dispatch(deleteMerchant(m.id)); dispatch(addAuditEntry(currentUser?.name || "System", "Merchants", `Removed merchant ${m.businessName}`)); }
  }

  return (
    <div>
      <SectionTitle desc="B2B merchant accounts that consume the AnyTop API. Kept separate from portal Users — merchants authenticate via API keys, not staff logins." action={<Btn onClick={openAdd}><Plus size={14} /> Add merchant</Btn>}>Merchants</SectionTitle>
      <div className={`${CARD} overflow-x-auto`}>
        <table className="w-full border-collapse text-[13px] min-w-[820px]">
          <thead><tr>{["Merchant ID", "Business name", "Contact", "Float balance", "Credit limit", "Status", "Onboarded", ""].map((h) => <th key={h} className={TH}>{h}</th>)}</tr></thead>
          <tbody>
            {merchants.map((m) => (
              <tr key={m.id}>
                <td className={`${TD} ${MONO}`}>{m.merchantId}</td>
                <td className={`${TD} font-semibold`}>{m.businessName}</td>
                <td className={TD}><div>{m.contactEmail}</div><div className={`${MONO} text-muted`}>{m.contactPhone}</div></td>
                <td className={TD}>{m.floatBalance.toLocaleString()} MMK</td>
                <td className={TD}>{m.creditLimit.toLocaleString()} MMK</td>
                <td className={TD}><StatusBadge status={m.status} /></td>
                <td className={`${TD} text-muted`}>{m.onboardedDate}</td>
                <td className={`${TD} text-right whitespace-nowrap`}>
                  <button onClick={() => openEdit(m)} className="bg-transparent border-none cursor-pointer text-primary mr-2"><Pencil size={14} /></button>
                  <button onClick={() => remove(m)} className="bg-transparent border-none cursor-pointer text-danger"><Trash2 size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {modal && (
        <Modal title={modal === "add" ? "Add merchant" : "Edit merchant"} onClose={() => setModal(null)}>
          <Field label="Business name"><input className={INPUT} value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} /></Field>
          <Field label="Contact email"><input className={INPUT} value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} /></Field>
          <Field label="Contact phone"><input className={INPUT} value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} /></Field>
          <Field label="Credit limit (MMK)"><input type="number" className={INPUT} value={form.creditLimit} onChange={(e) => setForm({ ...form, creditLimit: Number(e.target.value) })} /></Field>
          <Field label="Status">
            <select className={INPUT} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Merchant["status"] })}>
              {["Active", "Suspended", "Pending Review"].map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <div className="flex justify-end gap-2 mt-1.5">
            <Btn variant="ghost" onClick={() => setModal(null)}>Cancel</Btn>
            <Btn onClick={save}>Save</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ---------------- User Management: Users ---------------- */
function emptyUser(): Omit<PortalUser, "id" | "lastLogin"> { return { name: "", email: "", role: "Frontline Staff", status: "Invited" }; }
function UsersPage() {
  const users = useAppSelector((s) => s.users);
  const roles = useAppSelector((s) => s.roles);
  const currentUser = useAppSelector((s) => s.auth.currentUser);
  const dispatch = useAppDispatch();
  const [modal, setModal] = useState<null | "add" | PortalUser>(null);
  const [form, setForm] = useState(emptyUser());

  function openAdd() { setForm(emptyUser()); setModal("add"); }
  function openEdit(u: PortalUser) { setForm(u); setModal(u); }
  function save() {
    if (!form.name || !form.email) return;
    if (modal === "add") { dispatch(addUser(form)); dispatch(addAuditEntry(currentUser?.name || "System", "User Management", `Created user ${form.name}`)); }
    else if (modal) { dispatch(updateUser({ ...(modal as PortalUser), ...form })); dispatch(addAuditEntry(currentUser?.name || "System", "User Management", `Updated user ${form.name}`)); }
    setModal(null);
  }
  function remove(u: PortalUser) {
    if (u.email === currentUser?.email) { alert("You cannot delete the account you're currently signed in with."); return; }
    if (confirm(`Remove user "${u.name}"?`)) { dispatch(deleteUser(u.id)); dispatch(addAuditEntry(currentUser?.name || "System", "User Management", `Removed user ${u.name}`)); }
  }

  return (
    <div>
      <SectionTitle desc="Portal staff accounts. Each user is assigned one permission-tier role." action={<Btn onClick={openAdd}><Plus size={14} /> Add user</Btn>}>User Management · Users</SectionTitle>
      <div className={`${CARD} overflow-x-auto`}>
        <table className="w-full border-collapse text-[13px] min-w-[680px]">
          <thead><tr>{["Name", "Email", "Role", "Status", "Last login", ""].map((h) => <th key={h} className={TH}>{h}</th>)}</tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td className={`${TD} font-semibold`}>{u.name}</td>
                <td className={`${TD} ${MONO}`}>{u.email}</td>
                <td className={TD}>{u.role}</td>
                <td className={TD}><StatusBadge status={u.status} /></td>
                <td className={`${TD} text-muted`}>{u.lastLogin}</td>
                <td className={`${TD} text-right whitespace-nowrap`}>
                  <button onClick={() => openEdit(u)} className="bg-transparent border-none cursor-pointer text-primary mr-2"><Pencil size={14} /></button>
                  <button onClick={() => remove(u)} className="bg-transparent border-none cursor-pointer text-danger"><Trash2 size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {modal && (
        <Modal title={modal === "add" ? "Add user" : "Edit user"} onClose={() => setModal(null)}>
          <Field label="Full name"><input className={INPUT} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Email"><input className={INPUT} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
          <Field label="Role">
            <select className={INPUT} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              {roles.filter((r) => r.name !== "Merchant").map((r) => <option key={r.id}>{r.name}</option>)}
            </select>
          </Field>
          <Field label="Status">
            <select className={INPUT} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as PortalUser["status"] })}>
              {["Active", "Invited", "Suspended"].map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <div className="flex justify-end gap-2 mt-1.5">
            <Btn variant="ghost" onClick={() => setModal(null)}>Cancel</Btn>
            <Btn onClick={save}>Save</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ---------------- User Management: Roles ---------------- */
function RolesPage() {
  const roles = useAppSelector((s) => s.roles);
  const users = useAppSelector((s) => s.users);
  const dispatch = useAppDispatch();
  const [modal, setModal] = useState<null | "add" | Role>(null);
  const [form, setForm] = useState({ name: "", description: "" });

  function openAdd() { setForm({ name: "", description: "" }); setModal("add"); }
  function openEdit(r: Role) { setForm({ name: r.name, description: r.description }); setModal(r); }
  function save() {
    if (!form.name) return;
    if (modal === "add") { dispatch(addRole(form)); dispatch(addRolePermissions(form.name)); }
    else if (modal) dispatch(updateRole({ id: (modal as Role).id, ...form }));
    setModal(null);
  }
  function remove(r: Role) {
    if (r.isSystem) return;
    const inUse = users.some((u) => u.role === r.name);
    if (inUse) { alert(`Cannot delete "${r.name}" — it is still assigned to one or more users.`); return; }
    if (confirm(`Delete role "${r.name}"?`)) { dispatch(deleteRole(r.id)); dispatch(removeRolePermissions(r.name)); }
  }

  return (
    <div>
      <SectionTitle desc="Permission tiers assigned to users. System roles' names are locked; custom roles are fully editable." action={<Btn onClick={openAdd}><Plus size={14} /> Add role</Btn>}>User Management · Roles</SectionTitle>
      <div className={`${CARD} overflow-x-auto`}>
        <table className="w-full border-collapse text-[13px] min-w-[560px]">
          <thead><tr>{["Role", "Description", "Type", ""].map((h) => <th key={h} className={TH}>{h}</th>)}</tr></thead>
          <tbody>
            {roles.map((r) => (
              <tr key={r.id}>
                <td className={`${TD} font-bold`}>{r.name}</td>
                <td className={`${TD} text-muted max-w-[380px]`}>{r.description}</td>
                <td className={TD}>{r.isSystem ? <StatusBadge status="Active" /> : <span className="text-[11.5px] text-muted">Custom</span>}</td>
                <td className={`${TD} text-right whitespace-nowrap`}>
                  <button onClick={() => openEdit(r)} className="bg-transparent border-none cursor-pointer text-primary mr-2"><Pencil size={14} /></button>
                  <button onClick={() => remove(r)} disabled={r.isSystem} className={`bg-transparent border-none ${r.isSystem ? "cursor-not-allowed text-slate-300" : "cursor-pointer text-danger"}`}><Trash2 size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {modal && (
        <Modal title={modal === "add" ? "Add role" : "Edit role"} onClose={() => setModal(null)}>
          <Field label="Role name"><input className={INPUT} value={form.name} disabled={modal !== "add" && (modal as Role).isSystem} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Description"><textarea className={`${INPUT} min-h-[70px] font-inherit`} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
          <div className="flex justify-end gap-2 mt-1.5">
            <Btn variant="ghost" onClick={() => setModal(null)}>Cancel</Btn>
            <Btn onClick={save}>Save</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ---------------- User Management: Permissions ---------------- */
function PermissionsPage() {
  const roles = useAppSelector((s) => s.roles);
  const permissions = useAppSelector((s) => s.permissions);
  const dispatch = useAppDispatch();
  const pages = Object.keys(PAGE_LABELS);

  return (
    <div>
      <SectionTitle desc="Control which pages each role can see. Admin always keeps full access to prevent lockout.">User Management · Permissions</SectionTitle>
      <div className={`${CARD} overflow-x-auto`}>
        <table className="w-full border-collapse text-[13px] min-w-[900px]">
          <thead><tr><th className={TH}>Role</th>{pages.map((p) => <th key={p} className={`${TH} text-[11px]`}>{PAGE_LABELS[p]}</th>)}</tr></thead>
          <tbody>
            {roles.map((r) => (
              <tr key={r.id}>
                <td className={`${TD} font-bold whitespace-nowrap`}>{r.name}</td>
                {pages.map((p) => {
                  const isAdmin = r.name === "Admin";
                  const checked = isAdmin || (permissions[r.name] || []).includes(p);
                  return (
                    <td key={p} className={`${TD} text-center`}>
                      <input type="checkbox" checked={checked} disabled={isAdmin} onChange={() => dispatch(togglePermission({ role: r.name, page: p }))} />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------------- Security · Keys ---------------- */
function SecurityKeys() {
  const sec = useAppSelector((s) => s.security);
  const currentUser = useAppSelector((s) => s.auth.currentUser);
  const dispatch = useAppDispatch();
  const isAdmin = currentUser?.role === "Admin";
  const [rotating, setRotating] = useState(false);

  function rotate() {
    setRotating(true);
    setTimeout(() => {
      dispatch(rotateKey({ rotatedBy: currentUser?.name || "System" }));
      dispatch(addAuditEntry(currentUser?.name || "System", "Security", "Rotated portal RSA key"));
      setRotating(false);
    }, 1100);
  }
  function downloadKey() {
    const pem = `-----BEGIN PUBLIC KEY-----\nMOCK-${sec.currentFingerprint.replace(/:/g, "")}\n-----END PUBLIC KEY-----`;
    const blob = new Blob([pem], { type: "application/x-pem-file" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "anytop-public-key.pem"; a.click(); URL.revokeObjectURL(url);
  }

  return (
    <div>
      <SectionTitle desc="View the active RSA public key and submit a rotation request for security compliance. Admin-tier only.">Security · key management</SectionTitle>
      <div className={`${CARD} p-5 max-w-[520px] mb-5`}>
        <div className="flex justify-between flex-wrap gap-3">
          <div>
            <div className="text-[12.5px] text-muted mb-1">Current key fingerprint · {sec.environment}</div>
            <div className={`${MONO} text-[13.5px]`}>{sec.currentFingerprint}</div>
          </div>
          <div>
            <div className="text-[12.5px] text-muted mb-1">Expires</div>
            <div className="text-[13.5px]">{sec.expires}</div>
          </div>
        </div>
        <div className="flex gap-2 mt-5 flex-wrap">
          <Btn disabled={!isAdmin || rotating} onClick={rotate}><KeyRound size={14} /> {rotating ? "Rotating…" : "Request key rotation"}</Btn>
          <Btn variant="ghost" onClick={downloadKey}><Download size={14} /> Download public key</Btn>
        </div>
        {!isAdmin && <div className="text-xs text-muted mt-2.5">Only Admin-tier staff can rotate keys.</div>}
      </div>
      <div className={`${CARD} overflow-x-auto`}>
        <div className="px-4 py-3.5 text-[13.5px] font-bold border-b border-line">Rotation history</div>
        <table className="w-full border-collapse text-[13px] min-w-[480px]">
          <thead><tr>{["Date", "Rotated by", "Fingerprint"].map((h) => <th key={h} className={TH}>{h}</th>)}</tr></thead>
          <tbody>{sec.history.map((h, i) => <tr key={i}><td className={TD}>{h.date}</td><td className={TD}>{h.rotatedBy}</td><td className={`${TD} ${MONO}`}>{h.fingerprint}</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------------- Profile ---------------- */
function MerchantProfile() {
  const profile = useAppSelector((s) => s.profile);
  const currentUser = useAppSelector((s) => s.auth.currentUser);
  const dispatch = useAppDispatch();
  const isAdmin = currentUser?.role === "Admin";
  const [form, setForm] = useState(profile);
  const [saved, setSaved] = useState(false);

  function save() { dispatch(updateProfile(form)); dispatch(addAuditEntry(currentUser?.name || "System", "Profile", "Updated merchant profile")); setSaved(true); }

  return (
    <div>
      <SectionTitle desc="Business and contact information for this merchant node. Editing requires Admin-tier.">Profile</SectionTitle>
      <div className={`${CARD} p-5 max-w-[520px]`}>
        <Field label="Business name"><input className={INPUT} disabled={!isAdmin} value={form.businessName} onChange={(e) => { setForm({ ...form, businessName: e.target.value }); setSaved(false); }} /></Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Registration No."><input className={INPUT} disabled={!isAdmin} value={form.registrationNo} onChange={(e) => { setForm({ ...form, registrationNo: e.target.value }); setSaved(false); }} /></Field>
          <Field label="Tax ID"><input className={INPUT} disabled={!isAdmin} value={form.taxId} onChange={(e) => { setForm({ ...form, taxId: e.target.value }); setSaved(false); }} /></Field>
        </div>
        <Field label="Address"><input className={INPUT} disabled={!isAdmin} value={form.address} onChange={(e) => { setForm({ ...form, address: e.target.value }); setSaved(false); }} /></Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Contact email"><input className={INPUT} disabled={!isAdmin} value={form.contactEmail} onChange={(e) => { setForm({ ...form, contactEmail: e.target.value }); setSaved(false); }} /></Field>
          <Field label="Contact phone"><input className={`${INPUT} ${MONO}`} disabled={!isAdmin} value={form.contactPhone} onChange={(e) => { setForm({ ...form, contactPhone: e.target.value }); setSaved(false); }} /></Field>
        </div>
        <Field label="Settlement bank account"><input className={INPUT} disabled={!isAdmin} value={form.bankAccount} onChange={(e) => { setForm({ ...form, bankAccount: e.target.value }); setSaved(false); }} /></Field>
        <div className="flex flex-col gap-2 my-3.5">
          <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" disabled={!isAdmin} checked={form.notifyOnFailure} onChange={(e) => { setForm({ ...form, notifyOnFailure: e.target.checked }); setSaved(false); }} /> Notify me on failed transactions</label>
          <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" disabled={!isAdmin} checked={form.notifyDailySummary} onChange={(e) => { setForm({ ...form, notifyDailySummary: e.target.checked }); setSaved(false); }} /> Send daily summary email</label>
        </div>
        <Btn disabled={!isAdmin} onClick={save}>{saved ? "Saved" : "Save changes"}</Btn>
        {!isAdmin && <div className="text-xs text-muted mt-2.5">Only Admin-tier staff can edit profile details.</div>}
      </div>
    </div>
  );
}

const VIEWS: Record<string, React.ComponentType> = {
  dashboard: Dashboard, transactions: Transactions, reports: Reports, audit: AuditLogs,
  balance: Balance, operators: OperatorStatus, merchants: Merchants,
  users: UsersPage, roles: RolesPage, permissions: PermissionsPage,
  security: SecurityKeys, profile: MerchantProfile,
};

/* ---------------- Shell ---------------- */
export default function PortalApp() {
  const dispatch = useAppDispatch();
  const auth = useAppSelector((s) => s.auth);
  const ui = useAppSelector((s) => s.ui);
  const permissions = useAppSelector((s) => s.permissions);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  if (!auth.isAuthenticated || !auth.currentUser) return <Login />;

  const role = auth.currentUser.role;
  const allowed = role === "Admin" ? Object.keys(PAGE_LABELS) : (permissions[role] || []);
  const activeView = allowed.includes(ui.view) ? ui.view : (allowed[0] || "dashboard");
  const ActiveComponent = VIEWS[activeView] || (() => <div className="text-muted">You don't have access to any pages yet. Ask an Admin to grant permissions.</div>);

  function doLogout() {
    dispatch(addAuditEntry(auth.currentUser!.name, "Security", "Logged out"));
    dispatch(logout());
  }

  const sidebarWidthCls = ui.sidebarCollapsed ? "lg:w-[66px]" : "lg:w-[226px]";
  const labelCls = ui.sidebarCollapsed ? "lg:hidden" : "";

  return (
    <div className="flex h-screen bg-canvas">
      {ui.mobileOpen && <div onClick={() => dispatch(closeMobileSidebar())} className="fixed inset-0 bg-navy/45 z-40 lg:hidden" />}
      <aside className={`bg-navy flex flex-col shrink-0 overflow-hidden transition-[width] duration-200
        fixed inset-y-0 left-0 z-50 h-screen w-60 transition-transform
        ${ui.mobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:static lg:h-auto lg:translate-x-0 ${sidebarWidthCls}`}>
        <div className="flex items-center gap-2.5 px-4 pt-5 pb-3.5 whitespace-nowrap">
          <SyncPulse ok size={8} />
          <div className={labelCls}>
            <div className="text-white font-display font-bold text-[14.5px] leading-tight">Byte Bridges</div>
            <div className="text-sidebarMuted text-[10px] tracking-wide">ANYTOP PORTAL</div>
          </div>
        </div>
        <nav className="flex-1 px-2 py-1.5 overflow-y-auto">
          {NAV_ORDER.map((id) => {
            const group = NAV_GROUPS.find((g) => g.id === id);
            if (group) {
              const visibleChildren = group.children.filter((c) => allowed.includes(c));
              if (visibleChildren.length === 0) return null;
              const Icon = group.icon;
              const groupActive = visibleChildren.includes(activeView);
              return (
                <div key={id}>
                  <button onClick={() => dispatch(toggleUserMgmtGroup())}
                    className={`flex items-center gap-2.5 w-full text-left px-2.5 py-2.5 mb-0.5 rounded-lg border-none cursor-pointer text-[13px] whitespace-nowrap
                      ${groupActive ? "bg-primaryLight/20 text-white font-semibold" : "bg-transparent text-sidebarMuted font-medium"}`}>
                    <Icon size={16} /><span className={labelCls}>{group.label}</span>
                    <span className={`ml-auto ${labelCls}`}>{ui.userMgmtOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}</span>
                  </button>
                  {ui.userMgmtOpen && (
                    <div className={`flex flex-col ${labelCls}`}>
                      {visibleChildren.map((c) => (
                        <button key={c} onClick={() => dispatch(setView(c))}
                          className={`text-left pl-8 pr-2.5 py-2 mb-0.5 rounded-lg border-none cursor-pointer text-[12.5px]
                            ${activeView === c ? "bg-primaryLight/20 text-white font-semibold" : "bg-transparent text-sidebarMuted font-medium"}`}>
                          {NAV_ITEMS[c].label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            }
            if (!allowed.includes(id)) return null;
            const item = NAV_ITEMS[id];
            const Icon = item.icon;
            return (
              <button key={id} onClick={() => dispatch(setView(id))}
                className={`flex items-center gap-2.5 w-full text-left px-2.5 py-2.5 mb-0.5 rounded-lg border-none cursor-pointer text-[13px] whitespace-nowrap
                  ${activeView === id ? "bg-primaryLight/20 text-white font-semibold" : "bg-transparent text-sidebarMuted font-medium"}`}>
                <Icon size={16} /><span className={labelCls}>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="hidden lg:block px-2 py-3.5 border-t border-white/10">
          <button onClick={() => dispatch(toggleSidebarCollapsed())}
            className="flex items-center gap-2 w-full bg-transparent border-none text-sidebarMuted text-[12.5px] cursor-pointer px-2.5 py-2 rounded-lg hover:bg-white/5">
            {ui.sidebarCollapsed ? <ChevronsRight size={16} /> : <ChevronsLeft size={16} />}
            <span className={labelCls}>Collapse</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-[58px] border-b border-line flex items-center px-5 bg-white shrink-0 gap-3">
          <button onClick={() => dispatch(toggleMobileSidebar())} className="lg:hidden bg-transparent border-none cursor-pointer text-ink"><Menu size={20} /></button>
          <div className="flex-1" />
          <div className="relative">
            <button onClick={() => setUserMenuOpen((m) => !m)} className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full border border-line bg-white cursor-pointer">
              <span className="w-7 h-7 rounded-full bg-primaryLight text-white flex items-center justify-center text-[11.5px] font-bold shrink-0">
                {auth.currentUser.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
              </span>
              <span className="hidden sm:flex flex-col text-left leading-tight">
                <span className="text-[12.5px] font-semibold">{auth.currentUser.name}</span>
                <span className="text-[10.5px] text-muted">{auth.currentUser.role}</span>
              </span>
              <ChevronDown size={14} />
            </button>
            {userMenuOpen && (
              <div className={`absolute right-0 top-11 ${CARD} shadow-lg z-20 min-w-[190px] p-1.5`}>
                <button onClick={() => { dispatch(setView("profile")); setUserMenuOpen(false); }} className="flex items-center gap-2 w-full text-left px-2.5 py-2 rounded-md border-none bg-transparent text-[13px] cursor-pointer hover:bg-slate-50"><UserCog size={14} /> Profile</button>
                <button onClick={doLogout} className="flex items-center gap-2 w-full text-left px-2.5 py-2 rounded-md border-none bg-transparent text-[13px] cursor-pointer text-danger hover:bg-slate-50"><LogOut size={14} /> Logout</button>
              </div>
            )}
          </div>
        </header>
        <div className="flex-1 overflow-auto p-4 sm:p-7"><ActiveComponent /></div>
      </main>
    </div>
  );
}