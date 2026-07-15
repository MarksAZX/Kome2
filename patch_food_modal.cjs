const fs = require('fs');
let content = fs.readFileSync('src/components/tabs/AddFoodModal.tsx', 'utf8');

const importsOld = `import { useState, useEffect } from 'react';
import { z } from 'zod';
import { createPortal } from 'react-dom';`;
const importsNew = `import { useState, useEffect } from 'react';
import { z } from 'zod';
import { createPortal } from 'react-dom';
import { useQuery } from '@tanstack/react-query';
import { useDebounceValue } from 'usehooks-ts';
import { useAppStore } from '../../store';`;

content = content.replace(importsOld, importsNew);

// Replace query state and debouncing
const stateOld = `  const [query, setQuery] = useState("");
  const [results, setResults] = useState<USDAFood[]>([]);
  const [isLoading, setIsLoading] = useState(false);`;
const stateNew = `  const [query, setQuery] = useState("");
  const [debouncedQuery] = useDebounceValue(query, 500);
  
  const { setIsLoadingAPI, isLoadingAPI } = useAppStore();`;

content = content.replace(stateOld, stateNew);

const effectOld = `  // Debounced search
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    
    const timeoutId = setTimeout(async () => {
      setIsLoading(true);
      try {
        let combinedResults: USDAFood[] = [];
        const isBarcode = /^\\d{8,14}$/.test(query.trim());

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
              const offRes = await fetch(\`https://br.openfoodfacts.org/api/v0/product/\${query.trim()}.json\`);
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
                    description: product.product_name_pt || product.product_name || \`Produto \${query.trim()}\`,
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
              fetch(\`https://br.openfoodfacts.org/cgi/search.pl?search_terms=\${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=30\`),
              fetch(\`https://api.nal.usda.gov/fdc/v1/foods/search?query=\${encodeURIComponent(query)}&pageSize=15&api_key=\${apiKey}\`)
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
                  } as USDAFood;
                }).filter((f: USDAFood) => getNutrientValue(f, 1008, 'Energy') > 0);
                
                // Add unique offFoods
                const existingDesc = new Set(combinedResults.map(r => normalizeStr(r.description)));
                offFoods.forEach((of: USDAFood) => {
                  const nDesc = normalizeStr(of.description);
                  if (!existingDesc.has(nDesc)) {
                    combinedResults.push(of);
                    existingDesc.add(nDesc);
                  }
                });
              }
            }

            // Process USDA
            if (usdaRes.status === 'fulfilled' && usdaRes.value.ok) {
              const usdaData = await usdaRes.value.json();
              if (usdaData.foods) {
                const existingDesc = new Set(combinedResults.map(r => normalizeStr(r.description)));
                const newUsda = usdaData.foods.filter((f: USDAFood) => {
                  const nDesc = normalizeStr(f.description);
                  if (existingDesc.has(nDesc)) return false;
                  existingDesc.add(nDesc);
                  return true;
                });
                combinedResults = [...combinedResults, ...newUsda];
              }
            }
          } catch (err) {
            console.error("Error fetching USDA foods", err);
          }
        }

        // Always add common foods at the bottom as fallback if not matched
        if (!isBarcode) {
           const existingDesc = new Set(combinedResults.map(r => normalizeStr(r.description)));
           COMMON_FOODS.forEach(cf => {
             const nDesc = normalizeStr(cf.description);
             if (nDesc.includes(normalizeStr(query)) && !existingDesc.has(nDesc)) {
               combinedResults.push(cf);
             }
           });
        }

        setResults(combinedResults);
      } finally {
        setIsLoading(false);
      }
    }, 600);

    return () => clearTimeout(timeoutId);
  }, [query]);`;

const effectNew = `  const fetchFoods = async (searchTerm: string) => {
    setIsLoadingAPI(true);
    try {
      let combinedResults: USDAFood[] = [];
      const isBarcode = /^\\d{8,14}$/.test(searchTerm.trim());

      if (isBarcode) {
        // Check local cache for this barcode first
        const cachedByBarcode = await db.foodCache.get(searchTerm.trim());
        if (cachedByBarcode) {
          combinedResults.push({
            fdcId: cachedByBarcode.fdcId,
            description: cachedByBarcode.description,
            foodNutrients: cachedByBarcode.foodNutrients
          });
        } else {
          // Fetch from Open Food Facts
          try {
            const offRes = await fetch(\`https://br.openfoodfacts.org/api/v0/product/\${searchTerm.trim()}.json\`);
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

                const barcodeFood = {
                  fdcId: searchTerm.trim() as any,
                  description: product.product_name_pt || product.product_name || \`Produto \${searchTerm.trim()}\`,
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
        const localCache = allCached.filter(c => normalizeStr(c.description).includes(normalizeStr(searchTerm))).slice(0, 5);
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
            fetch(\`https://br.openfoodfacts.org/cgi/search.pl?search_terms=\${encodeURIComponent(searchTerm)}&search_simple=1&action=process&json=1&page_size=30\`),
            fetch(\`https://api.nal.usda.gov/fdc/v1/foods/search?query=\${encodeURIComponent(searchTerm)}&pageSize=15&api_key=\${apiKey}\`)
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
                } as USDAFood;
              }).filter((f: USDAFood) => getNutrientValue(f, 1008, 'Energy') > 0);
              
              const existingDesc = new Set(combinedResults.map(r => normalizeStr(r.description)));
              offFoods.forEach((of: USDAFood) => {
                const nDesc = normalizeStr(of.description);
                if (!existingDesc.has(nDesc)) {
                  combinedResults.push(of);
                  existingDesc.add(nDesc);
                }
              });
            }
          }

          // Process USDA
          if (usdaRes.status === 'fulfilled' && usdaRes.value.ok) {
            const usdaData = await usdaRes.value.json();
            if (usdaData.foods) {
              const existingDesc = new Set(combinedResults.map(r => normalizeStr(r.description)));
              const newUsda = usdaData.foods.filter((f: USDAFood) => {
                const nDesc = normalizeStr(f.description);
                if (existingDesc.has(nDesc)) return false;
                existingDesc.add(nDesc);
                return true;
              });
              combinedResults = [...combinedResults, ...newUsda];
            }
          }
        } catch (err) {
          console.error("Error fetching USDA foods", err);
        }
      }

      if (!isBarcode) {
         const existingDesc = new Set(combinedResults.map(r => normalizeStr(r.description)));
         COMMON_FOODS.forEach(cf => {
           const nDesc = normalizeStr(cf.description);
           if (nDesc.includes(normalizeStr(searchTerm)) && !existingDesc.has(nDesc)) {
             combinedResults.push(cf);
           }
         });
      }

      return combinedResults;
    } finally {
      setIsLoadingAPI(false);
    }
  };

  const { data: results = [], isLoading } = useQuery({
    queryKey: ['foodSearch', debouncedQuery],
    queryFn: () => fetchFoods(debouncedQuery),
    enabled: !!debouncedQuery.trim(),
  });`;

content = content.replace(effectOld, effectNew);

fs.writeFileSync('src/components/tabs/AddFoodModal.tsx', content);
console.log("Patched AddFoodModal.tsx with TanStack Query and usehooks-ts");
