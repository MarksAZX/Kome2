const fs = require('fs');

// AddFoodModal
let code = fs.readFileSync('src/components/tabs/AddFoodModal.tsx', 'utf8');
code = code.replace(/import \{ Heart, useLiveQuery \} from "dexie-react-hooks";/, 'import { useLiveQuery } from "dexie-react-hooks";');
code = code.replace(/import \{ X, MagnifyingGlass, Plus, Lightning, Barcode \} from '@phosphor-icons\/react';/, 'import { X, MagnifyingGlass, Plus, Lightning, Barcode, Heart, ArrowLeft } from "@phosphor-icons/react";');
fs.writeFileSync('src/components/tabs/AddFoodModal.tsx', code);

// SettingsTab
let code2 = fs.readFileSync('src/components/tabs/SettingsTab.tsx', 'utf8');
// Fix exportDB and importInto (should be from dexie-export-import)
// Let's check where it imported it... Oh wait, earlier my script had:
// const importDexieExport = `import { exportDB, importInto } from "dexie-export-import";`;
// and it replaced something.
