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

  useEffect(() => {
    const updateHeight = () => {
      const height = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      document.documentElement.style.setProperty('--app-height', `${height}px`);
    };

    updateHeight();

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', updateHeight);
      window.visualViewport.addEventListener('scroll', updateHeight);
    } else {
      window.addEventListener('resize', updateHeight);
    }

    // Workaround for some mobile browsers to trigger update after load
    const timeoutId = setTimeout(updateHeight, 300);

    return () => {
      clearTimeout(timeoutId);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', updateHeight);
        window.visualViewport.removeEventListener('scroll', updateHeight);
      } else {
        window.removeEventListener('resize', updateHeight);
      }
    };
  }, []);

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
    <div className="h-full w-full bg-m3-background md:bg-m3-surface-container-lowest flex items-center justify-center overflow-hidden">
      <div className="w-full max-w-lg h-full md:h-[90dvh] md:min-h-[700px] md:max-h-[950px] bg-m3-background md:rounded-[40px] md:border border-m3-outline/20 relative overflow-hidden md:shadow-2xl flex flex-col mx-auto">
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
