const fs = require('fs');
let code = fs.readFileSync('src/components/tabs/AddFoodModal.tsx', 'utf8');

const hookStr = `  const [amount, setAmount] = useState('100'); // Default 100g

  const recentFoods = useLiveQuery(() => db.foodCache.orderBy('lastUsed').reverse().limit(10).toArray()) || [];`;

code = code.replace("  const [amount, setAmount] = useState('100'); // Default 100g", hookStr);

const listStr = `              {!query && !loading && (
                <div className="mb-4">
                  <h4 className="text-sm font-bold text-m3-on-surface-variant flex items-center gap-2 mb-3 px-2 uppercase tracking-wider">
                    <Lightning size={16} weight="fill" className="text-m3-tertiary" /> 
                    {recentFoods.length > 0 ? "Recentes" : "Comuns / Rápidos"}
                  </h4>
                  <div className="space-y-2">
                    {(recentFoods.length > 0 ? recentFoods : COMMON_FOODS).map((food: any) => (
                      <button 
                        key={food.fdcId}
                        onClick={() => setSelectedFood(food)}
                        className="w-full text-left p-4 rounded-2xl bg-m3-surface-container-low hover:bg-m3-surface-container transition-colors border border-transparent hover:border-m3-outline/10 flex flex-col gap-1"
                      >
                        <span className="font-bold text-m3-on-background truncate">{food.description}</span>
                        <span className="text-xs font-medium text-m3-on-surface-variant">
                          {getNutrientValue(food, 1008, 'energy')} kcal / 100g
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}`;

code = code.replace(/\{!query && !loading && \([\s\S]*?\}\)/, listStr);

fs.writeFileSync('src/components/tabs/AddFoodModal.tsx', code);
