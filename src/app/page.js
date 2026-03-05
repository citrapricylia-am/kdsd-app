"use client";
import { useState, useEffect, createContext, useContext } from "react";

// ─── DESIGN TOKENS ───────────────────────────────────────────────────────────
const COLORS = {
  forest: "#1E1E2E",
  forestMid: "#2D2D44",
  forestLight: "#6C6C9A",
  emerald: "#0D9488",
  emeraldDim: "#0F766E",
  gold: "#F5A623",
  goldLight: "#FCEABC",
  clay: "#F07048",
  red: "#F25C5C",
  amber: "#F5A623",
  green: "#22C55E",
  cream: "#F4F6FA",
  creamDark: "#E8ECF4",
  ink: "#1E1E2E",
  inkMid: "#44475A",
  inkLight: "#9094A8",
  mist: "#D1D5E8",
  white: "#FFFFFF",
  teal: "#0D9488",
  tealLight: "#F0FDFA",
  tealMid: "#2DD4BF",
  tealFaint: "#CCFBF1",
  orangeLight: "#FEF3E2",
};

const injectGlobalStyles = () => {
  const style = document.createElement("style");
  style.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html { font-size: 15px; }
    body { font-family: 'Plus Jakarta Sans', sans-serif; background: #F4F6FA; color: #1E1E2E; line-height: 1.6; }
    ::-webkit-scrollbar { width: 5px; } ::-webkit-scrollbar-track { background: #F4F6FA; }
    ::-webkit-scrollbar-thumb { background: #D1D5E8; border-radius: 99px; }
    a { text-decoration: none; color: inherit; }
    button { cursor: pointer; border: none; background: none; font-family: inherit; }
    input, select, textarea { font-family: inherit; }
    @keyframes fadeUp { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }
    @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
    @keyframes pulse { 0%,100%{opacity:1;} 50%{opacity:.5;} }
    @keyframes spin { to { transform:rotate(360deg); } }
    @keyframes slideIn { from { transform:translateX(-100%); } to { transform:translateX(0); } }
    .fade-up { animation: fadeUp .45s cubic-bezier(.22,1,.36,1) forwards; }
    .fade-in { animation: fadeIn .35s ease forwards; }
  `;
  document.head.appendChild(style);
};

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const MOCK = {
  user: { name: "Andi Wirawan", role: "admin_kabupaten", kabupaten: "Kutai Kartanegara", email: "andi@kutaikartanegara.go.id" },
  kdsdScore: 72.4,
  scoreStatus: "Sedang",
  indicators: { hijau: 18, kuning: 9, merah: 5 },
  domains: [
    { id: "sosial", label: "Sosial", score: 78, color: COLORS.green },
    { id: "ekonomi", label: "Ekonomi", score: 65, color: COLORS.gold },
    { id: "lingkungan", label: "Lingkungan", score: 81, color: COLORS.teal },
    { id: "perencanaan", label: "Perencanaan", score: 58, color: COLORS.amber },
    { id: "insentif", label: "Insentif", score: 70, color: COLORS.clay },
  ],
  trendData: [
    { year: "2020", score: 55 }, { year: "2021", score: 61 }, { year: "2022", score: 65 },
    { year: "2023", score: 69 }, { year: "2024", score: 72.4 },
  ],
  indicators_list: [
    { id: 1, domain: "Sosial", label: "Indeks Pemberdayaan Masyarakat", nilai: 82, status: "hijau", bobot: 0.15 },
    { id: 2, domain: "Sosial", label: "Tingkat Partisipasi Pendidikan", nilai: 74, status: "hijau", bobot: 0.12 },
    { id: 3, domain: "Sosial", label: "Akses Layanan Kesehatan Dasar", nilai: 60, status: "kuning", bobot: 0.13 },
    { id: 4, domain: "Ekonomi", label: "PDRB Berbasis Komoditas Berkelanjutan", nilai: 65, status: "kuning", bobot: 0.18 },
    { id: 5, domain: "Ekonomi", label: "Pendapatan Petani Kecil", nilai: 45, status: "merah", bobot: 0.14 },
    { id: 6, domain: "Lingkungan", label: "Tutupan Hutan Primer", nilai: 88, status: "hijau", bobot: 0.20 },
    { id: 7, domain: "Lingkungan", label: "Tingkat Deforestasi", nilai: 55, status: "kuning", bobot: 0.18 },
    { id: 8, domain: "Perencanaan", label: "Integrasi RTRW-RPJMD", nilai: 40, status: "merah", bobot: 0.15 },
    { id: 9, domain: "Insentif", label: "Regulasi Insentif Fiskal Hijau", nilai: 70, status: "hijau", bobot: 0.12 },
  ],
  commodities: [
    { id: "cokelat", label: "Cokelat", icon: "🍫", score: 68, risk: "Sedang", area: "12,400 ha" },
    { id: "kelapa", label: "Kelapa", icon: "🥥", score: 75, risk: "Rendah", area: "8,200 ha" },
    { id: "sawit", label: "Kelapa Sawit", icon: "🌴", score: 52, risk: "Tinggi", area: "45,800 ha" },
    { id: "karet", label: "Karet", icon: "🌿", score: 71, risk: "Rendah", area: "22,100 ha" },
    { id: "rempah", label: "Rempah", icon: "🫚", score: 83, risk: "Rendah", area: "5,600 ha" },
    { id: "kopi", label: "Kopi", icon: "☕", score: 79, risk: "Rendah", area: "9,300 ha" },
    { id: "hhbk", label: "HHBK", icon: "🌾", score: 65, risk: "Sedang", area: "18,700 ha" },
  ],
  users: [
    { id: 1, name: "Andi Wirawan", email: "andi@kutaikartanegara.go.id", role: "Admin Kabupaten", status: "Aktif" },
    { id: 2, name: "Siti Rahayu", email: "siti@verifikator.go.id", role: "Verifikator", status: "Aktif" },
    { id: 3, name: "Budi Santoso", email: "budi@superadmin.go.id", role: "Superadmin", status: "Aktif" },
    { id: 4, name: "Maya Putri", email: "maya@kutaikartanegara.go.id", role: "Admin Kabupaten", status: "Nonaktif" },
  ],
  activities: [
    { time: "2 jam lalu", action: "Self-assessment Domain Sosial disimpan", user: "Andi W." },
    { time: "5 jam lalu", action: "Evidence Lingkungan diunggah", user: "Andi W." },
    { time: "1 hari lalu", action: "Verifikasi Indikator #6 disetujui", user: "Siti R." },
    { time: "2 hari lalu", action: "Laporan Q3 2024 diunduh", user: "Andi W." },
  ],
  discussions: [
    { id: 1, indicator: "Tutupan Hutan Primer", domain: "Lingkungan", comments: 4, status: "Pending" },
    { id: 2, indicator: "PDRB Komoditas Berkelanjutan", domain: "Ekonomi", comments: 7, status: "Disetujui" },
    { id: 3, indicator: "Integrasi RTRW-RPJMD", domain: "Perencanaan", comments: 2, status: "Ditinjau" },
  ],
  logs: [
    { id: 1, user: "Andi Wirawan", action: "LOGIN", timestamp: "2024-12-01 08:32:11", ip: "103.21.44.2" },
    { id: 2, user: "Andi Wirawan", action: "SAVE_DRAFT", timestamp: "2024-12-01 09:14:55", ip: "103.21.44.2" },
    { id: 3, user: "Siti Rahayu", action: "VERIFY_INDICATOR", timestamp: "2024-12-01 10:02:33", ip: "202.65.11.88" },
    { id: 4, user: "Budi Santoso", action: "UPDATE_CONFIG", timestamp: "2024-11-30 16:45:01", ip: "180.214.9.12" },
    { id: 5, user: "Maya Putri", action: "LOGOUT", timestamp: "2024-11-30 15:22:44", ip: "103.21.44.5" },
  ],
};

// ─── CONTEXTS ─────────────────────────────────────────────────────────────────
const AuthContext = createContext(null);
const NavContext = createContext(null);

const useAuth = () => useContext(AuthContext);
const useNav = () => useContext(NavContext);

// ─── UTILITY HELPERS ──────────────────────────────────────────────────────────
const statusColor = (s) => ({ hijau: COLORS.green, kuning: COLORS.amber, merah: COLORS.red }[s] || COLORS.mist);
const statusBg = (s) => ({ hijau: "#E8F9EF", kuning: "#FEF4E2", merah: "#FDEAEA" }[s] || "#F5F5F5");
const scoreColor = (v) => v >= 70 ? COLORS.green : v >= 50 ? COLORS.amber : COLORS.red;

// ─── REUSABLE UI COMPONENTS ───────────────────────────────────────────────────

const Card = ({ children, style = {} }) => (
  <div style={{
    background: COLORS.white, borderRadius: 20, padding: 24,
    boxShadow: "0 1px 12px rgba(30,30,46,0.06)", border: `1px solid ${COLORS.creamDark}`, ...style
  }}>{children}</div>
);

const Badge = ({ label, color, bg }) => (
  <span style={{
    display: "inline-block", padding: "3px 10px", borderRadius: 99,
    fontSize: 11, fontWeight: 600, letterSpacing: .4,
    color: color || COLORS.ink, background: bg || COLORS.creamDark,
  }}>{label}</span>
);

const StatusBadge = ({ status }) => (
  <Badge label={status?.toUpperCase()} color={statusColor(status)} bg={statusBg(status)} />
);

// ─── BUTTON SYSTEM ────────────────────────────────────────────────────────────
// Injects ripple + button animation styles once
const injectButtonStyles = (() => {
  let injected = false;
  return () => {
    if (injected) return;
    injected = true;
    const s = document.createElement("style");
    s.textContent = `
      @keyframes kdsd-ripple {
        0%   { transform: scale(0); opacity: .38; }
        100% { transform: scale(3.8); opacity: 0; }
      }
      @keyframes kdsd-spin-once { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }
      .kdsd-btn {
        position: relative; overflow: hidden; display: inline-flex;
        align-items: center; justify-content: center; gap: 7px;
        border: none; cursor: pointer; font-family: inherit;
        font-weight: 600; letter-spacing: .01em; white-space: nowrap;
        transition: box-shadow .18s cubic-bezier(.4,0,.2,1),
                    background .15s ease, opacity .15s ease,
                    transform .12s cubic-bezier(.4,0,.2,1);
        -webkit-tap-highlight-color: transparent; outline: none;
      }
      .kdsd-btn:active { transform: scale(.96); }
      .kdsd-btn:focus-visible { box-shadow: 0 0 0 3px rgba(13,148,136,.35); }
      .kdsd-btn:disabled { opacity: .42; pointer-events: none; }
      .kdsd-btn .kdsd-ripple-el {
        position: absolute; border-radius: 50%;
        pointer-events: none; transform: scale(0); opacity: 0;
      }
      .kdsd-btn .kdsd-ripple-el.active {
        animation: kdsd-ripple .52s cubic-bezier(.4,0,.2,1) forwards;
      }
      .kdsd-btn .kdsd-hover-layer {
        position: absolute; inset: 0; opacity: 0;
        transition: opacity .18s; pointer-events: none; border-radius: inherit;
      }
      .kdsd-btn:hover .kdsd-hover-layer { opacity: 1; }
      .kdsd-btn:active .kdsd-hover-layer { opacity: .65; }
      .kdsd-btn-spin:active svg { animation: kdsd-spin-once .38s ease-in-out; }
    `;
    document.head.appendChild(s);
  };
})();

const useRipple = () => {
  const trigger = (e) => {
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2.2;
    const x = (e.clientX ?? rect.left + rect.width / 2) - rect.left - size / 2;
    const y = (e.clientY ?? rect.top  + rect.height / 2) - rect.top  - size / 2;
    const el = document.createElement("div");
    el.className = "kdsd-ripple-el";
    el.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px;background:currentColor;`;
    btn.appendChild(el);
    requestAnimationFrame(() => el.classList.add("active"));
    el.addEventListener("animationend", () => el.remove(), { once: true });
  };
  return trigger;
};

// Variant configs
const BTN_VARIANTS = {
  primary:   { bg: COLORS.teal,      color: "#fff",          shadow: "0 4px 14px rgba(13,148,136,.28)", hover: "rgba(255,255,255,.12)" },
  secondary: { bg: COLORS.creamDark, color: COLORS.inkMid,   shadow: "none",                            hover: "rgba(0,0,0,.05)",        border: `1px solid ${COLORS.mist}` },
  ghost:     { bg: "transparent",    color: COLORS.inkMid,   shadow: "none",                            hover: "rgba(13,148,136,.07)",    border: `1.5px solid ${COLORS.mist}` },
  tonal:     { bg: COLORS.tealLight, color: COLORS.teal,     shadow: "none",                            hover: "rgba(13,148,136,.10)" },
  danger:    { bg: "#FDEAEA",        color: COLORS.red,      shadow: "none",                            hover: "rgba(242,92,92,.10)",     border: `1px solid #FFD6D6` },
  dangerSolid: { bg: COLORS.red,     color: "#fff",          shadow: "0 4px 12px rgba(242,92,92,.28)",  hover: "rgba(255,255,255,.12)" },
  success:   { bg: "#22C55E",        color: "#fff",          shadow: "0 4px 12px rgba(34,197,94,.28)",  hover: "rgba(255,255,255,.12)" },
  dark:      { bg: COLORS.ink,       color: "#fff",          shadow: "0 4px 12px rgba(30,30,46,.22)",   hover: "rgba(255,255,255,.10)" },
};

const BTN_SIZES = {
  xs: { fontSize: 11, padding: "5px 12px",  borderRadius: 8,  iconSize: 13 },
  sm: { fontSize: 12, padding: "7px 15px",  borderRadius: 10, iconSize: 14 },
  md: { fontSize: 13, padding: "10px 20px", borderRadius: 12, iconSize: 15 },
  lg: { fontSize: 14, padding: "12px 26px", borderRadius: 14, iconSize: 17 },
  icon: { fontSize: 13, padding: "9px",     borderRadius: 10, iconSize: 16, isIcon: true },
  "icon-sm": { fontSize: 12, padding: "7px", borderRadius: 9, iconSize: 14, isIcon: true },
  "icon-round": { fontSize: 13, padding: "9px", borderRadius: 99, iconSize: 16, isIcon: true },
};

const Button = ({
  children, onClick, variant = "primary", size = "md",
  style = {}, disabled = false, icon = null, spin = false,
  loading = false, className = "",
}) => {
  useEffect(() => { injectButtonStyles(); }, []);
  const triggerRipple = useRipple();
  const v = BTN_VARIANTS[variant] || BTN_VARIANTS.primary;
  const s = BTN_SIZES[size] || BTN_SIZES.md;

  return (
    <button
      disabled={disabled || loading}
      onClick={(e) => { triggerRipple(e); onClick?.(e); }}
      className={`kdsd-btn ${spin ? "kdsd-btn-spin" : ""} ${className}`}
      style={{
        background: v.bg, color: v.color,
        boxShadow: v.shadow, border: v.border || "none",
        fontSize: s.fontSize, padding: s.isIcon ? s.padding : s.padding,
        borderRadius: s.borderRadius, width: s.isIcon ? "auto" : undefined,
        ...style,
      }}
    >
      {/* Hover overlay */}
      <div className="kdsd-hover-layer" style={{ background: v.hover }} />
      {/* Content */}
      {loading ? (
        <svg style={{ width: s.iconSize, height: s.iconSize, animation: "kdsd-spin-once .7s linear infinite" }}
          viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity=".25" />
          <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      ) : icon ? (
        <span style={{ width: s.iconSize, height: s.iconSize, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{icon}</span>
      ) : null}
      {children}
    </button>
  );
};

// Convenience icon-only button
const IconButton = ({ children, onClick, variant = "ghost", size = "icon", ...props }) => (
  <Button onClick={onClick} variant={variant} size={size} {...props}>{children}</Button>
);

const ScoreRing = ({ score, size = 80 }) => {
  const r = (size / 2) - 8;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={COLORS.creamDark} strokeWidth={7} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={scoreColor(score)} strokeWidth={7}
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" />
    </svg>
  );
};

const BarChart = ({ data, maxVal = 100 }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
    {data.map((d, i) => (
      <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ width: 90, fontSize: 12, color: COLORS.inkLight, textAlign: "right" }}>{d.label}</span>
        <div style={{ flex: 1, background: COLORS.creamDark, borderRadius: 99, height: 10, overflow: "hidden" }}>
          <div style={{
            width: `${(d.score / maxVal) * 100}%`, height: "100%",
            background: d.color || COLORS.teal, borderRadius: 99,
            transition: "width 1s ease",
          }} />
        </div>
        <span style={{ width: 32, fontSize: 12, fontWeight: 600, color: COLORS.ink }}>{d.score}</span>
      </div>
    ))}
  </div>
);

const LineChart = ({ data }) => {
  const maxVal = Math.max(...data.map(d => d.score));
  const minVal = Math.min(...data.map(d => d.score));
  const h = 100, w = 300;
  const pts = data.map((d, i) => ({
    x: (i / (data.length - 1)) * w,
    y: h - ((d.score - minVal) / (maxVal - minVal + 5)) * (h - 20) - 10,
  }));
  const pathD = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: "100%", height: 100 }}>
      <path d={pathD} fill="none" stroke={COLORS.teal} strokeWidth={2.5} strokeLinecap="round" />
      {pts.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r={4} fill={COLORS.teal} />
          <text x={p.x} y={h - 2} textAnchor="middle" fontSize={9} fill={COLORS.inkLight}>{data[i].year}</text>
          <text x={p.x} y={p.y - 8} textAnchor="middle" fontSize={8} fontWeight="600" fill={COLORS.ink}>{data[i].score}</text>
        </g>
      ))}
    </svg>
  );
};

