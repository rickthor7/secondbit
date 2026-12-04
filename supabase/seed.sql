-- ============================================================================
-- SecondBit Seed Data for Supabase
-- Jalankan file ini SETELAH menjalankan supabase/schema.sql
-- ============================================================================

-- 1. Categories
insert into public.categories (id, name, icon, slug) values
  ('1', 'Nasi & Lauk', '🍚', 'nasi-lauk'),
  ('2', 'Mie & Bakso', '🍜', 'mie-bakso'),
  ('3', 'Ayam & Bebek', '🍗', 'ayam-bebek'),
  ('4', 'Jajanan', '🧁', 'jajanan'),
  ('5', 'Minuman', '🥤', 'minuman'),
  ('6', 'Roti & Kue', '🍞', 'roti-kue'),
  ('7', 'Seafood', '🦐', 'seafood'),
  ('8', 'Sate & Bakar', '🍢', 'sate-bakar'),
  ('9', 'Dessert', '🍰', 'dessert'),
  ('10', 'Tradisional', '🥘', 'tradisional')
on conflict (id) do update set
  name = excluded.name,
  icon = excluded.icon,
  slug = excluded.slug;

-- 2. UMKM
insert into public.umkm (
  id, name, slug, description, image, cover_image, category,
  rating, rating_count, address, distance, operating_hours,
  is_open, is_mvp, is_hidden_gem, status, total_products, total_sold
) values
  ('u1', 'Warung Bu Siti', 'warung-bu-siti',
   'Warung nasi legendaris di Ketintang yang sudah berdiri sejak 2005. Terkenal dengan nasi pecel dan rawon autentik Surabaya.',
   '/images/foods/nasi_pecel.jpg', '/images/foods/rawon_surabaya.jpg', 'Nasi & Lauk',
   4.8, 324, 'Jl. Ketintang No. 45, Surabaya', '0.3 km', '06:00 - 21:00',
   true, true, true, 'Aktif', 15, 2840),
  ('u2', 'Bakso Pak Darmo', 'bakso-pak-darmo',
   'Bakso urat jumbo dengan kuah kaldu sapi yang gurih. Favorit mahasiswa UNESA sejak 2010.',
   '/images/foods/bakso_urat.jpg', '/images/foods/paket_bakso_esteh.jpg', 'Mie & Bakso',
   4.6, 256, 'Jl. Ketintang Baru III/5, Surabaya', '0.5 km', '10:00 - 22:00',
   true, false, true, 'Aktif', 8, 1920),
  ('u3', 'Ayam Geprek Mas Eko', 'ayam-geprek-mas-eko',
   'Ayam geprek dengan sambal bawang level 1-10. Dijamin nendang!',
   '/images/foods/ayam_geprek.jpg', '/images/foods/ayam_penyet.jpg', 'Ayam & Bebek',
   4.5, 189, 'Jl. Ketintang Madya No. 12, Surabaya', '0.8 km', '10:00 - 21:00',
   true, true, false, 'Aktif', 12, 3120),
  ('u4', 'Es Teh Solo Mbak Ani', 'es-teh-solo-mbak-ani',
   'Es teh manis khas Solo dengan rempah spesial. Segar di cuaca panas Surabaya!',
   '/images/foods/es_teh_solo.jpg', '/images/foods/es_jeruk.jpg', 'Minuman',
   4.7, 412, 'Jl. Ketintang Permai No. 8, Surabaya', '0.2 km', '08:00 - 22:00',
   true, false, true, 'Aktif', 10, 5200),
  ('u5', 'Jajanan Ibu Lestari', 'jajanan-ibu-lestari',
   'Aneka jajanan pasar tradisional — klepon, onde-onde, lemper, dan kue lapis. Dibuat fresh setiap pagi!',
   '/images/foods/klepon_onde_onde.jpg', '/images/foods/lemper_ayam.jpg', 'Jajanan',
   4.9, 567, 'Jl. Ketintang Barat No. 20, Surabaya', '0.6 km', '05:00 - 14:00',
   true, true, true, 'Aktif', 20, 8450),
  ('u6', 'Sate Madura Haji Ridwan', 'sate-madura-haji-ridwan',
   'Sate ayam dan kambing khas Madura dengan bumbu kacang rahasia turun-temurun.',
   '/images/foods/sate_ayam.jpg', '/images/foods/sate_ayam.jpg', 'Sate & Bakar',
   4.7, 298, 'Jl. Ketintang Timur No. 33, Surabaya', '1.0 km', '15:00 - 23:00',
   false, false, true, 'Aktif', 6, 4200)
