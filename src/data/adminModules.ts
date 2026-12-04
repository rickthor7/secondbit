import {
  CheckCircle2,
  Clock,
  Package,
  ShoppingBag,
  Star,
  Store,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { PillTone } from "@/components/dashboard/StatusPill";
import type { StatTone } from "@/components/dashboard/StatCard";

export type AdminModuleKey =
  | "users"
  | "umkm"
  | "products"
  | "transactions"
  | "settlements"
  | "reviews";

export interface ModuleColumn {
  header: string;
  align?: "left" | "right" | "center";
}

export interface ModuleCell {
  text: string;
  sub?: string;
  tone?: PillTone;
  strong?: boolean;
}

export interface ModuleRow {
  id: string;
  cells: ModuleCell[];
}

export interface ModuleStat {
  label: string;
  value: string;
  hint?: string;
  tone: StatTone;
  icon: LucideIcon;
}

export interface AdminModuleConfig {
  kicker: string;
  title: string;
  description: string;
  stats: ModuleStat[];
  columns: ModuleColumn[];
  rows: ModuleRow[];
  note?: string;
}

export const adminModules: Record<AdminModuleKey, AdminModuleConfig> = {
  users: {
    kicker: "Manajemen",
    title: "Kelola Pembeli & Role",
    description: "Data akun pengguna, status verifikasi, dan pengelolaan hak akses RBAC.",
    stats: [
      { label: "Total Pengguna", value: "0", tone: "primary", icon: Users },
      { label: "Pembeli Aktif", value: "0", tone: "success", icon: CheckCircle2 },
      { label: "UMKM Terdaftar", value: "0", tone: "info", icon: Store },
      { label: "Ditangguhkan", value: "0", tone: "danger", icon: Clock },
    ],
    columns: [
      { header: "Pengguna" },
      { header: "Peran" },
      { header: "Status" },
      { header: "Bergabung" },
      { header: "Pesanan", align: "right" },
    ],
    rows: [],
  },
  umkm: {
    kicker: "Manajemen",
    title: "Kelola UMKM",
    description: "Verifikasi mitra, pantau performa toko, dan kelola status buka-tutup.",
    stats: [
      { label: "Total UMKM", value: "0", tone: "primary", icon: Store },
      { label: "Sedang Buka", value: "0", tone: "success", icon: CheckCircle2 },
      { label: "Mitra MVP", value: "0", tone: "warning", icon: Star },
      { label: "Total Produk", value: "0", tone: "info", icon: Package },
    ],
    columns: [
      { header: "Toko" },
      { header: "Kategori" },
      { header: "Rating", align: "right" },
      { header: "Produk", align: "right" },
      { header: "Status" },
    ],
    rows: [],
  },
  products: {
    kicker: "Manajemen",
    title: "Kelola Produk",
    description: "Seluruh produk lintas UMKM, termasuk stok dan program diskon.",
    stats: [
      { label: "Total Produk", value: "0", tone: "primary", icon: Package },
      { label: "Total Stok", value: "0 porsi", tone: "info", icon: ShoppingBag },
      { label: "Flash Deal", value: "0", tone: "warning", icon: Clock },
      { label: "Surplus", value: "0", tone: "success", icon: CheckCircle2 },
    ],
    columns: [
      { header: "Produk" },
      { header: "UMKM" },
      { header: "Harga", align: "right" },
      { header: "Stok", align: "right" },
      { header: "Tipe" },
    ],
    rows: [],
  },
  transactions: {
    kicker: "Manajemen",
    title: "Kelola Transaksi",
    description: "Rekap pesanan pembeli beserta status pembayaran dan pickup.",
    stats: [
      { label: "Total Transaksi", value: "0", tone: "primary", icon: ShoppingBag },
      { label: "GMV", value: "Rp0", tone: "success", icon: Wallet },
      { label: "Selesai", value: "0", tone: "info", icon: CheckCircle2 },
      { label: "Siap Pickup", value: "0", tone: "warning", icon: Clock },
    ],
    columns: [
      { header: "Pesanan" },
      { header: "UMKM" },
      { header: "Total", align: "right" },
      { header: "Metode" },
      { header: "Status" },
    ],
    rows: [],
  },
  settlements: {
    kicker: "Keuangan",
    title: "Settlement Mitra",
    description: "Riwayat pencairan dana mitra UMKM dan status pemrosesannya.",
    stats: [
      { label: "Total Settlement", value: "0", tone: "primary", icon: Wallet },
      { label: "Total Dicairkan", value: "Rp0", tone: "success", icon: CheckCircle2 },
      { label: "Dalam Proses", value: "0", tone: "warning", icon: Clock },
      { label: "Rata-rata", value: "Rp0", tone: "info", icon: Store },
    ],
    columns: [
      { header: "ID" },
      { header: "Tanggal" },
      { header: "Rekening" },
      { header: "Nominal", align: "right" },
      { header: "Status", align: "right" },
    ],
    rows: [],
  },
  reviews: {
    kicker: "Keuangan & Review",
    title: "Rating & Review",
    description: "Pantau kualitas layanan mitra lewat ulasan pembeli.",
    stats: [
      { label: "Total Ulasan", value: "0", tone: "primary", icon: Star },
      { label: "Rata-rata", value: "0.0", tone: "warning", icon: Star },
      { label: "Bintang 5", value: "0", tone: "success", icon: CheckCircle2 },
      { label: "Lainnya", value: "0", tone: "info", icon: Clock },
    ],
    columns: [
      { header: "Pembeli" },
      { header: "Produk" },
      { header: "Rating", align: "center" },
      { header: "Ulasan" },
      { header: "Tanggal", align: "right" },
    ],
    rows: [],
  },
};
