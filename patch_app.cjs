const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');
content = content.replace(/import { useState, useEffect } from 'react';/, "import { useEffect } from 'react';\nimport { useAppStore } from './store';");

const originalStates = `  const [activeProfileId, setActiveProfileId] = useState<number | null>(() => {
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
  }, [activeProfileId]);`;

const newStates = `  const { activeProfileId, setActiveProfileId, isCreatingProfile: isCreating, setIsCreatingProfile: setIsCreating } = useAppStore();`;

content = content.replace(originalStates, newStates);
fs.writeFileSync('src/App.tsx', content);
