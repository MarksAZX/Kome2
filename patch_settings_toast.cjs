const fs = require('fs');
let content = fs.readFileSync('src/components/tabs/SettingsTab.tsx', 'utf8');

content = content.replace(
  "import { db, UserProfile } from '../../db';",
  "import { db, UserProfile } from '../../db';\nimport { useDispatch } from 'react-redux';\nimport { addToast } from '../../redux/slices/uiSlice';"
);

content = content.replace(
  "export function SettingsTab({ profile, onLogout }: { profile: UserProfile, onLogout: () => void }) {",
  "export function SettingsTab({ profile, onLogout }: { profile: UserProfile, onLogout: () => void }) {\n  const dispatch = useDispatch();"
);

content = content.replace(
  "      setIsSaved(true);\n      setTimeout(() => setIsSaved(false), 2000);\n      setIsEditing(false);\n",
  "      setIsSaved(true);\n      setTimeout(() => setIsSaved(false), 2000);\n      setIsEditing(false);\n      dispatch(addToast({ message: 'Configurações salvas com sucesso!', type: 'success' }));\n"
);

fs.writeFileSync('src/components/tabs/SettingsTab.tsx', content);
console.log("Patched SettingsTab.tsx with Toast");
