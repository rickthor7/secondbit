import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import type {
  AdminUser,
  Category,
  DailySalesPoint,
  HourlyTrafficPoint,
  Order,
  OrderStatus,
  Product,
  Review,
  SellerOrder,
  SellerOrderStatus,
  Settlement,
  SurplusBundle,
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

export interface UMKMReportRecord {
  id: string;
  createdAt: string;
  reporterName: string;
  reporterRole: string;
  umkmName: string;
  umkmId?: string;
  orderNumber?: string;
  category: string;
  description: string;
  hasPhotoProof: boolean;
  photoProofUrl?: string;
  requestRefund: boolean;
  status: "Perlu Investigasi" | "Dalam Mediasi" | "Selesai - Refund" | "Sanksi Diberikan" | "Ditolak";
  resolutionNote?: string;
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
    umkmId: String(row.umkm_id ?? ""),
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

function mapOrderRow(row: Record<string, unknown>): Order {
  return {
    id: String(row.id),
    orderNumber: String(row.order_number),
    totalPrice: Number(row.total_price),
    status: row.status as OrderStatus,
    paymentMethod: String(row.payment_method),
    pickupTime: String(row.pickup_time),
    createdAt: String(row.created_at),
    umkmName: String(row.umkm_name),
    qrCode: row.qr_code ? String(row.qr_code) : undefined,
    pickupCode: row.pickup_code ? String(row.pickup_code) : undefined,
    products: Array.isArray(row.order_items)
      ? row.order_items.map((item: Record<string, unknown>) => ({
          productId: String(item.product_id ?? ""),
          productName: String(item.product_name ?? ""),
          quantity: Number(item.quantity ?? 1),
          price: Number(item.price ?? 0),
          image: String(item.image ?? "/images/foods/nasi_pecel.jpg"),
        }))
      : [],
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
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase.from("categories").select("*").order("id");
  if (error || !data) return [];
  return data.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    icon: String(r.icon),
    slug: String(r.slug),
  }));
}

export async function fetchUMKMList(): Promise<UMKM[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase.from("umkm").select("*").order("total_sold", { ascending: false });
  if (error || !data) return [];
  return data.map((r) => mapUmkmRow(r));
}

export async function fetchUMKMBySlug(slug: string): Promise<UMKM | null> {
  if (!isSupabaseConfigured || !supabase || !slug) return null;
  const { data, error } = await supabase
    .from("umkm")
    .select("*")
    .or(`slug.eq.${slug},id.eq.${slug}`)
    .maybeSingle();
  if (error || !data) return null;
  return mapUmkmRow(data);
}

export async function fetchProducts(): Promise<Product[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false });
  if (error || !data) return [];
  return data.map((r) => mapProductRow(r));
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  if (!isSupabaseConfigured || !supabase || !slug) return null;
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .or(`slug.eq.${slug},id.eq.${slug}`)
    .maybeSingle();
  if (error || !data) return null;
  return mapProductRow(data);
}

export async function fetchProductsByUMKM(umkmId: string): Promise<Product[]> {
  if (!isSupabaseConfigured || !supabase || !umkmId) return [];
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("umkm_id", umkmId)
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data.map((r) => mapProductRow(r));
}

export async function fetchReviews(productId?: string): Promise<Review[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  let query = supabase.from("reviews").select("*").order("created_at", { ascending: false });
  if (productId) {
    query = query.eq("product_id", productId);
  }
  const { data, error } = await query;
  if (error || !data) return [];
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
  if (!isSupabaseConfigured || !supabase) return [];

  let query = supabase
    .from("orders")
    .select("*, order_items(*)")
    .order("created_at", { ascending: false });

  if (userId) {
    query = query.eq("buyer_id", userId);
  }

  const { data, error } = await query;
  if (error || !data) return [];

  return data.map((row) => mapOrderRow(row));
}

