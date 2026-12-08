export interface RegisterRequestPayload {
  email?: string;
  password?: string;
  name?: string;
  role?: string;
  phone?: string;
  shopName?: string;
}

export async function registerUserWithoutEmailConfirm(
  payload: RegisterRequestPayload,
  supabaseUrl: string,
  serviceKey: string
): Promise<{ ok: boolean; status: number; data: Record<string, unknown> }> {
  if (!supabaseUrl || !serviceKey) {
    return {
      ok: false,
      status: 503,
      data: {
        error: "SUPABASE_SECRET_KEY belum dikonfigurasi di server.",
        code: "MISSING_SECRET_KEY",
      },
    };
  }

  const email = payload.email?.trim().toLowerCase() || "";
  const password = payload.password || "";
  const name = payload.name?.trim() || "";
  const role = payload.role === "seller" ? "seller" : payload.role === "buyer" ? "buyer" : null;
  const phone = payload.phone?.trim() || null;
  const shopName = role === "seller" ? payload.shopName?.trim() || name : null;

  if (!role) {
    return {
      ok: false,
      status: 403,
      data: {
        error: "Pendaftaran hanya tersedia untuk Pembeli dan Mitra UMKM.",
        code: "INVALID_ROLE",
      },
    };
  }

  if (!email || !password || !name) {
    return {
      ok: false,
      status: 400,
      data: {
        error: "Nama, email, dan password wajib diisi.",
        code: "MISSING_FIELDS",
      },
    };
  }

  if (password.length < 6) {
    return {
      ok: false,
      status: 400,
      data: {
        error: "Password minimal 6 karakter.",
        code: "WEAK_PASSWORD",
      },
    };
  }

  const displayName = role === "seller" ? shopName || name : name;

  try {
    const response = await fetch(`${supabaseUrl.replace(/\/$/, "")}/auth/v1/admin/users`, {
      method: "POST",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          name: displayName,
          role,
          phone,
          shop_name: shopName,
        },
      }),
    });

    const raw = (await response.json()) as {
      id?: string;
      msg?: string;
      message?: string;
      error_description?: string;
      error?: string;
    };

    if (!response.ok) {
      const rawMsg = raw.msg || raw.message || raw.error_description || raw.error || "Registrasi gagal.";
      const friendlyMsg = rawMsg.toLowerCase().includes("already")
        ? "Email sudah terdaftar. Silakan masuk melalui halaman Login."
        : rawMsg;

      return {
        ok: false,
        status: response.status,
        data: {
          error: friendlyMsg,
          code: "SUPABASE_REGISTER_ERROR",
        },
      };
    }

    return {
      ok: true,
      status: 201,
      data: {
        ok: true,
        userId: raw.id,
        role,
      },
    };
  } catch (err) {
    return {
      ok: false,
      status: 500,
      data: {
        error: err instanceof Error ? err.message : "Gagal memproses registrasi.",
        code: "INTERNAL_ERROR",
      },
    };
  }
}

interface VercelRequestLike {
  method?: string;
  body?: unknown;
}

interface VercelResponseLike {
  status: (code: number) => VercelResponseLike;
  json: (body: unknown) => void;
  setHeader?: (name: string, value: string) => void;
}

export default async function handler(req: VercelRequestLike, res: VercelResponseLike) {
  if (res.setHeader) {
    res.setHeader("Content-Type", "application/json");
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Gunakan POST." });
  }

  let body: RegisterRequestPayload = {};
  if (req.body && typeof req.body === "object") {
    body = req.body as RegisterRequestPayload;
  } else if (typeof req.body === "string") {
    try {
      body = JSON.parse(req.body) as RegisterRequestPayload;
    } catch {
      return res.status(400).json({ error: "Format JSON tidak valid." });
    }
  }

  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  const supabaseUrl =
    proc?.env?.SUPABASE_URL?.trim() || proc?.env?.VITE_SUPABASE_URL?.trim() || "";
  const serviceKey =
    proc?.env?.SUPABASE_SECRET_KEY?.trim() ||
    proc?.env?.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    "";

  const result = await registerUserWithoutEmailConfirm(body, supabaseUrl, serviceKey);
  return res.status(result.status).json(result.data);
}