const RadarChart = ({ data }) => {
  const cx = 120, cy = 110, r = 85;
  const n = data.length;
  const angle = (i) => (i / n) * 2 * Math.PI - Math.PI / 2;
  const pt = (i, rad) => ({
    x: cx + rad * Math.cos(angle(i)),
    y: cy + rad * Math.sin(angle(i)),
  });
  const dataPts = data.map((d, i) => pt(i, (d.score / 100) * r));
  const dataPath = dataPts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ") + "Z";
  return (
    <svg viewBox="0 0 240 220" style={{ width: "100%", maxWidth: 240 }}>
      {[.25,.5,.75,1].map(f => {
        const pts = Array.from({ length: n }, (_, i) => pt(i, f * r));
        return <polygon key={f} points={pts.map(p => `${p.x},${p.y}`).join(" ")}
          fill="none" stroke={COLORS.mist} strokeWidth={1} />;
      })}
      {Array.from({ length: n }, (_, i) => {
        const end = pt(i, r);
        return <line key={i} x1={cx} y1={cy} x2={end.x} y2={end.y} stroke={COLORS.mist} strokeWidth={1} />;
      })}
      <path d={dataPath} fill={`${COLORS.teal}33`} stroke={COLORS.teal} strokeWidth={2} />
      {data.map((d, i) => {
        const p = pt(i, r + 16);
        return <text key={i} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle"
          fontSize={10} fontWeight="600" fill={COLORS.ink}>{d.label}</text>;
      })}
    </svg>
  );
};

const PieChart = ({ data }) => {
  let start = 0;
  const r = 50, cx = 60, cy = 60;
  const total = data.reduce((s, d) => s + d.val, 0);
  const arcs = data.map(d => {
    const frac = d.val / total;
    const ang = frac * 2 * Math.PI;
    const x1 = cx + r * Math.cos(start), y1 = cy + r * Math.sin(start);
    const x2 = cx + r * Math.cos(start + ang), y2 = cy + r * Math.sin(start + ang);
    const lg = frac > .5 ? 1 : 0;
    const path = `M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${lg},1 ${x2},${y2} Z`;
    start += ang;
    return { ...d, path };
  });
  return (
    <svg viewBox="0 0 120 120" style={{ width: 120, height: 120 }}>
      {arcs.map((a, i) => <path key={i} d={a.path} fill={a.color} />)}
    </svg>
  );
};

const Stat = ({ label, value, sub, color }) => (
  <div style={{ textAlign: "center" }}>
    <div style={{ fontSize: 28, fontWeight: 700, color: color || COLORS.ink, fontFamily: "'Playfair Display', serif" }}>{value}</div>
    <div style={{ fontSize: 12, color: COLORS.inkLight, marginTop: 2 }}>{label}</div>
    {sub && <div style={{ fontSize: 11, color: color || COLORS.teal, fontWeight: 600 }}>{sub}</div>}
  </div>
);

