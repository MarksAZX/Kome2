import { ConfirmDialog } from "../ui/Dialogs";
import { AddWorkoutTemplateModal } from "./AddWorkoutTemplateModal";
import { getTodayStr } from "../../lib/date";
import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLiveQuery } from '../../hooks/useLiveQuery';
import { db, UserProfile, ExerciseLog, syncPublicProfiles } from '../../db';
import { useDispatch } from 'react-redux';
import { setGlobalError } from '../../redux/slices/uiSlice';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { 
  Plus, 
  X, 
  Barbell, 
  Trash, 
  Copy, 
  ClockCounterClockwise, 
  CaretDown, 
  CaretUp, 
  Info,
  Trophy,
  Crown,
  Star,
  Sparkle,
  Shield,
  Flame,
  CheckCircle,
  CaretRight,
  ArrowsDownUp,
  Lock,
  Gift,
  ArrowClockwise,
  Flower,
  Egg,
  Lightning,
  Package,
  Globe,
  Medal,
  User,
  Sword
} from '@phosphor-icons/react';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { EXERCISE_CATEGORIES, PREDEFINED_WORKOUTS } from '../../lib/exercises';
import { getWeightBadge, LIST_ACHIEVEMENTS, LoadBadge } from '../../lib/badges';
import { AVATAR_ICONS } from '../../lib/utils';

export const getPhosphorIcon = (name: string) => {
  switch (name) {
    case "User": return User;
    case "Flower": return Flower;
    case "Egg": return Egg;
    case "Shield": return Shield;
    case "Flame": return Flame;
    case "Lightning": return Lightning;
    case "Sparkle": return Sparkle;
    case "Crown": return Crown;
    case "Package": return Package;
    case "Globe": return Globe;
    case "Trophy": return Trophy;
    case "Medal": return Medal;
    case "Sword": return Sword;
    default: return Trophy;
  }
};

const triggerHaptics = async (type: 'success' | 'warning' | 'error' | 'light' | 'medium' | 'heavy' | 'double') => {
  try {
    switch (type) {
      case 'success':
        await Haptics.notification({ type: NotificationType.Success });
        break;
      case 'warning':
        await Haptics.notification({ type: NotificationType.Warning });
        break;
      case 'error':
        await Haptics.notification({ type: NotificationType.Error });
        break;
      case 'light':
        await Haptics.impact({ style: ImpactStyle.Light });
        break;
      case 'medium':
        await Haptics.impact({ style: ImpactStyle.Medium });
        break;
      case 'heavy':
        await Haptics.impact({ style: ImpactStyle.Heavy });
        break;
      case 'double':
        await Haptics.impact({ style: ImpactStyle.Medium });
        setTimeout(async () => {
          try {
            await Haptics.impact({ style: ImpactStyle.Light });
          } catch (_) {}
        }, 120);
        break;
    }
  } catch (err) {
    console.warn("Haptics API not available", err);
  }
};

