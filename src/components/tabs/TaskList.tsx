import { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle, Circle, PencilSimple, Trash, DotsSixVertical, X, Calendar, Repeat } from '@phosphor-icons/react';
import { db, TaskItem } from '../../db';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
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
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

function SortableTaskItem({ task, today, onToggle, onEdit, onDelete }: { task: TaskItem, today: string, onToggle: () => void, onEdit: () => void, onDelete: () => void, key?: any }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: task.id!.toString() });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
  };

  const isCompleted = task.recurrence === 'daily' ? !!task.completedDates?.includes(today) : task.completed;

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className={`flex items-center p-3 bg-m3-surface-container-low rounded-2xl border border-m3-outline/5 shadow-sm group ${isDragging ? 'opacity-50' : ''}`}
    >
      <div 
        {...attributes} 
        {...listeners} 
        className="mr-2 text-m3-on-surface-variant cursor-grab active:cursor-grabbing hover:text-m3-on-background transition-colors p-1"
      >
        <DotsSixVertical size={20} weight="bold" />
      </div>
      <div className="flex-shrink-0 mr-3 cursor-pointer" onClick={onToggle}>
        {isCompleted ? (
          <CheckCircle size={24} weight="fill" className="text-m3-primary drop-shadow-sm" />
        ) : (
          <Circle size={24} className="text-m3-outline" />
        )}
      </div>
      <div className="flex-1 min-w-0 cursor-pointer py-1" onClick={onToggle}>
        <div className={`text-base font-medium transition-colors truncate ${isCompleted ? 'text-m3-on-surface-variant line-through' : 'text-m3-on-background'}`}>
          {task.title}
        </div>
        {task.recurrence && task.recurrence !== 'none' && (
          <div className="text-[11px] text-m3-on-surface-variant flex items-center gap-1 mt-0.5">
            <Repeat size={12} /> {task.recurrence === 'daily' ? 'Diário' : 'Personalizado'}
          </div>
        )}
      </div>
      <div className="flex gap-1 ml-2">
        <button onClick={onEdit} className="p-2 text-m3-on-surface-variant hover:text-m3-primary hover:bg-m3-primary/10 rounded-full transition-colors active:bg-m3-primary/20">
          <PencilSimple size={20} />
        </button>
        <button onClick={onDelete} className="p-2 text-m3-on-surface-variant hover:text-m3-error hover:bg-m3-error/10 rounded-full transition-colors active:bg-m3-error/20">
          <Trash size={20} />
        </button>
      </div>
    </motion.div>
  );
}