export async function createBuyerOrder(payload: {
  buyerId: string;
  customerName: string;
  umkmId: string;
  umkmName: string;
  product: Product;
  quantity: number;
  paymentMethod?: string;
  pickupTime?: string;
}): Promise<{ ok: boolean; order?: Order; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: "Supabase belum dikonfigurasi." };
  }

  const now = new Date();
  const datePart = now.toISOString().slice(0, 10).replace(/-/g, "");
  const randPart = String(Math.floor(100 + Math.random() * 900));
  const orderNumber = `SB-${datePart}-${randPart}`;
  const pickupCode = `PKP-${Math.floor(1000 + Math.random() * 9000)}`;
  const totalPrice = payload.product.price * payload.quantity;

  const { data: orderRow, error: orderError } = await supabase
    .from("orders")
    .insert({
      order_number: orderNumber,
      buyer_id: payload.buyerId,
      customer_name: payload.customerName,
      umkm_id: payload.umkmId,
      umkm_name: payload.umkmName,
      total_price: totalPrice,
      status: "ready_for_pickup",
      payment_method: payload.paymentMethod ?? "QRIS",
      pickup_time: payload.pickupTime ?? payload.product.pickupTime ?? "17:00 - 19:00",
      pickup_code: pickupCode,
      qr_code: pickupCode,
    })
    .select("*")
    .single();

  if (orderError || !orderRow) {
    return { ok: false, error: orderError?.message || "Gagal membuat pesanan." };
  }

  const { error: itemError } = await supabase.from("order_items").insert({
    order_id: orderRow.id,
    product_id: payload.product.id,
    product_name: payload.product.name,
    quantity: payload.quantity,
    price: payload.product.price,
    image: payload.product.image,
  });

  if (itemError) {
    return { ok: false, error: itemError.message };
  }

  return {
    ok: true,
    order: {
      id: String(orderRow.id),
      orderNumber: String(orderRow.order_number),
      totalPrice: Number(orderRow.total_price),
      status: orderRow.status as OrderStatus,
      paymentMethod: String(orderRow.payment_method),
      pickupTime: String(orderRow.pickup_time),
      createdAt: String(orderRow.created_at),
      umkmName: String(orderRow.umkm_name),
      qrCode: orderRow.qr_code ? String(orderRow.qr_code) : undefined,
      pickupCode: orderRow.pickup_code ? String(orderRow.pickup_code) : pickupCode,
      products: [
        {
          productId: payload.product.id,
          productName: payload.product.name,
          quantity: payload.quantity,
          price: payload.product.price,
          image: payload.product.image,
        },
      ],
    },
  };
}

export async function confirmBuyerPickup(orderNumberOrId: string): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: "Supabase belum dikonfigurasi." };
  }
  const { error } = await supabase
    .from("orders")
    .update({ status: "completed" })
    .or(`order_number.eq.${orderNumberOrId},id.eq.${orderNumberOrId}`);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function createReview(payload: {
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  productId?: string;
  umkmId?: string;
}): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: "Supabase belum dikonfigurasi." };
  }
  const { error } = await supabase.from("reviews").insert({
    user_id: payload.userId,
    user_name: payload.userName,
    rating: payload.rating,
    comment: payload.comment,
    product_id: payload.productId ?? null,
    umkm_id: payload.umkmId ?? null,
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function fetchFavoriteProductIds(userId?: string): Promise<string[]> {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return [];
  }
  const { data, error } = await supabase
    .from("favorites")
    .select("product_id")
    .eq("user_id", userId);
  if (error || !data) return [];
  return data.map((r) => String(r.product_id));
}

export async function toggleFavoriteProduct(
  userId: string,
  productId: string,
  isCurrentlyFav: boolean
): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return isCurrentlyFav;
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
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase.from("vouchers").select("*").eq("is_active", true);
  if (error || !data) return [];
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

export async function fetchSellerUMKM(ownerId?: string, umkmId?: string | null): Promise<UMKM | null> {
  if (!isSupabaseConfigured || !supabase) return null;

  if (ownerId) {
    const { data } = await supabase.from("umkm").select("*").eq("owner_id", ownerId).maybeSingle();
    if (data) return mapUmkmRow(data);
  }

  if (umkmId) {
    const { data } = await supabase.from("umkm").select("*").eq("id", umkmId).maybeSingle();
    if (data) return mapUmkmRow(data);
  }

  return null;
}

export async function fetchSellerProducts(umkmId?: string | null): Promise<Product[]> {
  if (!isSupabaseConfigured || !supabase || !umkmId) return [];
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("umkm_id", umkmId)
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data.map((r) => mapProductRow(r));
}

export async function createSellerProduct(payload: {
  umkmId: string;
  umkmName: string;
  name: string;
  price: number;
  originalPrice?: number;
  stock: number;
  category?: string;
  type?: Product["type"];
  description?: string;
  pickupTime?: string;
  maxSurplusPerUser?: number;
  surplusPolicyNote?: string;
}): Promise<{ ok: boolean; product?: Product; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: "Supabase belum dikonfigurasi." };
  }
  const slugBase = payload.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const slug = `${slugBase}-${Date.now().toString(36)}`;

  const { data, error } = await supabase
    .from("products")
    .insert({
      umkm_id: payload.umkmId,
      umkm_name: payload.umkmName,
      name: payload.name,
      slug,
      description: payload.description ?? `Menu dari ${payload.umkmName}.`,
      price: payload.price,
      original_price: payload.originalPrice ?? null,
      image: "/images/foods/nasi_pecel.jpg",
      category: payload.category ?? "Nasi & Lauk",
      type: payload.type ?? "normal",
      stock: payload.stock,
      pickup_time: payload.pickupTime ?? null,
      max_surplus_per_user: payload.maxSurplusPerUser ?? null,
      surplus_policy_note: payload.surplusPolicyNote ?? null,
    })
    .select("*")
    .single();

  if (error || !data) {
    return { ok: false, error: error?.message || "Gagal menambah produk." };
  }
  return { ok: true, product: mapProductRow(data) };
}

