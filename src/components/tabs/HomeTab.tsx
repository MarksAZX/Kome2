import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, UserProfile, TaskItem } from '../../db';
import { CheckCircle, Circle, Plus, X, ListChecks, User } from '@phosphor-icons/react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { calculateBMI } from '../../lib/utils';
import { AVATAR_ICONS } from '../Onboarding';

export function HomeTab({ profile }: { profile: UserProfile }) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  
  const today = new Date().toISOString().split('T')[0];
  const tasks = useLiveQuery(() => db.tasks.where({ profileId: profile.id, dateStr: today }).toArray(), [profile.id]);
  const todayFoods = useLiveQuery(() => db.foods.where({ profileId: profile.id, dateStr: today }).toArray(), [profile.id]);

  const handleToggle = async (task: TaskItem) => {
    if (task.id) {
      await db.tasks.update(task.id, { completed: !task.completed });
    }
  };

  const handleAdd = async () => {
    if (!newTaskTitle.trim() || !profile.id) return;
    await db.tasks.add({
      profileId: profile.id,
      title: newTaskTitle,
      completed: false,
      category: 'personal',
      timestamp: Date.now(),
      dateStr: today
    });
    setNewTaskTitle('');
    setIsAddOpen(false);
  };

  const completedCount = tasks?.filter(t => t.completed).length || 0;
  const progressTasks = tasks?.length ? (completedCount / tasks.length) * 100 : 0;
  
  const todayCalories = todayFoods?.reduce((acc, f) => acc + f.calories, 0) || 0;
  const progressCalories = profile.goalCalories ? Math.min(100, (todayCalories / profile.goalCalories) * 100) : 0;
  
  const bmiData = calculateBMI(profile.weight, profile.height, profile.unitWeight, profile.unitHeight);
  
  const [imgError, setImgError] = useState(false);
  const ActiveIconConfig = AVATAR_ICONS[profile.iconName || 'User'] || AVATAR_ICONS.User;
  const ActiveIcon = ActiveIconConfig.icon;

  return (
    <div className="p-6 space-y-8 pb-32 min-h-full">
      <header className="pt-2 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-m3-on-background tracking-tight">Olá, {profile.name.split(' ')[0]}</h1>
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
      <div className="grid grid-cols-2 gap-4">
        {/* Calorias */}
        <div className="bg-m3-surface-container rounded-[32px] p-5 relative overflow-hidden shadow-sm flex flex-col justify-between h-40">
          <h2 className="text-m3-on-surface-variant font-medium text-xs tracking-wider uppercase">Calorias</h2>
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-black text-m3-on-background">{Math.round(todayCalories)}</span>
              <span className="text-m3-on-surface-variant font-medium text-xs">/ {profile.goalCalories}</span>
            </div>
          </div>
          <div className="mt-2 h-2 w-full bg-m3-surface-container-highest rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progressCalories}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className={`h-full rounded-full shadow-[0_0_10px_rgba(255,165,0,0.4)] ${progressCalories >= 100 ? 'bg-m3-error' : 'bg-orange-400'}`}
            />
          </div>
        </div>

        {/* Tarefas */}
        <div className="bg-m3-surface-container rounded-[32px] p-5 relative overflow-hidden shadow-sm flex flex-col justify-between h-40">
          <div className="absolute top-0 right-0 p-3 opacity-5 pointer-events-none">
            <ListChecks size={60} />
          </div>
          <div className="relative z-10 flex flex-col h-full justify-between">
            <h2 className="text-m3-on-surface-variant font-medium text-xs tracking-wider uppercase">Tarefas</h2>
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-black text-m3-on-background">{Math.round(progressTasks)}%</span>
              </div>
            </div>
            <div className="mt-2 h-2 w-full bg-m3-surface-container-highest rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progressTasks}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="h-full bg-m3-primary rounded-full shadow-[0_0_10px_rgba(156,214,125,0.4)]"
              />
            </div>
          </div>
        </div>
      </div>
      
      {/* Mini Widgets */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-m3-surface-container-low rounded-[28px] p-5 flex flex-col justify-between h-32 border border-m3-outline/10 shadow-sm">
          <span className="text-sm font-medium text-m3-on-surface-variant mb-2">IMC Atual</span>
          <div>
            <span className="text-3xl font-bold text-m3-on-background block">{bmiData.bmi}</span>
            <span className={`text-xs font-bold ${bmiData.color}`}>{bmiData.label}</span>
          </div>
        </div>
        <div className="bg-m3-surface-container-low rounded-[28px] p-5 flex flex-col justify-between h-32 border border-m3-outline/10 shadow-sm">
          <span className="text-sm font-medium text-m3-on-surface-variant mb-2">Peso</span>
          <div>
            <span className="text-3xl font-bold text-m3-on-background block">{profile.weight}<span className="text-lg text-m3-on-surface-variant ml-1">{profile.unitWeight || 'kg'}</span></span>
            <span className="text-xs font-medium text-m3-on-surface-variant">Meta: Manter</span>
          </div>
        </div>
      </div>

      {/* Tasks List */}
      <div>
        <h3 className="text-xl font-bold text-m3-on-background mb-4">Minhas Tarefas</h3>
        {tasks?.length === 0 ? (
          <div className="text-center p-8 bg-m3-surface-container-low rounded-[28px] text-m3-on-surface-variant border border-m3-outline/10">
            Nenhuma tarefa para hoje.
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {tasks?.map((task) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  onClick={() => handleToggle(task)}
                  className="flex items-center p-4 bg-m3-surface-container-low rounded-[24px] active:scale-[0.98] transition-transform cursor-pointer border border-m3-outline/5 shadow-sm"
                >
                  <div className="flex-shrink-0 mr-4">
                    {task.completed ? (
                      <CheckCircle size={28} weight="fill" className="text-m3-primary drop-shadow-sm" />
                    ) : (
                      <Circle size={28} className="text-m3-outline" />
                    )}
                  </div>
                  <span className={`text-lg font-medium transition-colors ${task.completed ? 'text-m3-on-surface-variant line-through' : 'text-m3-on-background'}`}>
                    {task.title}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Add Modal */}
      <AnimatePresence>
        {isAddOpen && (
          <div className="fixed inset-0 z-50 flex items-end">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsAddOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-full max-w-lg mx-auto bg-m3-surface rounded-t-[32px] p-6 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-m3-on-background">Nova Tarefa</h3>
                <button onClick={() => setIsAddOpen(false)} className="p-2 bg-m3-surface-container rounded-full text-m3-on-surface-variant">
                  <X size={24} weight="bold" />
                </button>
              </div>
              <input 
                type="text" 
                value={newTaskTitle}
                onChange={e => setNewTaskTitle(e.target.value)}
                placeholder="O que você quer fazer?"
                className="w-full bg-m3-surface-container text-m3-on-background text-lg rounded-[20px] px-6 py-5 outline-none focus:ring-2 focus:ring-m3-primary mb-6"
                autoFocus
              />
              <button 
                onClick={handleAdd}
                disabled={!newTaskTitle.trim()}
                className="w-full py-5 bg-m3-primary text-m3-on-primary rounded-full font-bold text-lg disabled:opacity-50 active:scale-[0.98] transition-transform"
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
        className="fixed bottom-28 right-6 h-16 w-16 bg-m3-primary-container text-m3-on-primary-container rounded-2xl flex items-center justify-center shadow-lg shadow-m3-primary-container/20 z-40"
      >
        <Plus size={32} weight="bold" />
      </motion.button>
    </div>
  );
}
