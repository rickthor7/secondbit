import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ScanLine,
  QrCode,
  CheckCircle2,
  XCircle,
  Keyboard,
  ArrowRight,
  Info,
  Camera,
  CameraOff,
  ImageUp,
  Store,
} from "lucide-react";
import Swal from "sweetalert2";
import PageHeader from "@/components/dashboard/PageHeader";
import Panel from "@/components/dashboard/Panel";
import StatusPill from "@/components/dashboard/StatusPill";
import QrTicket from "@/components/dashboard/QrTicket";
import { formatPrice } from "@/utils/format";
import { decodeQrFromFile, decodeQrFromImageData } from "@/utils/qr";
import { useAuth } from "@/hooks/useAuth";
import {
  fetchSellerOrders,
  fetchSellerUMKM,
  lookupSellerOrderByCode,
  updateSellerOrderStatus,
} from "@/services/database";
import type { SellerOrder, UMKM } from "@/types";

type ScanResult =
  | { state: "idle" }
  | { state: "checking"; code: string }
  | { state: "notfound"; code: string }
  | { state: "found"; order: SellerOrder };

type ScannerTab = "scan" | "generator";

export default function SellerScanner() {
  const { profile } = useAuth();
  const [umkm, setUmkm] = useState<UMKM | null>(null);
  const [sellerOrders, setSellerOrders] = useState<SellerOrder[]>([]);
  const [activeTab, setActiveTab] = useState<ScannerTab>("scan");

  // Scanner state
  const [code, setCode] = useState("");
  const [result, setResult] = useState<ScanResult>({ state: "idle" });
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Generator state
  const [generatorMode, setGeneratorMode] = useState<"store" | "order" | "custom">("store");
  const [selectedOrderCode, setSelectedOrderCode] = useState("");
  const [customQrValue, setCustomQrValue] = useState("");

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const navigate = useNavigate();

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    let active = true;
    fetchSellerUMKM(profile?.id, profile?.umkmId).then((shop) => {
      if (!active || !shop) return;
      setUmkm(shop);
      fetchSellerOrders(shop.id).then((orders) => {
        if (!active) return;
        setSellerOrders(orders);
        const firstActive = orders.find(
          (o) => o.status === "Siap Pickup" || o.status === "Baru Dibayar"
        );
        if (firstActive) {
          setSelectedOrderCode(firstActive.pickupCode || firstActive.id);
        }
      });
    });
    return () => {
      active = false;
      stopCamera();
    };
  }, [profile?.id, profile?.umkmId, stopCamera]);

  useEffect(() => {
    if (activeTab !== "scan") {
      stopCamera();
    }
  }, [activeTab, stopCamera]);

  const checkCode = useCallback(
    async (value: string) => {
      const trimmed = value.trim();
      if (!trimmed) return;
      const normalized = trimmed.toLowerCase();

      const localFound = sellerOrders.find(
        (order) =>
          order.pickupCode.toLowerCase() === normalized ||
          order.id.toLowerCase() === normalized ||
          (order.qrCode && order.qrCode.toLowerCase() === normalized)
      );

      if (localFound) {
        setResult({ state: "found", order: localFound });
        return;
      }

      if (umkm?.id) {
        setResult({ state: "checking", code: trimmed });
        const remoteFound = await lookupSellerOrderByCode(umkm.id, trimmed);
        if (remoteFound) {
          setSellerOrders((prev) =>
            prev.some((o) => o.id === remoteFound.id) ? prev : [remoteFound, ...prev]
          );
          setResult({ state: "found", order: remoteFound });
          return;
        }
      }

      setResult({ state: "notfound", code: trimmed });
    },
    [sellerOrders, umkm?.id]
  );

  const startCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Browser ini tidak mendukung akses kamera. Gunakan upload gambar QR atau input manual.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);

      // Attach stream after state renders video element
      window.requestAnimationFrame(() => {
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        void video.play();

        const scanFrame = () => {
          const v = videoRef.current;
          const c = canvasRef.current;
          if (!v || !c || !streamRef.current) return;

          if (v.readyState === v.HAVE_ENOUGH_DATA && v.videoWidth > 0 && v.videoHeight > 0) {
            c.width = v.videoWidth;
            c.height = v.videoHeight;
            const ctx = c.getContext("2d", { willReadFrequently: true });
            if (ctx) {
              ctx.drawImage(v, 0, 0, c.width, c.height);
              const imgData = ctx.getImageData(0, 0, c.width, c.height);
              const decoded = decodeQrFromImageData(imgData.data, c.width, c.height);
              if (decoded) {
                setCode(decoded);
                stopCamera();
                void checkCode(decoded);
                return;
              }
            }
          }
          rafRef.current = requestAnimationFrame(scanFrame);
        };

        rafRef.current = requestAnimationFrame(scanFrame);
      });
    } catch {
      setCameraError(
        "Izin kamera ditolak atau kamera tidak ditemukan. Anda tetap dapat mengunggah foto QR atau mengetik kode."
      );
      stopCamera();
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      const decoded = await decodeQrFromFile(file);
      if (!decoded) {
        await Swal.fire({
          icon: "warning",
          title: "QR Tidak Terbaca",
          text: "Pastikan gambar berisi QR Code yang jelas dan tidak terpotong.",
          confirmButtonColor: "#EE4D2D",
        });
        return;
      }
      setCode(decoded);
      await checkCode(decoded);
    } catch {
      await Swal.fire({
        icon: "error",
        title: "Gagal Memproses Gambar",
        text: "File tidak dapat dibaca sebagai gambar QR.",
        confirmButtonColor: "#EE4D2D",
      });
    }
  };

  const activePickupCodes = sellerOrders
    .filter((o) => o.status === "Siap Pickup" || o.status === "Baru Dibayar")
    .slice(0, 4)
    .map((o) => o.pickupCode);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await checkCode(code);
  };

  const handleHandover = async (order: SellerOrder) => {
    if (order.status === "Selesai") {
      await Swal.fire({
        icon: "info",
        title: "Pesanan Sudah Selesai",
        text: `Pesanan ${order.id} sudah diserahkan sebelumnya.`,
        confirmButtonColor: "#EE4D2D",
      });
      return;
    }

    if (order.status !== "Siap Pickup") {
      const info = await Swal.fire({
        icon: "info",
        title: "Pesanan belum siap",
        text: `Status pesanan ${order.id} masih "${order.status}". Terima dan siapkan dulu di halaman Pesanan Masuk.`,
        confirmButtonText: "Buka Pesanan Masuk",
        confirmButtonColor: "#EE4D2D",
      });
      if (info.isConfirmed) navigate("/seller/orders");
      return;
    }

    const confirm = await Swal.fire({
      icon: "question",
      title: "Serahkan pesanan?",
      html: `<div style="font-size:13px;color:#555;line-height:1.7;">
        <strong>${order.id}</strong><br/>
        ${order.customer} — ${order.items}<br/>
        ${formatPrice(order.total)}
      </div>`,
      showCancelButton: true,
      confirmButtonText: "Ya, serahkan",
      cancelButtonText: "Batal",
      confirmButtonColor: "#EE4D2D",
      cancelButtonColor: "#757575",
      reverseButtons: true,
    });

    if (!confirm.isConfirmed) return;

    await updateSellerOrderStatus(order.id, "Selesai");
    setSellerOrders((prev) =>
      prev.map((o) => (o.id === order.id ? { ...o, status: "Selesai" } : o))
    );
    setResult({ state: "found", order: { ...order, status: "Selesai" } });

    await Swal.fire({
      icon: "success",
      title: "Serah terima berhasil",
      text: `Pesanan ${order.id} sudah diserahkan ke ${order.customer}.`,
      confirmButtonColor: "#EE4D2D",
    });
  };

  const storeQrUrl =
    typeof window !== "undefined" && umkm?.slug
      ? `${window.location.origin}/umkm/${umkm.slug}`
      : "https://secondbit.id";

  const generatorPayload =
    generatorMode === "store"
      ? storeQrUrl
      : generatorMode === "order"
      ? selectedOrderCode || activePickupCodes[0] || "PKP-0001"
      : customQrValue.trim() || storeQrUrl;

  return (
    <main style={{ minHeight: "80vh", backgroundColor: "var(--surface)", paddingBottom: 40 }}>
      <div className="container" style={{ paddingTop: 24 }}>
        <PageHeader
          kicker="Kelola Toko"
          title="Scanner & Generator QR"
          description="Pindai tiket QR pembeli lewat kamera/foto secara langsung, atau buat QR toko dan pesanan untuk dicetak."
          actions={
            <Link to="/seller/orders" className="btn btn-outline">
              Pesanan Masuk
            </Link>
          }
        />

        {/* Mode Tabs */}
        <div style={{ display: "flex", gap: 8, marginBottom: 18, flexWrap: "wrap" }}>
          {[
            { id: "scan" as const, label: "Scan QR Pickup", icon: ScanLine },
            { id: "generator" as const, label: "Generator QR Toko & Pesanan", icon: QrCode },
          ].map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className="btn btn-sm"
                style={{
                  gap: 6,
                  borderRadius: "var(--radius-full)",
                  padding: "8px 16px",
                  backgroundColor: active ? "var(--primary)" : "var(--background)",
                  color: active ? "#fff" : "var(--foreground)",
                  border: active ? "1px solid var(--primary)" : "1px solid var(--border)",
                }}
              >
                <Icon size={15} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {activeTab === "scan" ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: 16,
              alignItems: "start",
            }}
          >
            <Panel
              title="Pindai / Masukkan Kode"
              description="Nyalakan kamera untuk scan QR pembeli, unggah foto QR, atau ketik kode manual."
            >
              {/* Camera Viewport */}
              <div
                style={{
                  position: "relative",
                  height: 230,
                  borderRadius: "var(--radius-lg)",
                  background: "linear-gradient(150deg, #1C1C1E 0%, #3A3A3E 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 12,
                  overflow: "hidden",
                }}
              >
                {cameraActive ? (
                  <>
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      autoPlay
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                    <div
                      aria-hidden
                      style={{
                        position: "absolute",
                        width: 150,
                        height: 150,
                        border: "2.5px solid #26AA6C",
                        borderRadius: "var(--radius-lg)",
                        boxShadow: "0 0 0 9999px rgba(0,0,0,0.35)",
                        pointerEvents: "none",
                      }}
                    />
                  </>
                ) : (
                  <>
                    <div
                      aria-hidden
                      style={{
                        width: 132,
                        height: 132,
                        border: "2px solid rgba(255,140,107,0.85)",
                        borderRadius: "var(--radius-lg)",
                        boxShadow: "0 0 0 9999px rgba(0,0,0,0.28)",
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        bottom: 12,
                        left: 12,
                        right: 12,
                        textAlign: "center",
                        fontSize: 11.5,
                        color: "rgba(255,255,255,0.82)",
                      }}
                    >
                      <Camera size={14} style={{ verticalAlign: "middle", marginRight: 5 }} />
                      Klik "Buka Kamera" atau "Scan Gambar QR" di bawah
                    </div>
                  </>
                )}
                <canvas ref={canvasRef} style={{ display: "none" }} />
              </div>

              {/* Camera + Image Upload Controls */}
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
                {cameraActive ? (
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="btn btn-sm"
                    style={{
                      flex: 1,
                      backgroundColor: "var(--destructive)",
                      color: "#fff",
                      gap: 6,
                    }}
                  >
                    <CameraOff size={15} />
                    <span>Hentikan Kamera</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void startCamera()}
                    className="btn btn-sm btn-primary"
                    style={{ flex: 1, gap: 6 }}
                  >
                    <Camera size={15} />
                    <span>Buka Kamera</span>
                  </button>
                )}

                <label
                  className="btn btn-sm btn-outline"
                  style={{ flex: 1, gap: 6, cursor: "pointer" }}
                >
                  <ImageUp size={15} />
                  <span>Scan Gambar QR</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    style={{ display: "none" }}
                  />
                </label>
              </div>

              {cameraError && (
                <div
                  style={{
                    marginBottom: 12,
                    padding: "9px 12px",
                    borderRadius: "var(--radius-md)",
                    backgroundColor: "var(--warning-light)",
                    color: "var(--warning)",
                    fontSize: 12,
                    lineHeight: 1.5,
                  }}
                >
                  {cameraError}
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                <div style={{ position: "relative", flex: 1 }}>
                  <Keyboard
                    size={15}
                    style={{
                      position: "absolute",
                      left: 12,
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "var(--muted-light)",
                    }}
                  />
                  <input
                    value={code}
                    onChange={(event) => setCode(event.target.value)}
                    placeholder="Contoh: PKP-4821 atau SB-..."
                    aria-label="Kode pickup"
                    style={{
                      width: "100%",
                      padding: "11px 12px 11px 34px",
                      borderRadius: "var(--radius-md)",
                      border: "1px solid var(--border)",
                      backgroundColor: "var(--background)",
                      color: "var(--foreground)",
                      fontSize: 13,
                      fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                    }}
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ padding: "10px 16px" }}>
                  Periksa
                </button>
              </form>

              {activePickupCodes.length > 0 && (
                <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 11, color: "var(--muted)" }}>Antrean aktif:</span>
                  {activePickupCodes.map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => {
                        setCode(sample);
                        void checkCode(sample);
                      }}
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                        padding: "3px 8px",
                        borderRadius: "var(--radius-full)",
                        border: "1px solid var(--border)",
                        backgroundColor: "var(--surface)",
                        color: "var(--foreground-secondary)",
                      }}
                    >
                      {sample}
                    </button>
                  ))}
                </div>
              )}
            </Panel>

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {result.state === "idle" && (
                <Panel title="Hasil Pemeriksaan">
                  <div style={{ textAlign: "center", padding: "26px 8px" }}>
                    <QrCode size={36} style={{ color: "var(--muted-light)", marginBottom: 10 }} />
                    <div style={{ fontSize: 13, color: "var(--muted)" }}>
                      Hasil scan kamera, gambar QR, atau input kode akan muncul di sini.
                    </div>
                  </div>
                </Panel>
              )}

              {result.state === "checking" && (
                <Panel title="Memeriksa Database...">
                  <div style={{ textAlign: "center", padding: "24px 8px", fontSize: 13, color: "var(--muted)" }}>
                    Mencari kode <strong>{result.code}</strong> di Supabase...
                  </div>
                </Panel>
              )}

              {result.state === "notfound" && (
                <Panel>
                  <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                    <XCircle size={22} style={{ color: "var(--destructive)", flexShrink: 0 }} />
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 3 }}>
                        Kode tidak dikenali
                      </div>
                      <div style={{ fontSize: 12.5, color: "var(--muted)", lineHeight: 1.6 }}>
                        Kode <strong>{result.code}</strong> tidak cocok dengan pesanan mana pun di toko Anda.
                        Periksa kembali atau minta pembeli membuka halaman Ambil Pesanan.
                      </div>
                    </div>
                  </div>
                </Panel>
              )}

              {result.state === "found" && (
                <Panel title="Pesanan Ditemukan">
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                      marginBottom: 10,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 16, fontWeight: 800 }}>{result.order.id}</div>
                      <div style={{ fontSize: 11.5, color: "var(--muted)" }}>
                        {result.order.createdAt} WIB · {result.order.pickupCode}
                      </div>
                    </div>
                    <StatusPill label={result.order.status} />
                  </div>

                  <div
                    style={{
                      padding: "12px 14px",
                      borderRadius: "var(--radius-md)",
                      backgroundColor: "var(--surface)",
                      marginBottom: 14,
                    }}
                  >
                    <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>
                      {result.order.customer}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 6 }}>
                      {result.order.items}
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: "var(--primary)" }}>
                      {formatPrice(result.order.total)}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ width: "100%" }}
                    onClick={() => handleHandover(result.order)}
                  >
                    <CheckCircle2 size={15} /> Konfirmasi Serah Terima
                  </button>
                </Panel>
              )}

              <Panel>
                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    fontSize: 12,
                    color: "var(--foreground-secondary)",
                    lineHeight: 1.6,
                  }}
                >
                  <Info size={16} style={{ color: "var(--info)", flexShrink: 0, marginTop: 1 }} />
                  <span>
                    Scanner QR mendukung kamera langsung maupun unggah gambar QR. Verifikasi dicek langsung ke database pesanan toko di Supabase.
                  </span>
                </div>
                <Link
                  to="/seller/orders"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    marginTop: 12,
                    fontSize: 12,
                    fontWeight: 700,
                    color: "var(--primary)",
                  }}
                >
                  Buka daftar pesanan <ArrowRight size={13} />
                </Link>
              </Panel>
            </div>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: 16,
              alignItems: "start",
            }}
          >
            <Panel
              title="Generator QR Toko & Pesanan"
              description="Buat QR Code asli siap cetak untuk etalase warung, tiket pesanan, atau tautan kustom."
            >
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 16 }}>
                {[
                  { id: "store" as const, label: "QR Halaman Toko", icon: Store },
                  { id: "order" as const, label: "QR Pesanan", icon: QrCode },
                  { id: "custom" as const, label: "QR Kustom", icon: Keyboard },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = generatorMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setGeneratorMode(opt.id)}
                      style={{
                        padding: "10px 8px",
                        borderRadius: "var(--radius-md)",
                        border: active ? "2px solid var(--primary)" : "1px solid var(--border)",
                        backgroundColor: active ? "var(--primary-light)" : "var(--surface)",
                        color: active ? "var(--primary)" : "var(--foreground)",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 5,
                        fontSize: 11.5,
                        fontWeight: active ? 700 : 500,
                      }}
                    >
                      <Icon size={16} />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {generatorMode === "store" && (
                <div style={{ fontSize: 12.5, color: "var(--muted)", lineHeight: 1.6 }}>
                  QR ini mengarah langsung ke halaman katalog toko <strong>{umkm?.name || "UMKM Anda"}</strong>. Cocok dicetak dan ditempel di meja kasir agar pembeli bisa langsung memesan surplus.
                </div>
              )}

              {generatorMode === "order" && (
                <div>
                  <label style={{ fontSize: 12.5, fontWeight: 600, display: "block", marginBottom: 6 }}>
                    Pilih Pesanan Toko:
                  </label>
                  <select
                    className="input"
                    value={selectedOrderCode}
                    onChange={(e) => setSelectedOrderCode(e.target.value)}
                  >
                    {sellerOrders.length === 0 ? (
                      <option value="PKP-0001">Belum ada pesanan (PKP-0001)</option>
                    ) : (
                      sellerOrders.map((ord) => (
                        <option key={ord.id} value={ord.pickupCode || ord.id}>
                          {ord.id} · {ord.pickupCode} ({ord.customer} - {ord.status})
                        </option>
                      ))
                    )}
                  </select>
                </div>
              )}

              {generatorMode === "custom" && (
                <div>
                  <label style={{ fontSize: 12.5, fontWeight: 600, display: "block", marginBottom: 6 }}>
                    Masukkan Teks / URL / Kode:
                  </label>
                  <input
                    className="input"
                    type="text"
                    value={customQrValue}
                    onChange={(e) => setCustomQrValue(e.target.value)}
                    placeholder="Contoh: https://secondbit.id atau PKP-1234"
                  />
                </div>
              )}
            </Panel>

            <Panel title="Pratinjau & Unduh QR Code">
              <div style={{ display: "flex", justifyContent: "center", padding: "12px 0" }}>
                <QrTicket
                  code={generatorPayload}
                  size={210}
                  caption={
                    generatorMode === "store"
                      ? `Scan untuk buka etalase ${umkm?.name || "toko"}`
                      : generatorMode === "order"
                      ? "QR Verifikasi Pesanan"
                      : "QR Kustom SecondBit"
                  }
                  fileName={
                    generatorMode === "store"
                      ? `toko-${umkm?.slug || "umkm"}`
                      : generatorPayload
                  }
                />
              </div>
            </Panel>
          </div>
        )}
      </div>
    </main>
  );
}
