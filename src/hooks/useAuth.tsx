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
}

interface AuthActionResult {
  profile: UserProfile | null;
  requiresEmailVerification?: boolean;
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
  signIn: (email: string, password: string, fallbackRole?: UserRole) => Promise<AuthActionResult>;
  signUp: (payload: SignUpPayload) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<UserProfile | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const LOCAL_AUTH_KEY = "secondbit-auth";

function readLocalDemoProfile(): UserProfile | null {
  try {
    const raw = localStorage.getItem(LOCAL_AUTH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      id?: string;
      email?: string;
      role?: UserRole;
      name?: string;
      shopName?: string;
      isLoggedIn?: boolean;
    };
    if (!parsed || !parsed.role) return null;
    const role: UserRole =
      parsed.role === "admin" || parsed.role === "seller" || parsed.role === "buyer"
        ? parsed.role
        : "buyer";

    return {
      id: parsed.id || `demo-${role}`,
      email: parsed.email || `${role}@secondbit.com`,
      name:
        parsed.name ||
        (role === "buyer"
          ? "Ahmad Rizky"
          : role === "seller"
          ? "Warung Bu Siti"
          : "Super Admin SecondBit"),
      role,
      status: "Aktif",
      campusArea: "UNESA Ketintang",
      shopName: parsed.shopName || (role === "seller" ? "Warung Bu Siti" : null),
      umkmId: role === "seller" ? "u1" : null,
    };
  } catch {
    return null;
  }
}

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
  const [profile, setProfile] = useState<UserProfile | null>(() =>
    isSupabaseConfigured ? null : readLocalDemoProfile()
  );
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
      umkmId = umkmRow?.id ?? "u1";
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

    // Sinkronkan ringkasan ke localStorage agar komponen utilitas non-hook tetap terbaca
    try {
      localStorage.setItem(
        LOCAL_AUTH_KEY,
        JSON.stringify({
          id: resolvedProfile.id,
          email: resolvedProfile.email,
          role: resolvedProfile.role,
          name: resolvedProfile.name,
          shopName: resolvedProfile.shopName,
          isLoggedIn: true,
        })
      );
    } catch {
      // ignore storage errors
    }

    setProfile(resolvedProfile);
    return resolvedProfile;
  }, []);

  const refreshProfile = useCallback(async (): Promise<UserProfile | null> => {
    if (!isSupabaseConfigured || !supabase) {
      const local = readLocalDemoProfile();
      setProfile(local);
      return local;
    }
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      setProfile(null);
      return null;
    }
    return loadSupabaseProfile(data.user);
  }, [loadSupabaseProfile]);

  useEffect(() => {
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
          localStorage.removeItem(LOCAL_AUTH_KEY);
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
        localStorage.removeItem(LOCAL_AUTH_KEY);
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadSupabaseProfile]);

  const signIn = useCallback(
    async (email: string, password: string, fallbackRole: UserRole = "buyer"): Promise<AuthActionResult> => {
      if (!isSupabaseConfigured || !supabase) {
        const demoProfile: UserProfile = {
          id: `demo-${fallbackRole}`,
          email: email || `${fallbackRole}@secondbit.com`,
          name:
            fallbackRole === "buyer"
              ? "Ahmad Rizky"
              : fallbackRole === "seller"
              ? "Warung Bu Siti (Mitra)"
              : "Super Admin SecondBit",
          role: fallbackRole,
          status: "Aktif",
          campusArea: "UNESA Ketintang",
          shopName: fallbackRole === "seller" ? "Warung Bu Siti" : null,
          umkmId: fallbackRole === "seller" ? "u1" : null,
        };

        localStorage.setItem(
          LOCAL_AUTH_KEY,
          JSON.stringify({
            ...demoProfile,
            isLoggedIn: true,
            loginAt: new Date().toISOString(),
          })
        );
        setProfile(demoProfile);
        return { profile: demoProfile };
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

  const signUp = useCallback(
    async (payload: SignUpPayload): Promise<AuthActionResult> => {
      const { email, password, name, role, phone, shopName } = payload;

      if (!isSupabaseConfigured || !supabase) {
        const demoProfile: UserProfile = {
          id: `demo-${role}-${Date.now()}`,
          email,
          name: role === "seller" ? shopName || name : name,
          phone: phone || null,
          role,
          status: "Aktif",
          campusArea: "UNESA Ketintang",
          shopName: role === "seller" ? shopName || name : null,
          umkmId: role === "seller" ? "u1" : null,
        };
        localStorage.setItem(
          LOCAL_AUTH_KEY,
          JSON.stringify({
            ...demoProfile,
            isLoggedIn: true,
            loginAt: new Date().toISOString(),
          })
        );
        setProfile(demoProfile);
        return { profile: demoProfile };
      }

      const displayName = role === "seller" ? shopName?.trim() || name.trim() : name.trim();

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            name: displayName,
            role,
            phone: phone?.trim() || null,
            shop_name: role === "seller" ? shopName?.trim() || name.trim() : null,
          },
        },
      });

      if (error) {
        return { profile: null, error: error.message };
      }

      if (!data.user) {
        return { profile: null, error: "Registrasi gagal diproses." };
      }

      // Jika langsung mendapat session (email confirmation nonaktif), buat data UMKM & log pengajuan
      if (data.session) {
        setSession(data.session);
        setUser(data.user);

        if (role === "seller") {
          const slugBase = (shopName || name || "umkm")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
          const uniqueSuffix = data.user.id.slice(0, 6);

          await supabase.from("umkm").insert({
            owner_id: data.user.id,
            name: shopName?.trim() || name.trim(),
            slug: `${slugBase}-${uniqueSuffix}`,
            description: "Mitra UMKM baru SecondBit di sekitar kampus.",
            category: "Nasi & Lauk",
            address: "Area Kampus UNESA Ketintang, Surabaya",
            status: "Menunggu Verifikasi",
          });

          await supabase.from("umkm_applications").insert({
            user_id: data.user.id,
            name: shopName?.trim() || name.trim(),
            category: "Nasi & Lauk",
            owner_name: name.trim(),
            phone: phone?.trim() || "-",
            address: "Area Kampus UNESA Ketintang, Surabaya",
            docs: "Registrasi Online",
            status: "pending",
          });
        }

        const loaded = await loadSupabaseProfile(data.user);
        return { profile: loaded, requiresEmailVerification: false };
      }

      return { profile: null, requiresEmailVerification: true };
    },
    [loadSupabaseProfile]
  );

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem(LOCAL_AUTH_KEY);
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
