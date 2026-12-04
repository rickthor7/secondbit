import Swal from "sweetalert2";
import { supabase } from "@/lib/supabase";
import { createUMKMReport, type UMKMReportRecord } from "@/services/database";

export type UMKMReportData = UMKMReportRecord;

interface OpenReportModalOptions {
  umkmName: string;
  umkmId?: string;
  orderNumber?: string;
  onSuccess?: (newReport: UMKMReportData) => void;
}

export async function showReportUMKMModal({
  umkmName,
  umkmId,
  orderNumber,
  onSuccess,
}: OpenReportModalOptions) {
  const result = await Swal.fire({
    title: `<span style="font-size:18px; font-weight:800; color:#EF4444;">🚩 Laporkan UMKM / Masalah Pelayanan</span>`,
    html: `
      <div style="text-align: left; font-size: 13px; color: #475569; line-height: 1.5; margin-bottom: 12px;">
        SecondBit berkomitmen menjaga standar kualitas makanan & kenyamanan berbelanja. Setiap laporan akan dimediasi oleh tim Super Admin dalam <strong style="color:#EF4444;">< 15 menit</strong>.
      </div>

      <div style="text-align: left; margin-bottom: 10px;">
        <label style="display:block; font-size:12px; font-weight:700; margin-bottom:4px; color:#1E293B;">
          Nama Toko Terlapor:
        </label>
        <input id="report-umkm" class="swal2-input" value="${umkmName}" readonly style="margin:0; width:100%; background:#F1F5F9; font-weight:700;" />
      </div>

      <div style="text-align: left; margin-bottom: 10px;">
        <label style="display:block; font-size:12px; font-weight:700; margin-bottom:4px; color:#1E293B;">
          ID Pesanan Terkait (Opsional / Jika Ada):
        </label>
        <input id="report-order" class="swal2-input" value="${orderNumber || ""}" placeholder="Cth: SB-20260922-001" style="margin:0; width:100%;" />
      </div>

      <div style="text-align: left; margin-bottom: 10px;">
        <label style="display:block; font-size:12px; font-weight:700; margin-bottom:4px; color:#1E293B;">
          Kategori Pelanggaran / Masalah:
        </label>
        <select id="report-category" class="swal2-select" style="margin:0; width:100%; font-size:13px; display:block;">
          <option value="Kualitas Makanan (Asam / Basi / Berbau)">🍲 Kualitas Makanan (Asam / Basi / Bau / SOP 3T)</option>
          <option value="Porsi / Menu Tidak Sesuai">⚖️ Porsi / Isi Tidak Sesuai Foto & Deskripsi</option>
          <option value="Toko Tutup Saat Jam Pickup">⏱️ Toko Tutup / Penjual Tidak Ada saat Jam Pickup</option>
          <option value="Penolakan Tiket QR / Biaya Tambahan Ilegal">❌ Penolakan Tiket QR / Minta Biaya Tambahan</option>
          <option value="Pelanggaran SOP Kebersihan">🧹 Pelanggaran SOP Higienitas & Pengemasan</option>
          <option value="Pelayanan Kasar / Perilaku Buruk">💬 Pelayanan Kasar / Perilaku Tidak Pantas</option>
          <option value="Lainnya">⚠️ Masalah Lainnya</option>
        </select>
      </div>

      <div style="text-align: left; margin-bottom: 10px;">
        <label style="display:block; font-size:12px; font-weight:700; margin-bottom:4px; color:#1E293B;">
          Kronologi Detail Kejadian:
        </label>
        <textarea id="report-desc" class="swal2-textarea" placeholder="Jelaskan secara rinci apa yang terjadi (misal: jam berapa tiba di warung, kondisi makanan, tanggapan penjual)..." style="margin:0; width:100%; height:80px; font-size:12.5px;"></textarea>
      </div>

      <div style="text-align: left; margin-bottom: 12px; background:#F8FAFC; border:1px dashed #CBD5E1; padding:10px; border-radius:8px;">
        <label style="display:flex; align-items:center; gap:8px; font-size:12.5px; font-weight:600; cursor:pointer;">
          <input type="checkbox" id="report-photo" checked style="width:16px; height:16px; accent-color:#EF4444;" />
          <span>Sertakan Lampiran Bukti Dokumentasi</span>
        </label>
      </div>

      <div style="text-align: left; background:rgba(238, 77, 45, 0.08); border:1px solid rgba(238, 77, 45, 0.2); padding:10px; border-radius:8px;">
        <label style="display:flex; align-items:center; gap:8px; font-size:12.5px; font-weight:700; color:#EE4D2D; cursor:pointer;">
          <input type="checkbox" id="report-refund" checked style="width:16px; height:16px; accent-color:#EE4D2D;" />
          <span>Ajukan Pengembalian Dana 100% (Garansi Uang Kembali)</span>
        </label>
      </div>
    `,
    focusConfirm: false,
    showCancelButton: true,
    confirmButtonText: "Kirim Laporan Resmi",
    cancelButtonText: "Batal",
    confirmButtonColor: "#EF4444",
    cancelButtonColor: "#64748B",
    reverseButtons: true,
    preConfirm: () => {
      const category = (document.getElementById("report-category") as HTMLSelectElement)?.value;
      const order = (document.getElementById("report-order") as HTMLInputElement)?.value.trim();
      const desc = (document.getElementById("report-desc") as HTMLTextAreaElement)?.value.trim();
      const photo = (document.getElementById("report-photo") as HTMLInputElement)?.checked;
      const refund = (document.getElementById("report-refund") as HTMLInputElement)?.checked;

      if (!desc || desc.length < 10) {
        Swal.showValidationMessage("Harap tuliskan kronologi kejadian minimal 10 karakter!");
        return false;
      }

      return { category, order, desc, photo, refund };
    },
  });

  if (!result.isConfirmed || !result.value) return;

  const data = result.value as {
    category: string;
    order: string;
    desc: string;
    photo: boolean;
    refund: boolean;
  };

  let reporterId: string | undefined;
  let reporterName = "Pengguna SecondBit";
  if (supabase) {
    const { data: userRes } = await supabase.auth.getUser();
    if (userRes.user) {
      reporterId = userRes.user.id;
      reporterName =
        String(userRes.user.user_metadata?.name || userRes.user.email || "Pengguna SecondBit");
    }
  }

  const saved = await createUMKMReport({
    reporterId,
    reporterName,
    umkmId,
    umkmName,
    orderNumber: data.order || undefined,
    category: data.category,
    description: data.desc,
    photoProofUrl: data.photo ? "/images/foods/nasi_pecel.jpg" : undefined,
  });

  if (!saved.ok || !saved.report) {
    await Swal.fire({
      icon: "error",
      title: "Gagal Mengirim Laporan",
      text: saved.error || "Pastikan kamu sudah masuk ke akun SecondBit sebelum mengirim laporan.",
      confirmButtonColor: "#EE4D2D",
    });
    return;
  }

  if (onSuccess) {
    onSuccess(saved.report);
  }

  await Swal.fire({
    icon: "success",
    title: "Laporan Berhasil Terkirim!",
    html: `
      <div style="font-size: 13.5px; text-align: left; line-height: 1.6; color: #475569;">
        <p>Terima kasih atas laporan Anda. Laporan telah masuk ke <strong>Pusat Resolusi Super Admin SecondBit</strong>.</p>
        <div style="background: #F8FAFC; border: 1px solid #E2E8F0; padding: 12px; border-radius: 8px; margin: 10px 0;">
          <div><strong>Nomor Tiket:</strong> <span style="color:#EF4444; font-weight:800;">${saved.report.id}</span></div>
          <div><strong>Toko Terlapor:</strong> ${umkmName}</div>
          <div><strong>Kategori:</strong> ${data.category}</div>
          <div><strong>Status Refund:</strong> ${data.refund ? '<span style="color:#16a34a; font-weight:700;">Dalam Peninjauan Mediasi 100%</span>' : 'Hanya Laporan Evaluasi Toko'}</div>
        </div>
        <p style="font-size: 12px; color: #64748B;">
          ⏱️ Tim Admin SecondBit menjamin mediasi dan evaluasi dalam <strong>< 15 menit</strong>. Pembaruan status akan dikirimkan ke notifikasi akun Anda.
        </p>
      </div>
    `,
    confirmButtonText: "Selesai",
    confirmButtonColor: "#EE4D2D",
  });
}
