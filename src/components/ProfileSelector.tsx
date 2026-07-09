import { motion } from 'motion/react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { Plus } from '@phosphor-icons/react';
import { cn, AVATAR_ICONS } from '../lib/utils';

export function ProfileSelector({ onSelect, onNew }: { onSelect: (id: number) => void, onNew: () => void }) {
  const profiles = useLiveQuery(() => db.profiles.toArray());

  return (
    <div className="flex flex-col items-center justify-center min-h-full bg-m3-background p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm flex flex-col items-center"
      >
        <h1 className="text-3xl font-bold text-m3-on-background mb-2">Quem está usando?</h1>
        <p className="text-m3-on-surface-variant mb-12 text-center">Selecione seu perfil para acessar seus dados locais.</p>

        <div className="flex flex-wrap justify-center gap-8 w-full max-w-2xl">
          {profiles?.map((profile, i) => (
            <motion.div
              key={profile.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
              className="flex flex-col items-center gap-3 cursor-pointer group"
              onClick={() => profile.id && onSelect(profile.id)}
            >
              <div className={`w-28 h-28 rounded-2xl flex items-center justify-center text-4xl shadow-md group-hover:shadow-xl group-hover:scale-105 transition-all overflow-hidden ${profile.avatarUrl ? 'bg-m3-primary-container text-m3-on-primary-container' : (AVATAR_ICONS[profile.iconName || 'User']?.bg || 'bg-blue-500/20')}`}>
                {profile.avatarUrl ? (
                  <img src={profile.avatarUrl} alt={profile.name} className="w-full h-full object-cover" />
                ) : (
                  (() => {
                    const Icon = AVATAR_ICONS[profile.iconName || 'User']?.icon || AVATAR_ICONS.User.icon;
                    const color = AVATAR_ICONS[profile.iconName || 'User']?.color || AVATAR_ICONS.User.color;
                    return <Icon size={56} weight="fill" className={color} />;
                  })()
                )}
              </div>
              <span className="text-m3-on-surface-variant group-hover:text-m3-on-background font-medium text-lg transition-colors">{profile.name}</span>
            </motion.div>
          ))}

          {(!profiles || profiles.length < 5) && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: (profiles?.length || 0) * 0.1 }}
              className="flex flex-col items-center gap-3 cursor-pointer group"
              onClick={onNew}
            >
              <div className="w-28 h-28 rounded-2xl border-2 border-dashed border-m3-outline/50 flex items-center justify-center text-m3-on-surface-variant group-hover:border-m3-on-background group-hover:text-m3-on-background transition-colors group-hover:scale-105">
                <Plus size={48} weight="bold" />
              </div>
              <span className="text-m3-on-surface-variant group-hover:text-m3-on-background font-medium text-lg transition-colors">Adicionar</span>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
