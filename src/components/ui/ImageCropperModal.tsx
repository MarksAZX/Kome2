import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, MagnifyingGlassMinus, MagnifyingGlassPlus, ArrowClockwise, Check, Camera } from '@phosphor-icons/react';

interface ImageCropperModalProps {
  imageSrc: string;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (croppedDataUrl: string) => void;
}

interface Point {
  x: number;
  y: number;
}

export function ImageCropperModal({ imageSrc, isOpen, onClose, onConfirm }: ImageCropperModalProps) {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [offset, setOffset] = useState<Point>({ x: 0, y: 0 });
  const [isProcessing, setIsProcessing] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const pointers = useRef<Map<number, Point>>(new Map());
  const touchStart = useRef<{ p1: Point; p2?: Point; offset: Point; zoom: number } | null>(null);

  // Reset transforms on open
  useEffect(() => {
    if (isOpen) {
      setZoom(1);
      setRotation(0);
      setOffset({ x: 0, y: 0 });
      setIsProcessing(false);
    }
  }, [isOpen]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const pArray = Array.from(pointers.current.values());
    if (pArray.length === 1) {
      touchStart.current = {
        p1: pArray[0],
        offset: { ...offset },
        zoom: zoom,
      };
    } else if (pArray.length === 2) {
      touchStart.current = {
        p1: pArray[0],
        p2: pArray[1],
        offset: { ...offset },
        zoom: zoom,
      };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (!touchStart.current) return;

    const pArray = Array.from(pointers.current.values());
    if (pArray.length === 1 && touchStart.current.p1) {
      // Free dragging
      const dx = e.clientX - touchStart.current.p1.x;
      const dy = e.clientY - touchStart.current.p1.y;
      
      // Calculate movement based on rotation
      const rad = (rotation * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);

      // Translate dragging input relative to visual container space
      setOffset({
        x: touchStart.current.offset.x + dx,
        y: touchStart.current.offset.y + dy,
      });
    } else if (pArray.length === 2 && touchStart.current.p1 && touchStart.current.p2) {
      // Pinch to Zoom
      const p1 = pArray[0];
      const p2 = pArray[1];
      const currentDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const startDist = Math.hypot(
        touchStart.current.p2.x - touchStart.current.p1.x,
        touchStart.current.p2.y - touchStart.current.p1.y
      );
      if (startDist > 0) {
        const factor = currentDist / startDist;
        const newZoom = Math.max(1, Math.min(4, touchStart.current.zoom * factor));
        setZoom(newZoom);
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0) {
      touchStart.current = null;
    } else {
      // Re-center drag anchor to remaining pointer
      const pArray = Array.from(pointers.current.values());
      touchStart.current = {
        p1: pArray[0],
        offset: { ...offset },
        zoom: zoom,
      };
    }
  };

  const rotate90 = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  const handleConfirm = () => {
    setIsProcessing(true);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageSrc;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const size = 320; // 320x320 is ideal size for sharp, high-quality but compressed base64 profile picture
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setIsProcessing(false);
        return;
      }

      // Draw background
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, size, size);

      ctx.save();
      // Move context origin to the center of canvas
      ctx.translate(size / 2, size / 2);

      // Rotate around the center
      ctx.rotate((rotation * Math.PI) / 180);

      // Apply zoom scaling
      ctx.scale(zoom, zoom);

      // Apply panning offset. Since visual viewport is 260px, we scale translation to 320px
      const scaleFactor = size / 260;
      ctx.translate((offset.x * scaleFactor) / zoom, (offset.y * scaleFactor) / zoom);

      // Calculate initial cover scale
      const imgWidth = img.naturalWidth;
      const imgHeight = img.naturalHeight;
      const imgRatio = imgWidth / imgHeight;

      let drawW = size;
      let drawH = size;

      if (imgRatio > 1) {
        // Landscape
        drawH = size;
        drawW = size * imgRatio;
      } else {
        // Portrait
        drawW = size;
        drawH = size / imgRatio;
      }

      // Draw centered image
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();

      // Compress output to high quality JPEG
      const croppedUrl = canvas.toDataURL('image/jpeg', 0.85);
      onConfirm(croppedUrl);
      setIsProcessing(false);
    };

    img.onerror = () => {
      setIsProcessing(false);
      alert('Erro ao carregar imagem para corte.');
    };
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          {/* Backdrop wrapper animation */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="w-full max-w-md bg-[#121410] rounded-3xl overflow-hidden border border-m3-outline/10 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-m3-outline/10 bg-[#1a1d17]">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-m3-primary/10 text-m3-primary">
                  <Camera size={18} weight="bold" />
                </div>
                <h3 className="font-bold text-m3-on-surface text-base">Ajustar Foto</h3>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-m3-surface-container-high text-m3-on-surface-variant hover:text-m3-on-surface rounded-full transition-colors"
              >
                <X size={20} weight="bold" />
              </button>
            </div>

            {/* Editing Canvas Space */}
            <div className="p-6 flex flex-col items-center justify-center bg-black/40 relative overflow-hidden h-[340px] select-none">
              <div
                ref={containerRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="w-[260px] h-[260px] rounded-full relative overflow-hidden border-2 border-m3-primary/80 shadow-2xl flex items-center justify-center touch-none bg-neutral-900 cursor-grab active:cursor-grabbing"
              >
                {/* Visual Circle Mask & outer overlay */}
                <div className="pointer-events-none absolute inset-0 rounded-full border-2 border-white/35 shadow-[0_0_0_9999px_rgba(18,20,16,0.78)] z-10" />

                {/* The dynamic image */}
                <img
                  src={imageSrc}
                  alt="Ajustar"
                  style={{
                    transform: `translate(${offset.x}px, ${offset.y}px) rotate(${rotation}deg) scale(${zoom})`,
                    transformOrigin: 'center center',
                  }}
                  className="w-full h-full object-cover pointer-events-none transition-transform duration-75 ease-out"
                />
              </div>
              
              {/* Overlay guides */}
              <div className="absolute bottom-2 text-center pointer-events-none">
                <span className="text-[10px] font-bold text-m3-on-surface-variant/70 uppercase tracking-widest bg-black/40 px-3 py-1 rounded-full backdrop-blur-sm">
                  Arraste para mover • Use pinça para zoom
                </span>
              </div>
            </div>

            {/* Controls panel */}
            <div className="p-5 bg-[#1a1d17] border-t border-m3-outline/10 space-y-4">
              {/* Zoom slider */}
              <div className="flex items-center gap-3">
                <MagnifyingGlassMinus size={18} className="text-m3-on-surface-variant" />
                <input
                  type="range"
                  min="1"
                  max="4"
                  step="0.01"
                  value={zoom}
                  onChange={(e) => setZoom(parseFloat(e.target.value))}
                  className="flex-1 accent-m3-primary h-1 bg-m3-surface-container-highest rounded-full appearance-none cursor-pointer"
                />
                <MagnifyingGlassPlus size={18} className="text-m3-primary" />
              </div>

              {/* Rotation Slider & quick rotate */}
              <div className="flex items-center justify-between gap-4 pt-1">
                <div className="flex items-center gap-2 flex-1">
                  <span className="text-[10px] font-bold text-m3-on-surface-variant uppercase tracking-wider">Rotação</span>
                  <input
                    type="range"
                    min="0"
                    max="360"
                    step="1"
                    value={rotation}
                    onChange={(e) => setRotation(parseInt(e.target.value))}
                    className="flex-1 accent-m3-primary h-1 bg-m3-surface-container-highest rounded-full appearance-none cursor-pointer"
                  />
                  <span className="text-xs font-mono text-m3-on-surface-variant w-8 text-right">{rotation}°</span>
                </div>

                <button
                  onClick={rotate90}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-m3-surface-container hover:bg-m3-surface-container-high hover:text-m3-primary text-m3-on-surface rounded-xl text-xs font-bold transition-all border border-m3-outline/5"
                >
                  <ArrowClockwise size={14} weight="bold" />
                  90°
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isProcessing}
                  className="flex-1 py-3 bg-m3-surface-container-high hover:bg-m3-surface-container-highest text-m3-on-surface font-bold rounded-2xl text-sm transition-all disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  disabled={isProcessing}
                  className="flex-1 py-3 bg-m3-primary text-m3-on-primary font-bold rounded-2xl text-sm transition-transform active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-m3-primary/10"
                >
                  {isProcessing ? (
                    <div className="w-5 h-5 border-2 border-m3-on-primary border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Check size={16} weight="bold" />
                      Confirmar
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