export function TaskList({ tasks, profileId, today }: { tasks: TaskItem[], profileId: string | number, today: string }) {
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editRecurrence, setEditRecurrence] = useState<'none' | 'daily' | 'custom'>('none');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = tasks.findIndex((t) => t.id!.toString() === active.id);
      const newIndex = tasks.findIndex((t) => t.id!.toString() === over.id);

      const newTasks = arrayMove(tasks, oldIndex, newIndex);
      
      // Update order in DB
      for (let i = 0; i < newTasks.length; i++) {
        if (newTasks[i].id) {
          await db.tasks.update(newTasks[i].id!, { order: i });
        }
      }
    }
  };

  const handleToggle = async (task: TaskItem) => {
    if (task.id) {
      let nowCompleted = false;
      if (task.recurrence === 'daily') {
        const dates = task.completedDates || [];
        const isCompletedToday = dates.includes(today);
        nowCompleted = !isCompletedToday;
        await db.tasks.update(task.id, {
          completedDates: isCompletedToday ? dates.filter(d => d !== today) : [...dates, today]
        });
      } else {
        nowCompleted = !task.completed;
        await db.tasks.update(task.id, { completed: nowCompleted });
      }

      // Trigger haptic feedback
      try {
        if (nowCompleted) {
          await Haptics.notification({ type: NotificationType.Success });
        } else {
          await Haptics.impact({ style: ImpactStyle.Light });
        }
      } catch (e) {
        console.warn('Haptics not available:', e);
      }
    }
  };

  const saveEdit = async () => {
    if (editingTask?.id && editTitle.trim()) {
      await db.tasks.update(editingTask.id, { 
        title: editTitle,
        recurrence: editRecurrence
      });
      setEditingTask(null);
    }
  };

  const confirmDelete = async () => {
    if (deletingId) {
      await db.tasks.delete(deletingId);
      setDeletingId(null);
    }
  };

  const sortedTasks = useMemo(() => {
    return [...tasks].sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [tasks]);

  return (
    <div className="space-y-3">
      {sortedTasks.length === 0 ? (
        <div className="text-center p-8 bg-m3-surface-container-low rounded-[28px] text-m3-on-surface-variant border border-m3-outline/10">
          Nenhuma tarefa para hoje.
        </div>
      ) : (
        <DndContext 
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext 
            items={sortedTasks.map(t => t.id!.toString())}
            strategy={verticalListSortingStrategy}
          >
            <AnimatePresence mode="popLayout">
              {sortedTasks.map(task => (
                <SortableTaskItem 
                  key={task.id} 
                  task={task} 
                  today={today}
                  onToggle={() => handleToggle(task)}
                  onEdit={() => {
                    setEditingTask(task);
                    setEditTitle(task.title);
                    setEditRecurrence(task.recurrence || 'none');
                  }}
                  onDelete={() => setDeletingId(task.id!)}
                />
              ))}
            </AnimatePresence>
          </SortableContext>
        </DndContext>
      )}

      {/* Edit Modal */}
      {document.getElementById('portal-root') && createPortal(
        <AnimatePresence>
          {editingTask && (
            <div className="absolute inset-0 z-[100] flex items-end sm:items-center justify-center p-4 pointer-events-auto">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setEditingTask(null)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
              <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
                className="relative w-full max-w-md bg-m3-surface rounded-2xl p-5 shadow-2xl z-10"
              >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-m3-on-background">Editar Tarefa</h3>
                <button onClick={() => setEditingTask(null)} className="p-1.5 bg-m3-surface-container rounded-full text-m3-on-surface-variant">
                  <X size={20} weight="bold" />
                </button>
              </div>
              <input 
                type="text" 
                value={editTitle}
                onChange={e => setEditTitle(e.target.value)}
                className="w-full bg-m3-surface-container text-m3-on-background text-base rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-m3-primary mb-4"
                autoFocus
              />
              
              <div className="mb-4 space-y-2">
                <label className="text-[13px] font-medium text-m3-on-surface-variant pl-1">Recorrência</label>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setEditRecurrence('none')}
                    className={`flex-1 py-2 px-4 rounded-2xl text-sm font-medium transition-colors ${editRecurrence === 'none' ? 'bg-m3-primary text-m3-on-primary' : 'bg-m3-surface-container hover:bg-m3-surface-container-high text-m3-on-surface'}`}
                  >
                    Não repete
                  </button>
                  <button 
                    onClick={() => setEditRecurrence('daily')}
                    className={`flex-1 py-2 px-4 rounded-2xl text-sm font-medium transition-colors ${editRecurrence === 'daily' ? 'bg-m3-primary text-m3-on-primary' : 'bg-m3-surface-container hover:bg-m3-surface-container-high text-m3-on-surface'}`}
                  >
                    Diário
                  </button>
                </div>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => setEditingTask(null)}
                  className="flex-1 py-3 bg-m3-surface-container text-m3-on-surface rounded-full font-bold transition-colors hover:bg-m3-surface-container-high"
                >
                  Cancelar
                </button>
                <button 
                  onClick={saveEdit}
                  disabled={!editTitle.trim()}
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

      {/* Delete Confirmation Modal */}
      {document.getElementById('portal-root') && createPortal(
        <AnimatePresence>
          {deletingId && (
            <div className="absolute inset-0 z-[100] flex items-center justify-center p-4 pointer-events-auto">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDeletingId(null)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
                className="relative w-full max-w-sm bg-m3-surface rounded-2xl p-5 shadow-2xl text-center z-10"
              >
              <div className="w-16 h-16 bg-m3-error/10 text-m3-error rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash size={32} weight="fill" />
              </div>
              <h3 className="text-xl font-bold text-m3-on-background mb-2">Excluir Tarefa?</h3>
              <p className="text-m3-on-surface-variant mb-6">Esta ação não pode ser desfeita.</p>
              
              <div className="flex gap-3">
                <button 
                  onClick={() => setDeletingId(null)}
                  className="flex-1 py-3 bg-m3-surface-container text-m3-on-surface rounded-full font-bold transition-colors hover:bg-m3-surface-container-high"
                >
                  Cancelar
                </button>
                <button 
                  onClick={confirmDelete}
                  className="flex-1 py-3 bg-m3-error text-m3-on-error rounded-full font-bold transition-transform active:scale-[0.98]"
                >
                  Excluir
                </button>
              </div>
            </motion.div>
          </div>
        )}
        </AnimatePresence>,
        document.getElementById('portal-root')!
      )}
    </div>
  );
}
