import { getTodayStr } from "../../lib/date";
import { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, UserProfile, ExerciseLog, WorkoutRoutine } from '../../db';
import {
  Plus, X, Barbell, Trash, Copy, PencilSimple, DotsSixVertical,
  CaretLeft, CaretRight, CaretUp, CaretDown, FloppyDisk, Play
} from '@phosphor-icons/react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  horizontalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ConfirmDialog, PromptDialog } from '../ui/Dialogs';

const WEEKDAY_LABELS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

function startOfWeek(d: Date) {
  const date = new Date(d);
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - date.getDay());
  return date;
}

// ---------------- Sortable exercise card (drag to reorder today's log) ----------------
function SortableExerciseCard({ log, onEdit, onDuplicate, onDelete }: {
  log: ExerciseLog;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: log.id!.toString() });
  const style = { transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 10 : 1 };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`bg-m3-surface-container-low rounded-3xl p-4 border border-m3-outline/10 shadow-sm relative ${isDragging ? 'opacity-50' : ''}`}
    >
      <div className="flex justify-between items-start mb-3 gap-2">
        <div className="flex items-center gap-1 min-w-0">
          <div
            {...attributes}
            {...listeners}
            aria-label="Arraste para reordenar"
            className="text-m3-on-surface-variant cursor-grab active:cursor-grabbing hover:text-m3-on-background transition-colors p-1 -ml-1 touch-none shrink-0"
          >
            <DotsSixVertical size={18} weight="bold" />
          </div>
          <h3 className="font-bold text-m3-on-background text-lg truncate">{log.exerciseName}</h3>
          {log.targetReps && (
            <span className="text-[10px] font-bold text-m3-primary bg-m3-primary/10 px-2 py-0.5 rounded-full shrink-0">
              meta {log.targetReps}
            </span>
          )}
        </div>
        <div className="flex gap-0.5 shrink-0">
          <button onClick={onEdit} aria-label="Editar exercício" className="p-1.5 text-m3-on-surface-variant hover:text-m3-primary hover:bg-m3-primary/10 rounded-full transition-colors">
            <PencilSimple size={16} />
          </button>
          <button onClick={onDuplicate} aria-label="Duplicar exercício" className="p-1.5 text-m3-on-surface-variant hover:text-m3-primary hover:bg-m3-primary/10 rounded-full transition-colors">
            <Copy size={16} />
          </button>
          <button onClick={onDelete} aria-label="Excluir exercício" className="p-1.5 text-m3-on-surface-variant hover:text-red-500 hover:bg-red-500/10 rounded-full transition-colors">
            <Trash size={16} weight="fill" />
          </button>
        </div>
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
    </motion.div>
  );
}

// ---------------- Sortable routine chip (horizontal, drag to reorder saved routines) ----------------
function SortableRoutineChip({ routine, onFollow, onEdit, onDelete }: {
  routine: WorkoutRoutine;
  onFollow: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: `routine-${routine.id}` });
  const style = { transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 10 : 1 };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`shrink-0 w-40 bg-m3-surface-container-low rounded-2xl p-3 border border-m3-outline/10 shadow-sm ${isDragging ? 'opacity-50' : ''}`}
    >
      <div className="flex items-start justify-between mb-2">
        <div {...attributes} {...listeners} aria-label="Arraste para reordenar" className="text-m3-on-surface-variant/60 cursor-grab active:cursor-grabbing p-0.5 -ml-0.5 touch-none">
          <DotsSixVertical size={14} weight="bold" />
        </div>
        <div className="flex gap-0.5">
          <button onClick={onEdit} aria-label="Editar treino" className="p-1 text-m3-on-surface-variant hover:text-m3-primary rounded-full transition-colors">
            <PencilSimple size={13} />
          </button>
          <button onClick={onDelete} aria-label="Excluir treino" className="p-1 text-m3-on-surface-variant hover:text-red-500 rounded-full transition-colors">
            <Trash size={13} />
          </button>
        </div>
      </div>
      <h4 className="font-bold text-m3-on-background text-sm truncate mb-0.5">{routine.name}</h4>
      <p className="text-[11px] text-m3-on-surface-variant mb-2.5">
        {routine.exercises.length} {routine.exercises.length === 1 ? 'exercício' : 'exercícios'}
      </p>
      <button onClick={onFollow} className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-m3-primary text-m3-on-primary font-bold text-xs transition-transform active:scale-[0.97]">
        <Play size={13} weight="fill" /> Seguir
      </button>
    </div>
  );
}

