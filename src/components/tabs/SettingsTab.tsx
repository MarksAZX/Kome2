import { getTodayStr } from "../../lib/date";
import { SignOut, User, Timer, ImageSquare, FloppyDisk, CaretRight, Alien, Cat, Dog, Robot, Smiley, Ghost, Star, Flower, Fire, UploadSimple, X, ArrowLeft } from "@phosphor-icons/react";
import { exportDB, importInto } from "dexie-export-import";
import { useState } from 'react';
import type { ElementType } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, UserProfile } from '../../db';
import { calculateBMR, calculateTDEE, calculateWater } from '../../lib/health';

import { FocusModal } from './FocusModal';

const AVATAR_ICONS: Record<string, { icon: ElementType, color: string, bg: string }> = {
  User: { icon: User, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  Alien: { icon: Alien, color: 'text-green-500', bg: 'bg-green-500/10' },
  Cat: { icon: Cat, color: 'text-orange-400', bg: 'bg-orange-400/10' },
  Dog: { icon: Dog, color: 'text-amber-600', bg: 'bg-amber-600/10' },
  Robot: { icon: Robot, color: 'text-cyan-400', bg: 'bg-cyan-400/10' },
  Smiley: { icon: Smiley, color: 'text-yellow-400', bg: 'bg-yellow-400/10' },
  Ghost: { icon: Ghost, color: 'text-purple-400', bg: 'bg-purple-400/10' },
  Star: { icon: Star, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
  Flower: { icon: Flower, color: 'text-pink-400', bg: 'bg-pink-400/10' },
  Fire: { icon: Fire, color: 'text-red-500', bg: 'bg-red-500/10' }
};

export function SettingsTab({ profile, onLogout }: { profile: UserProfile, onLogout: () => void }) {
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isFocusOpen, setIsFocusOpen] = useState(false);
  
  const [name, setName] = useState(profile.name);
  const [weight, setWeight] = useState(profile.weight?.toString() || '');
  const [height, setHeight] = useState(profile.height?.toString() || '');
  const [goalCalories, setGoalCalories] = useState(profile.goalCalories?.toString() || '');
  const [goalWater, setGoalWater] = useState(profile.goalWater?.toString() || '');
  const [sex, setSex] = useState(profile.sex || 'M');
  const [age, setAge] = useState(profile.age?.toString() || '25');
  const [frequency, setFrequency] = useState(profile.frequency?.toString() || '3');
  const [autoCalculateWater, setAutoCalculateWater] = useState(profile.autoCalculateWater ?? true);
  const [customCupSize, setCustomCupSize] = useState(profile.customCupSize?.toString() || '');
  
  const [avatarType, setAvatarType] = useState<'icon' | 'url'>(profile.avatarUrl ? 'url' : 'icon');
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl || '');
  const [selectedIcon, setSelectedIcon] = useState(profile.iconName || 'User');
  const [unitWeight, setUnitWeight] = useState<'kg'|'lbs'>(profile.unitWeight || 'kg');
  const [unitHeight, setUnitHeight] = useState<'cm'|'in'>(profile.unitHeight || 'cm');
  const [isSaved, setIsSaved] = useState(false);

  const [goalProtein, setGoalProtein] = useState(profile.goalProtein?.toString() || '');
  const [goalCarbs, setGoalCarbs] = useState(profile.goalCarbs?.toString() || '');
  const [goalFat, setGoalFat] = useState(profile.goalFat?.toString() || '');
  const [targetWeight, setTargetWeight] = useState(profile.targetWeight?.toString() || '');
  const [goalFocusMinutes, setGoalFocusMinutes] = useState(profile.goalFocusMinutes?.toString() || '25');

  const [goalCaloriesRest, setGoalCaloriesRest] = useState(profile.goalCaloriesRest?.toString() || '');
  const [goalProteinRest, setGoalProteinRest] = useState(profile.goalProteinRest?.toString() || '');
  const [goalCarbsRest, setGoalCarbsRest] = useState(profile.goalCarbsRest?.toString() || '');
  const [goalFatRest, setGoalFatRest] = useState(profile.goalFatRest?.toString() || '');

  const [notificationsEnabled, setNotificationsEnabled] = useState(profile.notificationsEnabled || false);

  const handleToggleNotifications = async () => {
    if (!notificationsEnabled) {
      const { requestNotificationPermission, scheduleWaterReminder, scheduleEveningReview } = await import('../../lib/notifications');
      const granted = await requestNotificationPermission();
      if (granted) {
        setNotificationsEnabled(true);
        await scheduleWaterReminder();
        await scheduleEveningReview();
      } else {
        alert('Permissão de notificação negada.');
      }
    } else {
      setNotificationsEnabled(false);
      const { cancelAllNotifications } = await import('../../lib/notifications');
      await cancelAllNotifications();
    }
  };

  const handleSave = async () => {
    if (!profile.id) return;
    
    let finalCalories = Number(goalCalories);
    let finalWater = Number(goalWater);
    
    if (autoCalculateWater) {
      const bmr = calculateBMR(Number(weight), Number(height), parseInt(age) || 25, sex);
      finalCalories = calculateTDEE(bmr, parseInt(frequency) || 3);
      finalWater = calculateWater(Number(weight), sex, parseInt(frequency) || 3);
    }
    
    await db.profiles.update(profile.id, {
      sex,
      age: parseInt(age) || 25,
      frequency: parseInt(frequency) || 3,
        name,
        weight: Number(weight),
        height: Number(height),
        goalCalories: finalCalories,
        goalWater: finalWater,
        autoCalculateWater,
        customCupSize: customCupSize ? Number(customCupSize) : undefined,
        avatarUrl: avatarType === 'url' ? avatarUrl : undefined,
        iconName: avatarType === 'icon' ? selectedIcon : undefined,
        unitWeight,
        unitHeight,
        goalProtein: goalProtein ? Number(goalProtein) : undefined,
        goalCarbs: goalCarbs ? Number(goalCarbs) : undefined,
        goalFat: goalFat ? Number(goalFat) : undefined,
        goalCaloriesRest: goalCaloriesRest ? Number(goalCaloriesRest) : undefined,
        goalProteinRest: goalProteinRest ? Number(goalProteinRest) : undefined,
        goalCarbsRest: goalCarbsRest ? Number(goalCarbsRest) : undefined,
        goalFatRest: goalFatRest ? Number(goalFatRest) : undefined,
        targetWeight: targetWeight ? Number(targetWeight) : undefined,
        goalFocusMinutes: goalFocusMinutes ? Number(goalFocusMinutes) : undefined,
        notificationsEnabled
      });
      setIsEditing(false);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
  };

  const ActiveIconConfig = AVATAR_ICONS[selectedIcon] || AVATAR_ICONS.User;
  const ActiveIcon = ActiveIconConfig.icon;

  return (
    <div className="p-4 space-y-5 pb-12 min-h-full">
      <header className="pt-2">
        <h1 className="text-2xl font-bold text-m3-on-background tracking-tight">Configurações</h1>
      </header>

      {/* Focus Mode Card */}
      <motion.button 
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setIsFocusOpen(true)}
        className="w-full bg-m3-primary-container text-m3-on-primary-container rounded-2xl p-5 flex items-center justify-between shadow-sm border border-m3-outline/10"
      >
        <div className="flex items-center gap-4">
          <div className="p-3 bg-m3-on-primary-container text-m3-primary-container rounded-2xl">
            <Timer size={28} weight="fill" />
          </div>
          <div className="text-left">
            <h2 className="text-xl font-bold">Modo Foco</h2>
            <p className="opacity-80 text-sm font-medium">Inicie uma sessão de concentração</p>
          </div>
        </div>
        <CaretRight size={24} weight="bold" />
      </motion.button>

      
      {/* Profile Summary / Edit */}
      <div className="bg-m3-surface-container rounded-2xl p-5 shadow-sm border border-m3-outline/10 overflow-hidden">
        {!isEditing ? (
          <div>
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full overflow-hidden bg-m3-surface-container-high flex items-center justify-center">
                  {profile.avatarUrl ? (
                    <img src={profile.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <ActiveIcon size={32} weight="duotone" className={ActiveIconConfig.color} />
                  )}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-m3-on-background">{profile.name}</h2>
                  <p className="text-sm font-medium text-m3-on-surface-variant">
                    {profile.weight} {profile.unitWeight || 'kg'} • {profile.height} {profile.unitHeight || 'cm'}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 bg-m3-primary/10 text-m3-primary font-bold rounded-full text-sm"
              >
                Editar
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-m3-surface p-4 rounded-xl border border-m3-outline/10">
                <span className="block text-xs font-bold uppercase tracking-wider text-m3-on-surface-variant mb-1">Calorias (Meta)</span>
                <span className="text-lg font-black text-m3-primary">{profile.goalCalories} <span className="text-xs font-normal">kcal</span></span>
              </div>
              <div className="bg-m3-surface p-4 rounded-xl border border-m3-outline/10">
                <span className="block text-xs font-bold uppercase tracking-wider text-m3-on-surface-variant mb-1">Água (Meta)</span>
                <span className="text-lg font-black text-blue-500">{profile.goalWater} <span className="text-xs font-normal">ml</span></span>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-m3-on-background">Editar Perfil</h3>
              <div className="flex gap-2">
                <button 
                  onClick={() => setIsEditing(false)}
                  className="px-3 py-1.5 bg-m3-surface-container-high text-m3-on-surface-variant font-bold rounded-full text-xs"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleSave}
                  className="px-3 py-1.5 bg-m3-primary text-m3-on-primary font-bold rounded-full text-xs"
                >
                  Salvar
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Nome</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-m3-surface-container-low rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-m3-primary" />
            </div>
            
            
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Sexo</label>
                <select value={sex} onChange={e => setSex(e.target.value as "M" | "F")} className="w-full bg-m3-surface-container-low rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-m3-primary">
                  <option value="M">Masc</option>
                  <option value="F">Fem</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Idade</label>
                <input type="number" value={age} onChange={e => setAge(e.target.value)} className="w-full bg-m3-surface-container-low rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-m3-primary" />
              </div>
              <div>
                <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Frequência</label>
                <select value={frequency} onChange={e => setFrequency(e.target.value)} className="w-full bg-m3-surface-container-low rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-m3-primary">
                  {[0,1,2,3,4,5,6,7].map(n => <option key={n} value={n}>{n}x</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Peso ({unitWeight})</label>
                <input type="number" value={weight} onChange={e => setWeight(e.target.value)} className="w-full bg-m3-surface-container-low rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-m3-primary" />
              </div>
              <div>
                <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Altura ({unitHeight})</label>
                <input type="number" value={height} onChange={e => setHeight(e.target.value)} className="w-full bg-m3-surface-container-low rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-m3-primary" />
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-m3-surface-container-low rounded-xl">
              <span className="text-sm font-medium text-m3-on-background">Cálculo Automático</span>
              <button 
                onClick={() => setAutoCalculateWater(!autoCalculateWater)}
                className={`w-12 h-6 rounded-full p-1 transition-colors ${autoCalculateWater ? 'bg-m3-primary' : 'bg-m3-surface-container-highest'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-m3-on-primary transition-transform ${autoCalculateWater ? 'translate-x-6' : 'translate-x-0'}`} />
              </button>
            </div>

            {!autoCalculateWater && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Calorias (Meta)</label>
                  <input type="number" value={goalCalories} onChange={e => setGoalCalories(e.target.value)} className="w-full bg-m3-surface-container-low rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-m3-primary" />
                </div>
                <div>
                  <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Água (Meta)</label>
                  <input type="number" value={goalWater} onChange={e => setGoalWater(e.target.value)} className="w-full bg-m3-surface-container-low rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-m3-primary" />
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-m3-outline/10 space-y-3">
              <h4 className="text-sm font-bold text-m3-on-background">Metas Personalizadas (Opcional)</h4>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Peso Alvo ({unitWeight})</label>
                  <input type="number" value={targetWeight} onChange={e => setTargetWeight(e.target.value)} placeholder="Ex: 70" className="w-full bg-m3-surface-container-low rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-m3-primary text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Foco Diário (minutos)</label>
                  <input type="number" value={goalFocusMinutes} onChange={e => setGoalFocusMinutes(e.target.value)} placeholder="Ex: 45" className="w-full bg-m3-surface-container-low rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-m3-primary text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Proteína Treino (g)</label>
                  <input type="number" value={goalProtein} onChange={e => setGoalProtein(e.target.value)} placeholder="Auto" className="w-full bg-m3-surface-container-low rounded-xl px-3 py-3 outline-none focus:ring-2 focus:ring-m3-primary text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Carbos Treino (g)</label>
                  <input type="number" value={goalCarbs} onChange={e => setGoalCarbs(e.target.value)} placeholder="Auto" className="w-full bg-m3-surface-container-low rounded-xl px-3 py-3 outline-none focus:ring-2 focus:ring-m3-primary text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Gordura Treino (g)</label>
                  <input type="number" value={goalFat} onChange={e => setGoalFat(e.target.value)} placeholder="Auto" className="w-full bg-m3-surface-container-low rounded-xl px-3 py-3 outline-none focus:ring-2 focus:ring-m3-primary text-sm" />
                </div>
              </div>

              <h4 className="text-sm font-bold text-m3-on-background mt-4">Ciclo de Carboidratos (Dias de Descanso)</h4>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Calorias (Descanso)</label>
                  <input type="number" value={goalCaloriesRest} onChange={e => setGoalCaloriesRest(e.target.value)} placeholder="Igual ao Treino" className="w-full bg-m3-surface-container-low rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-m3-primary text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Proteína Descanso</label>
                  <input type="number" value={goalProteinRest} onChange={e => setGoalProteinRest(e.target.value)} placeholder="Igual Treino" className="w-full bg-m3-surface-container-low rounded-xl px-3 py-3 outline-none focus:ring-2 focus:ring-m3-primary text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Carbos Descanso</label>
                  <input type="number" value={goalCarbsRest} onChange={e => setGoalCarbsRest(e.target.value)} placeholder="Igual Treino" className="w-full bg-m3-surface-container-low rounded-xl px-3 py-3 outline-none focus:ring-2 focus:ring-m3-primary text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Gordura Descanso</label>
                  <input type="number" value={goalFatRest} onChange={e => setGoalFatRest(e.target.value)} placeholder="Igual Treino" className="w-full bg-m3-surface-container-low rounded-xl px-3 py-3 outline-none focus:ring-2 focus:ring-m3-primary text-sm" />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

            <div className="bg-m3-surface-container rounded-2xl p-5 shadow-sm border border-m3-outline/10">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-m3-on-background mb-1">Notificações</h2>
            <p className="text-sm text-m3-on-surface-variant">Lembretes de água e resumo diário.</p>
          </div>
          <button 
            onClick={handleToggleNotifications}
            className={`w-14 h-8 rounded-full p-1 transition-colors flex items-center shadow-inner ${notificationsEnabled ? 'bg-m3-primary' : 'bg-m3-surface-container-highest'}`}
          >
            <div className={`w-6 h-6 rounded-full bg-m3-on-primary transition-transform shadow-sm flex items-center justify-center ${notificationsEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
          </button>
        </div>
      </div>

      <div className="bg-m3-surface-container rounded-2xl transition-transform hover:scale-[1.02] active:scale-[0.98] p-5 shadow-sm border border-m3-outline/10">
        <h2 className="text-xl font-bold text-m3-on-background mb-4">Dados e Backup</h2>
        <p className="text-sm text-m3-on-surface-variant mb-6">Mantenha seus dados seguros exportando um backup completo. Você pode importar este arquivo mais tarde para restaurar seu progresso.</p>
        
        <div className="flex flex-col gap-3">
          <button 
            onClick={async () => {
              try {
                const blob = await exportDB(db, { prettyJson: true });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `kome_full_backup_${getTodayStr()}.json`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
              } catch (e) {
                console.error('Export failed', e);
                alert('Falha ao exportar backup.');
              }
            }}
            className="w-full bg-m3-primary text-m3-on-primary font-bold py-4 px-4 rounded-2xl transition-colors flex items-center justify-center gap-2"
          >
            <FloppyDisk size={20} weight="bold" />
            Exportar Backup Completo
          </button>
          
          <label className="w-full bg-m3-surface-container-high hover:bg-m3-surface-container-highest text-m3-on-surface font-bold py-4 px-4 rounded-2xl transition-colors flex items-center justify-center gap-2 cursor-pointer">
            <UploadSimple size={20} weight="bold" />
            Restaurar Backup Completo
            <input 
              type="file" 
              accept=".json" 
              className="hidden" 
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file || !profile.id) return;
                try {
                  const text = await file.text();
                  const data = JSON.parse(text);
                  
                  // Basic schema validation
                  if (!data.foods && !data.waterLogs && !data.tasks) {
                    throw new Error("Invalid schema");
                  }

                  await db.transaction('rw', db.foods, db.waterLogs, db.tasks, db.sessions, db.templates, async () => {
                    // Helper to prevent duplicates (rudimentary matching by properties)
                    const dedup = async (table: any, items: any[], matchFn: (a: any, b: any) => boolean) => {
                      if (!items) return;
                      const existing = await table.where('profileId').equals(profile.id).toArray();
                      const toAdd = items.filter((item: any) => {
                        return !existing.some((ex: any) => matchFn(item, ex));
                      });
                      await table.bulkAdd(toAdd.map((f: any) => ({...f, id: undefined, profileId: profile.id})));
                    };

                    await dedup(db.foods, data.foods, (a: any, b: any) => a.name === b.name && a.dateStr === b.dateStr && a.calories === b.calories);
                    await dedup(db.waterLogs, data.waterLogs, (a: any, b: any) => a.amount === b.amount && a.dateStr === b.dateStr);
                    await dedup(db.tasks, data.tasks, (a: any, b: any) => a.title === b.title && a.dateStr === b.dateStr);
                    await dedup(db.sessions, data.sessions, (a: any, b: any) => a.startTime === b.startTime);
                    await dedup(db.templates, data.templates, (a: any, b: any) => a.name === b.name);
                  });
                  alert('Backup importado com sucesso!');
                } catch (err) {
                  console.error('Import failed', err);
                  alert('Falha ao importar arquivo. Verifique se é um backup válido.');
                }
              }}
            />
            Importar Backup
          </label>
        </div>
      </div>

      <div className="space-y-4">
        <button 
          onClick={onLogout} 
          className="w-full py-4 rounded-2xl flex items-center justify-center gap-2 text-m3-error font-bold border border-m3-error/20 hover:bg-m3-error hover:text-m3-on-error transition-colors"
        >
          <SignOut size={20} weight="bold" />
          Sair do Perfil
        </button>

        {!isConfirmingDelete ? (
          <button 
            onClick={() => setIsConfirmingDelete(true)} 
            className="w-full py-4 rounded-2xl flex items-center justify-center gap-2 text-m3-error font-bold opacity-70 hover:opacity-100 transition-opacity"
          >
            Excluir Conta Permanentemente
          </button>
        ) : (
          <div className="p-4 bg-m3-error/10 border border-m3-error/20 rounded-2xl space-y-3">
            <p className="text-sm text-m3-on-background text-center font-medium">Tem certeza? Esta ação não pode ser desfeita.</p>
            <div className="flex gap-2">
              <button 
                onClick={() => setIsConfirmingDelete(false)}
                className="flex-1 py-3 rounded-xl font-bold bg-m3-surface-container text-m3-on-surface-variant transition-colors"
              >
                Cancelar
              </button>
              <button 
                onClick={async () => {
                  try {
                    if (profile.id) {
                      await db.profiles.delete(profile.id);
                      await db.foods.where('profileId').equals(profile.id).delete();
                      await db.waterLogs.where('profileId').equals(profile.id).delete();
                      await db.tasks.where('profileId').equals(profile.id).delete();
                      await db.sessions.where('profileId').equals(profile.id).delete();
                      await db.templates.where('profileId').equals(profile.id).delete();
                      onLogout();
                    }
                  } catch (err) {
                    console.error("Error deleting profile:", err);
                    alert("Ocorreu um erro ao excluir a conta.");
                  }
                }}
                className="flex-1 py-3 rounded-xl font-bold bg-m3-error text-m3-on-error hover:bg-red-600 transition-colors"
              >
                Sim, Excluir
              </button>
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isFocusOpen && <FocusModal profile={profile} onClose={() => setIsFocusOpen(false)} />}
      </AnimatePresence>
    </div>
  );
}