function mapSellerOrderRow(row: Record<string, unknown>): SellerOrder {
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
    qrCode: row.qr_code ? String(row.qr_code) : undefined,
  };
}

export async function fetchSellerOrders(umkmId?: string | null): Promise<SellerOrder[]> {
  if (!isSupabaseConfigured || !supabase || !umkmId) return [];
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("umkm_id", umkmId)
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return data.map((row) => mapSellerOrderRow(row));
}

export async function lookupSellerOrderByCode(
  umkmId: string,
  rawCode: string
): Promise<SellerOrder | null> {
  if (!isSupabaseConfigured || !supabase || !umkmId) return null;
  const code = rawCode.trim();
  if (!code) return null;

  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("umkm_id", umkmId)
    .or(`pickup_code.ilike.${code},order_number.ilike.${code},qr_code.ilike.${code}`)
    .limit(1)
    .maybeSingle();

  if (error || !data) return null;
  return mapSellerOrderRow(data);
}

export async function updateSellerOrderStatus(orderNumberOrId: string, nextStatus: SellerOrderStatus): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  const dbStatus = mapSellerStatusToOrder(nextStatus);
  await supabase
    .from("orders")
    .update({ status: dbStatus })
    .or(`order_number.eq.${orderNumberOrId},id.eq.${orderNumberOrId}`);
}

export async function fetchSellerSettlements(umkmId?: string | null): Promise<Settlement[]> {
  if (!isSupabaseConfigured || !supabase || !umkmId) return [];
  const { data, error } = await supabase
    .from("settlements")
    .select("*")
    .eq("umkm_id", umkmId)
    .order("date", { ascending: false });

  if (error || !data) return [];
  return data.map((r) => ({
    id: String(r.id),
    date: String(r.date),
    amount: Number(r.amount),
    status: r.status as Settlement["status"],
    method: String(r.method),
  }));
}

export async function createSettlementRequest(
  umkmId: string,
  amount: number,
  method = "BCA •••• 8821"
): Promise<{ ok: boolean; settlement?: Settlement; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: "Supabase belum dikonfigurasi." };
  }
  const { data, error } = await supabase
    .from("settlements")
    .insert({
      umkm_id: umkmId,
      amount,
      status: "Diproses",
      method,
    })
    .select("*")
    .single();

  if (error || !data) {
    return { ok: false, error: error?.message || "Gagal mengajukan pencairan." };
  }
  return {
    ok: true,
    settlement: {
      id: String(data.id),
      date: String(data.date),
      amount: Number(data.amount),
      status: data.status as Settlement["status"],
      method: String(data.method),
    },
  };
}

export async function fetchSellerSurplusBundles(umkmId?: string | null): Promise<SurplusBundle[]> {
  if (!isSupabaseConfigured || !supabase || !umkmId) return [];
  const { data, error } = await supabase
    .from("surplus_bundles")
    .select("*")
    .eq("umkm_id", umkmId)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    regularItem: String(r.regular_item),
    surplusItem: String(r.surplus_item),
    drinksItem: r.drinks_item ? String(r.drinks_item) : undefined,
    bundlePrice: Number(r.bundle_price),
    normalPrice: Number(r.normal_price),
    portions: Number(r.portions),
    status: r.status === "Habis" ? "Habis" : "Aktif",
    marginProtectionRate: String(r.margin_protection_rate),
  }));
}