on conflict (id) do nothing;

-- 3. Products
insert into public.products (
  id, umkm_id, umkm_name, name, slug, description, price, original_price, image, category,
  rating, rating_count, sold_count, type, is_best_seller, pickup_time, production_time, shelf_life,
  stock, max_surplus_per_user, surplus_policy_note, is_bundle, bundle_items, bundle_savings, bundle_margin_note
) values
  ('p1', 'u1', 'Warung Bu Siti', 'Nasi Pecel Komplit', 'nasi-pecel-komplit',
   'Nasi pecel dengan sayur, tempe, tahu, dan rempeyek. Sambal pecel khas Madiun.',
   15000, null, '/images/foods/nasi_pecel.jpg', 'Nasi & Lauk',
   4.8, 152, 890, 'normal', true, null, '06:00', '6 jam', 50, null, null, false, null, null, null),
  ('p2', 'u1', 'Warung Bu Siti', 'Rawon Surabaya', 'rawon-surabaya',
   'Rawon daging sapi asli Surabaya dengan kuah hitam kluwek. Disajikan dengan nasi, tauge, dan telur asin.',
   25000, null, '/images/foods/rawon_surabaya.jpg', 'Nasi & Lauk',
   4.9, 210, 1200, 'normal', true, null, '05:00', '8 jam', 30, null, null, false, null, null, null),
  ('p3', 'u2', 'Bakso Pak Darmo', 'Bakso Urat Jumbo', 'bakso-urat-jumbo',
   'Bakso urat jumbo berisi daging sapi pilihan. Kuah kaldu sapi gurih.',
   20000, null, '/images/foods/bakso_urat.jpg', 'Mie & Bakso',
   4.6, 180, 760, 'normal', true, null, '09:00', '6 jam', 40, null, null, false, null, null, null),
  ('p4', 'u3', 'Ayam Geprek Mas Eko', 'Ayam Geprek Level 5', 'ayam-geprek-level-5',
   'Ayam geprek crispy dengan sambal bawang level 5. Pedas mantap!',
   18000, null, '/images/foods/ayam_geprek.jpg', 'Ayam & Bebek',
   4.5, 142, 920, 'normal', false, null, '10:00', '4 jam', 60, null, null, false, null, null, null),
  ('p5', 'u4', 'Es Teh Solo Mbak Ani', 'Es Teh Solo Spesial', 'es-teh-solo-spesial',
   'Es teh manis khas Solo dengan rempah jahe, sereh, dan kayu manis.',
   8000, null, '/images/foods/es_teh_solo.jpg', 'Minuman',
   4.7, 320, 4500, 'normal', true, null, '07:00', '12 jam', 100, null, null, false, null, null, null),
  ('p6', 'u3', 'Ayam Geprek Mas Eko', 'Nasi Ayam Penyet', 'nasi-ayam-penyet',
   'Nasi ayam penyet dengan sambal terasi dan lalapan segar.',
   12000, 18000, '/images/foods/ayam_penyet.jpg', 'Ayam & Bebek',
   4.4, 98, 340, 'flash-deal', false, 'Pickup sebelum 14:00', null, null, 15, null, null, false, null, null, null),
  ('p7', 'u2', 'Bakso Pak Darmo', 'Paket Bakso + Es Teh', 'paket-bakso-es-teh',
   '1 porsi bakso urat + 1 es teh manis. Combo hemat!',
   18000, 28000, '/images/foods/paket_bakso_esteh.jpg', 'Mie & Bakso',
   4.5, 67, 180, 'flash-deal', false, 'Pickup sebelum 15:00', null, null, 10, null, null, false, null, null, null),
  ('p8', 'u6', 'Sate Madura Haji Ridwan', 'Sate Ayam 10 Tusuk', 'sate-ayam-10-tusuk',
   'Sate ayam Madura 10 tusuk dengan bumbu kacang dan lontong.',
   15000, 22000, '/images/foods/sate_ayam.jpg', 'Sate & Bakar',
   4.8, 145, 520, 'flash-deal', false, 'Pickup sebelum 20:00', null, null, 8, null, null, false, null, null, null),
  ('p9', 'u4', 'Es Teh Solo Mbak Ani', 'Es Jeruk Segar', 'es-jeruk-segar',
   'Es jeruk peras segar tanpa pengawet. Vitamin C tinggi!',
   5000, 10000, '/images/foods/es_jeruk.jpg', 'Minuman',
   4.3, 89, 290, 'flash-deal', false, 'Pickup sebelum 16:00', null, null, 20, null, null, false, null, null, null),
  ('p10', 'u5', 'Jajanan Ibu Lestari', 'Klepon & Onde-Onde (5pcs)', 'klepon-onde-onde-5pcs',
   'Paket klepon 3 + onde-onde 2. Masih fresh, dibuat pagi ini! Dibatasi maks 2 porsi/user untuk menjaga margin warung.',
   5000, 12000, '/images/foods/klepon_onde_onde.jpg', 'Jajanan',
   4.9, 210, 1500, 'surplus', false, 'Pickup sebelum 12:00', '05:00', '8 jam', 6, 2,
   'Fair Rescue: Maksimal 2 porsi per user per hari demi melindungi margin warung mitra.', false, null, null, null),
  ('p11', 'u1', 'Warung Bu Siti', 'Nasi Campur Bali', 'nasi-campur-bali',
   'Nasi campur khas Bali dengan ayam suwir, sate lilit, dan lawar. Porsi surplus terbatas demi menjaga kestabilan harga menu reguler.',
   12000, 22000, '/images/foods/nasi_campur_bali.jpg', 'Nasi & Lauk',
   4.6, 78, 340, 'surplus', false, 'Pickup sebelum 13:00', '06:00', '6 jam', 4, 2,
   'Fair Rescue: Maksimal 2 porsi per user per hari demi melindungi margin warung mitra.', false, null, null, null),
  ('p12', 'u5', 'Jajanan Ibu Lestari', 'Lemper Ayam (4pcs)', 'lemper-ayam-4pcs',
   'Lemper isi ayam suwir dibungkus daun pisang. Gurih dan kenyal! Porsi penyelamat terbatas.',
   6000, 14000, '/images/foods/lemper_ayam.jpg', 'Jajanan',
   4.8, 156, 980, 'surplus', false, 'Pickup sebelum 11:00', '05:00', '6 jam', 3, 2,
   'Fair Rescue: Maksimal 2 porsi per user per hari demi melindungi margin warung mitra.', false, null, null, null),
  ('p13', 'u3', 'Ayam Geprek Mas Eko', 'Paket Combo Rescue: Nasi Geprek + Lauk Surplus + Es Teh', 'paket-combo-rescue-geprek',
   'Paket cerdas lindungi UMKM! Mengombinasikan 1x Nasi Ayam Geprek Sambal Korek segar (reguler) + 1x Lauk Tambahan Telur Balado (surplus) + 1x Es Teh Jumbo.',
   19000, 32000, '/images/foods/ayam_geprek.jpg', 'Nasi & Lauk',
   4.9, 184, 420, 'bundle', false, 'Pickup sebelum 15:00', null, null, 7, null, null, true,
   '["1x Nasi Ayam Geprek Sambal Korek (Menu Reguler Segar)","1x Telur Balado & Tempe Orek (Surplus Food Rescue)","1x Es Teh Manis Jumbo Segar"]'::jsonb,
   13000, 'Melindungi margin UMKM dengan kombinasi menu reguler + surplus pendamping'),
  ('p14', 'u5', 'Jajanan Ibu Lestari', 'Mystery Rescue Bag: Aneka Kue Subuh & Jajanan Pasar', 'mystery-rescue-bag-jajanan',
   'Mystery bag berkonsep zero-waste berisi 6-8 potong aneka jajanan pasar pilihan dapur.',
   14000, 30000, '/images/foods/klepon_onde_onde.jpg', 'Jajanan',
   4.9, 312, 890, 'bundle', false, 'Pickup sebelum 12:30', null, null, 5, null, null, true,
   '["3x Lemper Ayam Daun Pisang","3x Kue Klepon Gula Merah","2x Onde-Onde Wijen Gurih"]'::jsonb,
   16000, 'Paket kejutan selamatkan stok berlebih pagi hari tanpa merusak harga satuan'),
  ('p15', 'u2', 'Bakso Pak Darmo', 'Paket Mahasiswa Hemat: Bakso Urat + Tahu Bakso Surplus + Es Jeruk', 'paket-mahasiswa-hemat-bakso',
   '1 porsi Bakso Urat Asli kuah kaldu sapi (reguler) dipadu 2 pcs Tahu Bakso Goreng (surplus hari ini) + 1 gelas Es Jeruk Peras Segar.',
   21000, 35000, '/images/foods/paket_bakso_esteh.jpg', 'Mie & Bakso',
   4.8, 142, 510, 'bundle', false, 'Pickup sebelum 16:00', null, null, 8, null, null, true,
   '["1x Bakso Urat Kuah Sapi Panas (Reguler)","2x Tahu Bakso Goreng Renyah (Surplus)","1x Es Jeruk Peras Asli"]'::jsonb,
   14000, 'Kombinasi menu utama reguler + menu surplus pendamping'),
  ('p16', 'u1', 'Warung Bu Siti', 'Duo Nasi Campur Berkah (Family / Kosan Rescue)', 'duo-nasi-campur-berkah',
   'Paket porsi berdua hemat maksimal! 2 porsi Nasi Campur Komplit siap santap sebelum gerai tutup.',
   25000, 44000, '/images/foods/nasi_campur_bali.jpg', 'Nasi & Lauk',
   4.7, 95, 230, 'bundle', false, 'Pickup sebelum 14:00', null, null, 4, null, null, true,
   '["2x Nasi Campur Komplit Lauk Pilihan","2x Kerupuk Kaleng Renyah","2x Sambal Bajak Khas Bu Siti"]'::jsonb,
   19000, 'Paket bundling rombongan mahasiswa kosan, hemat & aman margin')