const Table = ({ headers, rows }) => (
  <div style={{ overflowX: "auto" }}>
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
      <thead>
        <tr style={{ borderBottom: `2px solid ${COLORS.creamDark}` }}>
          {headers.map((h, i) => (
            <th key={i} style={{ padding: "10px 12px", textAlign: "left", fontWeight: 600,
              color: COLORS.inkLight, fontSize: 11, letterSpacing: .5, textTransform: "uppercase" }}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} style={{ borderBottom: `1px solid ${COLORS.creamDark}`,
            background: i % 2 === 0 ? COLORS.white : "#FBFAF8" }}>
            {row.map((cell, j) => (
              <td key={j} style={{ padding: "10px 12px", color: COLORS.ink }}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const PageHeader = ({ title, subtitle, actions }) => (
  <div style={{ marginBottom: 24, display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 800, color: COLORS.ink, lineHeight: 1.25, letterSpacing: -.4 }}>{title}</h1>
      {subtitle && <p style={{ color: COLORS.inkLight, marginTop: 3, fontSize: 13 }}>{subtitle}</p>}
    </div>
    {actions && <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>{actions}</div>}
  </div>
);

const FormField = ({ label, type = "text", value, onChange, options }) => (
  <div style={{ marginBottom: 16 }}>
    <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: COLORS.inkMid, marginBottom: 6, letterSpacing: .3 }}>{label}</label>
    {type === "select" ? (
      <select value={value} onChange={onChange} style={{
        width: "100%", padding: "9px 12px", borderRadius: 8,
        border: `1.5px solid ${COLORS.mist}`, background: COLORS.white,
        fontSize: 14, color: COLORS.ink, outline: "none",
      }}>
        {options.map((o, i) => <option key={i} value={o.value}>{o.label}</option>)}
      </select>
    ) : type === "textarea" ? (
      <textarea value={value} onChange={onChange} rows={3} style={{
        width: "100%", padding: "9px 12px", borderRadius: 8,
        border: `1.5px solid ${COLORS.mist}`, background: COLORS.white,
        fontSize: 14, color: COLORS.ink, resize: "vertical", outline: "none",
      }} />
    ) : (
      <input type={type} value={value} onChange={onChange} style={{
        width: "100%", padding: "9px 12px", borderRadius: 8,
        border: `1.5px solid ${COLORS.mist}`, background: COLORS.white,
        fontSize: 14, color: COLORS.ink, outline: "none",
      }} />
    )}
  </div>
);

const AlertBox = ({ type = "info", message }) => {
  const colors = { info: [COLORS.teal, "#F0FDFA"], warning: [COLORS.amber, "#FEF4E2"], error: [COLORS.red, "#FDEAEA"] };
  const [c, bg] = colors[type] || colors.info;
  return (
    <div style={{ padding: "12px 16px", borderRadius: 10, background: bg, borderLeft: `4px solid ${c}`,
      fontSize: 13, color: COLORS.inkMid, marginBottom: 16 }}>{message}</div>
  );
};

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
const MENUS = {
  admin_kabupaten: [
    { id: "dashboard", label: "Dashboard", icon: "◉" },
    { id: "self-assessment", label: "Self Assessment", icon: "✎" },
    { id: "evaluation", label: "Evaluasi", icon: "📊" },
    { id: "analytics", label: "Analitik", icon: "📈" },
    { id: "report", label: "Laporan", icon: "📄" },
    { id: "commodity", label: "Komoditas", icon: "🌿" },
    { id: "collaboration", label: "Kolaborasi", icon: "💬" },
    { id: "profile", label: "Profil", icon: "👤" },
  ],
  verifikator: [
    { id: "dashboard", label: "Dashboard", icon: "◉" },
    { id: "evaluation", label: "Evaluasi", icon: "📊" },
    { id: "collaboration", label: "Kolaborasi", icon: "💬" },
    { id: "report", label: "Laporan", icon: "📄" },
    { id: "profile", label: "Profil", icon: "👤" },
  ],
  superadmin: [
    { id: "dashboard", label: "Dashboard", icon: "◉" },
    { id: "self-assessment", label: "Self Assessment", icon: "✎" },
    { id: "evaluation", label: "Evaluasi", icon: "📊" },
    { id: "analytics", label: "Analitik", icon: "📈" },
    { id: "report", label: "Laporan", icon: "📄" },
    { id: "commodity", label: "Komoditas", icon: "🌿" },
    { id: "collaboration", label: "Kolaborasi", icon: "💬" },
    { id: "users", label: "Pengguna", icon: "👥" },
    { id: "admin/indikator", label: "Konfigurasi", icon: "⚙️" },
    { id: "admin/log", label: "Log Aktivitas", icon: "📋" },
    { id: "settings", label: "Pengaturan", icon: "🔧" },
    { id: "profile", label: "Profil", icon: "👤" },
  ],
};

const Sidebar = ({ open, onClose }) => {
  const { user, logout } = useAuth();
  const { page, navigate } = useNav();
  const menus = MENUS[user?.role] || MENUS.admin_kabupaten;

  return (
    <>
      {open && <div onClick={onClose} style={{
        position: "fixed", inset: 0, background: "rgba(30,30,46,.25)", zIndex: 40,
      }} />}
      <aside style={{
        width: 220, minHeight: "100vh", background: COLORS.white,
        display: "flex", flexDirection: "column", position: "sticky", top: 0,
        borderRight: `1px solid ${COLORS.creamDark}`, zIndex: 50, flexShrink: 0,
      }}>
        {/* Logo */}
        <div style={{ padding: "22px 20px 18px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: COLORS.ink, letterSpacing: -.3 }}>KDSD</div>
              <div style={{ fontSize: 9, color: COLORS.inkLight, letterSpacing: .6, marginTop: -1 }}>SISTEM MONITOR</div>
            </div>
          </div>
        </div>

        {/* Kabupaten info */}
        <div style={{ padding: "10px 14px", background: COLORS.tealLight, margin: "0 12px 10px", borderRadius: 12 }}>
          <div style={{ fontSize: 9, color: COLORS.teal, fontWeight: 700, letterSpacing: .5, marginBottom: 2 }}>KABUPATEN</div>
          <div style={{ fontSize: 11, color: COLORS.inkMid, fontWeight: 600 }}>{user?.kabupaten}</div>
          <div style={{ fontSize: 10, color: COLORS.inkLight, marginTop: 1 }}>Tahun Aktif: 2024</div>
        </div>

        {/* Section label */}
        <div style={{ padding: "4px 20px 6px", fontSize: 10, fontWeight: 700, color: COLORS.inkLight, letterSpacing: .7 }}>MENU</div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "2px 10px", overflowY: "auto" }}>
          {menus.map(m => {
            const active = page === m.id;
            return (
              <button key={m.id} onClick={() => { navigate(m.id); onClose?.(); }} style={{
                width: "100%", display: "flex", alignItems: "center", gap: 9,
                padding: "9px 12px", borderRadius: 11, marginBottom: 2,
                background: active ? COLORS.tealLight : "transparent",
                color: active ? COLORS.teal : COLORS.inkMid,
                fontSize: 13, fontWeight: active ? 700 : 500, textAlign: "left",
                transition: "all .15s",
              }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.background = COLORS.cream; }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.background = "transparent"; }}
              >
                <span style={{ fontSize: 14, opacity: active ? 1 : .65 }}>{m.icon}</span>
                {m.label}
                {active && <span style={{ marginLeft: "auto", width: 6, height: 6, borderRadius: 99, background: COLORS.teal }} />}
              </button>
            );
          })}
        </nav>

        {/* User info + Logout */}
        <div style={{ padding: "14px 12px", borderTop: `1px solid ${COLORS.creamDark}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 10, padding: "0 4px" }}>
            <div style={{
              width: 32, height: 32, borderRadius: 99, background: `linear-gradient(135deg, ${COLORS.teal}, ${COLORS.tealMid})`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 13, color: COLORS.white, fontWeight: 700, flexShrink: 0,
            }}>{user?.name?.[0]}</div>
            <div style={{ overflow: "hidden" }}>
              <div style={{ fontSize: 12, color: COLORS.ink, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user?.name}</div>
              <div style={{ fontSize: 10, color: COLORS.inkLight }}>{user?.role?.replace("_", " ").toUpperCase()}</div>
            </div>
          </div>
          <button
            onClick={() => { logout(); onClose?.(); }}
            style={{
              width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
              padding: "8px 12px", borderRadius: 11, fontSize: 12, fontWeight: 600,
              background: "#FFF0F0", color: COLORS.red,
              border: `1px solid #FFD6D6`, cursor: "pointer", transition: "all .15s",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = "#FFE0E0"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "#FFF0F0"; }}
          >
            <span style={{ fontSize: 14 }}>⏻</span>
            Keluar
          </button>
        </div>
      </aside>
    </>
  );
};

// ─── TOPBAR ───────────────────────────────────────────────────────────────────
const Topbar = ({ onMenuToggle }) => {
  const { navigate } = useNav();
  const { user } = useAuth();
  return (
    <header style={{
      height: 60, background: COLORS.white, borderBottom: `1px solid ${COLORS.creamDark}`,
      display: "flex", alignItems: "center", paddingInline: 24, gap: 14,
      position: "sticky", top: 0, zIndex: 30, flexShrink: 0,
    }}>
      <button onClick={onMenuToggle} style={{ fontSize: 18, color: COLORS.inkLight, padding: 4 }}>☰</button>
      {/* Search bar */}
      <div style={{
        flex: 1, maxWidth: 380, display: "flex", alignItems: "center", gap: 10,
        background: COLORS.cream, borderRadius: 12, padding: "9px 16px",
        border: `1px solid ${COLORS.creamDark}`,
      }}>
        <span style={{ fontSize: 14, color: COLORS.inkLight }}>🔍</span>
        <span style={{ fontSize: 13, color: COLORS.inkLight }}>Cari atau ketik perintah...</span>
        <span style={{ marginLeft: "auto", fontSize: 10, color: COLORS.mist, fontFamily: "'DM Mono', monospace", background: COLORS.creamDark, padding: "2px 6px", borderRadius: 5 }}>⌘ F</span>
      </div>
      <div style={{ flex: 1 }} />
      {/* Bell */}
      <div style={{
        width: 36, height: 36, borderRadius: 11, background: COLORS.cream, border: `1px solid ${COLORS.creamDark}`,
        display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: 16,
      }}>🔔</div>
      {/* Avatar */}
      <div style={{
        width: 36, height: 36, borderRadius: 99,
        background: `linear-gradient(135deg, ${COLORS.teal}, ${COLORS.tealMid})`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 13, color: COLORS.white, fontWeight: 700, cursor: "pointer",
      }} onClick={() => navigate("profile")}>{user?.name?.[0] || "A"}</div>
    </header>
  );
};

// ─── PAGE: HOMEPAGE ───────────────────────────────────────────────────────────
const HomePage = () => {
  const { navigate } = useNav();
  return (
    <div style={{ minHeight: "100vh", background: `linear-gradient(135deg, #F0FDFA 0%, #F4F6FA 50%, #CCFBF1 100%)` }}>
      {/* Navbar */}
      <nav style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 48px", position: "sticky", top: 0, background: "rgba(255,255,255,.8)", backdropFilter: "blur(12px)", zIndex: 10, borderBottom: `1px solid ${COLORS.creamDark}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          
          <span style={{ fontSize: 17, fontWeight: 800, color: COLORS.ink }}>KDSD</span>
        </div>
        <Button onClick={() => navigate("login")} variant="primary" size="sm"
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>}>
          Masuk
        </Button>
      </nav>

      {/* Hero */}
      <div style={{ padding: "80px 48px 60px", maxWidth: 900, margin: "0 auto", textAlign: "center" }}>
        <div style={{ display: "inline-block", padding: "6px 16px", borderRadius: 99, background: COLORS.tealLight, color: COLORS.teal, fontSize: 12, fontWeight: 700, letterSpacing: .5, marginBottom: 20 }}>
          KABUPATEN HIJAU · SUSTAINABLE DISTRICTS
        </div>
        <h1 style={{ fontSize: 52, fontWeight: 800, color: COLORS.ink, lineHeight: 1.15, marginBottom: 20, letterSpacing: -.8 }}>
          Sistem Monitoring<br /><span style={{ color: COLORS.teal }}>Kebijakan Daerah</span><br />Berbasis Data
        </h1>
        <p style={{ fontSize: 17, color: COLORS.inkLight, maxWidth: 560, margin: "0 auto 36px", lineHeight: 1.7 }}>
          KDSD adalah platform monitoring dan evaluasi kebijakan kabupaten dalam mendorong transformasi menuju pembangunan berkelanjutan.
        </p>
        <Button onClick={() => navigate("login")} variant="primary"
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>}
          style={{ fontSize: 15, padding: "13px 32px", flexDirection: "row-reverse" }}>
          Mulai Sekarang
        </Button>
      </div>

      {/* Features */}
      <div style={{ padding: "40px 48px 80px", maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
          {[
            { icon: "📊", title: "Self Assessment", desc: "Pengisian penilaian mandiri per domain dengan panduan indikator terstruktur.", bg: COLORS.tealLight },
            { icon: "🌿", title: "Komoditas Hijau", desc: "Monitoring rantai pasok komoditas lokal berorientasi keberlanjutan.", bg: "#E8F9EF" },
            { icon: "💬", title: "Kolaborasi", desc: "Diskusi multi-pihak dalam proses verifikasi data dan indikator.", bg: COLORS.tealFaint },
            { icon: "📈", title: "Analitik & Laporan", desc: "Visualisasi data dan laporan eksekutif yang siap unduh.", bg: "#FEF3E2" },
          ].map((f, i) => (
            <div key={i} style={{
              padding: 24, borderRadius: 20, background: COLORS.white,
              border: `1px solid ${COLORS.creamDark}`, boxShadow: "0 2px 12px rgba(124,111,247,.06)",
            }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: f.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, marginBottom: 14 }}>{f.icon}</div>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: COLORS.ink, marginBottom: 8 }}>{f.title}</h3>
              <p style={{ fontSize: 13, color: COLORS.inkLight, lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── PAGE: LOGIN ──────────────────────────────────────────────────────────────
const LoginPage = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState("andi@kutaikartanegara.go.id");
  const [password, setPassword] = useState("password");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = () => {
    setLoading(true); setError("");
    setTimeout(() => {
      if (email && password) login(MOCK.user);
      else setError("Email dan password wajib diisi.");
      setLoading(false);
    }, 800);
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", background: `linear-gradient(135deg, #F0FDFA 0%, #F4F6FA 50%, #CCFBF1 100%)` }}>
      {/* Left panel */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 60 }}>
        <div style={{ maxWidth: 440 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 48 }}>
            <span style={{ fontSize: 20, fontWeight: 800, color: COLORS.ink }}>KDSD</span>
          </div>
          <h2 style={{ fontSize: 36, fontWeight: 800, color: COLORS.ink, lineHeight: 1.2, marginBottom: 16, letterSpacing: -.5 }}>
            Platform Monitoring<br /><span style={{ color: COLORS.teal }}>Kebijakan Daerah</span>
          </h2>
          <p style={{ color: COLORS.inkLight, fontSize: 14, lineHeight: 1.75, marginBottom: 40 }}>
            Mendukung kabupaten dalam memonitor, mengevaluasi, dan meningkatkan capaian pembangunan hijau berbasis indikator terukur.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {[
              { icon: "📊", label: "Self Assessment terstruktur per domain" },
              { icon: "🌿", label: "Monitoring komoditas berkelanjutan" },
              { icon: "📈", label: "Analitik & laporan eksekutif" },
            ].map((f, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: COLORS.white, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, boxShadow: "0 2px 8px rgba(124,111,247,.12)" }}>{f.icon}</div>
                <span style={{ fontSize: 13, color: COLORS.inkMid, fontWeight: 500 }}>{f.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Login card */}
      <div style={{ width: 440, background: COLORS.white, display: "flex", alignItems: "center", justifyContent: "center", padding: 48, boxShadow: "-4px 0 40px rgba(124,111,247,.08)" }}>
        <div style={{ width: "100%" }}>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: COLORS.ink, marginBottom: 6, letterSpacing: -.3 }}>Selamat Datang 👋</h2>
          <p style={{ color: COLORS.inkLight, fontSize: 13, marginBottom: 28 }}>Masuk untuk melanjutkan ke dashboard</p>

          {error && <AlertBox type="error" message={error} />}

          <FormField label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} />
          <FormField label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} />

          <div style={{ marginBottom: 20, fontSize: 12, color: COLORS.inkLight, background: COLORS.tealLight, padding: "10px 14px", borderRadius: 10 }}>
            💡 Demo: gunakan email apapun dengan password apapun
          </div>

          <Button onClick={handleLogin} loading={loading}
            icon={!loading ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg> : null}
            style={{ width: "100%", padding: "13px" }}>
            {loading ? "Memproses..." : "Masuk"}
          </Button>
        </div>
      </div>
    </div>
  );
};

// ─── PAGE: DASHBOARD ──────────────────────────────────────────────────────────
const DashboardPage = () => {
  const { user } = useAuth();
  const { navigate } = useNav();
  return (
    <div className="fade-in">
      {/* Hello header */}
      <div style={{ marginBottom: 24, display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: COLORS.ink, letterSpacing: -.4 }}>Halo, {user.name.split(" ")[0]} 👋</h1>
          <p style={{ color: COLORS.inkLight, marginTop: 3, fontSize: 13 }}>Monitor kinerja dan indikator KDSD {user.kabupaten} · 2024</p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Button onClick={() => navigate("self-assessment")} variant="primary"
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>}>
            Self Assessment
          </Button>
          <Button onClick={() => navigate("report")} variant="ghost"
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>}>
            Laporan
          </Button>
        </div>
      </div>

      {/* Score Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 14, marginBottom: 20 }}>
        {[
          { label: "Skor KDSD Total", value: MOCK.kdsdScore, suffix: "/100", bg: COLORS.tealLight, color: COLORS.teal, icon: "🎯" },
          { label: "Status Penilaian", value: MOCK.scoreStatus, bg: "#FEF3E2", color: COLORS.amber, icon: "📋" },
          { label: "Indikator Hijau", value: MOCK.indicators.hijau, bg: "#E8F9EF", color: COLORS.green, icon: "✅" },
          { label: "Indikator Kuning", value: MOCK.indicators.kuning, bg: "#FEF3E2", color: COLORS.amber, icon: "⚠️" },
          { label: "Indikator Merah", value: MOCK.indicators.merah, bg: "#FDEAEA", color: COLORS.red, icon: "🚨" },
        ].map((c, i) => (
          <div key={i} style={{ background: c.bg, borderRadius: 18, padding: "18px 20px", border: `1px solid ${c.color}22` }}>
            <div style={{ fontSize: 20, marginBottom: 8 }}>{c.icon}</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: c.color, letterSpacing: -.5 }}>
              {c.value}{c.suffix || ""}
            </div>
            <div style={{ fontSize: 11, color: COLORS.inkMid, marginTop: 3, fontWeight: 500 }}>{c.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        {/* Domain Bar Chart */}
        <Card>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: COLORS.ink, marginBottom: 18 }}>Skor per Domain</h3>
          <BarChart data={MOCK.domains} />
        </Card>

        {/* Trend */}
        <Card>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: COLORS.ink, marginBottom: 12 }}>Tren Skor KDSD</h3>
          <LineChart data={MOCK.trendData} />
        </Card>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16 }}>
        {/* Indicator Status */}
        <Card>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: COLORS.ink, marginBottom: 16 }}>Status Indikator</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 8 }}>
            {MOCK.indicators_list.map(ind => (
              <div key={ind.id} style={{
                padding: "10px 12px", borderRadius: 12, background: statusBg(ind.status),
                border: `1px solid ${statusColor(ind.status)}30`,
              }}>
                <div style={{ fontSize: 10, color: COLORS.inkLight, marginBottom: 3 }}>{ind.domain}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.ink, lineHeight: 1.3 }}>{ind.label}</div>
                <div style={{ marginTop: 6, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 13, fontWeight: 800, color: statusColor(ind.status) }}>{ind.nilai}</span>
                  <StatusBadge status={ind.status} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent Activity */}
        <Card>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: COLORS.ink, marginBottom: 16 }}>Aktivitas Terkini</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {MOCK.activities.map((a, i) => (
              <div key={i} style={{ display: "flex", gap: 10, paddingBottom: 12, borderBottom: i < MOCK.activities.length - 1 ? `1px solid ${COLORS.creamDark}` : "none" }}>
                <div style={{ width: 8, height: 8, borderRadius: 99, background: COLORS.teal, marginTop: 5, flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 12, color: COLORS.ink, fontWeight: 500 }}>{a.action}</div>
                  <div style={{ fontSize: 11, color: COLORS.inkLight, marginTop: 2 }}>{a.time} · {a.user}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

// ─── PAGE: SELF ASSESSMENT ────────────────────────────────────────────────────
const SelfAssessmentPage = () => {
  const { navigate } = useNav();
  const [year, setYear] = useState("2024");
  return (
    <div className="fade-in">
      <PageHeader title="Self Assessment" subtitle="Penilaian mandiri capaian KDSD per domain" />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, color: COLORS.ink }}>Status Penilaian 2024</h3>
            <select value={year} onChange={e => setYear(e.target.value)} style={{ fontSize: 13, padding: "6px 10px", borderRadius: 8, border: `1.5px solid ${COLORS.mist}` }}>
              <option value="2024">2024</option>
              <option value="2023">2023</option>
            </select>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {MOCK.domains.map(d => (
              <div key={d.id} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 90, fontSize: 12, color: COLORS.inkLight }}>{d.label}</div>
                <div style={{ flex: 1, background: COLORS.creamDark, borderRadius: 99, height: 8, overflow: "hidden" }}>
                  <div style={{ width: `${d.score}%`, height: "100%", background: d.color, borderRadius: 99 }} />
                </div>
                <Badge label={d.score >= 70 ? "Selesai" : "Perlu Diisi"} color={d.score >= 70 ? COLORS.green : COLORS.amber} bg={d.score >= 70 ? "#E8F9EF" : "#FEF4E2"} />
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: COLORS.ink, marginBottom: 16 }}>Progress Pengisian</h3>
          <div style={{ textAlign: "center", marginBottom: 16 }}>
            <div style={{ position: "relative", display: "inline-block" }}>
              <ScoreRing score={72} size={110} />
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.ink }}>72%</div>
                  <div style={{ fontSize: 10, color: COLORS.inkLight }}>Terisi</div>
                </div>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
            <Button onClick={() => navigate("self-assessment/form")} variant="primary"
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>}>
              Lanjutkan Pengisian
            </Button>
            <Button onClick={() => navigate("self-assessment/summary")} variant="ghost">Ringkasan</Button>
          </div>
        </Card>
      </div>
      <AlertBox type="info" message="Pengisian self assessment Domain Perencanaan dan Insentif belum lengkap. Segera selesaikan sebelum batas waktu 31 Desember 2024." />
    </div>
  );
};

