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
    <div className="min-h-[100dvh] bg-m3-background sm:bg-m3-surface-container-lowest flex items-center justify-center">
      <div className="w-full max-w-lg h-[100dvh] sm:h-[90dvh] sm:min-h-[700px] sm:max-h-[950px] bg-m3-background sm:rounded-[40px] sm:border border-m3-outline/20 relative overflow-hidden sm:shadow-2xl flex flex-col mx-auto">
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