export function WorkoutTab({ profile }: { profile: UserProfile }) {
  const dispatch = useDispatch();
  const [activeSubTab, setActiveSubTab] = useState<'workout' | 'gamification'>('workout');
  const [isAddingExercise, setIsAddingExercise] = useState(false);
  const [exerciseName, setExerciseName] = useState('');
  const [sets, setSets] = useState<{ weight: number; reps: number; rir?: number; isPerSide?: boolean }[]>([{ weight: 0, reps: 0 }]);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [xpPopup, setXpPopup] = useState<{ message: string; xp: number } | null>(null);
  
  // Local cheer interaction states for leaderboard
  const [cheeredAthletes, setCheeredAthletes] = useState<Record<string, boolean>>({});
  const [cheerCounts, setCheerCounts] = useState<Record<string, number>>({});

  const today = getTodayStr();
  const logs = useLiveQuery(() => db.exerciseLogs.where({ profileId: profile.id!, dateStr: today }).toArray(), [profile.id]);
  const allLogs = useLiveQuery(() => db.exerciseLogs.where('profileId').equals(profile.id!).toArray(), [profile.id]);
  const customTemplates = useLiveQuery(() => db.workoutTemplates.where({ profileId: profile.id! }).toArray(), [profile.id]);
  const [isAddingTemplate, setIsAddingTemplate] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, title: "", message: "", confirmText: "Confirmar", cancelText: "Cancelar", isDestructive: false, onConfirm: () => {} });
  const closeConfirm = () => setConfirmDialog(prev => ({ ...prev, isOpen: false }));
  
  // Real-time reactive query of public profiles via Firebase Firestore
  const allProfiles = useLiveQuery(() => db.publicProfiles.toArray(), []);
  
  const [realLeaderboard, setRealLeaderboard] = useState<any[]>([]);
  const [isLoadingLeaderboard, setIsLoadingLeaderboard] = useState(false);

  const processProfilesToLeaderboard = (profiles: any[]) => {
    let filtered = profiles.filter(p => {
      if (!p) return false;
      if (p.isDeleted || p.deleted) return false;
      if (p.name === "Usuário Deletado" || (p.nickname && p.nickname.startsWith("deletado_"))) return false;
      if (!p.name && !p.nickname) return false;
      return true;
    });

    const list = filtered.map((p: any) => {
      const xp = p.xp || 0;
      const level = Math.floor(Math.sqrt(xp / 50)) + 1;
      const maxWeight = p.maxWeight || 0;
      const badgeName = getWeightBadge(maxWeight).name;
      const isUser = p.id === profile.id;

      return {
        id: p.id,
        name: isUser ? `${p.nickname ? '@' + p.nickname : p.name} (Você)` : (p.nickname ? `@${p.nickname}` : p.name),
        nickname: p.nickname || '',
        xp,
        level,
        isCurrentUser: isUser,
        avatarUrl: p.avatarUrl,
        iconName: p.iconName || 'User',
        badge: badgeName
      };
    });

    list.sort((a, b) => b.xp - a.xp);
    return list;
  };

  // Sync leaderboard reactively whenever allProfiles updates
  useEffect(() => {
    if (allProfiles) {
      setRealLeaderboard(processProfilesToLeaderboard(allProfiles));
    }
  }, [allProfiles, profile.id]);

  // Handle manual/forced server refresh, completely bypassing local caches to guarantee deleted users disappear
  const fetchRealLeaderboard = async () => {
    setIsLoadingLeaderboard(true);
    triggerHaptics('medium');
    try {
      const profilesData = await syncPublicProfiles();
      
      const processed = processProfilesToLeaderboard(profilesData);
      setRealLeaderboard(processed);
      triggerHaptics('success');
    } catch (e) {
      console.error('Erro ao buscar placar em tempo real:', e);
      triggerHaptics('error');
    } finally {
      setIsLoadingLeaderboard(false);
    }
  };

  const checkWeightPlausibility = (exercise: string, weight: number): { plausible: boolean; message: string } => {
    // Hard overall limit to prevent typo outliers that ruin the leaderboard (e.g. 10000kg)
    // Allowed up to 1200kg to account for very heavy Leg Press
    if (weight > 1200) {
      return {
        plausible: false,
        message: `O peso de ${weight}kg é considerado inválido (acima do limite de segurança do app).`
      };
    }
    return { plausible: true, message: "" };
  };


  const pastExercises = Array.from(new Set(allLogs?.map(l => l.exerciseName) || []));

  // Dynamic Gamification Calculations
  const userXP = useMemo(() => {
    if (!allLogs) return 0;
    return allLogs.reduce((acc: number, log: any) => {
      return acc + log.sets.reduce((setAcc: number, set: any) => {
        // XP is directly proportional to volume lifted
        const effectiveW = set.isPerSide ? (set.weight || 0) * 2 : (set.weight || 0);
        const xp = effectiveW * (set.reps || 0);
        return setAcc + xp;
      }, 0);
    }, 0);
  }, [allLogs]);

  const userLevel = useMemo(() => {
    return Math.floor(Math.sqrt(userXP / 50)) + 1;
  }, [userXP]);

  const getLevelMinXP = (lvl: number) => 50 * Math.pow(lvl - 1, 2);
  const getLevelMaxXP = (lvl: number) => 50 * Math.pow(lvl, 2);

  const minXP = getLevelMinXP(userLevel);
  const maxXP = getLevelMaxXP(userLevel);
  const levelProgress = maxXP - minXP > 0 ? ((userXP - minXP) / (maxXP - minXP)) * 100 : 0;

  // Maximum stats for achievements evaluation
  const maxDailyVolume = useMemo(() => {
    if (!allLogs) return 0;
    const volumesByDate: Record<string, number> = {};
    allLogs.forEach(l => {
      const vol = l.sets.reduce((sum: number, s: any) => {
        const effectiveW = s.isPerSide ? (s.weight || 0) * 2 : (s.weight || 0);
        return sum + effectiveW * (s.reps || 0);
      }, 0);
      volumesByDate[l.dateStr] = (volumesByDate[l.dateStr] || 0) + vol;
    });
    return Math.max(0, ...Object.values(volumesByDate));
  }, [allLogs]);

  const maxExercisesInADay = useMemo(() => {
    if (!allLogs) return 0;
    const countByDate: Record<string, number> = {};
    allLogs.forEach(l => {
      countByDate[l.dateStr] = (countByDate[l.dateStr] || 0) + 1;
    });
    return Math.max(0, ...Object.values(countByDate));
  }, [allLogs]);

  const maxSingleWeight = useMemo(() => {
    if (!allLogs) return 0;
    return Math.max(0, ...allLogs.flatMap((l: any) => l.sets.map((s: any) => s.isPerSide ? (s.weight || 0) * 2 : (s.weight || 0))));
  }, [allLogs]);

  useEffect(() => {
    const updateStats = async () => {
      if (profile.id) {
        try {
          await db.publicProfiles.put({
            id: profile.id,
            name: profile.name,
            nickname: profile.nickname || '',
            avatarUrl: profile.avatarUrl || null,
            iconName: profile.iconName || 'User',
            xp: userXP,
            maxWeight: maxSingleWeight
          });
        } catch (e) {
          console.error('Error updating user stats for leaderboard', e);
        }
      }
    };
    
    updateStats();

    if (activeSubTab === 'gamification') {
      fetchRealLeaderboard();
    }
  }, [activeSubTab, userXP, maxSingleWeight, profile.id]);

  // Is achievement unlocked helper
  const isUnlocked = (achievementId: string) => {
    if (!allLogs || allLogs.length === 0) return false;
    switch (achievementId) {
      case "first_set":
        return allLogs.length > 0;
      case "weight_30":
        return maxSingleWeight >= 30;
      case "weight_60":
        return maxSingleWeight >= 60;
      case "weight_100":
        return maxSingleWeight >= 100;
      case "volume_1000":
        return maxDailyVolume >= 1000;
      case "volume_3000":
        return maxDailyVolume >= 3000;
      case "exercises_5":
        return maxExercisesInADay >= 5;
      default:
        return false;
    }
  };

  // Helper to determine Personal Record
  const isPersonalRecord = (exerciseName: string, weight: number, currentLogId?: number) => {
    if (!allLogs || weight <= 0) return false;
    const pastLogs = allLogs.filter(
      l => l.exerciseName.toLowerCase() === exerciseName.toLowerCase() && 
      (currentLogId ? l.id !== currentLogId : true)
    );
    if (pastLogs.length === 0) return true; // First time is PR!
    const maxWeight = Math.max(...pastLogs.flatMap((l: any) => l.sets.map((s: any) => s.isPerSide ? (s.weight || 0) * 2 : (s.weight || 0))));
    return weight > maxWeight;
  };

  // Scoreboard combining real-time synced users with local live updates
  const leaderboard = useMemo(() => {
    const list = realLeaderboard.length > 0 ? [...realLeaderboard] : [];
    
    // Find or insert the current user with live local calculations to ensure immediate responsiveness
    const userIndex = list.findIndex(e => e.isCurrentUser || e.id === profile.id);
    const userBestWeight = maxSingleWeight;
    const userBadgeName = getWeightBadge(userBestWeight).name;

    const liveUserEntry = {
      id: profile.id,
      name: `${profile.name} (Você)`,
      xp: userXP,
      level: userLevel,
      isCurrentUser: true,
      avatarUrl: profile.avatarUrl,
      iconName: profile.iconName || 'User',
      badge: userBadgeName
    };

    if (userIndex >= 0) {
      list[userIndex] = liveUserEntry;
    } else {
      list.push(liveUserEntry);
    }

    // Always sort descending by XP to keep ranking correct
    return list.sort((a, b) => b.xp - a.xp);
  }, [realLeaderboard, profile, userXP, userLevel, maxSingleWeight]);

  const handleAddSet = () => {
    triggerHaptics('light');
    setSets([...sets, { weight: 0, reps: 0, isPerSide: sets[sets.length - 1]?.isPerSide || false }]);
  };
  
  const handleRemoveSet = (index: number) => {
    triggerHaptics('light');
    setSets(sets.filter((_, i) => i !== index));
  };

  const handleSaveExercise = async () => {
    if (!exerciseName.trim() || !profile.id) return;
    
    const validSets = sets.filter(s => s.weight > 0 || s.reps > 0);
    if (validSets.length === 0) return;

    // Anti-Cheat: Validate weight plausibility before saving
    for (const set of validSets) {
      const effectiveWeight = set.isPerSide ? (set.weight || 0) * 2 : (set.weight || 0);
      const validation = checkWeightPlausibility(exerciseName, effectiveWeight);
      if (!validation.plausible) {
        triggerHaptics('error');
        dispatch(setGlobalError({
          title: "Peso Suspeito Detectado",
          message: validation.message
        }));
        return; // Stop execution
      }
    }

    // Check if this breaks a Personal Record
    let isPRBreak = false;
    for (const set of validSets) {
      const effectiveW = set.isPerSide ? (set.weight || 0) * 2 : (set.weight || 0);
      if (isPersonalRecord(exerciseName, effectiveW)) {
        isPRBreak = true;
        break;
      }
    }

    await db.exerciseLogs.add({
      profileId: profile.id,
      dateStr: today,
      exerciseName,
      sets: validSets,
      timestamp: Date.now()
    });

    // Calculate XP gained from this specific exercise session (accounting for per-side modifier)
    const gainedXP = validSets.reduce((acc: number, set: any) => {
      const effectiveW = set.isPerSide ? (set.weight || 0) * 2 : (set.weight || 0);
      return acc + (effectiveW * (set.reps || 0));
    }, 0);

    // Auto mark as training day
    const status = await db.dailyStatuses.where('dateStr').equals(today).and((d: any) => d.profileId === profile.id).first();
    if (status) {
      if (!status.isTrainingDay && status.id) await db.dailyStatuses.update(status.id, { isTrainingDay: true });
    } else {
      await db.dailyStatuses.add({ profileId: profile.id, dateStr: today, isTrainingDay: true, timestamp: Date.now() });
    }

    // Trigger pop-up feedback and haptic feedback
    if (isPRBreak) {
      triggerHaptics('double');
      setXpPopup({ message: `🔥 NOVO RECORDE PESSOAL! "${exerciseName}" concluído!`, xp: gainedXP });
    } else {
      triggerHaptics('success');
      setXpPopup({ message: `"${exerciseName}" concluído!`, xp: gainedXP });
    }
    setTimeout(() => setXpPopup(null), 3000);

    setExerciseName('');
    setSets([{ weight: 0, reps: 0 }]);
    setIsAddingExercise(false);
  };

  const handleRemoveExercise = async (id: string) => {
    const log = logs?.find(l => l.id === id);
    setConfirmDialog({
      isOpen: true,
      title: "Remover Exercício",
      message: `Tem certeza que deseja remover ${log?.exerciseName || 'este exercício'}?`,
      confirmText: "Remover",
      cancelText: "Cancelar",
      isDestructive: true,
      onConfirm: async () => {
        await db.exerciseLogs.delete(id);
        closeConfirm();
      }
    });
  };

  const handleExerciseNameChange = (name: string) => {
    setExerciseName(name);
    const pastLog = allLogs?.slice().reverse().find(l => l.exerciseName.toLowerCase() === name.toLowerCase());
    if (pastLog) {
      setSets(pastLog.sets.map((s: any) => ({ ...s })));
    }
  };

  const handleCopyPredefinedWorkout = async (workout: any) => {
    if (!profile.id) return;
    let xpAdded = 0;
    for (const log of workout.exercises) {
      const setsToSave = Array.from({ length: log.sets }).map(() => ({ weight: 0, reps: log.reps, rir: log.rir }));
      await db.exerciseLogs.add({
        profileId: profile.id,
        dateStr: today,
        exerciseName: log.name,
        sets: setsToSave,
        timestamp: Date.now()
      });
      xpAdded += setsToSave.length * 10;
    }

    const status = await db.dailyStatuses.where("dateStr").equals(today).and((d: any) => d.profileId === profile.id).first();
    if (status) {
      if (!status.isTrainingDay && status.id) await db.dailyStatuses.update(status.id, { isTrainingDay: true });
    } else {
      await db.dailyStatuses.add({ profileId: profile.id, dateStr: today, isTrainingDay: true, timestamp: Date.now() });
    }

    setXpPopup({ message: `Treino "${workout.name}" importado!`, xp: xpAdded });
    setTimeout(() => setXpPopup(null), 3000);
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
    
    let xpAdded = 0;
    for (const log of logsToCopy) {
      await db.exerciseLogs.add({
        profileId: profile.id,
        dateStr: today,
        exerciseName: log.exerciseName,
        sets: log.sets.map((s: any) => ({ ...s })),
        timestamp: Date.now()
      });
      xpAdded += log.sets.length * 15;
    }

    const status = await db.dailyStatuses.where('dateStr').equals(today).and((d: any) => d.profileId === profile.id).first();
    if (status) {
      if (!status.isTrainingDay && status.id) await db.dailyStatuses.update(status.id, { isTrainingDay: true });
    } else {
      await db.dailyStatuses.add({ profileId: profile.id, dateStr: today, isTrainingDay: true, timestamp: Date.now() });
    }

    setXpPopup({ message: `Treino anterior copiado!`, xp: xpAdded });
    setTimeout(() => setXpPopup(null), 3000);
  };

  const recentWorkoutDates = useMemo(() => {
    if (!allLogs) return [];
    const dates = Array.from(new Set(allLogs.map(l => l.dateStr))).filter(d => d !== today);
    return dates.sort((a, b) => b.localeCompare(a)).slice(0, 3);
  }, [allLogs, today]);

  const totalVolume = logs?.reduce((acc: number, log: any) => {
    return acc + log.sets.reduce((setAcc: number, set: any) => {
      const effectiveW = set.isPerSide ? (set.weight || 0) * 2 : (set.weight || 0);
      return setAcc + (effectiveW * (set.reps || 0));
    }, 0);
  }, 0) || 0;

  const totalLoad = logs?.reduce((acc: number, log: any) => {
    return acc + log.sets.reduce((setAcc: number, set: any) => {
      const effectiveW = set.isPerSide ? (set.weight || 0) * 2 : (set.weight || 0);
      return setAcc + effectiveW;
    }, 0);
  }, 0) || 0;

  return (
    <div className="p-5 space-y-5 pb-12 min-h-full relative">
      {/* Gamified XP Popup notification */}
      <AnimatePresence>
        {xpPopup && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-[#1e231c]/95 border border-[#87db7e]/30 px-5 py-3 rounded-2xl flex items-center gap-3 shadow-[0_12px_40px_rgba(0,0,0,0.5)] backdrop-blur-md"
          >
            <div className="p-1.5 bg-[#87db7e]/10 rounded-full text-[#87db7e] animate-bounce">
              <Sparkle size={18} weight="fill" />
            </div>
            <div>
              <p className="text-xs font-bold text-m3-on-surface-variant/80">{xpPopup.message}</p>
              <p className="text-sm font-black text-[#87db7e]">+{xpPopup.xp} XP Ganhos!</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Gamified Level & XP Header bar */}
      <header className="pt-2 flex flex-col gap-3">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-m3-on-background tracking-tight">Treino</h1>
            <p className="text-m3-on-surface-variant font-medium text-xs mt-0.5 capitalize">
              {format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR })}
            </p>
          </div>
          <button 
            onClick={() => setIsAddingExercise(true)} 
            className="w-10 h-10 bg-m3-primary text-m3-on-primary rounded-full flex items-center justify-center shadow-md active:scale-95 transition-transform shrink-0"
          >
            <Plus size={20} weight="bold" />
          </button>
        </div>

        {/* Dynamic Level & Progress slider widget */}
        <div className="bg-[#1e221b]/80 border border-m3-outline/10 rounded-2xl p-4 flex flex-col gap-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-[#87db7e]/10 rounded-2xl text-[#87db7e] flex items-center justify-center">
                <Trophy size={18} weight="fill" />
              </div>
              <div>
                <p className="text-xs font-bold text-m3-on-surface-variant">NÍVEL {userLevel}</p>
                <p className="text-[10px] font-bold text-m3-primary/80 uppercase tracking-widest mt-0.5">
                  {getWeightBadge(maxSingleWeight).name}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs font-black text-m3-on-background">{userXP} <span className="text-[10px] text-m3-on-surface-variant">/ {maxXP} XP</span></p>
              <p className="text-[10px] font-bold text-[#87db7e]">{maxXP - userXP} XP para subir</p>
            </div>
          </div>
          <div className="w-full bg-neutral-800 h-2.5 rounded-full overflow-hidden relative">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${levelProgress}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-m3-primary to-[#87db7e] rounded-full"
            />
          </div>
        </div>

        {/* Dynamic Sub-tab Selector */}
        <div className="grid grid-cols-2 p-1 bg-m3-surface-container-low rounded-2xl border border-m3-outline/5 mt-1">
          <button
            onClick={() => setActiveSubTab('workout')}
            className={`py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeSubTab === 'workout' 
                ? 'bg-m3-primary text-m3-on-primary shadow-sm' 
                : 'text-m3-on-surface-variant hover:text-m3-on-surface'
            }`}
          >
            <Barbell size={16} weight={activeSubTab === 'workout' ? 'fill' : 'bold'} />
            Treino de Hoje
          </button>
          <button
            onClick={() => setActiveSubTab('gamification')}
            className={`py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeSubTab === 'gamification' 
                ? 'bg-m3-primary text-m3-on-primary shadow-sm' 
                : 'text-m3-on-surface-variant hover:text-m3-on-surface'
            }`}
          >
            <Trophy size={16} weight={activeSubTab === 'gamification' ? 'fill' : 'bold'} />
            Placar & Conquistas
          </button>
        </div>
      </header>

      {/* Main Container Switch */}
      {activeSubTab === 'workout' ? (
        <div className="space-y-5">
          {logs && logs.length > 0 && (
            <div className="bg-m3-primary/10 rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-m3-primary text-m3-on-primary rounded-full flex items-center justify-center shrink-0">
                  <Barbell size={24} weight="fill" />
                </div>
                <div className="flex gap-6">
                  <div>
                    <p className="text-[10px] font-bold text-m3-primary uppercase tracking-wider">Carga Total</p>
                    <p className="text-xl font-bold text-m3-on-background">{totalLoad} <span className="text-sm font-medium text-m3-on-surface-variant">kg</span></p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <AnimatePresence>
            {isAddingExercise && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <div className="bg-m3-surface-container-low p-5 rounded-2xl border border-m3-outline/10 shadow-sm space-y-5 mb-4">
                  <div className="flex justify-between items-center">
                    <h3 className="font-bold text-m3-on-background text-lg">Novo Exercício</h3>
                    <button onClick={() => setIsAddingExercise(false)} className="p-1 rounded-full text-m3-on-surface-variant hover:bg-m3-surface-container"><X size={20} /></button>
                  </div>
                  
                  <div className="space-y-2">
                    <input type="text" list="exercise-suggestions" value={exerciseName} onChange={e => handleExerciseNameChange(e.target.value)} placeholder="Digite ou selecione..." className="w-full bg-m3-surface-container px-4 py-3.5 rounded-2xl outline-none font-medium text-m3-on-surface" />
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
                          <div key={cat.name} className="bg-m3-surface-container rounded-2xl overflow-hidden">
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
                                    className="bg-m3-surface-container-high px-3 py-2 rounded-lg text-xs font-medium text-left truncate hover:bg-m3-primary/10 hover:text-m3-primary transition-colors text-m3-on-surface"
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
                    {sets.map((set, i) => {
                      const effectiveW = set.isPerSide ? (set.weight || 0) * 2 : (set.weight || 0);
                      const badge = getWeightBadge(effectiveW);
                      const isPR = isPersonalRecord(exerciseName, effectiveW);

                      return (
                        <div key={i} className="space-y-1.5">
                          <div className="grid grid-cols-4 gap-2 items-center">
                            <div className="flex items-center justify-center font-bold text-m3-on-surface-variant">{i + 1}</div>
                            <div className="flex flex-col items-center">
                              <input type="number" value={set.weight || ''} onChange={e => {
                                const newSets = [...sets];
                                newSets[i].weight = Number(e.target.value);
                                setSets(newSets);
                              }} placeholder="kg" className="bg-m3-surface-container w-full px-2 py-3 rounded-2xl text-center font-bold outline-none text-m3-on-surface" />
                              <button
                                type="button"
                                onClick={() => {
                                  const newSets = [...sets];
                                  newSets[i].isPerSide = !newSets[i].isPerSide;
                                  setSets(newSets);
                                }}
                                className={`text-[9px] font-black uppercase px-2 py-0.5 rounded transition-all mt-1 cursor-pointer ${
                                  set.isPerSide
                                    ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                                    : "bg-m3-surface-container-high text-m3-on-surface-variant border border-transparent"
                                }`}
                              >
                                {set.isPerSide ? "Cada Lado" : "Total"}
                              </button>
                            </div>
                            <input type="number" value={set.reps || ''} onChange={e => {
                              const newSets = [...sets];
                              newSets[i].reps = Number(e.target.value);
                              setSets(newSets);
                            }} placeholder="0" className="bg-m3-surface-container px-2 py-3 rounded-2xl text-center font-bold outline-none text-m3-on-surface" />
                            <div className="flex gap-1 items-center">
                              <input type="number" value={set.rir || ''} onChange={e => {
                                const newSets = [...sets];
                                newSets[i].rir = Number(e.target.value);
                                setSets(newSets);
                              }} placeholder="-" className="bg-m3-surface-container px-2 py-3 rounded-2xl text-center font-bold outline-none w-full text-m3-on-surface" />
                              {sets.length > 1 && (
                                <button onClick={() => handleRemoveSet(i)} className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-full transition-colors"><X size={16} weight="bold" /></button>
                              )}
                            </div>
                          </div>

                          {/* Live Gamified Badge Preview inside Form */}
                          {effectiveW >= 0 && (
                            <div className="flex items-center gap-1.5 pl-10 flex-wrap">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badge.bg} ${badge.color} ${badge.border} flex items-center gap-1`}>
                                {(() => {
                                  const IconComponent = getPhosphorIcon(badge.icon);
                                  return <IconComponent size={10} weight="fill" />;
                                })()}
                                <span>{badge.name}</span>
                              </span>
                              {(effectiveW * (set.reps || 0)) > 0 && (
                                <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full text-[10px] font-bold">
                                  Carga: {effectiveW * (set.reps || 0)} kg
                                </span>
                              )}
                              {isPR && effectiveW > 0 && (
                                <span className="bg-amber-500/10 border border-amber-500/30 text-amber-400 px-2 py-0.5 rounded-full text-[10px] font-black flex items-center gap-1 animate-pulse">
                                  <Crown size={10} weight="fill" /> Recorde!
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button onClick={handleAddSet} className="flex-1 py-3.5 rounded-2xl font-bold bg-m3-surface-container hover:bg-m3-surface-container-high text-m3-on-surface transition-colors text-sm">
                      + Nova Série
                    </button>
                    <button onClick={handleSaveExercise} disabled={!exerciseName} className="flex-1 py-3.5 rounded-2xl font-bold bg-m3-primary hover:bg-m3-primary/90 text-m3-on-primary transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed">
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
                <div className="text-center py-10 bg-m3-surface-container-low rounded-2xl border border-m3-outline/5">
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
                          className="w-full bg-m3-surface-container-low rounded-2xl p-4 border border-m3-outline/10 text-left hover:bg-m3-surface-container transition-colors group"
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
                const exerciseVolume = log.sets.reduce((acc: number, set: any) => {
                  const effectiveW = set.isPerSide ? (set.weight || 0) * 2 : (set.weight || 0);
                  return acc + (effectiveW * (set.reps || 0));
                }, 0);
                const exerciseLoad = log.sets.reduce((acc: number, set: any) => {
                  const effectiveW = set.isPerSide ? (set.weight || 0) * 2 : (set.weight || 0);
                  return acc + effectiveW;
                }, 0);
                return (
                  <div key={log.id} className="bg-m3-surface-container-low rounded-2xl p-5 border border-m3-outline/10 shadow-sm relative space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-m3-on-background text-lg">{log.exerciseName}</h3>
                        {(exerciseLoad > 0) && (
                          <div className="flex gap-3 mt-0.5">
                            <p className="text-xs font-medium text-m3-on-surface-variant">Carga: {exerciseLoad} kg</p>
                          </div>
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
                      {log.sets.map((set: any, i: number) => {
                        const effectiveW = set.isPerSide ? (set.weight || 0) * 2 : (set.weight || 0);
                        const badge = getWeightBadge(effectiveW);
                        const isPR = isPersonalRecord(log.exerciseName, effectiveW, log.id);

                        return (
                          <div key={i} className="flex flex-col gap-1 bg-m3-surface-container/50 rounded-2xl p-2.5">
                            <div className="flex justify-between items-center text-sm">
                              <span className="font-bold text-m3-on-surface-variant w-8 text-center">{i + 1}</span>
                              <span className="font-bold text-m3-on-surface w-16 text-center flex flex-col items-center">
                                <span>{set.weight} kg</span>
                                {set.isPerSide && (
                                  <span className="text-[7px] text-amber-400 font-bold bg-amber-400/10 px-1 rounded border border-amber-400/20 mt-0.5" title={`Cada lado. Total: ${effectiveW} kg`}>
                                    {effectiveW}kg Tot
                                  </span>
                                )}
                              </span>
                              <span className="font-bold text-m3-on-surface w-16 text-center">{set.reps}</span>
                              <span className="font-medium text-m3-on-surface-variant w-12 text-center">{set.rir !== undefined ? set.rir : '-'}</span>
                            </div>

                            {/* Set Badge & PR design */}
                            <div className="flex items-center gap-1.5 pl-8 mt-1 flex-wrap">
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border flex items-center gap-1 ${badge.bg} ${badge.color} ${badge.border} ${badge.glow || ''}`}>
                                {(() => {
                                  const IconComponent = getPhosphorIcon(badge.icon);
                                  return <IconComponent size={10} weight="fill" />;
                                })()}
                                <span>{badge.name}</span>
                              </span>
                              {(effectiveW * (set.reps || 0)) > 0 && (
                                <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full text-[9px] font-bold">
                                  Carga: {effectiveW * (set.reps || 0)} kg
                                </span>
                              )}
                              {isPR && effectiveW > 0 && (
                                <span className="bg-amber-500/10 border border-amber-500/30 text-amber-400 px-2 py-0.5 rounded-full text-[9px] font-black flex items-center gap-0.5 shadow-[0_0_8px_rgba(245,158,11,0.2)]">
                                  <Crown size={10} weight="fill" /> Recorde!
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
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
                key={(workout as any).id || workout.name}
                className="w-full bg-m3-surface-container-low rounded-2xl border border-m3-outline/10 text-left overflow-hidden"
              >
                <div className="p-4 bg-m3-surface-container/30">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-m3-on-surface">{workout.name}</span>
                      {(workout as any).id && (
                        <button 
                          onClick={async (e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            try {
                              const tid = (workout as any).id;
                              triggerHaptics('warning');
                              await db.workoutTemplates.delete(tid);
                              setXpPopup({ message: `Treino "${workout.name}" deletado com sucesso!`, xp: 0 });
                              setTimeout(() => setXpPopup(null), 2500);
                            } catch (err) {
                              console.error("Erro ao deletar treino:", err);
                              triggerHaptics('error');
                            }
                          }}
                          className="p-1.5 text-red-500/70 hover:text-red-500 hover:bg-red-500/10 rounded-full transition-colors cursor-pointer flex items-center justify-center"
                          title="Excluir treino pré-definido"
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
                    {workout.exercises.map((ex: any) => (
                      <span key={ex.name} className="px-2 py-1 bg-m3-surface-container rounded-md text-[10px] font-medium text-m3-on-surface">
                        {ex.name} ({ex.sets}x{ex.reps})
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Gamified Scoreboard & Achievements Tab */
        <div className="space-y-6">
          
          {/* Dynamic Competitive Leaderboard (Placar de Lideres) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <div>
                <h3 className="font-bold text-m3-on-background text-lg flex items-center gap-2">
                  <Trophy size={20} weight="fill" className="text-amber-500" />
                  Placar Geral da Academia Kome
                </h3>
                <p className="text-xs text-m3-on-surface-variant font-medium">Competição saudável em tempo real</p>
              </div>
              <button 
                onClick={fetchRealLeaderboard} 
                disabled={isLoadingLeaderboard}
                className={`p-2 bg-m3-surface-container-high hover:bg-m3-surface-container-highest text-m3-primary rounded-full transition-colors active:scale-95 cursor-pointer ${isLoadingLeaderboard ? 'animate-spin' : ''}`}
                title="Atualizar Placar"
              >
                <ArrowClockwise size={18} weight="bold" />
              </button>
            </div>

            {/* Podium Visual Design (Top 3) - Material 3 Style Card */}
            <div className="bg-m3-surface-container-low rounded-[28px] border border-m3-outline/5 p-5 shadow-sm">
              <div className="grid grid-cols-3 gap-3 items-end pt-3 pb-1">
                {/* 2nd Place */}
                {leaderboard[1] && (
                  <div className="flex flex-col items-center text-center">
                    <div className="relative">
                      <div className="w-14 h-14 rounded-full overflow-hidden bg-m3-surface-container border-2 border-slate-300 flex items-center justify-center relative">
                        {leaderboard[1].avatarUrl ? (
                          <img src={leaderboard[1].avatarUrl} alt="2nd avatar" className="w-full h-full object-cover" />
                        ) : (
                          (() => {
                            const IconConfig = AVATAR_ICONS[leaderboard[1].iconName] || AVATAR_ICONS.User;
                            const Icon = IconConfig.icon;
                            return <Icon size={24} weight="fill" className={IconConfig.color} />;
                          })()
                        )}
                      </div>
                      <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-slate-300 text-slate-800 flex items-center justify-center font-black text-[10px] border border-m3-surface">
                        2º
                      </span>
                    </div>
                    <span className="text-xs font-bold text-m3-on-surface truncate w-full mt-2.5 block px-1" title={leaderboard[1].name}>
                      {leaderboard[1].name.replace(' (Você)', '').split(' ')[0]}
                    </span>
                    <span className="text-[10px] font-bold text-slate-500 bg-slate-500/10 px-1.5 py-0.5 rounded-full mt-1">
                      {leaderboard[1].xp} XP
                    </span>
                  </div>
                )}

                {/* 1st Place */}
                {leaderboard[0] && (
                  <div className="flex flex-col items-center text-center -mt-4 pb-2">
                    <div className="relative">
                      <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-amber-500">
                        <Crown size={24} weight="fill" className="animate-bounce" />
                      </div>
                      <div className="w-18 h-18 rounded-full overflow-hidden bg-m3-surface-container border-4 border-amber-400 flex items-center justify-center relative shadow-md">
                        {leaderboard[0].avatarUrl ? (
                          <img src={leaderboard[0].avatarUrl} alt="1st avatar" className="w-full h-full object-cover" />
                        ) : (
                          (() => {
                            const IconConfig = AVATAR_ICONS[leaderboard[0].iconName] || AVATAR_ICONS.User;
                            const Icon = IconConfig.icon;
                            return <Icon size={32} weight="fill" className={IconConfig.color} />;
                          })()
                        )}
                      </div>
                      <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-amber-400 text-amber-950 flex items-center justify-center font-black text-xs border border-m3-surface shadow-sm">
                        1º
                      </span>
                    </div>
                    <span className="text-sm font-black text-m3-on-background truncate w-full mt-2.5 block px-1" title={leaderboard[0].name}>
                      {leaderboard[0].name.replace(' (Você)', '').split(' ')[0]}
                    </span>
                    <span className="text-xs font-black text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded-full mt-1 shadow-sm">
                      {leaderboard[0].xp} XP
                    </span>
                  </div>
                )}

                {/* 3rd Place */}
                {leaderboard[2] && (
                  <div className="flex flex-col items-center text-center">
                    <div className="relative">
                      <div className="w-14 h-14 rounded-full overflow-hidden bg-m3-surface-container border-2 border-amber-700/60 flex items-center justify-center relative">
                        {leaderboard[2].avatarUrl ? (
                          <img src={leaderboard[2].avatarUrl} alt="3rd avatar" className="w-full h-full object-cover" />
                        ) : (
                          (() => {
                            const IconConfig = AVATAR_ICONS[leaderboard[2].iconName] || AVATAR_ICONS.User;
                            const Icon = IconConfig.icon;
                            return <Icon size={24} weight="fill" className={IconConfig.color} />;
                          })()
                        )}
                      </div>
                      <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-amber-700 text-amber-50 flex items-center justify-center font-black text-[10px] border border-m3-surface">
                        3º
                      </span>
                    </div>
                    <span className="text-xs font-bold text-m3-on-surface truncate w-full mt-2.5 block px-1" title={leaderboard[2].name}>
                      {leaderboard[2].name.replace(' (Você)', '').split(' ')[0]}
                    </span>
                    <span className="text-[10px] font-bold text-amber-700 bg-amber-700/10 px-1.5 py-0.5 rounded-full mt-1">
                      {leaderboard[2].xp} XP
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* List Rows */}
            <div className="bg-m3-surface-container-low rounded-[28px] p-4 border border-m3-outline/5 space-y-2">
              {leaderboard.map((entry, idx) => {
                const isUser = entry.isCurrentUser;
                const IconConfig = AVATAR_ICONS[entry.iconName] || AVATAR_ICONS.User;
                const Icon = IconConfig.icon;

                return (
                  <div 
                    key={entry.name}
                    className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all ${
                      isUser 
                        ? 'bg-m3-primary/10 border-m3-primary/30 shadow-inner' 
                        : 'bg-m3-surface-container-high/40 border-m3-outline/5 hover:bg-m3-surface-container-high/70'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={`font-black text-sm w-5 text-center ${isUser ? 'text-m3-primary' : 'text-m3-on-surface-variant/70'}`}>
                        {idx + 1}
                      </span>
                      <div className={`w-10 h-10 rounded-2xl overflow-hidden flex items-center justify-center border shrink-0 ${isUser ? 'border-m3-primary/30 bg-m3-primary/5' : 'border-m3-outline/10 bg-m3-surface-container'}`}>
                        {entry.avatarUrl ? (
                          <img src={entry.avatarUrl} alt={entry.name} className="w-full h-full object-cover" />
                        ) : (
                          <Icon size={20} weight="fill" className={IconConfig.color} />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className={`font-bold text-sm truncate flex items-center gap-1.5 ${isUser ? 'text-m3-primary' : 'text-m3-on-surface'}`}>
                          <span>{entry.name}</span>
                          {isUser && <Lightning size={12} weight="fill" className="text-amber-400 shrink-0 animate-pulse" />}
                        </p>
                        <p className="text-[10px] font-bold text-m3-on-surface-variant truncate uppercase">
                          LVL {entry.level} • {entry.badge}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 ml-2">
                      {!isUser && (
                        <button
                          onClick={async (e) => {
                            e.stopPropagation();
                            triggerHaptics('double');
                            const athleteId = entry.id;
                            const athleteName = entry.name.replace(' (Você)', '');
                            
                            setCheeredAthletes(prev => ({ ...prev, [athleteId]: true }));
                            setCheerCounts(prev => ({ ...prev, [athleteId]: (prev[athleteId] || 0) + 1 }));
                            
                            setXpPopup({ 
                              message: `🔥 Incentivo enviado para ${athleteName}! Força total! 💪🏋️`, 
                              xp: 0 
                            });
                            setTimeout(() => setXpPopup(null), 3500);
                          }}
                          className={`p-1.5 rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1 text-xs font-bold border ${
                            cheeredAthletes[entry.id]
                              ? 'bg-amber-500/20 border-amber-500/40 text-amber-500 scale-105 shadow-sm'
                              : 'bg-m3-surface-container-highest/60 hover:bg-m3-surface-container-highest/90 border-m3-outline/5 text-m3-on-surface-variant hover:text-amber-500 hover:scale-105 active:scale-95'
                          }`}
                          title="Incentivar atleta"
                        >
                          <Flame size={14} weight={cheeredAthletes[entry.id] ? "fill" : "bold"} className={cheeredAthletes[entry.id] ? "animate-pulse" : ""} />
                          {cheerCounts[entry.id] > 0 && (
                            <span className="text-[10px] font-black">{cheerCounts[entry.id]}</span>
                          )}
                        </button>
                      )}
                      <span className="font-black text-xs text-m3-on-background bg-m3-surface-container px-3 py-1.5 rounded-full border border-m3-outline/10 shadow-inner">
                        {entry.xp} XP
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Gamified Achievements/Milestones List */}
          <div className="space-y-3 pt-2">
            <h3 className="font-bold text-m3-on-background text-base flex items-center gap-2 px-1">
              <Star size={18} weight="fill" className="text-yellow-400" />
              Conquistas e Desafios
            </h3>
            <div className="grid grid-cols-1 gap-3">
              {LIST_ACHIEVEMENTS.map(ach => {
                const unlocked = isUnlocked(ach.id);
                return (
                  <div 
                    key={ach.id}
                    className={`p-4 rounded-2xl border flex items-center justify-between gap-4 transition-all ${
                      unlocked 
                        ? 'bg-[#1e231c]/40 border-[#87db7e]/20' 
                        : 'bg-m3-surface-container-low border-m3-outline/10 opacity-70'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${unlocked ? 'bg-[#87db7e]/10 border border-[#87db7e]/20 text-[#87db7e]' : 'bg-neutral-800 border border-m3-outline/10 text-m3-on-surface-variant/40'}`}>
                        {unlocked ? (
                          (() => {
                            const IconComponent = getPhosphorIcon(ach.icon);
                            return <IconComponent size={22} weight="fill" />;
                          })()
                        ) : (
                          <Lock size={20} weight="fill" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-bold text-sm text-m3-on-surface truncate">{ach.title}</h4>
                          {unlocked && (
                            <span className="bg-[#87db7e]/10 text-[#87db7e] text-[9px] font-black px-1.5 py-0.5 rounded">CONCLUÍDO</span>
                          )}
                        </div>
                        <p className="text-xs text-m3-on-surface-variant mt-0.5">{ach.desc}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className={`text-[10px] font-black px-2 py-1 rounded-full ${unlocked ? 'bg-[#87db7e]/10 text-[#87db7e]' : 'bg-neutral-800 text-m3-on-surface-variant'}`}>
                        +{ach.xpReward} XP
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

      <AnimatePresence>
        {isAddingTemplate && (
          <AddWorkoutTemplateModal isOpen={isAddingTemplate} profileId={profile.id!}
              onClose={() => setIsAddingTemplate(false)} 
          />
        )}
      </AnimatePresence>
      <ConfirmDialog isOpen={confirmDialog.isOpen} title={confirmDialog.title} message={confirmDialog.message} confirmText={confirmDialog.confirmText} cancelText={confirmDialog.cancelText} isDestructive={confirmDialog.isDestructive} onConfirm={confirmDialog.onConfirm} onCancel={closeConfirm} />
    </div>
  );
}
