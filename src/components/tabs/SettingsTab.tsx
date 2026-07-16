import { getTodayStr } from "../../lib/date";
import { SignOut, User, Timer, ImageSquare, FloppyDisk, CaretRight, Alien, Cat, Dog, Robot, Smiley, Ghost, Star, Flower, Fire, UploadSimple, X, ArrowLeft, Trash, Camera, ArrowsClockwise, Info, ShieldCheck } from "@phosphor-icons/react";
import { exportDB, importInto } from "dexie-export-import";
import { useState, useRef } from 'react';
import type { ElementType } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, UserProfile } from '../../db';
import { useDispatch } from 'react-redux';
import { addToast } from '../../redux/slices/uiSlice';
import { calculateBMR, calculateTDEE, calculateWater } from '../../lib/health';
import { ImageCropperModal } from '../ui/ImageCropperModal';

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
  const dispatch = useDispatch();
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  
  const [cropperOpen, setCropperOpen] = useState(false);
  const [rawImageSrc, setRawImageSrc] = useState<string | null>(null);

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
  
  const [avatarType, setAvatarType] = useState<'icon' | 'file'>(profile.avatarUrl ? 'file' : 'icon');
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl || '');
  const [selectedIcon, setSelectedIcon] = useState(profile.iconName || 'User');
  const [unitWeight, setUnitWeight] = useState<'kg'|'lbs'>(profile.unitWeight || 'kg');
  const [unitHeight, setUnitHeight] = useState<'cm'|'in'>(profile.unitHeight || 'cm');
  const [isSaved, setIsSaved] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [goalProtein, setGoalProtein] = useState(profile.goalProtein?.toString() || '');
  const [goalCarbs, setGoalCarbs] = useState(profile.goalCarbs?.toString() || '');
  const [goalFat, setGoalFat] = useState(profile.goalFat?.toString() || '');
  const [targetWeight, setTargetWeight] = useState(profile.targetWeight?.toString() || '');
  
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setRawImageSrc(reader.result as string);
        setCropperOpen(true);
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    }
  };

  const handleCropConfirm = (croppedDataUrl: string) => {
    setAvatarUrl(croppedDataUrl);
    setAvatarType('file');
    setCropperOpen(false);
    dispatch(addToast({ message: 'Foto recortada com sucesso!', type: 'success' }));
  };

  const handleCancelEdit = () => {
    setName(profile.name);
    setWeight(profile.weight?.toString() || '');
    setHeight(profile.height?.toString() || '');
    setGoalCalories(profile.goalCalories?.toString() || '');
    setGoalWater(profile.goalWater?.toString() || '');
    setSex(profile.sex || 'M');
    setAge(profile.age?.toString() || '25');
    setFrequency(profile.frequency?.toString() || '3');
    setAutoCalculateWater(profile.autoCalculateWater ?? true);
    setCustomCupSize(profile.customCupSize?.toString() || '');
    setAvatarType(profile.avatarUrl ? 'file' : 'icon');
    setAvatarUrl(profile.avatarUrl || '');
    setSelectedIcon(profile.iconName || 'User');
    setUnitWeight(profile.unitWeight || 'kg');
    setUnitHeight(profile.unitHeight || 'cm');
    setGoalProtein(profile.goalProtein?.toString() || '');
    setGoalCarbs(profile.goalCarbs?.toString() || '');
    setGoalFat(profile.goalFat?.toString() || '');
    setTargetWeight(profile.targetWeight?.toString() || '');
    setGoalCaloriesRest(profile.goalCaloriesRest?.toString() || '');
    setGoalProteinRest(profile.goalProteinRest?.toString() || '');
    setGoalCarbsRest(profile.goalCarbsRest?.toString() || '');
    setGoalFatRest(profile.goalFatRest?.toString() || '');
    setIsEditing(false);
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
        avatarUrl: avatarType === 'file' ? avatarUrl : undefined,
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
                notificationsEnabled
      });
      setIsEditing(false);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
  };

  const ActiveIconConfig = AVATAR_ICONS[selectedIcon] || AVATAR_ICONS.User;
  const ActiveIcon = ActiveIconConfig.icon;

  return (
    <div className="p-5 space-y-6 pb-24 min-h-full">
      <header className="pt-2">
        <h1 className="text-3xl font-black text-m3-on-background tracking-tight">Configurações</h1>
        <p className="text-sm font-medium text-m3-on-surface-variant mt-1">Ajuste seu perfil, metas e preferências</p>
      </header>

      {/* Focus Mode Card */}
      

      
      {/* Profile Summary / Edit */}
      <div className="bg-m3-surface-container rounded-3xl p-5 shadow-sm border border-m3-outline/5 overflow-hidden">
        {!isEditing ? (
          <div>
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full overflow-hidden bg-m3-surface-container-high flex items-center justify-center border-2 border-m3-primary/20 shadow-sm">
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
                className="px-4 py-2 bg-m3-primary/10 text-m3-primary font-bold rounded-full text-sm hover:bg-m3-primary hover:text-m3-on-primary transition-colors"
              >
                Editar
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-m3-surface p-4 rounded-2xl border border-m3-outline/5 shadow-sm">
                <span className="block text-xs font-bold uppercase tracking-wider text-m3-on-surface-variant mb-1">Calorias (Meta)</span>
                <span className="text-lg font-black text-m3-primary">{profile.goalCalories} <span className="text-xs font-normal opacity-70">kcal</span></span>
              </div>
              <div className="bg-m3-surface p-4 rounded-2xl border border-m3-outline/5 shadow-sm">
                <span className="block text-xs font-bold uppercase tracking-wider text-m3-on-surface-variant mb-1">Água (Meta)</span>
                <span className="text-lg font-black text-blue-500">{profile.goalWater} <span className="text-xs font-normal opacity-70">ml</span></span>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-lg font-bold text-m3-on-background">Editar Perfil</h3>
              <div className="flex gap-2">
                <button 
                  onClick={handleCancelEdit}
                  className="px-4 py-2 bg-m3-surface-container-high text-m3-on-surface-variant hover:text-m3-on-surface font-bold rounded-full text-xs transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleSave}
                  className="px-4 py-2 bg-m3-primary text-m3-on-primary font-bold rounded-full text-xs shadow-sm transition-transform active:scale-95"
                >
                  Salvar
                </button>
              </div>
            </div>

            {/* Avatar Section */}
            <div className="bg-m3-surface p-5 rounded-3xl border border-m3-outline/5 space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-m3-on-surface-variant">Foto ou Ícone</h4>
              <div className="flex flex-col items-center">
                <div className="relative group mb-4">
                  <div className="w-20 h-20 rounded-full overflow-hidden bg-m3-surface-container-high flex items-center justify-center border-4 border-m3-surface shadow-sm">
                    {avatarType === 'file' && avatarUrl ? (
                      <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <ActiveIcon size={40} weight="duotone" className={ActiveIconConfig.color} />
                    )}
                  </div>
                  
                  <input 
                    type="file" 
                    ref={fileInputRef}
                    className="hidden" 
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                  
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-0 right-0 w-7 h-7 bg-m3-primary text-m3-on-primary rounded-full flex items-center justify-center shadow-md hover:scale-110 transition-transform"
                  >
                    <Camera size={14} weight="fill" />
                  </button>
                </div>
                
                {avatarType === 'file' && (
                  <button 
                    onClick={() => setAvatarType('icon')} 
                    className="text-xs font-bold text-m3-primary px-3 py-1.5 bg-m3-primary/10 rounded-full mb-3"
                  >
                    Mudar para Ícone
                  </button>
                )}

                <div className="flex flex-wrap gap-1.5 justify-center">
                  {Object.entries(AVATAR_ICONS).map(([name, config]) => {
                    const IconComp = config.icon;
                    return (
                      <button
                        key={name}
                        onClick={() => {
                          setSelectedIcon(name);
                          setAvatarType('icon');
                        }}
                        className={`p-2.5 rounded-full transition-all ${avatarType === 'icon' && selectedIcon === name ? `${config.bg} ring-2 ring-m3-primary ring-offset-2 ring-offset-m3-surface` : 'hover:bg-m3-surface-container-high'}`}
                      >
                        <IconComp size={20} weight={avatarType === 'icon' && selectedIcon === name ? 'fill' : 'duotone'} className={config.color} />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Basic Info Section */}
            <div className="bg-m3-surface p-5 rounded-3xl border border-m3-outline/5 space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-m3-on-surface-variant">Informações Básicas</h4>
              
              <div>
                <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Nome</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-m3-surface-container px-4 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />
              </div>
              
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Sexo</label>
                  <select value={sex} onChange={e => setSex(e.target.value as "M" | "F")} className="w-full bg-m3-surface-container px-3 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium appearance-none">
                    <option value="M">Masc</option>
                    <option value="F">Fem</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Idade</label>
                  <input type="number" value={age} onChange={e => setAge(e.target.value)} className="w-full bg-m3-surface-container px-3 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />
                </div>
                <div>
                  <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Atividade</label>
                  <select value={frequency} onChange={e => setFrequency(e.target.value)} className="w-full bg-m3-surface-container px-3 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium appearance-none">
                    {[0,1,2,3,4,5,6,7].map(n => <option key={n} value={n}>{n}x</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Peso ({unitWeight})</label>
                  <input type="number" value={weight} onChange={e => setWeight(e.target.value)} className="w-full bg-m3-surface-container px-4 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />
                </div>
                <div>
                  <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Altura ({unitHeight})</label>
                  <input type="number" value={height} onChange={e => setHeight(e.target.value)} className="w-full bg-m3-surface-container px-4 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />
                </div>
              </div>
            </div>

            {/* Goals Section */}
            <div className="bg-m3-surface p-5 rounded-3xl border border-m3-outline/5 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-m3-on-surface-variant">Metas Diárias</h4>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-m3-on-surface-variant uppercase tracking-wider">Automático</span>
                  <button 
                    onClick={() => setAutoCalculateWater(!autoCalculateWater)}
                    className={`w-10 h-6 rounded-full p-1 transition-colors flex items-center shadow-inner ${autoCalculateWater ? 'bg-m3-primary' : 'bg-m3-surface-container-highest border border-m3-outline/20'}`}
                  >
                    <div className={`w-4 h-4 rounded-full transition-transform shadow-sm flex items-center justify-center ${autoCalculateWater ? 'bg-m3-on-primary translate-x-4' : 'bg-m3-on-surface-variant translate-x-0'}`} />
                  </button>
                </div>
              </div>

              {!autoCalculateWater && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Calorias (Meta)</label>
                    <input type="number" value={goalCalories} onChange={e => setGoalCalories(e.target.value)} className="w-full bg-m3-surface-container px-4 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium text-m3-primary" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Água (Meta)</label>
                    <input type="number" value={goalWater} onChange={e => setGoalWater(e.target.value)} className="w-full bg-m3-surface-container px-4 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium text-blue-500" />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block flex items-center justify-between">Peso Alvo <span className="text-[9px] bg-m3-surface-container-highest px-1.5 py-0.5 rounded text-m3-on-surface">OPCIONAL</span></label>
                  <input type="number" value={targetWeight} onChange={e => setTargetWeight(e.target.value)} placeholder="Ex: 70" className="w-full bg-m3-surface-container px-4 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />
                </div>
                
              </div>
            </div>

            {/* Advanced Goals Section */}
            <div className="bg-m3-surface p-5 rounded-3xl border border-m3-outline/5 space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-m3-on-surface-variant flex items-center justify-between">
                Macros Personalizados 
                <span className="text-[9px] bg-m3-surface-container-highest px-1.5 py-0.5 rounded text-m3-on-surface">OPCIONAL</span>
              </h4>
              
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-m3-on-surface-variant ml-1 mb-1 block uppercase">Proteína</label>
                  <input type="number" value={goalProtein} onChange={e => setGoalProtein(e.target.value)} placeholder="Auto" className="w-full bg-m3-surface-container px-3 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-m3-on-surface-variant ml-1 mb-1 block uppercase">Carbos</label>
                  <input type="number" value={goalCarbs} onChange={e => setGoalCarbs(e.target.value)} placeholder="Auto" className="w-full bg-m3-surface-container px-3 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-m3-on-surface-variant ml-1 mb-1 block uppercase">Gordura</label>
                  <input type="number" value={goalFat} onChange={e => setGoalFat(e.target.value)} placeholder="Auto" className="w-full bg-m3-surface-container px-3 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />
                </div>
              </div>

              <h4 className="text-xs font-bold uppercase tracking-wider text-m3-on-surface-variant mt-4 pt-4 border-t border-m3-outline/5">
                Ciclo de Carboidratos (Descanso)
              </h4>
              
              <div className="grid grid-cols-1 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-m3-on-surface-variant ml-1 mb-1 block uppercase">Calorias (Descanso)</label>
                  <input type="number" value={goalCaloriesRest} onChange={e => setGoalCaloriesRest(e.target.value)} placeholder="Igual ao Treino" className="w-full bg-m3-surface-container px-4 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-m3-on-surface-variant ml-1 mb-1 block uppercase">Prot.</label>
                  <input type="number" value={goalProteinRest} onChange={e => setGoalProteinRest(e.target.value)} placeholder="Auto" className="w-full bg-m3-surface-container px-3 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-m3-on-surface-variant ml-1 mb-1 block uppercase">Carb.</label>
                  <input type="number" value={goalCarbsRest} onChange={e => setGoalCarbsRest(e.target.value)} placeholder="Auto" className="w-full bg-m3-surface-container px-3 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-m3-on-surface-variant ml-1 mb-1 block uppercase">Gord.</label>
                  <input type="number" value={goalFatRest} onChange={e => setGoalFatRest(e.target.value)} placeholder="Auto" className="w-full bg-m3-surface-container px-3 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>



      <div className="bg-m3-surface-container rounded-3xl p-5 shadow-sm border border-m3-outline/5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-m3-on-background mb-1">Notificações</h2>
            <p className="text-sm font-medium text-m3-on-surface-variant">Lembretes de água e resumo diário.</p>
          </div>
          <button 
            onClick={handleToggleNotifications}
            className={`w-14 h-8 rounded-full p-1 transition-colors flex items-center shadow-inner ${notificationsEnabled ? 'bg-m3-primary' : 'bg-m3-surface-container-highest border border-m3-outline/20'}`}
          >
            <div className={`w-6 h-6 rounded-full transition-transform shadow-sm flex items-center justify-center ${notificationsEnabled ? 'bg-m3-on-primary translate-x-6' : 'bg-m3-on-surface-variant translate-x-0'}`} />
          </button>
        </div>
      </div>

      <div className="bg-m3-surface-container rounded-3xl p-5 shadow-sm border border-m3-outline/5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-green-500/10 rounded-2xl text-green-400">
              <ArrowsClockwise size={24} weight="duotone" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-m3-on-background">Sincronização Offline</h2>
              <p className="text-xs font-medium text-m3-on-surface-variant">Banco de Dados Local e Portabilidade</p>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5 bg-green-500/10 text-green-400 px-3 py-1 rounded-full border border-green-500/20 text-[10px] font-black uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            100% Offline
          </div>
        </div>

        <div className="bg-m3-surface p-4 rounded-2xl border border-m3-outline/5 space-y-3">
          <div className="flex gap-2.5 items-start text-xs text-m3-on-surface-variant leading-relaxed">
            <Info size={18} weight="fill" className="text-m3-primary shrink-0 mt-0.5" />
            <p>
              Todos os seus registros são salvos instantaneamente no armazenamento seguro do seu navegador. 
              Isso garante que o aplicativo funcione perfeitamente na academia, mesmo se você estiver sem conexão de internet.
            </p>
          </div>
          
          <div className="flex gap-2.5 items-start text-xs text-m3-on-surface-variant leading-relaxed">
            <ShieldCheck size={18} weight="fill" className="text-green-500 shrink-0 mt-0.5" />
            <p>
              <strong>Como transferir dados?</strong> Para sincronizar suas informações com outro celular, computador ou navegador, 
              basta <strong>exportar o arquivo</strong> abaixo e depois <strong>importá-lo</strong> no outro aparelho.
            </p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button 
            onClick={async () => {
              try {
                const blob = await exportDB(db, { prettyJson: true });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `kome_sinc_offline_${getTodayStr()}.json`;
                a.click();
                dispatch(addToast({ message: 'Arquivo de sincronização gerado com sucesso!', type: 'success' }));
              } catch(e) {
                console.error(e);
                dispatch(addToast({ message: 'Erro ao gerar arquivo de sincronização.', type: 'error' }));
              }
            }}
            className="flex items-center justify-center gap-2 py-3.5 bg-m3-primary text-m3-on-primary rounded-2xl font-bold text-xs hover:opacity-90 active:scale-95 transition-all shadow-sm cursor-pointer"
          >
            <FloppyDisk size={18} weight="bold" /> Exportar Dados (Sincronizar)
          </button>
          
          <label className="flex items-center justify-center gap-2 py-3.5 bg-m3-surface-container-high text-m3-on-surface rounded-2xl font-bold text-xs hover:bg-m3-surface-container-highest transition-colors cursor-pointer border border-m3-outline/10 active:scale-95">
            <UploadSimple size={18} weight="bold" /> Importar Dados (Restaurar)
            <input 
              type="file" 
              accept=".json"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  await importInto(db, file, { clearTablesBeforeImport: true });
                  dispatch(addToast({ message: 'Dados sincronizados com sucesso!', type: 'success' }));
                  setTimeout(() => {
                    window.location.reload();
                  }, 1000);
                } catch(err) {
                  console.error(err);
                  dispatch(addToast({ message: 'Erro ao ler arquivo. Certifique-se de que é um arquivo .json válido.', type: 'error' }));
                }
              }}
            />
          </label>
        </div>
      </div>

      <div className="pt-4">
        {isConfirmingDelete ? (
          <div className="bg-m3-error/10 p-5 rounded-3xl border border-m3-error/20">
            <h3 className="text-m3-error font-bold text-lg mb-2">Tem certeza?</h3>
            <p className="text-m3-on-surface-variant text-sm mb-4 font-medium">Esta ação não pode ser desfeita. Todos os seus dados serão apagados permanentemente.</p>
            <div className="flex gap-3">
              <button onClick={() => setIsConfirmingDelete(false)} className="flex-1 py-3 bg-m3-surface-container-high text-m3-on-surface font-bold rounded-2xl">Cancelar</button>
              <button 
                onClick={async () => {
                  await db.delete();
                  window.location.reload();
                }}
                className="flex-1 py-3 bg-m3-error text-m3-on-error font-bold rounded-2xl shadow-md"
              >
                Sim, apagar
              </button>
            </div>
          </div>
        ) : (
          <button 
            onClick={() => setIsConfirmingDelete(true)}
            className="w-full flex items-center justify-center gap-2 py-4 text-m3-error hover:bg-m3-error/10 rounded-2xl font-bold transition-colors"
          >
            <Trash size={20} weight="bold" /> Apagar Todos os Dados
          </button>
        )}
      </div>

      {rawImageSrc && (
        <ImageCropperModal
          imageSrc={rawImageSrc}
          isOpen={cropperOpen}
          onClose={() => setCropperOpen(false)}
          onConfirm={handleCropConfirm}
        />
      )}
    </div>
  );
}