on conflict (id) do nothing;

-- 4. Surplus Bundles
insert into public.surplus_bundles (
  id, umkm_id, name, regular_item, surplus_item, drinks_item, bundle_price, normal_price, portions, status, margin_protection_rate
) values
  ('BND-001', 'u1', 'Paket Combo Penyelamat: Nasi Pecel + Telur Bali + Es Teh',
   '1x Nasi Pecel Komplit (Menu Reguler)', '1x Telur Balado & Tempe Orek (Surplus)', '1x Es Teh Manis Jumbo',
   19000, 29000, 5, 'Aktif', '68% Margin Terlindungi'),
  ('BND-002', 'u1', 'Mystery Bag Warung Bu Siti: 2 Porsi Surprise Campur',
   '1x Nasi Campur Bali Reguler', '1x Porsi Lauk Harian Dapur (Surplus)', '1x Kerupuk Kaleng',
   22000, 35000, 3, 'Aktif', '72% Margin Terlindungi')
on conflict (id) do nothing;

-- 5. Sample Orders
insert into public.orders (
  id, order_number, customer_name, umkm_id, umkm_name, total_price, status, payment_method, pickup_time, pickup_code, created_at
) values
  ('o1', 'SB-20260922-001', 'Ahmad Rizky', 'u1', 'Warung Bu Siti', 30000, 'ready_for_pickup', 'QRIS', '12:00 - 13:00', 'PKP-4821', '2026-09-22T08:00:00Z'),
  ('o2', 'SB-20260921-042', 'Ahmad Rizky', 'u2', 'Bakso Pak Darmo', 28000, 'completed', 'QRIS', 'Selesai', 'PKP-4822', '2026-09-21T12:00:00Z'),
  ('o3', 'SB-20260920-017', 'Dina S.', 'u1', 'Warung Bu Siti', 25000, 'paid', 'QRIS', '11:00 - 12:00', 'PKP-4823', '2026-09-20T09:10:00Z'),
  ('o4', 'SB-20260919-088', 'Rizki A.', 'u5', 'Jajanan Ibu Lestari', 10000, 'completed', 'GoPay', 'Selesai', 'PKP-4824', '2026-09-19T07:20:00Z'),
  ('o5', 'SB-20260918-054', 'Putri N.', 'u3', 'Ayam Geprek Mas Eko', 12000, 'completed', 'QRIS', 'Selesai', 'PKP-4825', '2026-09-18T11:45:00Z'),
  ('o6', 'SB-20260917-009', 'Fajar R.', 'u2', 'Bakso Pak Darmo', 18000, 'cancelled', 'COD', 'Dibatalkan', 'PKP-4826', '2026-09-17T10:05:00Z')
