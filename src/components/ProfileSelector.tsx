import { motion } from 'motion/react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { Plus, User } from '@phosphor-icons/react';
import { cn } from '../lib/utils';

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

        <div className="grid grid-cols-2 gap-6 w-full place-items-center">
          {profiles?.map((profile, i) => (
            <motion.div
              key={profile.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
              className="flex flex-col items-center gap-3 cursor-pointer group"
              onClick={() => profile.id && onSelect(profile.id)}
            >
              <div className="w-24 h-24 rounded-full bg-m3-primary-container text-m3-on-primary-container flex items-center justify-center text-4xl shadow-lg group-hover:scale-105 transition-transform overflow-hidden">
                {profile.avatarUrl ? (
                  <img src={profile.avatarUrl} alt={profile.name} className="w-full h-full object-cover" />
                ) : (
                  <User size={48} weight="fill" />
                )}
              </div>
              <span className="text-m3-on-background font-medium text-lg">{profile.name}</span>
            </motion.div>
          ))}

          {(!profiles || profiles.length < 3) && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: (profiles?.length || 0) * 0.1 }}
              className="flex flex-col items-center gap-3 cursor-pointer group"
              onClick={onNew}
            >
              <div className="w-24 h-24 rounded-full border-2 border-dashed border-m3-outline flex items-center justify-center text-m3-on-surface-variant group-hover:border-m3-primary group-hover:text-m3-primary transition-colors">
                <Plus size={40} weight="bold" />
              </div>
              <span className="text-m3-on-surface-variant font-medium text-lg">Novo Perfil</span>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
