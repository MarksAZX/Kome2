import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { X, Barcode, Camera, Warning, MagnifyingGlass } from '@phosphor-icons/react';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { motion, AnimatePresence } from 'motion/react';

export function BarcodeScanner({ onScan, onClose }: { onScan: (decodedText: string) => void, onClose: () => void }) {
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'camera' | 'manual'>('camera');
  const [manualCode, setManualCode] = useState('');
  const [isFlashOn, setIsFlashOn] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scanTransitionPromiseRef = useRef<Promise<any>>(Promise.resolve());

  const playBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(1000, audioCtx.currentTime); // 1000Hz frequency
      gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.3, audioCtx.currentTime + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + 0.2); // 200ms beep

      oscillator.start(audioCtx.currentTime);
      oscillator.stop(audioCtx.currentTime + 0.2);
    } catch (err) {
      console.error("Audio feedback not supported or blocked by browser", err);
    }
  };

  const triggerHaptics = async () => {
    try {
      if (navigator.vibrate) {
        navigator.vibrate(100);
      }
      await Haptics.impact({ style: ImpactStyle.Medium });
    } catch (err) {
      console.warn("Haptics API not available", err);
    }
  };

  useEffect(() => {
    if (activeTab !== 'camera' || error) {
      scanTransitionPromiseRef.current = scanTransitionPromiseRef.current.then(async () => {
        if (scannerRef.current && scannerRef.current.isScanning) {
          try {
            await scannerRef.current.stop();
          } catch (e) {
            console.error("Error stopping scanner on tab change/error", e);
          }
        }
      });
      return;
    }

    let isMounted = true;
    let html5QrCode: Html5Qrcode | null = null;

    scanTransitionPromiseRef.current = scanTransitionPromiseRef.current.then(async () => {
      if (!isMounted) return;

      // Wait for DOM to ensure element with id "reader" is present
      let attempts = 0;
      while (isMounted && !document.getElementById("reader") && attempts < 15) {
        await new Promise(resolve => setTimeout(resolve, 80));
        attempts++;
      }

      if (!isMounted) return;

      if (!document.getElementById("reader")) {
        console.warn("DOM element with id 'reader' not found after attempts");
        return;
      }

      try {
        // If there's an existing scanner running, stop it first
        if (scannerRef.current) {
          if (scannerRef.current.isScanning) {
            try {
              await scannerRef.current.stop();
            } catch (e) {
              console.error("Error stopping existing scanner", e);
            }
          }
          scannerRef.current = null;
        }

        // Explicitly focus ZXing on 1D linear barcodes for near-instant detection
        const formatsToSupport = [
          Html5QrcodeSupportedFormats.EAN_13,
          Html5QrcodeSupportedFormats.EAN_8,
          Html5QrcodeSupportedFormats.CODE_128,
          Html5QrcodeSupportedFormats.UPC_A,
          Html5QrcodeSupportedFormats.UPC_E,
          Html5QrcodeSupportedFormats.CODE_39,
          Html5QrcodeSupportedFormats.ITF
        ];

        html5QrCode = new Html5Qrcode("reader", { verbose: false, formatsToSupport });
        scannerRef.current = html5QrCode;

        await html5QrCode.start(
          { facingMode: "environment" },
          {
            fps: 20, // Increase frame rate for fast moving linear barcode detection
            qrbox: (viewWidth, viewHeight) => {
              // Barcodes are horizontal, so let's define a widescreen rectangular target
              const width = Math.max(50, Math.min(viewWidth * 0.85, 300));
              const height = Math.max(50, Math.min(viewHeight * 0.35, 140));
              return { width, height };
            }
          },
          (decodedText) => {
            playBeep();
            triggerHaptics();
            
            scanTransitionPromiseRef.current = scanTransitionPromiseRef.current.then(async () => {
              if (html5QrCode && html5QrCode.isScanning) {
                try {
                  await html5QrCode.stop();
                } catch (err) {
                  console.error("Error stopping scanner on success", err);
                }
              }
              onScan(decodedText);
            });
          },
          () => {
            // Continuous decoding failures are expected and ignored
          }
        );
      } catch (err: any) {
        if (!isMounted) return;
        console.error("Error starting camera scanner", err);
        
        // Handle common permission errors and hardware access errors
        const errStr = err?.toString() || '';
        if (err?.name === 'NotAllowedError' || errStr.includes('Permission') || errStr.includes('NotAllowedError')) {
          setError('Permissão de acesso à câmera negada. Ative o acesso nas configurações do navegador.');
        } else {
          setError('Não foi possível acessar a câmera. Ela pode estar em uso por outro aplicativo.');
        }
      }
    });

    return () => {
      isMounted = false;
      scanTransitionPromiseRef.current = scanTransitionPromiseRef.current.then(async () => {
        if (html5QrCode && html5QrCode.isScanning) {
          try {
            await html5QrCode.stop();
          } catch (e) {
            console.error("Failed to stop scanner on cleanup", e);
          }
        }
      });
    };
  }, [onScan, activeTab, error]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualCode.trim()) {
      playBeep();
      triggerHaptics();
      onScan(manualCode.trim());
    }
  };

  const handleToggleFlash = async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      try {
        const nextFlash = !isFlashOn;
        await scannerRef.current.applyVideoConstraints({
          advanced: [{ torch: nextFlash } as any]
        });
        setIsFlashOn(nextFlash);
      } catch (err) {
        console.error("Torch/Flash is not supported on this camera device", err);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex flex-col bg-m3-background">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-m3-surface-container shrink-0">
        <div className="flex items-center gap-2">
          <Barcode size={24} className="text-m3-primary" weight="bold" />
          <h2 className="text-lg font-bold text-m3-on-background">Leitor de Código</h2>
        </div>
        <button onClick={onClose} className="p-2 bg-m3-surface-container rounded-full text-m3-on-surface">
          <X size={20} weight="bold" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-m3-surface-container shrink-0 bg-m3-surface">
        <button
          onClick={() => setActiveTab('camera')}
          className={`flex-1 py-3.5 text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition-colors ${
            activeTab === 'camera' 
              ? 'border-m3-primary text-m3-primary' 
              : 'border-transparent text-m3-on-surface-variant hover:text-m3-on-surface'
          }`}
        >
          <Camera size={18} weight={activeTab === 'camera' ? 'fill' : 'regular'} />
          Escanear com Câmera
        </button>
        <button
          onClick={() => setActiveTab('manual')}
          className={`flex-1 py-3.5 text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition-colors ${
            activeTab === 'manual' 
              ? 'border-m3-primary text-m3-primary' 
              : 'border-transparent text-m3-on-surface-variant hover:text-m3-on-surface'
          }`}
        >
          <Barcode size={18} weight={activeTab === 'manual' ? 'fill' : 'regular'} />
          Digitar Código
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 overflow-y-auto no-scrollbar">
        <AnimatePresence mode="wait">
          {activeTab === 'camera' ? (
            <motion.div
              key="camera"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm flex flex-col items-center gap-6"
            >
              {error && (
                <div className="bg-m3-error/10 border border-m3-error/20 p-6 rounded-3xl text-center space-y-4 w-full">
                  <Warning size={40} className="text-m3-error mx-auto animate-bounce" weight="fill" />
                  <div className="space-y-1">
                    <p className="text-base font-bold text-m3-on-background">Acesso à Câmera Negado</p>
                    <p className="text-xs text-m3-on-surface-variant leading-relaxed">
                      {error}
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                      }}
                      className="w-full py-3 bg-m3-primary text-m3-on-primary rounded-xl text-xs font-bold shadow-md hover:opacity-90 active:scale-[0.98] transition-all"
                    >
                      Tentar Novamente
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setActiveTab('manual');
                      }}
                      className="w-full py-3 bg-m3-surface-container text-m3-on-surface rounded-xl text-xs font-bold hover:bg-m3-surface-container-high transition-colors"
                    >
                      Digitar Código Manualmente
                    </button>
                  </div>
                </div>
              )}

              <div className={`relative w-full aspect-square bg-black rounded-3xl overflow-hidden shadow-2xl border-2 border-m3-primary/30 flex items-center justify-center ${error ? 'hidden' : ''}`}>
                <div id="reader" className="w-full h-full object-cover"></div>
                
                {/* Customized rectangular guide box overlay */}
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div className="w-[300px] h-[140px] border-2 border-m3-primary rounded-3xl relative shadow-[0_0_0_9999px_rgba(0,0,0,0.6)]">
                    {/* Corner Accents */}
                    <div className="absolute -top-1.5 -left-1.5 w-5 h-5 border-t-4 border-l-4 border-m3-primary rounded-tl-lg" />
                    <div className="absolute -top-1.5 -right-1.5 w-5 h-5 border-t-4 border-r-4 border-m3-primary rounded-tr-lg" />
                    <div className="absolute -bottom-1.5 -left-1.5 w-5 h-5 border-b-4 border-l-4 border-m3-primary rounded-bl-lg" />
                    <div className="absolute -bottom-1.5 -right-1.5 w-5 h-5 border-b-4 border-r-4 border-m3-primary rounded-br-lg" />
                    
                    {/* Moving Red Laser Line */}
                    <motion.div 
                      animate={{ y: [0, 136, 0] }}
                      transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
                      className="absolute left-1 right-1 h-[2px] bg-red-500 shadow-[0_0_10px_#ef4444]"
                    />
                  </div>
                </div>
              </div>

              {!error && (
                <div className="text-center space-y-2">
                  <p className="text-m3-on-background font-bold text-base">Posicione o código de barras</p>
                  <p className="text-sm text-m3-on-surface-variant max-w-[280px]">
                    Alinhe o código horizontalmente dentro da marcação central. Evite reflexos e sombras.
                  </p>
                </div>
              )}

              {/* Torch Button if supported */}
              {scannerRef.current && (
                <button
                  onClick={handleToggleFlash}
                  className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all flex items-center gap-2 ${
                    isFlashOn 
                      ? 'bg-m3-primary text-m3-on-primary shadow-lg scale-105' 
                      : 'bg-m3-surface-container text-m3-on-surface hover:bg-m3-surface-container-high'
                  }`}
                >
                  {isFlashOn ? 'Desligar Lanterna' : 'Ligar Lanterna'}
                </button>
              )}
            </motion.div>
          ) : (
            <motion.form
              key="manual"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onSubmit={handleManualSubmit}
              className="w-full max-w-sm space-y-6"
            >
              <div className="bg-m3-surface-container p-6 rounded-3xl border border-m3-outline/10 text-center space-y-3">
                <Barcode size={48} className="text-m3-primary mx-auto" weight="duotone" />
                <h3 className="text-lg font-bold text-m3-on-background">Inserção Manual</h3>
                <p className="text-sm text-m3-on-surface-variant">
                  Não conseguiu escanear? Digite os números localizados abaixo do código de barras do produto.
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-m3-on-surface-variant pl-1">Código de Barras (EAN-13 / UPC)</label>
                <div className="relative">
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="Ex: 7891000123456"
                    value={manualCode}
                    onChange={(e) => setManualCode(e.target.value.replace(/\D/g, ''))}
                    className="w-full bg-m3-surface-container-highest text-m3-on-background rounded-3xl pl-4 pr-12 py-4 font-mono text-lg tracking-widest outline-none focus:ring-2 focus:ring-m3-primary transition-all text-center"
                    autoFocus
                  />
                  {manualCode && (
                    <button
                      type="button"
                      onClick={() => setManualCode('')}
                      className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 bg-m3-surface-container rounded-full text-m3-on-surface-variant"
                    >
                      <X size={14} weight="bold" />
                    </button>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={manualCode.length < 5}
                className="w-full h-14 bg-m3-primary text-m3-on-primary rounded-full font-bold flex items-center justify-center gap-2 shadow-md disabled:opacity-50 transition-transform active:scale-[0.98]"
              >
                <MagnifyingGlass size={20} weight="bold" />
                Buscar Alimento
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
