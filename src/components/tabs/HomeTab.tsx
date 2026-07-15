import { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, UserProfile, TaskItem } from '../../db';
import { 
  CheckCircle, 
  Circle, 
  Plus, 
  X, 
  ListChecks, 
  User,
  SquaresFour,
  Eye,
  EyeSlash,
  ArrowsIn,
  ArrowsOut,
  CaretUp,
  CaretDown,
  Fire,
  TrendUp,
  Clock,
  Target,
  Brain,
  Drop
} from '@phosphor-icons/react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { AVATAR_ICONS } from '../../lib/utils';
import { calculateBMI } from '../../lib/health';
import { useDailyGoals } from '../../hooks/useDailyGoals';
import { TaskList } from './TaskList';

const DEFAULT_HOME_LAYOUT = ["calories", "water", "tasks", "bmi", "weight", "focus", "protein"];

export function HomeTab({ profile, onLogout }: { profile: UserProfile, onLogout?: () => void }) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState<'fitness' | 'work' | 'personal' | 'study'>('personal');
  const [newTaskRecurrence, setNewTaskRecurrence] = useState<'none' | 'daily' | 'custom'>('none');
  const [isLayoutEditOpen, setIsLayoutEditOpen] = useState(false);
  
  const { isTrainingDay, currentGoalCalories, currentGoalProtein, today } = useDailyGoals(profile);
  const allTasks = useLiveQuery(() => db.tasks.where('profileId').equals(profile.id!).toArray(), [profile.id]);
  
  // Filter tasks that belong to today (either created today or recurring)
  const tasks = allTasks?.filter(t => t.dateStr === today || t.recurrence === 'daily') || [];
  const todayFoods = useLiveQuery(() => db.foods.where({ profileId: profile.id!, dateStr: today }).toArray(), [profile.id]);
  const sessions = useLiveQuery(() => db.sessions.where({ profileId: profile.id!, dateStr: today }).toArray(), [profile.id]);
  const weightLogs = useLiveQuery(() => db.weightLogs.where('profileId').equals(profile.id!).toArray(), [profile.id]);
  const todayWaterLogs = useLiveQuery(() => db.waterLogs.where({ profileId: profile.id!, dateStr: today }).toArray(), [profile.id]);
  
  const handleAdd = async () => {
    if (!newTaskTitle.trim() || !profile.id) return;
    await db.tasks.add({
      profileId: profile.id,
      title: newTaskTitle,
      completed: false,
      category: newTaskCategory,
      timestamp: Date.now(),
      dateStr: today,
      recurrence: newTaskRecurrence,
      order: tasks.length
    });
    setNewTaskTitle('');
    setNewTaskCategory('personal');
    setNewTaskRecurrence('none');
    setIsAddOpen(false);
  };

  const completedCount = tasks?.filter(t => t.recurrence === 'daily' ? !!t.completedDates?.includes(today) : t.completed).length || 0;
  const progressTasks = tasks?.length ? (completedCount / tasks.length) * 100 : 0;
  
  const todayCalories = todayFoods?.reduce((acc, f) => acc + f.calories, 0) || 0;
  const progressCalories = currentGoalCalories ? Math.min(100, (todayCalories / currentGoalCalories) * 100) : 0;

  const todayProtein = todayFoods?.reduce((acc, f) => acc + (f.protein || 0), 0) || 0;
  const goalProtein = currentGoalProtein || Math.round((currentGoalCalories * 0.3) / 4);
  const progressProtein = Math.min(100, (todayProtein / goalProtein) * 100);

  const todayFocusMinutes = sessions?.reduce((acc, s) => acc + s.durationMinutes, 0) || 0;
  const goalFocusMinutes = profile.goalFocusMinutes || 25;
  const progressFocus = Math.min(100, (todayFocusMinutes / goalFocusMinutes) * 100);

  const todayWater = todayWaterLogs?.reduce((acc, w) => acc + w.amount, 0) || 0;
  const goalWater = profile.goalWater || 2000;
  const progressWater = Math.min(100, (todayWater / goalWater) * 100);
  
  const currentWeight = weightLogs && weightLogs.length > 0 ? weightLogs[weightLogs.length - 1].weight : profile.weight;
  const bmiData = calculateBMI(currentWeight, profile.height, profile.unitWeight, profile.unitHeight);
  
  const [imgError, setImgError] = useState(false);
  const ActiveIconConfig = AVATAR_ICONS[profile.iconName || 'User'] || AVATAR_ICONS.User;
  const ActiveIcon = ActiveIconConfig.icon;

  const activeLayout = profile.homeLayout || DEFAULT_HOME_LAYOUT;
  const widgetSizes = profile.homeWidgetSizes || {};

  const toggleWidget = async (widgetId: string) => {
    if (!profile.id) return;
    let newLayout = [...activeLayout];
    if (newLayout.includes(widgetId)) {
      newLayout = newLayout.filter((id) => id !== widgetId);
    } else {
      newLayout.push(widgetId);
    }
    await db.profiles.update(profile.id, { homeLayout: newLayout });
  };

  const toggleWidgetSize = async (widgetId: string) => {
    if (!profile.id) return;
    const size = widgetSizes[widgetId] || (widgetId === "calories" || widgetId === "tasks" ? "large" : "small");
    await db.profiles.update(profile.id, {
      homeWidgetSizes: {
        ...widgetSizes,
        [widgetId]: size === "large" ? "small" : "large",
      },
    });
  };

  const moveWidget = async (index: number, direction: -1 | 1) => {
    if (!profile.id) return;
    const newLayout = [...activeLayout];
    if (index + direction < 0 || index + direction >= newLayout.length) return;
    const temp = newLayout[index];
    newLayout[index] = newLayout[index + direction];
    newLayout[index + direction] = temp;
    await db.profiles.update(profile.id, { homeLayout: newLayout });
  };

  const handleAddWater = async () => {
    if (!profile.id) return;
    await db.waterLogs.add({
      profileId: profile.id,
      amount: profile.customCupSize || 250,
      timestamp: Date.now(),
      dateStr: today
    });
  };

  const WidgetWater = () => (
    <div className="bg-m3-surface-container rounded-3xl p-5 relative overflow-hidden shadow-sm flex flex-col justify-between h-40 border border-m3-outline/5">
      <div className="flex justify-between items-start">
        <h2 className="text-blue-600 font-bold text-xs tracking-wider uppercase flex items-center gap-1.5">
          <Drop size={16} weight="fill" /> Água
        </h2>
        <button onClick={handleAddWater} className="bg-blue-500 text-white rounded-full p-1.5 shadow-sm hover:bg-blue-600 active:scale-95 transition-all">
          <Plus size={16} weight="bold" />
        </button>
      </div>
      <div className="mt-auto mb-3">
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-black text-m3-on-background">{Math.round(todayWater)}</span>
          <span className="text-m3-on-surface-variant font-medium text-sm">/ {goalWater} ml</span>
        </div>
      </div>
      <div className="h-2 w-full bg-blue-500/10 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progressWater}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="h-full bg-blue-500 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]"
        />
      </div>
    </div>
  );

  const WidgetCalories = () => (
    <div className="bg-m3-surface-container rounded-3xl p-5 relative overflow-hidden shadow-sm flex flex-col justify-between h-40 border border-m3-outline/5">
      <h2 className="text-orange-500 font-bold text-xs tracking-wider uppercase flex items-center gap-1.5">
        <Fire size={16} weight="fill" /> Calorias
      </h2>
      <div className="mt-auto mb-3">
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-black text-m3-on-background">{Math.round(todayCalories)}</span>
          <span className="text-m3-on-surface-variant font-medium text-sm">/ {currentGoalCalories} kcal</span>
        </div>
      </div>
      <div className="h-2 w-full bg-orange-400/10 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progressCalories}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className={`h-full rounded-full ${progressCalories >= 100 ? 'bg-m3-error' : 'bg-orange-400'} shadow-[0_0_10px_rgba(251,146,60,0.5)]`}
        />
      </div>
    </div>
  );

  const WidgetTasks = () => (
    <div className="bg-m3-surface-container rounded-3xl p-5 relative overflow-hidden shadow-sm flex flex-col justify-between h-40 border border-m3-outline/5">
      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
        <ListChecks size={80} />
      </div>
      <div className="relative z-10 flex flex-col h-full justify-between">
        <h2 className="text-m3-primary font-bold text-xs tracking-wider uppercase flex items-center gap-1.5">
          <ListChecks size={16} weight="fill" /> Tarefas
        </h2>
        <div className="mt-auto mb-3">
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black text-m3-on-background">{Math.round(progressTasks)}%</span>
            <span className="text-m3-on-surface-variant font-medium text-sm">concluídas</span>
          </div>
        </div>
        <div className="h-2 w-full bg-m3-primary/10 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progressTasks}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="h-full bg-m3-primary rounded-full shadow-[0_0_10px_var(--m3-primary)]"
          />
        </div>
      </div>
    </div>
  );

  const WidgetBMI = () => (
    <div className="bg-m3-surface-container rounded-3xl transition-transform hover:scale-[1.01] p-5 flex flex-col justify-between h-40 border border-m3-outline/5 shadow-sm">
      <span className="text-xs font-bold text-m3-on-surface-variant uppercase tracking-wider flex items-center gap-1.5">
        <Target size={16} className="text-teal-400" weight="fill" /> IMC
      </span>
      <div>
        <span className="text-3xl font-black text-m3-on-background block leading-none mb-2">{bmiData.bmi}</span>
        <span className={`text-[11px] font-bold ${bmiData.color} px-3 py-1 rounded-full bg-m3-surface border border-m3-outline/5 shadow-sm`}>{bmiData.label}</span>
      </div>
    </div>
  );

  const [isLoggingWeight, setIsLoggingWeight] = useState(false);
  const [newWeight, setNewWeight] = useState('');

  const handleLogWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    const w = parseFloat(newWeight);
    if (!isNaN(w) && profile.id) {
      await db.weightLogs.add({
        profileId: profile.id,
        weight: w,
        timestamp: Date.now(),
        dateStr: today
      });
      await db.profiles.update(profile.id, { weight: w });
      setIsLoggingWeight(false);
      setNewWeight('');
    }
  };

  const WidgetWeight = () => (
    <div className="bg-m3-surface-container rounded-3xl transition-transform hover:scale-[1.01] p-5 flex flex-col justify-between h-40 border border-m3-outline/5 shadow-sm relative">
      <span className="text-xs font-bold text-m3-on-surface-variant uppercase tracking-wider flex items-center justify-between">
        <span className="flex items-center gap-1.5"><TrendUp size={16} className="text-blue-500" weight="fill" /> Peso</span>
        <button onClick={() => setIsLoggingWeight(true)} className="text-m3-primary hover:bg-m3-primary/10 rounded-full p-1"><Plus size={16} weight="bold" /></button>
      </span>
      
      {isLoggingWeight ? (
        <form onSubmit={handleLogWeight} className="flex gap-2 items-center mt-2">
          <input 
            type="number" step="0.1" autoFocus
            value={newWeight} onChange={e => setNewWeight(e.target.value)}
            className="w-full bg-m3-surface rounded-xl px-3 py-2 outline-none text-sm font-bold text-m3-on-surface focus:ring-2 focus:ring-m3-primary border border-m3-outline/10"
            placeholder="Kg..."
          />
          <button type="submit" className="bg-m3-primary text-m3-on-primary rounded-xl p-2"><CheckCircle size={16} weight="fill" /></button>
          <button type="button" onClick={() => setIsLoggingWeight(false)} className="bg-m3-surface-container-highest text-m3-on-surface p-2 rounded-xl"><X size={16} /></button>
        </form>
      ) : (
        <div>
          <span className="text-3xl font-black text-m3-on-background block leading-none">
            {currentWeight}
            <span className="text-sm text-m3-on-surface-variant ml-1 font-bold">{profile.unitWeight || 'kg'}</span>
          </span>
          {profile.targetWeight ? (
            <span className="text-xs font-bold text-m3-primary block truncate mt-2 bg-m3-primary/10 w-fit px-2 py-0.5 rounded-full">
              Meta: {profile.targetWeight} {profile.unitWeight || 'kg'} ({currentWeight > profile.targetWeight ? `-${(currentWeight - profile.targetWeight).toFixed(1)}` : `+${(profile.targetWeight - currentWeight).toFixed(1)}`})
            </span>
          ) : (
            <span className="text-xs font-medium text-m3-on-surface-variant block mt-2">Meta: Manter</span>
          )}
        </div>
      )}
    </div>
  );

  const WidgetFocus = () => (
    <div className="bg-m3-surface-container rounded-3xl p-5 flex flex-col justify-between h-40 border border-m3-outline/5 shadow-sm">
      <div className="flex justify-between items-center">
        <span className="text-xs font-bold text-purple-500 uppercase tracking-wider flex items-center gap-1.5">
          <Clock size={16} weight="fill" /> Foco
        </span>
        <span className="text-xs font-black text-purple-500 bg-purple-500/10 px-2 py-0.5 rounded-full">{Math.round(progressFocus)}%</span>
      </div>
      <div>
        <span className="text-3xl font-black text-m3-on-background block leading-none">
          {todayFocusMinutes}
          <span className="text-sm text-m3-on-surface-variant ml-1 font-bold">/ {goalFocusMinutes}m</span>
        </span>
        <div className="h-2 w-full bg-purple-500/10 rounded-full overflow-hidden mt-3">
          <motion.div initial={{ width: 0 }} animate={{ width: `${progressFocus}%` }} className="h-full bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]" />
        </div>
      </div>
    </div>
  );

  const WidgetProtein = () => (
    <div className="bg-m3-surface-container rounded-3xl p-5 flex flex-col justify-between h-40 border border-m3-outline/5 shadow-sm">
      <div className="flex justify-between items-center">
        <span className="text-xs font-bold text-amber-600 uppercase tracking-wider flex items-center gap-1.5">
          <Brain size={16} weight="fill" /> Proteína
        </span>
        <span className="text-xs font-black text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded-full">{Math.round(progressProtein)}%</span>
      </div>
      <div>
        <span className="text-3xl font-black text-m3-on-background block leading-none">
          {todayProtein}
          <span className="text-sm text-m3-on-surface-variant ml-1 font-bold">/ {goalProtein}g</span>
        </span>
        <div className="h-2 w-full bg-amber-500/10 rounded-full overflow-hidden mt-3">
          <motion.div initial={{ width: 0 }} animate={{ width: `${progressProtein}%` }} className="h-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6 space-y-6 pb-24 min-h-full">
      <header className="pt-2 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-m3-on-background tracking-tight">Olá, {profile.name.split(' ')[0]}</h1>
          <p className="text-m3-on-surface-variant font-medium mt-1 capitalize text-sm">
            {format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsLayoutEditOpen(true)}
            className="w-12 h-12 rounded-full bg-m3-surface-container hover:bg-m3-surface-container-high flex items-center justify-center text-m3-on-surface-variant hover:text-m3-primary transition-all active:scale-95 shadow-sm border border-m3-outline/5"
            title="Organizar Painel"
          >
            <SquaresFour size={24} weight="fill" />
          </button>
          <button onClick={onLogout} className={`w-14 h-14 rounded-full flex items-center justify-center overflow-hidden border-2 border-m3-surface-container shadow-sm ${profile.avatarUrl && !imgError ? 'bg-m3-surface-container' : ActiveIconConfig.bg}`}>
            {profile.avatarUrl && !imgError ? (
              <img src={profile.avatarUrl} alt="Avatar" className="w-full h-full object-cover" onError={() => setImgError(true)} />
            ) : (
              <ActiveIcon size={28} weight="fill" className={ActiveIconConfig.color} />
            )}
          </button>
        </div>
      </header>

      {/* Dynamic Layout of Widgets */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 auto-rows-max">
        <AnimatePresence>
          {activeLayout.map((widgetId) => {
            const size = widgetSizes[widgetId] || (widgetId === "calories" || widgetId === "tasks" ? "large" : "small");
            const colSpan = size === "large" ? "col-span-2 md:col-span-2" : "col-span-1 md:col-span-2 lg:col-span-1";
            return (
              <motion.div 
                key={widgetId} 
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className={`${colSpan}`}
              >
                {widgetId === "calories" && <WidgetCalories />}
                {widgetId === "water" && <WidgetWater />}
                {widgetId === "tasks" && <WidgetTasks />}
                {widgetId === "bmi" && <WidgetBMI />}
                {widgetId === "weight" && <WidgetWeight />}
                {widgetId === "focus" && <WidgetFocus />}
                {widgetId === "protein" && <WidgetProtein />}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {activeLayout.length === 0 && (
        <div className="text-center p-12 text-m3-on-surface-variant bg-m3-surface-container/30 border-2 border-dashed border-m3-outline/10 rounded-[32px]">
          <SquaresFour size={48} className="mx-auto mb-4 opacity-50" weight="duotone" />
          <h3 className="font-bold text-lg mb-2">Painel Vazio</h3>
          <p className="text-sm">Você ocultou todos os cards. Toque no ícone de grade no topo para organizá-los.</p>
        </div>
      )}

      {/* Layout Edit Modal */}
      {document.getElementById('portal-root') && createPortal(
        <AnimatePresence>
          {isLayoutEditOpen && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 pointer-events-auto">
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-m3-surface rounded-[32px] p-6 w-full max-w-sm max-h-[85vh] overflow-y-auto shadow-2xl"
              >
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-m3-on-background">Organizar Painel</h3>
                  <button 
                    onClick={() => setIsLayoutEditOpen(false)}
                    className="p-2 bg-m3-surface-container-high rounded-full hover:bg-m3-surface-container-highest transition-colors"
                  >
                    <X size={20} weight="bold" />
                  </button>
                </div>
                
                <div className="space-y-3 mb-6">
                  {/* Combine active layout + missing widgets from DEFAULT */}
                  {[
                    ...activeLayout, 
                    ...DEFAULT_HOME_LAYOUT.filter(id => !activeLayout.includes(id))
                  ].map((widgetId, index) => {
                    const isActive = activeLayout.includes(widgetId);
                    const activeIndex = activeLayout.indexOf(widgetId);
                    const isFirst = activeIndex === 0;
                    const isLast = activeIndex === activeLayout.length - 1;
                    const size = widgetSizes[widgetId] || (widgetId === "calories" || widgetId === "tasks" ? "large" : "small");

                    const labels: Record<string, { label: string, icon: any, color: string }> = {
                      calories: { label: "Calorias", icon: Fire, color: "text-orange-500" },
                      water: { label: "Água", icon: Drop, color: "text-blue-500" },
                      tasks: { label: "Tarefas", icon: ListChecks, color: "text-m3-primary" },
                      bmi: { label: "IMC", icon: Target, color: "text-teal-500" },
                      weight: { label: "Peso", icon: TrendUp, color: "text-blue-500" },
                      focus: { label: "Foco", icon: Clock, color: "text-purple-500" },
                      protein: { label: "Proteína", icon: Brain, color: "text-amber-500" },
                    };
                    const wInfo = labels[widgetId];
                    const Icon = wInfo?.icon || Circle;

                    return (
                      <div 
                        key={widgetId}
                        className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                          isActive 
                            ? "bg-m3-surface-container border-m3-outline/10 shadow-sm" 
                            : "bg-m3-surface border-m3-outline/5 opacity-60 grayscale-[0.5]"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon size={24} className={isActive ? wInfo?.color : "text-m3-on-surface-variant"} weight={isActive ? "fill" : "regular"} />
                          <span className="font-bold text-sm text-m3-on-background capitalize">{wInfo?.label || widgetId}</span>
                        </div>
                        
                        <div className="flex gap-1 bg-m3-surface rounded-xl p-1 shadow-inner border border-m3-outline/5">
                          {/* Size Toggle */}
                          {isActive && (
                            <button
                              onClick={() => toggleWidgetSize(widgetId)}
                              className="p-2 hover:bg-m3-surface-container-high rounded-lg text-m3-on-surface-variant transition-colors"
                              title={size === "large" ? "Diminuir" : "Aumentar"}
                            >
                              {size === "large" ? <ArrowsIn size={16} weight="bold" /> : <ArrowsOut size={16} weight="bold" />}
                            </button>
                          )}
                          
                          {/* Reorder Up */}
                          {isActive && (
                            <button
                              disabled={isFirst}
                              onClick={() => moveWidget(activeIndex, -1)}
                              className="p-2 hover:bg-m3-surface-container-high disabled:opacity-30 rounded-lg text-m3-on-surface-variant transition-colors"
                              title="Subir"
                            >
                              <CaretUp size={16} weight="bold" />
                            </button>
                          )}

                          {/* Reorder Down */}
                          {isActive && (
                            <button
                              disabled={isLast || activeLayout.length <= 1}
                              onClick={() => moveWidget(activeIndex, 1)}
                              className="p-2 hover:bg-m3-surface-container-high disabled:opacity-30 rounded-lg text-m3-on-surface-variant transition-colors"
                              title="Descer"
                            >
                              <CaretDown size={16} weight="bold" />
                            </button>
                          )}

                          {/* Visibility Toggle */}
                          <button
                            onClick={() => toggleWidget(widgetId)}
                            className={`p-2 rounded-lg transition-colors ${
                              isActive 
                                ? "text-m3-primary hover:bg-m3-primary/10" 
                                : "text-m3-on-surface-variant hover:bg-m3-surface-container-highest"
                            }`}
                            title={isActive ? "Ocultar card" : "Exibir card"}
                          >
                            {isActive ? <Eye size={18} weight="bold" /> : <EyeSlash size={18} weight="bold" />}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                <button
                  onClick={() => setIsLayoutEditOpen(false)}
                  className="w-full py-4 bg-m3-primary hover:bg-m3-primary/90 text-m3-on-primary rounded-2xl font-bold transition-transform active:scale-[0.98] shadow-md"
                >
                  Concluir
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.getElementById('portal-root')!
      )}

      {/* Tasks List */}
      <div className="pt-4 border-t border-m3-outline/10 mt-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-m3-on-background">Minhas Tarefas</h3>
        </div>
        <TaskList tasks={tasks} profileId={profile.id!} today={today} />
      </div>

      {/* Add Modal */}
      {document.getElementById('portal-root') && createPortal(
        <AnimatePresence>
          {isAddOpen && (
            <div className="absolute inset-0 z-[100] flex items-end pointer-events-auto">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsAddOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
              <motion.div
                initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="relative w-full max-w-lg mx-auto bg-m3-surface rounded-t-[32px] p-6 shadow-2xl z-10"
              >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-m3-on-background">Nova Tarefa</h3>
                <button onClick={() => setIsAddOpen(false)} className="p-2 bg-m3-surface-container rounded-full text-m3-on-surface-variant hover:bg-m3-surface-container-high transition-colors">
                  <X size={24} weight="bold" />
                </button>
              </div>

              <input 
                type="text" 
                value={newTaskTitle}
                onChange={e => setNewTaskTitle(e.target.value)}
                placeholder="O que você quer fazer?"
                className="w-full bg-m3-surface-container text-m3-on-background text-lg rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-m3-primary border border-m3-outline/10 mb-6 font-medium"
                autoFocus
              />

              <div className="mb-8 space-y-6">
                <div className="space-y-3">
                  <label className="text-sm font-bold text-m3-on-surface-variant pl-1">Categoria</label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <button 
                      onClick={() => setNewTaskCategory('personal')}
                      className={`py-3 rounded-2xl text-sm font-bold transition-all border ${newTaskCategory === 'personal' ? 'bg-m3-primary text-m3-on-primary border-transparent shadow-md' : 'bg-m3-surface-container border-m3-outline/10 hover:bg-m3-surface-container-high text-m3-on-surface-variant'}`}
                    >
                      Pessoal
                    </button>
                    <button 
                      onClick={() => setNewTaskCategory('fitness')}
                      className={`py-3 rounded-2xl text-sm font-bold transition-all border ${newTaskCategory === 'fitness' ? 'bg-m3-primary text-m3-on-primary border-transparent shadow-md' : 'bg-m3-surface-container border-m3-outline/10 hover:bg-m3-surface-container-high text-m3-on-surface-variant'}`}
                    >
                      Treino
                    </button>
                    <button 
                      onClick={() => setNewTaskCategory('work')}
                      className={`py-3 rounded-2xl text-sm font-bold transition-all border ${newTaskCategory === 'work' ? 'bg-m3-primary text-m3-on-primary border-transparent shadow-md' : 'bg-m3-surface-container border-m3-outline/10 hover:bg-m3-surface-container-high text-m3-on-surface-variant'}`}
                    >
                      Trabalho
                    </button>
                    <button 
                      onClick={() => setNewTaskCategory('study')}
                      className={`py-3 rounded-2xl text-sm font-bold transition-all border ${newTaskCategory === 'study' ? 'bg-m3-primary text-m3-on-primary border-transparent shadow-md' : 'bg-m3-surface-container border-m3-outline/10 hover:bg-m3-surface-container-high text-m3-on-surface-variant'}`}
                    >
                      Estudo
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-bold text-m3-on-surface-variant pl-1">Recorrência</label>
                  <div className="flex gap-3">
                    <button 
                      onClick={() => setNewTaskRecurrence('none')}
                      className={`flex-1 py-3 rounded-2xl text-sm font-bold transition-all border ${newTaskRecurrence === 'none' ? 'bg-m3-primary text-m3-on-primary border-transparent shadow-md' : 'bg-m3-surface-container border-m3-outline/10 hover:bg-m3-surface-container-high text-m3-on-surface-variant'}`}
                    >
                      Não repete
                    </button>
                    <button 
                      onClick={() => setNewTaskRecurrence('daily')}
                      className={`flex-1 py-3 rounded-2xl text-sm font-bold transition-all border ${newTaskRecurrence === 'daily' ? 'bg-m3-primary text-m3-on-primary border-transparent shadow-md' : 'bg-m3-surface-container border-m3-outline/10 hover:bg-m3-surface-container-high text-m3-on-surface-variant'}`}
                    >
                      Diário
                    </button>
                  </div>
                </div>
              </div>

              <button 
                onClick={handleAdd}
                disabled={!newTaskTitle.trim()}
                className="w-full py-4 bg-m3-primary text-m3-on-primary rounded-2xl font-bold text-lg disabled:opacity-50 active:scale-[0.98] transition-transform shadow-lg"
              >
                Adicionar Tarefa
              </button>
            </motion.div>
          </div>
        )}
        </AnimatePresence>,
        document.getElementById('portal-root')!
      )}

      {/* FAB - Rendered into portal to avoid transform clipping bugs */}
      {document.getElementById('portal-root') && createPortal(
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsAddOpen(true)}
          className="absolute bottom-[calc(100px+env(safe-area-inset-bottom))] right-6 h-16 w-16 bg-m3-primary-container text-m3-on-primary-container rounded-[20px] flex items-center justify-center shadow-xl shadow-m3-primary-container/30 z-40 pointer-events-auto"
        >
          <Plus size={32} weight="bold" />
        </motion.button>,
        document.getElementById('portal-root')!
      )}
    </div>
  );
}
