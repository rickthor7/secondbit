import { useEffect, useState } from "react";
import { Download, Info, Search, Plus, Filter, MoreHorizontal, Eye, Edit3, Trash2, CheckCircle2, RotateCcw } from "lucide-react";
import Swal from "sweetalert2";
import PageHeader from "@/components/dashboard/PageHeader";
import StatCard from "@/components/dashboard/StatCard";
import Panel from "@/components/dashboard/Panel";
import DataTable, { type DataColumn } from "@/components/dashboard/DataTable";
import StatusPill from "@/components/dashboard/StatusPill";
import { adminModules, type AdminModuleKey, type ModuleRow, type ModuleStat } from "@/data/adminModules";
import { formatPrice } from "@/utils/format";
import {
  fetchAdminUsers,
  fetchAllOrdersForAdmin,
  fetchAllSettlementsForAdmin,
  fetchProducts,
  fetchReviews,
  fetchUMKMList,
  updateUserRoleAndStatus,
} from "@/services/database";
import type { UserRole } from "@/types";

interface AdminModulePageProps {
  moduleKey: AdminModuleKey;
}

const ROLE_DISPLAY: Record<string, string> = {
  buyer: "Pembeli",
  seller: "UMKM",
  admin: "Admin",
};

function fmtDate(val: string): string {
  return new Date(val).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function AdminModulePage({ moduleKey }: AdminModulePageProps) {
  const config = adminModules[moduleKey];
  const [rows, setRows] = useState<ModuleRow[]>(config.rows);
  const [stats, setStats] = useState<ModuleStat[]>(config.stats);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    let active = true;
    setRows(adminModules[moduleKey].rows);
    setStats(adminModules[moduleKey].stats);
    setSearchQuery("");
    setStatusFilter("all");

    async function loadModuleRows() {
      if (moduleKey === "users") {
        const users = await fetchAdminUsers();
        if (!active) return;
        setStats((prev) => [
          { ...prev[0], value: String(users.length) },
          { ...prev[1], value: String(users.filter((u) => u.role === "buyer" && u.status === "Aktif").length) },
          { ...prev[2], value: String(users.filter((u) => u.role === "seller").length) },
          { ...prev[3], value: String(users.filter((u) => u.status === "Ditangguhkan").length) },
        ]);
        setRows(
          users.map((user) => ({
            id: user.id,
            cells: [
              { text: user.name, sub: user.email, strong: true },
              { text: ROLE_DISPLAY[user.role] ?? user.role },
              { text: user.status, tone: user.status === "Aktif" ? "success" : "danger" },
              { text: fmtDate(user.joinedAt) },
              { text: String(user.orders) },
            ],
          }))
        );
      } else if (moduleKey === "umkm") {
        const umkms = await fetchUMKMList();
        if (!active) return;
        setStats((prev) => [
          { ...prev[0], value: String(umkms.length) },
          { ...prev[1], value: String(umkms.filter((u) => u.isOpen).length) },
          { ...prev[2], value: String(umkms.filter((u) => u.isMVP).length) },
          { ...prev[3], value: String(umkms.reduce((s, u) => s + u.totalProducts, 0)) },
        ]);
        setRows(
          umkms.map((u) => ({
            id: u.id,
            cells: [
              { text: u.name, sub: u.address, strong: true },
              { text: u.category },
              { text: `${u.rating} (${u.ratingCount})` },
              { text: String(u.totalProducts) },
              { text: u.isOpen ? "Buka" : "Tutup", tone: u.isOpen ? "success" : "neutral" },
            ],
          }))
        );
      } else if (moduleKey === "products") {
        const prods = await fetchProducts();
        if (!active) return;
        setStats((prev) => [
          { ...prev[0], value: String(prods.length) },
          { ...prev[1], value: `${prods.reduce((s, p) => s + p.stock, 0)} porsi` },
          { ...prev[2], value: String(prods.filter((p) => p.type === "flash-deal").length) },
          { ...prev[3], value: String(prods.filter((p) => p.type === "surplus").length) },
        ]);
        setRows(
          prods.map((p) => ({
            id: p.id,
            cells: [
              { text: p.name, sub: p.category, strong: true },
              { text: p.umkmName },
              { text: formatPrice(p.price) },
              { text: String(p.stock), tone: p.stock <= 5 ? "warning" : undefined },
              {
                text: p.type === "surplus" ? "Surplus" : p.type === "flash-deal" ? "Flash Deal" : "Reguler",
                tone: p.type === "surplus" ? "success" : p.type === "flash-deal" ? "warning" : "neutral",
              },
            ],
          }))
        );
      } else if (moduleKey === "transactions") {
        const orders = await fetchAllOrdersForAdmin();
        if (!active) return;
        setStats((prev) => [
          { ...prev[0], value: String(orders.length) },
          { ...prev[1], value: formatPrice(orders.reduce((s, o) => s + o.totalPrice, 0)) },
          { ...prev[2], value: String(orders.filter((o) => o.status === "completed").length) },
          { ...prev[3], value: String(orders.filter((o) => o.status === "ready_for_pickup").length) },
        ]);
        setRows(
          orders.map((o) => ({
            id: o.id,
            cells: [
              { text: o.orderNumber, sub: fmtDate(o.createdAt), strong: true },
              { text: o.umkmName },
              { text: formatPrice(o.totalPrice) },
              { text: o.paymentMethod },
              {
                text: o.status === "completed" ? "Selesai" : o.status === "ready_for_pickup" ? "Siap Pickup" : o.status,
                tone: o.status === "completed" || o.status === "ready_for_pickup" ? "success" : o.status === "cancelled" ? "danger" : "info",
              },
            ],
          }))
        );
      } else if (moduleKey === "settlements") {
        const settlements = await fetchAllSettlementsForAdmin();
        if (!active) return;
        const disbursedList = settlements.filter((s) => s.status === "Dicairkan");
        const disbursedSum = disbursedList.reduce((s, x) => s + x.amount, 0);
        setStats((prev) => [
          { ...prev[0], value: String(settlements.length) },
          { ...prev[1], value: formatPrice(disbursedSum) },
          { ...prev[2], value: String(settlements.filter((s) => s.status !== "Dicairkan").length) },
          { ...prev[3], value: formatPrice(Math.round(disbursedSum / Math.max(disbursedList.length, 1))) },
        ]);
        setRows(
          settlements.map((s) => ({
            id: s.id,
            cells: [
              { text: s.id, strong: true },
              { text: fmtDate(s.date) },
              { text: s.method },
              { text: formatPrice(s.amount) },
              {
                text: s.status,
                tone: s.status === "Dicairkan" ? "success" : s.status === "Diproses" ? "info" : "warning",
              },
            ],
          }))
        );
      } else if (moduleKey === "reviews") {
        const [revs, prods] = await Promise.all([fetchReviews(), fetchProducts()]);
        if (!active) return;
        const avg = revs.length ? revs.reduce((s, r) => s + r.rating, 0) / revs.length : 0;
        const five = revs.filter((r) => r.rating === 5).length;
        setStats((prev) => [
          { ...prev[0], value: String(revs.length) },
          { ...prev[1], value: avg.toFixed(1) },
          { ...prev[2], value: String(five) },
          { ...prev[3], value: String(revs.length - five) },
        ]);
        setRows(
          revs.map((rev) => {
            const prod = prods.find((p) => p.id === rev.productId);
            return {
              id: rev.id,
              cells: [
                { text: rev.userName, strong: true },
                { text: prod?.name ?? "—", sub: prod?.umkmName },
                { text: `${"★".repeat(rev.rating)}${"☆".repeat(5 - rev.rating)}` },
                { text: rev.comment.length > 64 ? `${rev.comment.slice(0, 61)}...` : rev.comment },
                { text: fmtDate(rev.createdAt) },
              ],
            };
          })
        );
      }
    }

    void loadModuleRows();
    return () => {
      active = false;
    };
  }, [moduleKey]);

  // Filter rows by search and status
  const filteredRows = rows.filter((row) => {
    // Search match in any cell text
    const matchesSearch = searchQuery
      ? row.cells.some(
          (c) =>
            c.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (c.sub && c.sub.toLowerCase().includes(searchQuery.toLowerCase()))
        )
      : true;

    // Status filter match (usually cell 2 or cell with tone)
    const statusCell = row.cells.find((c) => c.tone !== undefined);
    const matchesStatus =
      statusFilter === "all"
        ? true
        : statusCell
        ? statusCell.text.toLowerCase().includes(statusFilter.toLowerCase())
        : true;

    return matchesSearch && matchesStatus;
  });

  // Action column definition
  const columns: DataColumn<ModuleRow>[] = [
    ...config.columns.map((column, index) => ({
      key: `col-${index}`,
      header: column.header,
      align: column.align,
      render: (row: ModuleRow) => {
        const cell = row.cells[index] ?? { text: "—" };

        if (cell.tone) {
          return <StatusPill label={cell.text} tone={cell.tone} />;
        }

        return (
          <div>
            <div
              style={{
                fontSize: 13,
                fontWeight: cell.strong ? 600 : 400,
                color: cell.strong ? "var(--foreground)" : "var(--foreground-secondary)",
              }}
            >
              {cell.text}
            </div>
            {cell.sub && (
              <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 1 }}>{cell.sub}</div>
            )}
          </div>
        );
      },
    })),
    {
      key: "actions",
      header: "Aksi",
      align: "center",
      render: (row: ModuleRow) => (
        <div style={{ display: "flex", gap: 6, justifyContent: "center" }}>
          <button
            type="button"
            onClick={() => handleRowAction(row)}
            className="btn btn-sm btn-ghost"
            style={{ padding: "4px 8px", fontSize: 12, borderRadius: "var(--radius-md)" }}
            title="Kelola data ini"
          >
            <MoreHorizontal size={15} />
          </button>
        </div>
      ),
    },
  ];

  // Handle row actions popup
  const handleRowAction = (row: ModuleRow) => {
    const title = row.cells[0]?.text || "Detail Baris";
    const sub = row.cells[0]?.sub || "";

    if (moduleKey === "users") {
      const currentRoleLabel = row.cells[1]?.text || "Pembeli";
      const currentRole: UserRole =
        currentRoleLabel === "Admin" ? "admin" : currentRoleLabel === "UMKM" ? "seller" : "buyer";
      const currentStatus = row.cells[2]?.text === "Ditangguhkan" ? "Ditangguhkan" : "Aktif";

      Swal.fire({
        title: `Kelola Akun: ${title}`,
        html: `
          <div style="text-align: left; font-size: 13.5px; display: flex; flex-direction: column; gap: 10px;">
            <p style="color: var(--muted); margin: 0;">${sub}</p>
            <label><strong>Role Pengguna:</strong></label>
            <select id="swal-user-role" class="swal2-input" style="margin: 0; width: 100%; height: 40px;">
              <option value="buyer" ${currentRole === "buyer" ? "selected" : ""}>Pembeli (Buyer)</option>
              <option value="seller" ${currentRole === "seller" ? "selected" : ""}>Mitra UMKM (Seller)</option>
              <option value="admin" ${currentRole === "admin" ? "selected" : ""}>Administrator (Admin)</option>
            </select>
            <label><strong>Status Akun:</strong></label>
            <select id="swal-user-status" class="swal2-input" style="margin: 0; width: 100%; height: 40px;">
              <option value="Aktif" ${currentStatus === "Aktif" ? "selected" : ""}>Aktif</option>
              <option value="Ditangguhkan" ${currentStatus === "Ditangguhkan" ? "selected" : ""}>Ditangguhkan</option>
            </select>
          </div>
        `,
        showCancelButton: true,
        confirmButtonText: "Simpan Role & Status",
        cancelButtonText: "Batal",
        confirmButtonColor: "var(--primary)",
        preConfirm: () => {
          const roleEl = document.getElementById("swal-user-role") as HTMLSelectElement | null;
          const statusEl = document.getElementById("swal-user-status") as HTMLSelectElement | null;
          return {
            role: (roleEl?.value as UserRole) || currentRole,
            status: (statusEl?.value as "Aktif" | "Ditangguhkan") || currentStatus,
          };
        },
      }).then(async (res) => {
        if (!res.isConfirmed || !res.value) return;
        const { role: nextRole, status: nextStatus } = res.value;
        const updateRes = await updateUserRoleAndStatus(row.id, { role: nextRole, status: nextStatus });

        if (!updateRes.ok) {
          Swal.fire({
            icon: "error",
            title: "Gagal Memperbarui",
            text: updateRes.error || "Terjadi kesalahan saat menyimpan ke Supabase.",
            confirmButtonColor: "var(--primary)",
          });
          return;
        }

        setRows((prev) =>
          prev.map((r) => {
            if (r.id !== row.id) return r;
            const updatedCells = [...r.cells];
            updatedCells[1] = { text: ROLE_DISPLAY[nextRole] ?? nextRole };
            updatedCells[2] = {
              text: nextStatus,
              tone: nextStatus === "Aktif" ? "success" : "danger",
            };
            return { ...r, cells: updatedCells };
          })
        );

        Swal.fire({
          icon: "success",
          title: "Role & Status Diperbarui!",
          text: `${title} kini memiliki role ${ROLE_DISPLAY[nextRole]} (${nextStatus}).`,
          timer: 1800,
          confirmButtonColor: "var(--primary)",
        });
      });
      return;
    }

    Swal.fire({
      title: `${title}`,
      html: `
        <div style="text-align: left; font-size: 13.5px; line-height: 1.8;">
          <p style="color: var(--muted);">${sub}</p>
          <hr style="margin: 8px 0; border: none; border-top: 1px solid var(--border);" />
          ${row.cells
            .map((c, i) => `<p><strong>${config.columns[i]?.header || "Item"}:</strong> ${c.text}</p>`)
            .join("")}
        </div>
      `,
      showCancelButton: true,
      showDenyButton: true,
      confirmButtonText: "Ubah Status",
      denyButtonText: "Hapus",
      cancelButtonText: "Tutup",
      confirmButtonColor: "var(--primary)",
      denyButtonColor: "var(--destructive)",
    }).then((res) => {
      if (res.isConfirmed) {
        // Toggle status of row
        setRows((prev) =>
          prev.map((r) => {
            if (r.id === row.id) {
              const updatedCells = [...r.cells];
              const toneIndex = updatedCells.findIndex((c) => c.tone !== undefined);
              if (toneIndex !== -1) {
                const current = updatedCells[toneIndex].text;
                const newText = current === "Aktif" ? "Ditangguhkan" : current === "Buka" ? "Tutup" : "Aktif";
                updatedCells[toneIndex] = {
                  ...updatedCells[toneIndex],
                  text: newText,
                  tone: newText === "Aktif" ? "success" : "danger",
                };
              }
              return { ...r, cells: updatedCells };
            }
            return r;
          })
        );

        Swal.fire({
          icon: "success",
          title: "Status Berhasil Diperbarui!",
          timer: 1800,
          confirmButtonColor: "var(--primary)",
        });
      } else if (res.isDenied) {
        // Delete row
        setRows((prev) => prev.filter((r) => r.id !== row.id));
        Swal.fire({
          icon: "info",
          title: "Data Dihapus",
          text: `Item "${title}" telah dihapus dari database dummy.`,
          timer: 1800,
          confirmButtonColor: "var(--primary)",
        });
      }
    });
  };

  // Add new item
  const handleAddNew = () => {
    Swal.fire({
      title: `Tambah ${config.title} Baru`,
      html: `
        <div style="text-align: left; font-size: 13px; display: flex; flex-direction: column; gap: 10px;">
          <label><strong>Nama / Judul:</strong></label>
          <input id="swal-input1" class="swal2-input" placeholder="Masukkan nama..." style="margin: 0; width: 100%;" />
          <label><strong>Keterangan / Kategori:</strong></label>
          <input id="swal-input2" class="swal2-input" placeholder="Masukkan detail..." style="margin: 0; width: 100%;" />
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: "Simpan Data",
      cancelButtonText: "Batal",
      confirmButtonColor: "var(--primary)",
      preConfirm: () => {
        const in1 = (document.getElementById("swal-input1") as HTMLInputElement)?.value;
        const in2 = (document.getElementById("swal-input2") as HTMLInputElement)?.value;
        if (!in1) {
          Swal.showValidationMessage("Nama wajib diisi!");
          return false;
        }
        return { name: in1, detail: in2 };
      },
    }).then((res) => {
      if (res.isConfirmed && res.value) {
        const newRow: ModuleRow = {
          id: `new-${Date.now()}`,
          cells: [
            { text: res.value.name, sub: res.value.detail || "Baru ditambahkan", strong: true },
            { text: "Reguler" },
            { text: "Aktif", tone: "success" },
            { text: "Hari ini" },
            { text: "0" },
          ],
        };
        setRows([newRow, ...rows]);
        Swal.fire({
          icon: "success",
          title: "Data Berhasil Ditambahkan!",
          timer: 1800,
          confirmButtonColor: "var(--primary)",
        });
      }
    });
  };

  // Export CSV generator
  const handleExport = () => {
    const headers = config.columns.map((c) => `"${c.header}"`).join(",");
    const csvContent = filteredRows
      .map((r) => r.cells.map((c) => `"${c.text.replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([`${headers}\n${csvContent}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${moduleKey}_secondbit_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    Swal.fire({
      icon: "success",
      title: "File CSV Berhasil Diunduh!",
      text: `${filteredRows.length} baris data diekspor ke file CSV.`,
      timer: 2000,
      confirmButtonColor: "var(--primary)",
    });
  };

  return (
    <main style={{ minHeight: "80vh", backgroundColor: "var(--surface)", paddingBottom: 50 }}>
      <div className="container" style={{ paddingTop: 24 }}>
        <PageHeader
          kicker={config.kicker}
          title={config.title}
          description={config.description}
          actions={
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleExport}
                style={{ borderRadius: "var(--radius-full)", gap: 6, fontSize: 13 }}
              >
                <Download size={14} /> Ekspor CSV
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleAddNew}
                style={{ borderRadius: "var(--radius-full)", gap: 6, fontSize: 13 }}
              >
                <Plus size={15} /> Tambah Data
              </button>
            </div>
          }
        />

        {/* Stats */}
        <div className="admin-stats-4-grid">
          {stats.map((stat) => (
            <StatCard
              key={stat.label}
              label={stat.label}
              value={stat.value}
              hint={stat.hint}
              icon={stat.icon}
              tone={stat.tone}
            />
          ))}
        </div>

        {/* Search & Filter Bar */}
        <div
          style={{
            backgroundColor: "var(--background)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-xl)",
            padding: "14px 18px",
            marginBottom: 16,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
            boxShadow: "var(--shadow-sm)",
          }}
        >
          {/* Search Box */}
          <div style={{ position: "relative", flex: 1, minWidth: 220, maxWidth: 400 }}>
            <Search
              size={16}
              style={{
                position: "absolute",
                left: 12,
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--muted)",
                pointerEvents: "none",
              }}
            />
            <input
              type="text"
              className="input"
              placeholder={`Cari di ${config.title}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                paddingLeft: 36,
                paddingRight: 12,
                borderRadius: "var(--radius-full)",
                fontSize: 12.5,
              }}
            />
          </div>

          {/* Status Filters */}
          <div className="scroll-x" style={{ gap: 6 }}>
            {["all", "aktif", "buka", "selesai", "ditangguhkan"].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className="btn btn-sm"
                style={{
                  borderRadius: "var(--radius-full)",
                  backgroundColor: statusFilter === status ? "var(--primary)" : "var(--surface)",
                  color: statusFilter === status ? "#fff" : "var(--foreground)",
                  border: "1px solid var(--border)",
                  fontSize: 11.5,
                  padding: "4px 12px",
                  textTransform: "capitalize",
                }}
              >
                {status === "all" ? "Semua Status" : status}
              </button>
            ))}

            {(searchQuery || statusFilter !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("all");
                }}
                className="btn btn-sm btn-ghost"
                style={{ fontSize: 11.5, gap: 4, color: "var(--destructive)" }}
              >
                <RotateCcw size={12} />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Panel with DataTable */}
        <Panel
          title={config.title}
          description={`Menampilkan ${filteredRows.length} dari total ${rows.length} entri data.`}
        >
          <DataTable
            columns={columns}
            rows={filteredRows}
            minWidth={720}
            emptyText="Tidak ada data yang cocok dengan pencarian atau filter Anda."
          />

          <div
            style={{
              display: "flex",
              gap: 8,
              marginTop: 16,
              paddingTop: 14,
              borderTop: "1px solid var(--border-light)",
              fontSize: 11.5,
              color: "var(--muted)",
              lineHeight: 1.6,
            }}
          >
            <Info size={15} style={{ flexShrink: 0, marginTop: 1, color: "var(--primary)" }} />
            <span>
              Tabel ini interaktif: gunakan fitur pencarian, filter status, tombol aksi baris untuk
              mengubah status/menghapus, tombol tambah data, serta ekspor ke file CSV langsung.
            </span>
          </div>
        </Panel>
      </div>
    </main>
  );
}