export async function createSurplusBundle(payload: {
  umkmId: string;
  name: string;
  regularItem: string;
  surplusItem: string;
  drinksItem?: string;
  bundlePrice: number;
  normalPrice: number;
  portions: number;
}): Promise<{ ok: boolean; bundle?: SurplusBundle; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: "Supabase belum dikonfigurasi." };
  }
  const marginProtectionRate = `${Math.max(55, Math.min(90, Math.round((payload.bundlePrice / payload.normalPrice) * 100)))}% Margin Terlindungi`;
  const { data, error } = await supabase
    .from("surplus_bundles")
    .insert({
      umkm_id: payload.umkmId,
      name: payload.name,
      regular_item: payload.regularItem,
      surplus_item: payload.surplusItem,
      drinks_item: payload.drinksItem ?? null,
      bundle_price: payload.bundlePrice,
      normal_price: payload.normalPrice,
      portions: payload.portions,
      status: "Aktif",
      margin_protection_rate: marginProtectionRate,
    })
    .select("*")
    .single();

  if (error || !data) {
    return { ok: false, error: error?.message || "Gagal membuat paket bundle." };
  }
  return {
    ok: true,
    bundle: {
      id: String(data.id),
      name: String(data.name),
      regularItem: String(data.regular_item),
      surplusItem: String(data.surplus_item),
      drinksItem: data.drinks_item ? String(data.drinks_item) : undefined,
      bundlePrice: Number(data.bundle_price),
      normalPrice: Number(data.normal_price),
      portions: Number(data.portions),
      status: data.status === "Habis" ? "Habis" : "Aktif",
      marginProtectionRate: String(data.margin_protection_rate),
    },
  };
}

