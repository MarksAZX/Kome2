import { useAppStore } from '../store';
import { type ReactNode, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { House, ForkKnife, ChartBar, Gear, Barbell } from '@phosphor-icons/react';
import { useLiveQuery } from '../hooks/useLiveQuery';
import { db } from '../db';
import { cn } from '../lib/utils';
import { HomeTab } from './tabs/HomeTab';
import { FoodTab } from './tabs/FoodTab';
import { StatsTab } from './tabs/StatsTab';
import { SettingsTab } from './tabs/SettingsTab';
import { WorkoutTab } from './tabs/WorkoutTab';
import { OnboardingScreen } from './OnboardingScreen';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

export function MainApp({ profileId, onLogout }: { profileId: string, onLogout: () => void }) {
  const { activeTab, setActiveTab } = useAppStore();
  const isLoadingAny = useAppStore(s => s.isLoadingAPI || s.isLoadingDB);

  const profile = useLiveQuery(() => db.profiles.get(profileId), [profileId]);
  const hasSyncedProfiles = useLiveQuery(() => db.profiles.hasSynced, [profileId]);

  useEffect(() => {
    if (hasSyncedProfiles && !profile) {
      console.log("No profile found after sync. Creating default profile...");
      db.profiles.add({
        id: profileId,
        uid: profileId,
        email: "",
        name: "Usuário",
        nickname: "user_" + Math.random().toString(36).substring(2, 7),
        weight: 70,
        height: 170,
        goalCalories: 2000,
        goalWater: 2,
        sex: 'M',
        frequency: 3,
        onboardingCompleted: false
      });
    }
  }, [hasSyncedProfiles, profile, profileId]);

  if (!profile) {
    return (
      <div className="h-full w-full bg-m3-background flex items-center justify-center">
        <div className="animate-spin h-12 w-12 border-4 border-m3-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!profile.onboardingCompleted) {
    return <OnboardingScreen profile={profile} onComplete={() => {}} />;
  }

  return (
    <div className="flex flex-col-reverse md:flex-row h-full w-full bg-m3-background overflow-hidden relative">
      {/* Navigation (Bottom on Mobile, Left Sidebar on Desktop) */}
      <div className="md:w-[88px] md:h-full bg-m3-surface-container/90 backdrop-blur-xl border-t md:border-t-0 md:border-r border-m3-outline/20 flex flex-row md:flex-col items-center justify-around md:justify-start md:pt-8 md:gap-8 px-2 pt-2 pb-[env(safe-area-inset-bottom)] z-50 shadow-[0_-8px_32px_rgba(0,0,0,0.12)] md:shadow-[8px_0_32px_rgba(0,0,0,0.12)] shrink-0">
        <NavItem icon={<House size={24} weight={activeTab === 'home' ? 'fill' : 'regular'} />} label="Início" active={activeTab === 'home'} onClick={() => setActiveTab('home')} />
        <NavItem icon={<ForkKnife size={24} weight={activeTab === 'food' ? 'fill' : 'regular'} />} label="Dieta" active={activeTab === 'food'} onClick={() => setActiveTab('food')} />
        <NavItem icon={<Barbell size={24} weight={activeTab === 'workout' ? 'fill' : 'regular'} />} label="Treino" active={activeTab === 'workout'} onClick={() => setActiveTab('workout')} />
        <NavItem icon={<ChartBar size={24} weight={activeTab === 'stats' ? 'fill' : 'regular'} />} label="Status" active={activeTab === 'stats'} onClick={() => setActiveTab('stats')} />
        <NavItem icon={<Gear size={24} weight={activeTab === 'settings' ? 'fill' : 'regular'} />} label="Ajustes" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
      </div>

      
      {/* Global Loaders */}
      <AnimatePresence>
        {isLoadingAny && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-4 left-1/2 transform -translate-x-1/2 z-[100] bg-m3-surface-container-high border border-m3-outline/20 shadow-lg rounded-full px-4 py-2 flex items-center gap-3"
          >
            <div className="w-4 h-4 border-2 border-m3-primary border-t-transparent rounded-full animate-spin"></div>
            <span className="text-sm font-bold text-m3-on-surface">Processando...</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 h-full relative w-full overflow-hidden">
        <div className={`w-full h-full overflow-y-auto no-scrollbar absolute inset-0 ${activeTab === 'home' ? 'block' : 'hidden'}`}>
          <HomeTab profile={profile} onLogout={onLogout} />
        </div>
        <div className={`w-full h-full overflow-y-auto no-scrollbar absolute inset-0 ${activeTab === 'food' ? 'block' : 'hidden'}`}>
          <FoodTab profile={profile} />
        </div>
        <div className={`w-full h-full overflow-y-auto no-scrollbar absolute inset-0 ${activeTab === 'workout' ? 'block' : 'hidden'}`}>
          <WorkoutTab profile={profile} />
        </div>
        <div className={`w-full h-full overflow-y-auto no-scrollbar absolute inset-0 ${activeTab === 'stats' ? 'block' : 'hidden'}`}>
          <StatsTab profile={profile} />
        </div>
        <div className={`w-full h-full overflow-y-auto no-scrollbar absolute inset-0 ${activeTab === 'settings' ? 'block' : 'hidden'}`}>
          <SettingsTab profile={profile} onLogout={onLogout} />
        </div>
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
