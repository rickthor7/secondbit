import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import {
  adminUsers as mockAdminUsers,
  categories as mockCategories,
  favoriteProductIds as mockFavoriteIds,
  orders as mockOrders,
  products as mockProducts,
  reviews as mockReviews,
  sellerOrders as mockSellerOrders,
  settlementHistory as mockSettlements,
  umkmList as mockUmkmList,
  vouchers as mockVouchers,
} from "@/data/mockData";
import type {
  AdminUser,
  Category,
  Order,
  OrderStatus,
  Product,
  Review,
  SellerOrder,
  SellerOrderStatus,
  Settlement,
  UMKM,
  UserRole,
  Voucher,
} from "@/types";

export interface PendingUMKMApplication {
  id: string;
  name: string;
  category: string;
  owner: string;
  phone: string;
  address: string;
  submittedAt: string;
  nib: string;
  docs: string;
  estSurplus: string;
}

export interface ActivityLogItem {
  id: string;
  action: string;
  detail: string;
  time: string;
  color: string;
  tag: string;
}

export interface DailyHabitLogRecord {
  id?: string;
  umkmId: string;
  userId?: string;
  logDate: string;
  producedPortions: number;
  soldPortions: number;
  surplusPortions: number;
  wastePortions: number;
  notes?: string;
}

// ----------------------------------------------------------------------------
// Row Mappers (Supabase snake_case -> Frontend camelCase)
// ----------------------------------------------------------------------------

function mapProductRow(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    description: String(row.description ?? ""),
    price: Number(row.price ?? 0),
    originalPrice: row.original_price != null ? Number(row.original_price) : undefined,
    image: String(row.image ?? "/images/foods/nasi_pecel.jpg"),
    category: String(row.category ?? "Nasi & Lauk"),
    rating: Number(row.rating ?? 4.8),
    ratingCount: Number(row.rating_count ?? 0),
    soldCount: Number(row.sold_count ?? 0),
    umkmId: String(row.umkm_id ?? "u1"),
    umkmName: String(row.umkm_name ?? ""),
    type: (row.type as Product["type"]) ?? "normal",
    isBestSeller: Boolean(row.is_best_seller),
    pickupTime: row.pickup_time ? String(row.pickup_time) : undefined,
    productionTime: row.production_time ? String(row.production_time) : undefined,
    shelfLife: row.shelf_life ? String(row.shelf_life) : undefined,
    stock: Number(row.stock ?? 0),
    flashDealEndsAt: row.flash_deal_ends_at ? String(row.flash_deal_ends_at) : undefined,
    maxSurplusPerUser: row.max_surplus_per_user != null ? Number(row.max_surplus_per_user) : undefined,
    requiresRegularItem: Boolean(row.requires_regular_item),
    surplusPolicyNote: row.surplus_policy_note ? String(row.surplus_policy_note) : undefined,
    isBundle: Boolean(row.is_bundle),
    bundleItems: Array.isArray(row.bundle_items) ? (row.bundle_items as string[]) : undefined,
    bundleSavings: row.bundle_savings != null ? Number(row.bundle_savings) : undefined,
    bundleMarginNote: row.bundle_margin_note ? String(row.bundle_margin_note) : undefined,
  };
}

function mapUmkmRow(row: Record<string, unknown>): UMKM {
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    description: String(row.description ?? ""),
    image: String(row.image ?? "/images/foods/nasi_pecel.jpg"),
    coverImage: String(row.cover_image ?? "/images/foods/rawon_surabaya.jpg"),
    category: String(row.category ?? "Nasi & Lauk"),
    rating: Number(row.rating ?? 4.8),
    ratingCount: Number(row.rating_count ?? 0),
    address: String(row.address ?? ""),
    distance: row.distance ? String(row.distance) : "0.5 km",
    operatingHours: String(row.operating_hours ?? "08:00 - 21:00"),
    isOpen: row.is_open !== false,
    isMVP: Boolean(row.is_mvp),
    isHiddenGem: Boolean(row.is_hidden_gem),
    totalProducts: Number(row.total_products ?? 0),
    totalSold: Number(row.total_sold ?? 0),
  };
}

