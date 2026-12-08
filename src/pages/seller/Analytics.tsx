import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { DollarSign, ShoppingBag, Package, TrendingUp, ArrowRight } from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import StatCard from "@/components/dashboard/StatCard";
import Panel from "@/components/dashboard/Panel";
import DataTable, { type DataColumn } from "@/components/dashboard/DataTable";
import AISalesInsight from "@/components/seller/AISalesInsight";
import RevenueTrendChart from "@/components/seller/RevenueTrendChart";
import { formatPrice } from "@/utils/format";
import { useAuth } from "@/hooks/useAuth";
import { fetchSellerSalesAnalytics, fetchSellerUMKM } from "@/services/database";
import type { DailySalesPoint, UMKM } from "@/types";

type SalesRow = DailySalesPoint & { id: string };

const columns: DataColumn<SalesRow>[] = [
  {
    key: "day",
    header: "Hari",
    render: (row) => (
      <div>
        <div style={{ fontWeight: 600 }}>{row.label}</div>
        <div style={{ fontSize: 11, color: "var(--muted)" }}>
          {new Date(row.date).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
        </div>
      </div>
    ),
  },
  {
    key: "revenue",
    header: "Omzet",
    align: "right",
    render: (row) => <strong>{formatPrice(row.revenue)}</strong>,
  },
  { key: "orders", header: "Pesanan", align: "right", render: (row) => row.orders },
  { key: "portions", header: "Porsi", align: "right", render: (row) => row.portions },
  {
    key: "surplus",
    header: "Surplus",
    align: "right",
    render: (row) => (
      <span style={{ color: row.surplus > 6 ? "var(--warning)" : "var(--muted)" }}>
        {row.surplus} porsi
      </span>
    ),
  },
];

export default function SellerAnalytics() {
  const { profile } = useAuth();
  const [umkm, setUmkm] = useState<UMKM | null>(null);
  const [umkmLoaded, setUmkmLoaded] = useState(false);
  const [weeklySales, setWeeklySales] = useState<DailySalesPoint[]>([]);
  const [salesHistory, setSalesHistory] = useState<DailySalesPoint[]>([]);

  useEffect(() => {
    let active = true;
    fetchSellerUMKM(profile?.id, profile?.umkmId).then(async (shop) => {
      if (!active) return;
      setUmkm(shop);
      setUmkmLoaded(true);
      if (!shop) return;
      const analytics = await fetchSellerSalesAnalytics(shop.id);
      if (!active) return;
      setWeeklySales(analytics.weekly7d);
      setSalesHistory(analytics.history30d);
    });
    return () => {
      active = false;
    };
  }, [profile?.id, profile?.umkmId]);

  const revenue = weeklySales.reduce((sum, day) => sum + day.revenue, 0);
  const orderCount = weeklySales.reduce((sum, day) => sum + day.orders, 0);
  const portions = weeklySales.reduce((sum, day) => sum + day.portions, 0);
  const average = weeklySales.length ? Math.round(revenue / weeklySales.length) : 0;

  const rows: SalesRow[] = weeklySales.map((day) => ({ ...day, id: day.date }));

  return (
    <main style={{ minHeight: "80vh", backgroundColor: "var(--surface)", paddingBottom: 40 }}>
      <div className="container" style={{ paddingTop: 24 }}>
        <PageHeader
          kicker="Portal Mitra"
          title="Analisis Penjualan"
          description="Ringkasan performa toko, tren omzet interaktif, prediksi omzet, dan rekomendasi stok dari mesin analisis SecondBit."
          actions={
            <Link to="/seller/orders" className="btn btn-outline">
              Pesanan Masuk
            </Link>
          }
        />

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
            gap: 12,
            marginBottom: 20,
          }}
        >
          <StatCard label="Omzet 7 Hari" value={formatPrice(revenue)} icon={DollarSign} tone="success" hint="+12% vs pekan lalu" />
          <StatCard label="Rata-rata / Hari" value={formatPrice(average)} icon={TrendingUp} tone="primary" />
          <StatCard label="Total Pesanan" value={String(orderCount)} icon={ShoppingBag} tone="info" />
          <StatCard label="Porsi Terjual" value={String(portions)} icon={Package} tone="warning" />
        </div>

        <div style={{ marginBottom: 20 }}>
          <RevenueTrendChart data={salesHistory} />
        </div>

        <div style={{ marginBottom: 20 }}>
          {umkmLoaded && (
            <AISalesInsight
              umkmId={umkm?.id || ""}
              umkmName={umkm?.name || profile?.shopName || profile?.name}
              umkmCategory={umkm?.category}
              defaultExpanded
            />
          )}
        </div>

        <Panel
          title="Rincian Harian"
          description="Tujuh hari terakhir, dari yang paling lama sampai hari ini."
          action={
            <Link
              to="/seller/products"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                fontSize: 12,
                fontWeight: 700,
                color: "var(--primary)",
              }}
            >
              Kelola Produk <ArrowRight size={13} />
            </Link>
          }
        >
          <DataTable columns={columns} rows={rows} minWidth={560} />
        </Panel>
      </div>
    </main>
  );
}
