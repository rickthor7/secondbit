import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, ShoppingBag, Store, CheckCircle2, ArrowRight, Database } from "lucide-react";
import Swal from "sweetalert2";
import logoImg from "@/assets/images/logo.jpg";
import { getRoleHomePath, useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";

type RoleType = "buyer" | "seller";

interface RoleOption {
  value: RoleType;
  label: string;
  badge: string;
  desc: string;
  icon: typeof ShoppingBag;
  targetPath: string;
  placeholderEmail: string;
}

const ROLES: RoleOption[] = [
  {
    value: "buyer",
    label: "Pembeli",
    badge: "Buyer",
    desc: "Pesan & selamatkan makanan",
    icon: ShoppingBag,
    targetPath: "/buyer",
    placeholderEmail: "nama@email.com",
  },
  {
    value: "seller",
    label: "Mitra UMKM",
    badge: "Seller",
    desc: "Kelola menu & pesanan",
    icon: Store,
    targetPath: "/seller",
    placeholderEmail: "toko@email.com",
  },
];

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn, signOut, isSupabaseReady } = useAuth();
  const [role, setRole] = useState<RoleType>("buyer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const activeRoleConfig = ROLES.find((r) => r.value === role) || ROLES[0];

  const handleForgotPassword = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!supabase) {
      Swal.fire({
        icon: "error",
        title: "Layanan Tidak Tersedia",
        text: "Koneksi Supabase belum terkonfigurasi.",
        confirmButtonColor: "#EE4D2D",
      });
      return;
    }

    const result = await Swal.fire({
      title: "Reset Password",
      text: "Masukkan alamat email akun SecondBit kamu untuk menerima tautan reset password.",
      input: "email",
      inputValue: email,
      inputPlaceholder: "nama@email.com",
      showCancelButton: true,
      confirmButtonText: "Kirim Tautan Reset",
      cancelButtonText: "Batal",
      confirmButtonColor: "#EE4D2D",
    });

    if (!result.isConfirmed || !result.value) return;

    const { error } = await supabase.auth.resetPasswordForEmail(String(result.value).trim(), {
      redirectTo: `${window.location.origin}/login`,
    });

    if (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal Mengirim",
        text: error.message,
        confirmButtonColor: "#EE4D2D",
      });
      return;
    }

    Swal.fire({
      icon: "success",
      title: "Email Reset Terkirim",
      text: `Silakan periksa inbox atau folder spam ${result.value}.`,
      confirmButtonColor: "#EE4D2D",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const result = await signIn(email, password);
    setLoading(false);

    if (result.error || !result.profile) {
      Swal.fire({
        icon: "error",
        title: "Login Gagal",
        text: result.error || "Email atau password tidak sesuai.",
        confirmButtonColor: "#EE4D2D",
      });
      return;
    }

    const actualRole = result.profile.role;
    if (actualRole === "admin") {
      await signOut();
      Swal.fire({
        icon: "error",
        title: "Login Gagal",
        text: "Akun tidak ditemukan pada portal Pembeli atau Mitra UMKM.",
        confirmButtonColor: "#EE4D2D",
      });
      return;
    }

    const roleLabel = ROLES.find((r) => r.value === actualRole)?.label || actualRole;
    const fromPath = (location.state as { from?: string } | null)?.from;
    const targetPath =
      fromPath && fromPath.startsWith(`/${actualRole}`)
        ? fromPath
        : getRoleHomePath(actualRole);

    Swal.fire({
      icon: "success",
      title: "Login Berhasil!",
      html: `<div style="font-size: 15px; color: var(--muted); margin-top: 6px;">
        Selamat datang kembali, <b>${result.profile.name}</b> (${roleLabel}).<br/>
        Mengarahkan ke Dashboard...
      </div>`,
      confirmButtonColor: "#EE4D2D",
      timer: 1200,
      showConfirmButton: false,
    }).then(() => {
      navigate(targetPath, { replace: true });
    });
  };

  return (
    <main
      style={{
        minHeight: "85vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "48px 16px",
        backgroundColor: "var(--surface)",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 480,
          backgroundColor: "var(--background)",
          borderRadius: "var(--radius-xl)",
          boxShadow: "var(--shadow-lg)",
          padding: "36px 30px",
          border: "1px solid var(--border)",
          transition: "background-color 0.25s ease, border-color 0.25s ease",
        }}
      >
        {/* Logo & Header */}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <img
            src={logoImg}
            alt="SecondBit"
            style={{ height: 46, margin: "0 auto 14px", objectFit: "contain" }}
          />
          <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--foreground)" }}>
            Masuk ke SecondBit
          </h1>
          <p style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 4 }}>
            Masuk dengan akun terdaftar untuk mengakses dashboard kamu
          </p>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              marginTop: 10,
              padding: "4px 10px",
              borderRadius: "var(--radius-full)",
              fontSize: 11,
              fontWeight: 600,
              backgroundColor: isSupabaseReady ? "rgba(38, 170, 108, 0.12)" : "rgba(239, 68, 68, 0.12)",
              color: isSupabaseReady ? "var(--success)" : "var(--destructive)",
            }}
          >
            <Database size={12} />
            <span>
              {isSupabaseReady
                ? "Terhubung ke Supabase Auth & Database"
                : "Konfigurasi Supabase belum tersedia"}
            </span>
          </div>
        </div>

        {/* Role Selector Tabs */}
        <div style={{ marginBottom: 24 }}>
          <label
            style={{
              fontSize: 12.5,
              fontWeight: 600,
              color: "var(--muted)",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
              display: "block",
              marginBottom: 10,
            }}
          >
            Portal Role Akun
          </label>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: 10,
            }}
          >
            {ROLES.map((r) => {
              const isSelected = role === r.value;
              const Icon = r.icon;
              return (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setRole(r.value)}
                  style={{
                    position: "relative",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    padding: "14px 8px",
                    borderRadius: "var(--radius-lg)",
                    border: `2px solid ${
                      isSelected ? "var(--primary)" : "var(--border)"
                    }`,
                    backgroundColor: isSelected
                      ? "var(--primary-light)"
                      : "transparent",
                    cursor: "pointer",
                    transition: "all var(--transition-fast)",
                    outline: "none",
                  }}
                >
                  {isSelected && (
                    <span
                      style={{
                        position: "absolute",
                        top: 6,
                        right: 6,
                        color: "var(--primary)",
                        display: "flex",
                      }}
                    >
                      <CheckCircle2 size={14} />
                    </span>
                  )}
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: "var(--radius-full)",
                      backgroundColor: isSelected
                        ? "var(--primary)"
                        : "var(--surface)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: 8,
                      transition: "all var(--transition-fast)",
                    }}
                  >
                    <Icon
                      size={19}
                      style={{
                        color: isSelected ? "#fff" : "var(--muted)",
                      }}
                    />
                  </div>
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: isSelected ? 700 : 600,
                      color: isSelected
                        ? "var(--primary)"
                        : "var(--foreground)",
                    }}
                  >
                    {r.label}
                  </span>
                  <span
                    style={{
                      fontSize: 10.5,
                      color: isSelected ? "var(--primary-dark)" : "var(--muted)",
                      marginTop: 2,
                      textAlign: "center",
                      lineHeight: 1.2,
                    }}
                  >
                    {r.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {/* Email */}
          <div style={{ marginBottom: 16 }}>
            <label
              style={{
                fontSize: 13,
                fontWeight: 500,
                display: "block",
                marginBottom: 6,
                color: "var(--foreground)",
              }}
            >
              Email ({activeRoleConfig.label})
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
                placeholder={activeRoleConfig.placeholderEmail}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ paddingLeft: 42 }}
                required
              />
            </div>
          </div>

          {/* Password */}
          <div style={{ marginBottom: 22 }}>
            <label
              style={{
                fontSize: 13,
                fontWeight: 500,
                display: "block",
                marginBottom: 6,
                color: "var(--foreground)",
              }}
            >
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
                placeholder="Masukkan password"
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
            <div style={{ textAlign: "right", marginTop: 8 }}>
              <a
                href="#"
                onClick={handleForgotPassword}
                style={{ fontSize: 12.5, color: "var(--primary)", fontWeight: 500 }}
              >
                Lupa Password?
              </a>
            </div>
          </div>

          {/* Submit Button */}
          <button
            className="btn btn-primary btn-lg"
            type="submit"
            disabled={loading || !isSupabaseReady}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              fontSize: 15,
            }}
          >
            <span>{loading ? "Memproses..." : "Masuk ke Dashboard"}</span>
            <ArrowRight size={17} />
          </button>
        </form>

        {/* Footer Link */}
        <div
          style={{
            textAlign: "center",
            marginTop: 22,
            fontSize: 13.5,
            color: "var(--muted)",
          }}
        >
          Belum punya akun?{" "}
          <Link to="/register" style={{ color: "var(--primary)", fontWeight: 600 }}>
            Daftar Sekarang
          </Link>
        </div>
      </div>
    </main>
  );
}