on conflict (id) do nothing;

insert into public.order_items (order_id, product_id, product_name, quantity, price, image) values
  ('o1', 'p1', 'Nasi Pecel Komplit', 2, 15000, '/images/foods/nasi_pecel.jpg'),
  ('o2', 'p3', 'Bakso Urat Jumbo', 1, 20000, '/images/foods/bakso_urat.jpg'),
  ('o2', 'p5', 'Es Teh Solo Spesial', 1, 8000, '/images/foods/es_teh_solo.jpg'),
  ('o3', 'p2', 'Rawon Surabaya', 1, 25000, '/images/foods/rawon_surabaya.jpg'),
  ('o4', 'p10', 'Klepon & Onde-Onde (5pcs)', 2, 5000, '/images/foods/klepon_onde_onde.jpg'),
  ('o5', 'p6', 'Nasi Ayam Penyet', 1, 12000, '/images/foods/ayam_penyet.jpg'),
  ('o6', 'p7', 'Paket Bakso + Es Teh', 1, 18000, '/images/foods/paket_bakso_esteh.jpg');

-- 6. Settlements
insert into public.settlements (id, umkm_id, date, amount, status, method) values
  ('STL-0922', 'u1', '2026-09-22', 1250000, 'Menunggu', 'BCA •••• 8821'),
  ('STL-0915', 'u1', '2026-09-15', 2140000, 'Dicairkan', 'BCA •••• 8821'),
  ('STL-0908', 'u1', '2026-09-08', 1890000, 'Dicairkan', 'BCA •••• 8821'),
  ('STL-0901', 'u1', '2026-09-01', 1640000, 'Dicairkan', 'BCA •••• 8821'),
  ('STL-0825', 'u1', '2026-08-25', 1420000, 'Diproses', 'BCA •••• 8821'),
  ('STL-0818', 'u1', '2026-08-18', 1725000, 'Dicairkan', 'BCA •••• 8821')