export async function saveDailyHabitLog(log: DailyHabitLogRecord): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: "Supabase belum dikonfigurasi." };
  }
  const { error } = await supabase.from("daily_habit_logs").insert({
    umkm_id: log.umkmId,
    user_id: log.userId ?? null,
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

export async function fetchSellerSalesAnalytics(umkmId?: string | null): Promise<{
  history30d: DailySalesPoint[];
  weekly7d: DailySalesPoint[];
  hourly: HourlyTrafficPoint[];
}> {
  const DAY_LABELS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
  const today = new Date();
  const buckets = new Map<string, DailySalesPoint>();

  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    buckets.set(key, {
      date: key,
      label: i === 0 ? "Hari ini" : DAY_LABELS[d.getDay()],
      revenue: 0,
      orders: 0,
      portions: 0,
      surplus: 0,
    });
  }

  const hourlyMap = new Map<string, number>();
  for (let h = 6; h <= 21; h++) {
    hourlyMap.set(String(h).padStart(2, "0"), 0);
  }

  if (isSupabaseConfigured && supabase && umkmId) {
    const { data: orderRows } = await supabase
      .from("orders")
      .select("total_price, status, created_at, order_items(quantity)")
      .eq("umkm_id", umkmId);

    if (orderRows) {
      for (const row of orderRows) {
        if (row.status === "cancelled" || row.status === "refunded") continue;
        const created = new Date(String(row.created_at));
        const dayKey = created.toISOString().slice(0, 10);
        const hourKey = String(created.getHours()).padStart(2, "0");
        const qty = Array.isArray(row.order_items)
          ? row.order_items.reduce((s: number, it: Record<string, unknown>) => s + Number(it.quantity ?? 1), 0)
          : 1;

        const bucket = buckets.get(dayKey);
        if (bucket) {
          bucket.revenue += Number(row.total_price ?? 0);
          bucket.orders += 1;
          bucket.portions += qty;
        }
        if (hourlyMap.has(hourKey)) {
          hourlyMap.set(hourKey, (hourlyMap.get(hourKey) ?? 0) + 1);
        }
      }
    }

    const { data: logRows } = await supabase
      .from("daily_habit_logs")
      .select("log_date, surplus_portions")
      .eq("umkm_id", umkmId);

    if (logRows) {
      for (const row of logRows) {
        const bucket = buckets.get(String(row.log_date));
        if (bucket) {
          bucket.surplus += Number(row.surplus_portions ?? 0);
        }
      }
    }
  }

  const history30d = Array.from(buckets.values());
  const weekly7d = history30d.slice(-7);
  const hourly: HourlyTrafficPoint[] = Array.from(hourlyMap.entries()).map(([hour, orders]) => ({
    hour,
    orders,
  }));

  return { history30d, weekly7d, hourly };
}

// ----------------------------------------------------------------------------
// Reports Services
// ----------------------------------------------------------------------------

export async function fetchUMKMReports(): Promise<UMKMReportRecord[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from("umkm_reports")
    .select("*")
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data.map((r) => ({
    id: String(r.id),
    createdAt: formatRelativeTime(String(r.created_at)),
    reporterName: String(r.reporter_name),
    reporterRole: "Pembeli",
    umkmName: String(r.umkm_name),
    umkmId: r.umkm_id ? String(r.umkm_id) : undefined,
    orderNumber: r.order_number ? String(r.order_number) : undefined,
    category: String(r.category),
    description: String(r.description),
    hasPhotoProof: Boolean(r.photo_proof_url),
    photoProofUrl: r.photo_proof_url ? String(r.photo_proof_url) : undefined,
    requestRefund: true,
    status: (r.status as UMKMReportRecord["status"]) ?? "Perlu Investigasi",
    resolutionNote: r.resolution_note ? String(r.resolution_note) : undefined,
  }));
}

export async function createUMKMReport(payload: {
  reporterId?: string;
  reporterName: string;
  umkmId?: string;
  umkmName: string;
  orderNumber?: string;
  category: string;
  description: string;
  photoProofUrl?: string;
}): Promise<{ ok: boolean; report?: UMKMReportRecord; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: "Supabase belum dikonfigurasi." };
  }
  const { data, error } = await supabase
    .from("umkm_reports")
    .insert({
      reporter_id: payload.reporterId ?? null,
      reporter_name: payload.reporterName,
      umkm_id: payload.umkmId ?? null,
      umkm_name: payload.umkmName,
      order_number: payload.orderNumber ?? null,
      category: payload.category,
      description: payload.description,
      photo_proof_url: payload.photoProofUrl ?? null,
      status: "Perlu Investigasi",
    })
    .select("*")
    .single();

  if (error || !data) {
    return { ok: false, error: error?.message || "Gagal mengirim laporan." };
  }
  return {
    ok: true,
    report: {
      id: String(data.id),
      createdAt: formatRelativeTime(String(data.created_at)),
      reporterName: String(data.reporter_name),
      reporterRole: "Pembeli",
      umkmName: String(data.umkm_name),
      umkmId: data.umkm_id ? String(data.umkm_id) : undefined,
      orderNumber: data.order_number ? String(data.order_number) : undefined,
      category: String(data.category),
      description: String(data.description),
      hasPhotoProof: Boolean(data.photo_proof_url),
      photoProofUrl: data.photo_proof_url ? String(data.photo_proof_url) : undefined,
      requestRefund: true,
      status: data.status as UMKMReportRecord["status"],
    },
  };
}

export async function updateUMKMReportStatus(
  reportId: string,
  status: UMKMReportRecord["status"],
  resolutionNote?: string
): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: "Supabase belum dikonfigurasi." };
  }
  const { error } = await supabase
    .from("umkm_reports")
    .update({ status, resolution_note: resolutionNote ?? null })
    .eq("id", reportId);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

// ----------------------------------------------------------------------------
// Admin Services (Users, Roles, UMKM Verification, Activity, Settings)
// ----------------------------------------------------------------------------

export async function fetchAllOrdersForAdmin(): Promise<Order[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data.map((row) => mapOrderRow(row));
}

export async function fetchAllSettlementsForAdmin(): Promise<Settlement[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from("settlements")
    .select("*")
    .order("date", { ascending: false });
  if (error || !data) return [];
  return data.map((r) => ({
    id: String(r.id),
    date: String(r.date),
    amount: Number(r.amount),
    status: r.status as Settlement["status"],
    method: String(r.method),
  }));
}

export async function fetchAdminUsers(): Promise<AdminUser[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) return [];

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
    return { ok: false, error: "Supabase belum dikonfigurasi." };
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
    actor_id: entry.actorId ?? null,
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
