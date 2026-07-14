import { useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { House, ForkKnife, ChartBar, Gear, User, Barbell } from '@phosphor-icons/react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { cn } from '../lib/utils';
import { HomeTab } from './tabs/HomeTab';
import { FoodTab } from './tabs/FoodTab';
import { StatsTab } from './tabs/StatsTab';
import { SettingsTab } from './tabs/SettingsTab';
import { WorkoutTab } from './tabs/WorkoutTab';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

export function MainApp({ profileId, onLogout }: { profileId: number, onLogout: () => void }) {
  const [activeTab, setActiveTab] = useState<'home' | 'food' | 'stats' | 'settings' | 'workout'>(() => {
    const saved = localStorage.getItem(`kome_activeTab_${profileId}`);
    return (saved as any) || 'home';
  });
  
  useEffect(() => {
    localStorage.setItem(`kome_activeTab_${profileId}`, activeTab);
  }, [activeTab, profileId]);

  const profile = useLiveQuery(() => db.profiles.get(profileId), [profileId]);

  if (!profile) return null;

  return (
    <div className="flex flex-col h-full bg-m3-background overflow-hidden relative">
      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto pb-[calc(80px+env(safe-area-inset-bottom))] no-scrollbar relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, scale: 0.98, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.02, y: -15 }}
            transition={{ type: "spring", stiffness: 300, damping: 30, mass: 1 }}
            className="w-full min-h-full origin-bottom"
          >
            {activeTab === 'home' && <HomeTab profile={profile} onLogout={onLogout} />}
            {activeTab === 'food' && <FoodTab profile={profile} />}
            {activeTab === 'workout' && <WorkoutTab profile={profile} />}
            {activeTab === 'stats' && <StatsTab profile={profile} />}
            {activeTab === 'settings' && <SettingsTab profile={profile} onLogout={onLogout} />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Navigation */}
      <div className="absolute bottom-0 left-0 right-0 bg-m3-surface-container/90 backdrop-blur-xl border-t border-m3-outline/20 flex items-center justify-around px-2 pt-2 safe-area-bottom z-50 shadow-[0_-8px_32px_rgba(0,0,0,0.12)]">
        <NavItem icon={<House size={24} weight={activeTab === 'home' ? 'fill' : 'regular'} />} label="Início" active={activeTab === 'home'} onClick={() => setActiveTab('home')} />
        <NavItem icon={<ForkKnife size={24} weight={activeTab === 'food' ? 'fill' : 'regular'} />} label="Dieta" active={activeTab === 'food'} onClick={() => setActiveTab('food')} />
        <NavItem icon={<Barbell size={24} weight={activeTab === 'workout' ? 'fill' : 'regular'} />} label="Treino" active={activeTab === 'workout'} onClick={() => setActiveTab('workout')} />
        <NavItem icon={<ChartBar size={24} weight={activeTab === 'stats' ? 'fill' : 'regular'} />} label="Status" active={activeTab === 'stats'} onClick={() => setActiveTab('stats')} />
        <NavItem icon={<Gear size={24} weight={activeTab === 'settings' ? 'fill' : 'regular'} />} label="Ajustes" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
      </div>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: ReactNode, label: string, active: boolean, onClick: () => void }) {
  const handleClick = async () => {
    try {
      await Haptics.impact({ style: ImpactStyle.Light });
    } catch (e) {
      console.warn('Haptics not available:', e);
    }
    onClick();
  };

  return (
        <motion.button 
      onClick={handleClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.9 }}
      className={cn(
        "flex flex-col items-center justify-center gap-1 w-[64px] py-1 transition-colors relative",
        active ? "text-m3-on-secondary-container" : "text-m3-on-surface-variant hover:text-m3-on-surface"
      )}
    >
      <div className={cn(
        "w-14 h-8 rounded-full flex items-center justify-center transition-all duration-300 relative z-10",
        active ? "bg-m3-secondary-container" : "bg-transparent"
      )}>
        {icon}
      </div>
      <span className={cn(
        "text-[11px] font-medium tracking-wide transition-all duration-300",
        active ? "font-bold" : ""
      )}>
        {label}
      </span>
    </motion.button>
  );
}
