import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, ShieldCheck, ArrowRight, Database } from "lucide-react";
import Swal from "sweetalert2";
import logoImg from "@/assets/images/logo.jpg";
import { useAuth } from "@/hooks/useAuth";

export default function AdminLogin() {
  const navigate = useNavigate();
  const { signIn, signOut, isAuthenticated, role, isSupabaseReady } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated && role === "admin") {
      navigate("/admin", { replace: true });
    }
  }, [isAuthenticated, role, navigate]);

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
        confirmButtonColor: "#1E293B",
      });
      return;
    }

    if (result.profile.role !== "admin") {
      await signOut();
      Swal.fire({
        icon: "error",
        title: "Akses Ditolak",
        text: "Akun ini tidak memiliki hak akses Administrator.",
        confirmButtonColor: "#1E293B",
      });
      return;
    }

    Swal.fire({
      icon: "success",
      title: "Akses Diterima",
      text: `Selamat datang, ${result.profile.name}. Mengarahkan ke Command Center...`,
      confirmButtonColor: "#1E293B",
      timer: 1000,
      showConfirmButton: false,
    }).then(() => {
      navigate("/admin", { replace: true });
    });
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 16px",
        background: "linear-gradient(135deg, #0F172A 0%, #1E293B 100%)",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 420,
          backgroundColor: "var(--background)",
          borderRadius: "var(--radius-xl)",
          boxShadow: "0 20px 50px rgba(0, 0, 0, 0.35)",
          padding: "36px 30px",
          border: "1px solid var(--border)",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: 26 }}>
          <img
            src={logoImg}
            alt="SecondBit"
            style={{ height: 40, margin: "0 auto 14px", objectFit: "contain", borderRadius: 8 }}
          />
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "4px 12px",
              borderRadius: "var(--radius-full)",
              backgroundColor: "rgba(30, 41, 59, 0.1)",
              color: "var(--foreground)",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.4px",
              textTransform: "uppercase",
              marginBottom: 10,
            }}
          >
            <ShieldCheck size={14} />
            <span>Portal Khusus Administrator</span>
          </div>
          <h1 style={{ fontSize: 21, fontWeight: 700, color: "var(--foreground)" }}>
            Masuk Super Admin
          </h1>
          <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>
            Akses terbatas untuk pengelolaan sistem SecondBit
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
              {isSupabaseReady ? "Supabase Auth Terhubung" : "Supabase Belum Terkonfigurasi"}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 13, fontWeight: 500, display: "block", marginBottom: 6 }}>
              Email Administrator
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
                placeholder="admin@secondbit.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ paddingLeft: 42 }}
                required
              />
            </div>
          </div>

          <div style={{ marginBottom: 22 }}>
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
          </div>

          <button
            className="btn btn-lg"
            type="submit"
            disabled={loading || !isSupabaseReady}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              fontSize: 14.5,
              fontWeight: 700,
              backgroundColor: "#0F172A",
              color: "#fff",
              borderRadius: "var(--radius-md)",
            }}
          >
            <span>{loading ? "Memverifikasi..." : "Masuk ke Command Center"}</span>
            <ArrowRight size={17} />
          </button>
        </form>
      </div>
    </main>
  );
}
