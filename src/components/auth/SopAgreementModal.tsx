import { useEffect, useRef, useState } from "react";
import { ArrowDown, CheckCircle2, FileText, ShieldCheck, X } from "lucide-react";
import { SOP_MITRA_SECTIONS } from "@/data/sopMitra";

interface SopAgreementModalProps {
  open: boolean;
  onCloseWithoutConfirm: () => void;
  onConfirmRead: () => void;
}

export default function SopAgreementModal({
  open,
  onCloseWithoutConfirm,
  onConfirmRead,
}: SopAgreementModalProps) {
  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
  const [hasReachedBottom, setHasReachedBottom] = useState(false);
  const [scrollPercent, setScrollPercent] = useState(0);

  useEffect(() => {
    if (!open) return;
    setHasReachedBottom(false);
    setScrollPercent(0);
    const timer = window.setTimeout(() => {
      const el = scrollBoxRef.current;
      if (el && el.scrollHeight <= el.clientHeight + 8) {
        setHasReachedBottom(true);
        setScrollPercent(100);
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [open]);

  if (!open) return null;

  const handleScroll = () => {
    const el = scrollBoxRef.current;
    if (!el) return;
    const maxScroll = Math.max(el.scrollHeight - el.clientHeight, 1);
    const pct = Math.min(100, Math.round((el.scrollTop / maxScroll) * 100));
    setScrollPercent(pct);
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 16) {
      setHasReachedBottom(true);
      setScrollPercent(100);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="SOP Kemitraan SecondBit"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
    >
      <div
        onClick={onCloseWithoutConfirm}
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(15, 23, 42, 0.6)",
          backdropFilter: "blur(3px)",
        }}
      />

      <div
        style={{
          position: "relative",
          width: "min(680px, 100%)",
          maxHeight: "90vh",
          backgroundColor: "var(--background)",
          color: "var(--foreground)",
          borderRadius: "var(--radius-xl)",
          border: "1px solid var(--border)",
          boxShadow: "var(--shadow-xl)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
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
            backgroundColor: "var(--surface)",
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
                flexShrink: 0,
              }}
            >
              <FileText size={18} />
            </div>
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>
                SOP Kemitraan & Food Safety SecondBit
              </h2>
              <p style={{ fontSize: 12, color: "var(--muted)", margin: "2px 0 0" }}>
                Silakan baca dan scroll hingga bagian paling bawah untuk mengaktifkan persetujuan
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseWithoutConfirm}
            aria-label="Tutup popup SOP"
            className="btn btn-icon btn-ghost"
            style={{ width: 34, height: 34, borderRadius: "var(--radius-full)" }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Scroll Progress Bar */}
        <div style={{ height: 4, backgroundColor: "var(--border-light)", width: "100%" }}>
          <div
            style={{
              height: "100%",
              width: `${scrollPercent}%`,
              backgroundColor: hasReachedBottom ? "var(--success)" : "var(--primary)",
              transition: "width 0.15s ease",
            }}
          />
        </div>

        {/* Scrollable SOP Content */}
        <div
          ref={scrollBoxRef}
          onScroll={handleScroll}
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "18px 20px",
            display: "flex",
            flexDirection: "column",
            gap: 14,
            maxHeight: "56vh",
          }}
        >
          {SOP_MITRA_SECTIONS.map((section) => (
            <div
              key={section.id}
              style={{
                padding: "14px 16px",
                borderRadius: "var(--radius-lg)",
                border: "1px solid var(--border)",
                backgroundColor: "var(--surface)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
                <span
                  style={{
                    fontSize: 10.5,
                    fontWeight: 800,
                    padding: "2px 8px",
                    borderRadius: "var(--radius-full)",
                    backgroundColor: "var(--primary)",
                    color: "#fff",
                  }}
                >
                  {section.code}
                </span>
                <span
                  style={{
                    fontSize: 10.5,
                    fontWeight: 700,
                    padding: "2px 8px",
                    borderRadius: "var(--radius-full)",
                    backgroundColor: "var(--primary-light)",
                    color: "var(--primary)",
                  }}
                >
                  {section.badge}
                </span>
              </div>
              <h3 style={{ fontSize: 14.5, fontWeight: 700, margin: "0 0 6px" }}>{section.title}</h3>
              <p style={{ fontSize: 12.5, color: "var(--muted)", margin: "0 0 8px", lineHeight: 1.55 }}>
                {section.summary}
              </p>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: "var(--foreground-secondary)", lineHeight: 1.6 }}>
                {section.points.map((pt) => (
                  <li key={pt} style={{ marginBottom: 4 }}>
                    {pt}
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div
            style={{
              padding: "12px 14px",
              borderRadius: "var(--radius-md)",
              backgroundColor: "var(--success-light)",
              color: "var(--success)",
              fontSize: 12.5,
              fontWeight: 600,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <ShieldCheck size={16} style={{ flexShrink: 0 }} />
            <span>
              Akhir dokumen SOP Kemitraan SecondBit. Dengan menekan tombol di bawah, Anda menyatakan telah membaca seluruh ketentuan di atas.
            </span>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: "14px 20px",
            borderTop: "1px solid var(--border)",
            backgroundColor: "var(--surface)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <div style={{ fontSize: 12, color: hasReachedBottom ? "var(--success)" : "var(--muted)", display: "flex", alignItems: "center", gap: 6, fontWeight: 600 }}>
            {hasReachedBottom ? (
              <>
                <CheckCircle2 size={15} />
                <span>Anda sudah membaca hingga akhir SOP ({scrollPercent}%)</span>
              </>
            ) : (
              <>
                <ArrowDown size={14} />
                <span>Scroll ke bawah untuk mengaktifkan centang SOP ({scrollPercent}%)</span>
              </>
            )}
          </div>

          <button
            type="button"
            disabled={!hasReachedBottom}
            onClick={onConfirmRead}
            className="btn btn-primary"
            style={{
              opacity: hasReachedBottom ? 1 : 0.5,
              cursor: hasReachedBottom ? "pointer" : "not-allowed",
              fontSize: 13,
              padding: "9px 18px",
            }}
          >
            {hasReachedBottom ? "Selesai Membaca & Tutup SOP" : "Scroll Sampai Bawah Dulu"}
          </button>
        </div>
      </div>
    </div>
  );
}
