const fs = require('fs');
let content = fs.readFileSync('src/components/tabs/AddFoodModal.tsx', 'utf8');

const oldLogic = `  const handleSelectFood = (food: USDAFood) => {
    setSelectedFood(food);
    const name = normalizeStr(food.description);
    let defaultUnit = 'g';
    let defaultAmount = '100';
    let weightForUnit = '';
    
    if (name.includes('unidade') || name.includes('und')) {
      defaultUnit = 'unidade';
      defaultAmount = '1';
      const match = food.description.toLowerCase().match(/(\\d+)\\s*g/);
      weightForUnit = match ? match[1] : '100';
    } else if (name.includes('fatia')) {
      defaultUnit = 'fatia';
      defaultAmount = '1';
      const match = food.description.toLowerCase().match(/(\\d+)\\s*g/);
      weightForUnit = match ? match[1] : '30';
    } else if (name.includes('colher de sopa') || name.includes('colher (sopa)')) {
      defaultUnit = 'colher de sopa';
      defaultAmount = '1';
      const match = food.description.toLowerCase().match(/(\\d+)\\s*g/);
      weightForUnit = match ? match[1] : '15';
    } else if (name.includes('xicara') || name.includes('xícara')) {
      defaultUnit = 'xícara';
      defaultAmount = '1';
      const match = food.description.toLowerCase().match(/(\\d+)\\s*g/);
      weightForUnit = match ? match[1] : '150';
    } else if (name.includes('ml') || name.includes('litro') || name.includes('suco') || name.includes('leite')) {`;

const newLogic = `  const handleSelectFood = (food: USDAFood) => {
    setSelectedFood(food);
    const name = normalizeStr(food.description);
    let defaultUnit = 'g';
    let defaultAmount = '100';
    let weightForUnit = '';
    
    if (name.includes('ovo') || name.includes('unidade') || name.includes('und')) {
      defaultUnit = 'unidade';
      defaultAmount = '1';
      const match = food.description.toLowerCase().match(/(\\d+)\\s*g/);
      weightForUnit = match ? match[1] : (name.includes('ovo') ? '50' : '100');
    } else if (name.includes('fatia')) {
      defaultUnit = 'fatia';
      defaultAmount = '1';
      const match = food.description.toLowerCase().match(/(\\d+)\\s*g/);
      weightForUnit = match ? match[1] : '30';
    } else if (name.includes('colher de sopa') || name.includes('colher (sopa)')) {
      defaultUnit = 'colher de sopa';
      defaultAmount = '1';
      const match = food.description.toLowerCase().match(/(\\d+)\\s*g/);
      weightForUnit = match ? match[1] : '15';
    } else if (name.includes('colher de cha') || name.includes('colher (cha)')) {
      defaultUnit = 'colher de chá';
      defaultAmount = '1';
      const match = food.description.toLowerCase().match(/(\\d+)\\s*g/);
      weightForUnit = match ? match[1] : '5';
    } else if (name.includes('xicara') || name.includes('xícara')) {
      defaultUnit = 'xícara';
      defaultAmount = '1';
      const match = food.description.toLowerCase().match(/(\\d+)\\s*g/);
      weightForUnit = match ? match[1] : '150';
    } else if (name.includes('copo')) {
      defaultUnit = 'copo';
      defaultAmount = '1';
      const match = food.description.toLowerCase().match(/(\\d+)\\s*g/);
      weightForUnit = match ? match[1] : '200';
    } else if (name.includes('porcao') || name.includes('porção')) {
      defaultUnit = 'porção';
      defaultAmount = '1';
      const match = food.description.toLowerCase().match(/(\\d+)\\s*g/);
      weightForUnit = match ? match[1] : '100';
    } else if (name.includes('ml') || name.includes('litro') || name.includes('suco') || name.includes('leite') || name.includes('agua') || name.includes('café') || name.includes('cafe')) {`;

content = content.replace(oldLogic, newLogic);
fs.writeFileSync('src/components/tabs/AddFoodModal.tsx', content);
console.log("Patched logic in AddFoodModal");
