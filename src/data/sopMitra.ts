export interface SopSection {
  id: string;
  code: string;
  title: string;
  badge: string;
  summary: string;
  points: string[];
}

export const SOP_MITRA_SECTIONS: SopSection[] = [
  {
    id: "sop-1",
    code: "SOP 01",
    title: "Uji Kelayakan Organoleptik 3T & Masa Simpan (Holding Time)",
    badge: "Mandatori Food Safety",
    summary:
      "Setiap makanan yang dipublikasikan sebagai produk reguler, flash deal, maupun Surplus Rescue wajib lolos pemeriksaan 3T sebelum diserahkan kepada pembeli.",
    points: [
      "Tidak Berbau Asam/Tengik: Aroma masakan harus segar. Hidangan berkuah santan atau kaldu tidak boleh menunjukkan tanda fermentasi.",
      "Tidak Berlendir atau Berubah Tekstur: Lauk, sayur, dan nasi harus memiliki tekstur normal, tidak berlendir, dan tidak berjamur.",
      "Tidak Berubah Rasa: Rasa dan bumbu tetap layak konsumsi layaknya hidangan yang baru disajikan.",
      "Batas Waktu Simpan (Holding Time): Makanan berkuah santan maksimal 4 jam pada suhu ruang (atau dipanaskan ulang >65°C); gorengan/tumisan maksimal 6–8 jam; roti & kue kering maksimal 24 jam dalam wadah kedap udara.",
    ],
  },
  {
    id: "sop-2",
    code: "SOP 02",
    title: "Standar Pengemasan Higienis & Pelabelan Konsumsi",
    badge: "Standar Kemasan",
    summary:
      "Mitra wajib menjaga kebersihan pengemasan untuk mencegah kontaminasi silang selama perjalanan pickup.",
    points: [
      "Gunakan wadah food-grade (paper box, paper bowl, atau kontainer PP tertutup rapat). Dilarang menempelkan makanan langsung pada kantong kresek daur ulang.",
      "Gunakan penjepit makanan atau sarung tangan bersih saat membagi porsi ke kemasan.",
      "Pasang segel pengaman pada kemasan agar makanan tetap aman hingga dibuka pembeli.",
      "Informasikan batas konsumsi anjuran (disarankan dikonsumsi maksimal 2 jam setelah pickup).",
    ],
  },
  {
    id: "sop-3",
    code: "SOP 03",
    title: "Verifikasi Closed-Loop QR Pickup & Serah Terima",
    badge: "Anti-Fraud Handover",
    summary:
      "Seluruh serah terima pesanan di outlet wajib diverifikasi melalui sistem QR Code SecondBit.",
    points: [
      "Pembeli wajib menunjukkan Tiket QR Pickup aktif atau kode PKP unik dari akun SecondBit mereka.",
      "Mitra melakukan pemindaian atau verifikasi kode lewat menu Scanner QR di Dashboard Mitra sebelum menyerahkan makanan.",
      "Dilarang menolak tiket QR yang valid atau meminta biaya tambahan di luar harga transaksi aplikasi.",
    ],
  },
  {
    id: "sop-4",
    code: "SOP 04",
    title: "Cut-off Time & Larangan Menjual Ulang Sisa Hari Sebelumnya",
    badge: "Zero Re-selling",
    summary:
      "Makanan surplus bertujuan menyelamatkan stok segar di hari yang sama, bukan menjual makanan kedaluwarsa.",
    points: [
      "Produk surplus yang belum terjual hingga jam tutup operasional toko wajib ditarik dari etalase aplikasi.",
      "DILARANG KERAS menyimpan makanan sisa hari ini untuk dijual kembali keesokan harinya di SecondBit.",
      "Sisa makanan layak yang tidak terjual hingga tutup dapat disalurkan melalui program donasi pangan lokal.",
    ],
  },
  {
    id: "sop-5",
    code: "SOP 05",
    title: "Etika Harga, Perlindungan Margin & Garansi Konsumen",
    badge: "Perlindungan Mitra & Pembeli",
    summary:
      "SecondBit menjaga keseimbangan antara keterjangkauan mahasiswa dan keberlanjutan margin warung mitra.",
    points: [
      "Pembatasan Fair Rescue (maksimal 2 porsi surplus per pembeli per hari) serta fitur Surplus Bundle aktif melindungi harga menu reguler mitra.",
      "Mitra wajib memberikan foto, deskripsi, dan estimasi porsi yang jujur sesuai kondisi nyata.",
      "Apabila terjadi laporan valid terkait makanan basi, toko tutup saat jam pickup, atau ketidaksesuaian porsi, mitra bersedia mengikuti mediasi admin dan skema Garansi 100% Refund.",
    ],
  },
  {
    id: "sop-6",
    code: "SOP 06",
    title: "Verifikasi Identitas Mitra (NIK, Kartu Keluarga & Tanda Tangan Digital)",
    badge: "Kepatuhan & Kepercayaan",
    summary:
      "Data identitas pemilik usaha digunakan untuk verifikasi legalitas kemitraan, keamanan pencairan dana (settlement), dan akuntabilitas layanan.",
    points: [
      "Mitra wajib menginput NIK (16 digit) yang valid serta mengunggah foto/scan Kartu Keluarga (KK) yang terbaca jelas.",
      "Mitra wajib membubuhkan tanda tangan digital sebagai bukti persetujuan sah atas pakta integritas dan SOP SecondBit.",
      "Data identitas dilindungi sesuai kebijakan privasi platform dan hanya digunakan untuk keperluan verifikasi kemitraan serta penyelesaian sengketa.",
    ],
  },
];
