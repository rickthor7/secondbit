import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  Plus,
  QrCode,
  DollarSign,
  TrendingUp,
  BarChart3,
  Star,
  ShoppingBag,
  ChevronRight,
  Leaf,
  ShieldCheck,
} from "lucide-react";
import { formatPrice } from "@/utils/format";
import { useAuth } from "@/hooks/useAuth";
import {
  fetchSellerOrders,
  fetchSellerSalesAnalytics,
  fetchSellerSettlements,
  fetchSellerUMKM,
} from "@/services/database";
import type { DailySalesPoint, SellerOrder, UMKM } from "@/types";
import QuickDailyHabitLog from "@/components/seller/QuickDailyHabitLog";
import AISalesInsight from "@/components/seller/AISalesInsight";
import RevenueTrendChart from "@/components/seller/RevenueTrendChart";
import StatusPill from "@/components/dashboard/StatusPill";

export default function SellerDashboard() {
  const { profile } = useAuth();
  const [umkm, setUmkm] = useState<UMKM | null>(null);
  const [umkmLoaded, setUmkmLoaded] = useState(false);
  const [sellerOrders, setSellerOrders] = useState<SellerOrder[]>([]);
  const [salesHistory, setSalesHistory] = useState<DailySalesPoint[]>([]);
  const [availableBalance, setAvailableBalance] = useState<number>(0);

  useEffect(() => {
    let active = true;
    fetchSellerUMKM(profile?.id, profile?.umkmId).then(async (shop) => {
      if (!active) return;
      setUmkm(shop);
      setUmkmLoaded(true);
      if (!shop) return;
      const [orders, analytics, settlements] = await Promise.all([
        fetchSellerOrders(shop.id),
        fetchSellerSalesAnalytics(shop.id),
        fetchSellerSettlements(shop.id),
      ]);
      if (!active) return;
      setSellerOrders(orders);
      setSalesHistory(analytics.history30d);
      const completedTotal = orders
        .filter((o) => o.status === "Selesai")
        .reduce((sum, o) => sum + o.total, 0);
      const settledTotal = settlements.reduce((sum, s) => sum + s.amount, 0);
      const waitingAmount = settlements
        .filter((s) => s.status === "Menunggu")
        .reduce((sum, s) => sum + s.amount, 0);
      setAvailableBalance(Math.max(waitingAmount, completedTotal - settledTotal, 0));
    });
    return () => {
      active = false;
    };
  }, [profile?.id, profile?.umkmId]);

  const pendingOrders = sellerOrders.filter(
    (order) => order.status === "Baru Dibayar" || order.status === "Siap Pickup"
  );
  const todayStats = salesHistory[salesHistory.length - 1];

  return (
    <main style={{ minHeight: "80vh", backgroundColor: "var(--surface)" }}>
      {/* Header */}
      <div
        style={{
          background: "linear-gradient(135deg, #222 0%, #444 100%)",
          padding: "32px 0 48px",
          color: "#fff",
        }}
      >
        <div className="container">
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: "var(--radius-lg)",
                backgroundColor: "rgba(255,255,255,0.15)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              🏪
            </div>
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 700 }}>{umkm?.name || profile?.shopName || profile?.name || "Toko UMKM"}</h1>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, opacity: 0.8 }}>
                <span className="badge badge-mvp" style={{ fontSize: 10 }}>{umkm?.isMVP ? "Mitra MVP" : "Mitra UMKM"}</span>
                <span>•</span>
                <Star size={12} fill="#FFD700" stroke="#FFD700" />
                <span>{umkm?.rating ?? 0} ({umkm?.ratingCount ?? 0} ulasan)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{ marginTop: -24, paddingBottom: 40 }}>
        {/* Stats Cards */}
        <div
          id="seller-overview"
          className="dash-section"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: 12,
            marginBottom: 24,
          }}
        >
          {[
            { label: "Penjualan Hari Ini", value: formatPrice(todayStats?.revenue ?? 0), icon: DollarSign, color: "var(--success)", change: "hari ini" },
            { label: "Pesanan Masuk", value: String(pendingOrders.length), icon: ShoppingBag, color: "var(--primary)", change: "perlu diproses" },
            { label: "Porsi Terjual", value: String(todayStats?.portions ?? 0), icon: TrendingUp, color: "var(--info)", change: "hari ini" },
            { label: "Surplus Rescue", value: String(todayStats?.surplus ?? 0), icon: Leaf, color: "var(--success)", change: "terselamatkan" },
          ].map(({ label, value, icon: Icon, color, change }) => (
            <div
              key={label}
              style={{
                backgroundColor: "var(--background)",
                borderRadius: "var(--radius-xl)",
                boxShadow: "var(--shadow-sm)",
                padding: "18px 20px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 12, color: "var(--muted)" }}>{label}</span>
                <Icon size={18} style={{ color }} />
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "var(--foreground)", marginBottom: 2 }}>
                {value}
              </div>
              <div style={{ fontSize: 11, color, fontWeight: 500 }}>{change}</div>
            </div>
          ))}
        </div>

        {/* Pembiasaan UMKM Input Ringan 30 Detik */}
        <div id="seller-daily-habit" className="dash-section">
          <QuickDailyHabitLog />
        </div>

        {/* AI Sales Analysis dengan Kalender Akademik & Cuaca */}
        <div id="seller-ai" className="dash-section">
          {umkmLoaded && (
            <AISalesInsight
              umkmId={umkm?.id || ""}
              umkmName={umkm?.name || profile?.shopName || profile?.name}
              umkmCategory={umkm?.category}
            />
          )}
        </div>

        {/* Tren omzet interaktif */}
        <div id="seller-trend" className="dash-section" style={{ marginBottom: 24 }}>
          <RevenueTrendChart data={salesHistory} />
        </div>

        {/* Quick Actions */}
        <div
          style={{
            backgroundColor: "var(--background)",
            borderRadius: "var(--radius-xl)",
            boxShadow: "var(--shadow-sm)",
            padding: "20px",
            marginBottom: 24,
          }}
        >
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Aksi Cepat</h3>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))",
              gap: 12,
            }}
          >
            {[
              { icon: Plus, label: "Tambah Produk", path: "/seller/products", color: "var(--primary)" },
              { icon: Leaf, label: "Tambah Surplus", path: "/seller/surplus", color: "var(--success)" },
              { icon: ShieldCheck, label: "SOP & Risiko", path: "/seller/sop-risk", color: "#6366F1" },
              { icon: QrCode, label: "Scanner QR", path: "/seller/scanner", color: "var(--info)" },
              { icon: BarChart3, label: "Analisis", path: "/seller/analytics", color: "var(--warning)" },
            ].map(({ icon: Icon, label, path, color }) => (
              <Link
                key={label}
                to={path}
                className="btn"
                style={{
                  flexDirection: "column",
                  gap: 6,
                  padding: "14px 8px",
                  backgroundColor: `${color}10`,
                  color,
                  borderRadius: "var(--radius-lg)",
                  fontSize: 11,
                  fontWeight: 500,
                }}
              >
                <Icon size={22} />
                {label}
              </Link>
            ))}
          </div>
        </div>

        {/* Pending Orders */}
        <div
          id="seller-orders"
          className="dash-section"
          style={{
            backgroundColor: "var(--background)",
            borderRadius: "var(--radius-xl)",
            boxShadow: "var(--shadow-sm)",
            padding: "20px",
            marginBottom: 24,
          }}
        >
          <div className="section-header" style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600 }}>
              Pesanan Masuk
              <span
                style={{
                  backgroundColor: "var(--primary)",
                  color: "#fff",
                  borderRadius: "var(--radius-full)",
                  padding: "2px 8px",
                  fontSize: 11,
                  marginLeft: 8,
                  fontWeight: 700,
                }}
              >
                {pendingOrders.length}
              </span>
            </h3>
            <Link to="/seller/orders" className="section-link">
              Lihat Semua <ChevronRight size={16} />
            </Link>
          </div>
          {pendingOrders.map((order) => (
            <div
              key={order.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "14px 0",
                borderBottom: "1px solid var(--border-light)",
                gap: 12,
              }}
            >
              <div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>{order.id}</div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{order.items}</div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>{order.customer}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ marginBottom: 4 }}>
                  <StatusPill label={order.status} />
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--foreground)" }}>
                  {formatPrice(order.total)}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Balance */}
        <div
          id="seller-balance"
          className="dash-section"
          style={{
            background: "linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)",
            borderRadius: "var(--radius-xl)",
            padding: "24px",
            color: "#fff",
          }}
        >
          <div style={{ fontSize: 13, opacity: 0.8, marginBottom: 4 }}>Saldo Tersedia</div>
          <div style={{ fontSize: 28, fontWeight: 800, marginBottom: 12 }}>{formatPrice(availableBalance)}</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Link
              to="/seller/balance"
              className="btn"
              style={{
                backgroundColor: "rgba(255,255,255,0.2)",
                color: "#fff",
                border: "1px solid rgba(255,255,255,0.3)",
              }}
            >
              <DollarSign size={16} /> Cairkan Dana
            </Link>
            <Link
              to="/seller/balance"
              className="btn"
              style={{
                backgroundColor: "transparent",
                color: "#fff",
                border: "1px solid rgba(255,255,255,0.3)",
              }}
            >
              Riwayat Settlement
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
