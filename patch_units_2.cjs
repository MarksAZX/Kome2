const fs = require('fs');

let content = fs.readFileSync('src/components/tabs/AddFoodModal.tsx', 'utf8');

content = content.replace(/const \[unit, setUnit\] = useState.*?;\n/g, "const [unit, setUnit] = useState(editFood?.unit || 'g');\n");

// Update handleSelectFood to set unit based on food name
const oldHandleSelectFood = `  const handleSelectFood = (food: USDAFood) => {
    setSelectedFood(food);
  };`;
const newHandleSelectFood = `  const handleSelectFood = (food: USDAFood) => {
    setSelectedFood(food);
    const desc = food.description.toLowerCase();
    if (desc.includes('ovo')) {
      setUnit('unidade');
      if (!unitWeightMap['unidade']) setUnitWeightMap(prev => ({ ...prev, 'unidade': '50' })); // typical egg weight
    } else if (desc.includes('pão') || desc.includes('fatia')) {
      setUnit('fatia');
    } else {
      setUnit('g');
    }
  };`;

content = content.replace(oldHandleSelectFood, newHandleSelectFood);

// Actually handleSelectFood might be more complex. Let's check it first.
fs.writeFileSync('patch_units_2.js_output', content);
