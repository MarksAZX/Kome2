import { motion, AnimatePresence } from 'motion/react';
import { X } from '@phosphor-icons/react';
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

export function ConfirmDialog({ isOpen, title, message, onConfirm, onCancel, confirmText = "Confirmar", cancelText = "Cancelar", isDestructive = false }: any) {
  const content = (
    <AnimatePresence>
      {isOpen && (
        <div className="absolute inset-0 z-[200] flex items-center justify-center p-4 pointer-events-auto">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onCancel} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
            className="relative w-full max-w-sm bg-m3-surface rounded-2xl p-6 shadow-2xl z-10"
          >
            <h3 className="text-xl font-bold text-m3-on-background mb-2">{title}</h3>
            <p className="text-m3-on-surface-variant text-sm mb-6">{message}</p>
            <div className="flex justify-end gap-2">
              <button onClick={onCancel} className="px-5 py-2.5 rounded-full font-bold text-sm text-m3-on-surface-variant hover:bg-m3-surface-container-high transition-colors">
                {cancelText}
              </button>
              <button onClick={onConfirm} className={`px-5 py-2.5 rounded-full font-bold text-sm transition-colors ${isDestructive ? 'bg-m3-error text-m3-on-error' : 'bg-m3-primary text-m3-on-primary'}`}>
                {confirmText}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
  
  const portalRoot = document.getElementById('portal-root');
  return portalRoot ? createPortal(content, portalRoot) : content;
}

export function PromptDialog({ isOpen, title, message, initialValue, onConfirm, onCancel, placeholder = "" }: any) {
  const [value, setValue] = useState(initialValue || '');
  
  useEffect(() => {
    if (isOpen) setValue(initialValue || '');
  }, [isOpen, initialValue]);

  const content = (
    <AnimatePresence>
      {isOpen && (
        <div className="absolute inset-0 z-[200] flex items-center justify-center p-4 pointer-events-auto">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onCancel} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
            className="relative w-full max-w-sm bg-m3-surface rounded-2xl p-6 shadow-2xl z-10"
          >
            <h3 className="text-xl font-bold text-m3-on-background mb-2">{title}</h3>
            {message && <p className="text-m3-on-surface-variant text-sm mb-4">{message}</p>}
            <input 
              type="text" 
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={placeholder}
              className="w-full bg-m3-surface-container-low text-m3-on-background rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-m3-primary transition-all mb-6"
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <button onClick={onCancel} className="px-5 py-2.5 rounded-full font-bold text-sm text-m3-on-surface-variant hover:bg-m3-surface-container-high transition-colors">
                Cancelar
              </button>
              <button onClick={() => onConfirm(value)} disabled={!value.trim()} className="px-5 py-2.5 rounded-full font-bold text-sm bg-m3-primary text-m3-on-primary transition-colors disabled:opacity-50">
                Confirmar
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
  
  const portalRoot = document.getElementById('portal-root');
  return portalRoot ? createPortal(content, portalRoot) : content;
}

export function ErrorDialog({ isOpen, title = "Ocorreu um Erro", message, onClose }: { isOpen: boolean; title?: string; message: string; onClose: () => void }) {
  const content = (
    <AnimatePresence>
      {isOpen && (
        <div className="absolute inset-0 z-[250] flex items-center justify-center p-4 pointer-events-auto">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
            className="relative w-full max-w-sm bg-m3-surface rounded-2xl p-6 shadow-2xl z-10 border border-m3-error/20"
          >
            <div className="flex items-center gap-3 text-m3-error mb-4">
              <div className="p-2 bg-m3-error/10 rounded-full shrink-0">
                <X size={20} weight="bold" />
              </div>
              <h3 className="text-lg font-black tracking-tight text-m3-on-background">{title}</h3>
            </div>
            <p className="text-m3-on-surface-variant text-sm leading-relaxed mb-6 whitespace-pre-wrap font-medium">{message}</p>
            <div className="flex justify-end">
              <button onClick={onClose} className="px-6 py-2.5 bg-m3-error text-m3-on-error hover:bg-opacity-90 rounded-full font-bold text-xs transition-all shadow-md uppercase tracking-wider">
                Entendido
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
  
  const portalRoot = document.getElementById('portal-root');
  return portalRoot ? createPortal(content, portalRoot) : content;
}
