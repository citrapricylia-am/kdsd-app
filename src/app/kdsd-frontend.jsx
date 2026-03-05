/**
 * KDSD FRONTEND SYSTEM — INTERACTIVE PROTOTYPE
 * Architecture: Modular + Config-driven UI
 * Stack: React, Tailwind (simulated), Recharts, Zustand-pattern
 * 
 * ─────────────────────────────────────────────────────────────
 * FOLDER STRUCTURE (Production):
 *
 * /src
 *   /app                        ← Next.js App Router
 *     layout.jsx
 *     /dashboard/page.jsx
 *     /self-assessment/page.jsx
 *     /report/page.jsx
 *     /collaboration/page.jsx
 *     /admin/indikator/page.jsx
 *     /login/page.jsx
 *
 *   /components
 *     /layout
 *       AppShell.jsx            ← Sidebar + Topbar + Content
 *       Sidebar.jsx
 *       Topbar.jsx
 *     /ui
 *       Button.jsx
 *       Badge.jsx
 *       Card.jsx
 *       Modal.jsx
 *       Tooltip.jsx
 *       Alert.jsx
 *     /dashboard
 *       ScoreSummaryCard.jsx
 *       DomainScoreChart.jsx
 *       IndicatorHeatmap.jsx
 *       TrendLineChart.jsx
 *     /assessment
 *       DynamicForm.jsx         ← Metadata-driven form engine
 *       IndicatorField.jsx      ← Renders field by tipe_input
 *       StepTracker.jsx
 *       DomainSelector.jsx
 *     /report
 *       ScoreBreakdownTable.jsx
 *       NarrativeSummary.jsx
 *     /collaboration
 *       CommentThread.jsx
 *       EvidenceUploader.jsx
 *
 *   /config
 *     indicatorSchema.json      ← Form metadata config
 *     rolePermissions.js        ← RBAC rules
 *     domainConfig.js           ← Domain + weight config
 *
 *   /store
 *     authStore.js              ← Zustand: user, role, token
 *     assessmentStore.js        ← Zustand: draft, active year
 *     uiStore.js                ← Zustand: sidebar, modals
 *
 *   /hooks
 *     useRBAC.js                ← Role-based visibility hook
 *     useAssessment.js          ← Form state + submit logic
 *     useScores.js              ← Score computation hook
 *
 *   /services
 *     api.js                    ← Axios instance + interceptors
 *     assessmentService.js
 *     reportService.js
 *     authService.js
 *
 *   /utils
 *     scoreCalculator.js        ← Score + color logic
 *     validators.js             ← Field validation rules
 *     formatters.js             ← Date, number formatters
 * ─────────────────────────────────────────────────────────────
 */

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend, Cell
} from "recharts";

// ─── DESIGN TOKENS ───────────────────────────────────────────
const TOKEN = {
  teal:    "#197278",
  tealDk:  "#0f4f54",
  tealLt:  "#e8f4f5",
  blue:    "#1F3A93",
  blueLt:  "#e8ecf8",
  orange:  "#F39C12",
  orangeLt:"#fef3dc",
  green:   "#27AE60",
  greenLt: "#e8f8ef",
  yellow:  "#F1C40F",
  red:     "#E74C3C",
  redLt:   "#fdecea",
  gray50:  "#f8fafc",
  gray100: "#f1f5f9",
  gray200: "#e2e8f0",
  gray400: "#94a3b8",
  gray600: "#475569",
  gray800: "#1e293b",
  white:   "#ffffff",
};

