import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import type { UserRole } from "@/types";

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
  avatarUrl?: string | null;
  role: UserRole;
  status: "Aktif" | "Ditangguhkan";
  campusArea?: string | null;
  shopName?: string | null;
  umkmId?: string | null;
  ordersCount?: number;
}

export interface SignUpPayload {
  email: string;
  password: string;
  name: string;
  role: "buyer" | "seller";
  phone?: string;
  shopName?: string;
  category?: string;
  address?: string;
  nik?: string;
  kkFileName?: string;
  kkDocumentUrl?: string;
  signatureDataUrl?: string;
  agreedTerms?: boolean;
  agreedSop?: boolean;
}

interface AuthActionResult {
  profile: UserProfile | null;
  error?: string;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: UserProfile | null;
  role: UserRole | null;
  loading: boolean;
  isAuthenticated: boolean;
  isSupabaseReady: boolean;
  signIn: (email: string, password: string) => Promise<AuthActionResult>;
  signUp: (payload: SignUpPayload) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<UserProfile | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const LEGACY_LOCAL_AUTH_KEY = "secondbit-auth";

export function getRoleHomePath(role: UserRole): string {
  switch (role) {
    case "admin":
      return "/admin";
    case "seller":
      return "/seller";
    default:
      return "/buyer";
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);

  const loadSupabaseProfile = useCallback(async (authUser: User): Promise<UserProfile | null> => {
    if (!supabase) return null;

    const { data: profileRow, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", authUser.id)
      .maybeSingle();

    if (error && error.code !== "PGRST116") {
      console.error("Gagal memuat profil Supabase:", error.message);
    }

    const meta = authUser.user_metadata ?? {};
    const resolvedRole: UserRole =
      profileRow?.role === "admin" || profileRow?.role === "seller" || profileRow?.role === "buyer"
        ? profileRow.role
        : meta.role === "seller"
        ? "seller"
        : "buyer";

    let umkmId: string | null = null;
    if (resolvedRole === "seller") {
      const { data: umkmRow } = await supabase
        .from("umkm")
        .select("id")
        .eq("owner_id", authUser.id)
        .maybeSingle();
      umkmId = umkmRow?.id ?? null;
    }

    const resolvedProfile: UserProfile = {
      id: authUser.id,
      email: profileRow?.email || authUser.email || "",
      name:
        profileRow?.name ||
        meta.name ||
        meta.shop_name ||
        authUser.email?.split("@")[0] ||
        "Pengguna SecondBit",
      phone: profileRow?.phone ?? meta.phone ?? null,
      avatarUrl: profileRow?.avatar_url ?? null,
      role: resolvedRole,
      status: profileRow?.status === "Ditangguhkan" ? "Ditangguhkan" : "Aktif",
      campusArea: profileRow?.campus_area ?? "UNESA Ketintang",
      shopName: profileRow?.shop_name ?? meta.shop_name ?? null,
      umkmId,
      ordersCount: profileRow?.orders_count ?? 0,
    };

    setProfile(resolvedProfile);
    return resolvedProfile;
  }, []);

  const refreshProfile = useCallback(async (): Promise<UserProfile | null> => {
    if (!isSupabaseConfigured || !supabase) {
      setProfile(null);
      return null;
    }
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      setProfile(null);
      return null;
    }
    return loadSupabaseProfile(data.user);
  }, [loadSupabaseProfile]);

  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_LOCAL_AUTH_KEY);
    } catch {
      // ignore storage errors
    }

    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        if (!mounted) return;
        setSession(data.session);
        setUser(data.session?.user ?? null);
        if (data.session?.user) {
          await loadSupabaseProfile(data.session.user);
        } else {
          setProfile(null);
        }
        if (mounted) setLoading(false);
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);

      if (nextSession?.user) {
        void loadSupabaseProfile(nextSession.user);
      } else {
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadSupabaseProfile]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      if (!isSupabaseConfigured || !supabase) {
        return {
          profile: null,
          error: "Koneksi Supabase belum dikonfigurasi.",
        };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        return { profile: null, error: error.message };
      }

      if (!data.user) {
        return { profile: null, error: "Akun tidak ditemukan." };
      }

      setSession(data.session);
      setUser(data.user);

      const loaded = await loadSupabaseProfile(data.user);
      if (loaded?.status === "Ditangguhkan") {
        await supabase.auth.signOut();
        setProfile(null);
        return {
          profile: null,
          error: "Akun Anda sedang ditangguhkan oleh Administrator.",
        };
      }

      return { profile: loaded };
    },
    [loadSupabaseProfile]
  );

  const provisionSellerRecords = useCallback(
    async (
      userId: string,
      payload: Pick<
        SignUpPayload,
        | "name"
        | "phone"
        | "shopName"
        | "category"
        | "address"
        | "nik"
        | "kkFileName"
        | "kkDocumentUrl"
        | "signatureDataUrl"
        | "agreedTerms"
        | "agreedSop"
      >
    ) => {
      if (!supabase) return;
      const {
        name,
        phone,
        shopName,
        category,
        address,
        nik,
        kkFileName,
        kkDocumentUrl,
        signatureDataUrl,
        agreedTerms,
        agreedSop,
      } = payload;
      const slugBase = (shopName || name || "umkm")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      const uniqueSuffix = userId.slice(0, 6);
      const resolvedCategory = category?.trim() || "Nasi & Lauk";
      const resolvedAddress = address?.trim() || "Area Kampus UNESA Ketintang, Surabaya";
      const docsSummary = [
        nik ? `NIK: ${nik}` : null,
        kkFileName ? `KK: ${kkFileName}` : null,
        signatureDataUrl ? "TTD Digital Terlampir" : null,
        agreedTerms ? "Setuju Syarat Mitra" : null,
        agreedSop ? "Setuju SOP Food Safety" : null,
      ]
        .filter(Boolean)
        .join(" | ");

      await supabase.from("umkm").insert({
        owner_id: userId,
        name: shopName?.trim() || name.trim(),
        slug: `${slugBase}-${uniqueSuffix}`,
        description: "Mitra UMKM baru SecondBit di sekitar kampus.",
        category: resolvedCategory,
        address: resolvedAddress,
        status: "Aktif",
      });

      const baseAppRow = {
        user_id: userId,
        name: shopName?.trim() || name.trim(),
        category: resolvedCategory,
        owner_name: name.trim(),
        phone: phone?.trim() || "-",
        address: resolvedAddress,
        docs: docsSummary || "Registrasi Online",
        status: "approved",
      };

      const { error: extendedError } = await supabase.from("umkm_applications").insert({
        ...baseAppRow,
        nik: nik || null,
        kk_file_name: kkFileName || null,
        kk_document_url: kkDocumentUrl || null,
        signature_data_url: signatureDataUrl || null,
        agreed_terms: Boolean(agreedTerms),
        agreed_sop: Boolean(agreedSop),
      });

      // Fallback aman apabila kolom tambahan belum dijalankan di SQL Editor Supabase
      if (extendedError) {
        await supabase.from("umkm_applications").insert(baseAppRow);
      }
    },
    []
  );

  const signUp = useCallback(
    async (payload: SignUpPayload): Promise<AuthActionResult> => {
      const { email, password, name, role, phone, shopName } = payload;
      const safeRole: "buyer" | "seller" = role === "seller" ? "seller" : "buyer";

      if (!isSupabaseConfigured || !supabase) {
        return {
          profile: null,
          error: "Koneksi Supabase belum dikonfigurasi.",
        };
      }

      const trimmedEmail = email.trim().toLowerCase();
      const displayName =
        safeRole === "seller" ? shopName?.trim() || name.trim() : name.trim();

      let signedInUser: User | null = null;
      let signedInSession: Session | null = null;
      let shouldFallbackClientSignUp = false;

      try {
        const apiRes = await fetch("/api/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: trimmedEmail,
            password,
            name: name.trim(),
            role: safeRole,
            phone: phone?.trim() || "",
            shopName: shopName?.trim() || "",
          }),
        });

        const apiData = (await apiRes.json()) as {
          ok?: boolean;
          error?: string;
          code?: string;
        };

        if (apiRes.ok) {
          const { data: loginData, error: loginError } =
            await supabase.auth.signInWithPassword({
              email: trimmedEmail,
              password,
            });

          if (loginError || !loginData.user || !loginData.session) {
            return {
              profile: null,
              error: loginError?.message || "Akun berhasil dibuat, namun gagal masuk otomatis.",
            };
          }

          signedInUser = loginData.user;
          signedInSession = loginData.session;
        } else if (apiRes.status === 503 && apiData.code === "MISSING_SECRET_KEY") {
          shouldFallbackClientSignUp = true;
        } else if (apiRes.status === 404) {
          shouldFallbackClientSignUp = true;
        } else {
          return {
            profile: null,
            error: apiData.error || "Registrasi gagal diproses.",
          };
        }
      } catch {
        shouldFallbackClientSignUp = true;
      }

      if (shouldFallbackClientSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            data: {
              name: displayName,
              role: safeRole,
              phone: phone?.trim() || null,
              shop_name: safeRole === "seller" ? shopName?.trim() || name.trim() : null,
            },
          },
        });

        if (error) {
          return { profile: null, error: error.message };
        }

        if (!data.user || !data.session) {
          return {
            profile: null,
            error:
              "Pendaftaran membutuhkan auto-confirm aktif. Tambahkan SUPABASE_SECRET_KEY di Vercel atau matikan 'Confirm email' di Supabase Auth.",
          };
        }

        signedInUser = data.user;
        signedInSession = data.session;
      }

      if (!signedInUser || !signedInSession) {
        return { profile: null, error: "Registrasi gagal diproses." };
      }

      setSession(signedInSession);
      setUser(signedInUser);

      if (safeRole === "seller") {
        await provisionSellerRecords(signedInUser.id, payload);
      }

      const loaded = await loadSupabaseProfile(signedInUser);
      return { profile: loaded };
    },
    [loadSupabaseProfile, provisionSellerRecords]
  );

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    try {
      localStorage.removeItem(LEGACY_LOCAL_AUTH_KEY);
    } catch {
      // ignore storage errors
    }
    setSession(null);
    setUser(null);
    setProfile(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user,
      profile,
      role: profile?.role ?? null,
      loading,
      isAuthenticated: Boolean(profile),
      isSupabaseReady: isSupabaseConfigured,
      signIn,
      signUp,
      signOut,
      refreshProfile,
    }),
    [session, user, profile, loading, signIn, signUp, signOut, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider");
  }
  return ctx;
}