on conflict (id) do nothing;

-- 7. Vouchers
insert into public.vouchers (id, title, code, min_spend, discount, type, expires_at) values
  ('v1', 'Diskon Rp5.000', 'HEMAT5RB', 25000, 5000, 'nominal', '23 Sep 2026'),
  ('v2', 'Diskon 20% (maks Rp10.000)', 'RESCUE20', 30000, 20, 'percent', '30 Sep 2026'),
  ('v3', 'Gratis Ongkir Pickup', 'PICKUPFREE', 0, 4000, 'nominal', '21 Sep 2026'),
  ('v4', 'Diskon Rp10.000', 'SURPLUS10', 50000, 10000, 'nominal', '15 Okt 2026')
on conflict (id) do nothing;

-- 8. Reviews
insert into public.reviews (id, user_name, rating, comment, product_id, umkm_id, created_at) values
  ('r1', 'Ahmad F.', 5, 'Rawon-nya enak banget! Kuahnya gurih, dagingnya empuk. Pasti beli lagi.', 'p2', 'u1', '2026-09-20T10:00:00Z'),
  ('r2', 'Dina S.', 4, 'Bakso uratnya besar banget, kuahnya kaldu banget. Recommended!', 'p3', 'u2', '2026-09-19T14:30:00Z'),
  ('r3', 'Rizki A.', 5, 'Es tehnya segar, rempahnya berasa. Harga mahasiswa banget.', 'p5', 'u4', '2026-09-18T09:15:00Z'),
  ('r4', 'Putri N.', 5, 'Klepon dan onde-ondenya fresh banget, beli surplus tapi rasanya tetap juara!', 'p10', 'u5', '2026-09-21T07:45:00Z')
