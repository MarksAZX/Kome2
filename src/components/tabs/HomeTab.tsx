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
  Brain
} from '@phosphor-icons/react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { AVATAR_ICONS } from '../../lib/utils';
import { calculateBMI } from '../../lib/health';
import { useDailyGoals } from '../../hooks/useDailyGoals';
import { TaskList } from './TaskList';

const DEFAULT_HOME_LAYOUT = ["calories", "tasks", "bmi", "weight", "focus", "protein"];

export function HomeTab({ profile }: { profile: UserProfile }) {
  // --- States ---
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState<'fitness' | 'work' | 'personal'>('personal');
  const [newTaskRecurrence, setNewTaskRecurrence] = useState<'none' | 'daily' | 'custom'>('none');
  const [isLayoutEditOpen, setIsLayoutEditOpen] = useState(false);
  const [isLoggingWeight, setIsLoggingWeight] = useState(false);
  const [newWeight, setNewWeight] = useState('');
  const [imgError, setImgError] = useState(false);
  
  // --- Data Hooks ---
  const { isTrainingDay, currentGoalCalories, currentGoalProtein, today } = useDailyGoals(profile);
  const allTasks = useLiveQuery(() => db.tasks.where('profileId').equals(profile.id!).toArray(), [profile.id]);
  const todayFoods = useLiveQuery(() => db.foods.where({ profileId: profile.id!, dateStr: today }).toArray(), [profile.id]);
  const sessions = useLiveQuery(() => db.sessions.where({ profileId: profile.id!, dateStr: today }).toArray(), [profile.id]);
  const weightLogs = useLiveQuery(() => db.weightLogs.where('profileId').equals(profile.id!).toArray(), [profile.id]);
  
  // --- Derived Data ---
  const tasks = allTasks?.filter(t => t.dateStr === today || t.recurrence === 'daily') || [];
  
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
  
  const currentWeight = weightLogs && weightLogs.length > 0 ? weightLogs[weightLogs.length - 1].weight : profile.weight;
  const bmiData = calculateBMI(currentWeight, profile.height, profile.unitWeight, profile.unitHeight);
  
  const ActiveIconConfig = AVATAR_ICONS[profile.iconName || 'User'] || AVATAR_ICONS.User;
  const ActiveIcon = ActiveIconConfig.icon;

  const activeLayout = profile.homeLayout || DEFAULT_HOME_LAYOUT;
  const widgetSizes = profile.homeWidgetSizes || {};

  // --- Handlers ---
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

  // --- Layout Handlers ---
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

  // --- Widgets Components ---
  const WidgetCalories = () => (
    <div className="bg-m3-surface-container rounded-3xl transition-transform hover:scale-[1.01] active:scale-[0.99] p-4 relative overflow-hidden shadow-sm flex flex-col justify-between h-32 border border-m3-outline/5">
      <h2 className="text-m3-on-surface-variant font-semibold text-[11px] tracking-wider uppercase flex items-center gap-1.5 truncate min-w-0">
        <Fire size={16} className="text-orange-400" weight="fill" /> Calorias
      </h2>
      <div className="mt-auto mb-3">
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-bold text-m3-on-background tracking-tight">{Math.round(todayCalories)}</span>
          <span className="text-m3-on-surface-variant font-medium text-xs">/ {currentGoalCalories} kcal</span>
        </div>
      </div>
      <div className="h-2 w-full bg-m3-surface-container-highest rounded-full overflow-hidden shadow-inner">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progressCalories}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className={`h-full rounded-full ${progressCalories >= 100 ? 'bg-m3-error' : 'bg-orange-400'}`}
        />
      </div>
    </div>
  );

  const WidgetTasks = () => (
    <div className="bg-m3-surface-container rounded-3xl transition-transform hover:scale-[1.01] active:scale-[0.99] p-4 relative overflow-hidden shadow-sm flex flex-col justify-between h-32 border border-m3-outline/5">
      <div className="absolute top-[-10px] right-[-10px] p-3 opacity-[0.03] pointer-events-none">
        <ListChecks size={90} weight="duotone" />
      </div>
      <div className="relative z-10 flex flex-col h-full justify-between">
        <h2 className="text-m3-on-surface-variant font-semibold text-[11px] tracking-wider uppercase flex items-center gap-1.5 truncate min-w-0">
          <ListChecks size={16} className="text-m3-primary" weight="fill" /> Tarefas
        </h2>
        <div className="mt-auto mb-3">
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-bold text-m3-on-background tracking-tight">{Math.round(progressTasks)}%</span>
            <span className="text-m3-on-surface-variant font-medium text-xs">concluídas</span>
          </div>
        </div>
        <div className="h-2 w-full bg-m3-surface-container-highest rounded-full overflow-hidden shadow-inner">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progressTasks}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="h-full bg-m3-primary rounded-full"
          />
        </div>
      </div>
    </div>
  );

  const WidgetBMI = () => (
    <div className="bg-m3-surface-container-low rounded-3xl transition-transform hover:scale-[1.02] p-4 flex flex-col justify-between h-32 border border-m3-outline/10 shadow-sm">
      <span className="text-[11px] font-semibold text-m3-on-surface-variant uppercase tracking-wider flex items-center gap-1.5">
        <Target size={16} className="text-teal-400" weight="fill" /> IMC
      </span>
      <div>
        <span className="text-3xl font-extrabold text-m3-on-background block leading-none mb-1.5 tracking-tight">{bmiData.bmi}</span>
        <span className={`text-[11px] font-bold ${bmiData.color} px-2.5 py-1 rounded-full bg-m3-surface-container-high border border-m3-outline/5 inline-block shadow-sm`}>
          {bmiData.label}
        </span>
      </div>
    </div>
  );

  const WidgetWeight = () => (
    <div className="bg-m3-surface-container-low rounded-3xl transition-transform hover:scale-[1.02] p-4 flex flex-col justify-between h-32 border border-m3-outline/10 shadow-sm relative">
      <span className="text-[11px] font-semibold text-m3-on-surface-variant uppercase tracking-wider flex items-center justify-between">
        <span className="flex items-center gap-1.5"><TrendUp size={16} className="text-blue-500" weight="fill" /> Peso</span>
        {!isLoggingWeight && (
          <button onClick={() => setIsLoggingWeight(true)} className="text-m3-primary hover:bg-m3-primary/10 p-1 rounded-full transition-colors">
            <Plus size={16} weight="bold" />
          </button>
        )}
      </span>
      
      {isLoggingWeight ? (
        <form onSubmit={handleLogWeight} className="flex gap-2 items-center mt-2">
          <input 
            type="number" step="0.1" autoFocus inputMode="decimal"
            value={newWeight} onChange={e => setNewWeight(e.target.value)}
            className="w-full bg-m3-surface-container rounded-xl px-3 py-2 outline-none text-sm font-bold text-m3-on-surface focus:ring-2 focus:ring-m3-primary/50 transition-all"
            placeholder="Ex: 75.5"
          />
          <button type="submit" className="bg-m3-primary text-m3-on-primary rounded-xl p-2 hover:bg-m3-primary/90 transition-colors"><CheckCircle size={18} weight="fill" /></button>
          <button type="button" onClick={() => setIsLoggingWeight(false)} className="bg-m3-surface-container-highest text-m3-on-surface p-2 rounded-xl hover:bg-m3-surface-container/80 transition-colors"><X size={18} /></button>
        </form>
      ) : (
        <div>
          <span className="text-3xl font-extrabold text-m3-on-background block leading-none tracking-tight">
            {currentWeight}
            <span className="text-sm text-m3-on-surface-variant ml-1 font-semibold">{profile.unitWeight || 'kg'}</span>
          </span>
          {profile.targetWeight ? (
            <span className="text-xs font-bold text-m3-primary block truncate mt-1.5">
              Meta: {profile.targetWeight} {profile.unitWeight || 'kg'} ({currentWeight > profile.targetWeight ? `-${(currentWeight - profile.targetWeight).toFixed(1)}` : `+${(profile.targetWeight - currentWeight).toFixed(1)}`})
            </span>
          ) : (
            <span className="text-xs font-medium text-m3-on-surface-variant block mt-1.5">Meta: Manter</span>
          )}
        </div>
      )}
    </div>
  );

  const WidgetFocus = () => (
    <div className="bg-m3-surface-container-low rounded-3xl transition-transform hover:scale-[1.02] p-4 flex flex-col justify-between h-32 border border-m3-outline/10 shadow-sm">
      <div className="flex justify-between items-center">
        <span className="text-[11px] font-semibold text-m3-on-surface-variant uppercase tracking-wider flex items-center gap-1.5">
          <Clock size={16} className="text-purple-400" weight="fill" /> Foco
        </span>
        <span className="text-[11px] font-bold text-purple-400 bg-purple-400/10 px-2 py-0.5 rounded-md">{Math.round(progressFocus)}%</span>
      </div>
      <div>
        <span className="text-3xl font-extrabold text-m3-on-background block leading-none tracking-tight">
          {todayFocusMinutes}
          <span className="text-sm text-m3-on-surface-variant ml-1 font-semibold">/ {goalFocusMinutes}m</span>
        </span>
        <div className="h-1.5 w-full bg-m3-surface-container-highest rounded-full overflow-hidden mt-2.5 shadow-inner">
          <motion.div initial={{ width: 0 }} animate={{ width: `${progressFocus}%` }} className="h-full bg-purple-500 rounded-full" />
        </div>
      </div>
    </div>
  );

  const WidgetProtein = () => (
    <div className="bg-m3-surface-container-low rounded-3xl transition-transform hover:scale-[1.02] p-4 flex flex-col justify-between h-32 border border-m3-outline/10 shadow-sm">
      <div className="flex justify-between items-center">
        <span className="text-[11px] font-semibold text-m3-on-surface-variant uppercase tracking-wider flex items-center gap-1.5">
          <Brain size={16} className="text-amber-500" weight="fill" /> Proteína
        </span>
        <span className="text-[11px] font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-md">{Math.round(progressProtein)}%</span>
      </div>
      <div>
        <span className="text-3xl font-extrabold text-m3-on-background block leading-none tracking-tight">
          {todayProtein}
          <span className="text-sm text-m3-on-surface-variant ml-1 font-semibold">/ {goalProtein}g</span>
        </span>
        <div className="h-1.5 w-full bg-m3-surface-container-highest rounded-full overflow-hidden mt-2.5 shadow-inner">
          <motion.div initial={{ width: 0 }} animate={{ width: `${progressProtein}%` }} className="h-full bg-amber-500 rounded-full" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-4 space-y-6 pb-12 min-h-full">
      {/* Header */}
      <header className="pt-2 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-m3-on-background tracking-tight">Olá, {profile.name.split(' ')[0]}</h1>
          <p className="text-m3-on-surface-variant font-medium mt-1 capitalize text-sm">
            {format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsLayoutEditOpen(true)}
            className="w-11 h-11 rounded-full bg-m3-surface-container flex items-center justify-center text-m3-on-surface-variant hover:text-m3-primary hover:bg-m3-surface-container-high transition-all active:scale-95 shadow-sm"
            title="Organizar Painel"
          >
            <SquaresFour size={22} weight="fill" />
          </button>
          <div className={`w-12 h-12 rounded-full flex items-center justify-center overflow-hidden border-[3px] border-m3-surface-container shadow-sm ${profile.avatarUrl && !imgError ? 'bg-m3-primary-container' : ActiveIconConfig.bg}`}>
            {profile.avatarUrl && !imgError ? (
              <img src={profile.avatarUrl} alt="Avatar" className="w-full h-full object-cover" onError={() => setImgError(true)} />
            ) : (
              <ActiveIcon size={24} weight="fill" className={ActiveIconConfig.color} />
            )}
          </div>
        </div>
      </header>

      {/* Dynamic Layout of Widgets */}
      <div className="grid grid-cols-2 gap-4 auto-rows-max">
        <AnimatePresence>
          {activeLayout.map((widgetId) => {
            const size = widgetSizes[widgetId] || (widgetId === "calories" || widgetId === "tasks" ? "large" : "small");
            const colSpan = size === "large" ? "col-span-2" : "col-span-1";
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

      {/* Empty State Layout */}
      {activeLayout.length === 0 && (
        <div className="text-center p-12 text-m3-on-surface-variant bg-m3-surface-container/30 border-2 border-dashed border-m3-outline/20 rounded-3xl flex flex-col items-center gap-3">
          <EyeSlash size={32} weight="duotone" className="opacity-50" />
          <p className="text-sm font-medium">Você ocultou todos os cards.<br/>Toque no ícone superior para organizá-los.</p>
        </div>
      )}

      {/* Layout Edit Modal */}
      {document.getElementById('portal-root') && createPortal(
        <AnimatePresence>
          {isLayoutEditOpen && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4 pointer-events-auto">
              <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 10 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 10 }}
                className="bg-m3-surface p-6 rounded-[28px] w-full max-w-sm border border-m3-outline/10 shadow-2xl"
              >
              <h3 className="text-xl font-bold mb-1 text-m3-on-surface">Organizar Painel</h3>
              <p className="text-sm text-m3-on-surface-variant mb-5">Reordene, mude o tamanho ou oculte os cards do topo.</p>
              
              <div className="space-y-3 mb-6 max-h-[400px] overflow-y-auto pr-2 no-scrollbar">
                {[
                  ...activeLayout,
                  ...DEFAULT_HOME_LAYOUT.filter(id => !activeLayout.includes(id))
                ].map((widgetId, index) => {
                  const isActive = activeLayout.includes(widgetId);
                  const activeIndex = activeLayout.indexOf(widgetId);
                  const isFirst = activeIndex === 0;
                  const isLast = activeIndex === activeLayout.length - 1;
                  const size = widgetSizes[widgetId] || (widgetId === "calories" || widgetId === "tasks" ? "large" : "small");

                  const info = 
                    widgetId === "calories" ? { label: "Calorias (Consumo)", icon: Fire, color: "text-orange-400" } :
                    widgetId === "tasks" ? { label: "Tarefas Diárias", icon: ListChecks, color: "text-m3-primary" } :
                    widgetId === "bmi" ? { label: "Índice de Massa Corporal (IMC)", icon: Target, color: "text-teal-400" } :
                    widgetId === "weight" ? { label: "Acompanhamento de Peso", icon: TrendUp, color: "text-blue-500" } :
                    widgetId === "focus" ? { label: "Sessões de Foco", icon: Clock, color: "text-purple-400" } :
                    { label: "Consumo de Proteínas", icon: Brain, color: "text-amber-500" };

                  const Icon = info.icon;

                  return (
                    <div 
                      key={widgetId} 
                      className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all ${
                        isActive 
                          ? "bg-m3-surface-container-high border-m3-outline/20 shadow-sm" 
                          : "bg-m3-surface-container-lowest border-dashed border-m3-outline/10 opacity-60"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`p-2.5 rounded-xl shrink-0 ${isActive ? 'bg-m3-surface-container-highest' : 'bg-m3-surface-container'}`}>
                          <Icon size={20} className={info.color} weight="fill" />
                        </div>
                        <div className="text-left min-w-0">
                          <p className="text-[13px] font-bold text-m3-on-surface truncate leading-tight">{info.label}</p>
                          <span className="text-[10px] font-bold text-m3-on-surface-variant uppercase tracking-wider block mt-1">
                            {isActive ? (size === "large" ? "Largura Total" : "Meia Largura") : "Oculto"}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        {/* Toggle Size */}
                        {isActive && (
                          <button
                            onClick={() => toggleWidgetSize(widgetId)}
                            className="p-1.5 hover:bg-m3-surface-container-highest rounded-lg text-m3-on-surface-variant transition-colors"
                            title={size === "large" ? "Tornar menor" : "Tornar maior"}
                          >
                            {size === "large" ? <ArrowsIn size={16} weight="bold" /> : <ArrowsOut size={16} weight="bold" />}
                          </button>
                        )}

                        {/* Reorder Up */}
                        {isActive && (
                          <button
                            disabled={isFirst}
                            onClick={() => moveWidget(activeIndex, -1)}
                            className="p-1.5 hover:bg-m3-surface-container-highest disabled:opacity-30 rounded-lg text-m3-on-surface-variant transition-all"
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
                            className="p-1.5 hover:bg-m3-surface-container-highest disabled:opacity-30 rounded-lg text-m3-on-surface-variant transition-all"
                            title="Descer"
                          >
                            <CaretDown size={16} weight="bold" />
                          </button>
                        )}

                        {/* Visibility Toggle */}
                        <button
                          onClick={() => toggleWidget(widgetId)}
                          className={`p-1.5 rounded-lg transition-colors ${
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
                className="w-full py-3.5 bg-m3-primary hover:bg-m3-primary/90 text-m3-on-primary rounded-2xl font-bold transition-all shadow-sm"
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
      <div className="pt-2">
        <h3 className="text-xl font-bold text-m3-on-background mb-4 tracking-tight">Minhas Tarefas</h3>
        <TaskList tasks={tasks} profileId={profile.id!} today={today} />
      </div>

      {/* Add Modal */}
      {document.getElementById('portal-root') && createPortal(
        <AnimatePresence>
          {isAddOpen && (
            <div className="absolute inset-0 z-[100] flex items-end pointer-events-auto">
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }} 
                onClick={() => setIsAddOpen(false)} 
                className="absolute inset-0 bg-black/60 backdrop-blur-md" 
              />
              <motion.div
                initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="relative w-full max-w-lg mx-auto bg-m3-surface rounded-t-[32px] p-6 shadow-2xl z-10"
              >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-extrabold text-m3-on-background">Nova Tarefa</h3>
                <button onClick={() => setIsAddOpen(false)} className="p-2 bg-m3-surface-container rounded-full text-m3-on-surface-variant hover:bg-m3-surface-container-high transition-colors">
                  <X size={20} weight="bold" />
                </button>
              </div>
              <input 
                type="text" 
                value={newTaskTitle}
                onChange={e => setNewTaskTitle(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleAdd(); }}
                placeholder="O que você precisa fazer?"
                className="w-full bg-m3-surface-container text-m3-on-background text-base font-medium rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-m3-primary/50 mb-6 transition-all"
                autoFocus
              />

              <div className="mb-8 space-y-6">
                <div className="space-y-3">
                  <label className="text-sm font-bold text-m3-on-surface-variant pl-1">Categoria</label>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setNewTaskCategory('personal')}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-1.5 ${newTaskCategory === 'personal' ? 'bg-m3-primary text-m3-on-primary shadow-md' : 'bg-m3-surface-container hover:bg-m3-surface-container-high text-m3-on-surface-variant'}`}
                    >
                      <User size={16} weight={newTaskCategory === 'personal' ? 'fill' : 'regular'} /> Pessoal
                    </button>
                    <button 
                      onClick={() => setNewTaskCategory('fitness')}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-1.5 ${newTaskCategory === 'fitness' ? 'bg-m3-primary text-m3-on-primary shadow-md' : 'bg-m3-surface-container hover:bg-m3-surface-container-high text-m3-on-surface-variant'}`}
                    >
                      <Fire size={16} weight={newTaskCategory === 'fitness' ? 'fill' : 'regular'} /> Treino
                    </button>
                    <button 
                      onClick={() => setNewTaskCategory('work')}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-1.5 ${newTaskCategory === 'work' ? 'bg-m3-primary text-m3-on-primary shadow-md' : 'bg-m3-surface-container hover:bg-m3-surface-container-high text-m3-on-surface-variant'}`}
                    >
                      <Brain size={16} weight={newTaskCategory === 'work' ? 'fill' : 'regular'} /> Trabalho
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-bold text-m3-on-surface-variant pl-1">Recorrência</label>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setNewTaskRecurrence('none')}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${newTaskRecurrence === 'none' ? 'bg-m3-secondary text-m3-on-secondary shadow-md' : 'bg-m3-surface-container hover:bg-m3-surface-container-high text-m3-on-surface-variant'}`}
                    >
                      Não repete
                    </button>
                    <button 
                      onClick={() => setNewTaskRecurrence('daily')}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${newTaskRecurrence === 'daily' ? 'bg-m3-secondary text-m3-on-secondary shadow-md' : 'bg-m3-surface-container hover:bg-m3-surface-container-high text-m3-on-surface-variant'}`}
                    >
                      Diário
                    </button>
                  </div>
                </div>
              </div>

              <button 
                onClick={handleAdd}
                disabled={!newTaskTitle.trim()}
                className="w-full py-4 bg-m3-primary text-m3-on-primary rounded-2xl font-extrabold text-base disabled:opacity-50 active:scale-[0.98] transition-transform shadow-md"
              >
                Adicionar Tarefa
              </button>
            </motion.div>
          </div>
        )}
        </AnimatePresence>,
        document.getElementById('portal-root')!
      )}

      {/* FAB */}
      {document.getElementById('portal-root') && createPortal(
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsAddOpen(true)}
          className="absolute bottom-[calc(90px+env(safe-area-inset-bottom))] right-5 h-[60px] w-[60px] bg-m3-primary-container text-m3-on-primary-container rounded-2xl flex items-center justify-center shadow-lg shadow-m3-primary-container/30 z-40 pointer-events-auto transition-colors hover:bg-m3-primary-container/90"
        >
          <Plus size={30} weight="bold" />
        </motion.button>,
        document.getElementById('portal-root')!
      )}
    </div>
  );
}
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState<'fitness' | 'work' | 'personal'>('personal');
  const [newTaskRecurrence, setNewTaskRecurrence] = useState<'none' | 'daily' | 'custom'>('none');
  const [isLayoutEditOpen, setIsLayoutEditOpen] = useState(false);
  
  const { isTrainingDay, currentGoalCalories, currentGoalProtein, today } = useDailyGoals(profile);
  const allTasks = useLiveQuery(() => db.tasks.where('profileId').equals(profile.id!).toArray(), [profile.id]);
  
  // Filter tasks that belong to today (either created today or recurring)
  const tasks = allTasks?.filter(t => t.dateStr === today || t.recurrence === 'daily') || [];

  const todayFoods = useLiveQuery(() => db.foods.where({ profileId: profile.id!, dateStr: today }).toArray(), [profile.id]);
  const sessions = useLiveQuery(() => db.sessions.where({ profileId: profile.id!, dateStr: today }).toArray(), [profile.id]);
  const weightLogs = useLiveQuery(() => db.weightLogs.where('profileId').equals(profile.id!).toArray(), [profile.id]);
  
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

  const WidgetCalories = () => (
    <div className="bg-m3-surface-container rounded-2xl transition-transform hover:scale-[1.01] active:scale-[0.99] p-4 relative overflow-hidden shadow-sm flex flex-col justify-between h-32 border border-m3-outline/5">
      <h2 className="text-m3-on-surface-variant font-medium text-[11px] tracking-wider uppercase flex items-center gap-1.5 truncate min-w-0">
        <Fire size={14} className="text-orange-400" weight="fill" /> Calorias
      </h2>
      <div className="mt-auto mb-2">
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-m3-on-background">{Math.round(todayCalories)}</span>
          <span className="text-m3-on-surface-variant font-medium text-xs">/ {currentGoalCalories} kcal</span>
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
  );

  const WidgetTasks = () => (
    <div className="bg-m3-surface-container rounded-2xl transition-transform hover:scale-[1.01] active:scale-[0.99] p-4 relative overflow-hidden shadow-sm flex flex-col justify-between h-32 border border-m3-outline/5">
      <div className="absolute top-0 right-0 p-3 opacity-5 pointer-events-none">
        <ListChecks size={60} />
      </div>
      <div className="relative z-10 flex flex-col h-full justify-between">
        <h2 className="text-m3-on-surface-variant font-medium text-[11px] tracking-wider uppercase flex items-center gap-1.5 truncate min-w-0">
          <ListChecks size={14} className="text-m3-primary" weight="fill" /> Tarefas
        </h2>
        <div className="mt-auto mb-2">
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-m3-on-background">{Math.round(progressTasks)}%</span>
            <span className="text-m3-on-surface-variant font-medium text-xs">concluídas</span>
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
  );

  const WidgetBMI = () => (
    <div className="bg-m3-surface-container-low rounded-2xl transition-transform hover:scale-[1.01] p-4 flex flex-col justify-between h-32 border border-m3-outline/10 shadow-sm">
      <span className="text-[11px] font-bold text-m3-on-surface-variant uppercase tracking-wider flex items-center gap-1.5">
        <Target size={14} className="text-teal-400" weight="fill" /> IMC
      </span>
      <div>
        <span className="text-2xl font-extrabold text-m3-on-background block leading-none mb-1">{bmiData.bmi}</span>
        <span className={`text-[10px] font-bold ${bmiData.color} px-2 py-0.5 rounded-full bg-m3-surface-container-high border border-m3-outline/5`}>{bmiData.label}</span>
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
    <div className="bg-m3-surface-container-low rounded-2xl transition-transform hover:scale-[1.01] p-4 flex flex-col justify-between h-32 border border-m3-outline/10 shadow-sm relative">
      <span className="text-[11px] font-bold text-m3-on-surface-variant uppercase tracking-wider flex items-center justify-between">
        <span className="flex items-center gap-1.5"><TrendUp size={14} className="text-blue-500" weight="fill" /> Peso</span>
        <button onClick={() => setIsLoggingWeight(true)} className="text-m3-primary hover:text-m3-primary/80"><Plus size={16} weight="bold" /></button>
      </span>
      {isLoggingWeight ? (
        <form onSubmit={handleLogWeight} className="flex gap-2 items-center mt-2">
          <input 
            type="number" step="0.1" autoFocus
            value={newWeight} onChange={e => setNewWeight(e.target.value)}
            className="w-full bg-m3-surface-container rounded-lg px-2 py-1 outline-none text-sm font-bold text-m3-on-surface focus:ring-1 focus:ring-m3-primary"
            placeholder="Kg..."
          />
          <button type="submit" className="bg-m3-primary text-m3-on-primary rounded-lg p-1.5"><CheckCircle size={16} weight="fill" /></button>
          <button type="button" onClick={() => setIsLoggingWeight(false)} className="bg-m3-surface-container-highest text-m3-on-surface p-1.5 rounded-lg"><X size={16} /></button>
        </form>
      ) : (
        <div>
          <span className="text-2xl font-extrabold text-m3-on-background block leading-none">
            {currentWeight}
            <span className="text-xs text-m3-on-surface-variant ml-0.5 font-semibold">{profile.unitWeight || 'kg'}</span>
          </span>
          {profile.targetWeight ? (
            <span className="text-[10px] font-bold text-m3-primary block truncate mt-1">
              Meta: {profile.targetWeight} {profile.unitWeight || 'kg'} ({currentWeight > profile.targetWeight ? `-${(currentWeight - profile.targetWeight).toFixed(1)}` : `+${(profile.targetWeight - currentWeight).toFixed(1)}`})
            </span>
          ) : (
            <span className="text-[10px] font-medium text-m3-on-surface-variant block mt-1">Meta: Manter</span>
          )}
        </div>
      )}
    </div>
  );

  const WidgetFocus = () => (
    <div className="bg-m3-surface-container-low rounded-2xl transition-transform hover:scale-[1.01] p-4 flex flex-col justify-between h-32 border border-m3-outline/10 shadow-sm">
      <div className="flex justify-between items-center">
        <span className="text-[11px] font-bold text-m3-on-surface-variant uppercase tracking-wider flex items-center gap-1.5">
          <Clock size={14} className="text-purple-400" weight="fill" /> Foco
        </span>
        <span className="text-[10px] font-bold text-purple-400">{Math.round(progressFocus)}%</span>
      </div>
      <div>
        <span className="text-2xl font-extrabold text-m3-on-background block leading-none">
          {todayFocusMinutes}
          <span className="text-xs text-m3-on-surface-variant ml-0.5 font-semibold">/ {goalFocusMinutes}m</span>
        </span>
        <div className="h-1 w-full bg-m3-surface-container-highest rounded-full overflow-hidden mt-1.5">
          <motion.div initial={{ width: 0 }} animate={{ width: `${progressFocus}%` }} className="h-full bg-purple-500" />
        </div>
      </div>
    </div>
  );

  const WidgetProtein = () => (
    <div className="bg-m3-surface-container-low rounded-2xl transition-transform hover:scale-[1.01] p-4 flex flex-col justify-between h-32 border border-m3-outline/10 shadow-sm">
      <div className="flex justify-between items-center">
        <span className="text-[11px] font-bold text-m3-on-surface-variant uppercase tracking-wider flex items-center gap-1.5">
          <Brain size={14} className="text-amber-500" weight="fill" /> Proteína
        </span>
        <span className="text-[10px] font-bold text-orange-400">{Math.round(progressProtein)}%</span>
      </div>
      <div>
        <span className="text-2xl font-extrabold text-m3-on-background block leading-none">
          {todayProtein}
          <span className="text-xs text-m3-on-surface-variant ml-0.5 font-semibold">/ {goalProtein}g</span>
        </span>
        <div className="h-1 w-full bg-m3-surface-container-highest rounded-full overflow-hidden mt-1.5">
          <motion.div initial={{ width: 0 }} animate={{ width: `${progressProtein}%` }} className="h-full bg-orange-400" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-4 space-y-5 pb-12 min-h-full">
      <header className="pt-2 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-m3-on-background tracking-tight">Olá, {profile.name.split(' ')[0]}</h1>
          <p className="text-m3-on-surface-variant font-medium mt-1 capitalize">
            {format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsLayoutEditOpen(true)}
            className="w-10 h-10 rounded-full bg-m3-surface-container flex items-center justify-center text-m3-on-surface-variant hover:text-m3-primary transition-all active:scale-90"
            title="Organizar Painel"
          >
            <SquaresFour size={24} weight="fill" />
          </button>
          <div className={`w-12 h-12 rounded-full flex items-center justify-center overflow-hidden border-2 border-m3-surface-container shadow-sm ${profile.avatarUrl && !imgError ? 'bg-m3-primary-container' : ActiveIconConfig.bg}`}>
            {profile.avatarUrl && !imgError ? (
              <img src={profile.avatarUrl} alt="Avatar" className="w-full h-full object-cover" onError={() => setImgError(true)} />
            ) : (
              <ActiveIcon size={24} weight="fill" className={ActiveIconConfig.color} />
            )}
          </div>
        </div>
      </header>

      {/* Dynamic Layout of Widgets */}
      <div className="grid grid-cols-2 gap-3 auto-rows-max">
        <AnimatePresence>
          {activeLayout.map((widgetId) => {
            const size = widgetSizes[widgetId] || (widgetId === "calories" || widgetId === "tasks" ? "large" : "small");
            const colSpan = size === "large" ? "col-span-2" : "col-span-1";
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
        <div className="text-center p-10 text-m3-on-surface-variant bg-m3-surface-container/30 border-2 border-dashed border-m3-outline/10 rounded-2xl">
          Você ocultou todos os cards. Toque no ícone de grade no topo para organizá-los.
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
                className="bg-m3-surface p-6 rounded-3xl w-full max-w-sm border border-m3-outline/10 shadow-2xl"
              >
              <h3 className="text-xl font-bold mb-1 text-m3-on-surface">Organizar Painel</h3>
              <p className="text-xs text-m3-on-surface-variant mb-4">Reordene, mude o tamanho ou oculte os cards do topo.</p>
              
              <div className="space-y-3 mb-6 max-h-[350px] overflow-y-auto pr-1 no-scrollbar">
                {[
                  ...activeLayout,
                  ...DEFAULT_HOME_LAYOUT.filter(id => !activeLayout.includes(id))
                ].map((widgetId, index) => {
                  const isActive = activeLayout.includes(widgetId);
                  const activeIndex = activeLayout.indexOf(widgetId);
                  const isFirst = activeIndex === 0;
                  const isLast = activeIndex === activeLayout.length - 1;
                  const size = widgetSizes[widgetId] || (widgetId === "calories" || widgetId === "tasks" ? "large" : "small");

                  const info = 
                    widgetId === "calories" ? { label: "Calorias (Consumo)", icon: Fire, color: "text-orange-400" } :
                    widgetId === "tasks" ? { label: "Tarefas Diárias", icon: ListChecks, color: "text-m3-primary" } :
                    widgetId === "bmi" ? { label: "Índice de Massa Corporal (IMC)", icon: Target, color: "text-teal-400" } :
                    widgetId === "weight" ? { label: "Acompanhamento de Peso", icon: TrendUp, color: "text-blue-500" } :
                    widgetId === "focus" ? { label: "Sessões de Foco", icon: Clock, color: "text-purple-400" } :
                    { label: "Consumo de Proteínas", icon: Brain, color: "text-amber-500" };

                  const Icon = info.icon;

                  return (
                    <div 
                      key={widgetId} 
                      className={`flex items-center justify-between p-3 rounded-2xl border transition-all ${
                        isActive 
                          ? "bg-m3-surface-container-high border-m3-outline/20 shadow-sm" 
                          : "bg-m3-surface-container-lowest border-dashed border-m3-outline/10 opacity-60"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`p-2 rounded-xl shrink-0 ${isActive ? 'bg-m3-surface-container-highest' : 'bg-m3-surface-container'}`}>
                          <Icon size={18} className={info.color} weight="fill" />
                        </div>
                        <div className="text-left min-w-0">
                          <p className="text-sm font-bold text-m3-on-surface truncate leading-tight">{info.label}</p>
                          <span className="text-[10px] font-bold text-m3-on-surface-variant uppercase tracking-wider block mt-0.5">
                            {isActive ? (size === "large" ? "Largura Total" : "Meia Largura") : "Oculto"}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-0.5">
                        {/* Toggle Size */}
                        {isActive && (
                          <button
                            onClick={() => toggleWidgetSize(widgetId)}
                            className="p-1.5 hover:bg-m3-surface-container-highest rounded-lg text-m3-on-surface-variant transition-colors"
                            title={size === "large" ? "Tornar menor" : "Tornar maior"}
                          >
                            {size === "large" ? <ArrowsIn size={14} weight="bold" /> : <ArrowsOut size={14} weight="bold" />}
                          </button>
                        )}

                        {/* Reorder Up */}
                        {isActive && (
                          <button
                            disabled={isFirst}
                            onClick={() => moveWidget(activeIndex, -1)}
                            className="p-1.5 hover:bg-m3-surface-container-highest disabled:opacity-30 rounded-lg text-m3-on-surface-variant transition-all"
                            title="Subir"
                          >
                            <CaretUp size={14} weight="bold" />
                          </button>
                        )}

                        {/* Reorder Down */}
                        {isActive && (
                          <button
                            disabled={isLast || activeLayout.length <= 1}
                            onClick={() => moveWidget(activeIndex, 1)}
                            className="p-1.5 hover:bg-m3-surface-container-highest disabled:opacity-30 rounded-lg text-m3-on-surface-variant transition-all"
                            title="Descer"
                          >
                            <CaretDown size={14} weight="bold" />
                          </button>
                        )}

                        {/* Visibility Toggle */}
                        <button
                          onClick={() => toggleWidget(widgetId)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            isActive 
                              ? "text-m3-primary hover:bg-m3-primary/10" 
                              : "text-m3-on-surface-variant hover:bg-m3-surface-container-highest"
                          }`}
                          title={isActive ? "Ocultar card" : "Exibir card"}
                        >
                          {isActive ? <Eye size={16} weight="bold" /> : <EyeSlash size={16} weight="bold" />}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                onClick={() => setIsLayoutEditOpen(false)}
                className="w-full py-3 bg-m3-primary hover:bg-m3-primary/90 text-m3-on-primary rounded-xl font-bold transition-all"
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
      <div className="pt-1">
        <h3 className="text-lg font-bold text-m3-on-background mb-3">Minhas Tarefas</h3>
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
                className="relative w-full max-w-lg mx-auto bg-m3-surface rounded-t-[28px] p-5 shadow-2xl z-10"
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

              <div className="mb-4 space-y-4">
                <div className="space-y-2">
                  <label className="text-[13px] font-medium text-m3-on-surface-variant pl-1">Categoria</label>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setNewTaskCategory('personal')}
                      className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${newTaskCategory === 'personal' ? 'bg-m3-primary text-m3-on-primary shadow-sm' : 'bg-m3-surface-container hover:bg-m3-surface-container-high text-m3-on-surface-variant'}`}
                    >
                      Pessoal
                    </button>
                    <button 
                      onClick={() => setNewTaskCategory('fitness')}
                      className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${newTaskCategory === 'fitness' ? 'bg-m3-primary text-m3-on-primary shadow-sm' : 'bg-m3-surface-container hover:bg-m3-surface-container-high text-m3-on-surface-variant'}`}
                    >
                      Treino
                    </button>
                    <button 
                      onClick={() => setNewTaskCategory('work')}
                      className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${newTaskCategory === 'work' ? 'bg-m3-primary text-m3-on-primary shadow-sm' : 'bg-m3-surface-container hover:bg-m3-surface-container-high text-m3-on-surface-variant'}`}
                    >
                      Trabalho
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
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
        </AnimatePresence>,
        document.getElementById('portal-root')!
      )}

      {/* FAB - Rendered into portal to avoid transform clipping bugs */}
      {document.getElementById('portal-root') && createPortal(
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsAddOpen(true)}
          className="absolute bottom-[calc(90px+env(safe-area-inset-bottom))] right-4 h-14 w-14 bg-m3-primary-container text-m3-on-primary-container rounded-[16px] flex items-center justify-center shadow-lg shadow-m3-primary-container/20 z-40 pointer-events-auto"
        >
          <Plus size={28} weight="bold" />
        </motion.button>,
        document.getElementById('portal-root')!
      )}
    </div>
  );
}