// ─── INDICATOR SCHEMA (metadata-driven config) ────────────────
const INDICATOR_SCHEMA = {
  "IK-1": {
    domain: "Ekonomi & Investasi",
    domain_id: "D1",
    indikators: [
      { id: "IK-1.1", label: "Nilai Investasi PMA/PMDN (Rp Triliun)", tipe_input: "number", mandatory: true, bobot: 20, satuan: "Rp T", kategori_prinsip: "Daya Saing Ekonomi" },
      { id: "IK-1.2", label: "Pertumbuhan PDRB (%)", tipe_input: "number", mandatory: true, bobot: 15, satuan: "%", kategori_prinsip: "Daya Saing Ekonomi" },
      { id: "IK-1.3", label: "Ketersediaan Kawasan Industri", tipe_input: "radio", mandatory: true, bobot: 10, options: ["Ada & Beroperasi", "Ada & Belum Beroperasi", "Tidak Ada"], kategori_prinsip: "Infrastruktur" },
      { id: "IK-1.4", label: "Uraian Kebijakan Investasi Daerah", tipe_input: "textarea", mandatory: false, bobot: 5, kategori_prinsip: "Regulasi" },
      { id: "IK-1.5", label: "Sektor Prioritas Investasi", tipe_input: "checkbox", mandatory: false, bobot: 10, options: ["Manufaktur", "Pariwisata", "Pertanian", "Teknologi", "Energi Terbarukan"], kategori_prinsip: "Regulasi" },
    ]
  },
  "IK-2": {
    domain: "SDM & Ketenagakerjaan",
    domain_id: "D2",
    indikators: [
      { id: "IK-2.1", label: "Tingkat Pengangguran Terbuka (%)", tipe_input: "number", mandatory: true, bobot: 20, satuan: "%", kategori_prinsip: "Ketenagakerjaan" },
      { id: "IK-2.2", label: "Indeks Pembangunan Manusia (IPM)", tipe_input: "number", mandatory: true, bobot: 25, satuan: "poin", kategori_prinsip: "SDM" },
      { id: "IK-2.3", label: "Program Peningkatan Kapasitas SDM", tipe_input: "select", mandatory: false, bobot: 10, options: ["Belum Ada", "Dalam Perencanaan", "Berjalan Parsial", "Berjalan Penuh"], kategori_prinsip: "SDM" },
      { id: "IK-2.4", label: "Dokumen Pendukung Ketenagakerjaan", tipe_input: "file", mandatory: false, bobot: 5, kategori_prinsip: "Ketenagakerjaan" },
    ]
  },
  "IK-3": {
    domain: "Infrastruktur & Konektivitas",
    domain_id: "D3",
    indikators: [
      { id: "IK-3.1", label: "Persentase Jalan dalam Kondisi Baik (%)", tipe_input: "number", mandatory: true, bobot: 20, satuan: "%", kategori_prinsip: "Infrastruktur Fisik" },
      { id: "IK-3.2", label: "Akses Internet Broadband (%)", tipe_input: "number", mandatory: true, bobot: 15, satuan: "%", kategori_prinsip: "Konektivitas Digital" },
      { id: "IK-3.3", label: "Status Pembangunan Infrastruktur Strategis", tipe_input: "radio", mandatory: true, bobot: 15, options: ["Selesai", "Dalam Proses", "Belum Dimulai"], kategori_prinsip: "Infrastruktur Fisik" },
    ]
  },
  "IK-4": {
    domain: "Tata Kelola & Inovasi",
    domain_id: "D4",
    indikators: [
      { id: "IK-4.1", label: "Indeks Persepsi Korupsi Lokal", tipe_input: "number", mandatory: true, bobot: 20, satuan: "poin", kategori_prinsip: "Tata Kelola" },
      { id: "IK-4.2", label: "Jumlah Inovasi Layanan Publik", tipe_input: "number", mandatory: true, bobot: 15, satuan: "unit", kategori_prinsip: "Inovasi" },
      { id: "IK-4.3", label: "Keterangan Program Reformasi Birokrasi", tipe_input: "textarea", mandatory: false, bobot: 10, kategori_prinsip: "Tata Kelola" },
    ]
  }
};

// ─── RBAC CONFIG ─────────────────────────────────────────────
const PERMISSIONS = {
  superadmin:        ["dashboard","assessment","report","collaboration","users","settings","admin"],
  admin_kabupaten:   ["dashboard","assessment","report","collaboration"],
  verifikator:       ["dashboard","report","collaboration"],
  viewer:            ["dashboard","report"],
  public:            ["dashboard"],
};

const MENU_ITEMS = [
  { key: "dashboard",     label: "Dashboard",       icon: "◼", roles: ["superadmin","admin_kabupaten","verifikator","viewer","public"] },
  { key: "assessment",    label: "Self Assessment", icon: "✎", roles: ["superadmin","admin_kabupaten"] },
  { key: "report",        label: "Laporan",         icon: "≡", roles: ["superadmin","admin_kabupaten","verifikator","viewer"] },
  { key: "collaboration", label: "Kolaborasi",      icon: "◎", roles: ["superadmin","admin_kabupaten","verifikator"] },
  { key: "users",         label: "Pengguna",        icon: "⊙", roles: ["superadmin"] },
  { key: "admin",         label: "Konfigurasi",     icon: "⚙", roles: ["superadmin"] },
];

// ─── MOCK DATA ────────────────────────────────────────────────
const MOCK_SCORES = {
  total: 73.4,
  year: "2024",
  domains: [
    { domain: "Ekonomi & Investasi",       score: 78, weight: 30, status: "kuning" },
    { domain: "SDM & Ketenagakerjaan",     score: 82, weight: 25, status: "hijau"  },
    { domain: "Infrastruktur & Konektv.",  score: 61, weight: 25, status: "kuning" },
    { domain: "Tata Kelola & Inovasi",     score: 70, weight: 20, status: "kuning" },
  ],
  trend: [
    { year: "2021", score: 58 },
    { year: "2022", score: 63 },
    { year: "2023", score: 68 },
    { year: "2024", score: 73 },
  ],
  radar: [
    { subject: "Ekonomi",      A: 78 },
    { subject: "SDM",          A: 82 },
    { subject: "Infrastruktur",A: 61 },
    { subject: "Tata Kelola",  A: 70 },
  ]
};

// ─── UTILITY FUNCTIONS ────────────────────────────────────────
const getStatusColor = (score) => {
  if (score >= 80) return { bg: TOKEN.greenLt, text: TOKEN.green,  label: "Baik",   dot: "#27AE60" };
  if (score >= 40) return { bg: TOKEN.orangeLt,text: TOKEN.orange, label: "Sedang", dot: "#F39C12" };
  return            { bg: TOKEN.redLt,   text: TOKEN.red,    label: "Perlu Perhatian", dot: "#E74C3C" };
};

