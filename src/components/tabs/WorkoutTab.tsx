import { AddWorkoutTemplateModal } from "./AddWorkoutTemplateModal";
import { getTodayStr } from "../../lib/date";
import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, UserProfile, ExerciseLog } from '../../db';
import { Plus, X, Barbell, Trash, Copy, ClockCounterClockwise, CaretDown, CaretUp, Info } from '@phosphor-icons/react';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { EXERCISE_CATEGORIES, PREDEFINED_WORKOUTS } from '../../lib/exercises';

export function WorkoutTab({ profile }: { profile: UserProfile }) {
  const [isAddingExercise, setIsAddingExercise] = useState(false);
  const [exerciseName, setExerciseName] = useState('');
  const [sets, setSets] = useState<{ weight: number; reps: number; rir?: number }[]>([{ weight: 0, reps: 0 }]);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  
  const today = getTodayStr();
  const logs = useLiveQuery(() => db.exerciseLogs.where({ profileId: profile.id!, dateStr: today }).toArray(), [profile.id]);
  const allLogs = useLiveQuery(() => db.exerciseLogs.where('profileId').equals(profile.id!).toArray(), [profile.id]);
  const customTemplates = useLiveQuery(() => db.workoutTemplates.where({ profileId: profile.id! }).toArray(), [profile.id]);
  const [isAddingTemplate, setIsAddingTemplate] = useState(false);
  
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
    const status = await db.dailyStatuses.where('dateStr').equals(today).and(d => d.profileId === profile.id).first();
    if (status) {
      if (!status.isTrainingDay && status.id) await db.dailyStatuses.update(status.id, { isTrainingDay: true });
    } else {
      await db.dailyStatuses.add({ profileId: profile.id, dateStr: today, isTrainingDay: true, timestamp: Date.now() });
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

  const handleCopyPredefinedWorkout = async (workout: any) => {
    if (!profile.id) return;
    for (const log of workout.exercises) {
      await db.exerciseLogs.add({
        profileId: profile.id,
        dateStr: today,
        exerciseName: log.name,
        sets: Array.from({ length: log.sets }).map(() => ({ weight: 0, reps: log.reps, rir: log.rir })),
        timestamp: Date.now()
      });
    }
    const status = await db.dailyStatuses.where("dateStr").equals(today).and(d => d.profileId === profile.id).first();
    if (status) {
      if (!status.isTrainingDay && status.id) await db.dailyStatuses.update(status.id, { isTrainingDay: true });
    } else {
      await db.dailyStatuses.add({ profileId: profile.id, dateStr: today, isTrainingDay: true, timestamp: Date.now() });
    }
  };

  
  const handleRestorePredefined = async () => {
    if (!profile.id) return;
    for (const p of PREDEFINED_WORKOUTS) {
      const exists = customTemplates?.find(t => t.name === p.name);
      if (!exists) {
        await db.workoutTemplates.add({
          ...p,
          profileId: profile.id,
          timestamp: Date.now()
        });
      }
    }
  };

  const handleCopyWorkout = async (dateStr: string) => {
    if (!profile.id) return;
    const logsToCopy = allLogs?.filter(l => l.dateStr === dateStr);
    if (!logsToCopy || logsToCopy.length === 0) return;
    
    for (const log of logsToCopy) {
      await db.exerciseLogs.add({
        profileId: profile.id,
        dateStr: today,
        exerciseName: log.exerciseName,
        sets: log.sets.map(s => ({ ...s })),
        timestamp: Date.now()
      });
    }

    const status = await db.dailyStatuses.where('dateStr').equals(today).and(d => d.profileId === profile.id).first();
    if (status) {
      if (!status.isTrainingDay && status.id) await db.dailyStatuses.update(status.id, { isTrainingDay: true });
    } else {
      await db.dailyStatuses.add({ profileId: profile.id, dateStr: today, isTrainingDay: true, timestamp: Date.now() });
    }
  };

  // Find recent workout dates that are not today
  const recentWorkoutDates = useMemo(() => {
    if (!allLogs) return [];
    const dates = Array.from(new Set(allLogs.map(l => l.dateStr))).filter(d => d !== today);
    return dates.sort((a, b) => b.localeCompare(a)).slice(0, 3);
  }, [allLogs, today]);

  const totalVolume = logs?.reduce((acc, log) => {
    return acc + log.sets.reduce((setAcc, set) => setAcc + (set.weight * set.reps), 0);
  }, 0) || 0;

  return (
    <div className="p-5 space-y-5 pb-12 min-h-full">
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

      {logs && logs.length > 0 && (
        <div className="bg-m3-primary/10 rounded-3xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-m3-primary text-m3-on-primary rounded-full flex items-center justify-center">
              <Barbell size={20} weight="fill" />
            </div>
            <div>
              <p className="text-xs font-bold text-m3-primary uppercase tracking-wider">Volume Total</p>
              <p className="text-xl font-bold text-m3-on-background">{totalVolume} <span className="text-sm font-medium text-m3-on-surface-variant">kg</span></p>
            </div>
          </div>
        </div>
      )}

      <AnimatePresence>
        {isAddingExercise && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="bg-m3-surface-container-low p-5 rounded-3xl border border-m3-outline/10 shadow-sm space-y-5 mb-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-m3-on-background text-lg">Novo Exercício</h3>
                <button onClick={() => setIsAddingExercise(false)} className="p-1 rounded-full text-m3-on-surface-variant hover:bg-m3-surface-container"><X size={20} /></button>
              </div>
              
              <div className="space-y-2">
                <input type="text" list="exercise-suggestions" value={exerciseName} onChange={e => handleExerciseNameChange(e.target.value)} placeholder="Digite ou selecione..." className="w-full bg-m3-surface-container px-4 py-3.5 rounded-xl outline-none font-medium" />
                <datalist id="exercise-suggestions">
                  {pastExercises.map(ex => (
                    <option key={ex} value={ex} />
                  ))}
                </datalist>

                {/* Categories */}
                {!exerciseName && (
                  <div className="mt-2 space-y-2">
                    <p className="text-xs font-bold text-m3-on-surface-variant uppercase tracking-wider px-1">Ou escolha por grupo muscular</p>
                    {EXERCISE_CATEGORIES.map(cat => (
                      <div key={cat.name} className="bg-m3-surface-container rounded-xl overflow-hidden">
                        <button 
                          onClick={() => setExpandedCategory(expandedCategory === cat.name ? null : cat.name)}
                          className="w-full px-4 py-3 flex justify-between items-center font-bold text-sm text-m3-on-surface"
                        >
                          {cat.name}
                          {expandedCategory === cat.name ? <CaretUp size={16} /> : <CaretDown size={16} />}
                        </button>
                        {expandedCategory === cat.name && (
                          <div className="px-2 pb-2 grid grid-cols-2 gap-1.5">
                            {cat.exercises.map(ex => (
                              <button 
                                key={ex} 
                                onClick={() => handleExerciseNameChange(ex)}
                                className="bg-m3-surface-container-high px-3 py-2 rounded-lg text-xs font-medium text-left truncate hover:bg-m3-primary/10 hover:text-m3-primary transition-colors"
                              >
                                {ex}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="space-y-3 pt-2">
                <div className="grid grid-cols-4 gap-2 text-xs font-bold text-m3-on-surface-variant px-1 uppercase tracking-wider">
                  <span className="text-center">Série</span>
                  <span className="text-center">Carga</span>
                  <span className="text-center">Reps</span>
                  <span className="text-center">RIR</span>
                </div>
                {sets.map((set, i) => (
                  <div key={i} className="grid grid-cols-4 gap-2 items-center">
                    <div className="flex items-center justify-center font-bold text-m3-on-surface-variant">{i + 1}</div>
                    <input type="number" value={set.weight || ''} onChange={e => {
                      const newSets = [...sets];
                      newSets[i].weight = Number(e.target.value);
                      setSets(newSets);
                    }} placeholder="kg" className="bg-m3-surface-container px-2 py-3 rounded-xl text-center font-bold outline-none" />
                    <input type="number" value={set.reps || ''} onChange={e => {
                      const newSets = [...sets];
                      newSets[i].reps = Number(e.target.value);
                      setSets(newSets);
                    }} placeholder="0" className="bg-m3-surface-container px-2 py-3 rounded-xl text-center font-bold outline-none" />
                    <div className="flex gap-1 items-center">
                      <input type="number" value={set.rir || ''} onChange={e => {
                        const newSets = [...sets];
                        newSets[i].rir = Number(e.target.value);
                        setSets(newSets);
                      }} placeholder="-" className="bg-m3-surface-container px-2 py-3 rounded-xl text-center font-bold outline-none w-full" />
                      {sets.length > 1 && (
                        <button onClick={() => handleRemoveSet(i)} className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-full transition-colors"><X size={16} weight="bold" /></button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={handleAddSet} className="flex-1 py-3.5 rounded-xl font-bold bg-m3-surface-container hover:bg-m3-surface-container-high text-m3-on-surface transition-colors text-sm">
                  + Nova Série
                </button>
                <button onClick={handleSaveExercise} disabled={!exerciseName} className="flex-1 py-3.5 rounded-xl font-bold bg-m3-primary hover:bg-m3-primary/90 text-m3-on-primary transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed">
                  Salvar
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-4">
        {logs?.length === 0 ? (
          <div className="space-y-4">
            <div className="text-center py-10 bg-m3-surface-container-low rounded-3xl border border-m3-outline/5">
              <Barbell size={48} className="mx-auto text-m3-on-surface-variant/30 mb-3" />
              <p className="text-m3-on-surface-variant font-medium">Nenhum exercício hoje.</p>
              <button 
                onClick={() => setIsAddingExercise(true)}
                className="mt-4 px-6 py-2 bg-m3-primary/10 text-m3-primary font-bold rounded-full text-sm inline-flex items-center gap-2"
              >
                <Plus size={16} weight="bold" />
                Adicionar Exercício
              </button>
            </div>



            {recentWorkoutDates.length > 0 && (
              <div className="space-y-3 pt-4">
                <h3 className="font-bold text-m3-on-background px-1 flex items-center gap-2">
                  <ClockCounterClockwise size={18} className="text-m3-primary" />
                  Repetir treino anterior
                </h3>
                {recentWorkoutDates.map(date => {
                  const dayLogs = allLogs?.filter(l => l.dateStr === date);
                  const desc = dayLogs?.map(l => l.exerciseName).slice(0, 3).join(', ') + (dayLogs && dayLogs.length > 3 ? '...' : '');
                  return (
                    <button 
                      key={date}
                      onClick={() => handleCopyWorkout(date)}
                      className="w-full bg-m3-surface-container-low rounded-3xl p-4 border border-m3-outline/10 text-left hover:bg-m3-surface-container transition-colors group"
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold text-m3-on-surface capitalize">
                          {format(parseISO(date), "EEEE, dd/MM", { locale: ptBR })}
                        </span>
                        <Copy size={18} className="text-m3-on-surface-variant group-hover:text-m3-primary transition-colors" />
                      </div>
                      <p className="text-sm text-m3-on-surface-variant line-clamp-1">{desc}</p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          logs?.map((log) => {
            const exerciseVolume = log.sets.reduce((acc, set) => acc + (set.weight * set.reps), 0);
            return (
              <div key={log.id} className="bg-m3-surface-container-low rounded-3xl p-5 border border-m3-outline/10 shadow-sm relative space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-m3-on-background text-lg">{log.exerciseName}</h3>
                    {exerciseVolume > 0 && (
                      <p className="text-xs font-medium text-m3-on-surface-variant mt-0.5">Vol: {exerciseVolume} kg</p>
                    )}
                  </div>
                  <button onClick={() => handleRemoveExercise(log.id!)} className="p-2 text-m3-on-surface-variant hover:text-red-500 hover:bg-red-500/10 rounded-full transition-colors">
                    <Trash size={18} weight="fill" />
                  </button>
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs font-bold text-m3-on-surface-variant uppercase tracking-wider px-2 pb-1">
                    <span className="w-8 text-center">Série</span>
                    <span className="w-16 text-center">Carga</span>
                    <span className="w-16 text-center">Reps</span>
                    <span className="w-12 text-center">RIR</span>
                  </div>
                  {log.sets.map((set, i) => (
                    <div key={i} className="flex justify-between items-center text-sm px-2 py-2 bg-m3-surface-container/50 rounded-xl">
                      <span className="font-bold text-m3-on-surface-variant w-8 text-center">{i + 1}</span>
                      <span className="font-bold text-m3-on-surface w-16 text-center">{set.weight} kg</span>
                      <span className="font-bold text-m3-on-surface w-16 text-center">{set.reps}</span>
                      <span className="font-medium text-m3-on-surface-variant w-12 text-center">{set.rir !== undefined ? set.rir : '-'}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="space-y-3 pt-6 border-t border-m3-outline/10 mt-6">
        <div className="flex justify-between items-center w-full px-1">
          <h3 className="font-bold text-m3-on-background flex items-center gap-2">
            <Barbell size={18} className="text-m3-primary" />
            Treinos Pré-definidos
          </h3>
          <button onClick={() => setIsAddingTemplate(true)} className="p-1.5 bg-m3-primary/10 text-m3-primary rounded-full hover:bg-m3-primary/20">
            <Plus size={16} weight="bold" />
          </button>
        </div>
        <div className="flex gap-2 mb-2 px-1">
          <button onClick={handleRestorePredefined} className="px-3 py-1.5 bg-m3-surface-container-highest text-m3-on-surface-variant font-bold text-xs rounded-full hover:bg-m3-primary/10 hover:text-m3-primary transition-colors">
            Restaurar Treinos Padrão
          </button>
        </div>
        {[...(customTemplates || [])].map(workout => (
          <div 
            key={workout.name}
            className="w-full bg-m3-surface-container-low rounded-3xl border border-m3-outline/10 text-left overflow-hidden"
          >
            <div className="p-4 bg-m3-surface-container/30">
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-m3-on-surface">{workout.name}</span>
                  {(workout as any).id && (
                    <button 
                      onClick={() => db.workoutTemplates.delete((workout as any).id)} 
                      className="p-1 text-red-500/70 hover:text-red-500 hover:bg-red-500/10 rounded-full transition-colors"
                    >
                      <Trash size={14} weight="bold" />
                    </button>
                  )}
                </div>
                <button 
                  onClick={() => handleCopyPredefinedWorkout(workout)}
                  className="flex items-center gap-1.5 px-3 py-1 bg-m3-primary/10 text-m3-primary rounded-full text-xs font-bold hover:bg-m3-primary hover:text-m3-on-primary transition-colors shrink-0"
                >
                  <Copy size={14} weight="bold" />
                  Usar
                </button>
              </div>
              <p className="text-xs font-medium text-m3-on-surface-variant flex items-start gap-1.5">
                <Info size={14} weight="fill" className="text-m3-primary mt-0.5 shrink-0" />
                {workout.description}
              </p>
            </div>
            <div className="px-4 py-3 bg-m3-surface-container-low border-t border-m3-outline/5">
              <p className="text-xs font-bold text-m3-on-surface-variant uppercase tracking-wider mb-2">Exercícios</p>
              <div className="flex flex-wrap gap-1.5">
                {workout.exercises.map(ex => (
                  <span key={ex.name} className="px-2 py-1 bg-m3-surface-container rounded-md text-[10px] font-medium text-m3-on-surface">
                    {ex.name} ({ex.sets}x{ex.reps})
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
       </div>
      <AnimatePresence>
        {isAddingTemplate && (
          <AddWorkoutTemplateModal isOpen={isAddingTemplate} profileId={profile.id!}  
             
            onClose={() => setIsAddingTemplate(false)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}