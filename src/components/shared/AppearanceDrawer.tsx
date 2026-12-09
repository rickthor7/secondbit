import { useEffect } from "react";
import {
  Check,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Type,
  X,
  Maximize2,
  Square,
  ZapOff,
} from "lucide-react";
import {
  ACCENT_PRESETS,
  DENSITY_OPTIONS,
  FONT_OPTIONS,
  FONT_SIZE_OPTIONS,
  RADIUS_OPTIONS,
  useTheme,
  type ThemeMode,
} from "@/hooks/useTheme";

const THEME_MODES: Array<{ id: ThemeMode; label: string; icon: typeof Sun }> = [
  { id: "light", label: "Terang", icon: Sun },
  { id: "dark", label: "Gelap", icon: Moon },
  { id: "system", label: "Sistem", icon: Monitor },
];

export default function AppearanceDrawer() {
  const {
    settings,
    activeAccentColor,
    isDrawerOpen,
    closeAppearance,
    updateSettings,
    resetSettings,
  } = useTheme();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAppearance();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDrawerOpen, closeAppearance]);

  if (!isDrawerOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan Tampilan"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 999,
        display: "flex",
        justifyContent: "flex-end",
      }}
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Tutup pengaturan tampilan"
        onClick={closeAppearance}
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(15, 18, 22, 0.45)",
          backdropFilter: "blur(3px)",
          border: "none",
          cursor: "pointer",
        }}
      />

      {/* Drawer Panel */}
      <aside
        style={{
          position: "relative",
          width: "min(410px, 100vw)",
          height: "100%",
          backgroundColor: "var(--background)",
          color: "var(--foreground)",
          borderLeft: "1px solid var(--border)",
          boxShadow: "var(--shadow-xl)",
          display: "flex",
          flexDirection: "column",
          zIndex: 1,
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid var(--border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: "var(--radius-md)",
                backgroundColor: "var(--primary-light)",
                color: "var(--primary)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Palette size={18} />
            </div>
            <div>
              <h2 style={{ fontSize: 15.5, fontWeight: 700, margin: 0 }}>
                Pengaturan Tampilan
              </h2>
              <p style={{ fontSize: 11.5, color: "var(--muted)", margin: "2px 0 0" }}>
                Sesuaikan warna, tema, font, dan ukuran secara langsung
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeAppearance}
            aria-label="Tutup"
            className="btn btn-icon btn-ghost"
            style={{ width: 34, height: 34, borderRadius: "var(--radius-full)" }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "18px 20px 24px",
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          {/* Live Preview Card */}
          <div
            style={{
              padding: "14px 16px",
              borderRadius: "var(--radius-lg)",
              backgroundColor: "var(--surface)",
              border: "1px solid var(--border)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 8,
              }}
            >
              <span
                style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  padding: "3px 9px",
                  borderRadius: "var(--radius-full)",
                  backgroundColor: "var(--primary-light)",
                  color: "var(--primary)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                <Sparkles size={11} /> Pratinjau Langsung
              </span>
              <span style={{ fontSize: 11, color: "var(--muted)", fontFamily: "monospace" }}>
                {activeAccentColor}
              </span>
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>
              Warung Bu Siti — Nasi Pecel Komplit
            </div>
            <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 10 }}>
              Tampilan seluruh aplikasi & dashboard langsung mengikuti pengaturan ini.
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  padding: "6px 12px",
                  borderRadius: "var(--radius-md)",
                  backgroundColor: "var(--primary)",
                  color: "#fff",
                }}
              >
                Tombol Utama
              </span>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  padding: "6px 12px",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--primary)",
                  color: "var(--primary)",
                }}
              >
                Tombol Sekunder
              </span>
            </div>
          </div>

          {/* 1. Theme Mode */}
          <section>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 12.5,
                fontWeight: 700,
                marginBottom: 8,
              }}
            >
              <Sun size={14} style={{ color: "var(--primary)" }} />
              <span>Mode Tema</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
              {THEME_MODES.map((m) => {
                const Icon = m.icon;
                const active = settings.themeMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => updateSettings({ themeMode: m.id })}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 5,
                      padding: "10px 8px",
                      borderRadius: "var(--radius-md)",
                      border: active ? "2px solid var(--primary)" : "1px solid var(--border)",
                      backgroundColor: active ? "var(--primary-light)" : "var(--surface)",
                      color: active ? "var(--primary)" : "var(--foreground)",
                      fontSize: 12,
                      fontWeight: active ? 700 : 500,
                    }}
                  >
                    <Icon size={16} />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Accent Color */}
          <section>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 8,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 700 }}>
                <Palette size={14} style={{ color: "var(--primary)" }} />
                <span>Warna Aksen Utama</span>
              </div>
              <span style={{ fontSize: 11, color: "var(--muted)" }}>
                {settings.accentPreset === "custom"
                  ? "Kustom"
                  : ACCENT_PRESETS.find((p) => p.id === settings.accentPreset)?.label}
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              {ACCENT_PRESETS.map((preset) => {
                const active = settings.accentPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-label={preset.label}
                    title={preset.label}
                    onClick={() => updateSettings({ accentPreset: preset.id })}
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: "var(--radius-full)",
                      backgroundColor: preset.color,
                      border: active ? "3px solid var(--foreground)" : "2px solid var(--border)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#fff",
                      boxShadow: active ? "var(--shadow-md)" : "none",
                    }}
                  >
                    {active && <Check size={15} strokeWidth={3} />}
                  </button>
                );
              })}

              {/* Custom Color Picker */}
              <label
                title="Pilih warna kustom"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "5px 10px",
                  borderRadius: "var(--radius-full)",
                  border:
                    settings.accentPreset === "custom"
                      ? "2px solid var(--primary)"
                      : "1px solid var(--border)",
                  backgroundColor: "var(--surface)",
                  fontSize: 11.5,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                <input
                  type="color"
                  value={activeAccentColor}
                  onChange={(e) =>
                    updateSettings({
                      accentPreset: "custom",
                      customColor: e.target.value,
                    })
                  }
                  style={{
                    width: 20,
                    height: 20,
                    border: "none",
                    background: "none",
                    padding: 0,
                    cursor: "pointer",
                  }}
                />
                <span>Kustom</span>
              </label>
            </div>
          </section>

          {/* 3. Font Family */}
          <section>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 12.5,
                fontWeight: 700,
                marginBottom: 8,
              }}
            >
              <Type size={14} style={{ color: "var(--primary)" }} />
              <span>Jenis Font</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 6 }}>
              {FONT_OPTIONS.map((font) => {
                const active = settings.fontFamily === font.id;
                return (
                  <button
                    key={font.id}
                    type="button"
                    onClick={() => updateSettings({ fontFamily: font.id })}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "9px 12px",
                      borderRadius: "var(--radius-md)",
                      border: active ? "1.5px solid var(--primary)" : "1px solid var(--border)",
                      backgroundColor: active ? "var(--primary-light)" : "var(--surface)",
                      color: "var(--foreground)",
                      fontFamily: font.stack,
                      textAlign: "left",
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: active ? "var(--primary)" : "var(--foreground)" }}>
                        {font.label}
                      </div>
                      <div style={{ fontSize: 11, color: "var(--muted)" }}>{font.preview}</div>
                    </div>
                    {active && <Check size={15} style={{ color: "var(--primary)" }} />}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4. Font Size / UI Scale */}
          <section>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 12.5,
                fontWeight: 700,
                marginBottom: 8,
              }}
            >
              <Maximize2 size={14} style={{ color: "var(--primary)" }} />
              <span>Ukuran Teks & Tampilan</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6 }}>
              {FONT_SIZE_OPTIONS.map((sz) => {
                const active = settings.fontSize === sz.id;
                return (
                  <button
                    key={sz.id}
                    type="button"
                    onClick={() => updateSettings({ fontSize: sz.id })}
                    style={{
                      padding: "8px 6px",
                      borderRadius: "var(--radius-md)",
                      border: active ? "2px solid var(--primary)" : "1px solid var(--border)",
                      backgroundColor: active ? "var(--primary-light)" : "var(--surface)",
                      color: active ? "var(--primary)" : "var(--foreground)",
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 700 }}>{sz.label}</div>
                    <div style={{ fontSize: 10.5, color: "var(--muted)" }}>{sz.scaleLabel}</div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 5. Border Radius */}
          <section>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 12.5,
                fontWeight: 700,
                marginBottom: 8,
              }}
            >
              <Square size={14} style={{ color: "var(--primary)" }} />
              <span>Kelengkungan Sudut</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
              {RADIUS_OPTIONS.map((rad) => {
                const active = settings.radiusStyle === rad.id;
                return (
                  <button
                    key={rad.id}
                    type="button"
                    onClick={() => updateSettings({ radiusStyle: rad.id })}
                    style={{
                      padding: "9px 8px",
                      borderRadius: rad.md,
                      border: active ? "2px solid var(--primary)" : "1px solid var(--border)",
                      backgroundColor: active ? "var(--primary-light)" : "var(--surface)",
                      color: active ? "var(--primary)" : "var(--foreground)",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 5,
                      fontSize: 12,
                      fontWeight: active ? 700 : 500,
                    }}
                  >
                    <span
                      aria-hidden
                      style={{
                        width: 22,
                        height: 16,
                        border: "2px solid currentColor",
                        borderRadius: rad.md,
                      }}
                    />
                    <span>{rad.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 6. Layout Density */}
          <section>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 12.5,
                fontWeight: 700,
                marginBottom: 8,
              }}
            >
              <SlidersHorizontal size={14} style={{ color: "var(--primary)" }} />
              <span>Kepadatan Ruang</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
              {DENSITY_OPTIONS.map((den) => {
                const active = settings.density === den.id;
                return (
                  <button
                    key={den.id}
                    type="button"
                    onClick={() => updateSettings({ density: den.id })}
                    style={{
                      padding: "8px 6px",
                      borderRadius: "var(--radius-md)",
                      border: active ? "2px solid var(--primary)" : "1px solid var(--border)",
                      backgroundColor: active ? "var(--primary-light)" : "var(--surface)",
                      color: active ? "var(--primary)" : "var(--foreground)",
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 700 }}>{den.label}</div>
                    <div style={{ fontSize: 10, color: "var(--muted)", marginTop: 2 }}>{den.desc}</div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 7. Reduce Motion */}
          <section>
            <label
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                padding: "12px 14px",
                borderRadius: "var(--radius-md)",
                backgroundColor: "var(--surface)",
                border: "1px solid var(--border)",
                cursor: "pointer",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <ZapOff size={16} style={{ color: "var(--primary)", flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 700 }}>Kurangi Animasi</div>
                  <div style={{ fontSize: 11, color: "var(--muted)" }}>
                    Matikan efek transisi untuk performa maksimal
                  </div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.reduceMotion}
                onChange={(e) => updateSettings({ reduceMotion: e.target.checked })}
                style={{ width: 18, height: 18, accentColor: "var(--primary)", cursor: "pointer" }}
              />
            </label>
          </section>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: "14px 20px",
            borderTop: "1px solid var(--border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            backgroundColor: "var(--surface)",
          }}
        >
          <button
            type="button"
            onClick={resetSettings}
            className="btn btn-sm btn-ghost"
            style={{ gap: 6, fontSize: 12, color: "var(--muted)" }}
          >
            <RotateCcw size={14} />
            <span>Reset Bawaan</span>
          </button>

          <button
            type="button"
            onClick={closeAppearance}
            className="btn btn-sm btn-primary"
            style={{ padding: "8px 18px", fontSize: 12.5 }}
          >
            Simpan & Tutup
          </button>
        </div>
      </aside>
    </div>
  );
}
