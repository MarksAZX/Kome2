const fs = require('fs');
let code = fs.readFileSync('src/components/tabs/AddFoodModal.tsx', 'utf8');

const searchLogic = `    const timeoutId = setTimeout(async () => {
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
          const offRes = await fetch(\`https://world.openfoodfacts.org/cgi/search.pl?search_terms=\${encodeURIComponent(query)}&search_simple=1&action=process&json=1&cc=br&page_size=10\`);
          if (offRes.ok) {
            const offData = await offRes.json();
            if (offData.products) {
              const offFoods = offData.products.filter(p => p.nutriments && p.product_name).map(p => ({
                fdcId: parseInt(p.code) || Date.now() + Math.random(),
                description: p.product_name_pt || p.product_name,
                foodNutrients: [
                  { nutrientId: 1008, nutrientName: 'Energy', value: p.nutriments['energy-kcal_100g'] || 0 },
                  { nutrientId: 1003, nutrientName: 'Protein', value: p.nutriments['proteins_100g'] || 0 },
                  { nutrientId: 1005, nutrientName: 'Carbohydrate', value: p.nutriments['carbohydrates_100g'] || 0 },
                  { nutrientId: 1004, nutrientName: 'Total lipid (fat)', value: p.nutriments['fat_100g'] || 0 }
                ]
              }));
              // add to combined results, avoiding duplicates by name
              for (const f of offFoods) {
                if (!combinedResults.find(r => r.description.toLowerCase() === f.description.toLowerCase())) {
                   combinedResults.push(f);
                }
              }
            }
          }
        } catch(e) { console.error("OFF failed", e); }

        // 3. USDA (Fallback)
        if (combinedResults.length < 5) {
           try {
              const apiKey = (import.meta as any).env?.VITE_USDA_API_KEY || 'DEMO_KEY';
              const res = await fetch(\`https://api.nal.usda.gov/fdc/v1/foods/search?query=\${encodeURIComponent(query)}&pageSize=5&api_key=\${apiKey}\`);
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
        console.error("Error searching foods", err);
      } finally {
        setLoading(false);
      }
    }, 500);`;

code = code.replace(/const timeoutId = setTimeout\(async \(\) => \{[\s\S]*?\}, 500\);/, searchLogic);

fs.writeFileSync('src/components/tabs/AddFoodModal.tsx', code);