// ─── RADIO OPTIONS per indikator ─────────────────────────────────────────────
const RADIO_OPTIONS = [
  { value: "4", label: "Sangat Baik", desc: "Implementasi penuh, terdokumentasi, terverifikasi", color: "#2DBD6E", bg: "#E8F9EF" },
  { value: "3", label: "Baik", desc: "Implementasi sebagian besar berjalan dengan baik", color: "#6EB84E", bg: "#EEF6E8" },
  { value: "2", label: "Cukup", desc: "Implementasi ada namun belum optimal", color: "#F0A030", bg: "#FEF4E2" },
  { value: "1", label: "Kurang", desc: "Baru direncanakan atau implementasi sangat terbatas", color: "#E07040", bg: "#FEEDE3" },
  { value: "0", label: "Tidak Ada", desc: "Belum ada kebijakan atau implementasi sama sekali", color: "#E05252", bg: "#FDEAEA" },
];

const RadioGroup = ({ indId, value, onChange }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
    {RADIO_OPTIONS.map(opt => {
      const selected = value === opt.value;
      return (
        <label key={opt.value} style={{
          display: "flex", alignItems: "flex-start", gap: 12, cursor: "pointer",
          padding: "10px 14px", borderRadius: 10,
          border: `1.5px solid ${selected ? opt.color : COLORS.creamDark}`,
          background: selected ? opt.bg : COLORS.white,
          transition: "all .18s",
        }}>
          <div style={{
            width: 18, height: 18, borderRadius: 99, flexShrink: 0, marginTop: 2,
            border: `2px solid ${selected ? opt.color : COLORS.mist}`,
            background: selected ? opt.color : COLORS.white,
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "all .18s",
          }}>
            {selected && <div style={{ width: 6, height: 6, borderRadius: 99, background: COLORS.white }} />}
          </div>
          <input type="radio" name={`ind-${indId}`} value={opt.value}
            checked={selected} onChange={() => onChange(opt.value)}
            style={{ display: "none" }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: selected ? opt.color : COLORS.inkMid }}>
              {opt.label}
              <span style={{ marginLeft: 8, fontSize: 11, fontWeight: 400, color: COLORS.inkLight }}>
                (Skor {opt.value})
              </span>
            </div>
            <div style={{ fontSize: 11, color: COLORS.inkLight, marginTop: 2, lineHeight: 1.5 }}>{opt.desc}</div>
          </div>
        </label>
      );
    })}
  </div>
);

