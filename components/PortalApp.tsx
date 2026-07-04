"use client";

import React, { useState, useMemo } from "react";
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

const C = {
  navy: "#032F5B",
  primary: "#115A9D",
  primaryLight: "#2A81C6",
  bg: "#F5F7FA",
  sidebar: "#032F5B",
  sidebarText: "#8FA9C3",
  success: "#1E9E6C",
  danger: "#D64545",
  warning: "#D98C1F",
  border: "#E3E8EE",
  text: "#16213B",
  textMuted: "#6B6D6E",
};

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

function SyncPulse({ ok = true, size = 9 }: { ok?: boolean; size?: number }) {
  const color = ok ? C.primaryLight : C.danger;
  return (
    <span style={{ position: "relative", display: "inline-flex", width: size, height: size, flexShrink: 0 }}>
      <span style={{ position: "absolute", inset: 0, borderRadius: "50%", background: color, opacity: 0.4, animation: "atPulse 1.6s ease-out infinite" }} />
      <span style={{ position: "relative", width: size, height: size, borderRadius: "50%", background: color }} />
    </span>
  );
}
function StatCard({ label, value, sub, accent }: { label: string; value: string | number; sub?: string; accent?: string }) {
  return (
    <div className="card" style={{ padding: "16px 18px", flex: "1 1 160px", minWidth: 160 }}>
      <div style={{ fontSize: 12.5, color: C.textMuted, marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color: C.text, fontFamily: "'Space Grotesk', sans-serif" }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: accent || C.textMuted, marginTop: 4 }}>{sub}</div>}
    </div>
  );
}
function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { bg: string; fg: string }> = {
    Success: { bg: "#E4F5EE", fg: C.success }, Active: { bg: "#E4F5EE", fg: C.success },
    Failed: { bg: "#FBEAEA", fg: C.danger }, Suspended: { bg: "#FBEAEA", fg: C.danger }, Revoked: { bg: "#FBEAEA", fg: C.danger },
    Pending: { bg: "#FCF2E0", fg: C.warning }, Invited: { bg: "#FCF2E0", fg: C.warning }, "Pending Review": { bg: "#FCF2E0", fg: C.warning },
  };
  const s = map[status] || map.Pending;
  return <span style={{ background: s.bg, color: s.fg, fontSize: 11.5, fontWeight: 700, padding: "3px 9px", borderRadius: 20, whiteSpace: "nowrap" }}>{status}</span>;
}
function SectionTitle({ children, desc, action }: { children: React.ReactNode; desc?: string; action?: React.ReactNode }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 18, flexWrap: "wrap" }}>
      <div>
        <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 19, fontWeight: 700, color: C.text, margin: 0 }}>{children}</h2>
        {desc && <p style={{ fontSize: 13, color: C.textMuted, margin: "4px 0 0", maxWidth: 560 }}>{desc}</p>}
      </div>
      {action}
    </div>
  );
}
function Btn({ children, onClick, variant = "primary", disabled, type = "button" }: any) {
  const styles: Record<string, React.CSSProperties> = {
    primary: { background: disabled ? C.textMuted : C.primary, color: "#fff" },
    ghost: { background: "#EAF1FB", color: C.primary },
    danger: { background: "#FBEAEA", color: C.danger },
  };
  return (
    <button type={type} disabled={disabled} onClick={onClick} style={{
      display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 600, border: "none",
      borderRadius: 8, padding: "8px 14px", cursor: disabled ? "not-allowed" : "pointer", ...styles[variant],
    }}>{children}</button>
  );
}
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div style={{ marginBottom: 12 }}><div style={{ fontSize: 12.5, color: C.textMuted, marginBottom: 5 }}>{label}</div>{children}</div>;
}
const inputStyle: React.CSSProperties = { width: "100%", padding: "8px 10px", borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 13.5, boxSizing: "border-box" };

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(3,25,47,0.45)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div onClick={(e) => e.stopPropagation()} className="card" style={{ width: "100%", maxWidth: 440, maxHeight: "90vh", overflow: "auto", padding: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontFamily: "'Space Grotesk', sans-serif", fontSize: 16, fontWeight: 700 }}>{title}</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: C.textMuted }}><X size={18} /></button>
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
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: C.bg, padding: 16 }}>
      <div className="card" style={{ width: "100%", maxWidth: 380, padding: "32px 28px" }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 6 }}>
          <svg width="46" height="46" viewBox="0 0 100 100">
            <defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={C.primaryLight} /><stop offset="1" stopColor={C.navy} /></linearGradient></defs>
            <rect x="18" y="15" width="20" height="70" fill="url(#lg)" rx="3" />
            <rect x="62" y="15" width="20" height="70" fill="url(#lg)" rx="3" />
            <path d="M38 50 Q50 30 62 50 Q50 70 38 50 Z" fill="url(#lg)" />
          </svg>
        </div>
        <div style={{ textAlign: "center", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 20, color: C.navy }}>Byte Bridges</div>
        <div style={{ textAlign: "center", fontSize: 12, color: C.textMuted, marginBottom: 22 }}>AnyTop Merchant Portal</div>
        <form onSubmit={submit}>
          <Field label="Email"><input style={inputStyle} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@merchant.com" /></Field>
          <Field label="Password"><input style={inputStyle} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" /></Field>
          {error && <div style={{ color: C.danger, fontSize: 12.5, marginBottom: 10 }}>{error}</div>}
          <button type="submit" style={{ width: "100%", background: C.primary, color: "#fff", border: "none", borderRadius: 8, padding: "10px 0", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>Sign in</button>
        </form>
        <div style={{ marginTop: 20, paddingTop: 16, borderTop: `1px solid ${C.border}` }}>
          <div style={{ fontSize: 11.5, color: C.textMuted, marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.4 }}>Quick demo login</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {["Admin", "Manager", "Finance", "Frontline Staff", "Merchant"].map((r) => (
              <button key={r} onClick={() => demoLogin(r)} style={{ fontSize: 11.5, fontWeight: 600, color: C.primary, background: "#EAF1FB", border: "none", borderRadius: 20, padding: "5px 10px", cursor: "pointer" }}>{r}</button>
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
      <div style={{ display: "flex", gap: 14, marginBottom: 22, flexWrap: "wrap" }}>
        <StatCard label="Total transactions (today)" value={total} />
        <StatCard label="Success rate" value={`${Math.round((success / total) * 100)}%`} accent={C.success} sub={`${success} of ${total} succeeded`} />
        <StatCard label="Total spend (successful)" value={`${spend.toLocaleString()} MMK`} />
        <StatCard label="Fees collected" value={`${fees.toLocaleString()} MMK`} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 16 }} className="dash-grid">
        <div className="card" style={{ padding: "18px 20px" }}>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: C.text, marginBottom: 12 }}>Volume by operator</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={operators} barSize={40}>
              <CartesianGrid vertical={false} stroke={C.border} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: C.textMuted }} axisLine={{ stroke: C.border }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: C.textMuted }} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: "#F4F6FA" }} contentStyle={{ borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 12.5 }} />
              <Bar dataKey="volume" fill={C.primaryLight} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card" style={{ padding: "18px 20px" }}>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: C.text, marginBottom: 12 }}>Recent activity</div>
          {audit.slice(0, 5).map((a, i) => (
            <div key={i} style={{ display: "flex", gap: 10, padding: "8px 0", borderTop: i === 0 ? "none" : `1px solid ${C.border}`, fontSize: 12.5 }}>
              <span style={{ color: C.textMuted, fontFamily: "'JetBrains Mono', monospace", fontSize: 11.5, minWidth: 78 }}>{a.time}</span>
              <span style={{ color: C.text }}>{a.action}</span>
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
      <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: "1 1 260px", maxWidth: 320 }}>
          <Search size={15} style={{ position: "absolute", left: 10, top: 10, color: C.textMuted }} />
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search ID, phone, or merchant"
            style={{ ...inputStyle, padding: "8px 10px 8px 32px" }} />
        </div>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} style={{ ...inputStyle, width: "auto" }}>
          {["All", "Success", "Failed", "Pending"].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="card table-wrap">
        <table className="data-table">
          <thead><tr>{["Transaction ID", "Phone", "Merchant", "Operator", "Channel", "Amount", "Fee", "Status", "Time", ""].map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {paged.map((t) => (
              <tr key={t.id}>
                <td className="mono">{t.id}</td>
                <td className="mono">{t.phone}</td>
                <td>{t.merchant}</td>
                <td>{t.operator}</td>
                <td>{t.channel}</td>
                <td>{t.amount.toLocaleString()} MMK</td>
                <td>{t.fee.toLocaleString()} MMK</td>
                <td><StatusBadge status={t.status} /></td>
                <td style={{ color: C.textMuted }}>{t.time}</td>
                <td style={{ textAlign: "right" }}>{t.status === "Failed" && <Btn variant="ghost" onClick={() => retry(t.id)}><RefreshCw size={12} /> Retry</Btn>}</td>
              </tr>
            ))}
            {paged.length === 0 && <tr><td colSpan={10} style={{ padding: 24, textAlign: "center", color: C.textMuted }}>No transactions match your filters.</td></tr>}
          </tbody>
        </table>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12, fontSize: 12.5, color: C.textMuted }}>
        <span>Showing {paged.length} of {filtered.length} — page size {pageSize}</span>
        <div style={{ display: "flex", gap: 6 }}>
          <Btn variant="ghost" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</Btn>
          <span style={{ padding: "8px 4px" }}>Page {page} / {pageCount}</span>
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
      <div style={{ display: "flex", gap: 14, marginBottom: 20, flexWrap: "wrap" }}>
        <StatCard label="Filtered volume" value={`${volume.toLocaleString()} MMK`} />
        <StatCard label="Fees collected" value={`${feeTotal.toLocaleString()} MMK`} />
        <StatCard label="Net settlement" value={`${(volume - feeTotal).toLocaleString()} MMK`} />
      </div>
      <div className="card" style={{ padding: "18px 20px", marginBottom: 20 }}>
        <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 12 }}>Volume trend — last 7 days (millions MMK)</div>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={byDay}>
            <CartesianGrid vertical={false} stroke={C.border} />
            <XAxis dataKey="day" tick={{ fontSize: 11.5, fill: C.textMuted }} axisLine={{ stroke: C.border }} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: C.textMuted }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 12.5 }} />
            <Line type="monotone" dataKey="vol" stroke={C.primary} strokeWidth={2.5} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 16, flexWrap: "wrap" }}>
        <select value={operator} onChange={(e) => setOperator(e.target.value)} style={{ ...inputStyle, width: "auto" }}>
          <option>All</option>{operators.map((o) => <option key={o.name}>{o.name}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ ...inputStyle, width: "auto" }}>
          {["All", "Success", "Failed", "Pending"].map((s) => <option key={s}>{s}</option>)}
        </select>
        <input type="date" defaultValue="2026-07-01" style={{ ...inputStyle, width: "auto" }} />
        <span style={{ color: C.textMuted, fontSize: 13 }}>to</span>
        <input type="date" defaultValue="2026-07-03" style={{ ...inputStyle, width: "auto" }} />
        <div style={{ marginLeft: "auto" }}><Btn onClick={exportCsv}><Download size={14} /> Export CSV</Btn></div>
      </div>
      <p style={{ fontSize: 12.5, color: C.textMuted }}>{filteredRows.length} row(s) match the current filters and will be included in the export.</p>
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
      <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <select value={staffFilter} onChange={(e) => setStaffFilter(e.target.value)} style={{ ...inputStyle, width: "auto" }}>{staffOptions.map((s) => <option key={s}>{s}</option>)}</select>
        <select value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)} style={{ ...inputStyle, width: "auto" }}>{moduleOptions.map((s) => <option key={s}>{s}</option>)}</select>
      </div>
      <div className="card table-wrap">
        <table className="data-table">
          <thead><tr>{["Time", "Staff", "Module", "Action", "IP Address"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {filtered.map((a, i) => (
              <tr key={i}>
                <td className="mono" style={{ color: C.textMuted }}>{a.time}</td>
                <td style={{ fontWeight: 600 }}>{a.staff}</td>
                <td>{a.module}</td>
                <td>{a.action}</td>
                <td className="mono" style={{ color: C.textMuted }}>{a.ip}</td>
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
      <div style={{ display: "flex", gap: 14, marginBottom: 20, flexWrap: "wrap" }}>
        <StatCard label="Prepaid float balance" value={`${b.floatBalance.toLocaleString()} MMK`} />
        <StatCard label="Credit limit" value={`${b.creditLimit.toLocaleString()} MMK`} />
        <StatCard label="Credit utilized" value={`${utilization}%`} accent={utilization > 85 ? C.danger : C.warning} sub={`${b.creditUsed.toLocaleString()} MMK used`} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 16 }} className="dash-grid">
        <div className="card" style={{ padding: "18px 20px" }}>
          <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 12 }}>Balance trend — last 7 days</div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={b.trend7d}>
              <CartesianGrid vertical={false} stroke={C.border} />
              <XAxis dataKey="day" tick={{ fontSize: 11.5, fill: C.textMuted }} axisLine={{ stroke: C.border }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: C.textMuted }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1e6).toFixed(0)}M`} />
              <Tooltip contentStyle={{ borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 12.5 }} formatter={(v: any) => `${Number(v).toLocaleString()} MMK`} />
              <Line type="monotone" dataKey="balance" stroke={C.primary} strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="card" style={{ padding: "18px 20px" }}>
          <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 4 }}>Credit utilization</div>
          <div style={{ height: 10, background: C.border, borderRadius: 6, overflow: "hidden", margin: "12px 0" }}>
            <div style={{ height: "100%", width: `${utilization}%`, background: utilization > 85 ? C.danger : C.primaryLight }} />
          </div>
          <div style={{ fontSize: 12.5, color: C.textMuted }}>{utilization}% of {b.creditLimit.toLocaleString()} MMK limit used.</div>
        </div>
      </div>
      <div className="card table-wrap" style={{ marginTop: 16 }}>
        <div style={{ padding: "14px 16px", fontSize: 13.5, fontWeight: 700, borderBottom: `1px solid ${C.border}` }}>Active API configurations</div>
        <table className="data-table">
          <thead><tr>{["Name", "Environment", "Created", "Last used", "Status"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>{b.apiConfigs.map((cfg) => (
            <tr key={cfg.name}><td style={{ fontWeight: 600 }}>{cfg.name}</td><td>{cfg.environment}</td><td>{cfg.createdOn}</td><td>{cfg.lastUsed}</td><td><StatusBadge status={cfg.status} /></td></tr>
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
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
        {operators.map((o) => (
          <div key={o.name} className="card" style={{ padding: "14px 16px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <span style={{ fontWeight: 700, fontSize: 14.5 }}>{o.name}</span>
              <SyncPulse ok={o.status === "up"} />
            </div>
            <div style={{ fontSize: 12.5, color: o.status === "up" ? C.success : C.danger, fontWeight: 700, marginBottom: 8 }}>{o.status === "up" ? "Operational" : "Down"}</div>
            <div style={{ fontSize: 12, color: C.textMuted, display: "flex", justifyContent: "space-between", marginBottom: 3 }}><span>Latency</span><span>{o.status === "up" ? `${o.latencyMs} ms` : "—"}</span></div>
            <div style={{ fontSize: 12, color: C.textMuted, display: "flex", justifyContent: "space-between", marginBottom: 3 }}><span>Uptime (30d)</span><span>{o.uptime30d}%</span></div>
            <div style={{ fontSize: 12, color: C.textMuted, display: "flex", justifyContent: "space-between" }}><span>Last incident</span><span>{o.lastIncident}</span></div>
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
    if (modal === "add") {
      dispatch(addMerchant(form));
      dispatch(addAuditEntry(currentUser?.name || "System", "Merchants", `Onboarded merchant ${form.businessName}`));
    } else if (modal) {
      dispatch(updateMerchant({ ...(modal as Merchant), ...form }));
      dispatch(addAuditEntry(currentUser?.name || "System", "Merchants", `Updated merchant ${form.businessName}`));
    }
    setModal(null);
  }
  function remove(m: Merchant) {
    if (confirm(`Remove merchant "${m.businessName}"? This cannot be undone.`)) {
      dispatch(deleteMerchant(m.id));
      dispatch(addAuditEntry(currentUser?.name || "System", "Merchants", `Removed merchant ${m.businessName}`));
    }
  }

  return (
    <div>
      <SectionTitle desc="B2B merchant accounts that consume the AnyTop API. Kept separate from portal Users — merchants authenticate via API keys, not staff logins." action={<Btn onClick={openAdd}><Plus size={14} /> Add merchant</Btn>}>Merchants</SectionTitle>
      <div className="card table-wrap">
        <table className="data-table">
          <thead><tr>{["Merchant ID", "Business name", "Contact", "Float balance", "Credit limit", "Status", "Onboarded", ""].map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {merchants.map((m) => (
              <tr key={m.id}>
                <td className="mono">{m.merchantId}</td>
                <td style={{ fontWeight: 600 }}>{m.businessName}</td>
                <td><div>{m.contactEmail}</div><div className="mono" style={{ color: C.textMuted, fontSize: 12 }}>{m.contactPhone}</div></td>
                <td>{m.floatBalance.toLocaleString()} MMK</td>
                <td>{m.creditLimit.toLocaleString()} MMK</td>
                <td><StatusBadge status={m.status} /></td>
                <td style={{ color: C.textMuted }}>{m.onboardedDate}</td>
                <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                  <button onClick={() => openEdit(m)} style={{ background: "none", border: "none", cursor: "pointer", color: C.primary, marginRight: 8 }}><Pencil size={14} /></button>
                  <button onClick={() => remove(m)} style={{ background: "none", border: "none", cursor: "pointer", color: C.danger }}><Trash2 size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {modal && (
        <Modal title={modal === "add" ? "Add merchant" : "Edit merchant"} onClose={() => setModal(null)}>
          <Field label="Business name"><input style={inputStyle} value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} /></Field>
          <Field label="Contact email"><input style={inputStyle} value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} /></Field>
          <Field label="Contact phone"><input style={inputStyle} value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} /></Field>
          <Field label="Credit limit (MMK)"><input type="number" style={inputStyle} value={form.creditLimit} onChange={(e) => setForm({ ...form, creditLimit: Number(e.target.value) })} /></Field>
          <Field label="Status">
            <select style={inputStyle} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Merchant["status"] })}>
              {["Active", "Suspended", "Pending Review"].map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 6 }}>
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
      <div className="card table-wrap">
        <table className="data-table">
          <thead><tr>{["Name", "Email", "Role", "Status", "Last login", ""].map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td style={{ fontWeight: 600 }}>{u.name}</td>
                <td className="mono">{u.email}</td>
                <td>{u.role}</td>
                <td><StatusBadge status={u.status} /></td>
                <td style={{ color: C.textMuted }}>{u.lastLogin}</td>
                <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                  <button onClick={() => openEdit(u)} style={{ background: "none", border: "none", cursor: "pointer", color: C.primary, marginRight: 8 }}><Pencil size={14} /></button>
                  <button onClick={() => remove(u)} style={{ background: "none", border: "none", cursor: "pointer", color: C.danger }}><Trash2 size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {modal && (
        <Modal title={modal === "add" ? "Add user" : "Edit user"} onClose={() => setModal(null)}>
          <Field label="Full name"><input style={inputStyle} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Email"><input style={inputStyle} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
          <Field label="Role">
            <select style={inputStyle} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              {roles.filter((r) => r.name !== "Merchant").map((r) => <option key={r.id}>{r.name}</option>)}
            </select>
          </Field>
          <Field label="Status">
            <select style={inputStyle} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as PortalUser["status"] })}>
              {["Active", "Invited", "Suspended"].map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 6 }}>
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
      <div className="card table-wrap">
        <table className="data-table">
          <thead><tr>{["Role", "Description", "Type", ""].map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {roles.map((r) => (
              <tr key={r.id}>
                <td style={{ fontWeight: 700 }}>{r.name}</td>
                <td style={{ color: C.textMuted, maxWidth: 380 }}>{r.description}</td>
                <td>{r.isSystem ? <StatusBadge status="Active" /> : <span style={{ fontSize: 11.5, color: C.textMuted }}>Custom</span>}</td>
                <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                  <button onClick={() => openEdit(r)} style={{ background: "none", border: "none", cursor: "pointer", color: C.primary, marginRight: 8 }}><Pencil size={14} /></button>
                  <button onClick={() => remove(r)} disabled={r.isSystem} style={{ background: "none", border: "none", cursor: r.isSystem ? "not-allowed" : "pointer", color: r.isSystem ? "#C9CFD6" : C.danger }}><Trash2 size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {modal && (
        <Modal title={modal === "add" ? "Add role" : "Edit role"} onClose={() => setModal(null)}>
          <Field label="Role name"><input style={inputStyle} value={form.name} disabled={modal !== "add" && (modal as Role).isSystem} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Description"><textarea style={{ ...inputStyle, minHeight: 70, fontFamily: "inherit" }} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 6 }}>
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
      <div className="card table-wrap">
        <table className="data-table">
          <thead><tr><th>Role</th>{pages.map((p) => <th key={p} style={{ fontSize: 11 }}>{PAGE_LABELS[p]}</th>)}</tr></thead>
          <tbody>
            {roles.map((r) => (
              <tr key={r.id}>
                <td style={{ fontWeight: 700, whiteSpace: "nowrap" }}>{r.name}</td>
                {pages.map((p) => {
                  const isAdmin = r.name === "Admin";
                  const checked = isAdmin || (permissions[r.name] || []).includes(p);
                  return (
                    <td key={p} style={{ textAlign: "center" }}>
                      <input type="checkbox" checked={checked} disabled={isAdmin}
                        onChange={() => dispatch(togglePermission({ role: r.name, page: p }))} />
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
      <div className="card" style={{ padding: "18px 20px", maxWidth: 520, marginBottom: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div>
            <div style={{ fontSize: 12.5, color: C.textMuted, marginBottom: 4 }}>Current key fingerprint · {sec.environment}</div>
            <div className="mono" style={{ fontSize: 13.5 }}>{sec.currentFingerprint}</div>
          </div>
          <div>
            <div style={{ fontSize: 12.5, color: C.textMuted, marginBottom: 4 }}>Expires</div>
            <div style={{ fontSize: 13.5 }}>{sec.expires}</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 18, flexWrap: "wrap" }}>
          <Btn disabled={!isAdmin || rotating} onClick={rotate}><KeyRound size={14} /> {rotating ? "Rotating…" : "Request key rotation"}</Btn>
          <Btn variant="ghost" onClick={downloadKey}><Download size={14} /> Download public key</Btn>
        </div>
        {!isAdmin && <div style={{ fontSize: 12, color: C.textMuted, marginTop: 10 }}>Only Admin-tier staff can rotate keys.</div>}
      </div>
      <div className="card table-wrap">
        <div style={{ padding: "14px 16px", fontSize: 13.5, fontWeight: 700, borderBottom: `1px solid ${C.border}` }}>Rotation history</div>
        <table className="data-table">
          <thead><tr>{["Date", "Rotated by", "Fingerprint"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>{sec.history.map((h, i) => <tr key={i}><td>{h.date}</td><td>{h.rotatedBy}</td><td className="mono">{h.fingerprint}</td></tr>)}</tbody>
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

  function save() { dispatch(updateProfile(form)); dispatch(addAuditEntry(currentUser?.name || "System", "Profile", "Updated Profile")); setSaved(true); }

  return (
    <div>
      <SectionTitle desc="Business and contact information for this merchant node. Editing requires Admin-tier.">Profile</SectionTitle>
      <div className="card" style={{ padding: "18px 20px", maxWidth: 520 }}>
        <Field label="Business name"><input style={inputStyle} disabled={!isAdmin} value={form.businessName} onChange={(e) => { setForm({ ...form, businessName: e.target.value }); setSaved(false); }} /></Field>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }} className="two-col">
          <Field label="Registration No."><input style={inputStyle} disabled={!isAdmin} value={form.registrationNo} onChange={(e) => { setForm({ ...form, registrationNo: e.target.value }); setSaved(false); }} /></Field>
          <Field label="Tax ID"><input style={inputStyle} disabled={!isAdmin} value={form.taxId} onChange={(e) => { setForm({ ...form, taxId: e.target.value }); setSaved(false); }} /></Field>
        </div>
        <Field label="Address"><input style={inputStyle} disabled={!isAdmin} value={form.address} onChange={(e) => { setForm({ ...form, address: e.target.value }); setSaved(false); }} /></Field>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }} className="two-col">
          <Field label="Contact email"><input style={inputStyle} disabled={!isAdmin} value={form.contactEmail} onChange={(e) => { setForm({ ...form, contactEmail: e.target.value }); setSaved(false); }} /></Field>
          <Field label="Contact phone"><input className="mono" style={inputStyle} disabled={!isAdmin} value={form.contactPhone} onChange={(e) => { setForm({ ...form, contactPhone: e.target.value }); setSaved(false); }} /></Field>
        </div>
        <Field label="Settlement bank account"><input style={inputStyle} disabled={!isAdmin} value={form.bankAccount} onChange={(e) => { setForm({ ...form, bankAccount: e.target.value }); setSaved(false); }} /></Field>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, margin: "14px 0" }}>
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}><input type="checkbox" disabled={!isAdmin} checked={form.notifyOnFailure} onChange={(e) => { setForm({ ...form, notifyOnFailure: e.target.checked }); setSaved(false); }} /> Notify me on failed transactions</label>
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}><input type="checkbox" disabled={!isAdmin} checked={form.notifyDailySummary} onChange={(e) => { setForm({ ...form, notifyDailySummary: e.target.checked }); setSaved(false); }} /> Send daily summary email</label>
        </div>
        <Btn disabled={!isAdmin} onClick={save}>{saved ? "Saved" : "Save changes"}</Btn>
        {!isAdmin && <div style={{ fontSize: 12, color: C.textMuted, marginTop: 10 }}>Only Admin-tier staff can edit profile details.</div>}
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

  if (!auth.isAuthenticated || !auth.currentUser) {
    return (
      <>
        <GlobalStyle />
        <Login />
      </>
    );
  }

  const role = auth.currentUser.role;
  const allowed = role === "Admin" ? Object.keys(PAGE_LABELS) : (permissions[role] || []);
  const activeView = allowed.includes(ui.view) ? ui.view : (allowed[0] || "dashboard");
  const ActiveComponent = VIEWS[activeView] || (() => <div style={{ color: C.textMuted }}>You don't have access to any pages yet. Ask an Admin to grant permissions.</div>);

  function doLogout() {
    dispatch(addAuditEntry(auth.currentUser!.name, "Security", "Logged out"));
    dispatch(logout());
  }

  return (
    <div className="portal-shell">
      <GlobalStyle />
      {ui.mobileOpen && <div className="backdrop" onClick={() => dispatch(closeMobileSidebar())} />}
      <aside className={`sidebar ${ui.sidebarCollapsed ? "collapsed" : ""} ${ui.mobileOpen ? "mobileOpen" : ""}`}>
        <div className="brand-row">
          <SyncPulse ok size={8} />
          <div className="brand-text">
            <div className="brand-name">Byte Bridges</div>
            <div className="brand-sub">ANYTOP PORTAL</div>
          </div>
        </div>
        <nav className="nav-scroll">
          {NAV_ORDER.map((id) => {
            const group = NAV_GROUPS.find((g) => g.id === id);
            if (group) {
              const visibleChildren = group.children.filter((c) => allowed.includes(c));
              if (visibleChildren.length === 0) return null;
              const Icon = group.icon;
              const groupActive = visibleChildren.includes(activeView);
              return (
                <div key={id}>
                  <button className={`nav-item ${groupActive ? "active" : ""}`} onClick={() => dispatch(toggleUserMgmtGroup())}>
                    <Icon size={16} /><span className="nav-label">{group.label}</span>
                    <span className="nav-label" style={{ marginLeft: "auto" }}>{ui.userMgmtOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}</span>
                  </button>
                  {ui.userMgmtOpen && (
                    <div className="nav-sub nav-label">
                      {visibleChildren.map((c) => (
                        <button key={c} className={`nav-item sub ${activeView === c ? "active" : ""}`} onClick={() => dispatch(setView(c))}>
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
              <button key={id} className={`nav-item ${activeView === id ? "active" : ""}`} onClick={() => dispatch(setView(id))}>
                <Icon size={16} /><span className="nav-label">{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="sidebar-footer">
          <button className="collapse-toggle" onClick={() => dispatch(toggleSidebarCollapsed())}>
            {ui.sidebarCollapsed ? <ChevronsRight size={16} /> : <ChevronsLeft size={16} />}
            <span className="nav-label">Collapse</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="hamburger-btn" onClick={() => dispatch(toggleMobileSidebar())}><Menu size={20} /></button>
          <div style={{ flex: 1 }} />
          <div style={{ position: "relative" }}>
            <button className="user-chip" onClick={() => setUserMenuOpen((m) => !m)}>
              <span className="avatar">{auth.currentUser.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>
              <span className="user-chip-text">
                <span className="user-chip-name">{auth.currentUser.name}</span>
                <span className="user-chip-role">{auth.currentUser.role}</span>
              </span>
              <ChevronDown size={14} />
            </button>
            {userMenuOpen && (
              <div className="dropdown-card">
                <button className="dropdown-item" onClick={() => { dispatch(setView("profile")); setUserMenuOpen(false); }}><UserCog size={14} /> Profile</button>
                <button className="dropdown-item danger" onClick={doLogout}><LogOut size={14} /> Logout</button>
              </div>
            )}
          </div>
        </header>
        <div className="content-scroll"><ActiveComponent /></div>
      </main>
    </div>
  );
}

function GlobalStyle() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
      @keyframes atPulse { 0% { transform: scale(1); opacity: 0.5; } 100% { transform: scale(2.4); opacity: 0; } }
      * { box-sizing: border-box; }
      body, .portal-shell { font-family: 'Inter', sans-serif; color: ${C.text}; }
      .card { background: #fff; border: 1px solid ${C.border}; border-radius: 12px; }
      .mono { font-family: 'JetBrains Mono', monospace; font-size: 12.5px; }
      .table-wrap { overflow-x: auto; }
      .data-table { width: 100%; border-collapse: collapse; font-size: 13px; min-width: 620px; }
      .data-table th { text-align: left; padding: 10px 14px; font-size: 11px; color: ${C.textMuted}; font-weight: 700; text-transform: uppercase; letter-spacing: 0.3px; background: #F8FAFC; white-space: nowrap; }
      .data-table td { padding: 10px 14px; border-top: 1px solid ${C.border}; }

      .portal-shell { display: flex; height: 100vh; background: ${C.bg}; }
      .sidebar { width: 226px; background: ${C.sidebar}; display: flex; flex-direction: column; flex-shrink: 0; transition: width .2s ease; overflow: hidden; }
      .sidebar.collapsed { width: 66px; }
      .brand-row { display: flex; align-items: center; gap: 9px; padding: 18px 16px 14px; white-space: nowrap; }
      .brand-name { color: #fff; font-family: 'Space Grotesk', sans-serif; font-weight: 700; font-size: 14.5px; line-height: 1.1; }
      .brand-sub { color: ${C.sidebarText}; font-size: 10px; letter-spacing: 0.5px; }
      .nav-scroll { flex: 1; padding: 6px 8px; overflow-y: auto; }
      .nav-item { display: flex; align-items: center; gap: 10px; width: 100%; text-align: left; padding: 9px 10px; margin-bottom: 2px; border-radius: 8px; border: none; cursor: pointer; background: transparent; color: ${C.sidebarText}; font-size: 13px; font-weight: 500; white-space: nowrap; }
      .nav-item.active { background: rgba(42,129,198,0.22); color: #fff; font-weight: 600; }
      .nav-item.sub { padding-left: 30px; font-size: 12.5px; }
      .nav-sub { display: flex; flex-direction: column; }
      .sidebar-footer { padding: 10px 8px 14px; border-top: 1px solid rgba(255,255,255,0.08); }
      .collapse-toggle { display: flex; align-items: center; gap: 8px; width: 100%; background: none; border: none; color: ${C.sidebarText}; font-size: 12.5px; cursor: pointer; padding: 8px 10px; border-radius: 8px; }
      .collapse-toggle:hover { background: rgba(255,255,255,0.06); }
      .sidebar.collapsed .nav-label, .sidebar.collapsed .brand-text { display: none; }

      .main-content { flex: 1; display: flex; flex-direction: column; min-width: 0; }
      .topbar { height: 58px; border-bottom: 1px solid ${C.border}; display: flex; align-items: center; padding: 0 20px; background: #fff; flex-shrink: 0; gap: 12px; }
      .hamburger-btn { display: none; background: none; border: none; cursor: pointer; color: ${C.text}; }
      .content-scroll { flex: 1; overflow: auto; padding: 24px 26px; }

      .user-chip { display: flex; align-items: center; gap: 8px; padding: 5px 8px 5px 5px; border-radius: 24px; border: 1px solid ${C.border}; background: #fff; cursor: pointer; }
      .avatar { width: 28px; height: 28px; border-radius: 50%; background: ${C.primaryLight}; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 11.5px; font-weight: 700; flex-shrink: 0; }
      .user-chip-text { display: flex; flex-direction: column; text-align: left; line-height: 1.15; }
      .user-chip-name { font-size: 12.5px; font-weight: 600; }
      .user-chip-role { font-size: 10.5px; color: ${C.textMuted}; }
      .dropdown-card { position: absolute; right: 0; top: 44px; background: #fff; border: 1px solid ${C.border}; border-radius: 10px; box-shadow: 0 8px 24px rgba(3,25,47,0.12); z-index: 20; min-width: 190px; padding: 6px; }
      .dropdown-item { display: flex; align-items: center; gap: 8px; width: 100%; text-align: left; padding: 8px 10px; border-radius: 7px; border: none; background: none; font-size: 13px; cursor: pointer; color: ${C.text}; }
      .dropdown-item:hover { background: #F4F6FA; }
      .dropdown-item.danger { color: ${C.danger}; }

      .backdrop { display: none; }
      .dash-grid { grid-template-columns: 1.3fr 1fr; }
      .two-col { grid-template-columns: 1fr 1fr; }

      @media (max-width: 1024px) {
        .sidebar { position: fixed; top: 0; left: 0; height: 100vh; width: 240px; transform: translateX(-100%); transition: transform .25s ease; z-index: 50; }
        .sidebar.collapsed { width: 240px; }
        .sidebar.collapsed .nav-label, .sidebar.collapsed .brand-text { display: block; }
        .sidebar.mobileOpen { transform: translateX(0); }
        .sidebar-footer { display: none; }
        .hamburger-btn { display: inline-flex; }
        .backdrop { display: block; position: fixed; inset: 0; background: rgba(3,25,47,0.45); z-index: 40; }
        .dash-grid { grid-template-columns: 1fr; }
      }
      @media (max-width: 640px) {
        .content-scroll { padding: 16px; }
        .two-col { grid-template-columns: 1fr; }
        .user-chip-text { display: none; }
      }
    `}</style>
  );
}
