import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, MagnifyingGlass, Spinner, Lightning, Plus, Barcode } from '@phosphor-icons/react';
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
        const apiKey = (import.meta as any).env?.VITE_USDA_API_KEY || 'DEMO_KEY';
        const res = await fetch(`https://api.nal.usda.gov/fdc/v1/foods/search?query=${encodeURIComponent(query)}&pageSize=10&api_key=${apiKey}`);
        
        let apiFoods: USDAFood[] = [];
        if (res.ok) {
          const data = await res.json();
          apiFoods = data.foods || [];
        }
        
        const localFoods = COMMON_FOODS.filter(f => f.description.toLowerCase().includes(query.toLowerCase()));
        setResults([...localFoods, ...apiFoods]);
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

    onAdded();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center sm:justify-center">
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
              {!query && !loading && (
                <div className="mb-4">
                  <h4 className="text-sm font-bold text-m3-on-surface-variant flex items-center gap-2 mb-3 px-2 uppercase tracking-wider">
                    <Lightning size={16} weight="fill" className="text-m3-tertiary" /> 
                    Comuns / Rápidos
                  </h4>
                  <div className="space-y-2">
                    {COMMON_FOODS.map(food => (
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
              )}

              {loading && (
                <div className="flex justify-center p-8 text-m3-primary">
                  <Spinner size={32} className="animate-spin" />
                </div>
              )}

              {!loading && query && results.map(food => (
                <button 
                  key={food.fdcId}
                  onClick={() => setSelectedFood(food)}
                  className="w-full text-left p-4 rounded-2xl hover:bg-m3-surface-container-low transition-colors border border-transparent hover:border-m3-outline/10 flex flex-col gap-1"
                >
                  <span className="font-bold text-m3-on-background truncate">{food.description}</span>
                  <span className="text-xs text-m3-on-surface-variant">
                    {getNutrientValue(food, 1008, 'energy')} kcal / 100g
                  </span>
                </button>
              ))}
              {!loading && query && results.length === 0 && (
                <div className="text-center p-8 text-m3-on-surface-variant">Nenhum resultado encontrado.</div>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-col flex-1 mt-4">
            <button onClick={() => setSelectedFood(null)} className="self-start text-m3-primary text-sm font-bold mb-4 flex items-center gap-1 hover:underline">
              Voltar à pesquisa
            </button>
            <h4 className="text-2xl font-bold text-m3-on-background mb-6">{selectedFood.description}</h4>
            
            <div className="space-y-6 flex-1">
              <div>
                <label className="text-sm font-medium text-m3-on-surface-variant ml-1 mb-2 block">Quantidade (g ou ml)</label>
                <div className="relative">
                  <input 
                    type="number" 
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    className="w-full bg-m3-surface-container-highest text-xl font-bold text-m3-on-background rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-m3-primary text-center"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    <button onClick={() => setAmount((Number(amount) + 50).toString())} className="p-1.5 bg-m3-surface-container rounded-full text-m3-on-surface-variant hover:text-m3-primary transition-colors"><Plus size={16} weight="bold" /></button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {[
                  { id: 1008, name: 'energy', label: 'Kcal' },
                  { id: 1003, name: 'protein', label: 'Prot (g)' },
                  { id: 1005, name: 'carbohydrate', label: 'Carb (g)' },
                  { id: 1004, name: 'lipid', label: 'Gord (g)' }
                ].map(nutrient => {
                  const val = getNutrientValue(selectedFood, nutrient.id, nutrient.name);
                  const ratio = Number(amount) / 100;
                  const total = Math.round(val * ratio);

                  return (
                    <div key={nutrient.label} className="bg-m3-surface-container rounded-2xl p-3 flex flex-col items-center justify-center text-center border border-m3-outline/5 shadow-sm">
                      <span className="text-lg font-black text-m3-on-background">{total}</span>
                      <span className="text-[10px] uppercase tracking-wider font-bold text-m3-on-surface-variant">{nutrient.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <button 
              onClick={handleAdd}
              disabled={!amount}
              className="w-full py-3.5 bg-m3-primary text-m3-on-primary rounded-full font-bold text-base mt-4 disabled:opacity-50 active:scale-[0.98] transition-transform shadow-md"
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
