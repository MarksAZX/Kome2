import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X } from '@phosphor-icons/react';

export function BarcodeScanner({ onScan, onClose }: { onScan: (decodedText: string) => void, onClose: () => void }) {
  const [error, setError] = useState('');
  
  useEffect(() => {
    const html5QrCode = new Html5Qrcode("reader");
    
    html5QrCode.start(
      { facingMode: "environment" },
      {
        fps: 10,
        qrbox: { width: 250, height: 250 }
      },
      (decodedText) => {
        html5QrCode.stop().then(() => {
          onScan(decodedText);
        }).catch(err => console.error("Error stopping scanner", err));
      },
      (errorMessage) => {
        // Ignorar erros de parseamento contínuos
      }
    ).catch(err => {
      setError('Câmera não acessível ou permissão negada.');
      console.error(err);
    });

    return () => {
      if (html5QrCode.isScanning) {
        html5QrCode.stop().catch(console.error);
      }
    };
  }, [onScan]);

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-black/90 p-4">
      <div className="flex justify-end p-4">
        <button onClick={onClose} className="p-2 bg-m3-surface-container rounded-full text-m3-on-surface">
          <X size={24} />
        </button>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center">
        {error ? (
          <p className="text-white bg-red-500/20 p-4 rounded-xl">{error}</p>
        ) : (
          <div className="w-full max-w-sm aspect-square bg-black rounded-2xl overflow-hidden relative">
            <div id="reader" className="w-full h-full"></div>
          </div>
        )}
        <p className="text-white mt-8 text-center font-medium">Aponte a câmera para o código de barras do produto</p>
      </div>
    </div>
  );
}
