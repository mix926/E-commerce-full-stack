"use client";

import { useTheme } from '@/context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

/**
 * /palette — Pattern showcase for the 60-30-10 Color Rule
 *
 * Pattern 1 (Cloud White · Cobalt · Sunshine) is the app's complete LIGHT mode
 * design; Pattern 2 (Charcoal · Sage · Tangerine) is the app's complete DARK
 * mode design. The theme toggle swaps the whole app between exactly these two
 * layouts — the strip below flips with it so you can see the strict switch.
 * The third palette stays as a self-contained reference demo only.
 */

// ─── Palette definitions ────────────────────────────────────────────────────

type Palette = {
  id: string;
  label: string;
  tagline: string;
  use: string;
  // 60 — dominant background
  bg60: string;
  bgCard60: string;
  // 30 — nav, headings, product surfaces
  surface30: string;
  text30: string;
  nav30: string;
  navText30: string;
  badge30: string;
  badgeText30: string;
  // 10 — accent (CTA buttons, highlights)
  accent10: string;
  accentText10: string;
  accentHover10: string;
  // misc
  bodyText: string;
  mutedText: string;
  border: string;
  priceText: string;
};

const palettes: Palette[] = [
  // ── 01 Cloud White · Cobalt · Sunshine ──────────────────────────────────
  {
    id: "cloud-cobalt-sunshine",
    label: "Cloud White · Cobalt · Sunshine",
    tagline: "Bold editorial. High contrast. Unmissable CTAs.",
    use: "Bold brands, media, editorial stores",
    bg60: "#F7F8FA",
    bgCard60: "#FFFFFF",
    surface30: "#1A3A6B",
    text30: "#1A3A6B",
    nav30: "#1A3A6B",
    navText30: "#FFFFFF",
    badge30: "#1A3A6B",
    badgeText30: "#E8EFFE",
    accent10: "#F5C518",
    accentText10: "#0D1A30",
    accentHover10: "#F0B800",
    bodyText: "#1E2A3A",
    mutedText: "#5F7490",
    border: "#DDE3ED",
    priceText: "#1A3A6B",
  },
  // ── 02 Charcoal · Sage · Tangerine ──────────────────────────────────────
  {
    id: "charcoal-sage-tangerine",
    label: "Charcoal · Sage · Tangerine",
    tagline: "Dark mode lifestyle. Warm accent that pops on deep surfaces.",
    use: "Dark mode, lifestyle, premium fashion",
    bg60: "#1C1F22",
    bgCard60: "#23272B",
    surface30: "#4A6C5A",
    text30: "#7EBD98",
    nav30: "#23272B",
    navText30: "#C8D8C8",
    badge30: "#4A6C5A",
    badgeText30: "#D4EDDA",
    accent10: "#FF6B35",
    accentText10: "#FFFFFF",
    accentHover10: "#E85D2A",
    bodyText: "#D0D8D0",
    mutedText: "#7E8F88",
    border: "#2E3338",
    priceText: "#7EBD98",
  },
  // ── 03 Lavender Mist · Indigo · Aqua ────────────────────────────────────
  {
    id: "lavender-indigo-aqua",
    label: "Lavender Mist · Indigo · Aqua",
    tagline: "Soft and calm. The aqua CTA guides without shouting.",
    use: "Health & wellness, beauty, self-care",
    bg60: "#F3F0FA",
    bgCard60: "#FAF8FE",
    surface30: "#3D2B8A",
    text30: "#3D2B8A",
    nav30: "#3D2B8A",
    navText30: "#EDE8FF",
    badge30: "#3D2B8A",
    badgeText30: "#DBD4FF",
    accent10: "#00C2C7",
    accentText10: "#FFFFFF",
    accentHover10: "#00AAAF",
    bodyText: "#2D2152",
    mutedText: "#7B6AA8",
    border: "#DDD6F3",
    priceText: "#3D2B8A",
  },
];

// ─── The two switchable app patterns ───────────────────────────────────────

