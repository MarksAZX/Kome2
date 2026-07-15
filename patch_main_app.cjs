const fs = require('fs');
let content = fs.readFileSync('src/components/MainApp.tsx', 'utf8');

content = content.replace(
  "import { useState, useEffect } from 'react';",
  "import { useState, useEffect } from 'react';\nimport { useAppStore } from '../store';"
);

const stateBlock = `  const [activeTab, setActiveTab] = useState<'home' | 'food' | 'stats' | 'settings' | 'workout'>(() => {
    const saved = localStorage.getItem(\`kome_activeTab_\${profileId}\`);
    return (saved as any) || 'home';
  });
  
  useEffect(() => {
    localStorage.setItem(\`kome_activeTab_\${profileId}\`, activeTab);
  }, [activeTab, profileId]);`;

content = content.replace(stateBlock, '  const { activeTab, setActiveTab } = useAppStore();');

fs.writeFileSync('src/components/MainApp.tsx', content);
