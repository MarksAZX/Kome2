import { getTodayStr } from "../../lib/date";
import { X, MagnifyingGlass, Plus, Lightning, Barcode, Heart, ArrowLeft, Spinner, CaretDown } from "@phosphor-icons/react";
import { useLiveQuery } from "../../hooks/useLiveQuery";
import { useState, useEffect } from 'react';
import { z } from 'zod';
import { createPortal } from 'react-dom';
import { useDebounceValue } from 'usehooks-ts';
import { useAppStore } from '../../store';
import { motion, AnimatePresence } from 'motion/react';

import { db } from '../../db';
import { BarcodeScanner } from './BarcodeScanner';

import { USDAFood, COMMON_FOODS } from "../../lib/foods";


const STANDARD_FOODS: USDAFood[] = [
  { fdcId: -1, description: 'Ovo de galinha cozido', foodNutrients: [{ nutrientName: 'Energy', value: 155 }, { nutrientName: 'Protein', value: 12.6 }, { nutrientName: 'Carbohydrate, by difference', value: 1.1 }, { nutrientName: 'Total lipid (fat)', value: 10.6 }] },
  { fdcId: -2, description: 'Ovo de galinha frito', foodNutrients: [{ nutrientName: 'Energy', value: 196 }, { nutrientName: 'Protein', value: 13.6 }, { nutrientName: 'Carbohydrate, by difference', value: 1.2 }, { nutrientName: 'Total lipid (fat)', value: 14.8 }] },
  { fdcId: -3, description: 'Arroz branco cozido', foodNutrients: [{ nutrientName: 'Energy', value: 130 }, { nutrientName: 'Protein', value: 2.7 }, { nutrientName: 'Carbohydrate, by difference', value: 28.2 }, { nutrientName: 'Total lipid (fat)', value: 0.3 }] },
  { fdcId: -4, description: 'Feijão carioca cozido', foodNutrients: [{ nutrientName: 'Energy', value: 76 }, { nutrientName: 'Protein', value: 4.8 }, { nutrientName: 'Carbohydrate, by difference', value: 13.6 }, { nutrientName: 'Total lipid (fat)', value: 0.5 }] },
  { fdcId: -5, description: 'Peito de frango grelhado', foodNutrients: [{ nutrientName: 'Energy', value: 165 }, { nutrientName: 'Protein', value: 31.0 }, { nutrientName: 'Carbohydrate, by difference', value: 0 }, { nutrientName: 'Total lipid (fat)', value: 3.6 }] },
  { fdcId: -6, description: 'Carne bovina moída cozida', foodNutrients: [{ nutrientName: 'Energy', value: 212 }, { nutrientName: 'Protein', value: 25.8 }, { nutrientName: 'Carbohydrate, by difference', value: 0 }, { nutrientName: 'Total lipid (fat)', value: 11.4 }] },
  { fdcId: -7, description: 'Banana prata', foodNutrients: [{ nutrientName: 'Energy', value: 98 }, { nutrientName: 'Protein', value: 1.3 }, { nutrientName: 'Carbohydrate, by difference', value: 26.0 }, { nutrientName: 'Total lipid (fat)', value: 0.1 }] },
  { fdcId: -8, description: 'Maçã Fuji', foodNutrients: [{ nutrientName: 'Energy', value: 52 }, { nutrientName: 'Protein', value: 0.3 }, { nutrientName: 'Carbohydrate, by difference', value: 13.8 }, { nutrientName: 'Total lipid (fat)', value: 0.2 }] },
  { fdcId: -9, description: 'Pão francês', foodNutrients: [{ nutrientName: 'Energy', value: 300 }, { nutrientName: 'Protein', value: 8.0 }, { nutrientName: 'Carbohydrate, by difference', value: 58.6 }, { nutrientName: 'Total lipid (fat)', value: 3.1 }] },
  { fdcId: -10, description: 'Leite integral', foodNutrients: [{ nutrientName: 'Energy', value: 62 }, { nutrientName: 'Protein', value: 3.3 }, { nutrientName: 'Carbohydrate, by difference', value: 4.7 }, { nutrientName: 'Total lipid (fat)', value: 3.3 }] },
  { fdcId: -11, description: 'Queijo mussarela', foodNutrients: [{ nutrientName: 'Energy', value: 330 }, { nutrientName: 'Protein', value: 26.0 }, { nutrientName: 'Carbohydrate, by difference', value: 2.7 }, { nutrientName: 'Total lipid (fat)', value: 24.0 }] },
  { fdcId: -12, description: 'Batata inglesa cozida', foodNutrients: [{ nutrientName: 'Energy', value: 87 }, { nutrientName: 'Protein', value: 1.9 }, { nutrientName: 'Carbohydrate, by difference', value: 20.1 }, { nutrientName: 'Total lipid (fat)', value: 0.1 }] },
];

