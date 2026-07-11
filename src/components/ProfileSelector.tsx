import { motion } from 'motion/react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { Plus, Question } from '@phosphor-icons/react';
import { AVATAR_ICONS } from '../lib/utils';
import type { UserProfile } from '../db';

export function ProfileSelector({ onSelect, onNew }: { onSelect: (id: number) => void, onNew: () => void }) {
  const profiles = useLiveQuery(() => db.profiles.toArray());

  const renderProfile = (profile: UserProfile, index: number) => (
    <motion.div
      key={`profile-${profile.id}`}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.1 }}
      className="flex flex-col items-center gap-2 cursor-pointer group"
      onClick={() => profile.id && onSelect(profile.id)}
    >
      <div className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center text-4xl shadow-md group-hover:shadow-xl group-hover:scale-105 transition-all overflow-hidden ${profile.avatarUrl ? 'bg-m3-primary-container text-m3-on-primary-container' : (AVATAR_ICONS[profile.iconName || 'User']?.bg || 'bg-blue-500/20')}`}>
        {profile.avatarUrl ? (
          <img src={profile.avatarUrl} alt={profile.name} className="w-full h-full object-cover" />
        ) : (
          (() => {
            const Icon = AVATAR_ICONS[profile.iconName || 'User']?.icon || AVATAR_ICONS.User.icon;
            const color = AVATAR_ICONS[profile.iconName || 'User']?.color || AVATAR_ICONS.User.color;
            return <Icon size={48} weight="fill" className={color} />;
          })()
        )}
      </div>
      <span className="text-m3-on-surface-variant group-hover:text-m3-on-background font-medium text-sm sm:text-base transition-colors truncate w-24 text-center">{profile.name}</span>
    </motion.div>
  );

  const renderAdd = (index: number, isCenter: boolean) => (
    <motion.div
      key={`add-${index}`}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.1 }}
      className="flex flex-col items-center gap-2 cursor-pointer group"
      onClick={onNew}
    >
      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-2 border-dashed border-m3-outline/40 flex items-center justify-center text-m3-on-surface-variant group-hover:border-m3-on-background group-hover:text-m3-on-background transition-all group-hover:scale-105">
        {isCenter ? <Plus size={40} weight="bold" /> : <Question size={40} weight="bold" />}
      </div>
      <span className="text-m3-on-surface-variant group-hover:text-m3-on-background font-medium text-sm sm:text-base transition-colors truncate w-24 text-center">
        {isCenter ? "Novo Perfil" : "Vazio"}
      </span>
    </motion.div>
  );

  if (profiles === undefined) return null; // loading

  let slots: import("react").ReactNode[] = [];

  if (profiles.length === 0) {
    slots = [
      renderAdd(0, false),
      renderAdd(1, true),
      renderAdd(2, false)
    ];
  } else if (profiles.length === 1) {
    slots = [
      renderAdd(0, false),
      renderProfile(profiles[0], 1),
      renderAdd(2, false)
    ];
  } else if (profiles.length === 2) {
    slots = [
      renderProfile(profiles[0], 0),
      renderProfile(profiles[1], 1),
      renderAdd(2, true)
    ];
  } else {
    // 3 or more profiles, we just show up to 3 slots
    slots = profiles.slice(0, 3).map((p, i) => renderProfile(p, i));
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-full bg-m3-background p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full flex flex-col items-center"
      >
        <motion.img 
          src="/logo.png" 
          alt="Kome Logo" 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="h-20 w-auto mb-8 object-contain"
          onError={(e) => {
            // Fallback in case of asset loading issues
            e.currentTarget.style.display = 'none';
          }}
        />
        <h1 className="text-2xl sm:text-3xl font-bold text-m3-on-background mb-2">Quem está usando?</h1>
        <p className="text-m3-on-surface-variant mb-10 text-sm sm:text-base text-center">Selecione seu perfil para acessar o Kome.</p>
        
        <div className="flex justify-center items-center gap-4 sm:gap-6 w-full max-w-sm">
          {slots}
        </div>
      </motion.div>
    </div>
  );
}
