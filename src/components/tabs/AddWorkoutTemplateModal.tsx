import { useState } from 'react';
import { X, Plus, Trash } from '@phosphor-icons/react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../../db';
import { z } from 'zod';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAppStore } from '../../store';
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
    const TemplateSchema = z.object({
    name: z.string().min(1, "Nome do treino obrigatório"),
    description: z.string().optional(),
    exercises: z.array(z.object({
      name: z.string().min(1, "Nome obrigatório"),
      sets: z.number().min(1),
      reps: z.number().min(1),
      rir: z.number().optional(),
    }))
  });
  
  type FormValues = z.infer<typeof TemplateSchema>;
  
  const { register, control, handleSubmit, formState: { errors }, reset } = useForm<FormValues>({
    resolver: zodResolver(TemplateSchema),
    defaultValues: {
      name: '',
      description: '',
      exercises: []
    }
  });
  
  const { fields, append, remove } = useFieldArray({
    control,
    name: "exercises"
  });
  
  const { setIsLoadingDB } = useAppStore();

  const handleSaveForm = async (data: FormValues) => {
    if (data.exercises.length === 0 || (!profileId && !profile?.id)) return;
    setIsLoadingDB(true);
    await db.workoutTemplates.add({
      profileId: profileId || profile?.id,
      name: data.name,
      description: data.description || '',
      exercises: data.exercises,
      timestamp: Date.now()
    });
    setIsLoadingDB(false);
    reset();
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
              <input type="text" placeholder="Nome do Treino (ex: Treino A)" {...register("name")} className="w-full bg-m3-surface-container-high px-4 py-3 rounded-xl outline-none font-bold text-m3-on-surface placeholder:text-m3-on-surface-variant/50" />
              {errors.name && <span className="text-red-500 text-xs font-bold mt-1 block">{errors.name.message}</span>}
              <textarea placeholder="Descrição (opcional)" {...register("description")} rows={2} className="w-full bg-m3-surface-container-high px-4 py-3 rounded-xl outline-none text-sm text-m3-on-surface placeholder:text-m3-on-surface-variant/50 resize-none" />
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-m3-on-surface text-sm uppercase tracking-wider">Exercícios</h3>
              </div>
              
              <div className="space-y-3">
                {fields.map((field, index) => (
                  <div key={field.id} className="bg-m3-surface-container-high p-4 rounded-2xl space-y-3 relative">
                    <button type="button" onClick={() => remove(index)} className="absolute top-3 right-3 text-red-500/70 hover:text-red-500 hover:bg-red-500/10 p-1.5 rounded-full transition-colors">
                      <Trash size={16} weight="bold" />
                    </button>
                    
                    <input type="text" list="exercise-suggestions-modal" placeholder="Nome do Exercício" {...register(`exercises.${index}.name`)} className="w-full bg-m3-surface-container-highest px-3 py-2 rounded-xl outline-none font-bold text-sm text-m3-on-surface" />
                    {errors.exercises?.[index]?.name && <span className="text-red-500 text-xs font-bold mt-1 block">{errors.exercises[index].name?.message}</span>}
                    
                    <datalist id="exercise-suggestions-modal">
                      {EXERCISE_CATEGORIES.flatMap(c => c.exercises).map(exName => (
                        <option key={exName} value={exName} />
                      ))}
                    </datalist>
                    
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <label className="text-[10px] font-bold text-m3-on-surface-variant uppercase ml-1">Séries</label>
                        <input type="number" {...register(`exercises.${index}.sets`, { valueAsNumber: true })} className="w-full bg-m3-surface-container-highest px-3 py-2 rounded-xl outline-none text-sm font-medium text-center" />
                      </div>
                      <div className="flex-1">
                        <label className="text-[10px] font-bold text-m3-on-surface-variant uppercase ml-1">Reps</label>
                        <input type="number" {...register(`exercises.${index}.reps`, { valueAsNumber: true })} className="w-full bg-m3-surface-container-highest px-3 py-2 rounded-xl outline-none text-sm font-medium text-center" />
                      </div>
                      <div className="flex-1">
                        <label className="text-[10px] font-bold text-m3-on-surface-variant uppercase ml-1">RIR (opc)</label>
                        <input type="number" {...register(`exercises.${index}.rir`, { valueAsNumber: true })} className="w-full bg-m3-surface-container-highest px-3 py-2 rounded-xl outline-none text-sm font-medium text-center" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <button type="button" onClick={() => append({ name: '', sets: 3, reps: 10 })} className="w-full py-3 border-2 border-dashed border-m3-outline/20 hover:border-m3-primary/50 hover:bg-m3-primary/5 rounded-2xl flex items-center justify-center gap-2 text-m3-on-surface-variant hover:text-m3-primary transition-colors font-bold text-sm">
                <Plus size={16} weight="bold" /> Adicionar Exercício
              </button>
            </div>
          </div>
          
<div className="p-4 sm:p-6 border-t border-m3-outline/10 bg-m3-surface-container sticky bottom-0 shrink-0">
            <button onClick={handleSubmit(handleSaveForm)}  className="w-full py-3.5 bg-m3-primary text-m3-on-primary font-bold rounded-xl transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed">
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
