import { getTodayStr } from "../../lib/date";
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, UserProfile, ExerciseLog } from '../../db';
import { Plus, X, Barbell, Trash, Copy } from '@phosphor-icons/react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function WorkoutTab({ profile }: { profile: UserProfile }) {
  const [isAddingExercise, setIsAddingExercise] = useState(false);
  const [exerciseName, setExerciseName] = useState('');
  const [sets, setSets] = useState<{ weight: number; reps: number; rir?: number }[]>([{ weight: 0, reps: 0 }]);
  
  const today = getTodayStr();
  const logs = useLiveQuery(() => db.exerciseLogs.where({ profileId: profile.id!, dateStr: today }).toArray(), [profile.id]);
  const allLogs = useLiveQuery(() => db.exerciseLogs.where('profileId').equals(profile.id!).toArray(), [profile.id]);
  
  const pastExercises = Array.from(new Set(allLogs?.map(l => l.exerciseName) || []));

  const handleAddSet = () => setSets([...sets, { weight: 0, reps: 0 }]);
  const handleRemoveSet = (index: number) => setSets(sets.filter((_, i) => i !== index));

  const handleSaveExercise = async () => {
    if (!exerciseName.trim() || !profile.id) return;
    await db.exerciseLogs.add({
      profileId: profile.id,
      dateStr: today,
      exerciseName,
      sets: sets.filter(s => s.weight > 0 || s.reps > 0),
      timestamp: Date.now()
    });
    
    // Auto mark as training day
    const status = await db.dailyStatus.where('dateStr').equals(today).and(d => d.profileId === profile.id).first();
    if (status) {
      if (!status.isTrainingDay && status.id) await db.dailyStatus.update(status.id, { isTrainingDay: true });
    } else {
      await db.dailyStatus.add({ profileId: profile.id, dateStr: today, isTrainingDay: true, timestamp: Date.now() });
    }

    setExerciseName('');
    setSets([{ weight: 0, reps: 0 }]);
    setIsAddingExercise(false);
  };

  const handleRemoveExercise = async (id: number) => {
    await db.exerciseLogs.delete(id);
  };

  const handleExerciseNameChange = (name: string) => {
    setExerciseName(name);
    // Auto-fill sets if we find a past log with this exact name
    const pastLog = allLogs?.slice().reverse().find(l => l.exerciseName.toLowerCase() === name.toLowerCase());
    if (pastLog) {
      setSets(pastLog.sets.map(s => ({ ...s })));
    }
  };

  return (
    <div className="p-4 space-y-5 pb-12 min-h-full">
      <header className="pt-2 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-m3-on-background tracking-tight">Treino</h1>
          <p className="text-m3-on-surface-variant font-medium mt-1 capitalize">
            {format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR })}
          </p>
        </div>
        <button onClick={() => setIsAddingExercise(true)} className="w-10 h-10 bg-m3-primary text-m3-on-primary rounded-full flex items-center justify-center shadow-sm">
          <Plus size={20} weight="bold" />
        </button>
      </header>

      <AnimatePresence>
        {isAddingExercise && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="bg-m3-surface-container-low p-4 rounded-3xl border border-m3-outline/10 shadow-sm space-y-4 mb-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-m3-on-background">Novo Exercício</h3>
                <button onClick={() => setIsAddingExercise(false)} className="p-1 rounded-full text-m3-on-surface-variant hover:bg-m3-surface-container"><X size={16} /></button>
              </div>
              <input type="text" list="exercise-suggestions" value={exerciseName} onChange={e => handleExerciseNameChange(e.target.value)} placeholder="Ex: Supino Reto" className="w-full bg-m3-surface-container px-4 py-3 rounded-xl outline-none" />
              <datalist id="exercise-suggestions">
                {pastExercises.map(ex => (
                  <option key={ex} value={ex} />
                ))}
              </datalist>
              
              <div className="space-y-2">
                <div className="grid grid-cols-4 gap-2 text-xs font-medium text-m3-on-surface-variant px-1">
                  <span>Série</span>
                  <span>Carga (kg)</span>
                  <span>Reps</span>
                  <span>RIR (opcional)</span>
                </div>
                {sets.map((set, i) => (
                  <div key={i} className="grid grid-cols-4 gap-2 items-center">
                    <div className="flex items-center justify-center font-bold text-m3-on-surface-variant">{i + 1}</div>
                    <input type="number" value={set.weight || ''} onChange={e => {
                      const newSets = [...sets];
                      newSets[i].weight = Number(e.target.value);
                      setSets(newSets);
                    }} placeholder="0" className="bg-m3-surface-container px-2 py-2 rounded-xl text-center outline-none" />
                    <input type="number" value={set.reps || ''} onChange={e => {
                      const newSets = [...sets];
                      newSets[i].reps = Number(e.target.value);
                      setSets(newSets);
                    }} placeholder="0" className="bg-m3-surface-container px-2 py-2 rounded-xl text-center outline-none" />
                    <div className="flex gap-1 items-center">
                      <input type="number" value={set.rir || ''} onChange={e => {
                        const newSets = [...sets];
                        newSets[i].rir = Number(e.target.value);
                        setSets(newSets);
                      }} placeholder="-" className="bg-m3-surface-container px-2 py-2 rounded-xl text-center outline-none w-full" />
                      {sets.length > 1 && (
                        <button onClick={() => handleRemoveSet(i)} className="p-1 text-red-500"><X size={14} /></button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <button onClick={handleAddSet} className="flex-1 py-3 rounded-xl font-bold bg-m3-surface-container hover:bg-m3-surface-container-high text-m3-on-surface transition-colors text-sm">
                  + Série
                </button>
                <button onClick={handleSaveExercise} className="flex-1 py-3 rounded-xl font-bold bg-m3-primary hover:bg-m3-primary/90 text-m3-on-primary transition-colors text-sm">
                  Salvar
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-4">
        {logs?.length === 0 ? (
          <div className="text-center py-10 bg-m3-surface-container-low rounded-3xl border border-m3-outline/5">
            <Barbell size={48} className="mx-auto text-m3-on-surface-variant/30 mb-2" />
            <p className="text-m3-on-surface-variant font-medium">Nenhum exercício hoje.</p>
          </div>
        ) : (
          logs?.map((log) => (
            <div key={log.id} className="bg-m3-surface-container-low rounded-3xl p-4 border border-m3-outline/10 shadow-sm relative">
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-bold text-m3-on-background text-lg">{log.exerciseName}</h3>
                <button onClick={() => handleRemoveExercise(log.id!)} className="p-1.5 text-m3-on-surface-variant hover:text-red-500 hover:bg-red-500/10 rounded-full transition-colors">
                  <Trash size={16} weight="fill" />
                </button>
              </div>
              <div className="space-y-1">
                {log.sets.map((set, i) => (
                  <div key={i} className="flex justify-between items-center text-sm px-2 py-1.5 even:bg-m3-surface-container-high/50 rounded-lg">
                    <span className="font-medium text-m3-on-surface-variant w-12 text-center">{i + 1}</span>
                    <span className="font-bold text-m3-on-surface w-16 text-center">{set.weight} kg</span>
                    <span className="font-bold text-m3-on-surface w-16 text-center">{set.reps} reps</span>
                    <span className="text-xs font-medium text-m3-on-surface-variant w-12 text-center">{set.rir !== undefined ? `RIR ${set.rir}` : '-'}</span>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