const scoreColor = (score) => {
  if (score >= 80) return TOKEN.green;
  if (score >= 40) return TOKEN.orange;
  return TOKEN.red;
};

// ─── BASE UI COMPONENTS ───────────────────────────────────────

const Badge = ({ score, size = "sm" }) => {
  const s = getStatusColor(score);
  const p = size === "sm" ? "2px 8px" : "4px 14px";
  const fs = size === "sm" ? 11 : 13;
  return (
    <span style={{ background: s.bg, color: s.text, borderRadius: 20, padding: p, fontSize: fs, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 5 }}>
      <span style={{ width: 7, height: 7, borderRadius: "50%", background: s.dot, display: "inline-block" }} />
      {s.label}
    </span>
  );
};

const ScoreRing = ({ score, size = 80 }) => {
  const r = (size / 2) - 8;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = scoreColor(score);
  return (
    <svg width={size} height={size}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={TOKEN.gray200} strokeWidth={7} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={7}
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round" transform={`rotate(-90 ${size/2} ${size/2})`}
        style={{ transition: "stroke-dashoffset 1s ease" }} />
      <text x={size/2} y={size/2+1} textAnchor="middle" dominantBaseline="middle"
        style={{ fontSize: size < 70 ? 13 : 18, fontWeight: 800, fill: color, fontFamily: "monospace" }}>
        {score}
      </text>
    </svg>
  );
};

