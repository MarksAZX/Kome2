const fs = require('fs');

let content = fs.readFileSync('src/components/tabs/AddFoodModal.tsx', 'utf8');

const unitsArrStr = `  const UNITS = [
    { label: 'g', value: 'g' },
    { label: 'ml', value: 'ml' },
    { label: 'unidade', value: 'unidade' },
    { label: 'fatia', value: 'fatia' },
    { label: 'porção', value: 'porção' },
    { label: 'colher de sopa', value: 'colher de sopa' },
    { label: 'colher de chá', value: 'colher de chá' },
    { label: 'xícara', value: 'xícara' },
    { label: 'copo', value: 'copo' },
    { label: 'concha', value: 'concha' },
    { label: 'escumadeira', value: 'escumadeira' },
    { label: 'pedaço', value: 'pedaço' }
  ];`;

// Replace UNITS array
content = content.replace(/const UNITS = \[[\s\S]*?\];/, unitsArrStr);

// Replace defaultW map logic
const oldDefaultW = "const defaultW = u.value === 'unidade' ? '100' : u.value === 'fatia' ? '30' : u.value === 'colher de sopa' ? '15' : u.value === 'xícara' ? '240' : '';";
const newDefaultW = "const defaultW = u.value === 'unidade' ? '100' : u.value === 'fatia' ? '30' : u.value === 'colher de sopa' ? '15' : u.value === 'xícara' ? '240' : u.value === 'colher de chá' ? '5' : u.value === 'copo' ? '200' : u.value === 'concha' ? '130' : u.value === 'escumadeira' ? '100' : u.value === 'porção' ? '100' : u.value === 'pedaço' ? '50' : '';";
content = content.replace(oldDefaultW, newDefaultW);

// Replace placeholder logic
const oldPlaceholder = "placeholder={unit === 'unidade' ? '100' : unit === 'fatia' ? '30' : unit === 'colher de sopa' ? '15' : unit === 'xícara' ? '240' : '100'}";
const newPlaceholder = "placeholder={unit === 'unidade' ? '100' : unit === 'fatia' ? '30' : unit === 'colher de sopa' ? '15' : unit === 'xícara' ? '240' : unit === 'colher de chá' ? '5' : unit === 'copo' ? '200' : unit === 'concha' ? '130' : unit === 'escumadeira' ? '100' : unit === 'porção' ? '100' : unit === 'pedaço' ? '50' : '100'}";
content = content.replace(oldPlaceholder, newPlaceholder);

// "Ovo é unidade" -> For foods with "ovo" or "ovos" in the name, set initial unit to "unidade".
// The initial state is: const [unit, setUnit] = useState(editFood?.unit || 'g');
const oldInitialUnit = "const [unit, setUnit] = useState(editFood?.unit || 'g');";
const newInitialUnit = "const [unit, setUnit] = useState(editFood?.unit || (selectedFood?.description.toLowerCase().includes('ovo') ? 'unidade' : 'g'));";
content = content.replace(oldInitialUnit, newInitialUnit);


fs.writeFileSync('src/components/tabs/AddFoodModal.tsx', content);
console.log("Patched AddFoodModal with units");
