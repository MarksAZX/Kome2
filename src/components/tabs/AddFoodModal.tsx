import { X, MagnifyingGlass, Plus, Lightning, Barcode, Heart, ArrowLeft, Spinner } from "@phosphor-icons/react";
import { useLiveQuery } from "dexie-react-hooks";
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

import { db } from '../../db';
import { BarcodeScanner } from './BarcodeScanner';

interface USDAFood {
  fdcId: number;
  description: string;
  foodNutrients: {
    nutrientId?: number;
    nutrientNumber?: string;
    nutrientName: string;
    value: number;
  }[];
}

const COMMON_FOODS: USDAFood[] = [
  {
    fdcId: -1, description: "Ovo (Unidade média 50g)",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 143 },
      { nutrientId: 1003, nutrientName: "Protein", value: 12.6 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 0.7 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 9.5 }
    ]
  },
  {
    fdcId: -2, description: "Arroz Branco Cozido",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 130 },
      { nutrientId: 1003, nutrientName: "Protein", value: 2.7 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 28 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 0.3 }
    ]
  },
  {
    fdcId: -3, description: "Feijão Carioca Cozido",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 76 },
      { nutrientId: 1003, nutrientName: "Protein", value: 4.8 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 13.6 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 0.5 }
    ]
  },
  {
    fdcId: -4, description: "Peito de Frango Grelhado",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 165 },
      { nutrientId: 1003, nutrientName: "Protein", value: 31 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 0 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 3.6 }
    ]
  },
  {
    fdcId: -5, description: "Banana Prata",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 89 },
      { nutrientId: 1003, nutrientName: "Protein", value: 1.1 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 22.8 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 0.3 }
    ]
  },
  {
    fdcId: -6, description: "Whey Protein Concentrado",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 400 },
      { nutrientId: 1003, nutrientName: "Protein", value: 80 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 5 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 6 }
    ]
  },
  {
    fdcId: -7, description: "Leite Integral",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 61 },
      { nutrientId: 1003, nutrientName: "Protein", value: 3.2 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 4.8 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 3.3 }
    ]
  },
  {
    fdcId: -8, description: "Pão Francês",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 300 },
      { nutrientId: 1003, nutrientName: "Protein", value: 8 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 58.6 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 3.1 }
    ]
  },
  {
    fdcId: -9, description: "Tapioca (Goma)",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 336 },
      { nutrientId: 1003, nutrientName: "Protein", value: 0 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 82 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 0 }
    ]
  },
  {
    fdcId: -10, description: "Aveia em Flocos",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 394 },
      { nutrientId: 1003, nutrientName: "Protein", value: 13.9 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 66.6 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 8.5 }
    ]
  },
  {
    fdcId: -11, description: "Carne Moída (Patinho cozido)",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 219 },
      { nutrientId: 1003, nutrientName: "Protein", value: 35.9 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 0 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 7.3 }
    ]
  },
  {
    fdcId: -12, description: "Macarrão Cozido",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 131 },
      { nutrientId: 1003, nutrientName: "Protein", value: 5.1 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 25.8 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 0.5 }
    ]
  },
  {
    fdcId: -13, description: "Queijo Mussarela",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 300 },
      { nutrientId: 1003, nutrientName: "Protein", value: 22.6 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 2.2 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 22.4 }
    ]
  }
];

const getNutrientValue = (food: USDAFood, id: number, keyword: string) => {
  const byId = food.foodNutrients.find(n => n.nutrientId === id || n.nutrientNumber === id.toString());
  if (byId) return byId.value;
  const byName = food.foodNutrients.find(n => 
    n.nutrientName.toLowerCase().includes(keyword.toLowerCase()) && 
    !n.nutrientName.toLowerCase().includes('atwater')
  );
  return byName ? byName.value : 0;
};

