"use client";

import { useRef, useCallback, useState, useEffect } from "react";
import { useAppStore } from "@/lib/store";
import { Eraser } from "lucide-react";

type SignatureRole = "patient" | "witness" | "surgeon";

interface PadProps {
  role: SignatureRole;
  title: string;
  showRelationship?: boolean;
}

function SignaturePad({ role, title, showRelationship = false }: PadProps) {
  const { signatures, setSignature } = useAppStore();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [name, setName] = useState(signatures[role]?.name || "");
  const [relationship, setRelationship] = useState(
    signatures[role]?.relationship || "",
  );
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(!!signatures[role]?.dataUrl);

  // Restore previous signature if present
  useEffect(() => {
    if (signatures[role]?.dataUrl && canvasRef.current) {
      const ctx = canvasRef.current.getContext("2d");
      if (ctx) {
        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, 0, 0);
        };
        img.src = signatures[role]!.dataUrl;
      }
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const getPos = (
    e: React.MouseEvent | React.TouchEvent,
  ): { x: number; y: number } => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    if ("touches" in e) {
      const touch = e.touches[0];
      return {
        x: (touch.clientX - rect.left) * scaleX,
        y: (touch.clientY - rect.top) * scaleY,
      };
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    setIsDrawing(true);
    setHasDrawn(true);
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    e.preventDefault();
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const pos = getPos(e);
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#1a1a1a";
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const endDraw = () => {
    setIsDrawing(false);
    saveSignature();
  };

  const saveSignature = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/png");
    setSignature(role, {
      dataUrl,
      name,
      relationship: showRelationship ? relationship : undefined,
      timestamp: new Date().toISOString(),
    });
  }, [role, name, relationship, showRelationship, setSignature]);

  // Save when name/relationship changes
  useEffect(() => {
    if (hasDrawn) saveSignature();
  }, [name, relationship, hasDrawn, saveSignature]);

  const handleClear = () => {
    const ctx = canvasRef.current?.getContext("2d");
    if (ctx && canvasRef.current) {
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    setHasDrawn(false);
    setSignature(role, undefined);
  };

  return (
    <div className="rounded-lg border border-gray-200 p-3">
      <div className="mb-2 flex items-center justify-between">
        <h4 className="text-sm font-semibold text-gray-800">{title}</h4>
        <button
          onClick={handleClear}
          className="flex items-center gap-1 rounded px-2 py-0.5 text-xs text-gray-500 hover:bg-gray-100"
        >
          <Eraser className="h-3 w-3" />
          Clear
        </button>
      </div>

      {/* Canvas */}
      <div className="mb-2 rounded border border-gray-300 bg-white">
        <canvas
          ref={canvasRef}
          width={500}
          height={150}
          className="w-full cursor-crosshair touch-none"
          style={{ height: "100px" }}
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={endDraw}
          onMouseLeave={endDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={endDraw}
        />
      </div>

      {/* Name & Relationship */}
      <div className="flex gap-2">
        <div className="flex-1">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            className="w-full rounded border border-gray-300 px-2 py-1 text-xs text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none"
          />
        </div>
        {showRelationship && (
          <div className="w-32">
            <input
              type="text"
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              placeholder="Relationship"
              className="w-full rounded border border-gray-300 px-2 py-1 text-xs text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none"
            />
          </div>
        )}
      </div>

      {hasDrawn && signatures[role]?.timestamp && (
        <p className="mt-1 text-[10px] text-gray-400">
          Signed: {new Date(signatures[role]!.timestamp).toLocaleString()}
        </p>
      )}
    </div>
  );
}

export default function SignatureBlock() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <SignaturePad
        role="patient"
        title="Patient / Guardian"
        showRelationship
      />
      <SignaturePad role="witness" title="Witness" showRelationship />
      <SignaturePad role="surgeon" title="Operating Surgeon" />
    </div>
  );
}