function mapOrderStatusToSeller(status: OrderStatus): SellerOrderStatus {
  switch (status) {
    case "ready_for_pickup":
      return "Siap Pickup";
    case "completed":
    case "picked_up":
      return "Selesai";
    case "cancelled":
    case "expired":
    case "refunded":
      return "Dibatalkan";
    default:
      return "Baru Dibayar";
  }
}

function mapSellerStatusToOrder(status: SellerOrderStatus): OrderStatus {
  switch (status) {
    case "Siap Pickup":
      return "ready_for_pickup";
    case "Selesai":
      return "completed";
    case "Dibatalkan":
      return "cancelled";
    default:
      return "paid";
  }
}

function formatRelativeTime(isoDate?: string | null): string {
  if (!isoDate) return "Baru saja";
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins} menit lalu`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} jam lalu`;
  return new Date(isoDate).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// ----------------------------------------------------------------------------
// Public Catalog Services
// ----------------------------------------------------------------------------

export async function fetchCategories(): Promise<Category[]> {
  if (!isSupabaseConfigured || !supabase) return mockCategories;
  const { data, error } = await supabase.from("categories").select("*").order("id");
  if (error || !data || data.length === 0) return mockCategories;
  return data.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    icon: String(r.icon),
    slug: String(r.slug),
  }));
}

export async function fetchUMKMList(): Promise<UMKM[]> {
  if (!isSupabaseConfigured || !supabase) return mockUmkmList;
  const { data, error } = await supabase.from("umkm").select("*").order("total_sold", { ascending: false });
  if (error || !data || data.length === 0) return mockUmkmList;
  return data.map((r) => mapUmkmRow(r));
}

export async function fetchProducts(): Promise<Product[]> {
  if (!isSupabaseConfigured || !supabase) return mockProducts;
  const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false });
  if (error || !data || data.length === 0) return mockProducts;
  return data.map((r) => mapProductRow(r));
}

export async function fetchReviews(): Promise<Review[]> {
  if (!isSupabaseConfigured || !supabase) return mockReviews;
  const { data, error } = await supabase.from("reviews").select("*").order("created_at", { ascending: false });
  if (error || !data || data.length === 0) return mockReviews;
  return data.map((r) => ({
    id: String(r.id),
    userId: String(r.user_id ?? ""),
    userName: String(r.user_name),
    userAvatar: r.user_avatar ? String(r.user_avatar) : undefined,
    rating: Number(r.rating),
    comment: String(r.comment),
    createdAt: String(r.created_at),
    productId: r.product_id ? String(r.product_id) : undefined,
    umkmId: r.umkm_id ? String(r.umkm_id) : undefined,
  }));
}

// ----------------------------------------------------------------------------
// Buyer Services
// ----------------------------------------------------------------------------

export async function fetchBuyerOrders(userId?: string): Promise<Order[]> {
  if (!isSupabaseConfigured || !supabase) return mockOrders;

  let query = supabase
    .from("orders")
    .select("*, order_items(*)")
    .order("created_at", { ascending: false });

  if (userId && !userId.startsWith("demo-")) {
    query = query.eq("buyer_id", userId);
  }

  const { data, error } = await query;
  if (error || !data || data.length === 0) return mockOrders;

  return data.map((row) => ({
    id: String(row.id),
    orderNumber: String(row.order_number),
    totalPrice: Number(row.total_price),
    status: row.status as OrderStatus,
    paymentMethod: String(row.payment_method),
    pickupTime: String(row.pickup_time),
    createdAt: String(row.created_at),
    umkmName: String(row.umkm_name),
    qrCode: row.qr_code ? String(row.qr_code) : undefined,
    products: Array.isArray(row.order_items)
      ? row.order_items.map((item: Record<string, unknown>) => ({
          productId: String(item.product_id ?? ""),
          productName: String(item.product_name ?? ""),
          quantity: Number(item.quantity ?? 1),
          price: Number(item.price ?? 0),
          image: String(item.image ?? "/images/foods/nasi_pecel.jpg"),
        }))
      : [],
  }));
}

export async function fetchFavoriteProductIds(userId?: string): Promise<string[]> {
  if (!isSupabaseConfigured || !supabase || !userId || userId.startsWith("demo-")) {
    return mockFavoriteIds;
  }
  const { data, error } = await supabase
    .from("favorites")
    .select("product_id")
    .eq("user_id", userId);
  if (error || !data) return mockFavoriteIds;
  return data.map((r) => String(r.product_id));
}