const EvidenceUpload = ({ indId, files, onAdd, onRemove }) => {
  const handleChange = (e) => {
    const newFiles = Array.from(e.target.files).map(f => ({ name: f.name, size: f.size, id: Date.now() + Math.random() }));
    newFiles.forEach(f => onAdd(indId, f));
    e.target.value = "";
  };
  return (
    <div>
      <div style={{
        border: `2px dashed ${COLORS.mist}`, borderRadius: 10, padding: "14px 16px",
        display: "flex", alignItems: "center", gap: 12, background: "#FBFAF8",
        cursor: "pointer", transition: "border-color .18s",
      }}
        onMouseEnter={e => e.currentTarget.style.borderColor = COLORS.teal}
        onMouseLeave={e => e.currentTarget.style.borderColor = COLORS.mist}
      >
        <span style={{ fontSize: 20 }}>📎</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.ink }}>Upload Bukti / Evidence</div>
          <div style={{ fontSize: 11, color: COLORS.inkLight }}>PDF, XLSX, PNG, JPG — maks. 10MB per file</div>
        </div>
        <label style={{
          padding: "6px 14px", borderRadius: 8, background: COLORS.creamDark,
          fontSize: 12, fontWeight: 600, color: COLORS.inkMid, cursor: "pointer",
        }}>
          Pilih File
          <input type="file" multiple accept=".pdf,.xlsx,.png,.jpg,.jpeg" onChange={handleChange} style={{ display: "none" }} />
        </label>
      </div>
      {files.length > 0 && (
        <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 6 }}>
          {files.map(f => (
            <div key={f.id} style={{
              display: "flex", alignItems: "center", gap: 8, padding: "6px 10px",
              borderRadius: 8, background: "#E8F9EF", border: `1px solid ${COLORS.green}40`,
            }}>
              <span style={{ fontSize: 13 }}>📄</span>
              <span style={{ flex: 1, fontSize: 12, color: COLORS.inkMid, fontWeight: 500 }}>{f.name}</span>
              <span style={{ fontSize: 11, color: COLORS.inkLight }}>{f.size ? `${(f.size / 1024).toFixed(0)} KB` : ""}</span>
              <button onClick={() => onRemove(indId, f.id)} style={{
                fontSize: 13, color: COLORS.red, fontWeight: 700, lineHeight: 1,
              }}>✕</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const SelfAssessmentFormPage = () => {
  const [activeDomain, setActiveDomain] = useState(0);
  const [answers, setAnswers] = useState({});      // { indId: "0"|"1"|"2"|"3"|"4" }
  const [keterangan, setKeterangan] = useState({}); // { indId: string }
  const [evidences, setEvidences] = useState({});   // { indId: [{name,size,id}] }
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState({});

  const domainIndicators = {
    Sosial: MOCK.indicators_list.filter(i => i.domain === "Sosial"),
    Ekonomi: MOCK.indicators_list.filter(i => i.domain === "Ekonomi"),
    Lingkungan: MOCK.indicators_list.filter(i => i.domain === "Lingkungan"),
    Perencanaan: MOCK.indicators_list.filter(i => i.domain === "Perencanaan"),
    Insentif: MOCK.indicators_list.filter(i => i.domain === "Insentif"),
  };
  const domainKeys = Object.keys(domainIndicators);
  const currentInds = domainIndicators[domainKeys[activeDomain]];

  const handleRadio = (indId, val) => {
    setAnswers(a => ({ ...a, [indId]: val }));
    setErrors(e => ({ ...e, [indId]: false }));
  };

  const handleKeterangan = (indId, val) => setKeterangan(k => ({ ...k, [indId]: val }));

  const addEvidence = (indId, file) => setEvidences(ev => ({ ...ev, [indId]: [...(ev[indId] || []), file] }));
  const removeEvidence = (indId, fileId) => setEvidences(ev => ({ ...ev, [indId]: (ev[indId] || []).filter(f => f.id !== fileId) }));

  const handleSave = () => {
    const newErrors = {};
    currentInds.forEach(ind => { if (!answers[ind.id]) newErrors[ind.id] = true; });
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  // Progress for current domain
  const answered = currentInds.filter(i => answers[i.id]).length;
  const total = currentInds.length;

  // Overall domain completion dots
  const domainProgress = domainKeys.map(dk => {
    const inds = domainIndicators[dk];
    const done = inds.filter(i => answers[i.id]).length;
    return { done, total: inds.length, pct: Math.round((done / inds.length) * 100) };
  });

  return (
    <div className="fade-in">
      <PageHeader
        title="Form Self Assessment 2024"
        subtitle="Pilih jawaban untuk setiap indikator. Upload bukti dan keterangan bersifat opsional."
      />
      <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 20, alignItems: "start" }}>

        {/* ── Left: Domain Nav ── */}
        <div style={{ position: "sticky", top: 76 }}>
          <Card style={{ padding: 12, marginBottom: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.inkLight, letterSpacing: .5, marginBottom: 10, paddingLeft: 4 }}>DOMAIN</div>
            {domainKeys.map((d, i) => {
              const dp = domainProgress[i];
              const active = activeDomain === i;
              return (
                <button key={d} onClick={() => setActiveDomain(i)} style={{
                  width: "100%", padding: "10px 12px", borderRadius: 9, marginBottom: 4,
                  background: active ? COLORS.tealLight : "transparent",
                  color: active ? COLORS.white : COLORS.inkMid,
                  fontWeight: active ? 600 : 400, fontSize: 13, textAlign: "left",
                  display: "flex", flexDirection: "column", gap: 5,
                  border: active ? "none" : `1.5px solid transparent`,
                  transition: "all .18s",
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span>{d}</span>
                    <span style={{ fontSize: 11, opacity: .7 }}>{dp.done}/{dp.total}</span>
                  </div>
                  <div style={{ height: 3, borderRadius: 99, background: active ? "rgba(255,255,255,.2)" : COLORS.creamDark, overflow: "hidden" }}>
                    <div style={{ width: `${dp.pct}%`, height: "100%", background: active ? COLORS.teal : COLORS.teal, borderRadius: 99, transition: "width .4s" }} />
                  </div>
                </button>
              );
            })}
          </Card>

          {/* Legend */}
          <Card style={{ padding: 14 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.inkLight, letterSpacing: .5, marginBottom: 10 }}>KETERANGAN SKOR</div>
            {RADIO_OPTIONS.map(o => (
              <div key={o.value} style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 6 }}>
                <div style={{ width: 8, height: 8, borderRadius: 99, background: o.color, flexShrink: 0 }} />
                <span style={{ fontSize: 11, color: COLORS.inkMid }}><strong>{o.value}</strong> — {o.label}</span>
              </div>
            ))}
          </Card>
        </div>

        {/* ── Right: Indicator Cards ── */}
        <div>
          {/* Domain header + progress */}
          <Card style={{ marginBottom: 16, padding: "14px 20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: COLORS.ink }}>Domain {domainKeys[activeDomain]}</h3>
                <div style={{ fontSize: 12, color: COLORS.inkLight, marginTop: 2 }}>{answered} dari {total} indikator dijawab</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 22, fontWeight: 700, color: answered === total ? COLORS.green : COLORS.amber, fontFamily: "'Playfair Display', serif" }}>
                  {Math.round((answered / total) * 100)}%
                </div>
                <div style={{ fontSize: 11, color: COLORS.inkLight }}>Selesai</div>
              </div>
            </div>
            <div style={{ marginTop: 10, height: 5, borderRadius: 99, background: COLORS.creamDark, overflow: "hidden" }}>
              <div style={{ width: `${(answered / total) * 100}%`, height: "100%", background: answered === total ? COLORS.green : COLORS.teal, borderRadius: 99, transition: "width .4s" }} />
            </div>
          </Card>

          {/* Each indicator */}
          {currentInds.map((ind, idx) => {
            const hasError = errors[ind.id];
            const isAnswered = !!answers[ind.id];
            return (
              <div key={ind.id} className="fade-up" style={{ animationDelay: `${idx * 0.04}s` }}>
                <Card style={{
                  marginBottom: 16,
                  border: hasError ? `2px solid ${COLORS.red}` : isAnswered ? `2px solid ${COLORS.teal}40` : `2px solid transparent`,
                  transition: "border-color .2s",
                }}>
                  {/* Indicator header */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16, paddingBottom: 14, borderBottom: `1px solid ${COLORS.creamDark}` }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                        <span style={{
                          width: 22, height: 22, borderRadius: 6, background: COLORS.ink,
                          color: COLORS.teal, fontSize: 11, fontWeight: 700,
                          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                        }}>{idx + 1}</span>
                        <h4 style={{ fontSize: 14, fontWeight: 700, color: COLORS.ink, lineHeight: 1.35 }}>{ind.label}</h4>
                      </div>
                      <div style={{ display: "flex", gap: 10, marginLeft: 30 }}>
                        <span style={{ fontSize: 11, color: COLORS.inkLight }}>Domain: <strong>{ind.domain}</strong></span>
                        <span style={{ fontSize: 11, color: COLORS.inkLight }}>Bobot: <strong>{(ind.bobot * 100).toFixed(0)}%</strong></span>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 6, alignItems: "center", flexShrink: 0, marginLeft: 12 }}>
                      {isAnswered && (
                        <span style={{ fontSize: 11, fontWeight: 600, color: COLORS.green }}>✓ Dijawab</span>
                      )}
                      {hasError && (
                        <span style={{ fontSize: 11, fontWeight: 600, color: COLORS.red }}>⚠ Wajib diisi</span>
                      )}
                    </div>
                  </div>

                  {/* ① Radio Group — WAJIB */}
                  <div style={{ marginBottom: 18 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.ink }}>Pilih Jawaban</span>
                      <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 99, background: COLORS.ink, color: COLORS.teal, fontWeight: 700 }}>WAJIB</span>
                    </div>
                    <RadioGroup indId={ind.id} value={answers[ind.id] || ""} onChange={val => handleRadio(ind.id, val)} />
                  </div>

                  {/* ② Evidence Upload — OPSIONAL */}
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.ink }}>Upload Bukti / Evidence</span>
                      <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 99, background: COLORS.creamDark, color: COLORS.inkLight, fontWeight: 600 }}>OPSIONAL</span>
                    </div>
                    <EvidenceUpload
                      indId={ind.id}
                      files={evidences[ind.id] || []}
                      onAdd={addEvidence}
                      onRemove={removeEvidence}
                    />
                  </div>

                  {/* ③ Keterangan Tambahan — OPSIONAL */}
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.ink }}>Keterangan Tambahan</span>
                      <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 99, background: COLORS.creamDark, color: COLORS.inkLight, fontWeight: 600 }}>OPSIONAL</span>
                    </div>
                    <textarea
                      placeholder="Tuliskan konteks, penjelasan, atau catatan tambahan terkait indikator ini..."
                      value={keterangan[ind.id] || ""}
                      onChange={e => handleKeterangan(ind.id, e.target.value)}
                      rows={3}
                      style={{
                        width: "100%", padding: "10px 12px", borderRadius: 10,
                        border: `1.5px solid ${COLORS.mist}`, background: COLORS.white,
                        fontSize: 13, color: COLORS.ink, resize: "vertical", outline: "none",
                        lineHeight: 1.6, transition: "border-color .2s",
                        fontFamily: "'DM Sans', sans-serif",
                      }}
                      onFocus={e => e.target.style.borderColor = COLORS.teal}
                      onBlur={e => e.target.style.borderColor = COLORS.mist}
                    />
                  </div>
                </Card>
              </div>
            );
          })}

          {/* Domain action bar */}
          <Card style={{ padding: "14px 20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontSize: 13, color: COLORS.inkLight }}>
                {answered < total
                  ? <span style={{ color: COLORS.amber }}>⚠ {total - answered} indikator belum dijawab</span>
                  : <span style={{ color: COLORS.green }}>✓ Semua indikator domain ini telah dijawab</span>}
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <Button variant="secondary" onClick={handleSave}
                  icon={saved
                    ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                    : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
                  }
                  style={saved ? { background: "#E8F9EF", color: COLORS.green, border: `1px solid ${COLORS.green}30` } : {}}>
                  {saved ? "Tersimpan!" : "Simpan Draft"}
                </Button>
                <Button variant="primary" onClick={handleSave}
                  icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>}
                  style={{ flexDirection: "row-reverse" }}>
                  Submit Domain
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

const SelfAssessmentSummaryPage = () => {
  const { navigate } = useNav();
  return (
    <div className="fade-in">
      <PageHeader title="Ringkasan Self Assessment" subtitle="Tinjauan semua indikator sebelum submit final"
        actions={[
          <Button key="1" onClick={() => navigate("self-assessment/form")} variant="ghost"
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>}>
            Edit
          </Button>,
          <Button key="2" variant="primary"
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}>
            Submit Final
          </Button>,
        ]} />
      <Card>
        <Table
          headers={["#", "Domain", "Indikator", "Nilai", "Bobot", "Status"]}
          rows={MOCK.indicators_list.map(i => [
            i.id, i.domain, i.label,
            <strong key="v" style={{ color: scoreColor(i.nilai) }}>{i.nilai}</strong>,
            `${(i.bobot * 100).toFixed(0)}%`,
            <StatusBadge key="s" status={i.status} />,
          ])}
        />
      </Card>
    </div>
  );
};

