import { useState, useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, Cell, FunnelChart, Funnel, LabelList, LineChart, Line,
} from "recharts";

// --- Data ---
const FUNNEL = [
  { stage: "Invited", count: 981, fill: "#6366f1" },
  { stage: "Registered", count: 782, fill: "#818cf8" },
  { stage: "Profile Done", count: 641, fill: "#a78bfa" },
  { stage: "Activated", count: 548, fill: "#c4b5fd" },
  { stage: "First Use", count: 423, fill: "#ddd6fe" },
];

const EMPLOYERS = [
  { id: "EMP001", name: "Company A", tier: "Standard", industry: "Technology", members: 40, activated: 32, activeUsers: 25, disenrolled: 2, csat: 4.3, pmpm: 142.50, healthScore: 82, risk: "low", acv: 100000 },
  { id: "EMP002", name: "Company B", tier: "Premium", industry: "Financial Services", members: 38, activated: 28, activeUsers: 22, disenrolled: 4, csat: 3.8, pmpm: 285.40, healthScore: 68, risk: "medium", acv: 500000 },
  { id: "EMP003", name: "Company C", tier: "Standard", industry: "Healthcare", members: 35, activated: 30, activeUsers: 24, disenrolled: 1, csat: 4.5, pmpm: 118.20, healthScore: 88, risk: "low", acv: 200000 },
  { id: "EMP004", name: "Company D", tier: "Essential", industry: "Retail", members: 20, activated: 8, activeUsers: 4, disenrolled: 6, csat: 2.8, pmpm: 65.30, healthScore: 35, risk: "high", acv: 16000 },
  { id: "EMP005", name: "Company E", tier: "Premium", industry: "Technology", members: 40, activated: 35, activeUsers: 30, disenrolled: 1, csat: 4.7, pmpm: 320.10, healthScore: 92, risk: "low", acv: 400000 },
  { id: "EMP006", name: "Company F", tier: "Standard", industry: "Education", members: 25, activated: 18, activeUsers: 12, disenrolled: 3, csat: 3.5, pmpm: 95.80, healthScore: 58, risk: "medium", acv: 50000 },
  { id: "EMP007", name: "Company G", tier: "Premium", industry: "Manufacturing", members: 30, activated: 26, activeUsers: 20, disenrolled: 2, csat: 4.1, pmpm: 255.60, healthScore: 78, risk: "low", acv: 300000 },
  { id: "EMP008", name: "Company H", tier: "Essential", industry: "Media", members: 15, activated: 5, activeUsers: 2, disenrolled: 5, csat: 2.5, pmpm: 48.90, healthScore: 22, risk: "high", acv: 12000 },
  { id: "EMP009", name: "Company I", tier: "Standard", industry: "Professional Services", members: 28, activated: 22, activeUsers: 18, disenrolled: 2, csat: 4.0, pmpm: 135.70, healthScore: 75, risk: "low", acv: 140000 },
  { id: "EMP010", name: "Company J", tier: "Premium", industry: "Healthcare", members: 40, activated: 36, activeUsers: 28, disenrolled: 1, csat: 4.6, pmpm: 298.30, healthScore: 90, risk: "low", acv: 480000 },
];

const BENEFIT_ADOPTION = [
  { name: "Fertility Consult", category: "fertility", adoption: 42, satisfaction: 4.3, costPerEvent: 250 },
  { name: "Hormone Testing", category: "fertility", adoption: 35, satisfaction: 4.1, costPerEvent: 350 },
  { name: "Prenatal Care", category: "pregnancy", adoption: 28, satisfaction: 4.6, costPerEvent: 1500 },
  { name: "Mental Health", category: "wellness", adoption: 38, satisfaction: 4.4, costPerEvent: 200 },
  { name: "Fertility Ed", category: "education", adoption: 55, satisfaction: 4.0, costPerEvent: 0 },
  { name: "Postpartum", category: "pregnancy", adoption: 22, satisfaction: 4.5, costPerEvent: 800 },
  { name: "IVF Coverage", category: "fertility", adoption: 8, satisfaction: 4.8, costPerEvent: 15000 },
  { name: "Male Factor", category: "fertility", adoption: 12, satisfaction: 3.9, costPerEvent: 500 },
  { name: "Adoption Support", category: "family_building", adoption: 6, satisfaction: 4.2, costPerEvent: 5000 },
  { name: "Menopause", category: "menopause", adoption: 15, satisfaction: 4.0, costPerEvent: 600 },
  { name: "Egg Freezing", category: "fertility", adoption: 5, satisfaction: 4.7, costPerEvent: 8000 },
  { name: "Gest. Carrier", category: "family_building", adoption: 2, satisfaction: 4.4, costPerEvent: 12000 },
];

