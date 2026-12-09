import qrcode from "@/vendor/qrcode-generator/qrcode.mjs";
import jsQR from "@/vendor/jsqr/jsQR.js";

/**
 * Menghasilkan matriks QR Code standar ISO/IEC 18004 (scannable oleh kamera HP & scanner).
 */
export function generateQrMatrix(value: string): boolean[][] {
  const payload = value.trim() || "SECONDBIT";
  const qr = qrcode(0, "M");
  qr.addData(payload);
  qr.make();
  const count = qr.getModuleCount();

  return Array.from({ length: count }, (_, row) =>
    Array.from({ length: count }, (_, col) => qr.isDark(row, col))
  );
}

/**
 * Menghasilkan Data URL PNG beresolusi tinggi dengan quiet zone (margin putih) agar mudah di-scan & diunduh.
 */
export function generateQrPngDataUrl(value: string, targetSize = 512): string {
  const matrix = generateQrMatrix(value);
  const count = matrix.length;
  const quietZone = 4; // standar minimal 4 modul margin putih
  const totalModules = count + quietZone * 2;
  const cellSize = Math.max(4, Math.floor(targetSize / totalModules));
  const canvasSize = totalModules * cellSize;

  const canvas = document.createElement("canvas");
  canvas.width = canvasSize;
  canvas.height = canvasSize;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, canvasSize, canvasSize);

  ctx.fillStyle = "#111111";
  for (let r = 0; r < count; r += 1) {
    for (let c = 0; c < count; c += 1) {
      if (matrix[r][c]) {
        ctx.fillRect((c + quietZone) * cellSize, (r + quietZone) * cellSize, cellSize, cellSize);
      }
    }
  }

  return canvas.toDataURL("image/png");
}

export function decodeQrFromImageData(
  data: Uint8ClampedArray,
  width: number,
  height: number
): string | null {
  const decoded = jsQR(data, width, height, { inversionAttempts: "attemptBoth" });
  return decoded?.data ? decoded.data.trim() : null;
}

export async function decodeQrFromFile(file: File): Promise<string | null> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Gagal memuat gambar"));
      image.src = url;
    });

    const maxDim = 1024;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height, 1));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.drawImage(img, 0, 0, width, height);
    const imageData = ctx.getImageData(0, 0, width, height);
    return decodeQrFromImageData(imageData.data, width, height);
  } finally {
    URL.revokeObjectURL(url);
  }
}