export function AddFoodModal({
  onClose,
  mealName,
  profileId,
  editFood,
  onAdded,
}: {
  onClose: () => void;
  mealName: string;
  profileId: string | number;
  editFood?: any;
  onAdded?: () => void;
}) {
  const normalizeStr = (str: string) => str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const getNutrientValue = (food: USDAFood, id: number, term: string) => food.foodNutrients.find(n => n.nutrientId === id || n.nutrientName.toLowerCase().includes(term.toLowerCase()))?.value || 0;

  const [query, setQuery] = useState("");
  
  const { setIsLoadingAPI } = useAppStore();
  const [results, setResults] = useState<USDAFood[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const [showScanner, setShowScanner] = useState(false);

  // Custom food states
  const [isCustomFoodFormOpen, setIsCustomFoodFormOpen] = useState(false);
  const [customFoodName, setCustomFoodName] = useState('');
  const [customFoodCalories, setCustomFoodCalories] = useState('');
  const [customFoodProtein, setCustomFoodProtein] = useState('');
  const [customFoodCarbs, setCustomFoodCarbs] = useState('');
  const [customFoodFat, setCustomFoodFat] = useState('');
  const [customFoodBarcode, setCustomFoodBarcode] = useState('');
  
  const [selectedFood, setSelectedFood] = useState<USDAFood | null>(editFood ? {
    fdcId: editFood.id,
    description: editFood.name,
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: (editFood.calories / editFood.amount) * 100 },
      { nutrientId: 1003, nutrientName: "Protein", value: (editFood.protein / editFood.amount) * 100 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: (editFood.carbs / editFood.amount) * 100 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: (editFood.fat / editFood.amount) * 100 },
    ]
  } : null);
  
  const [amount, setAmount] = useState(editFood?.amount?.toString() || '100');
  
    const UNITS = [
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
  ];
  
  const [unit, setUnit] = useState(editFood?.unit || (selectedFood?.description.toLowerCase().includes('ovo') ? 'unidade' : 'g'));
  const [unitWeightMap, setUnitWeightMap] = useState<Record<string, string>>({});
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const handleSelectFood = (food: USDAFood) => {
    setSelectedFood(food);
    const name = normalizeStr(food.description);
    let defaultUnit = 'g';
    let defaultAmount = '100';
    let weightForUnit = '';
    
    if (name.includes('ovo') || name.includes('unidade') || name.includes('und')) {
      defaultUnit = 'unidade';
      defaultAmount = '1';
      const match = food.description.toLowerCase().match(/(\d+)\s*g/);
      weightForUnit = match ? match[1] : (name.includes('ovo') ? '50' : '100');
    } else if (name.includes('fatia')) {
      defaultUnit = 'fatia';
      defaultAmount = '1';
      const match = food.description.toLowerCase().match(/(\d+)\s*g/);
      weightForUnit = match ? match[1] : '30';
    } else if (name.includes('colher de sopa') || name.includes('colher (sopa)')) {
      defaultUnit = 'colher de sopa';
      defaultAmount = '1';
      const match = food.description.toLowerCase().match(/(\d+)\s*g/);
      weightForUnit = match ? match[1] : '15';
    } else if (name.includes('colher de cha') || name.includes('colher (cha)')) {
      defaultUnit = 'colher de chá';
      defaultAmount = '1';
      const match = food.description.toLowerCase().match(/(\d+)\s*g/);
      weightForUnit = match ? match[1] : '5';
    } else if (name.includes('xicara') || name.includes('xícara')) {
      defaultUnit = 'xícara';
      defaultAmount = '1';
      const match = food.description.toLowerCase().match(/(\d+)\s*g/);
      weightForUnit = match ? match[1] : '150';
    } else if (name.includes('copo')) {
      defaultUnit = 'copo';
      defaultAmount = '1';
      const match = food.description.toLowerCase().match(/(\d+)\s*g/);
      weightForUnit = match ? match[1] : '200';
    } else if (name.includes('porcao') || name.includes('porção')) {
      defaultUnit = 'porção';
      defaultAmount = '1';
      const match = food.description.toLowerCase().match(/(\d+)\s*g/);
      weightForUnit = match ? match[1] : '100';
    } else if (name.includes('ml') || name.includes('litro') || name.includes('suco') || name.includes('leite') || name.includes('agua') || name.includes('café') || name.includes('cafe')) {
      defaultUnit = 'ml';
      defaultAmount = name.includes('litro') ? '1000' : '200';
    }
    
    setUnit(defaultUnit);
    setAmount(defaultAmount);
    if (defaultUnit !== 'g' && defaultUnit !== 'ml') {
      setUnitWeightMap(prev => ({...prev, [defaultUnit]: weightForUnit || '100'}));
    }
  };

  
  const getWeightInGrams = () => {
    if (unit === 'g' || unit === 'ml') return Number(amount);
    const weightPerUnit = Number(unitWeightMap[unit]) || (unit === 'unidade' ? 100 : unit === 'fatia' ? 30 : unit === 'colher de sopa' ? 15 : unit === 'xícara' ? 240 : 100);
    return Number(amount) * weightPerUnit;
  };
 // Default 100g

    const recentFoods = useLiveQuery(() => db.foodCache.orderBy('lastUsed').reverse().limit(10).toArray()) || [];
  const favFoods = useLiveQuery(() => db.foodCache.where('isFavorite').equals(1).toArray()) || [];

  const handleScan = async (barcode: string) => {
    setShowScanner(false);
    setIsLoading(true); setIsLoadingAPI(true);
    setQuery(barcode); // Set query for UI
    try {
      // Check local cache first
      const cached = await db.foodCache.get(barcode);
      if (cached) {
        setSelectedFood({
          fdcId: cached.fdcId,
          description: cached.description,
          foodNutrients: cached.foodNutrients
        });
        setIsLoading(false); setIsLoadingAPI(false);
        return;
      }

      // First try OpenFoodFacts for barcodes
      const res = await fetch(`https://world.openfoodfacts.org/api/v0/product/${barcode}.json`);
      if (res.ok) {
        const data = await res.json();
        if (data.status === 1 && data.product) {
          const product = data.product;
          const nutriments = product.nutriments || {};
          
          const kcal = parseFloat(nutriments['energy-kcal_100g'] || nutriments['energy-kcal'] || '') || 
                       (nutriments['energy_100g'] ? Math.round(parseFloat(nutriments['energy_100g']) / 4.184) : 0);
          const proteins = parseFloat(nutriments['proteins_100g'] || nutriments['proteins'] || '0') || 0;
          const carbohydrates = parseFloat(nutriments['carbohydrates_100g'] || nutriments['carbohydrates'] || '0') || 0;
          const fat = parseFloat(nutriments['fat_100g'] || nutriments['fat'] || '0') || 0;

          const mappedFood: USDAFood = {
            fdcId: barcode,
            description: product.product_name_pt || product.product_name || `Produto ${barcode}`,
            foodNutrients: [
              { nutrientId: 1008, nutrientName: "Energy", value: kcal },
              { nutrientId: 1003, nutrientName: "Protein", value: proteins },
              { nutrientId: 1005, nutrientName: "Carbohydrate", value: carbohydrates },
              { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: fat }
            ]
          };
          setSelectedFood(mappedFood);
          setIsLoading(false); setIsLoadingAPI(false);
          return;
        }
      }
    } catch (err) {
      console.error("OpenFoodFacts lookup failed", err);
    }
    
    // If OFF fails to find the product, open the custom food form to let them register it manually!
    setIsLoading(false); setIsLoadingAPI(false);
    setCustomFoodBarcode(barcode);
    setCustomFoodName('');
    setIsCustomFoodFormOpen(true);
  };

  // Debounced search
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    
    const timeoutId = setTimeout(async () => {
      setIsLoading(true); setIsLoadingAPI(true);
      try {
        let combinedResults: USDAFood[] = [];
        const isBarcode = /^\d{8,14}$/.test(query.trim());

        if (isBarcode) {
          // Check local cache for this barcode first
          const cachedByBarcode = await db.foodCache.get(query.trim());
          if (cachedByBarcode) {
            combinedResults.push({
              fdcId: cachedByBarcode.fdcId,
              description: cachedByBarcode.description,
              foodNutrients: cachedByBarcode.foodNutrients
            });
          } else {
            // Fetch from Open Food Facts
            try {
              const offRes = await fetch(`https://br.openfoodfacts.org/api/v0/product/${query.trim()}.json`);
              if (offRes.ok) {
                const offData = await offRes.json();
                if (offData && offData.status === 1 && offData.product) {
                  const product = offData.product;
                  const nutriments = product.nutriments || {};
                  const kcal = parseFloat(nutriments['energy-kcal_100g'] || nutriments['energy-kcal'] || '') || 
                               (nutriments['energy_100g'] ? Math.round(parseFloat(nutriments['energy_100g']) / 4.184) : 0);
                  const proteins = parseFloat(nutriments['proteins_100g'] || nutriments['proteins'] || '0') || 0;
                  const carbohydrates = parseFloat(nutriments['carbohydrates_100g'] || nutriments['carbohydrates'] || '0') || 0;
                  const fat = parseFloat(nutriments['fat_100g'] || nutriments['fat'] || '0') || 0;

                  const barcodeFood: USDAFood = {
                    fdcId: query.trim(),
                    description: product.product_name_pt || product.product_name || `Produto ${query.trim()}`,
                    foodNutrients: [
                      { nutrientId: 1008, nutrientName: 'Energy', value: kcal },
                      { nutrientId: 1003, nutrientName: 'Protein', value: proteins },
                      { nutrientId: 1005, nutrientName: 'Carbohydrate', value: carbohydrates },
                      { nutrientId: 1004, nutrientName: 'Total lipid (fat)', value: fat }
                    ]
                  };
                  combinedResults.push(barcodeFood);
                }
              }
            } catch (e) { /* ignore */ }
          }
        } else {
          // 1. Local Cache
          const allCached = await db.foodCache.toArray();
          const localCache = allCached.filter(c => normalizeStr(c.description).includes(normalizeStr(query))).slice(0, 5);
          const mappedCache = localCache.map(c => ({
            fdcId: c.fdcId,
            description: c.description,
            foodNutrients: c.foodNutrients
          }));
          
          combinedResults = [...mappedCache];

                    // 2 & 3. Concurrent Search: Open Food Facts + USDA
          try {
            const apiKey = (import.meta as any).env?.VITE_USDA_API_KEY || 'DEMO_KEY';
            
            const [offRes, usdaRes] = await Promise.allSettled([
              fetch(`https://br.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=30`),
              fetch(`https://api.nal.usda.gov/fdc/v1/foods/search?query=${encodeURIComponent(query)}&pageSize=15&api_key=${apiKey}`)
            ]);

            // Process Open Food Facts
            if (offRes.status === 'fulfilled' && offRes.value.ok) {
              const offData = await offRes.value.json();
              if (offData.products) {
                const offFoods = offData.products.filter((p: any) => p.nutriments && p.product_name).map((p: any) => {
                  const nutriments = p.nutriments || {};
                  const kcal = parseFloat(nutriments['energy-kcal_100g'] || nutriments['energy-kcal'] || '') || 
                               (nutriments['energy_100g'] ? Math.round(parseFloat(nutriments['energy_100g']) / 4.184) : 0);
                  const proteins = parseFloat(nutriments['proteins_100g'] || nutriments['proteins'] || '0') || 0;
                  const carbohydrates = parseFloat(nutriments['carbohydrates_100g'] || nutriments['carbohydrates'] || '0') || 0;
                  const fat = parseFloat(nutriments['fat_100g'] || nutriments['fat'] || '0') || 0;

                  return {
                    fdcId: p.code || Date.now() + Math.random(),
                    description: p.product_name_pt || p.product_name,
                    foodNutrients: [
                      { nutrientId: 1008, nutrientName: 'Energy', value: kcal },
                      { nutrientId: 1003, nutrientName: 'Protein', value: proteins },
                      { nutrientId: 1005, nutrientName: 'Carbohydrate', value: carbohydrates },
                      { nutrientId: 1004, nutrientName: 'Total lipid (fat)', value: fat }
                    ]
                  };
                });
                
                for (const f of offFoods) {
                  if (!combinedResults.find(r => r.description.toLowerCase().trim() === f.description.toLowerCase().trim())) {
                     combinedResults.push(f);
                  }
                }
              }
            }

            // Process USDA
            if (usdaRes.status === 'fulfilled' && usdaRes.value.ok) {
              const data = await usdaRes.value.json();
              const apiFoods = data.foods || [];
              for (const f of apiFoods) {
                if (!combinedResults.find(r => r.description.toLowerCase().trim() === f.description.toLowerCase().trim())) {
                  combinedResults.push(f);
                }
              }
            }
          } catch (e) {
            console.error("API Search failed", e);
          }
          
          // 4. Common Foods (Offline baseline)
          const localFoods = COMMON_FOODS.filter(f => normalizeStr(f.description).includes(normalizeStr(query)));
          for (const f of localFoods) {
            if (!combinedResults.find(r => normalizeStr(r.description) === normalizeStr(f.description))) {
              combinedResults.push(f);
            }
          }
        }

        // Strictly filter combined results to contain all words of the search query to show only relevant matches
        if (query.trim() && !/^\d+$/.test(query.trim())) {
          const queryTerms = normalizeStr(query).split(/\s+/).filter(Boolean);
          combinedResults = combinedResults.filter(item => {
            const itemDescNormalized = normalizeStr(item.description);
            return queryTerms.every(term => itemDescNormalized.includes(term));
          });
        }

        setResults(combinedResults);
      } catch (err) {
        console.error("Error fetching USDA foods", err);
      } finally {
        setIsLoading(false); setIsLoadingAPI(false);
      }
    }, 500);
    
    return () => clearTimeout(timeoutId);
  }, [query]);

  const handleAdd = async () => {
    if (!selectedFood || !amount) return;
    
    const calsPer100 = getNutrientValue(selectedFood, 1008, 'energy');
    const proteinPer100 = getNutrientValue(selectedFood, 1003, 'protein');
    const carbsPer100 = getNutrientValue(selectedFood, 1005, 'carbohydrate');
    const fatPer100 = getNutrientValue(selectedFood, 1004, 'lipid');
    
    const weightInGrams = getWeightInGrams();
    const ratio = weightInGrams / 100;
    const finalUnit = unit === 'ml' ? 'ml' : 'g';
    
    const data = {
      profileId,
      name: selectedFood.description,
      calories: Math.round(calsPer100 * ratio),
      protein: Math.round(proteinPer100 * ratio),
      carbs: Math.round(carbsPer100 * ratio),
      fat: Math.round(fatPer100 * ratio),
      amount: weightInGrams,
      unit: finalUnit,
      mealName: editFood ? editFood.mealName : mealName, // Allow switching meals? Just keep existing for now.
      timestamp: editFood ? editFood.timestamp : Date.now(),
      dateStr: editFood ? editFood.dateStr : getTodayStr()
    };

    if (editFood) {
      await db.foods.update(editFood.id, data);
    } else {
      await db.foods.add(data);
      try {
        await db.foodCache.put({
          fdcId: selectedFood.fdcId,
          description: selectedFood.description,
          foodNutrients: selectedFood.foodNutrients,
          searchTerms: selectedFood.description.toLowerCase(),
          lastUsed: Date.now()
        });
      } catch(e) { console.error(e) }
    }
    
    onAdded && onAdded();
    onClose();
  };

  const modalContent = (
    <div className="absolute inset-0 z-[100] flex items-end md:items-center md:justify-center pointer-events-auto">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <motion.div
        initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="relative w-full md:max-w-md mx-auto bg-m3-surface rounded-t-[32px] md:rounded-2xl p-4 shadow-2xl space-y-4 max-h-[85dvh] flex flex-col z-10"
      >
        <div className="flex justify-between items-center shrink-0">
          <div>
            <h3 className="text-xl font-bold text-m3-on-background">Adicionar a {mealName}</h3>
          </div>
          <button onClick={onClose} className="p-1.5 bg-m3-surface-container rounded-full text-m3-on-surface-variant">
            <X size={20} weight="bold" />
          </button>
        </div>

        {isCustomFoodFormOpen ? (
          <div className="flex-1 flex flex-col min-h-[300px] overflow-y-auto no-scrollbar space-y-4">
            <div className="flex items-center gap-3 mb-2 shrink-0">
              <button 
                onClick={() => setIsCustomFoodFormOpen(false)} 
                className="p-2 -ml-2 rounded-full hover:bg-m3-surface-container text-m3-on-surface-variant"
              >
                <ArrowLeft size={20} weight="bold" />
              </button>
              <div>
                <h4 className="font-bold text-m3-on-background text-lg leading-tight">Novo Alimento</h4>
                <p className="text-sm text-m3-on-surface-variant">Cadastre os valores nutricionais por 100g/ml</p>
              </div>
            </div>

            <div className="space-y-4 flex-1">
              <div>
                <label className="text-xs font-bold text-m3-on-surface-variant block mb-1">Nome do Alimento *</label>
                <input
                  type="text"
                  placeholder="Ex: Iogurte Grego Frutas"
                  value={customFoodName}
                  onChange={e => setCustomFoodName(e.target.value)}
                  className="w-full bg-m3-surface-container-highest text-m3-on-background rounded-2xl px-4 py-3.5 outline-none focus:ring-2 focus:ring-m3-primary transition-all text-sm font-medium border border-transparent"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-m3-on-surface-variant block mb-1">Calorias (kcal)</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={customFoodCalories}
                    onChange={e => setCustomFoodCalories(e.target.value)}
                    className="w-full bg-m3-surface-container-highest text-m3-on-background rounded-2xl px-4 py-3.5 outline-none focus:ring-2 focus:ring-m3-primary transition-all text-sm font-medium border border-transparent"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-m3-on-surface-variant block mb-1">Proteínas (g)</label>
                  <input
                    type="number"
                    placeholder="0"
                    step="0.1"
                    value={customFoodProtein}
                    onChange={e => setCustomFoodProtein(e.target.value)}
                    className="w-full bg-m3-surface-container-highest text-m3-on-background rounded-2xl px-4 py-3.5 outline-none focus:ring-2 focus:ring-m3-primary transition-all text-sm font-medium border border-transparent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-m3-on-surface-variant block mb-1">Carboidratos (g)</label>
                  <input
                    type="number"
                    placeholder="0"
                    step="0.1"
                    value={customFoodCarbs}
                    onChange={e => setCustomFoodCarbs(e.target.value)}
                    className="w-full bg-m3-surface-container-highest text-m3-on-background rounded-2xl px-4 py-3.5 outline-none focus:ring-2 focus:ring-m3-primary transition-all text-sm font-medium border border-transparent"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-m3-on-surface-variant block mb-1">Gorduras (g)</label>
                  <input
                    type="number"
                    placeholder="0"
                    step="0.1"
                    value={customFoodFat}
                    onChange={e => setCustomFoodFat(e.target.value)}
                    className="w-full bg-m3-surface-container-highest text-m3-on-background rounded-2xl px-4 py-3.5 outline-none focus:ring-2 focus:ring-m3-primary transition-all text-sm font-medium border border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-m3-on-surface-variant block mb-1">Código de Barras (Opcional)</label>
                <input
                  type="text"
                  placeholder="Ex: 7891234567890"
                  value={customFoodBarcode}
                  onChange={e => setCustomFoodBarcode(e.target.value)}
                  className="w-full bg-m3-surface-container-highest text-m3-on-background rounded-2xl px-4 py-3.5 outline-none focus:ring-2 focus:ring-m3-primary transition-all text-sm font-medium border border-transparent"
                />
              </div>
            </div>

            <button
              onClick={async () => {
                if (!customFoodName.trim()) return;
                const newFdcId = customFoodBarcode.trim() || `custom-${Date.now()}`;
                const kcalVal = parseFloat(customFoodCalories) || 0;
                const proteinVal = parseFloat(customFoodProtein) || 0;
                const carbsVal = parseFloat(customFoodCarbs) || 0;
                const fatVal = parseFloat(customFoodFat) || 0;

                const nutrients = [
                  { nutrientId: 1008, nutrientName: "Energy", value: kcalVal },
                  { nutrientId: 1003, nutrientName: "Protein", value: proteinVal },
                  { nutrientId: 1005, nutrientName: "Carbohydrate", value: carbsVal },
                  { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: fatVal }
                ];

                const newFood: USDAFood = {
                  fdcId: newFdcId,
                  description: customFoodName.trim(),
                  foodNutrients: nutrients
                };

                // Store in Dexie
                await db.foodCache.put({
                  fdcId: newFdcId,
                  description: customFoodName.trim(),
                  foodNutrients: nutrients,
                  searchTerms: `${customFoodName.trim().toLowerCase()} ${customFoodBarcode.trim()}`,
                  lastUsed: Date.now()
                });

                // Auto select this food so they can choose the quantity!
                setSelectedFood(newFood);
                setIsCustomFoodFormOpen(false);
              }}
              disabled={!customFoodName.trim()}
              className="w-full py-4 rounded-2xl bg-m3-primary text-m3-on-primary font-bold text-sm shadow-lg disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 active:scale-[0.98] transition-all"
            >
              Salvar e Continuar
            </button>
          </div>
        ) : !selectedFood ? (
          <>
            <div className="relative shrink-0 mt-2">
              <MagnifyingGlass size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-m3-on-surface-variant" />
              <input 
                type="text" 
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Alimento ou código de barras..."
                className="w-full bg-m3-surface-container-highest text-m3-on-background rounded-2xl pl-12 pr-24 py-4 outline-none focus:ring-2 focus:ring-m3-primary transition-all text-sm font-medium"
                autoFocus
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <button 
                  onClick={() => {
                    setCustomFoodBarcode(/^\d+$/.test(query.trim()) ? query.trim() : '');
                    setCustomFoodName(/^\d+$/.test(query.trim()) ? '' : query.trim());
                    setIsCustomFoodFormOpen(true);
                  }}
                  className="p-1.5 text-m3-on-surface-variant hover:text-m3-primary transition-colors"
                  title="Criar Alimento Personalizado"
                >
                  <Plus size={20} weight="bold" />
                </button>
                <button 
                  onClick={() => setShowScanner(true)}
                  className="p-1.5 text-m3-on-surface-variant hover:text-m3-primary transition-colors"
                  title="Escanear Código de Barras"
                >
                  <Barcode size={20} weight="bold" />
                </button>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto min-h-[300px] space-y-2 no-scrollbar">
              
              {isLoading && (
                <div className="flex justify-center p-8 text-m3-primary">
                  <Spinner size={32} className="animate-spin" />
                </div>
              )}

              {!isLoading && !query && (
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
              {!isLoading && query && results.map((food, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04, type: 'spring', stiffness: 300, damping: 24 }}
                  key={food.fdcId} 
                  className="relative group"
                >
                  <motion.button 
                    whileHover={{ scale: 0.99 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => handleSelectFood(food)}
                    className="w-full text-left p-4 pr-12 rounded-2xl hover:bg-m3-surface-container-low transition-colors border border-transparent hover:border-m3-outline/10 flex flex-col gap-1"
                  >
                    <span className="font-bold text-m3-on-background truncate">{food.description}</span>
                    <span className="text-xs font-medium text-m3-on-surface-variant">
                      {getNutrientValue(food, 1008, 'energy')} kcal • C: {getNutrientValue(food, 1005, 'carbohydrate')} P: {getNutrientValue(food, 1003, 'protein')} G: {getNutrientValue(food, 1004, 'lipid')} / 100g
                    </span>
                  </motion.button>
                  <button
                    onClick={async (e) => { 
                      e.stopPropagation(); 
                      const exists = await db.foodCache.get(String(food.fdcId));
                      if (exists) {
                        await db.foodCache.update(String(food.fdcId), { isFavorite: exists.isFavorite ? 0 : 1 });
                      } else {
                        await db.foodCache.put({
                          fdcId: String(food.fdcId),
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
                </motion.div>
              ))}

              {!isLoading && query && results.length === 0 && (
                <div className="p-6 rounded-2xl bg-m3-surface-container-low border border-m3-outline/10 text-center space-y-4 my-4">
                  <div className="w-12 h-12 rounded-full bg-m3-primary/10 text-m3-primary flex items-center justify-center mx-auto">
                    <Plus size={24} weight="bold" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-m3-on-background text-base">Alimento não encontrado</h4>
                    <p className="text-xs text-m3-on-surface-variant max-w-[260px] mx-auto leading-relaxed">
                      Não encontramos o item "{query}". Deseja cadastrá-lo como um alimento personalizado?
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setCustomFoodBarcode(/^\d+$/.test(query.trim()) ? query.trim() : '');
                      setCustomFoodName(/^\d+$/.test(query.trim()) ? '' : query.trim());
                      setIsCustomFoodFormOpen(true);
                    }}
                    className="px-5 py-2.5 bg-m3-primary text-m3-on-primary font-bold rounded-full text-xs inline-flex items-center gap-1.5 hover:opacity-90 active:scale-[0.98] transition-all shadow-md"
                  >
                    <Plus size={14} weight="bold" />
                    Criar Alimento Personalizado
                  </button>
                </div>
              )}

              {!query && !isLoading && (
                <div className="mb-4">
                  {favFoods.length > 0 && (
                    <div className="mb-6">
                      <h4 className="text-sm font-bold text-m3-on-surface-variant flex items-center gap-2 mb-3 px-2 uppercase tracking-wider">
                        <Heart size={16} weight="fill" className="text-m3-error" /> 
                        Favoritos
                      </h4>
                      <div className="space-y-2">
                        {favFoods.map((food: any, i: number) => (
                          <motion.div 
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.04, type: 'spring', stiffness: 300, damping: 24 }}
                            key={food.fdcId} 
                            className="relative group"
                          >
                            <motion.button 
                              whileHover={{ scale: 0.99 }}
                              whileTap={{ scale: 0.96 }}
                              onClick={() => handleSelectFood(food)}
                              className="w-full text-left p-4 pr-12 rounded-2xl bg-m3-surface-container-low hover:bg-m3-surface-container transition-colors border border-transparent hover:border-m3-outline/10 flex flex-col gap-1"
                            >
                              <span className="font-bold text-m3-on-background truncate">{food.description}</span>
                              <span className="text-xs font-medium text-m3-on-surface-variant">
                                {getNutrientValue(food, 1008, 'energy')} kcal • C: {getNutrientValue(food, 1005, 'carbohydrate')} P: {getNutrientValue(food, 1003, 'protein')} G: {getNutrientValue(food, 1004, 'lipid')} / 100g
                              </span>
                            </motion.button>
                            <button
                              onClick={async (e) => { e.stopPropagation(); await db.foodCache.update(food.fdcId, { isFavorite: 0 }); }}
                              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-m3-error opacity-100 transition-opacity"
                            >
                              <Heart size={20} weight="fill" />
                            </button>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}

                  <h4 className="text-sm font-bold text-m3-on-surface-variant flex items-center gap-2 mb-3 px-2 uppercase tracking-wider">
                    <Lightning size={16} weight="fill" className="text-m3-tertiary" /> 
                    {recentFoods.length > 0 ? "Recentes" : "Comuns / Rápidos"}
                  </h4>
                  <div className="space-y-2">
                    {(recentFoods.length > 0 ? recentFoods : COMMON_FOODS).map((food: any, i: number) => (
                      <motion.div 
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.04, type: 'spring', stiffness: 300, damping: 24 }}
                        key={food.fdcId} 
                        className="relative group"
                      >
                        <motion.button 
                          whileHover={{ scale: 0.99 }}
                          whileTap={{ scale: 0.96 }}
                          onClick={() => handleSelectFood(food)}
                          className="w-full text-left p-4 pr-12 rounded-2xl bg-m3-surface-container-low hover:bg-m3-surface-container transition-colors border border-transparent hover:border-m3-outline/10 flex flex-col gap-1"
                        >
                          <span className="font-bold text-m3-on-background truncate">{food.description}</span>
                          <span className="text-xs font-medium text-m3-on-surface-variant">
                            {getNutrientValue(food, 1008, 'energy')} kcal • C: {getNutrientValue(food, 1005, 'carbohydrate')} P: {getNutrientValue(food, 1003, 'protein')} G: {getNutrientValue(food, 1004, 'lipid')} / 100g
                          </span>
                        </motion.button>
                        <button
                          onClick={async (e) => { 
                            e.stopPropagation(); 
                            // Add to cache as favorite
                            const exists = await db.foodCache.get(String(food.fdcId));
                            if (exists) {
                              await db.foodCache.update(String(food.fdcId), { isFavorite: 1 });
                            } else {
                              await db.foodCache.put({
                                fdcId: String(food.fdcId),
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
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col min-h-[300px] overflow-y-auto no-scrollbar">
            <div className="flex items-center gap-3 mb-6 shrink-0">
              <button onClick={() => setSelectedFood(null)} className="p-2 -ml-2 rounded-full hover:bg-m3-surface-container text-m3-on-surface-variant">
                <ArrowLeft size={20} weight="bold" />
              </button>
              <div>
                <h4 className="font-bold text-m3-on-background text-lg leading-tight">{selectedFood.description}</h4>
                <p className="text-sm text-m3-on-surface-variant">{getNutrientValue(selectedFood, 1008, 'energy')} kcal / 100g</p>
              </div>
            </div>

            <div className="bg-m3-surface-container-low p-5 rounded-2xl mb-6 border border-m3-outline/10 shrink-0 space-y-4">
              <div className="flex justify-between items-end">
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-sm font-bold text-m3-on-surface-variant">Quantidade</label>
                    {unit !== 'g' && unit !== 'ml' && (
                      <motion.span 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        key={unit + amount}
                        className="text-xs font-bold text-m3-primary bg-m3-primary/10 px-2 py-0.5 rounded-full"
                      >
                        = {getWeightInGrams()}g
                      </motion.span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <input 
                      type="number"
                      value={amount}
                      onChange={e => setAmount(e.target.value)}
                      className="w-24 bg-transparent text-4xl font-bold text-m3-on-background outline-none p-0 border-none focus:ring-0"
                      autoFocus
                    />
                    <div className="relative">
                      <motion.button 
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        className="bg-m3-surface-container px-3 py-2 rounded-2xl text-m3-on-background font-semibold flex items-center gap-1.5 outline-none select-none border border-m3-outline/10 hover:border-m3-primary/30 transition-all text-sm shrink-0"
                      >
                        <span className="capitalize">{UNITS.find(u => u.value === unit)?.label || unit}</span>
                        <CaretDown size={14} className={`transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
                      </motion.button>

                      <AnimatePresence>
                        {isDropdownOpen && (
                          <>
                            <div className="fixed inset-0 z-40" onClick={() => setIsDropdownOpen(false)} />
                            <motion.div
                              initial={{ opacity: 0, y: -10, scale: 0.95 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: -10, scale: 0.95 }}
                              transition={{ duration: 0.15 }}
                              className="absolute right-0 mt-2 w-48 bg-m3-surface-container-highest border border-m3-outline/20 rounded-2xl shadow-xl py-2 z-50 max-h-60 overflow-y-auto"
                            >
                              {UNITS.map(u => (
                                <button
                                  key={u.value}
                                  onClick={() => {
                                    setUnit(u.value);
                                    setIsDropdownOpen(false);
                                    // Pre-populate unit weight if not set
                                    if (!unitWeightMap[u.value]) {
                                      const defaultW = u.value === 'unidade' ? '100' : u.value === 'fatia' ? '30' : u.value === 'colher de sopa' ? '15' : u.value === 'xícara' ? '240' : u.value === 'colher de chá' ? '5' : u.value === 'copo' ? '200' : u.value === 'concha' ? '130' : u.value === 'escumadeira' ? '100' : u.value === 'porção' ? '100' : u.value === 'pedaço' ? '50' : '';
                                      if (defaultW) {
                                        setUnitWeightMap(prev => ({ ...prev, [u.value]: defaultW }));
                                      }
                                    }
                                  }}
                                  className={`w-full text-left px-4 py-2.5 text-sm font-semibold transition-colors capitalize ${
                                    unit === u.value 
                                      ? 'bg-m3-primary text-m3-on-primary' 
                                      : 'text-m3-on-surface hover:bg-m3-surface-container-low'
                                  }`}
                                >
                                  {u.label}
                                </button>
                              ))}
                            </motion.div>
                          </>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </div>
              
              {unit !== 'g' && unit !== 'ml' && (
                <div className="pt-3 border-t border-m3-outline/10 flex items-center justify-between">
                  <label className="text-sm font-medium text-m3-on-surface-variant">Peso por {unit} (g)</label>
                  <input 
                    type="number" 
                    placeholder={unit === 'unidade' ? '100' : unit === 'fatia' ? '30' : unit === 'colher de sopa' ? '15' : unit === 'xícara' ? '240' : unit === 'colher de chá' ? '5' : unit === 'copo' ? '200' : unit === 'concha' ? '130' : unit === 'escumadeira' ? '100' : unit === 'porção' ? '100' : unit === 'pedaço' ? '50' : '100'}
                    value={unitWeightMap[unit] || ''}
                    onChange={(e) => setUnitWeightMap(prev => ({...prev, [unit]: e.target.value}))}
                    className="w-20 bg-m3-surface-container px-3 py-1.5 rounded-lg text-sm text-center outline-none focus:ring-1 focus:ring-m3-primary"
                  />
                </div>
              )}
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

  const portalRoot = document.getElementById('portal-root');
  return portalRoot ? createPortal(modalContent, portalRoot) : modalContent;
}
