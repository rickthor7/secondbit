import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, FileText, ShieldCheck, Store } from "lucide-react";
import { SOP_MITRA_SECTIONS } from "@/data/sopMitra";

export default function SOPMitra() {
  return (
    <main style={{ minHeight: "85vh", backgroundColor: "var(--surface)", paddingBottom: 56 }}>
      {/* Hero Banner */}
      <div
        style={{
          background: "linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)",
          color: "#fff",
          padding: "40px 0 48px",
        }}
      >
        <div className="container">
          <Link
            to="/register?role=seller"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              fontSize: 12.5,
              fontWeight: 600,
              color: "#fff",
              backgroundColor: "rgba(255,255,255,0.18)",
              padding: "5px 12px",
              borderRadius: "var(--radius-full)",
              marginBottom: 14,
            }}
          >
            <ArrowLeft size={14} /> Kembali ke Pendaftaran Mitra
          </Link>

          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: "var(--radius-lg)",
                backgroundColor: "rgba(255,255,255,0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <ShieldCheck size={26} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.6px", opacity: 0.9 }}>
                Dokumen Resmi Kemitraan SecondBit
              </div>
              <h1 style={{ fontSize: "clamp(22px, 3vw, 30px)", fontWeight: 800, margin: 0 }}>
                SOP Mitra UMKM & Standar Keamanan Pangan
              </h1>
            </div>
          </div>
          <p style={{ fontSize: 14, opacity: 0.92, maxWidth: 680, lineHeight: 1.6, margin: 0 }}>
            Pedoman wajib bagi seluruh pelaku UMKM kuliner di ekosistem SecondBit untuk menjaga kualitas pangan, higienitas pengemasan, verifikasi QR Pickup, dan keadilan harga.
          </p>
        </div>
      </div>

      {/* SOP Cards */}
      <div className="container" style={{ marginTop: -24 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {SOP_MITRA_SECTIONS.map((section) => (
            <section
              key={section.id}
              style={{
                backgroundColor: "var(--background)",
                borderRadius: "var(--radius-xl)",
                border: "1px solid var(--border)",
                boxShadow: "var(--shadow-sm)",
                padding: "22px 24px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    padding: "3px 10px",
                    borderRadius: "var(--radius-full)",
                    backgroundColor: "var(--primary)",
                    color: "#fff",
                  }}
                >
                  {section.code}
                </span>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    padding: "3px 10px",
                    borderRadius: "var(--radius-full)",
                    backgroundColor: "var(--primary-light)",
                    color: "var(--primary)",
                  }}
                >
                  {section.badge}
                </span>
              </div>

              <h2 style={{ fontSize: 17, fontWeight: 700, margin: "0 0 6px", color: "var(--foreground)" }}>
                {section.title}
              </h2>
              <p style={{ fontSize: 13.5, color: "var(--muted)", lineHeight: 1.6, margin: "0 0 12px" }}>
                {section.summary}
              </p>

              <div
                style={{
                  backgroundColor: "var(--surface)",
                  borderRadius: "var(--radius-lg)",
                  padding: "14px 16px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                {section.points.map((pt) => (
                  <div key={pt} style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: 13, lineHeight: 1.6, color: "var(--foreground-secondary)" }}>
                    <CheckCircle2 size={15} style={{ color: "var(--success)", flexShrink: 0, marginTop: 3 }} />
                    <span>{pt}</span>
                  </div>
                ))}
              </div>
            </section>
          ))}

          {/* CTA Footer */}
          <div
            style={{
              backgroundColor: "var(--background)",
              borderRadius: "var(--radius-xl)",
              border: "1px solid var(--border)",
              padding: "22px 24px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 14,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <FileText size={22} style={{ color: "var(--primary)", flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 14.5, fontWeight: 700 }}>Siap bergabung sebagai Mitra UMKM?</div>
                <div style={{ fontSize: 12.5, color: "var(--muted)" }}>
                  Siapkan NIK, foto Kartu Keluarga (KK), dan lengkapi tanda tangan digital saat mendaftar.
                </div>
              </div>
            </div>
            <Link to="/register?role=seller" className="btn btn-primary" style={{ gap: 8 }}>
              <Store size={16} />
              <span>Daftar Mitra UMKM Sekarang</span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