export function AddFoodModal({ 
  profileId, 
  mealName,
  onClose,
  onAdded 
}: { 
  profileId: number, 
  mealName: string,
  onClose: () => void,
  onAdded: () => void
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<USDAFood[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedFood, setSelectedFood] = useState<USDAFood | null>(null);
  const [showScanner, setShowScanner] = useState(false);
  
  const [amount, setAmount] = useState('100'); // Default 100g

    const recentFoods = useLiveQuery(() => db.foodCache.orderBy('lastUsed').reverse().limit(10).toArray()) || [];
  const favFoods = useLiveQuery(() => db.foodCache.where('isFavorite').equals(1).toArray()) || [];

  const handleScan = async (barcode: string) => {
    setShowScanner(false);
    setLoading(true);
    setQuery(barcode); // Set query for UI
    try {
      // First try OpenFoodFacts for barcodes
      const res = await fetch(`https://world.openfoodfacts.org/api/v0/product/${barcode}.json`);
      if (res.ok) {
        const data = await res.json();
        if (data.status === 1 && data.product) {
          const product = data.product;
          const nutriments = product.nutriments || {};
          
          const mappedFood: USDAFood = {
            fdcId: parseInt(barcode.slice(0, 8)) || Date.now(),
            description: product.product_name_pt || product.product_name || `Produto ${barcode}`,
            foodNutrients: [
              { nutrientId: 1008, nutrientName: "Energy", value: nutriments['energy-kcal_100g'] || 0 },
              { nutrientId: 1003, nutrientName: "Protein", value: nutriments['proteins_100g'] || 0 },
              { nutrientId: 1005, nutrientName: "Carbohydrate", value: nutriments['carbohydrates_100g'] || 0 },
              { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: nutriments['fat_100g'] || 0 }
            ]
          };
          setSelectedFood(mappedFood);
          setLoading(false);
          return;
        }
      }
    } catch (err) {
      console.error("OpenFoodFacts lookup failed", err);
    }
    
    // If OFF fails, USDA fallback will happen via the query effect if needed, but since we set query, the effect will run!
    setLoading(false);
  };

  // Debounced search
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    
    const timeoutId = setTimeout(async () => {
      setLoading(true);
      try {
        let combinedResults: USDAFood[] = [];
        
        // 1. Local Cache
        const localCache = await db.foodCache.where('searchTerms').startsWithIgnoreCase(query).limit(5).toArray();
        const mappedCache = localCache.map(c => ({
          fdcId: Number(c.fdcId) || Date.now(),
          description: c.description,
          foodNutrients: c.foodNutrients
        }));
        
        combinedResults = [...mappedCache];

                // 2. Open Food Facts
        try {
          const offRes = await fetch(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&cc=br&page_size=10`);
          if (offRes.ok) {
            const offData = await offRes.json();
            if (offData.products) {
              const offFoods = offData.products.filter((p: any) => p.nutriments && p.product_name).map((p: any) => ({
                fdcId: parseInt(p.code) || Date.now() + Math.random(),
                description: p.product_name_pt || p.product_name,
                foodNutrients: [
                  { nutrientId: 1008, nutrientName: 'Energy', value: p.nutriments['energy-kcal_100g'] || 0 },
                  { nutrientId: 1003, nutrientName: 'Protein', value: p.nutriments['proteins_100g'] || 0 },
                  { nutrientId: 1005, nutrientName: 'Carbohydrate', value: p.nutriments['carbohydrates_100g'] || 0 },
                  { nutrientId: 1004, nutrientName: 'Total lipid (fat)', value: p.nutriments['fat_100g'] || 0 }
                ]
              }));
              for (const f of offFoods) {
                if (!combinedResults.find(r => r.description.toLowerCase() === f.description.toLowerCase())) {
                   combinedResults.push(f);
                }
              }
            }
          }
        } catch(e) { /* ignore */ }

        // 3. USDA (Fallback)
        if (combinedResults.length < 5) {
           try {
              const apiKey = (import.meta as any).env?.VITE_USDA_API_KEY || 'DEMO_KEY';
              const res = await fetch(`https://api.nal.usda.gov/fdc/v1/foods/search?query=${encodeURIComponent(query)}&pageSize=5&api_key=${apiKey}`);
              if (res.ok) {
                const data = await res.json();
                const apiFoods = data.foods || [];
                for (const f of apiFoods) {
                  if (!combinedResults.find(r => r.description.toLowerCase() === f.description.toLowerCase())) {
                    combinedResults.push(f);
                  }
                }
              }
           } catch(e) { console.error("USDA failed", e); }
        }
        
        // 4. Common Foods (Offline baseline)
        const localFoods = COMMON_FOODS.filter(f => f.description.toLowerCase().includes(query.toLowerCase()));
        for (const f of localFoods) {
          if (!combinedResults.find(r => r.description.toLowerCase() === f.description.toLowerCase())) {
            combinedResults.push(f);
          }
        }

        setResults(combinedResults);
      } catch (err) {
        console.error("Error fetching USDA foods", err);
      } finally {
        setLoading(false);
      }
    }, 500);
    
    return () => clearTimeout(timeoutId);
  }, [query]);

  const handleAdd = async () => {
    if (!selectedFood) return;
    
    const calsPer100 = getNutrientValue(selectedFood, 1008, 'energy');
    const proteinPer100 = getNutrientValue(selectedFood, 1003, 'protein');
    const carbsPer100 = getNutrientValue(selectedFood, 1005, 'carbohydrate');
    const fatPer100 = getNutrientValue(selectedFood, 1004, 'lipid');

    const ratio = Number(amount) / 100;

    await db.foods.add({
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

    onAdded();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center sm:justify-center">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <motion.div
        initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="relative w-full sm:max-w-md mx-auto bg-m3-surface rounded-t-[32px] sm:rounded-2xl p-4 shadow-2xl space-y-4 max-h-[85vh] flex flex-col"
      >
        <div className="flex justify-between items-center shrink-0">
          <div>
            <h3 className="text-xl font-bold text-m3-on-background">Adicionar a {mealName}</h3>
          </div>
          <button onClick={onClose} className="p-1.5 bg-m3-surface-container rounded-full text-m3-on-surface-variant">
            <X size={20} weight="bold" />
          </button>
        </div>

        {!selectedFood ? (
          <>
            <div className="relative shrink-0 mt-2">
              <MagnifyingGlass size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-m3-on-surface-variant" />
              <input 
                type="text" 
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Pesquisar alimento ou código de barras..."
                className="w-full bg-m3-surface-container-highest text-m3-on-background rounded-xl pl-12 pr-12 py-4 outline-none focus:ring-2 focus:ring-m3-primary transition-all"
                autoFocus
              />
              <button 
                onClick={() => setShowScanner(true)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-m3-on-surface-variant hover:text-m3-primary transition-colors"
                title="Escanear Código de Barras"
              >
                <Barcode size={24} weight="bold" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto min-h-[300px] space-y-2 no-scrollbar">
              
              {loading && (
                <div className="flex justify-center p-8 text-m3-primary">
                  <Spinner size={32} className="animate-spin" />
                </div>
              )}

              {!loading && query && results.map(food => (
                <div key={food.fdcId} className="relative group">
                  <button 
                    onClick={() => setSelectedFood(food)}
                    className="w-full text-left p-4 pr-12 rounded-2xl hover:bg-m3-surface-container-low transition-colors border border-transparent hover:border-m3-outline/10 flex flex-col gap-1"
                  >
                    <span className="font-bold text-m3-on-background truncate">{food.description}</span>
                    <span className="text-xs font-medium text-m3-on-surface-variant">
                      {getNutrientValue(food, 1008, 'energy')} kcal / 100g
                    </span>
                  </button>
                  <button
                    onClick={async (e) => { 
                      e.stopPropagation(); 
                      const exists = await db.foodCache.get(food.fdcId);
                      if (exists) {
                        await db.foodCache.update(food.fdcId, { isFavorite: exists.isFavorite ? 0 : 1 });
                      } else {
                        await db.foodCache.put({
                          fdcId: food.fdcId,
                          description: food.description,
                          foodNutrients: food.foodNutrients,
                          searchTerms: food.description.toLowerCase(),
                          lastUsed: Date.now(),
                          isFavorite: 1
                        });
                      }
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-m3-on-surface-variant hover:text-m3-error transition-colors"
                  >
                    <Heart size={20} />
                  </button>
                </div>
              ))}

              {!query && !loading && (
                <div className="mb-4">
                  {favFoods.length > 0 && (
                    <div className="mb-6">
                      <h4 className="text-sm font-bold text-m3-on-surface-variant flex items-center gap-2 mb-3 px-2 uppercase tracking-wider">
                        <Heart size={16} weight="fill" className="text-m3-error" /> 
                        Favoritos
                      </h4>
                      <div className="space-y-2">
                        {favFoods.map((food: any) => (
                          <div key={food.fdcId} className="relative group">
                            <button 
                              onClick={() => setSelectedFood(food)}
                              className="w-full text-left p-4 pr-12 rounded-2xl bg-m3-surface-container-low hover:bg-m3-surface-container transition-colors border border-transparent hover:border-m3-outline/10 flex flex-col gap-1"
                            >
                              <span className="font-bold text-m3-on-background truncate">{food.description}</span>
                              <span className="text-xs font-medium text-m3-on-surface-variant">
                                {getNutrientValue(food, 1008, 'energy')} kcal / 100g
                              </span>
                            </button>
                            <button
                              onClick={async (e) => { e.stopPropagation(); await db.foodCache.update(food.fdcId, { isFavorite: 0 }); }}
                              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-m3-error opacity-100 transition-opacity"
                            >
                              <Heart size={20} weight="fill" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <h4 className="text-sm font-bold text-m3-on-surface-variant flex items-center gap-2 mb-3 px-2 uppercase tracking-wider">
                    <Lightning size={16} weight="fill" className="text-m3-tertiary" /> 
                    {recentFoods.length > 0 ? "Recentes" : "Comuns / Rápidos"}
                  </h4>
                  <div className="space-y-2">
                    {(recentFoods.length > 0 ? recentFoods : COMMON_FOODS).map((food: any) => (
                      <div key={food.fdcId} className="relative group">
                        <button 
                          onClick={() => setSelectedFood(food)}
                          className="w-full text-left p-4 pr-12 rounded-2xl bg-m3-surface-container-low hover:bg-m3-surface-container transition-colors border border-transparent hover:border-m3-outline/10 flex flex-col gap-1"
                        >
                          <span className="font-bold text-m3-on-background truncate">{food.description}</span>
                          <span className="text-xs font-medium text-m3-on-surface-variant">
                            {getNutrientValue(food, 1008, 'energy')} kcal / 100g
                          </span>
                        </button>
                        <button
                          onClick={async (e) => { 
                            e.stopPropagation(); 
                            // Add to cache as favorite
                            const exists = await db.foodCache.get(food.fdcId);
                            if (exists) {
                              await db.foodCache.update(food.fdcId, { isFavorite: 1 });
                            } else {
                              await db.foodCache.put({
                                fdcId: food.fdcId,
                                description: food.description,
                                foodNutrients: food.foodNutrients,
                                searchTerms: food.description.toLowerCase(),
                                lastUsed: Date.now(),
                                isFavorite: 1
                              });
                            }
                          }}
                          className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-m3-on-surface-variant hover:text-m3-error transition-colors"
                        >
                          <Heart size={20} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col min-h-[300px]">
            <div className="flex items-center gap-3 mb-6 shrink-0">
              <button onClick={() => setSelectedFood(null)} className="p-2 -ml-2 rounded-full hover:bg-m3-surface-container text-m3-on-surface-variant">
                <ArrowLeft size={20} weight="bold" />
              </button>
              <div>
                <h4 className="font-bold text-m3-on-background text-lg leading-tight">{selectedFood.description}</h4>
                <p className="text-sm text-m3-on-surface-variant">{getNutrientValue(selectedFood, 1008, 'energy')} kcal / 100g</p>
              </div>
            </div>

            <div className="bg-m3-surface-container-low p-5 rounded-2xl mb-6 border border-m3-outline/10 shrink-0">
              <div className="flex justify-between items-end">
                <div>
                  <label className="text-sm font-bold text-m3-on-surface-variant mb-2 block">Quantidade</label>
                  <div className="flex items-baseline gap-2">
                    <input 
                      type="number"
                      value={amount}
                      onChange={e => setAmount(e.target.value)}
                      className="w-24 bg-transparent text-4xl font-bold text-m3-on-background outline-none p-0 border-none focus:ring-0"
                      autoFocus
                    />
                    <span className="text-xl font-bold text-m3-on-surface-variant">g</span>
                  </div>
                </div>
              </div>
            </div>

            <button 
              onClick={handleAdd}
              disabled={!amount}
              className="w-full py-3.5 bg-m3-primary text-m3-on-primary rounded-full font-bold text-base mt-auto disabled:opacity-50 active:scale-[0.98] transition-transform shadow-md"
            >
              Confirmar
            </button>
          </div>
        )}
      </motion.div>
      <AnimatePresence>
        {showScanner && (
          <BarcodeScanner onScan={handleScan} onClose={() => setShowScanner(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}
