const fs = require('fs');
let content = fs.readFileSync('src/components/tabs/AddFoodModal.tsx', 'utf8');

if (!content.includes('import { z } from "zod";')) {
  content = content.replace(
    "import { useState, useEffect } from 'react';",
    "import { useState, useEffect } from 'react';\nimport { z } from 'zod';"
  );
}

const customStateStart = `  const [customFoodBarcode, setCustomFoodBarcode] = useState('');`;
const newCustomState = `  const [customFoodBarcode, setCustomFoodBarcode] = useState('');
  
  const CustomFoodSchema = z.object({
    name: z.string().min(2, "Nome muito curto"),
    calories: z.number().min(0, "Calorias não podem ser negativas"),
    protein: z.number().min(0).optional(),
    carbs: z.number().min(0).optional(),
    fat: z.number().min(0).optional(),
  });
  const [customErrors, setCustomErrors] = useState<Record<string, string>>({});`;

content = content.replace(customStateStart, newCustomState);

const oldSave = `  const handleSaveCustomFood = async () => {
    if (!customFoodName || !customFoodCalories) return;`;
const newSave = `  const handleSaveCustomFood = async () => {
    const result = CustomFoodSchema.safeParse({
      name: customFoodName,
      calories: Number(customFoodCalories),
      protein: customFoodProtein ? Number(customFoodProtein) : undefined,
      carbs: customFoodCarbs ? Number(customFoodCarbs) : undefined,
      fat: customFoodFat ? Number(customFoodFat) : undefined,
    });
    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.issues.forEach(iss => errors[iss.path[0]] = iss.message);
      setCustomErrors(errors);
      return;
    }
    setCustomErrors({});
    
    if (!customFoodName || !customFoodCalories) return;`;

content = content.replace(oldSave, newSave);

const oldNameInput = `<input type="text" value={customFoodName} onChange={e => setCustomFoodName(e.target.value)} placeholder="Ex: Tapioca com queijo" className="w-full bg-m3-surface-container px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />`;
const newNameInput = `<input type="text" value={customFoodName} onChange={e => setCustomFoodName(e.target.value)} placeholder="Ex: Tapioca com queijo" className="w-full bg-m3-surface-container px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />
{customErrors.name && <span className="text-red-500 text-xs font-bold mt-1 block">{customErrors.name}</span>}`;
content = content.replace(oldNameInput, newNameInput);

const oldCalInput = `<input type="number" value={customFoodCalories} onChange={e => setCustomFoodCalories(e.target.value)} placeholder="0" className="w-full bg-m3-surface-container px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />`;
const newCalInput = `<input type="number" value={customFoodCalories} onChange={e => setCustomFoodCalories(e.target.value)} placeholder="0" className="w-full bg-m3-surface-container px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />
{customErrors.calories && <span className="text-red-500 text-xs font-bold mt-1 block">{customErrors.calories}</span>}`;
content = content.replace(oldCalInput, newCalInput);

fs.writeFileSync('src/components/tabs/AddFoodModal.tsx', content);