export function WorkoutTab({ profile }: { profile: UserProfile }) {
  const todayStr = getTodayStr();
  const [weekAnchor, setWeekAnchor] = useState(() => startOfWeek(new Date()));
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const selectedDateStr = getTodayStr(selectedDate);
  const isViewingToday = selectedDateStr === todayStr;

  const [isAddingExercise, setIsAddingExercise] = useState(false);
  const [editingLogId, setEditingLogId] = useState<number | null>(null);
  const [exerciseName, setExerciseName] = useState('');
  const [sets, setSets] = useState<{ weight: number; reps: number; rir?: number }[]>([{ weight: 0, reps: 0 }]);
  const [deletingLogId, setDeletingLogId] = useState<number | null>(null);

  const [showRoutineEditor, setShowRoutineEditor] = useState(false);
  const [editingRoutine, setEditingRoutine] = useState<WorkoutRoutine | null>(null);
  const [routineName, setRoutineName] = useState('');
  const [routineExercises, setRoutineExercises] = useState<{ id: string; name: string; sets: number; targetReps?: string }[]>([]);
  const [deletingRoutineId, setDeletingRoutineId] = useState<number | null>(null);
  const [followingRoutine, setFollowingRoutine] = useState<WorkoutRoutine | null>(null);
  const [showSavePrompt, setShowSavePrompt] = useState(false);

  const logs = useLiveQuery(() => db.exerciseLogs.where({ profileId: profile.id!, dateStr: selectedDateStr }).toArray(), [profile.id, selectedDateStr]);
  const allLogs = useLiveQuery(() => db.exerciseLogs.where('profileId').equals(profile.id!).toArray(), [profile.id]);
  const routines = useLiveQuery(() => db.routines.where({ profileId: profile.id! }).toArray(), [profile.id]);

  const pastExercises = useMemo(() => Array.from(new Set(allLogs?.map(l => l.exerciseName) || [])), [allLogs]);
  const loggedDates = useMemo(() => new Set(allLogs?.map(l => l.dateStr)), [allLogs]);

  const sortedLogs = useMemo(() => [...(logs || [])].sort((a, b) => (a.order || 0) - (b.order || 0)), [logs]);
  const sortedRoutines = useMemo(() => [...(routines || [])].sort((a, b) => (a.order || 0) - (b.order || 0)), [routines]);

  const weekDates = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekAnchor);
    d.setDate(d.getDate() + i);
    return d;
  }), [weekAnchor]);

  const exerciseSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
  const routineSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // ---------- Week navigation ----------
  const goPrevWeek = () => setWeekAnchor(d => { const nd = new Date(d); nd.setDate(nd.getDate() - 7); return nd; });
  const goNextWeek = () => setWeekAnchor(d => { const nd = new Date(d); nd.setDate(nd.getDate() + 7); return nd; });
  const selectDate = (d: Date) => {
    setSelectedDate(d);
    setIsAddingExercise(false);
    setEditingLogId(null);
  };

  // ---------- Exercise log CRUD ----------
  const resetForm = () => {
    setExerciseName('');
    setSets([{ weight: 0, reps: 0 }]);
    setIsAddingExercise(false);
    setEditingLogId(null);
  };

  const handleOpenAdd = () => {
    setEditingLogId(null);
    setExerciseName('');
    setSets([{ weight: 0, reps: 0 }]);
    setIsAddingExercise(true);
  };

  const handleAddSet = () => setSets([...sets, { weight: 0, reps: 0 }]);
  const handleRemoveSet = (index: number) => setSets(sets.filter((_, i) => i !== index));

  const markTrainingDay = async (dateStr: string) => {
    if (!profile.id) return;
    const status = await db.dailyStatus.where('dateStr').equals(dateStr).and(d => d.profileId === profile.id).first();
    if (status) {
      if (!status.isTrainingDay && status.id) await db.dailyStatus.update(status.id, { isTrainingDay: true });
    } else {
      await db.dailyStatus.add({ profileId: profile.id, dateStr, isTrainingDay: true, timestamp: Date.now() });
    }
  };

  const handleSaveExercise = async () => {
    const trimmedName = exerciseName.trim();
    if (!trimmedName || !profile.id) return;
    const cleanSets = sets.filter(s => s.weight > 0 || s.reps > 0);

    if (editingLogId) {
      await db.exerciseLogs.update(editingLogId, { exerciseName: trimmedName, sets: cleanSets });
    } else {
      await db.exerciseLogs.add({
        profileId: profile.id,
        dateStr: selectedDateStr,
        exerciseName: trimmedName,
        sets: cleanSets,
        timestamp: Date.now(),
        order: sortedLogs.length
      });
      await markTrainingDay(selectedDateStr);
    }
    resetForm();
  };

  const startEdit = (log: ExerciseLog) => {
    setEditingLogId(log.id!);
    setExerciseName(log.exerciseName);
    setSets(log.sets.length ? log.sets.map(s => ({ ...s })) : [{ weight: 0, reps: 0 }]);
    setIsAddingExercise(true);
  };

  const handleDuplicateExercise = async (log: ExerciseLog) => {
    if (!profile.id) return;
    await db.exerciseLogs.add({
      profileId: profile.id,
      dateStr: selectedDateStr,
      exerciseName: log.exerciseName,
      sets: log.sets.map(s => ({ ...s })),
      timestamp: Date.now(),
      order: sortedLogs.length,
      targetReps: log.targetReps
    });
  };

  const handleRemoveExercise = async (id: number) => {
    await db.exerciseLogs.delete(id);
  };

  const handleExerciseNameChange = (name: string) => {
    setExerciseName(name);
    if (editingLogId || !name.trim()) return;
    const pastLog = allLogs?.slice().reverse().find(l => l.exerciseName.toLowerCase() === name.trim().toLowerCase());
    if (pastLog) setSets(pastLog.sets.map(s => ({ ...s })));
  };

  const handleExerciseDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = sortedLogs.findIndex(l => l.id!.toString() === active.id);
      const newIndex = sortedLogs.findIndex(l => l.id!.toString() === over.id);
      const reordered = arrayMove(sortedLogs, oldIndex, newIndex);
      await db.transaction('rw', db.exerciseLogs, async () => {
        await Promise.all(
          reordered.map((log, i) => (log.id ? db.exerciseLogs.update(log.id, { order: i }) : Promise.resolve()))
        );
      });
    }
  };

  // ---------- Routine CRUD ----------
  const openNewRoutine = () => {
    setEditingRoutine(null);
    setRoutineName('');
    setRoutineExercises([{ id: crypto.randomUUID(), name: '', sets: 3, targetReps: '' }]);
    setShowRoutineEditor(true);
  };

  const openEditRoutine = (routine: WorkoutRoutine) => {
    setEditingRoutine(routine);
    setRoutineName(routine.name);
    setRoutineExercises(routine.exercises.map(e => ({ ...e })));
    setShowRoutineEditor(true);
  };

  const addRoutineExerciseRow = () => setRoutineExercises([...routineExercises, { id: crypto.randomUUID(), name: '', sets: 3, targetReps: '' }]);
  const removeRoutineExerciseRow = (id: string) => setRoutineExercises(routineExercises.filter(e => e.id !== id));
  const updateRoutineExerciseRow = (id: string, patch: Partial<{ name: string; sets: number; targetReps: string }>) => {
    setRoutineExercises(routineExercises.map(e => e.id === id ? { ...e, ...patch } : e));
  };
  const moveRoutineExerciseRow = (index: number, dir: -1 | 1) => {
    const newIndex = index + dir;
    if (newIndex < 0 || newIndex >= routineExercises.length) return;
    const copy = [...routineExercises];
    [copy[index], copy[newIndex]] = [copy[newIndex], copy[index]];
    setRoutineExercises(copy);
  };

  const handleSaveRoutine = async () => {
    const trimmedName = routineName.trim();
    if (!profile.id || !trimmedName) return;
    const cleanExercises = routineExercises
      .filter(e => e.name.trim())
      .map(e => ({ ...e, name: e.name.trim(), sets: e.sets || 1 }));
    if (cleanExercises.length === 0) return;

    if (editingRoutine?.id) {
      await db.routines.update(editingRoutine.id, { name: trimmedName, exercises: cleanExercises });
    } else {
      await db.routines.add({
        profileId: profile.id,
        name: trimmedName,
        exercises: cleanExercises,
        order: sortedRoutines.length,
        timestamp: Date.now()
      });
    }
    setShowRoutineEditor(false);
  };

  const handleDeleteRoutine = async () => {
    if (deletingRoutineId) {
      await db.routines.delete(deletingRoutineId);
      setDeletingRoutineId(null);
    }
  };

  const handleFollowRoutine = async () => {
    if (!followingRoutine || !profile.id) return;
    let orderCursor = sortedLogs.length;
    for (const ex of followingRoutine.exercises) {
      await db.exerciseLogs.add({
        profileId: profile.id,
        dateStr: selectedDateStr,
        exerciseName: ex.name,
        sets: Array.from({ length: Math.max(1, ex.sets) }, () => ({ weight: 0, reps: 0 })),
        timestamp: Date.now(),
        order: orderCursor++,
        targetReps: ex.targetReps
      });
    }
    await markTrainingDay(selectedDateStr);
    setFollowingRoutine(null);
  };

  const handleRoutineDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = sortedRoutines.findIndex(r => `routine-${r.id}` === active.id);
      const newIndex = sortedRoutines.findIndex(r => `routine-${r.id}` === over.id);
      const reordered = arrayMove(sortedRoutines, oldIndex, newIndex);
      await db.transaction('rw', db.routines, async () => {
        await Promise.all(
          reordered.map((routine, i) => (routine.id ? db.routines.update(routine.id, { order: i }) : Promise.resolve()))
        );
      });
    }
  };

  const handleSaveTodayAsRoutine = async (name: string) => {
    const trimmedName = name.trim();
    if (!profile.id || !trimmedName || sortedLogs.length === 0) { setShowSavePrompt(false); return; }
    const exercises = sortedLogs.map(l => ({ id: crypto.randomUUID(), name: l.exerciseName, sets: l.sets.length || 1 }));
    await db.routines.add({
      profileId: profile.id,
      name: trimmedName,
      exercises,
      order: sortedRoutines.length,
      timestamp: Date.now()
    });
    setShowSavePrompt(false);
  };

  return (
    <div className="p-4 space-y-5 pb-12 min-h-full">
      <header className="pt-2 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-m3-on-background tracking-tight">Treino</h1>
          <p className="text-m3-on-surface-variant font-medium mt-1 capitalize">
            {format(selectedDate, "EEEE, d 'de' MMMM", { locale: ptBR })}
          </p>
        </div>
        <button onClick={handleOpenAdd} aria-label="Adicionar exercício" className="w-10 h-10 bg-m3-primary text-m3-on-primary rounded-full flex items-center justify-center shadow-sm">
          <Plus size={20} weight="bold" />
        </button>
      </header>

      {/* Mini week calendar */}
      <div className="bg-m3-surface-container-low rounded-3xl p-3 border border-m3-outline/10 shadow-sm">
        <div className="flex items-center justify-between mb-2 px-1">
          <button onClick={goPrevWeek} aria-label="Semana anterior" className="p-1.5 text-m3-on-surface-variant hover:bg-m3-surface-container-high rounded-full transition-colors">
            <CaretLeft size={18} weight="bold" />
          </button>
          <span className="text-xs font-bold uppercase tracking-wide text-m3-on-surface-variant">
            {format(weekDates[0], "d MMM", { locale: ptBR })} - {format(weekDates[6], "d MMM", { locale: ptBR })}
          </span>
          <button onClick={goNextWeek} aria-label="Próxima semana" className="p-1.5 text-m3-on-surface-variant hover:bg-m3-surface-container-high rounded-full transition-colors">
            <CaretRight size={18} weight="bold" />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {weekDates.map((d, i) => {
            const dStr = getTodayStr(d);
            const isSelected = dStr === selectedDateStr;
            const isToday = dStr === todayStr;
            const hasLog = loggedDates.has(dStr);
            return (
              <button
                key={dStr}
                onClick={() => selectDate(d)}
                className={`flex flex-col items-center gap-1 py-2 rounded-2xl transition-colors ${
                  isSelected
                    ? 'bg-m3-primary text-m3-on-primary shadow-sm'
                    : isToday
                      ? 'bg-m3-surface-container-high text-m3-on-background'
                      : 'text-m3-on-surface-variant hover:bg-m3-surface-container-high'
                }`}
              >
                <span className="text-[10px] font-bold uppercase">{WEEKDAY_LABELS[i]}</span>
                <span className="text-sm font-bold">{d.getDate()}</span>
                <span className={`w-1 h-1 rounded-full ${hasLog ? (isSelected ? 'bg-m3-on-primary' : 'bg-m3-primary') : 'bg-transparent'}`} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Saved routines / templates */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-bold text-m3-on-surface-variant uppercase tracking-wide">Meus Treinos</h2>
          <div className="flex gap-1">
            {sortedLogs.length > 0 && (
              <button onClick={() => setShowSavePrompt(true)} title="Salvar como modelo" aria-label="Salvar como modelo" className="p-1.5 text-m3-on-surface-variant hover:text-m3-primary hover:bg-m3-primary/10 rounded-full transition-colors">
                <FloppyDisk size={16} />
              </button>
            )}
            <button onClick={openNewRoutine} aria-label="Novo treino" className="p-1.5 text-m3-on-surface-variant hover:text-m3-primary hover:bg-m3-primary/10 rounded-full transition-colors">
              <Plus size={16} weight="bold" />
            </button>
          </div>
        </div>

        {sortedRoutines.length === 0 ? (
          <div className="text-center py-6 bg-m3-surface-container-low rounded-2xl border border-m3-outline/5 text-sm text-m3-on-surface-variant px-4">
            Nenhum treino salvo ainda. Crie um modelo para só seguir depois.
          </div>
        ) : (
          <DndContext sensors={routineSensors} collisionDetection={closestCenter} onDragEnd={handleRoutineDragEnd}>
            <SortableContext items={sortedRoutines.map(r => `routine-${r.id}`)} strategy={horizontalListSortingStrategy}>
              <div className="flex gap-2.5 overflow-x-auto pb-1 -mx-1 px-1">
                {sortedRoutines.map(r => (
                  <SortableRoutineChip
                    key={r.id}
                    routine={r}
                    onFollow={() => setFollowingRoutine(r)}
                    onEdit={() => openEditRoutine(r)}
                    onDelete={() => setDeletingRoutineId(r.id!)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>

      {/* Add / Edit exercise form */}
      <AnimatePresence>
        {isAddingExercise && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="bg-m3-surface-container-low p-4 rounded-3xl border border-m3-outline/10 shadow-sm space-y-4 mb-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-m3-on-background">{editingLogId ? 'Editar Exercício' : 'Novo Exercício'}</h3>
                <button onClick={resetForm} aria-label="Fechar formulário" className="p-1 rounded-full text-m3-on-surface-variant hover:bg-m3-surface-container"><X size={16} /></button>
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
                    <input type="number" inputMode="decimal" min="0" step="0.5" value={set.weight || ''} onChange={e => {
                      const newSets = [...sets];
                      newSets[i].weight = Number(e.target.value);
                      setSets(newSets);
                    }} placeholder="0" className="bg-m3-surface-container px-2 py-2 rounded-xl text-center outline-none" />
                    <input type="number" inputMode="numeric" min="0" step="1" value={set.reps || ''} onChange={e => {
                      const newSets = [...sets];
                      newSets[i].reps = Number(e.target.value);
                      setSets(newSets);
                    }} placeholder="0" className="bg-m3-surface-container px-2 py-2 rounded-xl text-center outline-none" />
                    <div className="flex gap-1 items-center">
                      <input type="number" inputMode="numeric" min="0" step="1" value={set.rir ?? ''} onChange={e => {
                        const val = e.target.value;
                        const newSets = [...sets];
                        newSets[i].rir = val === '' ? undefined : Number(val);
                        setSets(newSets);
                      }} placeholder="-" className="bg-m3-surface-container px-2 py-2 rounded-xl text-center outline-none w-full" />
                      {sets.length > 1 && (
                        <button onClick={() => handleRemoveSet(i)} aria-label="Remover série" className="p-1 text-red-500"><X size={14} /></button>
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

      {/* Today's / selected day's exercise log, reorderable */}
      <div className="space-y-4">
        {sortedLogs.length === 0 ? (
          <div className="text-center py-10 bg-m3-surface-container-low rounded-3xl border border-m3-outline/5">
            <Barbell size={48} className="mx-auto text-m3-on-surface-variant/30 mb-2" />
            <p className="text-m3-on-surface-variant font-medium">
              {isViewingToday ? 'Nenhum exercício hoje.' : 'Nenhum exercício nesse dia.'}
            </p>
          </div>
        ) : (
          <DndContext sensors={exerciseSensors} collisionDetection={closestCenter} onDragEnd={handleExerciseDragEnd}>
            <SortableContext items={sortedLogs.map(l => l.id!.toString())} strategy={verticalListSortingStrategy}>
              <AnimatePresence mode="popLayout">
                {sortedLogs.map(log => (
                  <SortableExerciseCard
                    key={log.id}
                    log={log}
                    onEdit={() => startEdit(log)}
                    onDuplicate={() => handleDuplicateExercise(log)}
                    onDelete={() => setDeletingLogId(log.id!)}
                  />
                ))}
              </AnimatePresence>
            </SortableContext>
          </DndContext>
        )}
      </div>

      {/* Routine editor modal */}
      {document.getElementById('portal-root') && createPortal(
        <AnimatePresence>
          {showRoutineEditor && (
            <div className="absolute inset-0 z-[100] flex items-end sm:items-center justify-center p-4 pointer-events-auto">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowRoutineEditor(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
              <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
                className="relative w-full max-w-md bg-m3-surface rounded-2xl p-5 shadow-2xl z-10 max-h-[85vh] overflow-y-auto"
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold text-m3-on-background">{editingRoutine ? 'Editar Treino' : 'Novo Treino'}</h3>
                  <button onClick={() => setShowRoutineEditor(false)} aria-label="Fechar" className="p-1.5 bg-m3-surface-container rounded-full text-m3-on-surface-variant">
                    <X size={20} weight="bold" />
                  </button>
                </div>

                <input
                  type="text"
                  value={routineName}
                  onChange={e => setRoutineName(e.target.value)}
                  placeholder="Nome do treino (ex: Upper A)"
                  className="w-full bg-m3-surface-container text-m3-on-background rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-m3-primary mb-4"
                  autoFocus
                />

                <div className="space-y-2 mb-4">
                  {routineExercises.map((ex, i) => (
                    <div key={ex.id} className="bg-m3-surface-container-low rounded-xl p-3 border border-m3-outline/10">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="flex flex-col shrink-0">
                          <button onClick={() => moveRoutineExerciseRow(i, -1)} disabled={i === 0} aria-label="Mover para cima" className="text-m3-on-surface-variant disabled:opacity-20">
                            <CaretUp size={14} weight="bold" />
                          </button>
                          <button onClick={() => moveRoutineExerciseRow(i, 1)} disabled={i === routineExercises.length - 1} aria-label="Mover para baixo" className="text-m3-on-surface-variant disabled:opacity-20">
                            <CaretDown size={14} weight="bold" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={ex.name}
                          onChange={e => updateRoutineExerciseRow(ex.id, { name: e.target.value })}
                          placeholder="Ex: Supino Reto"
                          className="flex-1 bg-m3-surface-container px-3 py-2 rounded-lg text-sm outline-none min-w-0"
                        />
                        <button onClick={() => removeRoutineExerciseRow(ex.id)} aria-label="Remover exercício" className="p-1 text-m3-on-surface-variant hover:text-red-500 shrink-0">
                          <X size={16} />
                        </button>
                      </div>
                      <div className="flex gap-2 pl-6">
                        <div className="flex-1">
                          <label className="text-[10px] font-medium text-m3-on-surface-variant">Séries</label>
                          <input
                            type="number"
                            inputMode="numeric"
                            min="1"
                            step="1"
                            value={ex.sets || ''}
                            onChange={e => updateRoutineExerciseRow(ex.id, { sets: Number(e.target.value) })}
                            placeholder="3"
                            className="w-full bg-m3-surface-container px-2 py-1.5 rounded-lg text-sm text-center outline-none"
                          />
                        </div>
                        <div className="flex-1">
                          <label className="text-[10px] font-medium text-m3-on-surface-variant">Reps alvo</label>
                          <input
                            type="text"
                            value={ex.targetReps || ''}
                            onChange={e => updateRoutineExerciseRow(ex.id, { targetReps: e.target.value })}
                            placeholder="8-12"
                            className="w-full bg-m3-surface-container px-2 py-1.5 rounded-lg text-sm text-center outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <button onClick={addRoutineExerciseRow} className="w-full py-2.5 rounded-xl font-bold bg-m3-surface-container hover:bg-m3-surface-container-high text-m3-on-surface transition-colors text-sm mb-4">
                  + Exercício
                </button>

                <div className="flex gap-3">
                  <button onClick={() => setShowRoutineEditor(false)} className="flex-1 py-3 bg-m3-surface-container text-m3-on-surface rounded-full font-bold transition-colors hover:bg-m3-surface-container-high">
                    Cancelar
                  </button>
                  <button
                    onClick={handleSaveRoutine}
                    disabled={!routineName.trim() || routineExercises.every(e => !e.name.trim())}
                    className="flex-1 py-3 bg-m3-primary text-m3-on-primary rounded-full font-bold disabled:opacity-50 transition-transform active:scale-[0.98]"
                  >
                    Salvar
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.getElementById('portal-root')!
      )}

      {/* Confirm: follow routine */}
      <ConfirmDialog
        isOpen={!!followingRoutine}
        title={`Seguir "${followingRoutine?.name}"?`}
        message={`Isso adiciona ${followingRoutine?.exercises.length || 0} exercícios ao dia selecionado, prontos para você preencher.`}
        confirmText="Seguir"
        cancelText="Cancelar"
        isDestructive={false}
        onConfirm={handleFollowRoutine}
        onCancel={() => setFollowingRoutine(null)}
      />

      {/* Confirm: delete exercise */}
      <ConfirmDialog
        isOpen={!!deletingLogId}
        title="Excluir Exercício?"
        message="Esta ação não pode ser desfeita."
        confirmText="Excluir"
        cancelText="Cancelar"
        isDestructive
        onConfirm={async () => { if (deletingLogId) { await handleRemoveExercise(deletingLogId); setDeletingLogId(null); } }}
        onCancel={() => setDeletingLogId(null)}
      />

      {/* Confirm: delete routine */}
      <ConfirmDialog
        isOpen={!!deletingRoutineId}
        title="Excluir Treino?"
        message="O modelo salvo será removido. Isso não afeta exercícios já registrados."
        confirmText="Excluir"
        cancelText="Cancelar"
        isDestructive
        onConfirm={handleDeleteRoutine}
        onCancel={() => setDeletingRoutineId(null)}
      />

      {/* Prompt: save today as routine */}
      <PromptDialog
        isOpen={showSavePrompt}
        title="Salvar como Modelo"
        message="Nome do treino (ex: Push Day):"
        initialValue=""
        placeholder="Nome do treino"
        onConfirm={handleSaveTodayAsRoutine}
        onCancel={() => setShowSavePrompt(false)}
      />
    </div>
  );
}
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - date.getDay());
  return date;
}

// ---------------- Sortable exercise card (drag to reorder today's log) ----------------
function SortableExerciseCard({ log, onEdit, onDuplicate, onDelete }: {
  log: ExerciseLog;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: log.id!.toString() });
  const style = { transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 10 : 1 };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`bg-m3-surface-container-low rounded-3xl p-4 border border-m3-outline/10 shadow-sm relative ${isDragging ? 'opacity-50' : ''}`}
    >
      <div className="flex justify-between items-start mb-3 gap-2">
        <div className="flex items-center gap-1 min-w-0">
          <div
            {...attributes}
            {...listeners}
            className="text-m3-on-surface-variant cursor-grab active:cursor-grabbing hover:text-m3-on-background transition-colors p-1 -ml-1 touch-none shrink-0"
          >
            <DotsSixVertical size={18} weight="bold" />
          </div>
          <h3 className="font-bold text-m3-on-background text-lg truncate">{log.exerciseName}</h3>
          {log.targetReps && (
            <span className="text-[10px] font-bold text-m3-primary bg-m3-primary/10 px-2 py-0.5 rounded-full shrink-0">
              meta {log.targetReps}
            </span>
          )}
        </div>
        <div className="flex gap-0.5 shrink-0">
          <button onClick={onEdit} className="p-1.5 text-m3-on-surface-variant hover:text-m3-primary hover:bg-m3-primary/10 rounded-full transition-colors">
            <PencilSimple size={16} />
          </button>
          <button onClick={onDuplicate} className="p-1.5 text-m3-on-surface-variant hover:text-m3-primary hover:bg-m3-primary/10 rounded-full transition-colors">
            <Copy size={16} />
          </button>
          <button onClick={onDelete} className="p-1.5 text-m3-on-surface-variant hover:text-red-500 hover:bg-red-500/10 rounded-full transition-colors">
            <Trash size={16} weight="fill" />
          </button>
        </div>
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
    </motion.div>
  );
}

// ---------------- Sortable routine chip (horizontal, drag to reorder saved routines) ----------------
function SortableRoutineChip({ routine, onFollow, onEdit, onDelete }: {
  routine: WorkoutRoutine;
  onFollow: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: `routine-${routine.id}` });
  const style = { transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 10 : 1 };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`shrink-0 w-40 bg-m3-surface-container-low rounded-2xl p-3 border border-m3-outline/10 shadow-sm ${isDragging ? 'opacity-50' : ''}`}
    >
      <div className="flex items-start justify-between mb-2">
        <div {...attributes} {...listeners} className="text-m3-on-surface-variant/60 cursor-grab active:cursor-grabbing p-0.5 -ml-0.5 touch-none">
          <DotsSixVertical size={14} weight="bold" />
        </div>
        <div className="flex gap-0.5">
          <button onClick={onEdit} className="p-1 text-m3-on-surface-variant hover:text-m3-primary rounded-full transition-colors">
            <PencilSimple size={13} />
          </button>
          <button onClick={onDelete} className="p-1 text-m3-on-surface-variant hover:text-red-500 rounded-full transition-colors">
            <Trash size={13} />
          </button>
        </div>
      </div>
      <h4 className="font-bold text-m3-on-background text-sm truncate mb-0.5">{routine.name}</h4>
      <p className="text-[11px] text-m3-on-surface-variant mb-2.5">
        {routine.exercises.length} {routine.exercises.length === 1 ? 'exercício' : 'exercícios'}
      </p>
      <button onClick={onFollow} className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-m3-primary text-m3-on-primary font-bold text-xs transition-transform active:scale-[0.97]">
        <Play size={13} weight="fill" /> Seguir
      </button>
    </div>
  );
}

export function WorkoutTab({ profile }: { profile: UserProfile }) {
  const todayStr = getTodayStr();
  const [weekAnchor, setWeekAnchor] = useState(() => startOfWeek(new Date()));
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const selectedDateStr = getTodayStr(selectedDate);
  const isViewingToday = selectedDateStr === todayStr;

  const [isAddingExercise, setIsAddingExercise] = useState(false);
  const [editingLogId, setEditingLogId] = useState<number | null>(null);
  const [exerciseName, setExerciseName] = useState('');
  const [sets, setSets] = useState<{ weight: number; reps: number; rir?: number }[]>([{ weight: 0, reps: 0 }]);
  const [deletingLogId, setDeletingLogId] = useState<number | null>(null);

  const [showRoutineEditor, setShowRoutineEditor] = useState(false);
  const [editingRoutine, setEditingRoutine] = useState<WorkoutRoutine | null>(null);
  const [routineName, setRoutineName] = useState('');
  const [routineExercises, setRoutineExercises] = useState<{ id: string; name: string; sets: number; targetReps?: string }[]>([]);
  const [deletingRoutineId, setDeletingRoutineId] = useState<number | null>(null);
  const [followingRoutine, setFollowingRoutine] = useState<WorkoutRoutine | null>(null);
  const [showSavePrompt, setShowSavePrompt] = useState(false);

  const logs = useLiveQuery(() => db.exerciseLogs.where({ profileId: profile.id!, dateStr: selectedDateStr }).toArray(), [profile.id, selectedDateStr]);
  const allLogs = useLiveQuery(() => db.exerciseLogs.where('profileId').equals(profile.id!).toArray(), [profile.id]);
  const routines = useLiveQuery(() => db.routines.where({ profileId: profile.id! }).toArray(), [profile.id]);

  const pastExercises = Array.from(new Set(allLogs?.map(l => l.exerciseName) || []));
  const loggedDates = useMemo(() => new Set(allLogs?.map(l => l.dateStr)), [allLogs]);

  const sortedLogs = useMemo(() => [...(logs || [])].sort((a, b) => (a.order || 0) - (b.order || 0)), [logs]);
  const sortedRoutines = useMemo(() => [...(routines || [])].sort((a, b) => (a.order || 0) - (b.order || 0)), [routines]);

  const weekDates = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekAnchor);
    d.setDate(d.getDate() + i);
    return d;
  }), [weekAnchor]);

  const exerciseSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
  const routineSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // ---------- Week navigation ----------
  const goPrevWeek = () => setWeekAnchor(d => { const nd = new Date(d); nd.setDate(nd.getDate() - 7); return nd; });
  const goNextWeek = () => setWeekAnchor(d => { const nd = new Date(d); nd.setDate(nd.getDate() + 7); return nd; });
  const selectDate = (d: Date) => {
    setSelectedDate(d);
    setIsAddingExercise(false);
    setEditingLogId(null);
  };

  // ---------- Exercise log CRUD ----------
  const resetForm = () => {
    setExerciseName('');
    setSets([{ weight: 0, reps: 0 }]);
    setIsAddingExercise(false);
    setEditingLogId(null);
  };

  const handleOpenAdd = () => {
    setEditingLogId(null);
    setExerciseName('');
    setSets([{ weight: 0, reps: 0 }]);
    setIsAddingExercise(true);
  };

  const handleAddSet = () => setSets([...sets, { weight: 0, reps: 0 }]);
  const handleRemoveSet = (index: number) => setSets(sets.filter((_, i) => i !== index));

  const markTrainingDay = async (dateStr: string) => {
    if (!profile.id) return;
    const status = await db.dailyStatus.where('dateStr').equals(dateStr).and(d => d.profileId === profile.id).first();
    if (status) {
      if (!status.isTrainingDay && status.id) await db.dailyStatus.update(status.id, { isTrainingDay: true });
    } else {
      await db.dailyStatus.add({ profileId: profile.id, dateStr, isTrainingDay: true, timestamp: Date.now() });
    }
  };

  const handleSaveExercise = async () => {
    if (!exerciseName.trim() || !profile.id) return;
    const cleanSets = sets.filter(s => s.weight > 0 || s.reps > 0);

    if (editingLogId) {
      await db.exerciseLogs.update(editingLogId, { exerciseName, sets: cleanSets });
    } else {
      await db.exerciseLogs.add({
        profileId: profile.id,
        dateStr: selectedDateStr,
        exerciseName,
        sets: cleanSets,
        timestamp: Date.now(),
        order: sortedLogs.length
      });
      await markTrainingDay(selectedDateStr);
    }
    resetForm();
  };

  const startEdit = (log: ExerciseLog) => {
    setEditingLogId(log.id!);
    setExerciseName(log.exerciseName);
    setSets(log.sets.length ? log.sets.map(s => ({ ...s })) : [{ weight: 0, reps: 0 }]);
    setIsAddingExercise(true);
  };

  const handleDuplicateExercise = async (log: ExerciseLog) => {
    if (!profile.id) return;
    await db.exerciseLogs.add({
      profileId: profile.id,
      dateStr: selectedDateStr,
      exerciseName: log.exerciseName,
      sets: log.sets.map(s => ({ ...s })),
      timestamp: Date.now(),
      order: sortedLogs.length,
      targetReps: log.targetReps
    });
  };

  const handleRemoveExercise = async (id: number) => {
    await db.exerciseLogs.delete(id);
  };

  const handleExerciseNameChange = (name: string) => {
    setExerciseName(name);
    if (editingLogId) return;
    const pastLog = allLogs?.slice().reverse().find(l => l.exerciseName.toLowerCase() === name.toLowerCase());
    if (pastLog) setSets(pastLog.sets.map(s => ({ ...s })));
  };

  const handleExerciseDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = sortedLogs.findIndex(l => l.id!.toString() === active.id);
      const newIndex = sortedLogs.findIndex(l => l.id!.toString() === over.id);
      const reordered = arrayMove(sortedLogs, oldIndex, newIndex);
      for (let i = 0; i < reordered.length; i++) {
        if (reordered[i].id) await db.exerciseLogs.update(reordered[i].id!, { order: i });
      }
    }
  };

  // ---------- Routine CRUD ----------
  const openNewRoutine = () => {
    setEditingRoutine(null);
    setRoutineName('');
    setRoutineExercises([{ id: crypto.randomUUID(), name: '', sets: 3, targetReps: '' }]);
    setShowRoutineEditor(true);
  };

  const openEditRoutine = (routine: WorkoutRoutine) => {
    setEditingRoutine(routine);
    setRoutineName(routine.name);
    setRoutineExercises(routine.exercises.map(e => ({ ...e })));
    setShowRoutineEditor(true);
  };

  const addRoutineExerciseRow = () => setRoutineExercises([...routineExercises, { id: crypto.randomUUID(), name: '', sets: 3, targetReps: '' }]);
  const removeRoutineExerciseRow = (id: string) => setRoutineExercises(routineExercises.filter(e => e.id !== id));
  const updateRoutineExerciseRow = (id: string, patch: Partial<{ name: string; sets: number; targetReps: string }>) => {
    setRoutineExercises(routineExercises.map(e => e.id === id ? { ...e, ...patch } : e));
  };
  const moveRoutineExerciseRow = (index: number, dir: -1 | 1) => {
    const newIndex = index + dir;
    if (newIndex < 0 || newIndex >= routineExercises.length) return;
    const copy = [...routineExercises];
    [copy[index], copy[newIndex]] = [copy[newIndex], copy[index]];
    setRoutineExercises(copy);
  };

  const handleSaveRoutine = async () => {
    if (!profile.id || !routineName.trim()) return;
    const cleanExercises = routineExercises.filter(e => e.name.trim()).map(e => ({ ...e, sets: e.sets || 1 }));
    if (cleanExercises.length === 0) return;

    if (editingRoutine?.id) {
      await db.routines.update(editingRoutine.id, { name: routineName, exercises: cleanExercises });
    } else {
      await db.routines.add({
        profileId: profile.id,
        name: routineName,
        exercises: cleanExercises,
        order: sortedRoutines.length,
        timestamp: Date.now()
      });
    }
    setShowRoutineEditor(false);
  };

  const handleDeleteRoutine = async () => {
    if (deletingRoutineId) {
      await db.routines.delete(deletingRoutineId);
      setDeletingRoutineId(null);
    }
  };

  const handleFollowRoutine = async () => {
    if (!followingRoutine || !profile.id) return;
    let orderCursor = sortedLogs.length;
    for (const ex of followingRoutine.exercises) {
      await db.exerciseLogs.add({
        profileId: profile.id,
        dateStr: selectedDateStr,
        exerciseName: ex.name,
        sets: Array.from({ length: Math.max(1, ex.sets) }, () => ({ weight: 0, reps: 0 })),
        timestamp: Date.now(),
        order: orderCursor++,
        targetReps: ex.targetReps
      });
    }
    await markTrainingDay(selectedDateStr);
    setFollowingRoutine(null);
  };

  const handleRoutineDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = sortedRoutines.findIndex(r => `routine-${r.id}` === active.id);
      const newIndex = sortedRoutines.findIndex(r => `routine-${r.id}` === over.id);
      const reordered = arrayMove(sortedRoutines, oldIndex, newIndex);
      for (let i = 0; i < reordered.length; i++) {
        if (reordered[i].id) await db.routines.update(reordered[i].id!, { order: i });
      }
    }
  };

  const handleSaveTodayAsRoutine = async (name: string) => {
    if (!profile.id || !name.trim() || sortedLogs.length === 0) { setShowSavePrompt(false); return; }
    const exercises = sortedLogs.map(l => ({ id: crypto.randomUUID(), name: l.exerciseName, sets: l.sets.length || 1 }));
    await db.routines.add({
      profileId: profile.id,
      name,
      exercises,
      order: sortedRoutines.length,
      timestamp: Date.now()
    });
    setShowSavePrompt(false);
  };

  return (
    <div className="p-4 space-y-5 pb-12 min-h-full">
      <header className="pt-2 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-m3-on-background tracking-tight">Treino</h1>
          <p className="text-m3-on-surface-variant font-medium mt-1 capitalize">
            {format(selectedDate, "EEEE, d 'de' MMMM", { locale: ptBR })}
          </p>
        </div>
        <button onClick={handleOpenAdd} className="w-10 h-10 bg-m3-primary text-m3-on-primary rounded-full flex items-center justify-center shadow-sm">
          <Plus size={20} weight="bold" />
        </button>
      </header>

      {/* Mini week calendar */}
      <div className="bg-m3-surface-container-low rounded-3xl p-3 border border-m3-outline/10 shadow-sm">
        <div className="flex items-center justify-between mb-2 px-1">
          <button onClick={goPrevWeek} className="p-1.5 text-m3-on-surface-variant hover:bg-m3-surface-container-high rounded-full transition-colors">
            <CaretLeft size={18} weight="bold" />
          </button>
          <span className="text-xs font-bold uppercase tracking-wide text-m3-on-surface-variant">
            {format(weekDates[0], "d MMM", { locale: ptBR })} - {format(weekDates[6], "d MMM", { locale: ptBR })}
          </span>
          <button onClick={goNextWeek} className="p-1.5 text-m3-on-surface-variant hover:bg-m3-surface-container-high rounded-full transition-colors">
            <CaretRight size={18} weight="bold" />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {weekDates.map((d, i) => {
            const dStr = getTodayStr(d);
            const isSelected = dStr === selectedDateStr;
            const isToday = dStr === todayStr;
            const hasLog = loggedDates.has(dStr);
            return (
              <button
                key={dStr}
                onClick={() => selectDate(d)}
                className={`flex flex-col items-center gap-1 py-2 rounded-2xl transition-colors ${
                  isSelected
                    ? 'bg-m3-primary text-m3-on-primary shadow-sm'
                    : isToday
                      ? 'bg-m3-surface-container-high text-m3-on-background'
                      : 'text-m3-on-surface-variant hover:bg-m3-surface-container-high'
                }`}
              >
                <span className="text-[10px] font-bold uppercase">{WEEKDAY_LABELS[i]}</span>
                <span className="text-sm font-bold">{d.getDate()}</span>
                <span className={`w-1 h-1 rounded-full ${hasLog ? (isSelected ? 'bg-m3-on-primary' : 'bg-m3-primary') : 'bg-transparent'}`} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Saved routines / templates */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-bold text-m3-on-surface-variant uppercase tracking-wide">Meus Treinos</h2>
          <div className="flex gap-1">
            {sortedLogs.length > 0 && (
              <button onClick={() => setShowSavePrompt(true)} title="Salvar como modelo" className="p-1.5 text-m3-on-surface-variant hover:text-m3-primary hover:bg-m3-primary/10 rounded-full transition-colors">
                <FloppyDisk size={16} />
              </button>
            )}
            <button onClick={openNewRoutine} className="p-1.5 text-m3-on-surface-variant hover:text-m3-primary hover:bg-m3-primary/10 rounded-full transition-colors">
              <Plus size={16} weight="bold" />
            </button>
          </div>
        </div>

        {sortedRoutines.length === 0 ? (
          <div className="text-center py-6 bg-m3-surface-container-low rounded-2xl border border-m3-outline/5 text-sm text-m3-on-surface-variant px-4">
            Nenhum treino salvo ainda. Crie um modelo para só seguir depois.
          </div>
        ) : (
          <DndContext sensors={routineSensors} collisionDetection={closestCenter} onDragEnd={handleRoutineDragEnd}>
            <SortableContext items={sortedRoutines.map(r => `routine-${r.id}`)} strategy={horizontalListSortingStrategy}>
              <div className="flex gap-2.5 overflow-x-auto pb-1 -mx-1 px-1">
                {sortedRoutines.map(r => (
                  <SortableRoutineChip
                    key={r.id}
                    routine={r}
                    onFollow={() => setFollowingRoutine(r)}
                    onEdit={() => openEditRoutine(r)}
                    onDelete={() => setDeletingRoutineId(r.id!)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>

      {/* Add / Edit exercise form */}
      <AnimatePresence>
        {isAddingExercise && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="bg-m3-surface-container-low p-4 rounded-3xl border border-m3-outline/10 shadow-sm space-y-4 mb-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-m3-on-background">{editingLogId ? 'Editar Exercício' : 'Novo Exercício'}</h3>
                <button onClick={resetForm} className="p-1 rounded-full text-m3-on-surface-variant hover:bg-m3-surface-container"><X size={16} /></button>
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

      {/* Today's / selected day's exercise log, reorderable */}
      <div className="space-y-4">
        {sortedLogs.length === 0 ? (
          <div className="text-center py-10 bg-m3-surface-container-low rounded-3xl border border-m3-outline/5">
            <Barbell size={48} className="mx-auto text-m3-on-surface-variant/30 mb-2" />
            <p className="text-m3-on-surface-variant font-medium">
              {isViewingToday ? 'Nenhum exercício hoje.' : 'Nenhum exercício nesse dia.'}
            </p>
          </div>
        ) : (
          <DndContext sensors={exerciseSensors} collisionDetection={closestCenter} onDragEnd={handleExerciseDragEnd}>
            <SortableContext items={sortedLogs.map(l => l.id!.toString())} strategy={verticalListSortingStrategy}>
              <AnimatePresence mode="popLayout">
                {sortedLogs.map(log => (
                  <SortableExerciseCard
                    key={log.id}
                    log={log}
                    onEdit={() => startEdit(log)}
                    onDuplicate={() => handleDuplicateExercise(log)}
                    onDelete={() => setDeletingLogId(log.id!)}
                  />
                ))}
              </AnimatePresence>
            </SortableContext>
          </DndContext>
        )}
      </div>

      {/* Routine editor modal */}
      {document.getElementById('portal-root') && createPortal(
        <AnimatePresence>
          {showRoutineEditor && (
            <div className="absolute inset-0 z-[100] flex items-end sm:items-center justify-center p-4 pointer-events-auto">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowRoutineEditor(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
              <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
                className="relative w-full max-w-md bg-m3-surface rounded-2xl p-5 shadow-2xl z-10 max-h-[85vh] overflow-y-auto"
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold text-m3-on-background">{editingRoutine ? 'Editar Treino' : 'Novo Treino'}</h3>
                  <button onClick={() => setShowRoutineEditor(false)} className="p-1.5 bg-m3-surface-container rounded-full text-m3-on-surface-variant">
                    <X size={20} weight="bold" />
                  </button>
                </div>

                <input
                  type="text"
                  value={routineName}
                  onChange={e => setRoutineName(e.target.value)}
                  placeholder="Nome do treino (ex: Upper A)"
                  className="w-full bg-m3-surface-container text-m3-on-background rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-m3-primary mb-4"
                  autoFocus
                />

                <div className="space-y-2 mb-4">
                  {routineExercises.map((ex, i) => (
                    <div key={ex.id} className="bg-m3-surface-container-low rounded-xl p-3 border border-m3-outline/10">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="flex flex-col shrink-0">
                          <button onClick={() => moveRoutineExerciseRow(i, -1)} disabled={i === 0} className="text-m3-on-surface-variant disabled:opacity-20">
                            <CaretUp size={14} weight="bold" />
                          </button>
                          <button onClick={() => moveRoutineExerciseRow(i, 1)} disabled={i === routineExercises.length - 1} className="text-m3-on-surface-variant disabled:opacity-20">
                            <CaretDown size={14} weight="bold" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={ex.name}
                          onChange={e => updateRoutineExerciseRow(ex.id, { name: e.target.value })}
                          placeholder="Ex: Supino Reto"
                          className="flex-1 bg-m3-surface-container px-3 py-2 rounded-lg text-sm outline-none min-w-0"
                        />
                        <button onClick={() => removeRoutineExerciseRow(ex.id)} className="p-1 text-m3-on-surface-variant hover:text-red-500 shrink-0">
                          <X size={16} />
                        </button>
                      </div>
                      <div className="flex gap-2 pl-6">
                        <div className="flex-1">
                          <label className="text-[10px] font-medium text-m3-on-surface-variant">Séries</label>
                          <input
                            type="number"
                            value={ex.sets || ''}
                            onChange={e => updateRoutineExerciseRow(ex.id, { sets: Number(e.target.value) })}
                            placeholder="3"
                            className="w-full bg-m3-surface-container px-2 py-1.5 rounded-lg text-sm text-center outline-none"
                          />
                        </div>
                        <div className="flex-1">
                          <label className="text-[10px] font-medium text-m3-on-surface-variant">Reps alvo</label>
                          <input
                            type="text"
                            value={ex.targetReps || ''}
                            onChange={e => updateRoutineExerciseRow(ex.id, { targetReps: e.target.value })}
                            placeholder="8-12"
                            className="w-full bg-m3-surface-container px-2 py-1.5 rounded-lg text-sm text-center outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <button onClick={addRoutineExerciseRow} className="w-full py-2.5 rounded-xl font-bold bg-m3-surface-container hover:bg-m3-surface-container-high text-m3-on-surface transition-colors text-sm mb-4">
                  + Exercício
                </button>

                <div className="flex gap-3">
                  <button onClick={() => setShowRoutineEditor(false)} className="flex-1 py-3 bg-m3-surface-container text-m3-on-surface rounded-full font-bold transition-colors hover:bg-m3-surface-container-high">
                    Cancelar
                  </button>
                  <button
                    onClick={handleSaveRoutine}
                    disabled={!routineName.trim() || routineExercises.every(e => !e.name.trim())}
                    className="flex-1 py-3 bg-m3-primary text-m3-on-primary rounded-full font-bold disabled:opacity-50 transition-transform active:scale-[0.98]"
                  >
                    Salvar
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.getElementById('portal-root')!
      )}

      {/* Confirm: follow routine */}
      <ConfirmDialog
        isOpen={!!followingRoutine}
        title={`Seguir "${followingRoutine?.name}"?`}
        message={`Isso adiciona ${followingRoutine?.exercises.length || 0} exercícios ao dia selecionado, prontos para você preencher.`}
        confirmText="Seguir"
        cancelText="Cancelar"
        isDestructive={false}
        onConfirm={handleFollowRoutine}
        onCancel={() => setFollowingRoutine(null)}
      />

      {/* Confirm: delete exercise */}
      <ConfirmDialog
        isOpen={!!deletingLogId}
        title="Excluir Exercício?"
        message="Esta ação não pode ser desfeita."
        confirmText="Excluir"
        cancelText="Cancelar"
        isDestructive
        onConfirm={async () => { if (deletingLogId) { await handleRemoveExercise(deletingLogId); setDeletingLogId(null); } }}
        onCancel={() => setDeletingLogId(null)}
      />

      {/* Confirm: delete routine */}
      <ConfirmDialog
        isOpen={!!deletingRoutineId}
        title="Excluir Treino?"
        message="O modelo salvo será removido. Isso não afeta exercícios já registrados."
        confirmText="Excluir"
        cancelText="Cancelar"
        isDestructive
        onConfirm={handleDeleteRoutine}
        onCancel={() => setDeletingRoutineId(null)}
      />

      {/* Prompt: save today as routine */}
      <PromptDialog
        isOpen={showSavePrompt}
        title="Salvar como Modelo"
        message="Nome do treino (ex: Push Day):"
        initialValue=""
        placeholder="Nome do treino"
        onConfirm={handleSaveTodayAsRoutine}
        onCancel={() => setShowSavePrompt(false)}
      />
    </div>
  );
}