// ─── PAGE: EVALUATION ─────────────────────────────────────────────────────────
const EvaluationPage = () => (
  <div className="fade-in">
    <PageHeader title="Hasil Evaluasi Kinerja" subtitle="Penilaian komprehensif capaian KDSD tahun 2024" />
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
      {[
        { label: "Skor Total", value: "72.4", sub: "Kategori: Sedang", color: COLORS.amber },
        { label: "Peringkat Nasional", value: "#47", sub: "dari 514 Kabupaten/Kota", color: COLORS.ink },
        { label: "Peningkatan YoY", value: "+3.4", sub: "dari 69.0 (2023)", color: COLORS.green },
      ].map((s, i) => <Card key={i} style={{ textAlign: "center" }}><Stat {...s} /></Card>)}
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
      <Card>
        <h3 style={{ fontSize: 15, fontWeight: 600, color: COLORS.ink, marginBottom: 16 }}>Radar Domain</h3>
        <div style={{ display: "flex", justifyContent: "center" }}>
          <RadarChart data={MOCK.domains} />
        </div>
      </Card>
      <Card>
        <h3 style={{ fontSize: 15, fontWeight: 600, color: COLORS.ink, marginBottom: 16 }}>Perbandingan Antar Tahun</h3>
        <LineChart data={MOCK.trendData} />
        <div style={{ marginTop: 16 }}>
          {MOCK.domains.map(d => (
            <div key={d.id} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <div style={{ width: 8, height: 8, borderRadius: 99, background: d.color }} />
              <span style={{ fontSize: 12, flex: 1, color: COLORS.inkMid }}>{d.label}</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: d.color }}>{d.score}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>

    <Card style={{ marginBottom: 20 }}>
      <h3 style={{ fontSize: 15, fontWeight: 600, color: COLORS.ink, marginBottom: 16 }}>Performa Indikator Detail</h3>
      <Table
        headers={["Domain", "Indikator", "Skor", "Status", "Bobot"]}
        rows={MOCK.indicators_list.map(i => [
          i.domain, i.label,
          <div key="s" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 50, height: 6, borderRadius: 99, background: COLORS.creamDark, overflow: "hidden" }}>
              <div style={{ width: `${i.nilai}%`, height: "100%", background: scoreColor(i.nilai) }} />
            </div>
            <span style={{ fontWeight: 600, color: scoreColor(i.nilai) }}>{i.nilai}</span>
          </div>,
          <StatusBadge key="b" status={i.status} />,
          `${(i.bobot * 100).toFixed(0)}%`,
        ])}
      />
    </Card>

    <Card>
      <h3 style={{ fontSize: 15, fontWeight: 600, color: COLORS.ink, marginBottom: 12 }}>🤖 Rekomendasi AI</h3>
      <AlertBox type="info" message="Analisis AI sedang diproses. Rekomendasi akan tersedia setelah semua indikator diverifikasi." />
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {[
          "Prioritaskan peningkatan indikator Pendapatan Petani Kecil melalui program pendampingan intensif.",
          "Integrasikan RTRW-RPJMD dengan peta kawasan komoditas berkelanjutan.",
          "Tingkatkan program insentif fiskal hijau untuk menarik investasi ramah lingkungan.",
        ].map((r, i) => (
          <div key={i} style={{ display: "flex", gap: 10, padding: "10px 14px", background: COLORS.creamDark, borderRadius: 10 }}>
            <span style={{ color: COLORS.teal, fontWeight: 700 }}>→</span>
            <span style={{ fontSize: 13, color: COLORS.inkMid }}>{r}</span>
          </div>
        ))}
      </div>
    </Card>
  </div>
);

// ─── PAGE: ANALYTICS ──────────────────────────────────────────────────────────
const AnalyticsPage = () => {
  const [yearFilter, setYearFilter] = useState("2024");
  const [domainFilter, setDomainFilter] = useState("all");

  return (
    <div className="fade-in">
      <PageHeader title="Dashboard Analitik" subtitle="Visualisasi data dan tren capaian KDSD"
        actions={[<Button key="1" variant="ghost"
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>}>
          Export Data
        </Button>]} />

      {/* Filters */}
      <Card style={{ marginBottom: 20, padding: 16 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: COLORS.inkMid }}>Filter:</span>
          <select value={yearFilter} onChange={e => setYearFilter(e.target.value)} style={{ padding: "6px 10px", borderRadius: 8, border: `1.5px solid ${COLORS.mist}`, fontSize: 13 }}>
            {["2024","2023","2022","2021","2020"].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <select value={domainFilter} onChange={e => setDomainFilter(e.target.value)} style={{ padding: "6px 10px", borderRadius: 8, border: `1.5px solid ${COLORS.mist}`, fontSize: 13 }}>
            <option value="all">Semua Domain</option>
            {MOCK.domains.map(d => <option key={d.id} value={d.id}>{d.label}</option>)}
          </select>
        </div>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
        <Card>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: COLORS.ink, marginBottom: 16 }}>Bar Chart — Skor Domain</h3>
          <BarChart data={MOCK.domains} />
        </Card>
        <Card>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: COLORS.ink, marginBottom: 12 }}>Line Chart — Tren 5 Tahun</h3>
          <LineChart data={MOCK.trendData} />
        </Card>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <Card>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: COLORS.ink, marginBottom: 16 }}>Pie Chart — Distribusi Status</h3>
          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <PieChart data={[
              { val: MOCK.indicators.hijau, color: COLORS.green },
              { val: MOCK.indicators.kuning, color: COLORS.amber },
              { val: MOCK.indicators.merah, color: COLORS.red },
            ]} />
            <div>
              {[["Hijau", MOCK.indicators.hijau, COLORS.green], ["Kuning", MOCK.indicators.kuning, COLORS.amber], ["Merah", MOCK.indicators.merah, COLORS.red]].map(([l, v, c]) => (
                <div key={l} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 99, background: c }} />
                  <span style={{ fontSize: 13, color: COLORS.inkMid }}>{l}:</span>
                  <strong style={{ color: c }}>{v}</strong>
                </div>
              ))}
            </div>
          </div>
        </Card>
        <Card>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: COLORS.ink, marginBottom: 12 }}>Radar Chart — Domain</h3>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <RadarChart data={MOCK.domains} />
          </div>
        </Card>
      </div>
    </div>
  );
};

// ─── PAGE: REPORT ─────────────────────────────────────────────────────────────
const ReportPage = () => (
  <div className="fade-in">
    <PageHeader title="Laporan KDSD 2024" subtitle="Laporan eksekutif komprehensif siap cetak"
      actions={[
        <Button key="1" variant="primary"
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>}>
          Download PDF
        </Button>,
        <Button key="2" variant="ghost"
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>}>
          Download Excel
        </Button>,
      ]} />

    <Card style={{ marginBottom: 20 }}>
      <h3 style={{  fontSize: 18, color: COLORS.ink, marginBottom: 12 }}>
        1. Ringkasan Eksekutif
      </h3>
      <p style={{ fontSize: 13, color: COLORS.inkMid, lineHeight: 1.8 }}>
        Kabupaten Kutai Kartanegara pada tahun penilaian 2024 memperoleh skor KDSD sebesar <strong>72.4 / 100</strong> dengan
        kategori <strong style={{ color: COLORS.amber }}>Sedang</strong>. Penilaian ini mencakup 5 domain utama yaitu Sosial,
        Ekonomi, Lingkungan, Perencanaan, dan Insentif dengan total 32 indikator terukur. Terdapat peningkatan signifikan
        sebesar 3.4 poin dibandingkan tahun sebelumnya (69.0), yang menunjukkan komitmen kabupaten terhadap agenda pembangunan berkelanjutan.
      </p>
    </Card>

    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 20 }}>
      {[
        { label: "Skor Total", value: "72.4 / 100", color: COLORS.teal },
        { label: "Status", value: "Sedang", color: COLORS.amber },
        { label: "Tahun", value: "2024", color: COLORS.ink },
      ].map((s, i) => <Card key={i} style={{ textAlign: "center", padding: 16 }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: s.color, fontFamily: "'Playfair Display', serif" }}>{s.value}</div>
        <div style={{ fontSize: 12, color: COLORS.inkLight, marginTop: 4 }}>{s.label}</div>
      </Card>)}
    </div>

    <Card style={{ marginBottom: 20 }}>
      <h3 style={{  fontSize: 16, color: COLORS.ink, marginBottom: 16 }}>
        3. Skor per Domain
      </h3>
      <BarChart data={MOCK.domains} />
    </Card>

    <Card style={{ marginBottom: 20 }}>
      <h3 style={{  fontSize: 16, color: COLORS.ink, marginBottom: 16 }}>
        4. Tabel Indikator Lengkap
      </h3>
      <Table
        headers={["No.", "Domain", "Indikator", "Nilai", "Status", "Bobot"]}
        rows={MOCK.indicators_list.map(i => [
          i.id, i.domain, i.label,
          <strong key="v" style={{ color: scoreColor(i.nilai) }}>{i.nilai}</strong>,
          <StatusBadge key="s" status={i.status} />,
          `${(i.bobot * 100).toFixed(0)}%`,
        ])}
      />
    </Card>

    <Card>
      <h3 style={{  fontSize: 16, color: COLORS.ink, marginBottom: 16 }}>
        5. Rekomendasi Strategis
      </h3>
      {[
        { no: "01", domain: "Ekonomi", rec: "Intensifkan program peningkatan pendapatan petani kecil melalui koperasi dan akses pasar langsung." },
        { no: "02", domain: "Perencanaan", rec: "Percepat integrasi RTRW dengan RPJMD dalam kerangka pembangunan rendah karbon." },
        { no: "03", domain: "Insentif", rec: "Kembangkan regulasi insentif fiskal bagi pelaku usaha yang memenuhi standar keberlanjutan." },
      ].map(r => (
        <div key={r.no} style={{ display: "flex", gap: 16, padding: "14px 0", borderBottom: `1px solid ${COLORS.creamDark}` }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: COLORS.ink, color: COLORS.teal, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13, flexShrink: 0 }}>{r.no}</div>
          <div>
            <Badge label={r.domain} color={COLORS.teal} bg={COLORS.creamDark} />
            <p style={{ fontSize: 13, color: COLORS.inkMid, marginTop: 6, lineHeight: 1.6 }}>{r.rec}</p>
          </div>
        </div>
      ))}
    </Card>
  </div>
);