export async function toggleFavoriteProduct(userId: string, productId: string, isCurrentlyFav: boolean): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase || userId.startsWith("demo-")) {
    return !isCurrentlyFav;
  }
  if (isCurrentlyFav) {
    await supabase.from("favorites").delete().match({ user_id: userId, product_id: productId });
    return false;
  } else {
    await supabase.from("favorites").insert({ user_id: userId, product_id: productId });
    return true;
  }
}

export async function fetchVouchers(): Promise<Voucher[]> {
  if (!isSupabaseConfigured || !supabase) return mockVouchers;
  const { data, error } = await supabase.from("vouchers").select("*").eq("is_active", true);
  if (error || !data || data.length === 0) return mockVouchers;
  return data.map((r) => ({
    id: String(r.id),
    title: String(r.title),
    code: String(r.code),
    minSpend: Number(r.min_spend),
    discount: Number(r.discount),
    type: r.type as Voucher["type"],
    expiresAt: String(r.expires_at),
  }));
}

// ----------------------------------------------------------------------------
// Seller Services
// ----------------------------------------------------------------------------

export async function fetchSellerUMKM(ownerId?: string, fallbackUmkmId = "u1"): Promise<UMKM> {
  if (!isSupabaseConfigured || !supabase) {
    return mockUmkmList.find((u) => u.id === fallbackUmkmId) || mockUmkmList[0];
  }

  if (ownerId && !ownerId.startsWith("demo-")) {
    const { data } = await supabase.from("umkm").select("*").eq("owner_id", ownerId).maybeSingle();
    if (data) return mapUmkmRow(data);
  }

  const { data: fallback } = await supabase.from("umkm").select("*").eq("id", fallbackUmkmId).maybeSingle();
  if (fallback) return mapUmkmRow(fallback);
  return mockUmkmList[0];
}

export async function fetchSellerProducts(umkmId = "u1"): Promise<Product[]> {
  if (!isSupabaseConfigured || !supabase) {
    return mockProducts.filter((p) => p.umkmId === umkmId);
  }
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("umkm_id", umkmId)
    .order("created_at", { ascending: false });
  if (error || !data || data.length === 0) {
    return mockProducts.filter((p) => p.umkmId === umkmId);
  }
  return data.map((r) => mapProductRow(r));
}

export async function fetchSellerOrders(umkmId = "u1"): Promise<SellerOrder[]> {
  if (!isSupabaseConfigured || !supabase) return mockSellerOrders;
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("umkm_id", umkmId)
    .order("created_at", { ascending: false });

  if (error || !data || data.length === 0) return mockSellerOrders;

  return data.map((row) => {
    const itemsList = Array.isArray(row.order_items)
      ? row.order_items
          .map((i: Record<string, unknown>) => `${i.quantity}x ${i.product_name}`)
          .join(" + ")
      : "Pesanan SecondBit";

    return {
      id: String(row.order_number || row.id),
      customer: String(row.customer_name || "Pembeli"),
      items: itemsList || "Pesanan SecondBit",
      total: Number(row.total_price ?? 0),
      status: mapOrderStatusToSeller(row.status as OrderStatus),
      createdAt: new Date(String(row.created_at)).toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      pickupCode: String(row.pickup_code || "PKP-0000"),
    };
  });
}

export async function updateSellerOrderStatus(orderNumberOrId: string, nextStatus: SellerOrderStatus): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  const dbStatus = mapSellerStatusToOrder(nextStatus);
  await supabase
    .from("orders")
    .update({ status: dbStatus })
    .or(`order_number.eq.${orderNumberOrId},id.eq.${orderNumberOrId}`);
}

export async function fetchSellerSettlements(umkmId = "u1"): Promise<Settlement[]> {
  if (!isSupabaseConfigured || !supabase) return mockSettlements;
  const { data, error } = await supabase
    .from("settlements")
    .select("*")
    .eq("umkm_id", umkmId)
    .order("date", { ascending: false });

  if (error || !data || data.length === 0) return mockSettlements;
  return data.map((r) => ({
    id: String(r.id),
    date: String(r.date),
    amount: Number(r.amount),
    status: r.status as Settlement["status"],
    method: String(r.method),
  }));
}

