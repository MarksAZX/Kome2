import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, UserProfile, TaskItem } from '../../db';
import { CheckCircle, Circle, Plus, X, ListChecks, User } from '@phosphor-icons/react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { calculateBMI, AVATAR_ICONS } from '../../lib/utils';
import { TaskList } from './TaskList';

export function HomeTab({ profile }: { profile: UserProfile }) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskRecurrence, setNewTaskRecurrence] = useState<'none' | 'daily' | 'custom'>('none');
  
  const today = new Date().toISOString().split('T')[0];
  const allTasks = useLiveQuery(() => db.tasks.where('profileId').equals(profile.id!).toArray(), [profile.id]);
  
  // Filter tasks that belong to today (either created today or recurring)
  const tasks = allTasks?.filter(t => t.dateStr === today || t.recurrence === 'daily') || [];

  const todayFoods = useLiveQuery(() => db.foods.where({ profileId: profile.id!, dateStr: today }).toArray(), [profile.id]);

  const handleAdd = async () => {
    if (!newTaskTitle.trim() || !profile.id) return;
    await db.tasks.add({
      profileId: profile.id,
      title: newTaskTitle,
      completed: false,
      category: 'personal',
      timestamp: Date.now(),
      dateStr: today,
      recurrence: newTaskRecurrence,
      order: tasks.length
    });
    setNewTaskTitle('');
    setNewTaskRecurrence('none');
    setIsAddOpen(false);
  };

  const completedCount = tasks?.filter(t => t.recurrence === 'daily' ? !!t.completedDates?.includes(today) : t.completed).length || 0;
  const progressTasks = tasks?.length ? (completedCount / tasks.length) * 100 : 0;
  
  const todayCalories = todayFoods?.reduce((acc, f) => acc + f.calories, 0) || 0;
  const progressCalories = profile.goalCalories ? Math.min(100, (todayCalories / profile.goalCalories) * 100) : 0;
  
  const bmiData = calculateBMI(profile.weight, profile.height, profile.unitWeight, profile.unitHeight);
  
  const [imgError, setImgError] = useState(false);
  const ActiveIconConfig = AVATAR_ICONS[profile.iconName || 'User'] || AVATAR_ICONS.User;
  const ActiveIcon = ActiveIconConfig.icon;

  return (
    <div className="p-4 space-y-5 pb-12 min-h-full">
      <header className="pt-2 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-m3-on-background tracking-tight">Olá, {profile.name.split(' ')[0]}</h1>
          <p className="text-m3-on-surface-variant font-medium mt-1 capitalize">
            {format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR })}
          </p>
        </div>
        <div className={`w-12 h-12 rounded-full flex items-center justify-center overflow-hidden border-2 border-m3-surface-container shadow-sm ${profile.avatarUrl && !imgError ? 'bg-m3-primary-container' : ActiveIconConfig.bg}`}>
          {profile.avatarUrl && !imgError ? (
            <img src={profile.avatarUrl} alt="Avatar" className="w-full h-full object-cover" onError={() => setImgError(true)} />
          ) : (
            <ActiveIcon size={24} weight="fill" className={ActiveIconConfig.color} />
          )}
        </div>
      </header>

      {/* Progress Card */}
      <div className="grid grid-cols-2 gap-3">
        {/* Calorias */}
        <div className="bg-m3-surface-container rounded-2xl transition-transform hover:scale-[1.02] active:scale-[0.98] p-4 relative overflow-hidden shadow-sm flex flex-col justify-between h-32">
          <h2 className="text-m3-on-surface-variant font-medium text-[11px] tracking-wider uppercase">Calorias</h2>
          <div className="mt-auto mb-2">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold text-m3-on-background">{Math.round(todayCalories)}</span>
              <span className="text-m3-on-surface-variant font-medium text-xs">/ {profile.goalCalories}</span>
            </div>
          </div>
          <div className="h-1.5 w-full bg-m3-surface-container-highest rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progressCalories}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className={`h-full rounded-full ${progressCalories >= 100 ? 'bg-m3-error' : 'bg-orange-400'}`}
            />
          </div>
        </div>

        {/* Tarefas */}
        <div className="bg-m3-surface-container rounded-2xl transition-transform hover:scale-[1.02] active:scale-[0.98] p-4 relative overflow-hidden shadow-sm flex flex-col justify-between h-32">
          <div className="absolute top-0 right-0 p-3 opacity-5 pointer-events-none">
            <ListChecks size={60} />
          </div>
          <div className="relative z-10 flex flex-col h-full justify-between">
            <h2 className="text-m3-on-surface-variant font-medium text-[11px] tracking-wider uppercase">Tarefas</h2>
            <div className="mt-auto mb-2">
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold text-m3-on-background">{Math.round(progressTasks)}%</span>
              </div>
            </div>
            <div className="h-1.5 w-full bg-m3-surface-container-highest rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progressTasks}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="h-full bg-m3-primary rounded-full"
              />
            </div>
          </div>
        </div>
      </div>
      
      {/* Mini Widgets */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-m3-surface-container-low rounded-2xl transition-transform hover:scale-[1.02] active:scale-[0.98] p-4 flex flex-col justify-between h-28 border border-m3-outline/10 shadow-sm">
          <span className="text-[13px] font-medium text-m3-on-surface-variant mb-1">IMC Atual</span>
          <div>
            <span className="text-2xl font-bold text-m3-on-background block">{bmiData.bmi}</span>
            <span className={`text-[11px] font-bold ${bmiData.color}`}>{bmiData.label}</span>
          </div>
        </div>
        <div className="bg-m3-surface-container-low rounded-2xl transition-transform hover:scale-[1.02] active:scale-[0.98] p-4 flex flex-col justify-between h-28 border border-m3-outline/10 shadow-sm">
          <span className="text-[13px] font-medium text-m3-on-surface-variant mb-1">Peso</span>
          <div>
            <span className="text-2xl font-bold text-m3-on-background block">{profile.weight}<span className="text-sm text-m3-on-surface-variant ml-1">{profile.unitWeight || 'kg'}</span></span>
            <span className="text-[11px] font-medium text-m3-on-surface-variant">Meta: Manter</span>
          </div>
        </div>
      </div>

      {/* Tasks List */}
      <div>
        <h3 className="text-lg font-bold text-m3-on-background mb-3">Minhas Tarefas</h3>
        <TaskList tasks={tasks} profileId={profile.id!} today={today} />
      </div>

      {/* Add Modal */}
      <AnimatePresence>
        {isAddOpen && (
          <div className="fixed inset-0 z-[100] flex items-end">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsAddOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-full max-w-lg mx-auto bg-m3-surface rounded-t-[28px] p-5 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-m3-on-background">Nova Tarefa</h3>
                <button onClick={() => setIsAddOpen(false)} className="p-1.5 bg-m3-surface-container rounded-full text-m3-on-surface-variant">
                  <X size={20} weight="bold" />
                </button>
              </div>
              <input 
                type="text" 
                value={newTaskTitle}
                onChange={e => setNewTaskTitle(e.target.value)}
                placeholder="O que você quer fazer?"
                className="w-full bg-m3-surface-container text-m3-on-background text-base rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-m3-primary mb-4"
                autoFocus
              />

              <div className="mb-4 space-y-2">
                <label className="text-[13px] font-medium text-m3-on-surface-variant pl-1">Recorrência</label>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setNewTaskRecurrence('none')}
                    className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${newTaskRecurrence === 'none' ? 'bg-m3-primary text-m3-on-primary shadow-sm' : 'bg-m3-surface-container hover:bg-m3-surface-container-high text-m3-on-surface-variant'}`}
                  >
                    Não repete
                  </button>
                  <button 
                    onClick={() => setNewTaskRecurrence('daily')}
                    className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${newTaskRecurrence === 'daily' ? 'bg-m3-primary text-m3-on-primary shadow-sm' : 'bg-m3-surface-container hover:bg-m3-surface-container-high text-m3-on-surface-variant'}`}
                  >
                    Diário
                  </button>
                </div>
              </div>

              <button 
                onClick={handleAdd}
                disabled={!newTaskTitle.trim()}
                className="w-full py-3.5 bg-m3-primary text-m3-on-primary rounded-full font-bold text-base disabled:opacity-50 active:scale-[0.98] transition-transform"
              >
                Adicionar
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* FAB - Placed slightly higher to avoid new bottom nav */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsAddOpen(true)}
        className="fixed bottom-[104px] right-4 h-14 w-14 bg-m3-primary-container text-m3-on-primary-container rounded-[16px] flex items-center justify-center shadow-lg shadow-m3-primary-container/20 z-40"
      >
        <Plus size={28} weight="bold" />
      </motion.button>
    </div>
  );
}
