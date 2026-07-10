import { useLiveQuery } from "dexie-react-hooks";
import { db, UserProfile } from "../../db";
import { TrendUp, CalendarCheck, Fire, Drop, Lightning, CaretLeft, CaretRight, Medal, CheckCircle, Target, Brain, Clock } from "@phosphor-icons/react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useState } from "react";

export function StatsTab({ profile }: { profile: UserProfile }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const todayStr = new Date().toISOString().split("T")[0];
  const foods = useLiveQuery(
    () => db.foods.where("profileId").equals(profile.id!).toArray(),
    [profile.id],
  );
  const waterLogs = useLiveQuery(
    () => db.waterLogs.where("profileId").equals(profile.id!).toArray(),
    [profile.id],
  );
  const tasks = useLiveQuery(
    () => db.tasks.where("profileId").equals(profile.id!).toArray(),
    [profile.id],
  );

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

  const todayCompletedTasks = todayTasks.filter((t) =>
    t.recurrence === "daily"
      ? !!t.completedDates?.includes(todayStr)
      : t.completed,
  ).length;

  // Streak logic
  const activeDates = new Set<string>();
  foods?.forEach((f) => activeDates.add(f.dateStr));
  waterLogs?.forEach((w) => activeDates.add(w.dateStr));
  tasks?.forEach((t) => {
    if (t.recurrence === "daily" && t.completedDates) {
      t.completedDates.forEach((d) => activeDates.add(d));
    } else if (t.completed) {
      activeDates.add(t.dateStr);
    }
  });

  const uniqueDates = Array.from(activeDates).sort((a, b) =>
    b.localeCompare(a),
  );

  let currentStreak = 0;
  if (uniqueDates.length > 0) {
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterdayStr = yesterdayDate.toISOString().split("T")[0];

    let tempDate = new Date();
    if (uniqueDates.includes(todayStr)) {
      while (uniqueDates.includes(tempDate.toISOString().split("T")[0])) {
        currentStreak++;
        tempDate.setDate(tempDate.getDate() - 1);
      }
    } else if (uniqueDates.includes(yesterdayStr)) {
      tempDate = new Date(yesterdayDate);
      while (uniqueDates.includes(tempDate.toISOString().split("T")[0])) {
        currentStreak++;
        tempDate.setDate(tempDate.getDate() - 1);
      }
    }
  }

    const sessions = useLiveQuery(() => 
    db.sessions.where('profileId').equals(profile.id!).toArray()
  );

  const todaySessions = sessions?.filter(s => s.dateStr === todayStr) || [];
  const todayFocusMinutes = todaySessions.reduce((acc, s) => acc + s.durationMinutes, 0);

  // Group foods by date for the chart
  const dataMap = foods?.reduce(
    (acc, food) => {
      const date = food.dateStr.substring(5); // MM-DD
      acc[date] = (acc[date] || 0) + food.calories;
      return acc;
    },
    {} as Record<string, number>,
  );

  const chartData = Object.keys(dataMap || {})
    .sort()
    .slice(-7)
    .map((date) => ({
      date,
      calories: dataMap![date],
    }));

  const displayData =
    chartData.length > 0
      ? chartData
      : [
          { date: "Seg", calories: 0 },
          { date: "Ter", calories: 0 },
          { date: "Qua", calories: 0 },
          { date: "Qui", calories: 0 },
        ];

    // Gamification logic
  const hasWaterBadge = currentStreak >= 7;
  const hasTaskBadge = todayTasks.length > 0 && todayCompletedTasks === todayTasks.length;
  const hasCalorieBadge = todayCalories <= profile.goalCalories && todayCalories > profile.goalCalories * 0.8;
  const totalBadges = [hasWaterBadge, hasTaskBadge, hasCalorieBadge].filter(Boolean).length;

  // Calendar logic
  const getDaysInMonth = (year: number, month: number) =>
    new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) =>
    new Date(year, month, 1).getDay();

  const daysInMonth = getDaysInMonth(
    currentMonth.getFullYear(),
    currentMonth.getMonth(),
  );
  const firstDayOfMonth = getFirstDayOfMonth(
    currentMonth.getFullYear(),
    currentMonth.getMonth(),
  );

  const prevMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1),
    );
  };

  const nextMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1),
    );
  };

  return (
    <div className="p-4 space-y-5 pb-12 min-h-full">
      <header className="pt-2">
        <h1 className="text-2xl font-bold text-m3-on-background tracking-tight">
          Estatísticas
        </h1>
      </header>

      {/* Today's Summary Card */}
      <div className="bg-m3-surface-container rounded-2xl transition-transform hover:scale-[1.02] active:scale-[0.98] p-5 shadow-sm border border-m3-outline/5 relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-m3-primary-container text-m3-on-primary-container rounded-lg">
                <CalendarCheck size={20} weight="fill" />
              </div>
              <span className="font-medium text-base text-m3-on-surface">
                Resumo de Hoje
              </span>
            </div>
            {currentStreak > 0 && (
              <div className="flex items-center gap-1.5 bg-m3-primary/10 px-3 py-1 rounded-full border border-m3-primary/20">
                <Lightning
                  size={16}
                  weight="fill"
                  className="text-m3-primary"
                />
                <span className="font-bold text-sm text-m3-primary">
                  {currentStreak} {currentStreak === 1 ? "Dia" : "Dias"}{" "}
                  Seguidos
                </span>
              </div>
            )}
                    </div>

          <div className="grid grid-cols-2 gap-3 mb-3">
            <div className="bg-m3-surface-container-low rounded-xl p-4 flex flex-col items-start gap-2 border border-m3-outline/5">
              <div className="p-2 bg-m3-tertiary-container text-m3-on-tertiary-container rounded-lg">
                <Fire size={20} weight="fill" />
              </div>
              <div>
                <span className="block text-2xl font-bold text-m3-on-background">
                  {todayCalories}
                </span>
                <span className="text-xs font-medium text-m3-on-surface-variant">
                  Calorias (kcal)
                </span>
              </div>
            </div>

            <div className="bg-m3-surface-container-low rounded-xl p-4 flex flex-col items-start gap-2 border border-m3-outline/5">
              <div className="p-2 bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-lg">
                <Drop size={20} weight="fill" />
              </div>
              <div>
                <span className="block text-2xl font-bold text-m3-on-background">
                  {todayWater}
                </span>
                <span className="text-xs font-medium text-m3-on-surface-variant">
                  Água (ml)
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="bg-m3-surface-container-low rounded-xl p-3 flex flex-col items-center justify-center text-center border border-m3-outline/5">
              <span className="text-lg font-black text-m3-on-background">{todayProtein}g</span>
              <span className="text-[10px] uppercase tracking-wider font-bold text-m3-on-surface-variant">Proteína</span>
            </div>
            <div className="bg-m3-surface-container-low rounded-xl p-3 flex flex-col items-center justify-center text-center border border-m3-outline/5">
              <span className="text-lg font-black text-m3-on-background">{todayCarbs}g</span>
              <span className="text-[10px] uppercase tracking-wider font-bold text-m3-on-surface-variant">Carb</span>
            </div>
            <div className="bg-m3-surface-container-low rounded-xl p-3 flex flex-col items-center justify-center text-center border border-m3-outline/5">
              <span className="text-lg font-black text-m3-on-background">{todayFat}g</span>
              <span className="text-[10px] uppercase tracking-wider font-bold text-m3-on-surface-variant">Gord</span>
            </div>
          </div>

        </div>
      </div>


            {/* Gamification / Conquistas */}
      <div className="bg-m3-surface-container rounded-2xl transition-transform hover:scale-[1.02] active:scale-[0.98] p-5 shadow-sm border border-m3-outline/5">
        <div className="flex items-center gap-3 mb-4 text-m3-on-surface-variant">
          <Medal size={20} weight="fill" className="text-yellow-500" />
          <span className="font-medium text-base">Conquistas de Hoje</span>
          <span className="ml-auto text-sm font-bold bg-m3-surface-container-high px-2 py-1 rounded-full">{totalBadges} / 3</span>
        </div>
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
          
          <div className={`flex-shrink-0 w-28 rounded-xl p-3 flex flex-col items-center justify-center text-center border ${hasWaterBadge ? 'bg-blue-500/10 border-blue-500/30' : 'bg-m3-surface-container-low border-m3-outline/5 opacity-50 grayscale'}`}>
            <Drop size={24} weight={hasWaterBadge ? 'fill' : 'regular'} className={hasWaterBadge ? 'text-blue-500 mb-1' : 'text-m3-on-surface-variant mb-1'} />
            <span className="text-[10px] font-bold text-m3-on-background">Hidratado</span>
            <span className="text-[9px] text-m3-on-surface-variant leading-tight">7 dias seguidos</span>
          </div>

          <div className={`flex-shrink-0 w-28 rounded-xl p-3 flex flex-col items-center justify-center text-center border ${hasTaskBadge ? 'bg-green-500/10 border-green-500/30' : 'bg-m3-surface-container-low border-m3-outline/5 opacity-50 grayscale'}`}>
            <CheckCircle size={24} weight={hasTaskBadge ? 'fill' : 'regular'} className={hasTaskBadge ? 'text-green-500 mb-1' : 'text-m3-on-surface-variant mb-1'} />
            <span className="text-[10px] font-bold text-m3-on-background">Produtivo</span>
            <span className="text-[9px] text-m3-on-surface-variant leading-tight">Tarefas completas</span>
          </div>

          <div className={`flex-shrink-0 w-28 rounded-xl p-3 flex flex-col items-center justify-center text-center border ${hasCalorieBadge ? 'bg-orange-500/10 border-orange-500/30' : 'bg-m3-surface-container-low border-m3-outline/5 opacity-50 grayscale'}`}>
            <Target size={24} weight={hasCalorieBadge ? 'fill' : 'regular'} className={hasCalorieBadge ? 'text-orange-500 mb-1' : 'text-m3-on-surface-variant mb-1'} />
            <span className="text-[10px] font-bold text-m3-on-background">Na Meta</span>
            <span className="text-[9px] text-m3-on-surface-variant leading-tight">Calorias sob controle</span>
          </div>

        </div>
      </div>

      {/* Calendar Widget */}
      <div className="bg-m3-surface-container rounded-2xl transition-transform hover:scale-[1.02] active:scale-[0.98] p-5 shadow-sm border border-m3-outline/5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-m3-secondary-container text-m3-on-secondary-container rounded-lg">
              <CalendarCheck size={20} weight="fill" />
            </div>
            <span className="font-medium text-base text-m3-on-surface">
              Atividade
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={prevMonth}
              className="p-1.5 text-m3-on-surface-variant hover:bg-m3-surface-container-highest rounded-full transition-colors"
            >
              <CaretLeft size={20} weight="bold" />
            </button>
            <span className="font-bold text-sm text-m3-on-background capitalize w-24 text-center">
              {currentMonth.toLocaleString("pt-BR", {
                month: "short",
                year: "numeric",
              })}
            </span>
            <button
              onClick={nextMonth}
              className="p-1.5 text-m3-on-surface-variant hover:bg-m3-surface-container-highest rounded-full transition-colors"
            >
              <CaretRight size={20} weight="bold" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center mb-2">
          {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((day) => (
            <div
              key={day}
              className="text-[10px] font-bold text-m3-on-surface-variant uppercase tracking-wider py-1"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: firstDayOfMonth }).map((_, i) => (
            <div
              key={`empty-${i}`}
              className="aspect-square rounded-full"
            ></div>
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const dateObj = new Date(
              currentMonth.getFullYear(),
              currentMonth.getMonth(),
              day,
            );
            const dateStr = dateObj.toISOString().split("T")[0];
            const hasActivity = uniqueDates.includes(dateStr);
            const isToday = dateStr === todayStr;

            return (
              <div
                key={day}
                className={`aspect-square rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  hasActivity
                    ? "bg-m3-primary text-m3-on-primary shadow-sm scale-110"
                    : isToday
                      ? "bg-m3-surface-container-highest text-m3-on-surface"
                      : "text-m3-on-surface-variant hover:bg-m3-surface-container-high"
                }`}
              >
                {day}
              </div>
            );
          })}
        </div>
      </div>

      {/* Chart Card */}
      <div className="bg-m3-surface-container rounded-2xl transition-transform hover:scale-[1.02] active:scale-[0.98] p-5 shadow-sm border border-m3-outline/10">
        <div className="flex items-center gap-3 mb-4 text-m3-on-surface-variant">
          <TrendUp size={20} weight="duotone" />
          <span className="font-medium text-base">Calorias (Últimos dias)</span>
        </div>
        <div className="h-40 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={displayData}>
              <defs>
                <linearGradient id="colorCal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#9cd67d" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#9cd67d" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="date"
                stroke="#8e9285"
                fontSize={10}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#8e9285"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                hide
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1e201c",
                  borderRadius: "12px",
                  border: "none",
                  color: "#e2e3d8",
                }}
                itemStyle={{ color: "#9cd67d" }}
              />
              <Area
                type="monotone"
                dataKey="calories"
                stroke="#9cd67d"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorCal)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

            {/* Foco History */}
      {sessions && sessions.length > 0 && (
        <div className="bg-m3-surface-container rounded-2xl transition-transform hover:scale-[1.02] active:scale-[0.98] p-5 shadow-sm border border-m3-outline/5">
          <div className="flex items-center gap-3 mb-4 text-m3-on-surface-variant">
            <Brain size={20} weight="fill" className="text-purple-500" />
            <span className="font-medium text-base">Histórico de Foco</span>
          </div>
          
          <div className="flex items-center gap-4 mb-4">
            <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-600 flex-1">
              <span className="text-xl font-bold">{todayFocusMinutes}</span>
              <span className="text-[10px] font-bold uppercase tracking-wider">Minutos Hoje</span>
            </div>
            <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-m3-surface-container-low border border-m3-outline/5 flex-1">
              <span className="text-xl font-bold text-m3-on-background">{sessions.length}</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-m3-on-surface-variant">Sessões Totais</span>
            </div>
          </div>

          <div className="space-y-2 max-h-40 overflow-y-auto pr-1 no-scrollbar">
            {sessions.slice().reverse().slice(0, 5).map((s) => (
              <div key={s.id} className="flex justify-between items-center p-3 rounded-xl bg-m3-surface-container-low border border-m3-outline/5">
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-m3-on-surface-variant" />
                  <span className="font-medium text-sm text-m3-on-background">{s.durationMinutes} minutos</span>
                </div>
                <span className="text-xs text-m3-on-surface-variant">{s.dateStr.substring(5).replace('-', '/')}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Profile Info */}
      <div className="bg-m3-surface-container-low rounded-2xl transition-transform hover:scale-[1.02] active:scale-[0.98] p-5 space-y-3 shadow-sm border border-m3-outline/10">
        <h2 className="text-lg font-medium text-m3-on-background mb-1">
          Detalhes do Perfil
        </h2>
        <div className="flex justify-between items-center py-2 border-b border-m3-outline/10">
          <span className="text-m3-on-surface-variant text-sm">Nome</span>
          <span className="font-medium text-m3-on-background text-sm">
            {profile.name}
          </span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-m3-outline/10">
          <span className="text-m3-on-surface-variant text-sm">
            Meta de Calorias
          </span>
          <span className="font-medium text-m3-on-background text-sm">
            {profile.goalCalories} kcal
          </span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-m3-outline/10">
          <span className="text-m3-on-surface-variant text-sm">
            Meta de Água
          </span>
          <span className="font-medium text-m3-on-background text-sm">
            {profile.goalWater || 2500} ml
          </span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-m3-outline/10">
          <span className="text-m3-on-surface-variant text-sm">Peso</span>
          <span className="font-medium text-m3-on-background text-sm">
            {profile.weight} {profile.unitWeight || "kg"}
          </span>
        </div>
                <div className="flex justify-between items-center py-2 border-b border-m3-outline/10">
          <span className="text-m3-on-surface-variant text-sm">IMC</span>
          <span className={`font-medium text-sm ${bmiColor}`}>
            {bmi} ({bmiLabel})
          </span>
        </div>
        <div className="flex justify-between items-center py-2 border-m3-outline/10">
          <span className="text-m3-on-surface-variant text-sm">Altura</span>
          <span className="font-medium text-m3-on-background text-sm">
            {profile.height} {profile.unitHeight || "cm"}
          </span>
        </div>
      </div>
    </div>
  );
}
