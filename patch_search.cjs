const fs = require('fs');
let content = fs.readFileSync('src/components/tabs/AddFoodModal.tsx', 'utf8');

// Just remove from `// 2. Open Food Facts Text Search` to `console.error("USDA failed", e); }`
const startIdx = content.indexOf('// 2. Open Food Facts Text Search');
const endIdx = content.indexOf('// 4. Common Foods (Offline baseline)');

if (startIdx !== -1 && endIdx !== -1) {
    const replacement = `          // 2 & 3. Concurrent Search: Open Food Facts + USDA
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
          
          `;
    content = content.substring(0, startIdx) + replacement + content.substring(endIdx);
    fs.writeFileSync('src/components/tabs/AddFoodModal.tsx', content);
    console.log("Replaced successfully!");
} else {
    console.log("Could not find boundaries");
}
