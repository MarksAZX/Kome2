import { useState } from 'react';
import type { ElementType } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, UserProfile } from '../../db';
import { SignOut, User, Timer, ImageSquare, FloppyDisk, CaretRight, Alien, Cat, Dog, Robot, Smiley, Ghost, Star, Flower, Fire } from '@phosphor-icons/react';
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
  const [avatarType, setAvatarType] = useState<'icon' | 'url'>(profile.avatarUrl ? 'url' : 'icon');
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl || '');
  const [selectedIcon, setSelectedIcon] = useState(profile.iconName || 'User');
  const [unitWeight, setUnitWeight] = useState<'kg'|'lbs'>(profile.unitWeight || 'kg');
  const [unitHeight, setUnitHeight] = useState<'cm'|'in'>(profile.unitHeight || 'cm');
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = async () => {
    if (profile.id) {
      await db.profiles.update(profile.id, {
        name,
        weight: Number(weight),
        height: Number(height),
        goalCalories: Number(goalCalories),
        avatarUrl: avatarType === 'url' ? avatarUrl : undefined,
        iconName: avatarType === 'icon' ? selectedIcon : undefined,
        unitWeight,
        unitHeight
      });
      setIsEditing(false);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
    }
  };

  const ActiveIconConfig = AVATAR_ICONS[selectedIcon] || AVATAR_ICONS.User;
  const ActiveIcon = ActiveIconConfig.icon;

  return (
    <div className="p-6 space-y-6 pb-32 h-full overflow-y-auto no-scrollbar">
      <header className="pt-2">
        <h1 className="text-3xl font-bold text-m3-on-background tracking-tight">Configurações</h1>
      </header>

      {/* Focus Mode Card */}
      <motion.button 
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setIsFocusOpen(true)}
        className="w-full bg-m3-primary-container text-m3-on-primary-container rounded-[32px] p-6 flex items-center justify-between shadow-sm border border-m3-outline/10"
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

      {/* Profile Settings */}
      <div className="bg-m3-surface-container rounded-[32px] p-6 shadow-sm border border-m3-outline/10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-m3-on-background">Seu Perfil</h2>
          {!isEditing ? (
            <button onClick={() => setIsEditing(true)} className="text-m3-primary font-bold text-sm hover:underline">
              {isSaved ? 'SALVO!' : 'EDITAR'}
            </button>
          ) : (
            <button onClick={handleSave} className="flex items-center gap-1 text-m3-primary font-bold text-sm bg-m3-primary/10 px-4 py-2 rounded-full hover:bg-m3-primary/20 transition-colors"><FloppyDisk size={16}/> SALVAR</button>
          )}
        </div>

        <div className="space-y-5">
          {/* Avatar Preview */}
          <div className="flex flex-col items-center mb-6">
            <div className={`w-28 h-28 rounded-full flex items-center justify-center overflow-hidden shadow-sm ${avatarType === 'icon' ? ActiveIconConfig.bg : 'bg-m3-surface-container-highest border-4 border-m3-surface'}`}>
              {avatarType === 'url' && avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" onError={(e) => { e.currentTarget.src = ''; setAvatarType('icon'); }} />
              ) : (
                <ActiveIcon size={56} weight="fill" className={ActiveIconConfig.color} />
              )}
            </div>
            
            {isEditing && (
              <div className="w-full mt-6 space-y-4">
                <div className="flex gap-2 p-1 bg-m3-surface-container-low rounded-full w-full">
                  <button onClick={() => setAvatarType('icon')} className={`flex-1 py-2 rounded-full text-sm font-bold transition-colors ${avatarType === 'icon' ? 'bg-m3-primary text-m3-on-primary shadow-sm' : 'text-m3-on-surface-variant hover:text-m3-on-background'}`}>Ícones</button>
                  <button onClick={() => setAvatarType('url')} className={`flex-1 py-2 rounded-full text-sm font-bold transition-colors ${avatarType === 'url' ? 'bg-m3-primary text-m3-on-primary shadow-sm' : 'text-m3-on-surface-variant hover:text-m3-on-background'}`}>URL</button>
                </div>
                
                {avatarType === 'icon' && (
                  <div className="grid grid-cols-5 gap-3 p-4 bg-m3-surface-container-low rounded-[24px]">
                    {Object.entries(AVATAR_ICONS).map(([name, { icon: Icon, color, bg }]) => (
                      <button 
                        key={name}
                        onClick={() => setSelectedIcon(name)}
                        className={`aspect-square rounded-2xl flex items-center justify-center transition-all ${selectedIcon === name ? `${bg} shadow-sm scale-110 border border-${color.split('-')[1]}-500/30` : 'bg-transparent text-m3-on-surface-variant hover:bg-m3-surface-container-highest'}`}
                      >
                        <Icon size={28} weight={selectedIcon === name ? "fill" : "regular"} className={selectedIcon === name ? color : ''} />
                      </button>
                    ))}
                  </div>
                )}
                
                {avatarType === 'url' && (
                  <input 
                    type="url" 
                    value={avatarUrl} 
                    onChange={e => setAvatarUrl(e.target.value)}
                    placeholder="Cole a URL da imagem aqui"
                    className="w-full bg-m3-surface-container-low rounded-2xl px-4 py-3 text-sm text-m3-on-background outline-none focus:ring-2 focus:ring-m3-primary transition-all"
                  />
                )}
              </div>
            )}
          </div>

          <div>
            <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Nome</label>
            <input 
              type="text" 
              value={name} 
              onChange={e => setName(e.target.value)}
              disabled={!isEditing}
              className="w-full bg-m3-surface-container-low rounded-2xl px-4 py-3 text-m3-on-background outline-none focus:ring-2 focus:ring-m3-primary disabled:opacity-70 transition-all"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Peso</label>
              <div className="flex">
                <input 
                  type="number" 
                  value={weight} 
                  onChange={e => setWeight(e.target.value)}
                  disabled={!isEditing}
                  className="w-full bg-m3-surface-container-low rounded-l-2xl px-4 py-3 text-m3-on-background outline-none focus:ring-2 focus:ring-m3-primary disabled:opacity-70 transition-all"
                />
                <button 
                  disabled={!isEditing}
                  onClick={() => setUnitWeight(unitWeight === 'kg' ? 'lbs' : 'kg')}
                  className="bg-m3-surface-container-highest px-3 rounded-r-2xl text-m3-on-surface-variant font-medium disabled:opacity-70"
                >
                  {unitWeight}
                </button>
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Altura</label>
              <div className="flex">
                <input 
                  type="number" 
                  value={height} 
                  onChange={e => setHeight(e.target.value)}
                  disabled={!isEditing}
                  className="w-full bg-m3-surface-container-low rounded-l-2xl px-4 py-3 text-m3-on-background outline-none focus:ring-2 focus:ring-m3-primary disabled:opacity-70 transition-all"
                />
                <button 
                  disabled={!isEditing}
                  onClick={() => setUnitHeight(unitHeight === 'cm' ? 'in' : 'cm')}
                  className="bg-m3-surface-container-highest px-3 rounded-r-2xl text-m3-on-surface-variant font-medium disabled:opacity-70"
                >
                  {unitHeight}
                </button>
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Meta de Calorias (kcal)</label>
            <input 
              type="number" 
              value={goalCalories} 
              onChange={e => setGoalCalories(e.target.value)}
              disabled={!isEditing}
              className="w-full bg-m3-surface-container-low rounded-2xl px-4 py-3 text-m3-on-background outline-none focus:ring-2 focus:ring-m3-primary disabled:opacity-70 transition-all"
            />
          </div>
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
