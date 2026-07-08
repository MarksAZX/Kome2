import { useState } from 'react';
import type { ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { House, ForkKnife, ChartBar, Gear, User } from '@phosphor-icons/react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { cn } from '../lib/utils';
import { HomeTab } from './tabs/HomeTab';
import { FoodTab } from './tabs/FoodTab';
import { StatsTab } from './tabs/StatsTab';
import { SettingsTab } from './tabs/SettingsTab';

export function MainApp({ profileId, onLogout }: { profileId: number, onLogout: () => void }) {
  const [activeTab, setActiveTab] = useState<'home' | 'food' | 'stats' | 'settings'>('home');
  const profile = useLiveQuery(() => db.profiles.get(profileId), [profileId]);

  if (!profile) return null;

  return (
    <div className="flex flex-col h-full bg-m3-background overflow-hidden relative">
      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto pb-28 no-scrollbar relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="h-full min-h-full"
          >
            {activeTab === 'home' && <HomeTab profile={profile} />}
            {activeTab === 'food' && <FoodTab profile={profile} />}
            {activeTab === 'stats' && <StatsTab profile={profile} />}
            {activeTab === 'settings' && <SettingsTab profile={profile} onLogout={onLogout} />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Floating Glassmorphism Bottom Navigation */}
      <div className="absolute bottom-6 left-6 right-6 h-16 bg-m3-surface-container/80 backdrop-blur-2xl border border-m3-outline/20 rounded-[24px] flex items-center justify-around px-2 z-50 shadow-2xl">
        <NavItem icon={<House size={26} weight={activeTab === 'home' ? 'fill' : 'regular'} />} label="Início" active={activeTab === 'home'} onClick={() => setActiveTab('home')} />
        <NavItem icon={<ForkKnife size={26} weight={activeTab === 'food' ? 'fill' : 'regular'} />} label="Dieta" active={activeTab === 'food'} onClick={() => setActiveTab('food')} />
        <NavItem icon={<ChartBar size={26} weight={activeTab === 'stats' ? 'fill' : 'regular'} />} label="Status" active={activeTab === 'stats'} onClick={() => setActiveTab('stats')} />
        <NavItem icon={<Gear size={26} weight={activeTab === 'settings' ? 'fill' : 'regular'} />} label="Ajustes" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
      </div>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center gap-1 w-16 h-full transition-colors relative",
        active ? "text-m3-on-secondary-container" : "text-m3-on-surface-variant hover:text-m3-on-surface"
      )}
    >
      <div className={cn(
        "w-12 h-8 rounded-full flex items-center justify-center transition-all duration-300 relative z-10",
        active ? "bg-m3-secondary-container shadow-inner" : "bg-transparent"
      )}>
        {icon}
      </div>
      <span className="text-[10px] font-medium tracking-wide leading-none">{label}</span>
    </button>
  );
}
