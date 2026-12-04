# Panduan Konfigurasi Database Supabase (SecondBit)

Aplikasi ini sudah terintegrasi dengan **Supabase** (`@supabase/supabase-js`) untuk:
- **Autentikasi & Role-Based Access Control (RBAC)**: `buyer`, `seller`, dan `admin` (`src/hooks/useAuth.tsx` & `src/components/auth/RoleRoute.tsx`).
- **Database PostgreSQL + Row Level Security (RLS)**: tabel `profiles`, `categories`, `umkm`, `umkm_applications`, `products`, `surplus_bundles`, `orders`, `order_items`, `settlements`, `vouchers`, `favorites`, `reviews`, `daily_habit_logs`, `umkm_reports`, `activity_logs`, dan `platform_settings`.
- **Service Layer**: `src/services/database.ts` (otomatis terhubung ke Supabase jika `.env` terisi, dan fallback aman ke data demo lokal jika belum diisi).

---

## Langkah Setup (3 Menit)

### 1. Buat Project di Supabase & Jalankan Schema SQL
1. Buka [Supabase Dashboard](https://supabase.com/dashboard) dan buat project baru.
2. Masuk ke menu **SQL Editor** -> **New Query**.
3. Copy-paste seluruh isi file [`supabase/schema.sql`](./supabase/schema.sql) lalu klik **Run**.
4. Copy-paste seluruh isi file [`supabase/seed.sql`](./supabase/seed.sql) lalu klik **Run** untuk mengisi data awal UMKM, produk, order, voucher, dan pengaturan platform.

### 2. Isi Environment Variables (`.env`)
Salin `.env.example` menjadi `.env` di root project:

```bash
cp .env.example .env
```

Lalu isi dengan kredensial dari **Supabase Dashboard -> Project Settings -> API**:

```env
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

> Catatan: File `.env` sudah masuk di `.gitignore` agar key tidak ter-commit ke Git.

### 3. Buat Akun Demo & Set Role Admin / Mitra
1. Daftarkan akun melalui halaman `/register` di aplikasi (atau lewat **Authentication -> Users** di Supabase Dashboard):
   - Contoh pembeli: `buyer@secondbit.com` (role default: `buyer`)
   - Contoh mitra UMKM: `seller@secondbit.com` (pilih tab **Mitra UMKM** saat register)
   - Contoh admin: daftar akun `admin@secondbit.com`, lalu jalankan SQL berikut di **SQL Editor**:

```sql
update public.profiles
set role = 'admin', name = 'Super Admin SecondBit'
where email = 'admin@secondbit.com';
```

2. (Opsional) Hubungkan akun seller ke toko **Warung Bu Siti (`u1`)**:

```sql
update public.umkm
set owner_id = (select id from public.profiles where email = 'seller@secondbit.com')
where id = 'u1';
```

3. Restart dev server (`npm run dev`) agar Vite membaca `.env` terbaru.
