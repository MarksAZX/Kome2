import { useState } from 'react';
import { X, Plus, Trash } from '@phosphor-icons/react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../../db';
import { EXERCISE_CATEGORIES } from '../../lib/exercises';

export function AddWorkoutTemplateModal({
  profile,
  isOpen,
  onClose,
  profileId,
}: {
  isOpen: boolean;
  onClose: () => void;
  profile?: any;
  profileId?: number;
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [exercises, setExercises] = useState<{ name: string; sets: number; reps: number; rir?: number }[]>([]);

  const handleAddExercise = () => {
    setExercises([...exercises, { name: '', sets: 3, reps: 10 }]);
  };

  const handleUpdateExercise = (index: number, field: string, value: any) => {
    const updated = [...exercises];
    updated[index] = { ...updated[index], [field]: value };
    setExercises(updated);
  };

  const handleRemoveExercise = (index: number) => {
    setExercises(exercises.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!name.trim() || exercises.length === 0 || !profileId) return;
    
    // Filter out exercises with empty names
    const validExercises = exercises.filter(ex => ex.name.trim() !== '');
    if (validExercises.length === 0) return;

    await db.workoutTemplates.add({
      profileId,
      name: name.trim(),
      description: description.trim(),
      exercises: validExercises,
      timestamp: Date.now()
    });

    onClose();
  };

  if (!isOpen) return null;

  const modalContent = (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 pb-20">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-m3-background/80 backdrop-blur-sm" />
      <AnimatePresence>
        <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative w-full max-w-md bg-m3-surface-container rounded-3xl shadow-lg border border-m3-outline/10 flex flex-col max-h-[85vh] overflow-hidden z-10">
          <div className="p-4 sm:p-6 border-b border-m3-outline/10 flex justify-between items-center bg-m3-surface-container sticky top-0 z-10 shrink-0">
            <h2 className="text-xl font-bold text-m3-on-surface">Criar Treino</h2>
            <button onClick={onClose} className="p-2 bg-m3-surface-container-high hover:bg-m3-surface-container-highest rounded-full text-m3-on-surface-variant transition-colors">
              <X size={20} weight="bold" />
            </button>
          </div>
          
          <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
            <div className="space-y-4">
              <input type="text" placeholder="Nome do Treino (ex: Treino A)" value={name} onChange={e => setName(e.target.value)} className="w-full bg-m3-surface-container-high px-4 py-3 rounded-xl outline-none font-bold text-m3-on-surface placeholder:text-m3-on-surface-variant/50" />
              <textarea placeholder="Descrição (opcional)" value={description} onChange={e => setDescription(e.target.value)} rows={2} className="w-full bg-m3-surface-container-high px-4 py-3 rounded-xl outline-none text-sm text-m3-on-surface placeholder:text-m3-on-surface-variant/50 resize-none" />
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-m3-on-surface text-sm uppercase tracking-wider">Exercícios</h3>
              </div>
              
              <div className="space-y-3">
                {exercises.map((ex, index) => (
                  <div key={index} className="bg-m3-surface-container-high p-4 rounded-2xl space-y-3 relative">
                    <button onClick={() => handleRemoveExercise(index)} className="absolute top-3 right-3 text-red-500/70 hover:text-red-500 hover:bg-red-500/10 p-1.5 rounded-full transition-colors">
                      <Trash size={16} weight="bold" />
                    </button>
                    
                    <input type="text" list="exercise-suggestions-modal" placeholder="Nome do Exercício" value={ex.name} onChange={e => handleUpdateExercise(index, 'name', e.target.value)} className="w-full bg-m3-surface-container-highest px-3 py-2 rounded-xl outline-none font-bold text-sm text-m3-on-surface" />
                    <datalist id="exercise-suggestions-modal">
                      {EXERCISE_CATEGORIES.flatMap(c => c.exercises).map(exName => (
                        <option key={exName} value={exName} />
                      ))}
                    </datalist>
                    
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <label className="text-[10px] font-bold text-m3-on-surface-variant uppercase ml-1">Séries</label>
                        <input type="number" value={ex.sets || ''} onChange={e => handleUpdateExercise(index, 'sets', Number(e.target.value))} className="w-full bg-m3-surface-container-highest px-3 py-2 rounded-xl outline-none text-sm font-medium text-center" />
                      </div>
                      <div className="flex-1">
                        <label className="text-[10px] font-bold text-m3-on-surface-variant uppercase ml-1">Reps</label>
                        <input type="number" value={ex.reps || ''} onChange={e => handleUpdateExercise(index, 'reps', Number(e.target.value))} className="w-full bg-m3-surface-container-highest px-3 py-2 rounded-xl outline-none text-sm font-medium text-center" />
                      </div>
                      <div className="flex-1">
                        <label className="text-[10px] font-bold text-m3-on-surface-variant uppercase ml-1">RIR (opc)</label>
                        <input type="number" value={ex.rir || ''} onChange={e => handleUpdateExercise(index, 'rir', Number(e.target.value))} className="w-full bg-m3-surface-container-highest px-3 py-2 rounded-xl outline-none text-sm font-medium text-center" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button onClick={handleAddExercise} className="w-full py-3 border-2 border-dashed border-m3-outline/20 hover:border-m3-primary/50 hover:bg-m3-primary/5 rounded-2xl flex items-center justify-center gap-2 text-m3-on-surface-variant hover:text-m3-primary transition-colors font-bold text-sm">
                <Plus size={16} weight="bold" /> Adicionar Exercício
              </button>
            </div>
          </div>
          
          <div className="p-4 sm:p-6 border-t border-m3-outline/10 bg-m3-surface-container sticky bottom-0 shrink-0">
            <button onClick={handleSave} disabled={!name.trim() || exercises.length === 0} className="w-full py-3.5 bg-m3-primary text-m3-on-primary font-bold rounded-xl transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed">
              Salvar Treino
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );

  const portalRoot = document.getElementById('portal-root');
  return portalRoot ? createPortal(modalContent, portalRoot) : modalContent;
}