const MONTHLY_KPIS = [
  { month: "Jul 24", enrolled: 720, activated: 510, activeUsers: 380, cost: 185000, pmpm: 178, csat: 4.1, newEnroll: 45 },
  { month: "Aug 24", enrolled: 755, activated: 535, activeUsers: 395, cost: 198000, pmpm: 182, csat: 4.1, newEnroll: 48 },
  { month: "Sep 24", enrolled: 790, activated: 560, activeUsers: 410, cost: 210000, pmpm: 185, csat: 4.2, newEnroll: 42 },
  { month: "Oct 24", enrolled: 830, activated: 590, activeUsers: 430, cost: 225000, pmpm: 188, csat: 4.2, newEnroll: 50 },
  { month: "Nov 24", enrolled: 860, activated: 615, activeUsers: 445, cost: 232000, pmpm: 186, csat: 4.3, newEnroll: 38 },
  { month: "Dec 24", enrolled: 890, activated: 640, activeUsers: 460, cost: 245000, pmpm: 190, csat: 4.3, newEnroll: 35 },
  { month: "Jan 25", enrolled: 920, activated: 665, activeUsers: 480, cost: 258000, pmpm: 192, csat: 4.3, newEnroll: 40 },
  { month: "Feb 25", enrolled: 950, activated: 690, activeUsers: 498, cost: 268000, pmpm: 195, csat: 4.4, newEnroll: 38 },
  { month: "Mar 25", enrolled: 981, activated: 715, activeUsers: 512, cost: 280000, pmpm: 198, csat: 4.4, newEnroll: 42 },
];

const CATEGORY_COLORS = {
  fertility: "#8b5cf6",
  pregnancy: "#ec4899",
  family_building: "#f59e0b",
  wellness: "#10b981",
  education: "#3b82f6",
  menopause: "#f97316",
};

const RISK_COLORS = { low: "#10b981", medium: "#f59e0b", high: "#ef4444" };
const TIER_COLORS = { Essential: "#94a3b8", Standard: "#3b82f6", Premium: "#8b5cf6" };

// --- Components ---
function KpiCard({ label, value, sub, trend, color, small }) {
  return (
    <div style={{
      background: "rgba(255,255,255,0.03)",
      border: "1px solid rgba(148,163,184,0.1)",
      borderRadius: 10,
      padding: small ? "14px 18px" : "20px 24px",
    }}>
      <div style={{ fontSize: 10, fontWeight: 600, color: "#94a3b8", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: small ? 22 : 28, fontWeight: 700, color: color || "#f1f5f9", fontFamily: "'IBM Plex Mono', monospace", lineHeight: 1.1 }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: "#64748b", marginTop: 5 }}>{sub}</div>}
      {trend !== undefined && (
        <div style={{ fontSize: 11, color: trend >= 0 ? "#10b981" : "#ef4444", marginTop: 3, fontWeight: 600 }}>
          {trend >= 0 ? "+" : ""}{trend}% MoM
        </div>
      )}
    </div>
  );
}