const Card = ({ children, style = {}, hover = false }) => (
  <div style={{
    background: TOKEN.white, borderRadius: 14, border: `1px solid ${TOKEN.gray200}`,
    boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
    transition: hover ? "box-shadow 0.2s, transform 0.2s" : "none",
    ...style
  }}
    onMouseEnter={hover ? e => { e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.1)"; e.currentTarget.style.transform = "translateY(-2px)"; } : undefined}
    onMouseLeave={hover ? e => { e.currentTarget.style.boxShadow = "0 1px 4px rgba(0,0,0,0.06)"; e.currentTarget.style.transform = "translateY(0)"; } : undefined}
  >
    {children}
  </div>
);

const Button = ({ children, variant = "primary", onClick, style = {}, disabled = false, size = "md" }) => {
  const pad = size === "sm" ? "6px 14px" : "10px 22px";
  const fs = size === "sm" ? 12 : 14;
  const variants = {
    primary:  { background: TOKEN.teal,   color: TOKEN.white,  border: "none" },
    secondary:{ background: TOKEN.blue,   color: TOKEN.white,  border: "none" },
    ghost:    { background: "transparent",color: TOKEN.teal,   border: `1.5px solid ${TOKEN.teal}` },
    danger:   { background: TOKEN.red,    color: TOKEN.white,  border: "none" },
    orange:   { background: TOKEN.orange, color: TOKEN.white,  border: "none" },
  };
  return (
    <button onClick={onClick} disabled={disabled} style={{
      ...variants[variant], padding: pad, borderRadius: 8,
      fontWeight: 600, fontSize: fs, cursor: disabled ? "not-allowed" : "pointer",
      opacity: disabled ? 0.5 : 1, fontFamily: "inherit", transition: "opacity 0.15s, transform 0.1s",
      ...style
    }}>
      {children}
    </button>
  );
};

// ─── DYNAMIC FIELD RENDERER ───────────────────────────────────
// This is the core of the metadata-driven form engine
// Each tipe_input maps to a specialized renderer

const IndicatorField = ({ field, value, onChange, error }) => {
  const base = {
    width: "100%", padding: "10px 14px", borderRadius: 8, fontSize: 14,
    border: `1.5px solid ${error ? TOKEN.red : TOKEN.gray200}`,
    outline: "none", fontFamily: "inherit", color: TOKEN.gray800,
    background: TOKEN.white, boxSizing: "border-box",
    transition: "border-color 0.2s",
  };

  const renderInput = () => {
    switch (field.tipe_input) {
      case "number":
        return (
          <div style={{ position: "relative" }}>
            <input type="number" placeholder={`Masukkan nilai... (${field.satuan || ""})`}
              value={value || ""} onChange={e => onChange(field.id, e.target.value)}
              style={{ ...base, paddingRight: field.satuan ? 60 : 14 }}
              onFocus={e => e.target.style.borderColor = TOKEN.teal}
              onBlur={e => e.target.style.borderColor = error ? TOKEN.red : TOKEN.gray200}
            />
            {field.satuan && (
              <span style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", fontSize: 12, color: TOKEN.gray400, fontWeight: 600 }}>
                {field.satuan}
              </span>
            )}
          </div>
        );

      case "textarea":
        return (
          <textarea rows={4} placeholder="Uraikan penjelasan Anda..."
            value={value || ""} onChange={e => onChange(field.id, e.target.value)}
            style={{ ...base, resize: "vertical" }}
            onFocus={e => e.target.style.borderColor = TOKEN.teal}
            onBlur={e => e.target.style.borderColor = error ? TOKEN.red : TOKEN.gray200}
          />
        );

      case "radio":
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {field.options.map(opt => (
              <label key={opt} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", padding: "8px 12px", borderRadius: 8, border: `1.5px solid ${value === opt ? TOKEN.teal : TOKEN.gray200}`, background: value === opt ? TOKEN.tealLt : TOKEN.white, transition: "all 0.15s" }}>
                <input type="radio" name={field.id} value={opt} checked={value === opt}
                  onChange={() => onChange(field.id, opt)} style={{ accentColor: TOKEN.teal }} />
                <span style={{ fontSize: 14, color: TOKEN.gray800, fontWeight: value === opt ? 600 : 400 }}>{opt}</span>
              </label>
            ))}
          </div>
        );

      case "checkbox":
        const selected = value || [];
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {field.options.map(opt => {
              const checked = selected.includes(opt);
              return (
                <label key={opt} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", padding: "8px 12px", borderRadius: 8, border: `1.5px solid ${checked ? TOKEN.teal : TOKEN.gray200}`, background: checked ? TOKEN.tealLt : TOKEN.white, transition: "all 0.15s" }}>
                  <input type="checkbox" checked={checked}
                    onChange={() => onChange(field.id, checked ? selected.filter(s => s !== opt) : [...selected, opt])}
                    style={{ accentColor: TOKEN.teal }} />
                  <span style={{ fontSize: 14, color: TOKEN.gray800, fontWeight: checked ? 600 : 400 }}>{opt}</span>
                </label>
              );
            })}
          </div>
        );

      case "select":
        return (
          <select value={value || ""} onChange={e => onChange(field.id, e.target.value)}
            style={{ ...base, appearance: "none", backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%2394a3b8' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`, backgroundRepeat: "no-repeat", backgroundPosition: "right 12px center" }}>
            <option value="">-- Pilih opsi --</option>
            {field.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
        );

      case "file":
        return (
          <div style={{ border: `2px dashed ${value ? TOKEN.teal : TOKEN.gray200}`, borderRadius: 10, padding: 24, textAlign: "center", cursor: "pointer", background: value ? TOKEN.tealLt : TOKEN.gray50, transition: "all 0.2s" }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>📄</div>
            <p style={{ fontSize: 13, color: TOKEN.gray600, margin: 0 }}>
              {value ? `✓ ${value}` : "Klik atau drag file ke sini"}
            </p>
            <p style={{ fontSize: 11, color: TOKEN.gray400, margin: "4px 0 0" }}>PDF, DOCX, XLSX maks. 10MB</p>
            <input type="file" style={{ display: "none" }} id={field.id}
              onChange={e => onChange(field.id, e.target.files[0]?.name || "")} />
            <label htmlFor={field.id} style={{ display: "inline-block", marginTop: 12, padding: "6px 16px", background: TOKEN.teal, color: TOKEN.white, borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
              Pilih File
            </label>
          </div>
        );

      default: return null;
    }
  };

  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
        <label style={{ fontSize: 14, fontWeight: 600, color: TOKEN.gray800 }}>
          {field.label}
          {field.mandatory && <span style={{ color: TOKEN.red, marginLeft: 4 }}>*</span>}
        </label>
        <div style={{ display: "flex", gap: 6 }}>
          <span style={{ fontSize: 11, background: TOKEN.blueLt, color: TOKEN.blue, borderRadius: 12, padding: "2px 8px", fontWeight: 600 }}>
            Bobot {field.bobot}%
          </span>
          <span style={{ fontSize: 11, background: TOKEN.gray100, color: TOKEN.gray600, borderRadius: 12, padding: "2px 8px" }}>
            {field.kategori_prinsip}
          </span>
        </div>
      </div>
      {renderInput()}
      {error && <p style={{ fontSize: 12, color: TOKEN.red, margin: "6px 0 0" }}>⚠ {error}</p>}
    </div>
  );
};

// ─── DASHBOARD MODULE ─────────────────────────────────────────

const DashboardPage = () => {
  const [year, setYear] = useState("2024");

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload?.length) {
      return (
        <div style={{ background: TOKEN.white, border: `1px solid ${TOKEN.gray200}`, borderRadius: 8, padding: "10px 14px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}>
          <p style={{ margin: 0, fontWeight: 700, color: TOKEN.gray800, fontSize: 13 }}>{label}</p>
          <p style={{ margin: "4px 0 0", color: TOKEN.teal, fontSize: 14, fontWeight: 700 }}>Skor: {payload[0].value}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: TOKEN.gray800 }}>Dashboard KDSD</h1>
          <p style={{ margin: "4px 0 0", color: TOKEN.gray400, fontSize: 14 }}>Kerangka Daya Saing Daerah — Kabupaten Contoh</p>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <select value={year} onChange={e => setYear(e.target.value)}
            style={{ padding: "8px 14px", borderRadius: 8, border: `1.5px solid ${TOKEN.gray200}`, fontSize: 13, fontWeight: 600, color: TOKEN.gray800, background: TOKEN.white, cursor: "pointer" }}>
            <option>2024</option><option>2023</option><option>2022</option>
          </select>
          <Button variant="primary" size="sm">Export PDF</Button>
        </div>
      </div>

      {/* Score Summary Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: 24 }}>
        <Card style={{ padding: 24, background: `linear-gradient(135deg, ${TOKEN.teal}, ${TOKEN.tealDk})` }} hover>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <p style={{ margin: 0, fontSize: 12, color: "rgba(255,255,255,0.75)", fontWeight: 600, letterSpacing: 1, textTransform: "uppercase" }}>Total Skor KDSD</p>
              <p style={{ margin: "8px 0 0", fontSize: 42, fontWeight: 900, color: TOKEN.white, lineHeight: 1 }}>{MOCK_SCORES.total}</p>
              <p style={{ margin: "6px 0 0", fontSize: 13, color: "rgba(255,255,255,0.8)" }}>dari 100 poin — Tahun {year}</p>
            </div>
            <ScoreRing score={MOCK_SCORES.total} size={72} />
          </div>
        </Card>

        {MOCK_SCORES.domains.map((d, i) => {
          const s = getStatusColor(d.score);
          return (
            <Card key={i} style={{ padding: 20 }} hover>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontSize: 12, color: TOKEN.gray400, fontWeight: 600 }}>{d.domain}</p>
                  <p style={{ margin: "6px 0 4px", fontSize: 28, fontWeight: 800, color: s.text }}>{d.score}</p>
                  <Badge score={d.score} />
                </div>
                <div style={{ textAlign: "right" }}>
                  <span style={{ fontSize: 11, color: TOKEN.gray400 }}>Bobot</span>
                  <p style={{ margin: "2px 0 0", fontSize: 16, fontWeight: 700, color: TOKEN.gray600 }}>{d.weight}%</p>
                </div>
              </div>
              <div style={{ marginTop: 12, background: TOKEN.gray100, borderRadius: 6, height: 6, overflow: "hidden" }}>
                <div style={{ width: `${d.score}%`, height: "100%", background: s.dot, borderRadius: 6, transition: "width 1s ease" }} />
              </div>
            </Card>
          );
        })}
      </div>

      {/* Charts Row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
        <Card style={{ padding: 24 }}>
          <h3 style={{ margin: "0 0 20px", fontSize: 15, fontWeight: 700, color: TOKEN.gray800 }}>Skor per Domain</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={MOCK_SCORES.domains} barSize={32}>
              <CartesianGrid strokeDasharray="3 3" stroke={TOKEN.gray200} vertical={false} />
              <XAxis dataKey="domain" tick={{ fontSize: 10, fill: TOKEN.gray400 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: TOKEN.gray400 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                {MOCK_SCORES.domains.map((d, i) => (
                  <Cell key={i} fill={scoreColor(d.score)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card style={{ padding: 24 }}>
          <h3 style={{ margin: "0 0 20px", fontSize: 15, fontWeight: 700, color: TOKEN.gray800 }}>Tren Skor 4 Tahun</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={MOCK_SCORES.trend}>
              <CartesianGrid strokeDasharray="3 3" stroke={TOKEN.gray200} vertical={false} />
              <XAxis dataKey="year" tick={{ fontSize: 11, fill: TOKEN.gray400 }} axisLine={false} tickLine={false} />
              <YAxis domain={[40, 100]} tick={{ fontSize: 11, fill: TOKEN.gray400 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="score" stroke={TOKEN.teal} strokeWidth={3} dot={{ fill: TOKEN.teal, r: 5 }} activeDot={{ r: 7, fill: TOKEN.orange }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Radar + Heatmap */}
      <div style={{ display: "grid", gridTemplateColumns: "380px 1fr", gap: 20 }}>
        <Card style={{ padding: 24 }}>
          <h3 style={{ margin: "0 0 20px", fontSize: 15, fontWeight: 700, color: TOKEN.gray800 }}>Profil Daya Saing (Radar)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={MOCK_SCORES.radar}>
              <PolarGrid stroke={TOKEN.gray200} />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: TOKEN.gray600 }} />
              <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
              <Radar dataKey="A" stroke={TOKEN.teal} fill={TOKEN.teal} fillOpacity={0.2} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </Card>

        <Card style={{ padding: 24 }}>
          <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700, color: TOKEN.gray800 }}>Status Indikator — Heatmap</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8 }}>
            {Array.from({ length: 15 }, (_, i) => {
              const score = [85, 72, 91, 45, 38, 78, 88, 55, 67, 92, 43, 76, 81, 58, 70][i];
              const s = getStatusColor(score);
              return (
                <div key={i} title={`Indikator ${i + 1}: ${score} poin`}
                  style={{ background: s.dot, borderRadius: 8, height: 44, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "transform 0.15s", opacity: 0.85 }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.1)"; e.currentTarget.style.opacity = "1"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.opacity = "0.85"; }}>
                  <span style={{ fontSize: 12, fontWeight: 800, color: TOKEN.white }}>{score}</span>
                </div>
              );
            })}
          </div>
          <div style={{ display: "flex", gap: 16, marginTop: 16 }}>
            {[{ color: TOKEN.green, label: "Baik (≥80)" }, { color: TOKEN.orange, label: "Sedang (40-79)" }, { color: TOKEN.red, label: "Kritis (<40)" }].map(s => (
              <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 12, height: 12, borderRadius: 3, background: s.color }} />
                <span style={{ fontSize: 11, color: TOKEN.gray600 }}>{s.label}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

// ─── SELF-ASSESSMENT MODULE ───────────────────────────────────

const AssessmentPage = () => {
  const [activeDomain, setActiveDomain] = useState("IK-1");
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  const domains = Object.keys(INDICATOR_SCHEMA);
  const currentDomain = INDICATOR_SCHEMA[activeDomain];

  const handleChange = useCallback((fieldId, val) => {
    setFormData(p => ({ ...p, [fieldId]: val }));
    setErrors(p => ({ ...p, [fieldId]: null }));
  }, []);

  const validate = () => {
    const errs = {};
    currentDomain.indikators.forEach(f => {
      if (f.mandatory && !formData[f.id]) {
        errs[f.id] = `${f.label} wajib diisi`;
      }
    });
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSaveDraft = () => {
    setSaving(true);
    setTimeout(() => setSaving(false), 1200);
  };

  const handleSubmit = () => {
    if (validate()) setSubmitted(true);
  };

  const filledCount = currentDomain.indikators.filter(f => formData[f.id] !== undefined && formData[f.id] !== "").length;
  const progress = Math.round((filledCount / currentDomain.indikators.length) * 100);

  if (submitted) return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 400 }}>
      <div style={{ fontSize: 64, marginBottom: 16 }}>✅</div>
      <h2 style={{ color: TOKEN.green, fontWeight: 800 }}>Self-Assessment Berhasil Dikirim!</h2>
      <p style={{ color: TOKEN.gray600 }}>Domain: <strong>{currentDomain.domain}</strong> telah diverifikasi.</p>
      <Button variant="ghost" style={{ marginTop: 16 }} onClick={() => { setSubmitted(false); setFormData({}); }}>
        Isi Domain Lain
      </Button>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: TOKEN.gray800 }}>Self-Assessment</h1>
        <p style={{ margin: "4px 0 0", color: TOKEN.gray400, fontSize: 14 }}>Tahun Penilaian: 2024</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 24 }}>
        {/* Domain Sidebar */}
        <div>
          <Card style={{ padding: 16 }}>
            <p style={{ margin: "0 0 12px", fontSize: 12, fontWeight: 700, color: TOKEN.gray400, textTransform: "uppercase", letterSpacing: 1 }}>Domain</p>
            {domains.map(key => {
              const d = INDICATOR_SCHEMA[key];
              const isActive = key === activeDomain;
              const filled = d.indikators.filter(f => formData[f.id] !== undefined && formData[f.id] !== "").length;
              const pct = Math.round((filled / d.indikators.length) * 100);
              return (
                <div key={key} onClick={() => setActiveDomain(key)}
                  style={{ padding: "12px 14px", borderRadius: 10, marginBottom: 6, cursor: "pointer", background: isActive ? TOKEN.tealLt : "transparent", border: `1.5px solid ${isActive ? TOKEN.teal : "transparent"}`, transition: "all 0.15s" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 13, fontWeight: isActive ? 700 : 500, color: isActive ? TOKEN.teal : TOKEN.gray600 }}>{d.domain}</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: pct === 100 ? TOKEN.green : TOKEN.gray400 }}>{pct}%</span>
                  </div>
                  <div style={{ marginTop: 6, background: TOKEN.gray200, borderRadius: 4, height: 4 }}>
                    <div style={{ width: `${pct}%`, height: "100%", background: pct === 100 ? TOKEN.green : TOKEN.teal, borderRadius: 4, transition: "width 0.4s" }} />
                  </div>
                </div>
              );
            })}
          </Card>

          <Card style={{ padding: 16, marginTop: 16 }}>
            <p style={{ margin: "0 0 8px", fontSize: 12, fontWeight: 700, color: TOKEN.gray400, textTransform: "uppercase", letterSpacing: 1 }}>Kemajuan Domain</p>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <ScoreRing score={progress} size={60} />
              <div>
                <p style={{ margin: 0, fontSize: 18, fontWeight: 800, color: TOKEN.gray800 }}>{filledCount}/{currentDomain.indikators.length}</p>
                <p style={{ margin: 0, fontSize: 12, color: TOKEN.gray400 }}>Indikator terisi</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Form Area */}
        <Card style={{ padding: 32 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28, paddingBottom: 20, borderBottom: `1.5px solid ${TOKEN.gray100}` }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: TOKEN.gray800 }}>{currentDomain.domain}</h2>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: TOKEN.gray400 }}>{currentDomain.indikators.length} indikator dalam domain ini</p>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <Button variant="ghost" size="sm" onClick={handleSaveDraft} disabled={saving}>
                {saving ? "Menyimpan..." : "Simpan Draft"}
              </Button>
              <Button variant="primary" size="sm" onClick={handleSubmit}>Submit</Button>
            </div>
          </div>

          {currentDomain.indikators.map(field => (
            <IndicatorField key={field.id} field={field}
              value={formData[field.id]} onChange={handleChange} error={errors[field.id]} />
          ))}
        </Card>
      </div>
    </div>
  );
};