// ─── PAGE: COMMODITY ──────────────────────────────────────────────────────────
const CommodityPage = () => {
  const { navigate } = useNav();
  return (
    <div className="fade-in">
      <PageHeader title="Transformasi Komoditas" subtitle="Monitoring rantai pasok komoditas lokal berkelanjutan" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16 }}>
        {MOCK.commodities.map(c => (
          <Card key={c.id} style={{ cursor: "pointer", transition: "transform .2s" }}
            onMouseEnter={e => e.currentTarget.style.transform = "translateY(-3px)"}
            onMouseLeave={e => e.currentTarget.style.transform = "none"}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
              <span style={{ fontSize: 32 }}>{c.icon}</span>
              <Badge label={`Risiko: ${c.risk}`} color={c.risk === "Tinggi" ? COLORS.red : c.risk === "Sedang" ? COLORS.amber : COLORS.green}
                bg={c.risk === "Tinggi" ? "#FDEAEA" : c.risk === "Sedang" ? "#FEF4E2" : "#E8F9EF"} />
            </div>
            <h3 style={{ fontWeight: 700, fontSize: 15, color: COLORS.ink, marginBottom: 4 }}>{c.label}</h3>
            <div style={{ fontSize: 12, color: COLORS.inkLight, marginBottom: 12 }}>Luas area: {c.area}</div>
            <div style={{ marginBottom: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 11, color: COLORS.inkLight }}>Sustainability Score</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: scoreColor(c.score) }}>{c.score}</span>
              </div>
              <div style={{ height: 6, background: COLORS.creamDark, borderRadius: 99, overflow: "hidden" }}>
                <div style={{ width: `${c.score}%`, height: "100%", background: scoreColor(c.score), borderRadius: 99 }} />
              </div>
            </div>
            <Button variant="tonal" size="sm" onClick={() => navigate(`commodity/${c.id}`)}
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>}
              style={{ width: "100%", marginTop: 4, flexDirection: "row-reverse" }}>
              Detail
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
};

