import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Store,
  Phone,
  Sparkles,
  IdCard,
  FileUp,
  MapPin,
  Tag,
  CheckCircle2,
  FileText,
} from "lucide-react";
import Swal from "sweetalert2";
import logoImg from "@/assets/images/logo.jpg";
import { useAuth } from "@/hooks/useAuth";
import SignaturePad from "@/components/auth/SignaturePad";
import SopAgreementModal from "@/components/auth/SopAgreementModal";

const UMKM_CATEGORIES = [
  "Nasi & Lauk",
  "Mie & Bakso",
  "Ayam & Bebek",
  "Jajanan",
  "Minuman",
  "Roti & Kue",
  "Seafood",
  "Sate & Bakar",
  "Dessert",
  "Tradisional",
];

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Gagal membaca file"));
    reader.readAsDataURL(file);
  });
}

export default function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { signUp } = useAuth();

  const initialRole = searchParams.get("role") === "seller" ? "seller" : "buyer";
  const [role, setRole] = useState<"buyer" | "seller">(initialRole);
  const [name, setName] = useState("");
  const [shopName, setShopName] = useState("");
  const [category, setCategory] = useState("Nasi & Lauk");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [nik, setNik] = useState("");
  const [kkFileName, setKkFileName] = useState("");
  const [kkDocumentUrl, setKkDocumentUrl] = useState("");
  const [kkIsImage, setKkIsImage] = useState(false);
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [hasReadSop, setHasReadSop] = useState(false);
  const [agreedSop, setAgreedSop] = useState(false);
  const [sopModalOpen, setSopModalOpen] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleKkChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      await Swal.fire({
        icon: "warning",
        title: "Ukuran File Terlalu Besar",
        text: "Maksimal ukuran file Kartu Keluarga (KK) adalah 3 MB.",
        confirmButtonColor: "#EE4D2D",
      });
      e.target.value = "";
      return;
    }

    try {
      const dataUrl = await fileToDataUrl(file);
      setKkFileName(file.name);
      setKkDocumentUrl(dataUrl);
      setKkIsImage(file.type.startsWith("image/"));
    } catch {
      await Swal.fire({
        icon: "error",
        title: "Gagal Membaca File",
        text: "Silakan pilih ulang foto/scan Kartu Keluarga Anda.",
        confirmButtonColor: "#EE4D2D",
      });
    }
  };

  const handleSopCheckboxClick = (e: React.MouseEvent | React.ChangeEvent) => {
    if (!hasReadSop) {
      e.preventDefault();
      setSopModalOpen(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (role === "seller") {
      if (!/^\d{16}$/.test(nik.trim())) {
        Swal.fire({
          icon: "warning",
          title: "NIK Tidak Valid",
          text: "Nomor Induk Kependudukan (NIK) wajib berisi tepat 16 digit angka.",
          confirmButtonColor: "#EE4D2D",
        });
        return;
      }
      if (!kkDocumentUrl) {
        Swal.fire({
          icon: "warning",
          title: "Upload KK Diperlukan",
          text: "Silakan unggah foto atau scan Kartu Keluarga (KK) terlebih dahulu.",
          confirmButtonColor: "#EE4D2D",
        });
        return;
      }
      if (!signatureDataUrl) {
        Swal.fire({
          icon: "warning",
          title: "Tanda Tangan Belum Diisi",
          text: "Silakan bubuhkan tanda tangan digital Anda pada kotak kanvas.",
          confirmButtonColor: "#EE4D2D",
        });
        return;
      }
      if (!agreedTerms) {
        Swal.fire({
          icon: "warning",
          title: "Persetujuan Diperlukan",
          text: "Centang pernyataan kesediaan mematuhi ketentuan kemitraan SecondBit.",
          confirmButtonColor: "#EE4D2D",
        });
        return;
      }
      if (!hasReadSop || !agreedSop) {
        Swal.fire({
          icon: "warning",
          title: "Baca & Setujui SOP",
          text: "Silakan klik centang SOP, baca hingga paling bawah, lalu setujui sebelum mendaftar.",
          confirmButtonColor: "#EE4D2D",
        });
        return;
      }
    }

    setLoading(true);

    const result = await signUp({
      email,
      password,
      name,
      role,
      phone,
      shopName,
      category: role === "seller" ? category : undefined,
      address: role === "seller" ? address : undefined,
      nik: role === "seller" ? nik.trim() : undefined,
      kkFileName: role === "seller" ? kkFileName : undefined,
      kkDocumentUrl: role === "seller" ? kkDocumentUrl : undefined,
      signatureDataUrl: role === "seller" ? signatureDataUrl || undefined : undefined,
      agreedTerms: role === "seller" ? agreedTerms : undefined,
      agreedSop: role === "seller" ? agreedSop : undefined,
    });

    setLoading(false);

    if (result.error || !result.profile) {
      Swal.fire({
        icon: "error",
        title: "Registrasi Gagal",
        text: result.error || "Terjadi kesalahan saat mendaftarkan akun.",
        confirmButtonColor: "#EE4D2D",
      });
      return;
    }

    Swal.fire({
      icon: "success",
      title: role === "seller" ? "Kemitraan UMKM Berhasil Didaftarkan!" : "Registrasi Berhasil!",
      html: `
        <div style="font-size:13.5px; text-align:left; line-height:1.6; color:#475569;">
          ${
            role === "seller"
              ? `<p>Selamat datang di keluarga Mitra SecondBit! Toko <strong>${shopName || name}</strong> langsung aktif dan siap mulai berjualan.</p>
                 <div style="background:#F0FDF4; border:1px solid #BBF7D0; padding:10px; border-radius:8px; color:#16A34A; font-size:12.5px;">
                   ✓ Verifikasi berkas NIK, KK & Tanda Tangan tercatat<br/>
                   ✓ Akses instan ke Dashboard UMKM & Asisten AI
                 </div>`
              : `<p>Selamat bergabung di SecondBit! Akun kamu langsung aktif dan siap menyelamatkan makanan lezat di sekitar kampus.</p>`
          }
        </div>
      `,
      confirmButtonColor: "#EE4D2D",
      timer: 1400,
      showConfirmButton: false,
    }).then(() => {
      if (role === "seller") {
        navigate("/seller", { replace: true });
      } else {
        navigate("/buyer", { replace: true });
      }
    });
  };

  return (
    <main
      style={{
        minHeight: "80vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 16px",
        backgroundColor: "var(--surface)",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: role === "seller" ? 560 : 440,
          backgroundColor: "var(--background)",
          borderRadius: "var(--radius-xl)",
          boxShadow: "var(--shadow-lg)",
          padding: "36px 28px",
          transition: "max-width 0.25s ease",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <img
            src={logoImg}
            alt="SecondBit"
            style={{ height: 44, margin: "0 auto 14px", objectFit: "contain" }}
          />
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>
            {role === "seller" ? "Pendaftaran Mitra UMKM" : "Buat Akun Baru"}
          </h1>
          <p style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 4 }}>
            {role === "seller"
              ? "Lengkapi profil usaha, berkas identitas, dan persetujuan SOP"
              : "Gabung dan nikmati kuliner UMKM lokal"}
          </p>
        </div>

        {/* Role Selector */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 12,
            marginBottom: 20,
          }}
        >
          {[
            { value: "buyer" as const, label: "Pembeli", icon: User, desc: "Cari & beli makanan" },
            { value: "seller" as const, label: "Mitra UMKM", icon: Store, desc: "Jual makananmu" },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRole(opt.value)}
              style={{
                padding: "16px 12px",
                borderRadius: "var(--radius-lg)",
                border: `2px solid ${role === opt.value ? "var(--primary)" : "var(--border)"}`,
                backgroundColor: role === opt.value ? "var(--primary-light)" : "transparent",
                cursor: "pointer",
                textAlign: "center",
                transition: "all var(--transition-fast)",
              }}
            >
              <opt.icon
                size={24}
                style={{
                  color: role === opt.value ? "var(--primary)" : "var(--muted)",
                  margin: "0 auto 6px",
                }}
              />
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: role === opt.value ? "var(--primary)" : "var(--foreground)",
                }}
              >
                {opt.label}
              </div>
              <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>
                {opt.desc}
              </div>
            </button>
          ))}
        </div>

        {/* Value Proposition Box for UMKM */}
        {role === "seller" && (
          <div
            style={{
              backgroundColor: "rgba(238, 77, 45, 0.07)",
              border: "1px solid rgba(238, 77, 45, 0.2)",
              borderRadius: "var(--radius-lg)",
              padding: "14px 16px",
              marginBottom: 20,
              fontSize: 12.5,
              color: "var(--foreground)",
            }}
          >
            <div
              style={{
                fontWeight: 800,
                color: "var(--primary)",
                marginBottom: 6,
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <Sparkles size={14} /> Keuntungan Mitra UMKM SecondBit:
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, color: "var(--foreground-secondary)", lineHeight: 1.6 }}>
              <li><strong>Rp 0 Biaya Pendaftaran:</strong> 100% Gratis tanpa biaya langganan bulanan.</li>
              <li><strong>Balikkan Modal Sisa:</strong> Tambahan omzet dari makanan berlebih yang masih segar.</li>
              <li><strong>Margin Terlindungi:</strong> Kuota fair maks 2 porsi/user & proteksi bundling menu reguler.</li>
            </ul>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Nama */}
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 13, fontWeight: 500, display: "block", marginBottom: 6 }}>
              {role === "seller" ? "Nama Pemilik / Pengelola (sesuai KTP/KK)" : "Nama Lengkap"}
            </label>
            <div style={{ position: "relative" }}>
              <User
                size={18}
                style={{
                  position: "absolute",
                  left: 14,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--muted-light)",
                }}
              />
              <input
                className="input"
                type="text"
                placeholder={role === "seller" ? "Cth: Ibu Siti Aminah" : "Masukkan nama lengkap"}
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ paddingLeft: 42 }}
                required
              />
            </div>
          </div>

          {role === "seller" && (
            <>
              {/* Nama Warung & Kategori */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 12, marginBottom: 14 }}>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 500, display: "block", marginBottom: 6 }}>
                    Nama Warung / Usaha
                  </label>
                  <div style={{ position: "relative" }}>
                    <Store
                      size={18}
                      style={{
                        position: "absolute",
                        left: 14,
                        top: "50%",
                        transform: "translateY(-50%)",
                        color: "var(--muted-light)",
                      }}
                    />
                    <input
                      className="input"
                      type="text"
                      placeholder="Cth: Warung Bu Siti"
                      value={shopName}
                      onChange={(e) => setShopName(e.target.value)}
                      style={{ paddingLeft: 42 }}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 13, fontWeight: 500, display: "block", marginBottom: 6 }}>
                    Kategori Kuliner
                  </label>
                  <div style={{ position: "relative" }}>
                    <Tag
                      size={17}
                      style={{
                        position: "absolute",
                        left: 14,
                        top: "50%",
                        transform: "translateY(-50%)",
                        color: "var(--muted-light)",
                        pointerEvents: "none",
                      }}
                    />
                    <select
                      className="input"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      style={{ paddingLeft: 42 }}
                    >
                      {UMKM_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Alamat */}
              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 13, fontWeight: 500, display: "block", marginBottom: 6 }}>
                  Alamat Lengkap Warung / Lokasi Pickup
                </label>
                <div style={{ position: "relative" }}>
                  <MapPin
                    size={18}
                    style={{
                      position: "absolute",
                      left: 14,
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "var(--muted-light)",
                    }}
                  />
                  <input
                    className="input"
                    type="text"
                    placeholder="Cth: Jl. Ketintang Baru No. 12, Surabaya"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    style={{ paddingLeft: 42 }}
                    required
                  />
                </div>
              </div>

              {/* WhatsApp & NIK */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 12, marginBottom: 14 }}>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 500, display: "block", marginBottom: 6 }}>
                    Nomor WhatsApp Aktif
                  </label>
                  <div style={{ position: "relative" }}>
                    <Phone
                      size={18}
                      style={{
                        position: "absolute",
                        left: 14,
                        top: "50%",
                        transform: "translateY(-50%)",
                        color: "var(--muted-light)",
                      }}
                    />
                    <input
                      className="input"
                      type="tel"
                      placeholder="Cth: 081234567890"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      style={{ paddingLeft: 42 }}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 13, fontWeight: 500, display: "block", marginBottom: 6 }}>
                    NIK Pemilik (16 Digit)
                  </label>
                  <div style={{ position: "relative" }}>
                    <IdCard
                      size={18}
                      style={{
                        position: "absolute",
                        left: 14,
                        top: "50%",
                        transform: "translateY(-50%)",
                        color: "var(--muted-light)",
                      }}
                    />
                    <input
                      className="input"
                      type="text"
                      inputMode="numeric"
                      maxLength={16}
                      placeholder="3578xxxxxxxxxxxx"
                      value={nik}
                      onChange={(e) => setNik(e.target.value.replace(/\D/g, "").slice(0, 16))}
                      style={{ paddingLeft: 42, fontFamily: "ui-monospace, monospace" }}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Upload Kartu Keluarga (KK) */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 13, fontWeight: 500, display: "block", marginBottom: 6 }}>
                  Upload Foto / Scan Kartu Keluarga (KK)
                </label>
                <label
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    padding: "16px 14px",
                    borderRadius: "var(--radius-md)",
                    border: kkDocumentUrl ? "1.5px solid var(--success)" : "1.5px dashed var(--border)",
                    backgroundColor: "var(--surface)",
                    cursor: "pointer",
                    textAlign: "center",
                  }}
                >
                  <FileUp size={20} style={{ color: kkDocumentUrl ? "var(--success)" : "var(--primary)" }} />
                  <span style={{ fontSize: 12.5, fontWeight: 600 }}>
                    {kkFileName || "Klik untuk pilih foto/scan KK (JPG, PNG, PDF maks 3MB)"}
                  </span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleKkChange}
                    style={{ display: "none" }}
                  />
                </label>
                {kkDocumentUrl && kkIsImage && (
                  <div
                    style={{
                      marginTop: 8,
                      borderRadius: "var(--radius-md)",
                      overflow: "hidden",
                      border: "1px solid var(--border)",
                      maxHeight: 140,
                    }}
                  >
                    <img
                      src={kkDocumentUrl}
                      alt="Pratinjau Kartu Keluarga"
                      style={{ width: "100%", maxHeight: 140, objectFit: "cover" }}
                    />
                  </div>
                )}
              </div>
            </>
          )}

          {/* Email & Password */}
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 13, fontWeight: 500, display: "block", marginBottom: 6 }}>
              Email
            </label>
            <div style={{ position: "relative" }}>
              <Mail
                size={18}
                style={{
                  position: "absolute",
                  left: 14,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--muted-light)",
                }}
              />
              <input
                className="input"
                type="email"
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ paddingLeft: 42 }}
                required
              />
            </div>
          </div>

          <div style={{ marginBottom: role === "seller" ? 18 : 24 }}>
            <label style={{ fontSize: 13, fontWeight: 500, display: "block", marginBottom: 6 }}>
              Password
            </label>
            <div style={{ position: "relative" }}>
              <Lock
                size={18}
                style={{
                  position: "absolute",
                  left: 14,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--muted-light)",
                }}
              />
              <input
                className="input"
                type={showPassword ? "text" : "password"}
                placeholder="Minimal 6 karakter"
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingLeft: 42, paddingRight: 42 }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute",
                  right: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  color: "var(--muted)",
                  padding: 4,
                  cursor: "pointer",
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Tanda Tangan Digital & Centangan Persetujuan untuk Mitra UMKM */}
          {role === "seller" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 22 }}>
              <SignaturePad onChange={setSignatureDataUrl} />

              {/* Centang 1: Kesediaan Kemitraan */}
              <label
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 10,
                  padding: "12px",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--border)",
                  backgroundColor: "var(--surface)",
                  fontSize: 12.5,
                  lineHeight: 1.55,
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  style={{ width: 17, height: 17, marginTop: 2, accentColor: "var(--primary)", flexShrink: 0 }}
                />
                <span>
                  Saya bersedia mematuhi seluruh ketentuan kemitraan SecondBit, menjamin keaslian data NIK &amp; Kartu Keluarga (KK) yang dilampirkan, menjaga kehalalan serta kelayakan pangan yang dijual, dan bersedia mengikuti proses mediasi atau evaluasi apabila terjadi kendala kualitas.
                </span>
              </label>

              {/* Centang 2: Telah Membaca SOP (wajib buka & scroll sampai bawah dulu) */}
              <div
                style={{
                  padding: "12px",
                  borderRadius: "var(--radius-md)",
                  border: agreedSop ? "1px solid var(--success)" : "1px solid var(--border)",
                  backgroundColor: agreedSop ? "var(--success-light)" : "var(--surface)",
                  fontSize: 12.5,
                  lineHeight: 1.55,
                }}
              >
                <label
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 10,
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={agreedSop}
                    onClick={handleSopCheckboxClick}
                    onChange={(e) => {
                      if (!hasReadSop) {
                        e.preventDefault();
                        setSopModalOpen(true);
                        return;
                      }
                      setAgreedSop(e.target.checked);
                    }}
                    style={{ width: 17, height: 17, marginTop: 2, accentColor: "var(--success)", flexShrink: 0 }}
                  />
                  <span>
                    Saya telah membaca, memahami, dan menyetujui{" "}
                    <strong>Standar Operasional Prosedur (SOP) Kemitraan &amp; Food Safety SecondBit</strong>.
                    {!hasReadSop && (
                      <span style={{ display: "block", fontSize: 11.5, color: "var(--primary)", fontWeight: 600, marginTop: 2 }}>
                        Klik centang ini untuk membuka &amp; membaca SOP hingga selesai terlebih dahulu.
                      </span>
                    )}
                    {hasReadSop && (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11.5, color: "var(--success)", fontWeight: 700, marginLeft: 6 }}>
                        <CheckCircle2 size={13} /> SOP sudah dibaca
                      </span>
                    )}
                  </span>
                </label>

                <div style={{ marginTop: 8, paddingLeft: 27, display: "flex", gap: 12, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={() => setSopModalOpen(true)}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                      fontSize: 11.5,
                      fontWeight: 700,
                      color: "var(--primary)",
                      background: "none",
                      border: "none",
                      padding: 0,
                      cursor: "pointer",
                    }}
                  >
                    <FileText size={13} /> Buka Popup SOP
                  </button>
                  <Link
                    to="/sop-mitra"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                      fontSize: 11.5,
                      fontWeight: 600,
                      color: "var(--muted)",
                      textDecoration: "underline",
                    }}
                  >
                    Buka Halaman SOP Lengkap ↗
                  </Link>
                </div>
              </div>
            </div>
          )}

          <button className="btn btn-primary btn-lg" type="submit" disabled={loading} style={{ width: "100%" }}>
            {loading ? "Mendaftarkan Akun..." : role === "seller" ? "Daftar Sebagai Mitra UMKM" : "Daftar Sekarang"}
          </button>
        </form>

        <div
          style={{
            textAlign: "center",
            marginTop: 24,
            fontSize: 14,
            color: "var(--muted)",
          }}
        >
          Sudah punya akun?{" "}
          <Link to="/login" style={{ color: "var(--primary)", fontWeight: 600 }}>
            Masuk
          </Link>
        </div>
      </div>

      <SopAgreementModal
        open={sopModalOpen}
        onCloseWithoutConfirm={() => setSopModalOpen(false)}
        onConfirmRead={() => {
          setHasReadSop(true);
          setAgreedSop(true);
          setSopModalOpen(false);
        }}
      />
    </main>
  );
}