// ─── REPORT MODULE ────────────────────────────────────────────

const ReportPage = () => (
  <div>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: TOKEN.gray800 }}>Laporan KDSD 2024</h1>
        <p style={{ margin: "4px 0 0", color: TOKEN.gray400, fontSize: 14 }}>Ringkasan hasil self-assessment komprehensif</p>
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <Button variant="ghost" size="sm">⬇ Download Excel</Button>
        <Button variant="primary" size="sm">⬇ Download PDF</Button>
      </div>
    </div>

    <Card style={{ padding: 24, marginBottom: 20, borderLeft: `4px solid ${TOKEN.teal}` }}>
      <h3 style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 700, color: TOKEN.gray800 }}>Ringkasan Naratif (Auto-generated)</h3>
      <p style={{ margin: 0, fontSize: 14, color: TOKEN.gray600, lineHeight: 1.7 }}>
        Kabupaten Contoh mencapai skor KDSD <strong>73.4</strong> pada tahun 2024, meningkat 5.4 poin dari tahun sebelumnya (68.0). 
        Domain <strong>SDM & Ketenagakerjaan</strong> menjadi kekuatan utama dengan skor 82 (Baik), sementara 
        domain <strong>Infrastruktur & Konektivitas</strong> masih memerlukan perhatian khusus (61 — Sedang). 
        Tren positif terlihat konsisten selama 4 tahun terakhir.
      </p>
    </Card>

    <Card style={{ padding: 24 }}>
      <h3 style={{ margin: "0 0 20px", fontSize: 15, fontWeight: 700, color: TOKEN.gray800 }}>Rincian Skor per Domain</h3>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ borderBottom: `2px solid ${TOKEN.gray200}` }}>
            {["Domain", "Skor", "Bobot", "Nilai Terbobot", "Status", "Rekomendasi"].map(h => (
              <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontSize: 12, fontWeight: 700, color: TOKEN.gray400, textTransform: "uppercase", letterSpacing: 0.5 }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {MOCK_SCORES.domains.map((d, i) => {
            const s = getStatusColor(d.score);
            return (
              <tr key={i} style={{ borderBottom: `1px solid ${TOKEN.gray100}` }}
                onMouseEnter={e => e.currentTarget.style.background = TOKEN.gray50}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                <td style={{ padding: "14px", fontSize: 14, fontWeight: 600, color: TOKEN.gray800 }}>{d.domain}</td>
                <td style={{ padding: "14px" }}>
                  <span style={{ fontSize: 18, fontWeight: 800, color: s.text }}>{d.score}</span>
                </td>
                <td style={{ padding: "14px", fontSize: 14, color: TOKEN.gray600 }}>{d.weight}%</td>
                <td style={{ padding: "14px", fontSize: 14, fontWeight: 700, color: TOKEN.teal }}>{((d.score * d.weight) / 100).toFixed(1)}</td>
                <td style={{ padding: "14px" }}><Badge score={d.score} /></td>
                <td style={{ padding: "14px", fontSize: 13, color: TOKEN.gray600 }}>
                  {d.score >= 80 ? "Pertahankan & tingkatkan" : d.score >= 40 ? "Perbaiki indikator kritis" : "Intervensi segera diperlukan"}
                </td>
              </tr>
            );
          })}
          <tr style={{ background: TOKEN.tealLt, borderTop: `2px solid ${TOKEN.teal}` }}>
            <td style={{ padding: "14px", fontSize: 14, fontWeight: 800, color: TOKEN.teal }}>TOTAL SKOR KDSD</td>
            <td colSpan={5} style={{ padding: "14px" }}>
              <span style={{ fontSize: 22, fontWeight: 900, color: TOKEN.teal }}>{MOCK_SCORES.total}</span>
              <span style={{ fontSize: 13, color: TOKEN.gray400, marginLeft: 8 }}>/ 100</span>
              <Badge score={MOCK_SCORES.total} size="md" />
            </td>
          </tr>
        </tbody>
      </table>
    </Card>
  </div>
);

// ─── SIDEBAR & APP SHELL ──────────────────────────────────────

const Sidebar = ({ role, activePage, onNavigate, collapsed, onToggle }) => {
  const allowed = PERMISSIONS[role] || [];
  const visible = MENU_ITEMS.filter(m => allowed.includes(m.key));
  const w = collapsed ? 64 : 240;

  return (
    <div style={{ width: w, minHeight: "100vh", background: TOKEN.gray800, transition: "width 0.25s ease", display: "flex", flexDirection: "column", position: "fixed", top: 0, left: 0, zIndex: 100, overflow: "hidden" }}>
      {/* Logo */}
      <div style={{ padding: "20px 16px", borderBottom: `1px solid rgba(255,255,255,0.08)`, display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: TOKEN.teal, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <span style={{ fontSize: 16, fontWeight: 900, color: TOKEN.white }}>K</span>
        </div>
        {!collapsed && (
          <div>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 800, color: TOKEN.white }}>KDSD</p>
            <p style={{ margin: 0, fontSize: 10, color: "rgba(255,255,255,0.4)" }}>Daya Saing Daerah</p>
          </div>
        )}
      </div>

      {/* Nav items */}
      <nav style={{ flex: 1, padding: "12px 8px" }}>
        {visible.map(item => {
          const isActive = activePage === item.key;
          return (
            <button key={item.key} onClick={() => onNavigate(item.key)}
              style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderRadius: 10, border: "none", background: isActive ? TOKEN.teal : "transparent", color: isActive ? TOKEN.white : "rgba(255,255,255,0.55)", cursor: "pointer", fontFamily: "inherit", fontSize: 14, fontWeight: isActive ? 700 : 400, marginBottom: 2, transition: "all 0.15s", textAlign: "left" }}
              onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = "rgba(255,255,255,0.07)"; }}
              onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = "transparent"; }}>
              <span style={{ fontSize: 16, flexShrink: 0 }}>{item.icon}</span>
              {!collapsed && <span style={{ whiteSpace: "nowrap" }}>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Role badge */}
      {!collapsed && (
        <div style={{ padding: 16, borderTop: `1px solid rgba(255,255,255,0.08)` }}>
          <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 10, padding: "10px 12px" }}>
            <p style={{ margin: 0, fontSize: 11, color: "rgba(255,255,255,0.4)", fontWeight: 600 }}>Login sebagai</p>
            <p style={{ margin: "4px 0 0", fontSize: 13, color: TOKEN.white, fontWeight: 700, textTransform: "capitalize" }}>{role.replace("_", " ")}</p>
          </div>
        </div>
      )}

      {/* Collapse toggle */}
      <button onClick={onToggle} style={{ padding: 16, border: "none", background: "transparent", color: "rgba(255,255,255,0.35)", cursor: "pointer", fontSize: 18, textAlign: collapsed ? "center" : "right" }}>
        {collapsed ? "→" : "←"}
      </button>
    </div>
  );
};

