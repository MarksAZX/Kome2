import { getTodayStr } from "../../lib/date";
import { useLiveQuery } from "../../hooks/useLiveQuery";
import { db, UserProfile } from "../../db";
import { 
  TrendUp, 
  CalendarCheck, 
  Fire, 
  Drop, 
  Lightning, 
  CaretLeft, 
  CaretRight, 
  Medal, 
  CheckCircle, 
  Target, 
  Brain,
  SquaresFour,
  X,
  Eye,
  EyeSlash,
  CaretUp,
  CaretDown,
  ArrowsOut,
  Barbell
} from "@phosphor-icons/react";
import { 
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useState } from "react";
import { calculateDailyPoints, isValidStreakDay } from "../../lib/health";
import { motion, AnimatePresence } from "motion/react";
import { createPortal } from "react-dom";

const DEFAULT_STATS_LAYOUT = ["summary", "workout_stats", "achievements", "activity", "history", "measurements", "profile"];

export function StatsTab({ profile }: { profile: UserProfile }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [chartType, setChartType] = useState<"calories" | "water" | "weight">("calories");
  const [chartDays, setChartDays] = useState<7 | 15 | 30>(7);
  const [isLayoutEditOpen, setIsLayoutEditOpen] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<string>("all");
  const [statsMetric, setStatsMetric] = useState<"volume" | "totalLoad" | "maxWeight">("totalLoad");

  const activeLayout = profile.statsLayout || DEFAULT_STATS_LAYOUT;

  const todayStr = getTodayStr();
  const foods = useLiveQuery(() => db.foods.where("profileId").equals(profile.id!).toArray(), [profile.id]);
  const waterLogs = useLiveQuery(() => db.waterLogs.where("profileId").equals(profile.id!).toArray(), [profile.id]);
  const tasks = useLiveQuery(() => db.tasks.where("profileId").equals(profile.id!).toArray(), [profile.id]);
  const measurementLogs = useLiveQuery(() => db.measurementLogs.where("profileId").equals(profile.id!).sortBy("timestamp").reverse().toArray(), [profile.id]);
  const weightLogs = useLiveQuery(() => db.weightLogs.where('profileId').equals(profile.id!).toArray(), [profile.id]);
  const exerciseLogs = useLiveQuery(() => db.exerciseLogs.where('profileId').equals(profile.id!).toArray(), [profile.id]);

  const todayFoods = foods?.filter((f) => f.dateStr === todayStr) || [];
  const todayWaterLogs = waterLogs?.filter((w) => w.dateStr === todayStr) || [];
  const todayTasks = tasks?.filter((t) => t.dateStr === todayStr) || [];

  const todayCalories = todayFoods.reduce((acc, f) => acc + f.calories, 0);
  const todayWater = todayWaterLogs.reduce((acc, w) => acc + w.amount, 0);
  const todayProtein = todayFoods.reduce((acc, curr) => acc + (curr.protein || 0), 0) || 0;
  const todayCarbs = todayFoods.reduce((acc, curr) => acc + (curr.carbs || 0), 0) || 0;
  const todayFat = todayFoods.reduce((acc, curr) => acc + (curr.fat || 0), 0) || 0;

  const hMeters = (profile.height || 170) / 100;
  const bmi = ((profile.weight || 70) / (hMeters * hMeters)).toFixed(1);
  let bmiLabel = "Normal";
  let bmiColor = "text-green-500";
  const bmiNum = Number(bmi);
  if (bmiNum < 18.5) { bmiLabel = "Abaixo"; bmiColor = "text-blue-500"; }
  else if (bmiNum > 24.9 && bmiNum < 30) { bmiLabel = "Sobrepeso"; bmiColor = "text-yellow-500"; }
  else if (bmiNum >= 30) { bmiLabel = "Obesidade"; bmiColor = "text-red-500"; }

  const todayCompletedTasks = todayTasks.filter((t) => t.recurrence === "daily" ? !!t.completedDates?.includes(todayStr) : t.completed).length;

  const itemsByDate: Record<string, { foods: any[], tasks: any[], waterLogs: any[] }> = {};
  const ensureDate = (date: string) => { if (!itemsByDate[date]) itemsByDate[date] = { foods: [], tasks: [], waterLogs: [] }; };

  foods?.forEach(f => { ensureDate(f.dateStr); itemsByDate[f.dateStr].foods.push(f); });
  waterLogs?.forEach(w => { ensureDate(w.dateStr); itemsByDate[w.dateStr].waterLogs.push(w); });
  tasks?.forEach(t => {
    if (t.recurrence === "daily" && t.completedDates) {
      t.completedDates.forEach((d: string) => { ensureDate(d); itemsByDate[d].tasks.push({ ...t, completed: true }); });
    } else if (t.completed) {
      ensureDate(t.dateStr); itemsByDate[t.dateStr].tasks.push(t);
    }
  });

  const validDates = Object.keys(itemsByDate).filter(date => {
    const data = itemsByDate[date];
    const points = calculateDailyPoints(data.foods, data.tasks, data.waterLogs);
    return isValidStreakDay(points);
  });
  const uniqueDates = validDates.sort((a, b) => b.localeCompare(a));

  let currentStreak = 0;
  if (uniqueDates.length > 0) {
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterdayStr = getTodayStr(yesterdayDate);
    let tempDate = new Date();
    if (uniqueDates.includes(todayStr)) {
      while (uniqueDates.includes(getTodayStr(tempDate))) {
        currentStreak++; tempDate.setDate(tempDate.getDate() - 1);
      }
    } else if (uniqueDates.includes(yesterdayStr)) {
      tempDate = new Date(yesterdayDate);
      while (uniqueDates.includes(getTodayStr(tempDate))) {
        currentStreak++; tempDate.setDate(tempDate.getDate() - 1);
      }
    }
  }

  const getDynamicChartData = () => {
    const dataList = [];
    const now = new Date();
    for (let i = chartDays - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = getTodayStr(d);
      const shortLabel = d.toLocaleDateString("pt-BR", { day: "numeric" });
      let val = 0;
      if (chartType === "calories") {
        const dayFoods = foods?.filter(f => f.dateStr === dateStr) || [];
        val = dayFoods.reduce((acc, f) => acc + f.calories, 0);
      } else if (chartType === "water") {
        const dayWater = waterLogs?.filter(w => w.dateStr === dateStr) || [];
        val = dayWater.reduce((acc, w) => acc + w.amount, 0);
      } else if (chartType === "weight") {
        const dayWeight = weightLogs?.filter(w => w.dateStr === dateStr) || [];
        val = dayWeight.length > 0 ? dayWeight[dayWeight.length - 1].weight : 0;
      }
      dataList.push({ date: shortLabel, value: val, dateFull: dateStr });
    }
    return dataList;
  };

  const displayData = getDynamicChartData();

  const hasWaterBadge = currentStreak >= 7;
  const hasTaskBadge = todayTasks.length > 0 && todayCompletedTasks === todayTasks.length;
  const hasCalorieBadge = todayCalories <= profile.goalCalories && todayCalories > profile.goalCalories * 0.8;
  const totalBadges = [hasWaterBadge, hasTaskBadge, hasCalorieBadge].filter(Boolean).length;
  const allFoodsCount = foods?.length || 0;
  const totalWaterLogged = waterLogs?.reduce((acc, w) => acc + w.amount, 0) || 0;

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();
  const daysInMonth = getDaysInMonth(currentMonth.getFullYear(), currentMonth.getMonth());
  const firstDayOfMonth = getFirstDayOfMonth(currentMonth.getFullYear(), currentMonth.getMonth());

  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));

  const toggleWidget = async (widgetId: string) => {
    let newLayout = [...activeLayout];
    if (newLayout.includes(widgetId)) {
      newLayout = newLayout.filter(id => id !== widgetId);
    } else {
      newLayout.push(widgetId);
    }
    await db.profiles.update(profile.id!, { statsLayout: newLayout });
  };

  const moveWidget = async (index: number, direction: -1 | 1) => {
    const newLayout = [...activeLayout];
    if (index + direction < 0 || index + direction >= newLayout.length) return;
    const temp = newLayout[index];
    newLayout[index] = newLayout[index + direction];
    newLayout[index + direction] = temp;
    await db.profiles.update(profile.id!, { statsLayout: newLayout });
  };

  const WidgetSummary = () => (
      <div className="bg-m3-surface-container rounded-2xl transition-transform hover:scale-[1.02] active:scale-[0.98] p-6 shadow-md border border-m3-outline/10 relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-m3-primary-container text-m3-on-primary-container rounded-lg">
                <CalendarCheck size={20} weight="fill" />
              </div>
              <span className="font-medium text-base text-m3-on-surface">Resumo de Hoje</span>
            </div>
            {currentStreak > 0 && (
              <div className="flex items-center gap-1.5 bg-m3-primary/10 px-3 py-1 rounded-full border border-m3-primary/20">
                <Lightning size={16} weight="fill" className="text-m3-primary" />
                <span className="font-bold text-sm text-m3-primary">{currentStreak} {currentStreak === 1 ? "Dia" : "Dias"} Seguidos</span>
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div className="bg-m3-surface-container-low rounded-2xl p-4 flex flex-col items-start gap-2 border border-m3-outline/5">
              <div className="p-2 bg-m3-tertiary-container text-m3-on-tertiary-container rounded-lg">
                <Fire size={20} weight="fill" />
              </div>
              <div>
                <span className="block text-2xl font-bold text-m3-on-background">{todayCalories}</span>
                <span className="text-xs font-medium text-m3-on-surface-variant">Calorias (kcal)</span>
              </div>
            </div>
            <div className="bg-m3-surface-container-low rounded-2xl p-4 flex flex-col items-start gap-2 border border-m3-outline/5">
              <div className="p-2 bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-lg">
                <Drop size={20} weight="fill" />
              </div>
              <div>
                <span className="block text-2xl font-bold text-m3-on-background">{todayWater}</span>
                <span className="text-xs font-medium text-m3-on-surface-variant">Água (ml)</span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-m3-surface-container-low rounded-2xl p-3 flex flex-col items-center justify-center text-center border border-m3-outline/5">
              <span className="text-lg font-black text-m3-on-background">{todayProtein}g</span>
              <span className="text-[10px] uppercase tracking-wider font-bold text-m3-on-surface-variant">Proteína</span>
            </div>
            <div className="bg-m3-surface-container-low rounded-2xl p-3 flex flex-col items-center justify-center text-center border border-m3-outline/5">
              <span className="text-lg font-black text-m3-on-background">{todayCarbs}g</span>
              <span className="text-[10px] uppercase tracking-wider font-bold text-m3-on-surface-variant">Carb</span>
            </div>
            <div className="bg-m3-surface-container-low rounded-2xl p-3 flex flex-col items-center justify-center text-center border border-m3-outline/5">
              <span className="text-lg font-black text-m3-on-background">{todayFat}g</span>
              <span className="text-[10px] uppercase tracking-wider font-bold text-m3-on-surface-variant">Gord</span>
            </div>
          </div>
        </div>
      </div>
  );

  const WidgetAchievements = () => (
      <div className="bg-m3-surface-container rounded-2xl p-5 shadow-sm border border-m3-outline/5 space-y-4">
        <div>
          <div className="flex items-center gap-3 text-m3-on-surface-variant">
            <Medal size={20} weight="fill" className="text-yellow-500" />
            <span className="font-bold text-base text-m3-on-surface">Conquistas de Hoje</span>
            <span className="ml-auto text-xs font-bold bg-m3-surface-container-high px-2 py-1 rounded-full">{totalBadges} / 3</span>
          </div>
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 mt-3">
            <div className={`flex-shrink-0 w-28 rounded-2xl p-3 flex flex-col items-center justify-center text-center border ${hasWaterBadge ? 'bg-blue-500/10 border-blue-500/30' : 'bg-m3-surface-container-low border-m3-outline/5 opacity-50 grayscale'}`}>
              <Drop size={22} weight={hasWaterBadge ? 'fill' : 'regular'} className={hasWaterBadge ? 'text-blue-500 mb-1' : 'text-m3-on-surface-variant mb-1'} />
              <span className="text-[10px] font-bold text-m3-on-background">Hidratado</span>
              <span className="text-[9px] text-m3-on-surface-variant leading-tight">7 dias seguidos</span>
            </div>
            <div className={`flex-shrink-0 w-28 rounded-2xl p-3 flex flex-col items-center justify-center text-center border ${hasTaskBadge ? 'bg-green-500/10 border-green-500/30' : 'bg-m3-surface-container-low border-m3-outline/5 opacity-50 grayscale'}`}>
              <CheckCircle size={22} weight={hasTaskBadge ? 'fill' : 'regular'} className={hasTaskBadge ? 'text-green-500 mb-1' : 'text-m3-on-surface-variant mb-1'} />
              <span className="text-[10px] font-bold text-m3-on-background">Produtivo</span>
              <span className="text-[9px] text-m3-on-surface-variant leading-tight">Tarefas completas</span>
            </div>
            <div className={`flex-shrink-0 w-28 rounded-2xl p-3 flex flex-col items-center justify-center text-center border ${hasCalorieBadge ? 'bg-orange-500/10 border-orange-500/30' : 'bg-m3-surface-container-low border-m3-outline/5 opacity-50 grayscale'}`}>
              <Target size={22} weight={hasCalorieBadge ? 'fill' : 'regular'} className={hasCalorieBadge ? 'text-orange-500 mb-1' : 'text-m3-on-surface-variant mb-1'} />
              <span className="text-[10px] font-bold text-m3-on-background">Na Meta</span>
              <span className="text-[9px] text-m3-on-surface-variant leading-tight">Calorias na faixa</span>
            </div>
          </div>
        </div>
        <div className="pt-3 border-t border-m3-outline/10 space-y-3">
          <span className="font-bold text-sm text-m3-on-surface block">Marcos de Longo Prazo</span>
          <div className="space-y-2.5">
            <div className="p-3 bg-m3-surface-container-low rounded-2xl border border-m3-outline/5">
              <div className="flex justify-between items-center text-xs font-bold text-m3-on-background mb-1">
                <span>Iniciante Saudável (Registros)</span>
                <span className="text-m3-primary">{Math.min(100, Math.round((allFoodsCount / 5) * 100))}%</span>
              </div>
              <div className="text-[10px] text-m3-on-surface-variant mb-1.5">Registre 5 alimentos ({allFoodsCount}/5)</div>
              <div className="h-1.5 w-full bg-m3-surface-container-high rounded-full overflow-hidden">
                <div style={{ width: `${Math.min(100, (allFoodsCount / 5) * 100)}%` }} className="h-full bg-m3-primary transition-all duration-500" />
              </div>
            </div>
            <div className="p-3 bg-m3-surface-container-low rounded-2xl border border-m3-outline/5">
              <div className="flex justify-between items-center text-xs font-bold text-m3-on-background mb-1">
                <span>Mestre d'Água (Hidratação)</span>
                <span className="text-blue-500">{Math.min(100, Math.round((totalWaterLogged / 10000) * 100))}%</span>
              </div>
              <div className="text-[10px] text-m3-on-surface-variant mb-1.5">Beba um total de 10L ({totalWaterLogged}ml/10000ml)</div>
              <div className="h-1.5 w-full bg-m3-surface-container-high rounded-full overflow-hidden">
                <div style={{ width: `${Math.min(100, (totalWaterLogged / 10000) * 100)}%` }} className="h-full bg-blue-500 transition-all duration-500" />
              </div>
            </div>
          </div>
        </div>
      </div>
  );

  const WidgetActivity = () => (
      <div className="bg-m3-surface-container rounded-2xl transition-transform hover:scale-[1.02] active:scale-[0.98] p-6 shadow-md border border-m3-outline/10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-m3-secondary-container text-m3-on-secondary-container rounded-lg">
              <CalendarCheck size={20} weight="fill" />
            </div>
            <span className="font-medium text-base text-m3-on-surface">Atividade</span>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={prevMonth} className="p-1.5 text-m3-on-surface-variant hover:bg-m3-surface-container-highest rounded-full transition-colors"><CaretLeft size={20} weight="bold" /></button>
            <span className="font-bold text-sm text-m3-on-background capitalize w-24 text-center">
              {currentMonth.toLocaleString("pt-BR", { month: "short", year: "numeric" })}
            </span>
            <button onClick={nextMonth} className="p-1.5 text-m3-on-surface-variant hover:bg-m3-surface-container-highest rounded-full transition-colors"><CaretRight size={20} weight="bold" /></button>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center mb-2">
          {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((day) => (
            <div key={day} className="text-[10px] font-bold text-m3-on-surface-variant uppercase tracking-wider py-1">{day}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: firstDayOfMonth }).map((_, i) => <div key={`empty-${i}`} className="aspect-square rounded-full"></div>)}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const dateObj = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
            const dateStr = getTodayStr(dateObj);
            const hasActivity = uniqueDates.includes(dateStr);
            const isToday = dateStr === todayStr;
            return (
              <div key={day} className={`aspect-square rounded-full flex items-center justify-center text-sm font-bold transition-all ${hasActivity ? "bg-m3-primary text-m3-on-primary shadow-sm scale-110" : isToday ? "bg-m3-surface-container-highest text-m3-on-surface" : "text-m3-on-surface-variant hover:bg-m3-surface-container-high"}`}>
                {day}
              </div>
            );
          })}
        </div>
      </div>
  );

  const getWorkoutChartData = () => {
    if (!exerciseLogs || exerciseLogs.length === 0) return [];

    const weeksData = [];
    const now = new Date();
    
    for (let w = 3; w >= 0; w--) {
      const startDay = new Date();
      startDay.setDate(now.getDate() - (7 * w + 6));
      startDay.setHours(0,0,0,0);
      
      const endDay = new Date();
      endDay.setDate(now.getDate() - (7 * w));
      endDay.setHours(23,59,59,999);
      
      const weekLogs = exerciseLogs.filter(log => {
        const logDate = new Date(log.dateStr + "T12:00:00");
        return logDate >= startDay && logDate <= endDay;
      });

      const filteredLogs = selectedExercise === "all" 
        ? weekLogs 
        : weekLogs.filter(log => log.exerciseName.toLowerCase() === selectedExercise.toLowerCase());

      let val = 0;
      if (statsMetric === "volume") {
        val = filteredLogs.reduce((acc: number, log: any) => {
          return acc + log.sets.reduce((setAcc: number, set: any) => {
            const effectiveW = set.isPerSide ? (set.weight || 0) * 2 : (set.weight || 0);
            return setAcc + (effectiveW * (set.reps || 0));
          }, 0);
        }, 0);
      } else if (statsMetric === "totalLoad") {
        val = filteredLogs.reduce((acc: number, log: any) => {
          return acc + log.sets.reduce((setAcc: number, set: any) => {
            const effectiveW = set.isPerSide ? (set.weight || 0) * 2 : (set.weight || 0);
            return setAcc + effectiveW;
          }, 0);
        }, 0);
      } else {
        const weights = filteredLogs.flatMap((log: any) => 
          log.sets.map((set: any) => set.isPerSide ? (set.weight || 0) * 2 : (set.weight || 0))
        );
        val = weights.length > 0 ? Math.max(...weights) : 0;
      }

      const label = `Sem. ${4 - w}`;
      const rangeLabel = `${startDay.toLocaleDateString("pt-BR", { day: "numeric", month: "numeric" })} - ${endDay.toLocaleDateString("pt-BR", { day: "numeric", month: "numeric" })}`;

      weeksData.push({
        label,
        rangeLabel,
        value: val
      });
    }
    return weeksData;
  };

  const WidgetWorkoutStats = () => {
    const uniqueExercises = Array.from(new Set(exerciseLogs?.map(l => l.exerciseName) || [])).sort();
    const chartData = getWorkoutChartData();
    const hasData = chartData.some(d => d.value > 0);

    return (
      <div className="bg-m3-surface-container rounded-2xl p-5 shadow-sm border border-m3-outline/10 space-y-4">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-m3-on-surface-variant">
              <Barbell size={20} weight="fill" className="text-emerald-500" />
              <span className="font-bold text-base text-m3-on-surface">Evolução do Treino (4 Semanas)</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-m3-on-surface-variant uppercase tracking-wider px-1">Selecione o Exercício</label>
              <select 
                value={selectedExercise} 
                onChange={e => {
                  const val = e.target.value;
                  setSelectedExercise(val);
                  if (val === "all") {
                    setStatsMetric("totalLoad");
                  }
                }} 
                className="bg-m3-surface-container-low px-3 py-2.5 rounded-2xl border border-m3-outline/10 text-xs font-bold text-m3-on-surface outline-none cursor-pointer"
              >
                <option value="all">Todos os Exercícios (Carga Geral)</option>
                {uniqueExercises.map(ex => (
                  <option key={ex} value={ex}>{ex}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-1 bg-m3-surface-container-low p-1 rounded-2xl border border-m3-outline/5 text-[10px] font-bold">
              <button 
                type="button"
                onClick={() => setStatsMetric("totalLoad")} 
                className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  statsMetric === "totalLoad" 
                    ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-black' 
                    : 'text-m3-on-surface-variant'
                }`}
              >
                <Barbell size={14} /> Carga Total
              </button>
              <button 
                type="button"
                disabled={selectedExercise === "all"}
                onClick={() => setStatsMetric("maxWeight")} 
                className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  statsMetric === "maxWeight" 
                    ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-black' 
                    : 'text-m3-on-surface-variant'
                }`}
                title={selectedExercise === "all" ? "Selecione um exercício específico para ver a Carga Máxima" : ""}
              >
                <TrendUp size={14} /> Carga Máx.
              </button>
            </div>
          </div>
        </div>

        <div className="h-44 w-full flex items-center justify-center relative">
          {!hasData ? (
            <div className="text-center py-6">
              <p className="text-xs font-bold text-m3-on-surface-variant/60">Sem dados de treino para o período.</p>
              <p className="text-[10px] text-m3-on-surface-variant/40 mt-1">Registre treinos para visualizar o progresso.</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="workoutChartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" stroke="#8e9285" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#8e9285" fontSize={10} tickLine={false} axisLine={false} hide domain={['dataMin - 10', 'dataMax + 10']} />
                <Tooltip content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    const unit = statsMetric === "volume" ? " kg (Vol)" : (statsMetric === "totalLoad" ? " kg (Carga Total)" : " kg (Máx)");
                    return (
                      <div className="bg-m3-surface-container-high border border-m3-outline/10 rounded-2xl p-2.5 shadow-md text-xs font-bold">
                        <p className="text-m3-on-surface-variant mb-0.5">{data.rangeLabel}</p>
                        <p className="text-sm text-emerald-400">
                          {payload[0].value}{unit}
                        </p>
                      </div>
                    );
                  }
                  return null;
                }} />
                <Area type="monotone" dataKey="value" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#workoutChartGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    );
  };

  const WidgetHistory = () => (
      <div className="bg-m3-surface-container rounded-2xl p-5 shadow-sm border border-m3-outline/10 space-y-4">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-m3-on-surface-variant">
              <TrendUp size={20} weight="duotone" />
              <span className="font-bold text-base text-m3-on-surface">Histórico & Análise</span>
            </div>
            <div className="flex bg-m3-surface-container-low p-0.5 rounded-lg border border-m3-outline/10 text-xs font-bold">
              {([7, 15, 30] as const).map((days) => (
                <button key={days} onClick={() => setChartDays(days)} className={`px-2.5 py-1 rounded-md transition-all ${chartDays === days ? 'bg-m3-primary text-m3-on-primary shadow-sm' : 'text-m3-on-surface-variant'}`}>
                  {days}D
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-1 bg-m3-surface-container-low p-1 rounded-2xl border border-m3-outline/5 text-[10px] font-bold">
            <button onClick={() => setChartType("calories")} className={`py-2 px-0 rounded-lg transition-all flex items-center justify-center gap-1 ${chartType === "calories" ? 'bg-orange-500/10 text-orange-500 border border-orange-500/20' : 'text-m3-on-surface-variant'}`}>
              <Target size={14} /> Cal
            </button>
            <button onClick={() => setChartType("water")} className={`py-2 px-0 rounded-lg transition-all flex items-center justify-center gap-1 ${chartType === "water" ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20' : 'text-m3-on-surface-variant'}`}>
              <Drop size={14} /> Água
            </button>
            <button onClick={() => setChartType("weight")} className={`py-2 px-0 rounded-lg transition-all flex items-center justify-center gap-1 ${chartType === "weight" ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'text-m3-on-surface-variant'}`}>
              <TrendUp size={14} /> Peso
            </button>
          </div>
        </div>
        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={displayData}>
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={chartType === "calories" ? "#f97316" : chartType === "water" ? "#3b82f6" : "#10b981"} stopOpacity={0.35} />
                  <stop offset="95%" stopColor={chartType === "calories" ? "#f97316" : chartType === "water" ? "#3b82f6" : "#10b981"} stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" stroke="#8e9285" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis stroke="#8e9285" fontSize={10} tickLine={false} axisLine={false} hide domain={chartType === "weight" ? ['dataMin - 5', 'dataMax + 5'] : [0, 'dataMax']} />
              <Tooltip content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  const unit = chartType === "calories" ? " kcal" : chartType === "water" ? " ml" : " kg";
                  return (
                    <div className="bg-m3-surface-container-high border border-m3-outline/10 rounded-2xl p-2.5 shadow-md text-xs font-bold">
                      <p className="text-m3-on-surface-variant mb-0.5">{data.dateFull}</p>
                      <p className={`text-sm ${chartType === "calories" ? 'text-orange-400' : chartType === "water" ? 'text-blue-400' : 'text-emerald-400'}`}>
                        {payload[0].value}{unit}
                      </p>
                    </div>
                  );
                }
                return null;
              }} />
              <Area type="monotone" dataKey="value" stroke={chartType === "calories" ? "#f97316" : chartType === "water" ? "#3b82f6" : "#10b981"} strokeWidth={3} fillOpacity={1} fill="url(#chartGradient)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
  );

  const WidgetProfile = () => (
      <div className="bg-m3-surface-container-low rounded-2xl transition-transform hover:scale-[1.02] active:scale-[0.98] p-5 space-y-3 shadow-sm border border-m3-outline/10">
        <h2 className="text-lg font-medium text-m3-on-background mb-1">Detalhes do Perfil</h2>
        <div className="flex justify-between items-center py-2 border-b border-m3-outline/10">
          <span className="text-m3-on-surface-variant text-sm">Nome</span>
          <span className="font-medium text-m3-on-background text-sm">{profile.name}</span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-m3-outline/10">
          <span className="text-m3-on-surface-variant text-sm">Meta de Calorias</span>
          <span className="font-medium text-m3-on-background text-sm">{profile.goalCalories} kcal</span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-m3-outline/10">
          <span className="text-m3-on-surface-variant text-sm">Meta de Água</span>
          <span className="font-medium text-m3-on-background text-sm">{profile.goalWater || 2500} ml</span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-m3-outline/10">
          <span className="text-m3-on-surface-variant text-sm">Peso</span>
          <span className="font-medium text-m3-on-background text-sm">{profile.weight} {profile.unitWeight || "kg"}</span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-m3-outline/10">
          <span className="text-m3-on-surface-variant text-sm">IMC</span>
          <span className={`font-medium text-sm ${bmiColor}`}>{bmi} ({bmiLabel})</span>
        </div>
        <div className="flex justify-between items-center py-2 border-m3-outline/10">
          <span className="text-m3-on-surface-variant text-sm">Altura</span>
          <span className="font-medium text-m3-on-background text-sm">{profile.height} {profile.unitHeight || "cm"}</span>
        </div>
      </div>
  );

  return (
    <div className="p-5 space-y-5 pb-12 min-h-full">
      <header className="pt-2 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-m3-on-background tracking-tight">Estatísticas</h1>
        <button onClick={() => setIsLayoutEditOpen(true)} className="p-2 bg-m3-surface-container rounded-full text-m3-on-surface-variant hover:bg-m3-surface-container-high transition-colors"><SquaresFour size={24} weight="duotone" /></button>
      </header>
      
      <div className="flex flex-col gap-5">
        <AnimatePresence mode="popLayout">
          {activeLayout.map((widgetId) => {
            return (
              <motion.div key={widgetId} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ type: "spring", stiffness: 300, damping: 30 }}>
                {widgetId === "summary" && <WidgetSummary />}
                {widgetId === "workout_stats" && <WidgetWorkoutStats />}
                {widgetId === "achievements" && <WidgetAchievements />}
                {widgetId === "activity" && <WidgetActivity />}
                {widgetId === "history" && <WidgetHistory />}
                {widgetId === "measurements" && <WidgetMeasurements profileId={profile.id!} logs={measurementLogs || []} />}
                {widgetId === "profile" && <WidgetProfile />}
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

      {document.getElementById('portal-root') && createPortal(
        <AnimatePresence>
          {isLayoutEditOpen && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 pointer-events-auto">
              <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="bg-m3-surface rounded-[32px] p-6 w-full max-w-sm max-h-[85vh] overflow-y-auto shadow-2xl">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-m3-on-background">Organizar Painel</h3>
                  <button onClick={() => setIsLayoutEditOpen(false)} className="p-2 bg-m3-surface-container-high rounded-full hover:bg-m3-surface-container-highest transition-colors"><X size={20} weight="bold" /></button>
                </div>
                <div className="space-y-3 mb-6">
                  {[...activeLayout, ...DEFAULT_STATS_LAYOUT.filter(id => !activeLayout.includes(id))].map((widgetId, index) => {
                    const isActive = activeLayout.includes(widgetId);
                    const activeIndex = activeLayout.indexOf(widgetId);
                    const isFirst = activeIndex === 0;
                    const isLast = activeIndex === activeLayout.length - 1;
                    const labels: Record<string, { label: string, icon: any, color: string }> = {
                      summary: { label: "Resumo", icon: Fire, color: "text-orange-500" },
                      workout_stats: { label: "Evolução do Treino", icon: Barbell, color: "text-emerald-500" },
                      achievements: { label: "Conquistas", icon: Medal, color: "text-yellow-500" },
                      activity: { label: "Atividade", icon: CalendarCheck, color: "text-m3-primary" },
                      history: { label: "Histórico", icon: TrendUp, color: "text-blue-500" },
                      measurements: { label: "Medidas", icon: ArrowsOut, color: "text-teal-500" },
                      profile: { label: "Perfil", icon: Target, color: "text-purple-500" },
                    };
                    const wInfo = labels[widgetId];
                    const Icon = wInfo?.icon;
                    return (
                      <div key={widgetId} className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${isActive ? "bg-m3-surface-container border-m3-outline/10 shadow-sm" : "bg-m3-surface border-m3-outline/5 opacity-60 grayscale-[0.5]"}`}>
                        <div className="flex items-center gap-3">
                          <Icon size={24} className={isActive ? wInfo?.color : "text-m3-on-surface-variant"} weight={isActive ? "fill" : "regular"} />
                          <span className="font-bold text-sm text-m3-on-background capitalize">{wInfo?.label || widgetId}</span>
                        </div>
                        <div className="flex gap-1 bg-m3-surface rounded-2xl p-1 shadow-inner border border-m3-outline/5">
                          {isActive && <button disabled={isFirst} onClick={() => moveWidget(activeIndex, -1)} className="p-2 hover:bg-m3-surface-container-high disabled:opacity-30 rounded-lg text-m3-on-surface-variant transition-colors" title="Subir"><CaretUp size={16} weight="bold" /></button>}
                          {isActive && <button disabled={isLast || activeLayout.length <= 1} onClick={() => moveWidget(activeIndex, 1)} className="p-2 hover:bg-m3-surface-container-high disabled:opacity-30 rounded-lg text-m3-on-surface-variant transition-colors" title="Descer"><CaretDown size={16} weight="bold" /></button>}
                          <button onClick={() => toggleWidget(widgetId)} className={`p-2 rounded-lg transition-colors ${isActive ? "text-m3-primary hover:bg-m3-primary/10" : "text-m3-on-surface-variant hover:bg-m3-surface-container-highest"}`} title={isActive ? "Ocultar card" : "Exibir card"}>{isActive ? <Eye size={18} weight="bold" /> : <EyeSlash size={18} weight="bold" />}</button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      , document.getElementById('portal-root')!)}
    </div>
  );
}

function WidgetMeasurements({ profileId, logs }: { profileId: string | number, logs: any[] | any }) {
  const [isLogging, setIsLogging] = useState(false);
  const [waist, setWaist] = useState('');
  const [chest, setChest] = useState('');
  const [arm, setArm] = useState('');
  const [thigh, setThigh] = useState('');
  const [photoBase64, setPhotoBase64] = useState('');

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!waist && !chest && !arm && !thigh && !photoBase64) return;
    const dateStr = getTodayStr();
    await db.measurementLogs.add({
      profileId,
      dateStr,
      timestamp: Date.now(),
      waist: waist ? Number(waist) : undefined,
      chest: chest ? Number(chest) : undefined,
      arm: arm ? Number(arm) : undefined,
      thigh: thigh ? Number(thigh) : undefined,
      photoBase64: photoBase64 || undefined
    });
    setWaist('');
    setChest('');
    setArm('');
    setThigh('');
    setPhotoBase64('');
    setIsLogging(false);
  };

  return (
    <div className="bg-m3-surface-container rounded-2xl p-5 shadow-sm border border-m3-outline/5 relative overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-m3-secondary-container text-m3-on-secondary-container rounded-lg">
            <ArrowsOut size={20} weight="fill" />
          </div>
          <span className="font-medium text-base text-m3-on-surface">
            Medidas (cm)
          </span>
        </div>
        <button
          onClick={() => setIsLogging(!isLogging)}
          className="text-xs font-bold text-m3-primary bg-m3-primary/10 px-3 py-1 rounded-full hover:bg-m3-primary/20 transition-colors"
        >
          {isLogging ? "Cancelar" : "Registrar"}
        </button>
      </div>

      <AnimatePresence>
        {isLogging && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="grid grid-cols-2 gap-3 mb-4 mt-2">
              <input type="number" value={waist} onChange={e => setWaist(e.target.value)} placeholder="Cintura" className="bg-m3-surface-container-high px-3 py-2 rounded-2xl outline-none" />
              <input type="number" value={chest} onChange={e => setChest(e.target.value)} placeholder="Peito" className="bg-m3-surface-container-high px-3 py-2 rounded-2xl outline-none" />
              <input type="number" value={arm} onChange={e => setArm(e.target.value)} placeholder="Braço" className="bg-m3-surface-container-high px-3 py-2 rounded-2xl outline-none" />
              <input type="number" value={thigh} onChange={e => setThigh(e.target.value)} placeholder="Coxa" className="bg-m3-surface-container-high px-3 py-2 rounded-2xl outline-none" />
              <div className="col-span-2 space-y-1">
                <label className="text-xs font-bold text-m3-on-surface-variant px-1">Foto de Progresso</label>
                <input type="file" accept="image/*" capture="environment" onChange={handlePhotoUpload} className="w-full bg-m3-surface-container-high px-3 py-2 rounded-2xl outline-none text-sm file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-m3-primary/10 file:text-m3-primary hover:file:bg-m3-primary/20" />
                {photoBase64 && (
                  <img src={photoBase64} alt="Preview" className="h-24 w-auto rounded-lg object-cover mt-2 mx-auto" />
                )}
              </div>
              <button onClick={handleSave} className="col-span-2 py-3 bg-m3-primary text-m3-on-primary font-bold rounded-2xl mt-2">Salvar Medidas</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
        {logs.length === 0 ? (
          <p className="text-sm text-m3-on-surface-variant w-full text-center py-4">Nenhuma medida registrada.</p>
        ) : (
          logs.map((log: any) => (
            <div key={log.id} className="min-w-[140px] shrink-0 bg-m3-surface-container-low rounded-2xl p-3 border border-m3-outline/5 relative overflow-hidden flex flex-col justify-between">
              <div>
                <p className="text-xs font-bold text-m3-on-surface-variant mb-2">{log.dateStr.replace(/-/g, '/')}</p>
                {log.waist && <p className="text-sm"><span className="opacity-70">Cintura:</span> <b>{log.waist}</b></p>}
                {log.chest && <p className="text-sm"><span className="opacity-70">Peito:</span> <b>{log.chest}</b></p>}
                {log.arm && <p className="text-sm"><span className="opacity-70">Braço:</span> <b>{log.arm}</b></p>}
                {log.thigh && <p className="text-sm"><span className="opacity-70">Coxa:</span> <b>{log.thigh}</b></p>}
              </div>
              {log.photoBase64 && (
                <div className="mt-3 w-full h-16 rounded bg-m3-surface-container-highest overflow-hidden">
                  <img src={log.photoBase64} alt="Progresso" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
