import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  Wallet,
  ChevronRight,
  QrCode,
  RotateCcw,
  Flag,
  X,
} from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import StatCard from "@/components/dashboard/StatCard";
import Panel from "@/components/dashboard/Panel";
import QrTicket from "@/components/dashboard/QrTicket";
import StatusPill, { type PillTone } from "@/components/dashboard/StatusPill";
import { formatPrice } from "@/utils/format";
import { useAuth } from "@/hooks/useAuth";
import { fetchBuyerOrders } from "@/services/database";
import { showReportUMKMModal } from "@/utils/showReportUMKMModal";
import type { Order, OrderStatus } from "@/types";

const STATUS_META: Record<OrderStatus, { label: string; tone: PillTone }> = {
  pending_payment: { label: "Menunggu Pembayaran", tone: "warning" },
  paid: { label: "Dibayar", tone: "info" },
  ready_for_pickup: { label: "Siap Pickup", tone: "success" },
  picked_up: { label: "Sudah Diambil", tone: "success" },
  completed: { label: "Selesai", tone: "success" },
  cancelled: { label: "Dibatalkan", tone: "danger" },
  expired: { label: "Kedaluwarsa", tone: "neutral" },
  refund_requested: { label: "Refund Ditinjau", tone: "warning" },
  refunded: { label: "Dana Dikembalikan", tone: "info" },
};