export async function saveDailyHabitLog(log: DailyHabitLogRecord): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: true };
  }
  const { error } = await supabase.from("daily_habit_logs").insert({
    umkm_id: log.umkmId,
    user_id: log.userId && !log.userId.startsWith("demo-") ? log.userId : null,
    log_date: log.logDate,
    produced_portions: log.producedPortions,
    sold_portions: log.soldPortions,
    surplus_portions: log.surplusPortions,
    waste_portions: log.wastePortions,
    notes: log.notes ?? null,
  });

  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

// ----------------------------------------------------------------------------
// Admin Services (Users, Roles, UMKM Verification, Activity, Settings)
// ----------------------------------------------------------------------------

export async function fetchAdminUsers(): Promise<AdminUser[]> {
  if (!isSupabaseConfigured || !supabase) return mockAdminUsers;
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data || data.length === 0) return mockAdminUsers;

  return data.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    email: String(r.email),
    role: r.role as UserRole,
    status: r.status === "Ditangguhkan" ? "Ditangguhkan" : "Aktif",
    joinedAt: String(r.created_at ?? new Date().toISOString()),
    orders: Number(r.orders_count ?? 0),
  }));
}

export async function updateUserRoleAndStatus(
  userId: string,
  updates: { role?: UserRole; status?: "Aktif" | "Ditangguhkan" }
): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: true };
  }
  const { error } = await supabase
    .from("profiles")
    .update({
      ...(updates.role ? { role: updates.role } : {}),
      ...(updates.status ? { status: updates.status } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function fetchPendingUMKMApplications(): Promise<PendingUMKMApplication[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from("umkm_applications")
    .select("*")
    .eq("status", "pending")
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return data.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    category: String(r.category),
    owner: String(r.owner_name),
    phone: String(r.phone),
    address: String(r.address),
    submittedAt: String(r.submitted_label || formatRelativeTime(String(r.created_at))),
    nib: String(r.nib || "-"),
    docs: String(r.docs || "Dokumen Valid"),
    estSurplus: String(r.est_surplus || "5-10 porsi/hari"),
  }));
}

export async function resolveUMKMApplication(
  applicationId: string,
  decision: "approved" | "rejected",
  appName: string
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase
    .from("umkm_applications")
    .update({ status: decision })
    .eq("id", applicationId);

  await logActivity({
    action: decision === "approved" ? "UMKM Baru Disetujui" : "Pengajuan UMKM Ditolak",
    detail:
      decision === "approved"
        ? `${appName} aktif & siap berjualan`
        : `${appName} ditolak verifikasinya`,
    tag: "Verifikasi",
    color: decision === "approved" ? "var(--success)" : "var(--destructive)",
  });
}

export async function fetchActivityLogs(): Promise<ActivityLogItem[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from("activity_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(20);

  if (error || !data) return [];
  return data.map((r) => ({
    id: String(r.id),
    action: String(r.action),
    detail: String(r.detail),
    time: formatRelativeTime(String(r.created_at)),
    color: String(r.color || "var(--info)"),
    tag: String(r.tag || "Sistem"),
  }));
}

export async function logActivity(entry: {
  action: string;
  detail: string;
  tag: string;
  color: string;
  actorId?: string;
}): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from("activity_logs").insert({
    actor_id: entry.actorId && !entry.actorId.startsWith("demo-") ? entry.actorId : null,
    action: entry.action,
    detail: entry.detail,
    tag: entry.tag,
    color: entry.color,
  });
}

export async function fetchPlatformFee(): Promise<number> {
  if (!isSupabaseConfigured || !supabase) return 8;
  const { data } = await supabase
    .from("platform_settings")
    .select("value")
    .eq("key", "platform_fee_percent")
    .maybeSingle();

  const val = data?.value as { percent?: number } | undefined;
  return typeof val?.percent === "number" ? val.percent : 8;
}

export async function updatePlatformFee(percent: number): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase
    .from("platform_settings")
    .upsert({
      key: "platform_fee_percent",
      value: { percent },
      updated_at: new Date().toISOString(),
    });
}
