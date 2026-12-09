import { useEffect, useRef, useState } from "react";
import { Eraser, PenTool, CheckCircle2 } from "lucide-react";

interface SignaturePadProps {
  onChange: (dataUrl: string | null) => void;
}

export default function SignaturePad({ onChange }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const hasStrokeRef = useRef(false);
  const [hasSigned, setHasSigned] = useState(false);

  const setupCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.max(window.devicePixelRatio || 1, 1);
    const width = Math.max(rect.width, 280);
    const height = 160;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, width, height);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = "#0F172A";
  };

  useEffect(() => {
    setupCanvas();
  }, []);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    canvas.setPointerCapture(e.pointerId);
    const pt = getPoint(e);
    isDrawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    hasStrokeRef.current = true;
  };

  const finishStroke = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const canvas = canvasRef.current;
    if (canvas && hasStrokeRef.current) {
      setHasSigned(true);
      onChange(canvas.toDataURL("image/png"));
    }
  };

  const handleClear = () => {
    hasStrokeRef.current = false;
    setHasSigned(false);
    setupCanvas();
    onChange(null);
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 6,
          gap: 8,
        }}
      >
        <label style={{ fontSize: 13, fontWeight: 500, display: "flex", alignItems: "center", gap: 6 }}>
          <PenTool size={15} style={{ color: "var(--primary)" }} />
          <span>Tanda Tangan Digital Pemilik Usaha</span>
        </label>
        <button
          type="button"
          onClick={handleClear}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            fontSize: 11.5,
            fontWeight: 600,
            color: "var(--muted)",
            backgroundColor: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-full)",
            padding: "3px 10px",
          }}
        >
          <Eraser size={12} />
          <span>Hapus / Ulangi</span>
        </button>
      </div>

      <div
        style={{
          position: "relative",
          borderRadius: "var(--radius-md)",
          border: hasSigned ? "1.5px solid var(--success)" : "1.5px dashed var(--border)",
          overflow: "hidden",
          backgroundColor: "#FFFFFF",
        }}
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          onPointerLeave={finishStroke}
          style={{
            width: "100%",
            height: 160,
            display: "block",
            touchAction: "none",
            cursor: "crosshair",
          }}
        />
        {!hasSigned && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#94A3B8",
              fontSize: 12.5,
            }}
          >
            Coret tanda tangan Anda di area ini (mouse / sentuh layar)
          </div>
        )}
      </div>

      <div
        style={{
          marginTop: 5,
          fontSize: 11.5,
          color: hasSigned ? "var(--success)" : "var(--muted)",
          display: "flex",
          alignItems: "center",
          gap: 5,
        }}
      >
        {hasSigned ? (
          <>
            <CheckCircle2 size={13} />
            <span>Tanda tangan digital terekam</span>
          </>
        ) : (
          <span>Wajib diisi sebagai bukti persetujuan kemitraan sah</span>
        )}
      </div>
    </div>
  );
}