type Filter = "all" | "active" | "done";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "active", label: "Berlangsung" },
  { id: "done", label: "Riwayat" },
];

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function BuyerOrders() {
  const { profile } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [qrModalOrder, setQrModalOrder] = useState<Order | null>(null);

  useEffect(() => {
    let active = true;
    if (!profile?.id) return () => { active = false; };
    fetchBuyerOrders(profile.id).then((data) => {
      if (active) setOrders(data);
    });
    return () => {
      active = false;
    };
  }, [profile?.id]);

  const visibleOrders = useMemo(() => {
    const sorted = [...orders].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    if (filter === "active") {
      return sorted.filter((o) => !["completed", "cancelled", "refunded"].includes(o.status));
    }
    if (filter === "done") {
      return sorted.filter((o) => ["completed", "cancelled", "refunded"].includes(o.status));
    }
    return sorted;
  }, [filter, orders]);

  const activeCount = orders.filter(
    (o) => !["completed", "cancelled", "refunded"].includes(o.status)
  ).length;
  const completedCount = orders.filter((o) => o.status === "completed").length;
  const totalSpent = orders
    .filter((o) => o.status === "completed")
    .reduce((sum, o) => sum + o.totalPrice, 0);

  return (
    <main style={{ minHeight: "80vh", backgroundColor: "var(--surface)", paddingBottom: 40 }}>
      <div className="container" style={{ paddingTop: 24 }}>
        <PageHeader
          kicker="Akun Pembeli"
          title="Pesanan Saya"
          description="Semua pesanan, status pickup, dan riwayat belanja kamu ada di sini."
          actions={
            <Link to="/explore" className="btn btn-primary">
              Cari Makanan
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
          <StatCard label="Total Pesanan" value={String(orders.length)} icon={ClipboardList} />
          <StatCard label="Berlangsung" value={String(activeCount)} icon={Clock} tone="warning" hint="Menunggu pickup" />
          <StatCard label="Selesai" value={String(completedCount)} icon={CheckCircle2} tone="success" />
          <StatCard label="Total Belanja" value={formatPrice(totalSpent)} icon={Wallet} tone="info" />
        </div>

        <Panel
          title="Daftar Pesanan"
          action={
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {FILTERS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  style={{
                    padding: "6px 12px",
                    borderRadius: "var(--radius-full)",
                    border: "1px solid",
                    borderColor: filter === item.id ? "var(--primary)" : "var(--border)",
                    backgroundColor: filter === item.id ? "var(--primary-light)" : "transparent",
                    color: filter === item.id ? "var(--primary)" : "var(--muted)",
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          }
        >
          {visibleOrders.length === 0 ? (
            <div style={{ textAlign: "center", padding: "36px 16px", color: "var(--muted)", fontSize: 13 }}>
              Tidak ada pesanan di kategori ini.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {visibleOrders.map((order) => {
                const meta = STATUS_META[order.status];
                const isPickup = order.status === "ready_for_pickup" || order.status === "paid";

                return (
                  <div
                    key={order.id}
                    style={{
                      border: "1px solid var(--border)",
                      borderRadius: "var(--radius-lg)",
                      padding: "14px 16px",
                      display: "flex",
                      gap: 14,
                      alignItems: "center",
                      flexWrap: "wrap",
                    }}
                  >
                    <div style={{ display: "flex", gap: 10, flex: "1 1 260px", minWidth: 0 }}>
                      {order.products.slice(0, 2).map((product) => (
                        <img
                          key={product.productId}
                          src={product.image}
                          alt={product.productName}
                          loading="lazy"
                          style={{
                            width: 54,
                            height: 54,
                            borderRadius: "var(--radius-md)",
                            objectFit: "cover",
                            flexShrink: 0,
                          }}
                        />
                      ))}

                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            flexWrap: "wrap",
                            marginBottom: 3,
                          }}
                        >
                          <StatusPill label={meta.label} tone={meta.tone} />
                          <span style={{ fontSize: 11, color: "var(--muted)" }}>
                            {order.orderNumber} · {formatDate(order.createdAt)}
                          </span>
                        </div>
                        <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 2 }}>
                          {order.products.map((p) => `${p.quantity}x ${p.productName}`).join(", ")}
                        </div>
                        <div style={{ fontSize: 12, color: "var(--muted)" }}>
                          {order.umkmName} · Pickup {order.pickupTime}
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        marginLeft: "auto",
                      }}
                    >
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: 11, color: "var(--muted)" }}>Total</div>
                        <div style={{ fontSize: 15, fontWeight: 800 }}>
                          {formatPrice(order.totalPrice)}
                        </div>
                      </div>

                      {isPickup ? (
                        <button
                          type="button"
                          onClick={() => setQrModalOrder(order)}
                          className="btn"
                          style={{
                            backgroundColor: "var(--primary)",
                            color: "#fff",
                            fontSize: 12,
                            padding: "8px 12px",
                          }}
                        >
                          <QrCode size={14} /> Tiket QR
                        </button>
                      ) : order.status === "completed" ? (
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <button
                            type="button"
                            onClick={() =>
                              showReportUMKMModal({
                                umkmName: order.umkmName,
                                orderNumber: order.orderNumber,
                              })
                            }
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 4,
                              fontSize: 11.5,
                              fontWeight: 600,
                              color: "var(--muted)",
                              border: "1px solid var(--border)",
                              backgroundColor: "var(--surface)",
                              borderRadius: "var(--radius-md)",
                              padding: "7px 10px",
                              cursor: "pointer",
                            }}
                            title="Laporkan masalah kualitas atau pelayanan"
                          >
                            <Flag size={12} style={{ color: "var(--destructive)" }} />
                            Laporkan
                          </button>
                          <Link
                            to="/explore"
                            className="btn"
                            style={{
                              backgroundColor: "var(--surface)",
                              color: "var(--foreground)",
                              fontSize: 12,
                              padding: "8px 12px",
                            }}
                          >
                            <RotateCcw size={14} /> Beli Lagi
                          </Link>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            showReportUMKMModal({
                              umkmName: order.umkmName,
                              orderNumber: order.orderNumber,
                            })
                          }
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                            fontSize: 11.5,
                            fontWeight: 600,
                            color: "var(--muted)",
                            border: "1px solid var(--border)",
                            backgroundColor: "var(--surface)",
                            borderRadius: "var(--radius-md)",
                            padding: "7px 10px",
                            cursor: "pointer",
                          }}
                          title="Laporkan masalah dengan pesanan ini"
                        >
                          <Flag size={12} style={{ color: "var(--destructive)" }} />
                          Laporkan
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Panel>
      </div>

      {qrModalOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Tiket QR Pickup"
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
            onClick={() => setQrModalOrder(null)}
            style={{
              position: "absolute",
              inset: 0,
              backgroundColor: "rgba(15, 23, 42, 0.55)",
              backdropFilter: "blur(3px)",
            }}
          />
          <div
            style={{
              position: "relative",
              width: "min(380px, 100%)",
              backgroundColor: "var(--background)",
              borderRadius: "var(--radius-xl)",
              border: "1px solid var(--border)",
              boxShadow: "var(--shadow-xl)",
              padding: "22px 20px",
              zIndex: 1,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700 }}>Tiket QR Pickup</div>
                <div style={{ fontSize: 11.5, color: "var(--muted)" }}>{qrModalOrder.umkmName}</div>
              </div>
              <button
                type="button"
                onClick={() => setQrModalOrder(null)}
                className="btn btn-icon btn-ghost"
                aria-label="Tutup"
                style={{ width: 32, height: 32, borderRadius: "var(--radius-full)" }}
              >
                <X size={17} />
              </button>
            </div>

            <QrTicket
              code={qrModalOrder.pickupCode || qrModalOrder.qrCode || qrModalOrder.orderNumber}
              size={196}
              caption={`${qrModalOrder.orderNumber} · Pickup ${qrModalOrder.pickupTime}`}
              fileName={qrModalOrder.orderNumber}
            />

            <div style={{ marginTop: 16, display: "flex", gap: 8 }}>
              <Link
                to="/buyer/pickup"
                onClick={() => setQrModalOrder(null)}
                className="btn btn-primary"
                style={{ flex: 1, fontSize: 12.5 }}
              >
                Buka Halaman Pickup
              </Link>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
