import { motion, AnimatePresence } from 'motion/react';
import { X, CaretUp, CaretDown, Eye, EyeSlash } from '@phosphor-icons/react';
import { createPortal } from 'react-dom';

export function LayoutEditorModal({
  isOpen,
  onClose,
  title = "Organizar Painel",
  activeLayout,
  defaultLayout,
  labels,
  moveWidget,
  toggleWidget,
  enableReorder = true
}: {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  activeLayout: string[];
  defaultLayout: string[];
  labels: Record<string, { label: string; icon: any; color: string }>;
  moveWidget: (index: number, dir: 1 | -1) => void;
  toggleWidget: (id: string) => void;
  enableReorder?: boolean;
}) {
  if (!isOpen) return null;

  return createPortal(
    <AnimatePresence>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-[999] flex items-center justify-center p-4 pointer-events-auto">
        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="bg-m3-surface rounded-[32px] p-6 w-full max-w-sm max-h-[85vh] overflow-y-auto shadow-2xl">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-m3-on-background">{title}</h3>
            <button onClick={onClose} className="p-2 bg-m3-surface-container-high rounded-full hover:bg-m3-surface-container-highest transition-colors"><X size={20} weight="bold" /></button>
          </div>
          <div className="space-y-3 mb-6">
            {[...activeLayout, ...defaultLayout.filter(id => !activeLayout.includes(id))].map((widgetId, index) => {
              const isActive = activeLayout.includes(widgetId);
              const activeIndex = activeLayout.indexOf(widgetId);
              const isFirst = activeIndex === 0;
              const isLast = activeIndex === activeLayout.length - 1;
              const wInfo = labels[widgetId];
              if (!wInfo) return null;
              const Icon = wInfo.icon;
              return (
                <div key={widgetId} className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${isActive ? "bg-m3-surface-container border-m3-outline/10 shadow-sm" : "bg-m3-surface border-m3-outline/5 opacity-60 grayscale-[0.5]"}`}>
                  <div className="flex items-center gap-3">
                    <Icon size={24} className={isActive ? wInfo.color : "text-m3-on-surface-variant"} weight={isActive ? "fill" : "regular"} />
                    <span className="font-bold text-sm text-m3-on-background capitalize">{wInfo.label || widgetId}</span>
                  </div>
                  <div className="flex gap-1 bg-m3-surface rounded-2xl p-1 shadow-inner border border-m3-outline/5">
                    {enableReorder && isActive && <button disabled={isFirst} onClick={() => moveWidget(activeIndex, -1)} className="p-2 hover:bg-m3-surface-container-high disabled:opacity-30 rounded-lg text-m3-on-surface-variant transition-colors" title="Subir"><CaretUp size={16} weight="bold" /></button>}
                    {enableReorder && isActive && <button disabled={isLast || activeLayout.length <= 1} onClick={() => moveWidget(activeIndex, 1)} className="p-2 hover:bg-m3-surface-container-high disabled:opacity-30 rounded-lg text-m3-on-surface-variant transition-colors" title="Descer"><CaretDown size={16} weight="bold" /></button>}
                    <button onClick={() => toggleWidget(widgetId)} className={`p-2 rounded-lg transition-colors ${isActive ? "text-m3-primary hover:bg-m3-primary/10" : "text-m3-on-surface-variant hover:bg-m3-surface-container-highest"}`} title={isActive ? "Ocultar" : "Exibir"}>{isActive ? <Eye size={18} weight="bold" /> : <EyeSlash size={18} weight="bold" />}</button>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.getElementById('portal-root') || document.body
  );
}
