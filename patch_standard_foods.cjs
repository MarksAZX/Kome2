const fs = require('fs');
let content = fs.readFileSync('src/components/tabs/AddFoodModal.tsx', 'utf8');

const standardFoodsStr = `
const STANDARD_FOODS: USDAFood[] = [
  { fdcId: -1, description: 'Ovo de galinha cozido', foodNutrients: [{ nutrientName: 'Energy', value: 155, unitName: 'KCAL' }, { nutrientName: 'Protein', value: 12.6, unitName: 'G' }, { nutrientName: 'Carbohydrate, by difference', value: 1.1, unitName: 'G' }, { nutrientName: 'Total lipid (fat)', value: 10.6, unitName: 'G' }] },
  { fdcId: -2, description: 'Ovo de galinha frito', foodNutrients: [{ nutrientName: 'Energy', value: 196, unitName: 'KCAL' }, { nutrientName: 'Protein', value: 13.6, unitName: 'G' }, { nutrientName: 'Carbohydrate, by difference', value: 1.2, unitName: 'G' }, { nutrientName: 'Total lipid (fat)', value: 14.8, unitName: 'G' }] },
  { fdcId: -3, description: 'Arroz branco cozido', foodNutrients: [{ nutrientName: 'Energy', value: 130, unitName: 'KCAL' }, { nutrientName: 'Protein', value: 2.7, unitName: 'G' }, { nutrientName: 'Carbohydrate, by difference', value: 28.2, unitName: 'G' }, { nutrientName: 'Total lipid (fat)', value: 0.3, unitName: 'G' }] },
  { fdcId: -4, description: 'Feijão carioca cozido', foodNutrients: [{ nutrientName: 'Energy', value: 76, unitName: 'KCAL' }, { nutrientName: 'Protein', value: 4.8, unitName: 'G' }, { nutrientName: 'Carbohydrate, by difference', value: 13.6, unitName: 'G' }, { nutrientName: 'Total lipid (fat)', value: 0.5, unitName: 'G' }] },
  { fdcId: -5, description: 'Peito de frango grelhado', foodNutrients: [{ nutrientName: 'Energy', value: 165, unitName: 'KCAL' }, { nutrientName: 'Protein', value: 31.0, unitName: 'G' }, { nutrientName: 'Carbohydrate, by difference', value: 0, unitName: 'G' }, { nutrientName: 'Total lipid (fat)', value: 3.6, unitName: 'G' }] },
  { fdcId: -6, description: 'Carne bovina moída cozida', foodNutrients: [{ nutrientName: 'Energy', value: 212, unitName: 'KCAL' }, { nutrientName: 'Protein', value: 25.8, unitName: 'G' }, { nutrientName: 'Carbohydrate, by difference', value: 0, unitName: 'G' }, { nutrientName: 'Total lipid (fat)', value: 11.4, unitName: 'G' }] },
  { fdcId: -7, description: 'Banana prata', foodNutrients: [{ nutrientName: 'Energy', value: 98, unitName: 'KCAL' }, { nutrientName: 'Protein', value: 1.3, unitName: 'G' }, { nutrientName: 'Carbohydrate, by difference', value: 26.0, unitName: 'G' }, { nutrientName: 'Total lipid (fat)', value: 0.1, unitName: 'G' }] },
  { fdcId: -8, description: 'Maçã Fuji', foodNutrients: [{ nutrientName: 'Energy', value: 52, unitName: 'KCAL' }, { nutrientName: 'Protein', value: 0.3, unitName: 'G' }, { nutrientName: 'Carbohydrate, by difference', value: 13.8, unitName: 'G' }, { nutrientName: 'Total lipid (fat)', value: 0.2, unitName: 'G' }] },
  { fdcId: -9, description: 'Pão francês', foodNutrients: [{ nutrientName: 'Energy', value: 300, unitName: 'KCAL' }, { nutrientName: 'Protein', value: 8.0, unitName: 'G' }, { nutrientName: 'Carbohydrate, by difference', value: 58.6, unitName: 'G' }, { nutrientName: 'Total lipid (fat)', value: 3.1, unitName: 'G' }] },
  { fdcId: -10, description: 'Leite integral', foodNutrients: [{ nutrientName: 'Energy', value: 62, unitName: 'KCAL' }, { nutrientName: 'Protein', value: 3.3, unitName: 'G' }, { nutrientName: 'Carbohydrate, by difference', value: 4.7, unitName: 'G' }, { nutrientName: 'Total lipid (fat)', value: 3.3, unitName: 'G' }] },
  { fdcId: -11, description: 'Queijo mussarela', foodNutrients: [{ nutrientName: 'Energy', value: 330, unitName: 'KCAL' }, { nutrientName: 'Protein', value: 26.0, unitName: 'G' }, { nutrientName: 'Carbohydrate, by difference', value: 2.7, unitName: 'G' }, { nutrientName: 'Total lipid (fat)', value: 24.0, unitName: 'G' }] },
  { fdcId: -12, description: 'Batata inglesa cozida', foodNutrients: [{ nutrientName: 'Energy', value: 87, unitName: 'KCAL' }, { nutrientName: 'Protein', value: 1.9, unitName: 'G' }, { nutrientName: 'Carbohydrate, by difference', value: 20.1, unitName: 'G' }, { nutrientName: 'Total lipid (fat)', value: 0.1, unitName: 'G' }] },
];

`;

const insertionIndex = content.indexOf('export function AddFoodModal');
if (insertionIndex !== -1) {
  content = content.slice(0, insertionIndex) + standardFoodsStr + content.slice(insertionIndex);
}

const renderOld = `              {!isLoading && query && results.map((food, i) => (`;
const renderNew = `              {!isLoading && !query && (
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-m3-on-surface-variant px-1 mb-3">Comidas Comuns</h3>
                  {STANDARD_FOODS.map((food, i) => (
                    <motion.div 
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04, type: 'spring', stiffness: 300, damping: 24 }}
                      key={food.fdcId} 
                      className="relative group"
                    >
                      <button
                        onClick={() => handleSelectFood(food)}
                        className="w-full bg-m3-surface-container-low text-left p-4 rounded-2xl flex items-center justify-between border border-m3-outline/5 hover:bg-m3-surface-container-high hover:border-m3-primary/20 transition-all focus:outline-none focus:ring-2 focus:ring-m3-primary/50"
                      >
                        <div>
                          <span className="font-bold text-base text-m3-on-background block line-clamp-1">{food.description}</span>
                          <span className="text-xs font-medium text-m3-on-surface-variant flex items-center gap-1 mt-1">
                            <span className="inline-block w-2 h-2 rounded-full bg-m3-primary/60"></span> 
                            {food.foodNutrients.find((n) => n.nutrientName === 'Energy')?.value || 0} kcal / 100g
                          </span>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-m3-surface-container flex items-center justify-center text-m3-on-surface-variant group-hover:bg-m3-primary group-hover:text-m3-on-primary transition-colors">
                          <Plus size={16} weight="bold" />
                        </div>
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
              {!isLoading && query && results.map((food, i) => (`;

content = content.replace(renderOld, renderNew);
fs.writeFileSync('src/components/tabs/AddFoodModal.tsx', content);
console.log("Patched AddFoodModal with standard foods");
