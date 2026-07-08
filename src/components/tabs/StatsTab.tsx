import { useLiveQuery } from 'dexie-react-hooks';
import { db, UserProfile } from '../../db';
import { TrendUp, CalendarCheck, Fire, Drop, Lightning, CaretLeft, CaretRight } from '@phosphor-icons/react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useState } from 'react';

export function StatsTab({ profile }: { profile: UserProfile }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const todayStr = new Date().toISOString().split('T')[0];
  const foods = useLiveQuery(() => db.foods.where('profileId').equals(profile.id!).toArray(), [profile.id]);
  const waterLogs = useLiveQuery(() => db.waterLogs.where('profileId').equals(profile.id!).toArray(), [profile.id]);
  const tasks = useLiveQuery(() => db.tasks.where('profileId').equals(profile.id!).toArray(), [profile.id]);
  
  const todayFoods = foods?.filter(f => f.dateStr === todayStr) || [];
  const todayWaterLogs = waterLogs?.filter(w => w.dateStr === todayStr) || [];
  const todayTasks = tasks?.filter(t => t.dateStr === todayStr) || [];
  
  const todayCalories = todayFoods.reduce((acc, f) => acc + f.calories, 0);
  const todayWater = todayWaterLogs.reduce((acc, w) => acc + w.amount, 0);
  const todayCompletedTasks = todayTasks.filter(t => t.completed).length;
  
  // Streak logic
  const activeDates = new Set<string>();
  foods?.forEach(f => activeDates.add(f.dateStr));
  waterLogs?.forEach(w => activeDates.add(w.dateStr));
  tasks?.filter(t => t.completed).forEach(t => activeDates.add(t.dateStr));
  
  const uniqueDates = Array.from(activeDates).sort((a, b) => b.localeCompare(a));
  
  let currentStreak = 0;
  if (uniqueDates.length > 0) {
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterdayStr = yesterdayDate.toISOString().split('T')[0];

    let tempDate = new Date();
    if (uniqueDates.includes(todayStr)) {
      while (uniqueDates.includes(tempDate.toISOString().split('T')[0])) {
        currentStreak++;
        tempDate.setDate(tempDate.getDate() - 1);
      }
    } else if (uniqueDates.includes(yesterdayStr)) {
      tempDate = new Date(yesterdayDate);
      while (uniqueDates.includes(tempDate.toISOString().split('T')[0])) {
        currentStreak++;
        tempDate.setDate(tempDate.getDate() - 1);
      }
    }
  }

  // Group foods by date for the chart
  const dataMap = foods?.reduce((acc, food) => {
    const date = food.dateStr.substring(5); // MM-DD
    acc[date] = (acc[date] || 0) + food.calories;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.keys(dataMap || {}).sort().slice(-7).map(date => ({
    date,
    calories: dataMap![date]
  }));

  const displayData = chartData.length > 0 ? chartData : [
    { date: 'Seg', calories: 0 },
    { date: 'Ter', calories: 0 },
    { date: 'Qua', calories: 0 },
    { date: 'Qui', calories: 0 },
  ];

  // Calendar logic
  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const daysInMonth = getDaysInMonth(currentMonth.getFullYear(), currentMonth.getMonth());
  const firstDayOfMonth = getFirstDayOfMonth(currentMonth.getFullYear(), currentMonth.getMonth());
  
  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };
  
  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  return (
    <div className="p-6 space-y-8 pb-32 h-full overflow-y-auto no-scrollbar">
      <header className="pt-2">
        <h1 className="text-3xl font-bold text-m3-on-background tracking-tight">Estatísticas</h1>
      </header>

      {/* Today's Summary Card */}
      <div className="bg-m3-surface-container rounded-[32px] p-6 shadow-sm border border-m3-outline/5 relative overflow-hidden">
        {currentStreak > 0 && (
          <div className="absolute -top-4 -right-4 p-4 opacity-5 pointer-events-none rotate-12">
            <Lightning size={160} weight="fill" className="text-orange-500" />
          </div>
        )}
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2 text-m3-on-surface-variant">
              <div className="p-2 bg-m3-primary-container text-m3-on-primary-container rounded-[16px]">
                <CalendarCheck size={20} weight="fill" />
              </div>
              <span className="font-bold text-sm tracking-wide uppercase">Resumo de Hoje</span>
            </div>
            {currentStreak > 0 && (
              <div className="flex items-center gap-1.5 bg-orange-500/10 px-3 py-1.5 rounded-full border border-orange-500/20">
                <Lightning size={16} weight="fill" className="text-orange-500" />
                <span className="font-bold text-sm text-orange-600 dark:text-orange-400">{currentStreak} {currentStreak === 1 ? 'Dia' : 'Dias'} Seguidos</span>
              </div>
            )}
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-m3-surface-container-low rounded-[24px] p-5 flex flex-col items-start gap-3 border border-m3-outline/5 hover:bg-m3-surface-container-high transition-colors">
              <div className="p-2.5 bg-m3-tertiary-container text-m3-on-tertiary-container rounded-2xl">
                <Fire size={24} weight="fill" />
              </div>
              <div>
                <span className="block text-3xl font-black text-m3-on-background tracking-tight">{todayCalories}</span>
                <span className="text-[10px] font-bold text-m3-on-surface-variant uppercase tracking-wider">Kcal Consumidas</span>
              </div>
            </div>
            <div className="bg-m3-surface-container-low rounded-[24px] p-5 flex flex-col items-start gap-3 border border-m3-outline/5 hover:bg-m3-surface-container-high transition-colors">
              <div className="p-2.5 bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-2xl">
                <Drop size={24} weight="fill" />
              </div>
              <div>
                <span className="block text-3xl font-black text-m3-on-background tracking-tight">{todayWater}</span>
                <span className="text-[10px] font-bold text-m3-on-surface-variant uppercase tracking-wider">ml de Água</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Calendar Widget */}
      <div className="bg-m3-surface-container rounded-[32px] p-6 shadow-sm border border-m3-outline/5">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2 text-m3-on-surface-variant">
            <div className="p-2 bg-m3-secondary-container text-m3-on-secondary-container rounded-[16px]">
              <CalendarCheck size={20} weight="fill" />
            </div>
            <span className="font-bold text-sm tracking-wide uppercase">Atividade</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={prevMonth} className="p-2 text-m3-on-surface-variant hover:bg-m3-surface-container-high rounded-full transition-colors">
              <CaretLeft size={20} weight="bold" />
            </button>
            <span className="font-bold text-sm text-m3-on-background capitalize w-24 text-center">
              {currentMonth.toLocaleString('pt-BR', { month: 'short', year: 'numeric' })}
            </span>
            <button onClick={nextMonth} className="p-2 text-m3-on-surface-variant hover:bg-m3-surface-container-high rounded-full transition-colors">
              <CaretRight size={20} weight="bold" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center mb-2">
          {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => (
            <div key={day} className="text-[10px] font-bold text-m3-on-surface-variant uppercase tracking-wider py-1">
              {day}
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: firstDayOfMonth }).map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square rounded-full"></div>
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const dateObj = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
            const dateStr = dateObj.toISOString().split('T')[0];
            const hasActivity = uniqueDates.includes(dateStr);
            const isToday = dateStr === todayStr;
            
            return (
              <div 
                key={day} 
                className={`aspect-square rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  hasActivity 
                    ? 'bg-m3-primary text-m3-on-primary shadow-sm scale-110' 
                    : isToday 
                      ? 'bg-m3-surface-container-highest text-m3-on-surface' 
                      : 'text-m3-on-surface-variant hover:bg-m3-surface-container-high'
                }`}
              >
                {day}
              </div>
            );
          })}
        </div>
      </div>

      {/* Chart Card */}
      <div className="bg-m3-surface-container rounded-[32px] p-6 shadow-sm border border-m3-outline/10">
        <div className="flex items-center gap-2 mb-6 text-m3-on-surface-variant">
          <TrendUp size={24} weight="duotone" />
          <span className="font-medium">Calorias (Últimos dias)</span>
        </div>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={displayData}>
              <defs>
                <linearGradient id="colorCal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#9cd67d" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#9cd67d" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="date" stroke="#8e9285" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#8e9285" fontSize={12} tickLine={false} axisLine={false} hide />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e201c', borderRadius: '12px', border: 'none', color: '#e2e3d8' }}
                itemStyle={{ color: '#9cd67d' }}
              />
              <Area type="monotone" dataKey="calories" stroke="#9cd67d" strokeWidth={3} fillOpacity={1} fill="url(#colorCal)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Profile Info */}
      <div className="bg-m3-surface-container-low rounded-[32px] p-6 space-y-4 shadow-sm border border-m3-outline/10">
        <h2 className="text-xl font-bold text-m3-on-background">Detalhes do Perfil</h2>
        <div className="flex justify-between items-center py-3 border-b border-m3-outline/20">
          <span className="text-m3-on-surface-variant">Nome</span>
          <span className="font-medium text-m3-on-background">{profile.name}</span>
        </div>
        <div className="flex justify-between items-center py-3 border-b border-m3-outline/20">
          <span className="text-m3-on-surface-variant">Meta de Calorias</span>
          <span className="font-medium text-m3-on-background">{profile.goalCalories} kcal</span>
        </div>
        <div className="flex justify-between items-center py-3 border-b border-m3-outline/20">
          <span className="text-m3-on-surface-variant">Peso</span>
          <span className="font-medium text-m3-on-background">{profile.weight} {profile.unitWeight || 'kg'}</span>
        </div>
        <div className="flex justify-between items-center py-3 border-m3-outline/20">
          <span className="text-m3-on-surface-variant">Altura</span>
          <span className="font-medium text-m3-on-background">{profile.height} {profile.unitHeight || 'cm'}</span>
        </div>
      </div>
    </div>
  );
}