const CommodityDetailPage = ({ id }) => {
  const c = MOCK.commodities.find(x => x.id === id) || MOCK.commodities[0];
  return (
    <div className="fade-in">
      <PageHeader title={`${c.icon} ${c.label}`} subtitle={`Detail komoditas · Luas area: ${c.area}`} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
        <Card>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: COLORS.ink, marginBottom: 12 }}>Informasi Umum</h3>
          {[["Luas Area", c.area], ["Sustainability Score", c.score], ["Level Risiko Deforestasi", c.risk], ["Tahun Data", "2024"]].map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${COLORS.creamDark}` }}>
              <span style={{ fontSize: 13, color: COLORS.inkLight }}>{k}</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: COLORS.ink }}>{v}</span>
            </div>
          ))}
        </Card>
        <Card>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: COLORS.ink, marginBottom: 12 }}>Tren Skor</h3>
          <LineChart data={[{year:"2020",score:55},{year:"2021",score:60},{year:"2022",score:65},{year:"2023",score:70},{year:"2024",score:c.score}]} />
        </Card>
      </div>
      <Card>
        <h3 style={{ fontSize: 15, fontWeight: 600, color: COLORS.ink, marginBottom: 16 }}>Upload Bukti / Evidence</h3>
        <div style={{ border: `2px dashed ${COLORS.mist}`, borderRadius: 12, padding: "30px 20px", textAlign: "center", color: COLORS.inkLight }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>📎</div>
          <div style={{ fontSize: 13 }}>Drag & drop file atau <span style={{ color: COLORS.teal, fontWeight: 600, cursor: "pointer" }}>pilih dari komputer</span></div>
          <div style={{ fontSize: 11, marginTop: 6 }}>Mendukung: PDF, XLSX, PNG, JPG (maks. 10MB)</div>
        </div>
      </Card>
    </div>
  );
};

// ─── PAGE: COLLABORATION ──────────────────────────────────────────────────────
const CollaborationPage = () => {
  const { navigate } = useNav();
  return (
    <div className="fade-in">
      <PageHeader title="Kolaborasi Multipihak" subtitle="Diskusi, verifikasi, dan catatan indikator bersama" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
        {[{ label: "Diskusi Aktif", value: 3 }, { label: "Pending Verifikasi", value: 2 }, { label: "Disetujui", value: 8 }].map((s, i) => (
          <Card key={i} style={{ textAlign: "center" }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: COLORS.ink, fontFamily: "'Playfair Display', serif" }}>{s.value}</div>
            <div style={{ fontSize: 12, color: COLORS.inkLight, marginTop: 4 }}>{s.label}</div>
          </Card>
        ))}
      </div>

      <Card>
        <h3 style={{ fontSize: 15, fontWeight: 600, color: COLORS.ink, marginBottom: 16 }}>Diskusi Indikator</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {MOCK.discussions.map(d => (
            <div key={d.id} style={{ padding: 16, borderRadius: 12, border: `1.5px solid ${COLORS.creamDark}`,
              display: "flex", alignItems: "center", gap: 16, cursor: "pointer", transition: "all .2s",
              background: COLORS.white,
            }}
              onClick={() => navigate(`collaboration/${d.id}`)}
              onMouseEnter={e => e.currentTarget.style.borderColor = COLORS.teal}
              onMouseLeave={e => e.currentTarget.style.borderColor = COLORS.creamDark}
            >
              <div style={{ fontSize: 28 }}>💬</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 13, color: COLORS.ink }}>{d.indicator}</div>
                <div style={{ fontSize: 11, color: COLORS.inkLight, marginTop: 2 }}>Domain: {d.domain} · {d.comments} komentar</div>
              </div>
              <Badge label={d.status} color={d.status === "Disetujui" ? COLORS.green : d.status === "Pending" ? COLORS.amber : COLORS.teal}
                bg={d.status === "Disetujui" ? "#E8F9EF" : d.status === "Pending" ? "#FEF4E2" : COLORS.creamDark} />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

const CollaborationDetailPage = ({ id }) => {
  const disc = MOCK.discussions.find(d => d.id === +id) || MOCK.discussions[0];
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState([
    { author: "Siti Rahayu", role: "Verifikator", time: "2 jam lalu", text: "Mohon dilampirkan data peta tutupan hutan terbaru dari KLHK." },
    { author: "Andi Wirawan", role: "Admin Kab.", time: "1 jam lalu", text: "Data sudah diunggah. Silakan ditinjau." },
  ]);
  return (
    <div className="fade-in">
      <PageHeader title={disc.indicator} subtitle={`Domain ${disc.domain} · Diskusi Verifikasi`} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 20 }}>
        <div>
          <Card style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, color: COLORS.ink, marginBottom: 16 }}>Thread Diskusi</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
              {comments.map((c, i) => (
                <div key={i} style={{ padding: 14, borderRadius: 12, background: COLORS.creamDark }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ fontWeight: 600, fontSize: 13, color: COLORS.ink }}>{c.author}</span>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <Badge label={c.role} />
                      <span style={{ fontSize: 11, color: COLORS.inkLight }}>{c.time}</span>
                    </div>
                  </div>
                  <p style={{ fontSize: 13, color: COLORS.inkMid, lineHeight: 1.6 }}>{c.text}</p>
                </div>
              ))}
            </div>
            <div>
              <FormField label="Tambah Komentar" type="textarea" value={comment} onChange={e => setComment(e.target.value)} />
              <Button variant="primary" size="sm"
                icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>}
                onClick={() => { if (comment) { setComments(prev => [...prev, { author: "Anda", role: "Admin Kab.", time: "baru saja", text: comment }]); setComment(""); } }}>
                Kirim Komentar
              </Button>
            </div>
          </Card>
        </div>

        <div>
          <Card style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: COLORS.ink, marginBottom: 12 }}>Status Verifikasi</h3>
            <Badge label={disc.status} color={disc.status === "Disetujui" ? COLORS.green : COLORS.amber}
              bg={disc.status === "Disetujui" ? "#E8F9EF" : "#FEF4E2"} />
            <div style={{ marginTop: 12 }}>
              <Button variant="success" size="sm" style={{ width: "100%", justifyContent: "center", marginBottom: 8 }}
                icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}>
                Setujui
              </Button>
              <Button variant="dangerSolid" size="sm" style={{ width: "100%", justifyContent: "center" }}
                icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>}>
                Tolak
              </Button>
            </div>
          </Card>
          <Card>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: COLORS.ink, marginBottom: 12 }}>Upload Dokumen</h3>
            <div style={{ border: `2px dashed ${COLORS.mist}`, borderRadius: 10, padding: 20, textAlign: "center", color: COLORS.inkLight }}>
              <div>📎</div>
              <div style={{ fontSize: 12, marginTop: 4 }}>Drag & drop atau klik</div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

// ─── PAGE: USERS ──────────────────────────────────────────────────────────────
const UsersPage = () => {
  const [showForm, setShowForm] = useState(false);
  return (
    <div className="fade-in">
      <PageHeader title="Manajemen Pengguna" subtitle="Kelola akun dan peran pengguna sistem"
        actions={[<Button key="1" variant="primary" onClick={() => setShowForm(true)}
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>}>
          Tambah Pengguna
        </Button>]} />
      {showForm && (
        <Card style={{ marginBottom: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: COLORS.ink, marginBottom: 16 }}>Tambah Pengguna Baru</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <FormField label="Nama Lengkap" value="" onChange={() => {}} />
            <FormField label="Email" type="email" value="" onChange={() => {}} />
            <FormField label="Role" type="select" value="admin_kabupaten" onChange={() => {}} options={[
              { value: "admin_kabupaten", label: "Admin Kabupaten" },
              { value: "verifikator", label: "Verifikator" },
              { value: "superadmin", label: "Superadmin" },
            ]} />
            <FormField label="Status" type="select" value="aktif" onChange={() => {}} options={[{ value: "aktif", label: "Aktif" }, { value: "nonaktif", label: "Nonaktif" }]} />
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Button variant="secondary" onClick={() => setShowForm(false)}>Batal</Button>
            <Button variant="primary"
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/></svg>}>
              Simpan
            </Button>
          </div>
        </Card>
      )}
      <Card>
        <Table
          headers={["No.", "Nama", "Email", "Role", "Status", "Aksi"]}
          rows={MOCK.users.map(u => [
            u.id, u.name, u.email,
            <Badge key="r" label={u.role} />,
            <Badge key="s" label={u.status} color={u.status === "Aktif" ? COLORS.green : COLORS.red} bg={u.status === "Aktif" ? "#E8F9EF" : "#FDEAEA"} />,
            <div key="a" style={{ display: "flex", gap: 6 }}>
              <Button variant="tonal" size="sm"
                icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>}>
                Edit
              </Button>
              <Button variant="danger" size="sm"
                icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>}>
                Hapus
              </Button>
            </div>,
          ])}
        />
      </Card>
    </div>
  );
};

// ─── PAGE: ADMIN - INDIKATOR CONFIG ──────────────────────────────────────────
const AdminIndikatorPage = () => (
  <div className="fade-in">
    <PageHeader title="Konfigurasi Indikator" subtitle="Edit bobot, deskripsi, dan aturan penilaian indikator"
      actions={[<Button key="1" variant="primary"
        icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>}>
        Tambah Indikator
      </Button>]} />
    <Card>
      <Table
        headers={["#", "Domain", "Indikator", "Bobot (%)", "Tipe Input", "Aksi"]}
        rows={MOCK.indicators_list.map(i => [
          i.id, i.domain, i.label,
          <div key="b" style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <input type="number" defaultValue={(i.bobot * 100).toFixed(0)} style={{ width: 50, padding: "4px 6px", borderRadius: 6, border: `1px solid ${COLORS.mist}`, fontSize: 12 }} />
            <span style={{ fontSize: 11, color: COLORS.inkLight }}>%</span>
          </div>,
          <select key="t" defaultValue="angka" style={{ fontSize: 12, padding: "4px 6px", borderRadius: 6, border: `1px solid ${COLORS.mist}` }}>
            <option value="angka">Angka</option>
            <option value="persentase">Persentase</option>
            <option value="boolean">Ya/Tidak</option>
          </select>,
          <div key="a" style={{ display: "flex", gap: 6 }}>
            <Button variant="tonal" size="sm"
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>}>
              Edit
            </Button>
            <Button variant="danger" size="sm"
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg>}>
              Hapus
            </Button>
          </div>,
        ])}
      />
    </Card>
  </div>
);

// ─── PAGE: ADMIN - LOG ────────────────────────────────────────────────────────
const AdminLogPage = () => {
  const [userFilter, setUserFilter] = useState("all");
  return (
    <div className="fade-in">
      <PageHeader title="Log Aktivitas" subtitle="Riwayat semua aktivitas pengguna dalam sistem" />
      <Card style={{ marginBottom: 16, padding: 14 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: COLORS.inkMid }}>Filter Pengguna:</span>
          <select value={userFilter} onChange={e => setUserFilter(e.target.value)} style={{ padding: "6px 10px", borderRadius: 8, border: `1.5px solid ${COLORS.mist}`, fontSize: 13 }}>
            <option value="all">Semua</option>
            {MOCK.users.map(u => <option key={u.id} value={u.name}>{u.name}</option>)}
          </select>
        </div>
      </Card>
      <Card>
        <Table
          headers={["#", "Pengguna", "Aksi", "Timestamp", "IP Address"]}
          rows={MOCK.logs.map(l => [
            l.id,
            l.user,
            <Badge key="a" label={l.action} color={COLORS.inkMid} bg={COLORS.creamDark} />,
            <span key="t" style={{ fontFamily: "'DM Mono', monospace", fontSize: 12 }}>{l.timestamp}</span>,
            <span key="ip" style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: COLORS.inkLight }}>{l.ip}</span>,
          ])}
        />
      </Card>
    </div>
  );
};

// ─── PAGE: PROFILE ────────────────────────────────────────────────────────────
const ProfilePage = () => {
  const { user } = useAuth();
  return (
    <div className="fade-in">
      <PageHeader title="Profil Akun" subtitle="Kelola informasi akun dan keamanan" />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <Card>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24 }}>
            <div style={{ width: 60, height: 60, borderRadius: 99, background: COLORS.ink, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, color: COLORS.teal, fontWeight: 700 }}>
              {user.name[0]}
            </div>
            <div>
              <h3 style={{  fontSize: 18, color: COLORS.ink }}>{user.name}</h3>
              <Badge label={user.role.replace("_", " ").toUpperCase()} />
            </div>
          </div>
          <FormField label="Nama Lengkap" value={user.name} onChange={() => {}} />
          <FormField label="Email" type="email" value={user.email} onChange={() => {}} />
          <FormField label="Organisasi / Kabupaten" value={user.kabupaten} onChange={() => {}} />
          <FormField label="Peran (readonly)" value={user.role} onChange={() => {}} />
          <Button variant="primary"
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/></svg>}>
            Simpan Perubahan
          </Button>
        </Card>
        <Card>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: COLORS.ink, marginBottom: 20 }}>Ubah Password</h3>
          <FormField label="Password Saat Ini" type="password" value="" onChange={() => {}} />
          <FormField label="Password Baru" type="password" value="" onChange={() => {}} />
          <FormField label="Konfirmasi Password Baru" type="password" value="" onChange={() => {}} />
          <Button variant="primary"
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>}>
            Update Password
          </Button>
        </Card>
      </div>
    </div>
  );
};

// ─── PAGE: SETTINGS ───────────────────────────────────────────────────────────
const SettingsPage = () => (
  <div className="fade-in">
    <PageHeader title="Pengaturan Sistem" subtitle="Konfigurasi global platform KDSD" />
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
      <Card>
        <h3 style={{ fontSize: 15, fontWeight: 600, color: COLORS.ink, marginBottom: 20 }}>Konfigurasi Umum</h3>
        <FormField label="Tahun Aktif" type="select" value="2024" onChange={() => {}} options={[{ value: "2024", label: "2024" }, { value: "2025", label: "2025" }]} />
        <FormField label="Nama Platform" value="KDSD — Sistem Monitor Kebijakan Daerah" onChange={() => {}} />
        <Button variant="primary"
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/></svg>}>
          Simpan Konfigurasi
        </Button>
      </Card>
      <Card>
        <h3 style={{ fontSize: 15, fontWeight: 600, color: COLORS.ink, marginBottom: 20 }}>Threshold Warna Status</h3>
        {[
          { label: "Hijau (≥)", color: COLORS.green, val: 70 },
          { label: "Kuning (≥)", color: COLORS.amber, val: 50 },
          { label: "Merah (<)", color: COLORS.red, val: 50 },
        ].map(t => (
          <div key={t.label} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
            <div style={{ width: 12, height: 12, borderRadius: 99, background: t.color, flexShrink: 0 }} />
            <span style={{ flex: 1, fontSize: 13, color: COLORS.inkMid }}>{t.label}</span>
            <input type="number" defaultValue={t.val} style={{ width: 60, padding: "6px 8px", borderRadius: 8, border: `1.5px solid ${COLORS.mist}`, fontSize: 13 }} />
          </div>
        ))}
        <Button variant="primary"
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/></svg>}>
          Simpan Threshold
        </Button>
      </Card>
    </div>
  </div>
);

// ─── ERROR PAGES ──────────────────────────────────────────────────────────────
const ErrorPage = ({ code, title, message }) => {
  const { navigate } = useNav();
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: COLORS.cream }}>
      <div style={{ textAlign: "center" }}>
        <div style={{  fontSize: 80, fontWeight: 700, color: COLORS.creamDark, lineHeight: 1 }}>{code}</div>
        <h2 style={{  fontSize: 24, color: COLORS.ink, marginBottom: 8 }}>{title}</h2>
        <p style={{ color: COLORS.inkLight, fontSize: 14, marginBottom: 24 }}>{message}</p>
        <Button onClick={() => navigate("dashboard")} variant="primary"
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 3 12 9 6"/><line x1="3" y1="12" x2="21" y2="12"/></svg>}>
          Kembali ke Dashboard
        </Button>
      </div>
    </div>
  );
};

// ─── ROUTER ───────────────────────────────────────────────────────────────────
const AppRouter = () => {
  const { page } = useNav();
  const { isLoggedIn } = useAuth();

  if (page === "" || page === "home") return <HomePage />;
  if (page === "login") return <LoginPage />;
  if (page === "403") return <ErrorPage code="403" title="Akses Ditolak" message="Anda tidak memiliki izin untuk mengakses halaman ini." />;
  if (page === "404") return <ErrorPage code="404" title="Halaman Tidak Ditemukan" message="Halaman yang Anda cari tidak tersedia." />;
  if (page === "500") return <ErrorPage code="500" title="Kesalahan Server" message="Terjadi kesalahan pada server. Tim kami sedang menangani masalah ini." />;
  if (!isLoggedIn) return <LoginPage />;

  if (page === "dashboard") return <DashboardPage />;
  if (page === "self-assessment") return <SelfAssessmentPage />;
  if (page === "self-assessment/form") return <SelfAssessmentFormPage />;
  if (page === "self-assessment/summary") return <SelfAssessmentSummaryPage />;
  if (page === "evaluation") return <EvaluationPage />;
  if (page === "analytics") return <AnalyticsPage />;
  if (page === "report") return <ReportPage />;
  if (page === "commodity") return <CommodityPage />;
  if (page.startsWith("commodity/")) return <CommodityDetailPage id={page.split("/")[1]} />;
  if (page === "collaboration") return <CollaborationPage />;
  if (page.startsWith("collaboration/")) return <CollaborationDetailPage id={page.split("/")[1]} />;
  if (page === "users") return <UsersPage />;
  if (page === "admin/indikator") return <AdminIndikatorPage />;
  if (page === "admin/log") return <AdminLogPage />;
  if (page === "profile") return <ProfilePage />;
  if (page === "settings") return <SettingsPage />;
  return <ErrorPage code="404" title="Halaman Tidak Ditemukan" message="Halaman yang Anda cari tidak tersedia." />;
};

// ─── APP ROOT ─────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("home");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => { injectGlobalStyles(); }, []);

  const login = (u) => { setUser(u); setPage("dashboard"); };
  const logout = () => { setUser(null); setPage("home"); };
  const navigate = (p) => { setPage(p); window.scrollTo(0, 0); };

  const isLoggedIn = !!user;
  const showLayout = isLoggedIn && !["home", "login", "403", "404", "500"].includes(page);

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoggedIn }}>
      <NavContext.Provider value={{ page, navigate }}>
        {showLayout ? (
          <div style={{ display: "flex", minHeight: "100vh" }}>
            <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
            <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
              <Topbar onMenuToggle={() => setSidebarOpen(o => !o)} />
              <main style={{ flex: 1, padding: "24px 28px", overflowY: "auto", background: COLORS.cream }}>
                <AppRouter />
              </main>
            </div>
          </div>
        ) : (
          <AppRouter />
        )}
      </NavContext.Provider>
    </AuthContext.Provider>
  );
}