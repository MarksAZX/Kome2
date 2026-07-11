import { useState, useEffect } from 'react';
import { ProfileSelector } from './components/ProfileSelector';
import { Onboarding } from './components/Onboarding';
import { MainApp } from './components/MainApp';

export default function App() {
  const [activeProfileId, setActiveProfileId] = useState<number | null>(() => {
    const saved = localStorage.getItem('kome_activeProfileId');
    return saved ? parseInt(saved, 10) : null;
  });
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (activeProfileId !== null) {
      localStorage.setItem('kome_activeProfileId', activeProfileId.toString());
    } else {
      localStorage.removeItem('kome_activeProfileId');
    }
  }, [activeProfileId]);

  // If a profile is selected, show Main App
  // Rendering handled at bottom


  // Default: show Profile Selector
  const content = (
    <ProfileSelector 
      onSelect={(id) => setActiveProfileId(id)} 
      onNew={() => setIsCreating(true)} 
    />
  );

  return (
    <div className="min-h-screen min-h-[100dvh] w-full bg-m3-background md:bg-m3-surface-container-lowest flex items-center justify-center overflow-hidden">
      <div className="w-full max-w-lg h-screen h-[100dvh] md:h-[90dvh] md:min-h-[700px] md:max-h-[950px] bg-m3-background md:rounded-[40px] md:border border-m3-outline/20 relative overflow-hidden md:shadow-2xl flex flex-col mx-auto">
        <div id="portal-root" className="absolute inset-0 pointer-events-none z-[100]"></div>
        {activeProfileId !== null ? (
          <MainApp profileId={activeProfileId} onLogout={() => setActiveProfileId(null)} />
        ) : isCreating ? (
          <Onboarding 
            onBack={() => setIsCreating(false)} 
            onComplete={(id) => {
              setIsCreating(false);
              setActiveProfileId(id);
            }} 
          />
        ) : content}
      </div>
    </div>
  );
}
