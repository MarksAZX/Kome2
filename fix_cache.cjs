const fs = require('fs');
let code = fs.readFileSync('src/components/tabs/AddFoodModal.tsx', 'utf8');

const saveLogic = `    await db.foods.add({
      profileId,
      name: selectedFood.description,
      calories: Math.round(calsPer100 * ratio),
      protein: Math.round(proteinPer100 * ratio),
      carbs: Math.round(carbsPer100 * ratio),
      fat: Math.round(fatPer100 * ratio),
      amount: Number(amount),
      unit: 'g',
      mealName,
      timestamp: Date.now(),
      dateStr: new Date().toISOString().split('T')[0]
    });

    try {
       await db.foodCache.put({
         fdcId: selectedFood.fdcId,
         description: selectedFood.description,
         foodNutrients: selectedFood.foodNutrients,
         searchTerms: selectedFood.description.toLowerCase(),
         lastUsed: Date.now()
       });
    } catch(e) { console.error(e) }
`;

code = code.replace(/await db\.foods\.add\(\{[\s\S]*?\}\);/, saveLogic);
fs.writeFileSync('src/components/tabs/AddFoodModal.tsx', code);
