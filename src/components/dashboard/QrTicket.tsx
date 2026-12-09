import { useMemo, useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import { generateQrMatrix, generateQrPngDataUrl } from "@/utils/qr";

interface QrTicketProps {
  code: string;
  size?: number;
  caption?: string;
  showActions?: boolean;
  fileName?: string;
}

export default function QrTicket({
  code,
  size = 176,
  caption,
  showActions = true,
  fileName,
}: QrTicketProps) {
  const [copied, setCopied] = useState(false);

  const matrix = useMemo(() => generateQrMatrix(code), [code]);
  const dimension = matrix.length;
  const quietZone = 3;
  const viewBoxSize = dimension + quietZone * 2;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownload = () => {
    const dataUrl = generateQrPngDataUrl(code, 512);
    if (!dataUrl) return;
    const a = document.createElement("a");
    a.href = dataUrl;
    const safeName = (fileName || code).replace(/[^a-zA-Z0-9_-]+/g, "-");
    a.download = `qr-${safeName}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <div
        style={{
          width: size,
          height: size,
          padding: 8,
          borderRadius: "var(--radius-md)",
          backgroundColor: "#FFFFFF",
          border: "1px solid var(--border)",
          boxShadow: "var(--shadow-sm)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        aria-label={`QR Code ${code}`}
        role="img"
      >
        <svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
          shapeRendering="crispEdges"
          aria-hidden
        >
          <rect x={0} y={0} width={viewBoxSize} height={viewBoxSize} fill="#FFFFFF" />
          {matrix.map((row, rowIndex) =>
            row.map((filled, colIndex) =>
              filled ? (
                <rect
                  key={`${rowIndex}-${colIndex}`}
                  x={colIndex + quietZone}
                  y={rowIndex + quietZone}
                  width={1}
                  height={1}
                  fill="#111111"
                />
              ) : null
            )
          )}
        </svg>
      </div>

      <div style={{ textAlign: "center", maxWidth: Math.max(size + 40, 220) }}>
        <div
          style={{
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            fontSize: 13.5,
            fontWeight: 800,
            letterSpacing: "0.8px",
            color: "var(--foreground)",
            wordBreak: "break-all",
          }}
        >
          {code}
        </div>
        {caption && (
          <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>{caption}</div>
        )}
      </div>

      {showActions && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
          <button
            type="button"
            onClick={handleCopy}
            className="btn btn-sm"
            style={{
              fontSize: 11,
              padding: "5px 10px",
              backgroundColor: "var(--surface)",
              color: copied ? "var(--success)" : "var(--foreground-secondary)",
              border: "1px solid var(--border)",
              gap: 4,
            }}
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            <span>{copied ? "Disalin" : "Salin"}</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="btn btn-sm"
            style={{
              fontSize: 11,
              padding: "5px 10px",
              backgroundColor: "var(--primary-light)",
              color: "var(--primary)",
              border: "1px solid rgba(238, 77, 45, 0.25)",
              gap: 4,
            }}
          >
            <Download size={12} />
            <span>Unduh PNG</span>
          </button>
        </div>
      )}
    </div>
  );
}