on conflict (id) do nothing;

-- 9. Pending UMKM Applications (Admin Dashboard)
insert into public.umkm_applications (
  id, name, category, owner_name, phone, address, nib, docs, est_surplus, status, submitted_label
) values
  ('umkm-req-1', 'Warung Nasi Gandul Bu Endang', 'Nasi & Lauk', 'Endang Sulastri', '0812-3456-7890',
   'Jl. Ketintang Madya No. 4A, Surabaya', '0220108761234', 'KTP & NIB Valid', '5-10 porsi/hari', 'pending', '10 menit lalu'),
  ('umkm-req-2', 'Geprek Sambal Korek Mas Dwi', 'Ayam & Bebek', 'Dwi Prasetyo', '0813-9876-5432',
   'Jl. Ketintang Baru VI/12, Surabaya', '0220104459871', 'KTP & Foto Dapur Higienis', '8-15 porsi/hari', 'pending', '35 menit lalu'),
  ('umkm-req-3', 'Es Cincau Hijau Organik', 'Minuman', 'Siti Aminah', '0857-1122-3344',
   'Depan Kampus UNESA Ketintang, Surabaya', '0220107761122', 'KTP & Sertifikasi Halal', '10 cup/hari', 'pending', '2 jam lalu')
on conflict (id) do nothing;

-- 10. Activity Logs & Platform Settings
insert into public.activity_logs (action, detail, tag, color) values
  ('UMKM baru mendaftar', 'Warung Nasi Gandul Bu Endang', 'Pendaftaran', 'var(--info)'),
  ('Transaksi QR Pickup Selesai', 'Order SB-127 — Rp45.000 di Warung Bu Siti', 'Transaksi', 'var(--success)'),
  ('Review Bintang 5 Masuk', 'Mahasiswa memberi rating 5 untuk Bakso Pak Darmo', 'Ulasan', 'var(--warning)'),
  ('Surplus Food Diselamatkan', '4 porsi Nasi Pecel terjual sebelum warung tutup', 'Surplus', 'var(--success)'),
  ('Pengajuan Refund', 'Order SB-098 — Rp15.000 (menunggu review admin)', 'Refund', 'var(--destructive)');

insert into public.platform_settings (key, value) values
  ('platform_fee_percent', '{"percent": 8}'::jsonb)
on conflict (key) do nothing;

-- ============================================================================
-- CATATAN AKUN ADMIN:
-- Setelah user mendaftar lewat halaman Register atau Supabase Auth Dashboard:
-- Jalankan query berikut untuk mempromosikan email tertentu menjadi Admin:
--
--   update public.profiles
--   set role = 'admin', name = 'Super Admin SecondBit'
--   where email = 'admin@secondbit.com';
--
-- Dan untuk menghubungkan seller dengan toko Warung Bu Siti (u1):
--   update public.umkm
--   set owner_id = (select id from public.profiles where email = 'seller@secondbit.com')
--   where id = 'u1';
-- ============================================================================