const PATTERNS = {
  light: {
    name: "Pattern 1 · Light Mode",
    palette: "Cloud White · Cobalt · Sunshine",
    role: "60% Cloud White · 30% Cobalt · 10% Sunshine",
    hexes: ["#F7F8FA", "#1A3A6B", "#F5C518"],
  },
  dark: {
    name: "Pattern 2 · Dark Mode",
    palette: "Charcoal · Sage · Tangerine",
    role: "60% Charcoal · 30% Sage · 10% Tangerine",
    hexes: ["#1C1F22", "#4A6C5A", "#FF6B35"],
  },
} as const;

const patternMeta: Record<string, string> = {
  "cloud-cobalt-sunshine": "Pattern 1 · rendered by Light Mode",
  "charcoal-sage-tangerine": "Pattern 2 · rendered by Dark Mode",
  "lavender-indigo-aqua": "Reference demo · not bound to the toggle",
};

// ─── Fake products for each mini-storefront ─────────────────────────────────

const products = [
  { id: 1, name: "Ceramic Pour-Over Set", price: "$48", category: "Kitchen", rating: 4.8 },
  { id: 2, name: "Linen Throw Pillow", price: "$32", category: "Home", rating: 4.6 },
  { id: 3, name: "Bamboo Desk Tray", price: "$27", category: "Office", rating: 4.9 },
];

// ─── Mini-storefront component ───────────────────────────────────────────────

