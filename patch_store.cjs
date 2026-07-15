const fs = require('fs');
let content = fs.readFileSync('src/store.ts', 'utf8');

content = content.replace(
  'isCreatingProfile: boolean;',
  "isCreatingProfile: boolean;\n  activeTab: 'home' | 'food' | 'stats' | 'settings' | 'workout';\n  setActiveTab: (tab: 'home' | 'food' | 'stats' | 'settings' | 'workout') => void;"
);

content = content.replace(
  'isCreatingProfile: false,',
  "isCreatingProfile: false,\n      activeTab: 'home',\n      setActiveTab: (tab) => set({ activeTab: tab }),"
);

content = content.replace(
  'partialize: (state) => ({ activeProfileId: state.activeProfileId })',
  'partialize: (state) => ({ activeProfileId: state.activeProfileId, activeTab: state.activeTab })'
);

fs.writeFileSync('src/store.ts', content);