function EnrollmentFunnel({ data }) {
  const maxCount = data[0].count;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {data.map((step, i) => {
        const widthPct = (step.count / maxCount) * 100;
        const convRate = i > 0 ? ((step.count / data[i - 1].count) * 100).toFixed(0) : "100";
        return (
          <div key={step.stage} style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 100, fontSize: 11, color: "#94a3b8", fontWeight: 500, textAlign: "right" }}>{step.stage}</div>
            <div style={{ flex: 1, position: "relative", height: 32 }}>
              <div style={{
                width: `${widthPct}%`,
                height: "100%",
                background: `linear-gradient(90deg, ${step.fill}cc, ${step.fill}88)`,
                borderRadius: 6,
                display: "flex",
                alignItems: "center",
                paddingLeft: 12,
                transition: "width 0.6s ease",
              }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: "#fff", fontFamily: "'IBM Plex Mono', monospace" }}>
                  {step.count.toLocaleString()}
                </span>
              </div>
            </div>
            <div style={{ width: 50, fontSize: 11, color: i > 0 ? "#94a3b8" : "transparent", fontFamily: "'IBM Plex Mono', monospace" }}>
              {i > 0 ? `${convRate}%` : ""}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function EmployerHealthTable({ employers, view }) {
  const sorted = [...employers].sort((a, b) => {
    if (view === "cs") return a.healthScore - b.healthScore;
    if (view === "finance") return b.pmpm - a.pmpm;
    return b.adoption - a.adoption;
  });

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
        <thead>
          <tr style={{ borderBottom: "1px solid rgba(148,163,184,0.1)" }}>
            {["Employer", "Tier", "Members", view === "finance" ? "PMPM" : "Health", view === "finance" ? "ACV" : "CSAT", view === "cs" ? "Risk" : "Activated", view === "cs" ? "Disenrolled" : "Active"].map(h => (
              <th key={h} style={{ padding: "8px 10px", textAlign: "left", color: "#64748b", fontWeight: 500, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.06em" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map(e => (
            <tr key={e.id} style={{ borderBottom: "1px solid rgba(148,163,184,0.05)" }}>
              <td style={{ padding: "10px", color: "#e2e8f0", fontWeight: 500 }}>
                <span style={{ color: "#475569", fontFamily: "'IBM Plex Mono', monospace", fontSize: 9, marginRight: 6 }}>{e.id}</span>
                {e.name}
              </td>
              <td><span style={{ padding: "2px 8px", borderRadius: 4, fontSize: 10, fontWeight: 600, background: `${TIER_COLORS[e.tier]}22`, color: TIER_COLORS[e.tier] }}>{e.tier}</span></td>
              <td style={{ fontFamily: "'IBM Plex Mono', monospace", color: "#cbd5e1" }}>{e.members}</td>
              {view === "finance" ? (
                <>
                  <td style={{ fontFamily: "'IBM Plex Mono', monospace", color: "#cbd5e1" }}>${e.pmpm.toFixed(0)}</td>
                  <td style={{ fontFamily: "'IBM Plex Mono', monospace", color: "#cbd5e1" }}>${(e.acv / 1000).toFixed(0)}k</td>
                </>
              ) : (
                <>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <div style={{ width: 40, height: 5, background: "#1e293b", borderRadius: 3, overflow: "hidden" }}>
                        <div style={{ width: `${e.healthScore}%`, height: "100%", background: e.healthScore > 70 ? "#10b981" : e.healthScore > 40 ? "#f59e0b" : "#ef4444", borderRadius: 3 }} />
                      </div>
                      <span style={{ color: "#94a3b8", fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }}>{e.healthScore}</span>
                    </div>
                  </td>
                  <td style={{ fontFamily: "'IBM Plex Mono', monospace", color: "#cbd5e1" }}>{e.csat.toFixed(1)}</td>
                </>
              )}
              {view === "cs" ? (
                <>
                  <td><span style={{ padding: "2px 8px", borderRadius: 4, fontSize: 10, fontWeight: 600, background: `${RISK_COLORS[e.risk]}22`, color: RISK_COLORS[e.risk] }}>{e.risk.toUpperCase()}</span></td>
                  <td style={{ fontFamily: "'IBM Plex Mono', monospace", color: e.disenrolled > 3 ? "#ef4444" : "#94a3b8" }}>{e.disenrolled}</td>
                </>
              ) : (
                <>
                  <td style={{ fontFamily: "'IBM Plex Mono', monospace", color: "#cbd5e1" }}>{e.activated}</td>
                  <td style={{ fontFamily: "'IBM Plex Mono', monospace", color: "#cbd5e1" }}>{e.activeUsers}</td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BenefitAdoptionChart({ data }) {
  const sorted = [...data].sort((a, b) => b.adoption - a.adoption);
  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={sorted} layout="vertical" margin={{ left: 10 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.06)" />
        <XAxis type="number" tick={{ fill: "#64748b", fontSize: 10 }} domain={[0, 60]} tickFormatter={v => `${v}%`} />
        <YAxis type="category" dataKey="name" tick={{ fill: "#94a3b8", fontSize: 10 }} width={110} />
        <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8, fontSize: 11 }} formatter={v => [`${v}%`, "Adoption"]} />
        <Bar dataKey="adoption" radius={[0, 4, 4, 0]}>
          {sorted.map((entry, i) => (
            <Cell key={i} fill={CATEGORY_COLORS[entry.category] || "#6366f1"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// --- Main ---
export default function Dashboard() {
  const [activeView, setActiveView] = useState("overview");

  const kpis = useMemo(() => {
    const l = MONTHLY_KPIS[MONTHLY_KPIS.length - 1];
    const p = MONTHLY_KPIS[MONTHLY_KPIS.length - 2];
    return {
      enrolled: l.enrolled,
      activated: l.activated,
      activationRate: Math.round((l.activated / l.enrolled) * 100),
      pmpm: `$${l.pmpm}`,
      csat: l.csat.toFixed(1),
      portfolioCost: `$${(l.cost / 1000).toFixed(0)}k`,
      enrollTrend: Math.round(((l.enrolled - p.enrolled) / p.enrolled) * 100),
      costTrend: Math.round(((l.cost - p.cost) / p.cost) * 100),
    };
  }, []);

  const views = [
    { key: "overview", label: "Overview" },
    { key: "finance", label: "Finance" },
    { key: "product", label: "Product" },
    { key: "cs", label: "Customer Success" },
  ];

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(160deg, #0c0f1a 0%, #111729 50%, #0f1525 100%)",
      color: "#e2e8f0",
      fontFamily: "'Outfit', -apple-system, sans-serif",
      padding: "32px 40px",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#8b5cf6", boxShadow: "0 0 10px rgba(139,92,246,0.5)" }} />
          <span style={{ fontSize: 10, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.14em", fontWeight: 600 }}>Benefits Platform</span>
        </div>
        <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0, letterSpacing: "-0.02em" }}>
          Benefits Utilization Analytics
        </h1>
        <p style={{ color: "#475569", fontSize: 12, margin: "5px 0 0" }}>
          25 employers, 981 members, 12 benefit categories
        </p>
      </div>

      {/* View Tabs */}
      <div style={{ display: "flex", gap: 2, marginBottom: 24, background: "rgba(15,23,42,0.4)", borderRadius: 8, padding: 3, width: "fit-content" }}>
        {views.map(v => (
          <button key={v.key} onClick={() => setActiveView(v.key)} style={{
            padding: "7px 18px", borderRadius: 6, border: "none",
            background: activeView === v.key ? "rgba(139,92,246,0.15)" : "transparent",
            color: activeView === v.key ? "#a78bfa" : "#64748b",
            fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
          }}>{v.label}</button>
        ))}
      </div>

      {activeView === "overview" && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14, marginBottom: 28 }}>
            <KpiCard label="Enrolled Members" value={kpis.enrolled.toLocaleString()} trend={kpis.enrollTrend} />
            <KpiCard label="Activation Rate" value={`${kpis.activationRate}%`} color="#10b981" sub={`${kpis.activated} activated`} />
            <KpiCard label="Avg PMPM" value={kpis.pmpm} color="#f59e0b" />
            <KpiCard label="Portfolio Cost" value={kpis.portfolioCost} trend={kpis.costTrend} color="#ef4444" />
            <KpiCard label="Avg CSAT" value={kpis.csat} color="#8b5cf6" />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 28 }}>
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(148,163,184,0.08)", borderRadius: 10, padding: 24 }}>
              <h3 style={{ fontSize: 13, fontWeight: 600, color: "#94a3b8", margin: "0 0 18px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Enrollment Funnel</h3>
              <EnrollmentFunnel data={FUNNEL} />
            </div>
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(148,163,184,0.08)", borderRadius: 10, padding: 24 }}>
              <h3 style={{ fontSize: 13, fontWeight: 600, color: "#94a3b8", margin: "0 0 18px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Growth Trend</h3>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={MONTHLY_KPIS}>
                  <defs>
                    <linearGradient id="enrollGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.06)" />
                  <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 10 }} />
                  <YAxis tick={{ fill: "#64748b", fontSize: 10 }} />
                  <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8, fontSize: 11 }} />
                  <Area type="monotone" dataKey="enrolled" stroke="#8b5cf6" strokeWidth={2} fill="url(#enrollGrad)" name="Enrolled" />
                  <Area type="monotone" dataKey="activated" stroke="#10b981" strokeWidth={2} fill="transparent" name="Activated" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      {activeView === "finance" && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 28 }}>
            <KpiCard label="Portfolio PMPM" value={kpis.pmpm} color="#f59e0b" small />
            <KpiCard label="Monthly Cost" value={kpis.portfolioCost} trend={kpis.costTrend} small />
            <KpiCard label="Avg Contract Margin" value="18%" color="#10b981" small />
            <KpiCard label="At-Risk ACV" value="$28k" color="#ef4444" sub="2 employers" small />
          </div>
          <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(148,163,184,0.08)", borderRadius: 10, padding: 24, marginBottom: 24 }}>
            <h3 style={{ fontSize: 13, fontWeight: 600, color: "#94a3b8", margin: "0 0 16px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Employer Cost Analysis</h3>
            <EmployerHealthTable employers={EMPLOYERS} view="finance" />
          </div>
          <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(148,163,184,0.08)", borderRadius: 10, padding: 24 }}>
            <h3 style={{ fontSize: 13, fontWeight: 600, color: "#94a3b8", margin: "0 0 16px", textTransform: "uppercase", letterSpacing: "0.06em" }}>PMPM Trend</h3>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={MONTHLY_KPIS}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.06)" />
                <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 10 }} />
                <YAxis tick={{ fill: "#64748b", fontSize: 10 }} domain={[150, 220]} tickFormatter={v => `$${v}`} />
                <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8, fontSize: 11 }} formatter={v => [`$${v}`, "PMPM"]} />
                <Line type="monotone" dataKey="pmpm" stroke="#f59e0b" strokeWidth={2} dot={{ fill: "#f59e0b", r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      )}

      {activeView === "product" && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(148,163,184,0.08)", borderRadius: 10, padding: 24 }}>
              <h3 style={{ fontSize: 13, fontWeight: 600, color: "#94a3b8", margin: "0 0 16px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Benefit Adoption Rate</h3>
              <BenefitAdoptionChart data={BENEFIT_ADOPTION} />
            </div>
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(148,163,184,0.08)", borderRadius: 10, padding: 24 }}>
              <h3 style={{ fontSize: 13, fontWeight: 600, color: "#94a3b8", margin: "0 0 16px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Category Breakdown</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 12 }}>
                {Object.entries(CATEGORY_COLORS).map(([cat, color]) => {
                  const benefits = BENEFIT_ADOPTION.filter(b => b.category === cat);
                  const avgAdoption = benefits.length > 0 ? Math.round(benefits.reduce((s, b) => s + b.adoption, 0) / benefits.length) : 0;
                  return (
                    <div key={cat} style={{ background: `${color}11`, border: `1px solid ${color}22`, borderRadius: 8, padding: "12px 14px" }}>
                      <div style={{ fontSize: 10, color: color, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>{cat.replace("_", " ")}</div>
                      <div style={{ fontSize: 20, fontWeight: 700, color: "#e2e8f0", fontFamily: "'IBM Plex Mono', monospace" }}>{avgAdoption}%</div>
                      <div style={{ fontSize: 10, color: "#64748b" }}>{benefits.length} benefits</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}

      {activeView === "cs" && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 28 }}>
            <KpiCard label="Avg Health Score" value="67" color="#f59e0b" small />
            <KpiCard label="High Risk" value="2" color="#ef4444" sub="employers" small />
            <KpiCard label="Avg CSAT" value={kpis.csat} color="#8b5cf6" small />
            <KpiCard label="Disenrollment Rate" value="3.2%" color="#94a3b8" small />
          </div>
          <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(148,163,184,0.08)", borderRadius: 10, padding: 24 }}>
            <h3 style={{ fontSize: 13, fontWeight: 600, color: "#94a3b8", margin: "0 0 16px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Employer Health Scorecard</h3>
            <EmployerHealthTable employers={EMPLOYERS} view="cs" />
          </div>
        </>
      )}

      {/* Footer */}
      <div style={{ marginTop: 36, paddingTop: 18, borderTop: "1px solid rgba(148,163,184,0.06)", display: "flex", justifyContent: "space-between" }}>
        <span style={{ fontSize: 10, color: "#475569" }}>Hidalgo Systems Labs</span>
        <span style={{ fontSize: 10, color: "#475569" }}>25 employers, 981 members, 2,620 utilization events / dbt + React + Recharts</span>
      </div>
    </div>
  );
}