// ─── MAIN APP ─────────────────────────────────────────────────

export default function KDSDApp() {
  const [activePage, setActivePage] = useState("dashboard");
  const [role, setRole] = useState("admin_kabupaten");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const sidebarW = sidebarCollapsed ? 64 : 240;

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":    return <DashboardPage />;
      case "assessment":   return <AssessmentPage />;
      case "report":       return <ReportPage />;
      case "collaboration": return (
        <div style={{ textAlign: "center", padding: 80 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>◎</div>
          <h2 style={{ color: TOKEN.gray800 }}>Modul Kolaborasi</h2>
          <p style={{ color: TOKEN.gray400 }}>Thread komentar, upload bukti & catatan verifikasi</p>
          <p style={{ color: TOKEN.gray400, fontSize: 13 }}>(Rendered from collaboration module — coming in Phase 4)</p>
        </div>
      );
      default: return (
        <div style={{ textAlign: "center", padding: 80 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>⚙</div>
          <h2 style={{ color: TOKEN.gray800 }}>Halaman {activePage}</h2>
          <p style={{ color: TOKEN.gray400 }}>Module ini sedang dalam pengembangan.</p>
        </div>
      );
    }
  };

  return (
    <div style={{ fontFamily: "'Segoe UI', system-ui, sans-serif", background: TOKEN.gray50, minHeight: "100vh" }}>
      <Sidebar role={role} activePage={activePage} onNavigate={setActivePage} collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(p => !p)} />

      {/* Main content */}
      <div style={{ marginLeft: sidebarW, transition: "margin-left 0.25s ease" }}>
        {/* Topbar */}
        <div style={{ height: 60, background: TOKEN.white, borderBottom: `1px solid ${TOKEN.gray200}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 28px", position: "sticky", top: 0, zIndex: 50 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 13, color: TOKEN.gray400 }}>
              {["dashboard","assessment","report","collaboration","users","admin"].includes(activePage)
                ? { dashboard: "Dashboard", assessment: "Self Assessment", report: "Laporan", collaboration: "Kolaborasi", users: "Pengguna", admin: "Konfigurasi" }[activePage]
                : activePage}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {/* Role switcher (for demo) */}
            <select value={role} onChange={e => setRole(e.target.value)}
              style={{ padding: "5px 10px", borderRadius: 7, border: `1px solid ${TOKEN.gray200}`, fontSize: 12, color: TOKEN.gray600, background: TOKEN.white, cursor: "pointer" }}>
              <option value="superadmin">Superadmin</option>
              <option value="admin_kabupaten">Admin Kabupaten</option>
              <option value="verifikator">Verifikator</option>
              <option value="viewer">Viewer</option>
              <option value="public">Public</option>
            </select>
            <div style={{ width: 34, height: 34, borderRadius: "50%", background: TOKEN.teal, display: "flex", alignItems: "center", justifyContent: "center", color: TOKEN.white, fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
              A
            </div>
          </div>
        </div>

        {/* Page Content */}
        <div style={{ padding: 32, maxWidth: 1280, margin: "0 auto" }}>
          {renderPage()}
        </div>
      </div>
    </div>
  );
}