function PaletteDemo({ p }: { p: Palette }) {
  const Star = () => (
    <svg width="12" height="12" viewBox="0 0 12 12" fill={p.accent10}>
      <path d="M6 1l1.39 2.82L10.5 4.27l-2.25 2.19.53 3.1L6 7.95 3.22 9.56l.53-3.1L1.5 4.27l3.11-.45L6 1z" />
    </svg>
  );

  return (
    <div
      className="rounded-2xl overflow-hidden shadow-xl flex flex-col"
      style={{
        background: p.bg60,
        border: `1.5px solid ${p.border}`,
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
        minWidth: 0,
      }}
    >
      {/* ── Navigation bar (30%) ── */}
      <nav
        style={{ background: p.nav30, borderBottom: `1px solid ${p.border}` }}
        className="flex items-center justify-between px-5 py-3"
      >
        <span style={{ color: p.navText30, fontWeight: 700, fontSize: 15, letterSpacing: "-0.02em" }}>
          SHOP
        </span>
        <div className="flex items-center gap-4">
          {["Home", "Products", "About"].map((link) => (
            <span
              key={link}
              style={{ color: p.navText30, opacity: 0.75, fontSize: 12, fontWeight: 500, cursor: "pointer" }}
            >
              {link}
            </span>
          ))}
        </div>
        {/* 10% accent: nav CTA */}
        <button
          style={{
            background: p.accent10,
            color: p.accentText10,
            fontWeight: 700,
            fontSize: 11,
            padding: "5px 14px",
            borderRadius: 20,
            border: "none",
            cursor: "pointer",
            letterSpacing: "0.03em",
          }}
        >
          Cart (3)
        </button>
      </nav>

      {/* ── Hero strip (60%) ── */}
      <div
        style={{ background: p.bg60, borderBottom: `1px solid ${p.border}` }}
        className="px-5 py-6 flex items-center justify-between"
      >
        <div>
          <span
            style={{
              background: p.badge30,
              color: p.badgeText30,
              fontSize: 10,
              fontWeight: 700,
              padding: "3px 10px",
              borderRadius: 20,
              letterSpacing: "0.07em",
              textTransform: "uppercase",
            }}
          >
            New Season
          </span>
          <h2
            style={{
              color: p.text30,
              fontWeight: 800,
              fontSize: 22,
              lineHeight: 1.2,
              marginTop: 10,
              letterSpacing: "-0.03em",
            }}
          >
            Curated
            <br />
            Essentials
          </h2>
          <p style={{ color: p.mutedText, fontSize: 12, marginTop: 6, maxWidth: 160 }}>
            Thoughtfully made, built to last.
          </p>
          {/* 10% accent: primary hero CTA */}
          <button
            style={{
              background: p.accent10,
              color: p.accentText10,
              fontWeight: 700,
              fontSize: 13,
              padding: "10px 24px",
              borderRadius: 10,
              border: "none",
              cursor: "pointer",
              marginTop: 16,
              boxShadow: `0 4px 14px ${p.accent10}55`,
            }}
          >
            Shop Now →
          </button>
        </div>

        {/* Right: stat strip using the 30% colour */}
        <div
          style={{
            background: p.surface30,
            borderRadius: 14,
            padding: "16px 20px",
            display: "flex",
            flexDirection: "column",
            gap: 10,
            minWidth: 110,
          }}
        >
          {[
            { label: "Products", value: "2.4k" },
            { label: "Orders", value: "18k" },
            { label: "Rating", value: "4.9★" },
          ].map((s) => (
            <div key={s.label}>
              <div
                style={{
                  color: p.accent10,
                  fontWeight: 800,
                  fontSize: 18,
                  lineHeight: 1,
                }}
              >
                {s.value}
              </div>
              <div style={{ color: p.navText30, opacity: 0.65, fontSize: 10, marginTop: 2 }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Product cards grid (mix of 60% bg + 30% details + 10% accent) ── */}
      <div className="grid grid-cols-3 gap-3 p-4">
        {products.map((prod) => (
          <div
            key={prod.id}
            style={{
              background: p.bgCard60,
              border: `1px solid ${p.border}`,
              borderRadius: 12,
              overflow: "hidden",
            }}
          >
            {/* product image placeholder */}
            <div
              style={{
                height: 80,
                background: `linear-gradient(135deg, ${p.surface30}22, ${p.accent10}22)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <span style={{ fontSize: 28 }}>
                {prod.id === 1 ? "☕" : prod.id === 2 ? "🛋️" : "🗂️"}
              </span>
            </div>
            <div style={{ padding: "10px 10px 12px" }}>
              {/* category badge (30%) */}
              <span
                style={{
                  background: p.badge30,
                  color: p.badgeText30,
                  fontSize: 9,
                  fontWeight: 700,
                  padding: "2px 7px",
                  borderRadius: 20,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                }}
              >
                {prod.category}
              </span>
              <p
                style={{
                  color: p.bodyText,
                  fontWeight: 600,
                  fontSize: 11,
                  marginTop: 6,
                  lineHeight: 1.3,
                }}
              >
                {prod.name}
              </p>
              {/* rating stars use 10% accent */}
              <div className="flex items-center gap-0.5 mt-1.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} />
                ))}
                <span style={{ color: p.mutedText, fontSize: 9, marginLeft: 3 }}>
                  {prod.rating}
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginTop: 8,
                }}
              >
                <span style={{ color: p.priceText, fontWeight: 800, fontSize: 13 }}>
                  {prod.price}
                </span>
                {/* 10% accent: add-to-cart */}
                <button
                  style={{
                    background: p.accent10,
                    color: p.accentText10,
                    fontWeight: 700,
                    fontSize: 10,
                    padding: "5px 10px",
                    borderRadius: 8,
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  Add +
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Footer CTA banner (30%) ── */}
      <div
        style={{
          background: p.surface30,
          padding: "14px 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <span style={{ color: p.navText30, fontSize: 12, fontWeight: 500 }}>
          Free shipping on orders over $60
        </span>
        {/* 10% accent: banner CTA */}
        <button
          style={{
            background: p.accent10,
            color: p.accentText10,
            fontWeight: 700,
            fontSize: 11,
            padding: "7px 16px",
            borderRadius: 8,
            border: "none",
            cursor: "pointer",
          }}
        >
          Claim Offer
        </button>
      </div>
    </div>
  );
}

// ─── Colour swatch legend ────────────────────────────────────────────────────

function SwatchRow({ p }: { p: Palette }) {
  const swatches = [
    { hex: p.bg60, pct: "60%", label: "Background" },
    { hex: p.surface30, pct: "30%", label: "Structure" },
    { hex: p.accent10, pct: "10%", label: "Accent" },
  ];

  return (
    <div className="flex items-center gap-3 mt-4">
      {swatches.map((s) => (
        <div key={s.hex} className="flex items-center gap-2">
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: s.hex,
              border: "1.5px solid rgba(0,0,0,0.12)",
              flexShrink: 0,
            }}
          />
          <div>
            <div className="text-xs font-bold text-[var(--p-heading)] leading-none">{s.pct}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">{s.label}</div>
            <div className="text-[10px] text-slate-400 font-mono">{s.hex}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Live pattern strip (bound to the app theme toggle) ─────────────────────

function ActivePatternStrip() {
  const { isDark, toggleTheme, theme } = useTheme();
  const active = isDark ? PATTERNS.dark : PATTERNS.light;
  const inactive = isDark ? PATTERNS.light : PATTERNS.dark;

  return (
    <div
      className="rounded-2xl border p-6 flex flex-col md:flex-row md:items-center gap-5"
      style={{ background: "var(--p-bg-card)", borderColor: "var(--p-border)" }}
    >
      <div className="flex-1">
        <p
          className="text-[10px] font-black tracking-[0.18em] uppercase"
          style={{ color: "var(--p-muted)" }}
        >
          Active layout — flip the whole app with one switch
        </p>
        <h2
          className="text-2xl font-black tracking-tight mt-1"
          style={{ color: "var(--p-heading)" }}
        >
          {active.name}
        </h2>
        <p className="text-sm mt-1" style={{ color: "var(--p-muted)" }}>
          {active.role} — {inactive.name.replace(" · ", " waits on ")}
        </p>
      </div>

      <div className="flex items-center gap-2">
        {active.hexes.map((hex) => (
          <div
            key={hex}
            className="w-9 h-9 rounded-lg"
            style={{ background: hex, border: "1.5px solid var(--p-border)" }}
            title={hex}
          />
        ))}
      </div>

      <button
        onClick={toggleTheme}
        className="rounded-xl px-6 py-3 text-sm font-bold flex items-center gap-2 shrink-0 transition-all"
        style={{
          background: "var(--p-accent)",
          color: "var(--p-accent-text)",
          boxShadow: "0 4px 14px var(--p-accent-glow)",
        }}
      >
        {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        Switch to {isDark ? "Pattern 1 (Light)" : "Pattern 2 (Dark)"}
        <span
          className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ${
            isDark ? "" : "ml-1"
          }`}
          style={{ background: isDark ? "var(--p-accent)" : "var(--p-toggle-track)" }}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full shadow transition-transform duration-200 ${
              isDark ? "translate-x-4" : "translate-x-0"
            }`}
            style={{ background: "var(--p-structure-text)" }}
          />
        </span>
        <span className="sr-only">Current theme: {theme}</span>
      </button>
    </div>
  );
}

// ─── Page ───────────────────────────────────────────────────────────────────

export default function PalettePage() {
  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* ── Header ── */}
      <div className="max-w-7xl mx-auto px-6 pt-14 pb-10">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-slate-200 px-3 py-1">
          <span className="text-xs font-bold text-slate-600 tracking-widest uppercase">
            Design System
          </span>
        </div>
        <h1 className="text-4xl font-black text-[var(--p-heading)] tracking-tight leading-tight mt-3">
          60 – 30 – 10
          <span className="text-slate-400 font-normal"> Color Rule</span>
        </h1>
        <p className="mt-3 text-slate-500 text-base max-w-2xl leading-relaxed">
          The app ships exactly two complete layouts. Pattern 1 (Cloud White · Cobalt ·
          Sunshine) is Light Mode and Pattern 2 (Charcoal · Sage · Tangerine) is Dark
          Mode — every page keeps its full architecture in both, only the pattern
          swaps. Each mini-storefront below shows how one set of three colours
          carries the design: 60% dominates the background, 30% structures nav and
          headings, and 10% lands only on the buttons you want clicked.
        </p>

        {/* rule explainer chips */}
        <div className="flex flex-wrap gap-3 mt-6">
          {[
            { pct: "60%", label: "Backgrounds & page fill", color: "#E2E8F0", text: "#1E293B" },
            { pct: "30%", label: "Nav, headings, cards", color: "#CBD5E1", text: "#1E293B" },
            { pct: "10%", label: "CTA buttons only", color: "#1E293B", text: "#F8FAFC" },
          ].map((chip) => (
            <div
              key={chip.pct}
              style={{ background: chip.color, color: chip.text }}
              className="flex items-center gap-2 rounded-xl px-4 py-2"
            >
              <span className="text-sm font-black">{chip.pct}</span>
              <span className="text-xs opacity-70">{chip.label}</span>
            </div>
          ))}
        </div>

        {/* live pattern switcher bound to the app theme toggle */}
        <div className="mt-8">
          <ActivePatternStrip />
        </div>
      </div>

      {/* ── Palette grid ── */}
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {palettes.map((p, idx) => (
            <div key={p.id}>
              {/* palette label */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <span className="text-xs font-black text-slate-400 tracking-widest uppercase">
                    0{idx + 1}
                  </span>
                  <h2 className="text-base font-bold text-[var(--p-heading)] mt-1 leading-snug">
                    {p.label}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">{p.tagline}</p>
                  <p
                    className="text-[10px] font-bold mt-1 tracking-wide"
                    style={{ color: "var(--p-link)" }}
                  >
                    {patternMeta[p.id]}
                  </p>
                </div>
                <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 rounded-full px-3 py-1 whitespace-nowrap ml-4 mt-1 shrink-0">
                  {p.use}
                </span>
              </div>

              {/* live demo */}
              <PaletteDemo p={p} />

              {/* colour swatches */}
              <SwatchRow p={p} />
            </div>
          ))}
        </div>
      </div>

      {/* ── Takeaway section ── */}
      <div className="max-w-7xl mx-auto px-6 mt-16">
        <div className="rounded-2xl bg-[var(--p-structure)] text-[var(--p-structure-text)] p-10">
          <h3 className="text-2xl font-black tracking-tight">What the 10% actually does</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8">
            {[
              {
                palette: "Cobalt + Sunshine",
                accent: "#F5C518",
                point:
                  "Sunshine yellow on a cobalt-and-white layout creates maximum contrast. Your eye lands on every CTA first. Use this when conversion is the only goal.",
              },
              {
                palette: "Sage + Tangerine",
                accent: "#FF6B35",
                point:
                  "Tangerine is warm-aggressive against a cold dark surface. It signals urgency without breaking the premium feel that charcoal and sage have built.",
              },
              {
                palette: "Indigo + Aqua",
                accent: "#00C2C7",
                point:
                  "Aqua is the softest of the three accents. It guides the eye gently — right for wellness brands where pressure would feel off-brand.",
              },
            ].map((item) => (
              <div key={item.palette}>
                <div className="flex items-center gap-3 mb-3">
                  <div
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 6,
                      background: item.accent,
                      flexShrink: 0,
                    }}
                  />
                  <span className="text-sm font-bold text-[var(--p-structure-text)]">{item.palette}</span>
                </div>
                <p className="text-sm text-slate-400 leading-relaxed">{item.point}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 pt-8 border-t border-slate-700">
            <p className="text-slate-400 text-sm leading-relaxed max-w-3xl">
              <strong className="text-[var(--p-structure-text)]">The rule in one sentence:</strong> fill the room with
              your dominant colour, furnish it with your structure colour, then place one object in
              the accent colour — and make that object the button you want clicked.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
