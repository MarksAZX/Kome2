import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../redux/store';
import { removeToast } from '../../redux/slices/uiSlice';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle, XCircle, Info } from '@phosphor-icons/react';

export function ToastProvider() {
  const toasts = useSelector((state: RootState) => state.ui.toasts);
  const dispatch = useDispatch();

  const portalRoot = document.getElementById('portal-root');
  if (!portalRoot) return null;

  return createPortal(
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map(toast => (
          <ToastItem key={toast.id} toast={toast} onRemove={() => dispatch(removeToast(toast.id))} />
        ))}
      </AnimatePresence>
    </div>,
    portalRoot
  );
}

function ToastItem({ toast, onRemove }: { toast: any, onRemove: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onRemove, 3000);
    return () => clearTimeout(timer);
  }, [onRemove]);

  const Icon = toast.type === 'error' ? XCircle : toast.type === 'success' ? CheckCircle : Info;
  const color = toast.type === 'error' ? 'text-red-500 bg-red-500/10' : toast.type === 'success' ? 'text-green-500 bg-green-500/10' : 'text-blue-500 bg-blue-500/10';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 50, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 20, scale: 0.9 }}
      className={`px-4 py-3 rounded-xl shadow-lg border border-m3-outline/10 backdrop-blur-md flex items-center gap-3 pointer-events-auto bg-m3-surface-container-highest`}
    >
      <div className={`p-1 rounded-full ${color}`}>
        <Icon size={20} weight="fill" />
      </div>
      <span className="text-sm font-bold text-m3-on-surface">{toast.message}</span>
    </motion.div>
  );
}
